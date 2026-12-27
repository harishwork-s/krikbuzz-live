import { useMemo } from 'react';
import { avatarColor } from '../utils/cricket.js';
import { IconLock, IconSparkles, IconTrophy } from './Icons.jsx';

const BUCKET_OPTIONS = [
  { id: '0-5', label: '0–5', desc: 'Quiet / Defensive' },
  { id: '6-10', label: '6–10', desc: 'Balanced Over' },
  { id: '11+', label: '11+', desc: 'Big Hitting' },
];

function runsToBucket(avgRuns) {
  if (avgRuns <= 5) return '0-5';
  if (avgRuns <= 10) return '6-10';
  return '11+';
}

function formatBucketLabel(bucketId) {
  return bucketId === '0-5' ? '0–5' : bucketId === '6-10' ? '6–10' : '11+';
}

function formatOrdinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function computeCompletedOverTotals(balls, activeInnings) {
  if (!Array.isArray(balls) || balls.length === 0) return [];
  const overMap = new Map();

  for (const b of balls) {
    if (!b || typeof b !== 'object') continue;
    const innings = Number(b.innings ?? 1);
    const overNum = Number(b.over_num);
    if (Number.isNaN(overNum)) continue;
    if (activeInnings != null && innings !== activeInnings) continue;

    const key = `${innings}-${overNum}`;
    if (!overMap.has(key)) {
      overMap.set(key, { innings, overNum, runs: 0, legalBalls: 0 });
    }
    const entry = overMap.get(key);
    entry.runs += (Number(b.runs_batter) || 0) + (Number(b.runs_extras) || 0);
    if (b.is_legal !== false) entry.legalBalls += 1;
  }

  return Array.from(overMap.values())
    .filter((o) => o.legalBalls >= 6)
    .sort((a, b) => a.innings - b.innings || a.overNum - b.overNum);
}

export default function PredictPanel({
  stats,
  balls = [],
  bucket,
  setBucket,
  token,
  predStatus,
  lockedPrediction = null,
  isSubmitting = false,
  leaderboard,
  onSubmitPrediction,
  onOpenAuth,
}) {
  const nextOver = Math.floor((stats?.legalBalls || 0) / 6) + 1;
  const activeInnings = stats?.innings ?? null;
  const isLocked = Boolean(lockedPrediction);
  const effectiveBucket = isLocked ? lockedPrediction.bucket : bucket;

  const aiGuess = useMemo(() => {
    const completed = computeCompletedOverTotals(balls, activeInnings);
    if (completed.length < 2) {
      return { ready: false, count: completed.length };
    }
    const recent = completed.slice(-4);
    const totalRuns = recent.reduce((sum, o) => sum + o.runs, 0);
    const avg = totalRuns / recent.length;
    const bucketId = runsToBucket(avg);
    return {
      ready: true,
      bucket: bucketId,
      label: formatBucketLabel(bucketId),
      avg: avg.toFixed(1),
      count: recent.length,
    };
  }, [balls, activeInnings]);

  return (
    <div className="space-y-4 lg:h-[580px] lg:overflow-y-auto lg:pr-1">
      {/* Prediction Card */}
      <section className="kb-card rounded-3xl p-4 sm:p-6 space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-700">
                <IconLock className="w-3 h-3" />
                Over Predictor · Fan Guess / Pick
              </div>
            </div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Predict how many runs will they hit in the {formatOrdinal(nextOver)} over?
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Make your own fan guess before the over starts (not an official or guaranteed forecast). Exact hit <strong className="text-emerald-700">+10 pts</strong> · Adjacent <strong className="text-sky-700">+3 pts</strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isLocked && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-[#065f46] tabular-nums">
                <IconLock className="w-3.5 h-3.5 text-emerald-600" />
                Locked for Over {nextOver} ({formatBucketLabel(lockedPrediction.bucket)})
              </span>
            )}
            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 tabular-nums">
              Target: Over {nextOver}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {aiGuess.ready ? (
              <>
                <button
                  type="button"
                  disabled={isLocked || isSubmitting}
                  onClick={() => setBucket(aiGuess.bucket)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-emerald-300/80 px-2.5 py-1 text-[11px] font-extrabold text-[#065f46] hover:bg-emerald-100/70 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer tabular-nums"
                  title={isLocked ? 'Prediction already locked for this over' : 'Click to select this estimate as your fan guess'}
                >
                  <IconSparkles className="w-3 h-3 text-emerald-600" />
                  AI Guess: {aiGuess.label} (avg {aiGuess.avg}/ov · est.)
                </button>
                <span className="text-[11px] text-[#047857]">
                  Last {aiGuess.count} completed overs
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                <IconSparkles className="w-3 h-3 text-slate-400" />
                AI Guess: — (waiting for over data)
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium text-slate-500">
            Estimate only — your locked pick is what gets scored
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {BUCKET_OPTIONS.map((opt) => {
            const active = effectiveBucket === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isLocked || isSubmitting}
                onClick={() => setBucket(opt.id)}
                className={`group min-h-[64px] rounded-2xl border p-4 text-left transition ${
                  isLocked || isSubmitting ? 'cursor-not-allowed opacity-85' : 'cursor-pointer'
                } ${
                  active
                    ? 'bg-emerald-50 border-emerald-500 shadow-sm shadow-emerald-500/15'
                    : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-display text-xl font-extrabold tabular-nums ${
                      active ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span
                    className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition ${
                      active ? 'border-emerald-600 bg-emerald-600' : 'border-slate-300'
                    }`}
                  >
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{opt.desc}</div>
              </button>
            );
          })}
        </div>

        {token ? (
          <button
            type="button"
            disabled={isLocked || isSubmitting}
            onClick={onSubmitPrediction}
            className={`w-full min-h-[48px] rounded-2xl py-3.5 px-4 text-sm font-extrabold transition flex items-center justify-center gap-2 ${
              isLocked
                ? 'bg-emerald-100 border border-emerald-300 text-[#065f46] cursor-not-allowed'
                : isSubmitting
                ? 'bg-emerald-500 text-white opacity-80 cursor-wait'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-600/25 cursor-pointer'
            }`}
          >
            {isLocked ? (
              <>
                <IconLock className="w-4 h-4" />
                <span>
                  Locked for Over {nextOver} ({formatBucketLabel(lockedPrediction.bucket)})
                </span>
              </>
            ) : isSubmitting ? (
              <span>Locking Prediction…</span>
            ) : (
              <span>Lock Prediction ({bucket} runs for Over {nextOver})</span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full min-h-[48px] rounded-2xl border border-emerald-300 bg-emerald-50 py-3.5 px-4 text-sm font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
          >
            Sign In to Lock Your Prediction
          </button>
        )}

        {predStatus && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
          >
            {predStatus}
          </div>
        )}
      </section>

      {/* Leaderboard Card */}
      <section className="kb-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center">
              <IconTrophy className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-extrabold text-slate-900">
                Live Leaderboard
              </h2>
              <p className="text-[11px] text-slate-500">
                Ranked by prediction points
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
            {leaderboard.length} fans
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No predictions scored yet. Be the first on the board!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {leaderboard.map((row) => {
              const rankBadge =
                row.rank === 1
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : row.rank === 2
                  ? 'bg-slate-200/80 text-slate-700 border-slate-300'
                  : row.rank === 3
                  ? 'bg-orange-100 text-orange-800 border-orange-200'
                  : 'bg-slate-50 text-slate-500 border-slate-200';

              return (
                <div
                  key={row.user_id}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-7 w-7 shrink-0 rounded-lg border text-xs font-extrabold flex items-center justify-center tabular-nums ${rankBadge}`}
                    >
                      {row.rank}
                    </span>
                    <span
                      className={`h-8 w-8 shrink-0 rounded-full border text-xs font-bold flex items-center justify-center ${avatarColor(
                        row.name
                      )}`}
                    >
                      {row.name?.charAt(0)?.toUpperCase() || '?'}
                    </span>
                    <span className="font-semibold text-sm text-slate-900 truncate">
                      {row.name}
                    </span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-display font-extrabold text-sm text-emerald-700 tabular-nums">
                      {row.points}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-1">pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
