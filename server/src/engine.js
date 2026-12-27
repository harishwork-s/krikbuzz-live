import { pool } from './db.js';
import { generateBallCommentary, generateInningsSummary } from './groq.js';

const TEAM_A_BATTERS = [
    'R. Sharma',
    'V. Kohli',
    'S. Iyer',
    'H. Pandya',
    'R. Jadeja',
    'S. Yadav',
    'R. Pant',
    'A. Patel',
    'K. Yadav',
    'J. Bumrah',
    'M. Siraj',
];
const TEAM_A_BOWLERS = ['J. Bumrah', 'M. Siraj', 'H. Pandya', 'R. Jadeja', 'K. Yadav'];

const TEAM_B_BATTERS = [
    'T. Head',
    'M. Marsh',
    'S. Smith',
    'G. Maxwell',
    'M. Stoinis',
    'T. David',
    'J. Inglis',
    'P. Cummins',
    'M. Starc',
    'A. Zampa',
    'J. Hazlewood',
];
const TEAM_B_BOWLERS = ['M. Starc', 'P. Cummins', 'J. Hazlewood', 'A. Zampa'];

const BUCKET_ORDER = ['0-5', '6-10', '11+'];
export function runsToBucket(runs) {
    if (runs <= 5) return '0-5';
    if (runs <= 10) return '6-10';
    return '11+';
}

export async function computeMatchStats(matchId, inningsOverride = null) {
    const { rows: matchRows } = await pool.query(
        'SELECT current_innings, team_a, team_b FROM matches WHERE id = $1',
        [matchId]
    );
    const activeInnings = inningsOverride ?? matchRows[0]?.current_innings ?? 1;
    const teamA = matchRows[0]?.team_a || 'India XI';
    const teamB = matchRows[0]?.team_b || 'Australia XI';
    const battingTeam = activeInnings === 1 ? teamA : teamB;
    const bowlingTeam = activeInnings === 1 ? teamB : teamA;

    const { rows: balls } = await pool.query(
        'SELECT * FROM balls WHERE match_id = $1 AND innings = $2 ORDER BY seq ASC',
        [matchId, activeInnings]
    );

    const { rows: lastSeqRows } = await pool.query(
        'SELECT COALESCE(MAX(seq), 0) AS last_seq FROM balls WHERE match_id = $1',
        [matchId]
    );
    const lastSeq = Number(lastSeqRows[0]?.last_seq || 0);

    let runs = 0;
    let wickets = 0;
    let legalBalls = 0;
    let extrasTotal = 0;
    let wides = 0;
    const batterRuns = {};
    const batterBalls = {};
    const bowlerWickets = {};
    const bowlerRunsConceded = {};

    for (const b of balls) {
        const ballRuns = b.runs_batter + b.runs_extras;
        runs += ballRuns;
        extrasTotal += b.runs_extras;
        if (b.extra_type === 'wd') wides += b.runs_extras;
        if (b.is_wicket) wickets += 1;
        if (b.is_legal) legalBalls += 1;

        batterRuns[b.batter] = (batterRuns[b.batter] || 0) + b.runs_batter;
        if (b.is_legal) {
            batterBalls[b.batter] = (batterBalls[b.batter] || 0) + 1;
        }

        if (b.is_wicket) {
            bowlerWickets[b.bowler] = (bowlerWickets[b.bowler] || 0) + 1;
        }
        bowlerRunsConceded[b.bowler] = (bowlerRunsConceded[b.bowler] || 0) + ballRuns;
    }

    const battingTable = Object.entries(batterRuns)
        .map(([batter, runsScored]) => ({
            batter,
            runs: runsScored,
            balls: batterBalls[batter] || 0,
        }))
        .sort((a, b) => b.runs - a.runs || a.batter.localeCompare(b.batter));

    const bowlingTable = Object.entries(bowlerWickets)
        .map(([bowler, wicketsTaken]) => ({
            bowler,
            wickets: wicketsTaken,
            runsConceded: bowlerRunsConceded[bowler] || 0,
        }))
        .sort((a, b) => b.wickets - a.wickets || a.runsConceded - b.runsConceded);

    const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
    const runRate = legalBalls > 0 ? Number(((runs / legalBalls) * 6).toFixed(2)) : 0;

    let target = null;
    let runsNeeded = null;
    if (activeInnings === 2) {
        const { rows: inn1Rows } = await pool.query(
            'SELECT COALESCE(SUM(runs_batter + runs_extras), 0)::INT AS total_runs, COUNT(*)::INT AS ball_count FROM balls WHERE match_id = $1 AND innings = 1',
            [matchId]
        );
        if (inn1Rows[0]?.ball_count > 0) {
            target = inn1Rows[0].total_runs + 1;
            runsNeeded = Math.max(0, target - runs);
        }
    }

    return {
        matchId,
        innings: activeInnings,
        battingTeam,
        bowlingTeam,
        target,
        runsNeeded,
        runs,
        wickets,
        legalBalls,
        overs,
        runRate,
        extrasTotal,
        extrasBreakdown: { wides },
        lastSeq,
        batterRuns,
        bowlerWickets,
        battingTable,
        bowlingTable,
        topScorer: battingTable[0] || null,
        topBowler: bowlingTable[0] || null,
        recentBalls: balls.slice(-8),
    };
}

async function scoreCompletedOver(matchId, innings, overNum) {
    const { rows } = await pool.query(
        'SELECT runs_batter, runs_extras FROM balls WHERE match_id = $1 AND innings = $2 AND over_num = $3',
        [matchId, innings, overNum]
    );
    if (!rows.length) return;

    const overRuns = rows.reduce((s, r) => s + r.runs_batter + r.runs_extras, 0);
    const actualBucket = runsToBucket(overRuns);
    const actualIdx = BUCKET_ORDER.indexOf(actualBucket);

    const { rows: preds } = await pool.query(
        'SELECT id, bucket FROM predictions WHERE match_id = $1 AND innings = $2 AND over_num = $3 AND points_awarded IS NULL',
        [matchId, innings, overNum]
    );

    for (const p of preds) {
        const idx = BUCKET_ORDER.indexOf(p.bucket);
        const pts = idx === actualIdx ? 10 : Math.abs(idx - actualIdx) === 1 ? 3 : 0;
        await pool.query('UPDATE predictions SET points_awarded = $1 WHERE id = $2', [pts, p.id]);
    }
}

export async function simulateOneBall(matchId, broadcast) {
    const { rows: matchRows } = await pool.query('SELECT * FROM matches WHERE id = $1', [matchId]);
    if (!matchRows.length) return null;
    const match = matchRows[0];

    const { rows: lastRows } = await pool.query(
        'SELECT * FROM balls WHERE match_id = $1 ORDER BY seq DESC LIMIT 1',
        [matchId]
    );
    const prev = lastRows[0];

    let innings = match.current_innings;
    let seq = prev ? prev.seq + 1 : 1;
    let legalInCurrentOver = 0;
    let overNum = 0;

    if (prev && prev.innings === innings) {
        const { rows: overBalls } = await pool.query(
            'SELECT is_legal FROM balls WHERE match_id = $1 AND innings = $2 AND over_num = $3',
            [matchId, innings, prev.over_num]
        );
        const legalCount = overBalls.filter((b) => b.is_legal).length;
        if (legalCount >= 6) {
            await scoreCompletedOver(matchId, innings, prev.over_num);
            overNum = prev.over_num + 1;
            legalInCurrentOver = 0;
        } else {
            overNum = prev.over_num;
            legalInCurrentOver = legalCount;
        }
    }

    let currentStats = await computeMatchStats(matchId, innings);

    // End innings at 20 overs, 10 wickets, 120 legal balls, or when Innings 2 chases down target
    const targetReached =
        innings === 2 &&
        currentStats.target !== null &&
        currentStats.runs >= currentStats.target;

    if (
        overNum >= 20 ||
        currentStats.wickets >= 10 ||
        currentStats.legalBalls >= 120 ||
        targetReached
    ) {
        if (prev && prev.innings === innings) {
            await scoreCompletedOver(matchId, innings, prev.over_num);
        }

        const summaryStats = await computeMatchStats(matchId, innings);
        const summary = await generateInningsSummary(summaryStats);
        broadcast(matchId, { type: 'innings_summary', innings, summary });

        if (innings === 1) {
            innings = 2;
        } else {
            await pool.query('DELETE FROM balls WHERE match_id = $1', [matchId]);
            innings = 1;
        }

        overNum = 0;
        legalInCurrentOver = 0;
        const nextBattingTeam = innings === 1 ? match.team_a : match.team_b;
        await pool.query(
            'UPDATE matches SET current_innings = $1, batting_team = $2 WHERE id = $3',
            [innings, nextBattingTeam, matchId]
        );
        currentStats = await computeMatchStats(matchId, innings);
    }

    const activeBatters = innings === 1 ? TEAM_A_BATTERS : TEAM_B_BATTERS;
    const activeBowlers = innings === 1 ? TEAM_B_BOWLERS : TEAM_A_BOWLERS;

    const r = Math.random();
    const isWide = r > 0.92 && r <= 0.96;
    const isLegal = !isWide;
    const runsBatter = isWide ? 0 : [0, 1, 1, 2, 4, 6][Math.floor(Math.random() * 6)];
    const runsExtras = isWide ? 1 : 0;
    const isWicket = isLegal && runsBatter === 0 && Math.random() < 0.1;
    const ballInOver = isLegal ? legalInCurrentOver + 1 : legalInCurrentOver;
    const batter = activeBatters[Math.min(currentStats.wickets, activeBatters.length - 1)];
    const bowler = activeBowlers[overNum % activeBowlers.length];

    const { rows: inserted } = await pool.query(
        `INSERT INTO balls
      (match_id, seq, innings, over_num, ball_in_over, is_legal, batter, bowler, runs_batter, runs_extras, extra_type, is_wicket, wicket_type, commentary)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'')
     RETURNING *`,
        [
            matchId,
            seq,
            innings,
            overNum,
            ballInOver,
            isLegal,
            batter,
            bowler,
            runsBatter,
            runsExtras,
            isWide ? 'wd' : null,
            isWicket,
            isWicket ? 'bowled' : null,
        ]
    );

    const ball = inserted[0];
    const stats = await computeMatchStats(matchId, innings);

    // Fan out immediately (<1s) before LLM finishes
    broadcast(matchId, { type: 'ball', seq: ball.seq, ball, stats });

    // Non-blocking AI commentary
    generateBallCommentary(ball).then(async (commentary) => {
        await pool.query('UPDATE balls SET commentary = $1 WHERE id = $2', [commentary, ball.id]);
        broadcast(matchId, { type: 'commentary_update', seq: ball.seq, commentary });
    });

    return ball;
}

const inFlightMatches = new Set();

export function startSimulatorLoop(broadcast) {
    setInterval(async () => {
        try {
            const { rows } = await pool.query('SELECT id FROM matches WHERE sim_running = TRUE');
            for (const m of rows) {
                if (inFlightMatches.has(m.id)) continue;
                inFlightMatches.add(m.id);
                try {
                    await simulateOneBall(m.id, broadcast);
                } finally {
                    inFlightMatches.delete(m.id);
                }
            }
        } catch (err) {
            console.error('Simulator tick error:', err.message);
        }
    }, 3000);
}