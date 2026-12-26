const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-8b-instant';

const REFUSAL_MSG = 'I cannot answer that from the recorded match data.';

const BLOCKED_TERMS = [
    'idiot',
    'moron',
    'stupid',
    'kill yourself',
    'kys',
    'f***',
    'bitch',
    'bastard',
    'slut',
    'retard',
];

async function callGroq(messages, maxTokens = 120, temperature = 0.2) {
    const key = process.env.GROQ_API_KEY;
    if (!key || key === 'your_groq_api_key_here') return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
        const resp = await fetch(GROQ_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${key}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ model: MODEL, messages, max_tokens: maxTokens, temperature }),
            signal: controller.signal,
        });
        if (!resp.ok) return null;
        const data = await resp.json();
        return data.choices?.[0]?.message?.content?.trim() || null;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export async function generateBallCommentary(ball) {
    const fallback = ball.is_wicket
        ? `WICKET! ${ball.bowler} removes ${ball.batter} (${ball.wicket_type}).`
        : `${ball.bowler} to ${ball.batter}: ${ball.runs_batter + ball.runs_extras} run(s)${ball.extra_type ? ` (${ball.extra_type})` : ''}.`;

    const text = await callGroq(
        [
            {
                role: 'system',
                content:
                    'Write ONE crisp cricket commentary line using ONLY the provided delivery JSON. Never invent stats or player history.',
            },
            { role: 'user', content: JSON.stringify(ball) },
        ],
        60,
        0.3
    );
    return text || fallback;
}

export async function moderateChatText(text) {
    const clean = text.trim();
    if (!clean) return { allowed: false, reason: 'Empty message' };

    const lower = clean.toLowerCase();
    if (BLOCKED_TERMS.some((term) => lower.includes(term))) {
        return { allowed: false, reason: 'Abusive or profane language blocked' };
    }

    const out = await callGroq(
        [
            {
                role: 'system',
                content:
                    'Moderate sports chat. Reply ONLY JSON: {"allowed":true} or {"allowed":false,"reason":"..."}. Block slurs, hate speech, harassment, threats.',
            },
            { role: 'user', content: clean },
        ],
        40,
        0
    );
    if (!out) return { allowed: true };
    try {
        const parsed = JSON.parse(out.replace(/```json|```/g, '').trim());
        return {
            allowed: Boolean(parsed.allowed),
            reason: parsed.reason || 'Blocked by moderation',
        };
    } catch {
        return { allowed: true };
    }
}

function buildDeterministicAnswer(q, stats) {
    if (q.includes('wicket') || q.includes('bowler')) {
        if (stats.topBowler && stats.topBowler.wickets > 0) {
            return `Leading wicket-taker is ${stats.topBowler.bowler} with ${stats.topBowler.wickets} wicket(s) for ${stats.topBowler.runsConceded} run(s) conceded.`;
        }
        return `No wickets have fallen yet in the current innings (${stats.runs}/${stats.wickets} in ${stats.overs} overs).`;
    }

    if (
        q.includes('top scorer') ||
        q.includes('most runs') ||
        q.includes('batter') ||
        q.includes('batsman')
    ) {
        if (stats.topScorer) {
            return `Top scorer is ${stats.topScorer.batter} with ${stats.topScorer.runs} run(s) off ${stats.topScorer.balls} ball(s).`;
        }
        return `No batting data has been recorded yet.`;
    }

    if (q.includes('run rate') || q.includes('crr')) {
        return `The current run rate (CRR) is ${stats.runRate} with the score at ${stats.runs}/${stats.wickets} in ${stats.overs} overs.`;
    }

    if (q.includes('extra') || q.includes('wide')) {
        const wides = stats.extrasBreakdown?.wides ?? 0;
        return `Total extras are ${stats.extrasTotal ?? 0} (wides: ${wides}).`;
    }

    const topBat = stats.topScorer
        ? `${stats.topScorer.batter} (${stats.topScorer.runs} off ${stats.topScorer.balls})`
        : 'no batter data yet';
    const topBowl =
        stats.topBowler && stats.topBowler.wickets > 0
            ? `${stats.topBowler.bowler} (${stats.topBowler.wickets}/${stats.topBowler.runsConceded})`
            : 'no wickets yet';
    return `Current score is ${stats.runs}/${stats.wickets} in ${stats.overs} overs (CRR ${stats.runRate}). Top scorer: ${topBat}. Top bowler: ${topBowl}.`;
}

export async function askMatchGrounded(question, stats) {
    const q = String(question || '').toLowerCase();
    const unrecordedKeywords = [
        'weather',
        'rain',
        'pitch report',
        'strike rate',
        'economy',
        'who will win',
        'betting',
        'odds',
        'injury',
    ];
    if (unrecordedKeywords.some((k) => q.includes(k))) {
        return REFUSAL_MSG;
    }

    const groundedStats = {
        matchId: stats.matchId,
        runs: stats.runs,
        wickets: stats.wickets,
        overs: stats.overs,
        legalBalls: stats.legalBalls,
        runRate: stats.runRate,
        extrasTotal: stats.extrasTotal,
        extrasBreakdown: stats.extrasBreakdown,
        topScorer: stats.topScorer,
        topBowler: stats.topBowler,
        battingTable: stats.battingTable,
        bowlingTable: stats.bowlingTable,
        recentBalls: (stats.recentBalls || []).map((b) => ({
            seq: b.seq,
            over: `${b.over_num}.${b.ball_in_over}`,
            batter: b.batter,
            bowler: b.bowler,
            runs: b.runs_batter + b.runs_extras,
            wicket: b.is_wicket,
        })),
    };

    const prompt = [
        {
            role: 'system',
            content: `You are Krikbuzz Live Ask-the-Match. Answer ONLY using the JSON stats below. Never invent numbers, players, or facts. If the question cannot be answered from the JSON, reply exactly: "${REFUSAL_MSG}"`,
        },
        {
            role: 'user',
            content: `STATS_JSON: ${JSON.stringify(groundedStats)}\nQUESTION: ${question}`,
        },
    ];
    const answer = await callGroq(prompt, 180, 0);
    if (answer) return answer;

    return buildDeterministicAnswer(q, stats);
}

export async function generateInningsSummary(stats) {
    const text = await callGroq(
        [
            {
                role: 'system',
                content:
                    'Summarize the completed innings in 1 sentence plus 3 bullet highlights using ONLY the provided JSON stats.',
            },
            { role: 'user', content: JSON.stringify(stats) },
        ],
        180,
        0.2
    );
    return text || `Innings closed at ${stats.runs}/${stats.wickets} in ${stats.overs} overs.`;
}