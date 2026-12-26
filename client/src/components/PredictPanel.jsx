import { avatarColor } from '../utils/cricket.js';
import { IconLock, IconTrophy } from './Icons.jsx';

const BUCKET_OPTIONS = [
  { id: '0-5', label: '0–5', desc: 'Quiet / Defensive' },
  { id: '6-10', label: '6–10', desc: 'Balanced Over' },
  { id: '11+', label: '11+', desc: 'Big Hitting' },
];

export default function PredictPanel({
  stats,
  bucket,
  setBucket,
  token,
  predStatus,
  leaderboard,
  onSubmitPrediction,
  onOpenAuth,
}) {
  const nextOver = Math.floor((stats?.legalBalls || 0) / 6) + 1;

  return (
    <div className="space-y-4 lg:h-[580px] lg:overflow-y-auto lg:pr-1">
      {/* Prediction Card */}
      <section className="kb-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 mb-1">
              <IconLock className="w-3 h-3" />
              Over Predictor
            </div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Predict Over {nextOver} Runs
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Locks before the over starts. Exact hit <strong className="text-emerald-700">+10 pts</strong> · Adjacent <strong className="text-sky-700">+3 pts</strong>
            </p>
          </div>
          <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 tabular-nums">
            Target: Over {nextOver}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {BUCKET_OPTIONS.map((opt) => {
            const active = bucket === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBucket(opt.id)}
                className={`group rounded-2xl border p-4 text-left transition cursor-pointer ${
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
            onClick={onSubmitPrediction}
            className="w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/25 cursor-pointer"
          >
            Lock Prediction ({bucket} runs for Over {nextOver})
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full rounded-2xl border border-emerald-300 bg-emerald-50 py-3.5 text-sm font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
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
