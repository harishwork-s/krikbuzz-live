import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { WebSocketServer } from 'ws';
import { pool, initDb } from './db.js';
import { signToken, requireAuth, requireAdmin } from './auth.js';
import { computeMatchStats, simulateOneBall, startSimulatorLoop } from './engine.js';
import { moderateChatText, askMatchGrounded } from './groq.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// matchId -> Set<{ ws, isReplaying, buffer }>
const rooms = new Map();
const chatRateMap = new Map(); // userId -> number[] timestamps

function broadcast(matchId, payload) {
    const room = rooms.get(matchId);
    if (!room) return;
    const msg = JSON.stringify(payload);
    for (const client of room) {
        if (client.ws.readyState !== 1) continue;
        if (client.isReplaying) {
            if (payload.type === 'ball') client.buffer.push(payload);
        } else {
            client.ws.send(msg);
        }
    }
}

wss.on('connection', async (ws, req) => {
    const url = new URL(req.url, 'http://localhost');
    const matchId = url.searchParams.get('matchId') || 'demo';
    const since = Number.parseInt(url.searchParams.get('since') || '0', 10) || 0;

    if (!rooms.has(matchId)) rooms.set(matchId, new Set());
    const client = { ws, isReplaying: true, buffer: [] };
    rooms.get(matchId).add(client);

    ws.on('close', () => rooms.get(matchId)?.delete(client));

    try {
        const { rows: missed } = await pool.query(
            'SELECT * FROM balls WHERE match_id = $1 AND seq > $2 ORDER BY seq ASC',
            [matchId, since]
        );
        const stats = await computeMatchStats(matchId);

        for (const ball of missed) {
            if (ws.readyState === 1) {
                ws.send(JSON.stringify({ type: 'ball', seq: ball.seq, ball, stats }));
            }
        }

        const sentSeqs = new Set(missed.map((b) => b.seq));
        for (const item of client.buffer) {
            if (!sentSeqs.has(item.seq) && ws.readyState === 1) {
                ws.send(JSON.stringify(item));
                sentSeqs.add(item.seq);
            }
        }
        client.buffer = [];
        client.isReplaying = false;
    } catch {
        client.isReplaying = false;
    }
});

// Health
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Auth
app.post('/api/auth/signup', async (req, res) => {
    const { email, password, name } = req.body || {};
    if (!email || !password || !name) {
        return res.status(400).json({ error: 'email, password, name required' });
    }
    if (String(password).length < 6) {
        return res.status(400).json({ error: 'password must be at least 6 characters' });
    }
    try {
        const hash = await bcrypt.hash(String(password), 10);
        const { rows } = await pool.query(
            `INSERT INTO users (email, password_hash, name, role)
       VALUES ($1, $2, $3, 'fan')
       RETURNING id, email, name, role`,
            [String(email).toLowerCase().trim(), hash, String(name).trim()]
        );
        const user = rows[0];
        res.status(201).json({ token: signToken(user), user });
    } catch (err) {
        if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
        res.status(500).json({ error: 'Signup failed' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [
        String(email).toLowerCase().trim(),
    ]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    const safeUser = { id: user.id, email: user.email, name: user.name, role: user.role };
    res.json({ token: signToken(safeUser), user: safeUser });
});

// Matches & Balls
app.get('/api/matches', async (_req, res) => {
    const { rows } = await pool.query('SELECT * FROM matches ORDER BY id ASC');
    const enriched = await Promise.all(
        rows.map(async (m) => ({ ...m, stats: await computeMatchStats(m.id) }))
    );
    res.json({ matches: enriched });
});

app.get('/api/matches/:id/balls', async (req, res) => {
    const since = Number.parseInt(req.query.since || '0', 10) || 0;
    const { rows } = await pool.query(
        'SELECT * FROM balls WHERE match_id = $1 AND seq > $2 ORDER BY seq ASC',
        [req.params.id, since]
    );
    res.json({ balls: rows });
});

// Predictions
app.get('/api/matches/:id/predictions', requireAuth, async (req, res) => {
    const { rows } = await pool.query(
        `SELECT * FROM predictions
         WHERE match_id = $1 AND user_id = $2
         ORDER BY innings ASC, over_num ASC`,
        [req.params.id, req.user.id]
    );
    res.json({ predictions: rows });
});

app.post('/api/matches/:id/predictions', requireAuth, async (req, res) => {
    const { innings, over, bucket } = req.body || {};
    if (!['0-5', '6-10', '11+'].includes(bucket)) {
        return res.status(400).json({ error: 'bucket must be 0-5, 6-10, or 11+' });
    }

    const { rows: matchRows } = await pool.query(
        'SELECT current_innings FROM matches WHERE id = $1',
        [req.params.id]
    );
    if (!matchRows.length) return res.status(404).json({ error: 'Match not found' });

    const activeInnings = matchRows[0].current_innings ?? 1;
    const stats = await computeMatchStats(req.params.id);
    const currentOver = Math.floor(stats.legalBalls / 6);
    const targetInnings = Number(innings);
    const targetOver = Number(over);

    if (
        Number.isNaN(targetInnings) ||
        Number.isNaN(targetOver) ||
        targetInnings < activeInnings ||
        (targetInnings === activeInnings && targetOver <= currentOver)
    ) {
        return res.status(409).json({ error: 'Over already started or locked', existingPrediction: null });
    }

    try {
        const { rows } = await pool.query(
            `INSERT INTO predictions (match_id, user_id, innings, over_num, bucket)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [req.params.id, req.user.id, targetInnings, targetOver, bucket]
        );
        res.status(201).json({ prediction: rows[0] });
    } catch (err) {
        if (err.code === '23505') {
            const { rows: existing } = await pool.query(
                `SELECT * FROM predictions
                 WHERE match_id = $1 AND user_id = $2 AND innings = $3 AND over_num = $4
                 LIMIT 1`,
                [req.params.id, req.user.id, targetInnings, targetOver]
            );
            return res.status(409).json({
                error: 'Prediction already locked for this over',
                existingPrediction: existing[0] || null,
            });
        }
        res.status(500).json({ error: 'Prediction failed' });
    }
});

app.get('/api/matches/:id/leaderboard', async (req, res) => {
    const { rows } = await pool.query(
        `SELECT u.id AS user_id, u.name, COALESCE(SUM(p.points_awarded), 0)::INT AS points
     FROM users u
     LEFT JOIN predictions p ON p.user_id = u.id AND p.match_id = $1
     GROUP BY u.id, u.name
     ORDER BY points DESC, u.name ASC`,
        [req.params.id]
    );
    res.json({
        leaderboard: rows.map((r, i) => ({ ...r, rank: i + 1 })),
    });
});

// Chat history
app.get('/api/matches/:id/chat', async (req, res) => {
    const { rows } = await pool.query(
        'SELECT * FROM chat_messages WHERE match_id = $1 ORDER BY created_at DESC LIMIT 50',
        [req.params.id]
    );
    res.json({ messages: rows.reverse() });
});

// Chat (5 msg / 10s + AI moderation 422)
app.post('/api/matches/:id/chat', requireAuth, async (req, res) => {
    const { text } = req.body || {};
    if (!text || !String(text).trim()) return res.status(400).json({ error: 'text required' });

    const now = Date.now();
    const timestamps = (chatRateMap.get(req.user.id) || []).filter((t) => now - t < 10_000);
    if (timestamps.length >= 5) {
        return res.status(429).json({ error: 'Rate limit exceeded: max 5 messages per 10 seconds' });
    }
    timestamps.push(now);
    chatRateMap.set(req.user.id, timestamps);

    const mod = await moderateChatText(String(text));
    if (!mod.allowed) {
        return res.status(422).json({ error: 'Message blocked by moderation', reason: mod.reason });
    }

    const { rows } = await pool.query(
        `INSERT INTO chat_messages (match_id, user_id, user_name, text)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
        [req.params.id, req.user.id, req.user.name, String(text).trim()]
    );
    const message = rows[0];
    broadcast(req.params.id, { type: 'chat', message });
    res.status(201).json({ message });
});

// Ask the match
app.post('/api/matches/:id/ask', async (req, res) => {
    const { question } = req.body || {};
    if (!question || !String(question).trim()) {
        return res.status(400).json({ error: 'question required' });
    }
    const stats = await computeMatchStats(req.params.id);
    const answer = await askMatchGrounded(String(question), stats);
    res.json({
        answer,
        statsSummary: { runs: stats.runs, wickets: stats.wickets, overs: stats.overs },
    });
});

// Admin simulate control
app.post('/api/matches/:id/simulate', requireAuth, requireAdmin, async (req, res) => {
    const { action } = req.body || {};
    if (action === 'start') {
        await pool.query('UPDATE matches SET sim_running = TRUE WHERE id = $1', [req.params.id]);
        return res.json({ status: 'running' });
    }
    if (action === 'stop') {
        await pool.query('UPDATE matches SET sim_running = FALSE WHERE id = $1', [req.params.id]);
        return res.json({ status: 'stopped' });
    }
    const ball = await simulateOneBall(req.params.id, broadcast);
    res.json({ status: 'stepped', ball });
});

const PORT = process.env.PORT || 4000;
initDb()
    .then(() => {
        server.listen(PORT, () => {
            console.log(`Krikbuzz server listening on :${PORT}`);
            startSimulatorLoop(broadcast);
        });
    })
    .catch((err) => {
        console.error('DB init failed:', err);
        process.exit(1);
    });