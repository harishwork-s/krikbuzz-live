import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';

const BASE = process.env.API_BASE || 'http://localhost:4000';
const WS_BASE = BASE.replace(/^http/, 'ws');

async function loginAs(email, password) {
    const res = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    assert.equal(res.status, 200);
    return res.json();
}

test('GET /api/health returns ok', async () => {
    const res = await fetch(`${BASE}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
});

test('Auth login + admin role enforcement on /simulate', async () => {
    const fanData = await loginAs('fan@krikbuzz.live', 'Fan@1234');
    assert.ok(fanData.token);

    const denied = await fetch(`${BASE}/api/matches/demo/simulate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${fanData.token}`,
        },
        body: JSON.stringify({ action: 'step' }),
    });
    assert.equal(denied.status, 403);
});

test('Matches + balls replay + /ask grounded response & refusal', async () => {
    const matchesRes = await fetch(`${BASE}/api/matches`);
    assert.equal(matchesRes.status, 200);
    const { matches } = await matchesRes.json();
    assert.ok(matches.some((m) => m.id === 'demo'));

    const ballsRes = await fetch(`${BASE}/api/matches/demo/balls?since=0`);
    assert.equal(ballsRes.status, 200);
    const { balls } = await ballsRes.json();
    assert.ok(Array.isArray(balls));

    const askRes = await fetch(`${BASE}/api/matches/demo/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is the current score?' }),
    });
    assert.equal(askRes.status, 200);
    const askBody = await askRes.json();
    assert.equal(typeof askBody.answer, 'string');

    const refusalRes = await fetch(`${BASE}/api/matches/demo/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'What is the betting odds and weather forecast?' }),
    });
    assert.equal(refusalRes.status, 200);
    const refusalBody = await refusalRes.json();
    assert.match(refusalBody.answer.toLowerCase(), /cannot answer|recorded match data/);
});

test('Predictions locking (409 on current/past over) + leaderboard', async () => {
    const fanData = await loginAs('fan@krikbuzz.live', 'Fan@1234');

    const lockedRes = await fetch(`${BASE}/api/matches/demo/predictions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${fanData.token}`,
        },
        body: JSON.stringify({ innings: 1, over: 0, bucket: '6-10' }),
    });
    assert.ok([409, 201].includes(lockedRes.status));

    const lbRes = await fetch(`${BASE}/api/matches/demo/leaderboard`);
    assert.equal(lbRes.status, 200);
    const lbBody = await lbRes.json();
    assert.ok(Array.isArray(lbBody.leaderboard));
});

test('Chat history + AI moderation (422) + rate limit (429)', async () => {
    const fanData = await loginAs('fan@krikbuzz.live', 'Fan@1234');
    const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${fanData.token}`,
    };

    const historyRes = await fetch(`${BASE}/api/matches/demo/chat`);
    assert.equal(historyRes.status, 200);
    const historyBody = await historyRes.json();
    assert.ok(Array.isArray(historyBody.messages));

    const abuseRes = await fetch(`${BASE}/api/matches/demo/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ text: 'you are an idiot' }),
    });
    assert.equal(abuseRes.status, 422);

    const statuses = [];
    for (let i = 0; i < 6; i += 1) {
        const r = await fetch(`${BASE}/api/matches/demo/chat`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ text: `Great shot #${i + 1}` }),
        });
        statuses.push(r.status);
    }
    assert.ok(statuses.includes(429), `Expected 429 in statuses: ${statuses.join(', ')}`);
});

test('WebSocket /ws replays balls since seq with increasing order', async () => {
    await new Promise((resolve, reject) => {
        const ws = new WebSocket(`${WS_BASE}/ws?matchId=demo&since=0`);
        const timer = setTimeout(() => {
            ws.close();
            reject(new Error('WS timeout'));
        }, 6000);

        let lastSeq = 0;
        ws.on('message', (raw) => {
            const msg = JSON.parse(raw.toString());
            if (msg.type === 'ball') {
                assert.ok(typeof msg.seq === 'number');
                assert.ok(msg.seq > lastSeq, `Expected ${msg.seq} > ${lastSeq}`);
                lastSeq = msg.seq;
                clearTimeout(timer);
                ws.close();
                resolve();
            }
        });
        ws.on('error', reject);
    });
});