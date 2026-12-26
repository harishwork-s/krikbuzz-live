import { useMemo } from 'react';
import { computeOverMomentum } from '../utils/cricket.js';
import { IconChart, IconMic, IconSparkles, IconTrophy } from './Icons.jsx';

export default function Sidebar({
  stats,
  balls,
  question,
  setQuestion,
  answer,
  asking,
  listening,
  onAsk,
  onVoiceAsk,
}) {
  const battingTable = stats?.battingTable || [];
  const bowlingTable = stats?.bowlingTable || [];
  const momentum = useMemo(() => computeOverMomentum(balls, 8), [balls]);
  const maxOverRuns = Math.max(8, ...momentum.map((m) => m.runs));

  return (
    <aside className="flex flex-col gap-3.5">
      {/* Runs per Over Momentum Chart */}
      <div className="kb-card rounded-3xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IconChart className="w-4 h-4 text-emerald-600" />
            <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Over Momentum
            </h2>
          </div>
          <span className="text-[10px] font-semibold text-slate-500">
            Runs / over
          </span>
        </div>

        {momentum.length === 0 ? (
          <div className="h-20 rounded-2xl border border-slate-200/80 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
            Waiting for overs…
          </div>
        ) : (
          <div className="flex items-end justify-between gap-1.5 h-20 pt-3 px-1 border-b border-slate-200">
            {momentum.map((item) => {
              const heightPct = Math.max(12, Math.round((item.runs / maxOverRuns) * 100));
              const hasWicket = item.wickets > 0;
              return (
                <div
                  key={item.key}
                  className="flex-1 flex flex-col items-center justify-end h-full gap-0.5 group"
                  title={`Over ${item.over}: ${item.runs} runs${hasWicket ? `, ${item.wickets} wicket(s)` : ''}`}
                >
                  <span className="text-[9px] font-bold text-slate-600 tabular-nums group-hover:text-slate-900 leading-none">
                    {item.runs}
                  </span>
                  <div className="relative w-full max-w-[26px] flex items-end justify-center flex-1">
                    {hasWicket && (
                      <span
                        title={`${item.wickets} wicket(s)`}
                        className="absolute -top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white z-10"
                      />
                    )}
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        item.runs >= 11
                          ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                          : hasWicket
                          ? 'bg-gradient-to-t from-rose-600 to-rose-400'
                          : 'bg-gradient-to-t from-sky-600 to-sky-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-semibold text-slate-500 tabular-nums pb-0.5 leading-none">
                    {item.over}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Ask AI Widget */}
      <div className="kb-card rounded-3xl p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IconSparkles className="w-4 h-4 text-emerald-600" />
            <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Quick Ask AI
            </h2>
          </div>
          <button
            type="button"
            onClick={onVoiceAsk}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
              listening
                ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-emerald-700 hover:border-emerald-200'
            }`}
          >
            <IconMic className="w-3 h-3" />
            {listening ? 'Listening' : 'Voice'}
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAsk();
          }}
          className="flex gap-2"
        >
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about score or batters…"
            className="flex-1 min-w-0 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={asking}
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shrink-0"
          >
            {asking ? '…' : 'Go'}
          </button>
        </form>

        {answer && (
          <p className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-2.5 text-xs text-slate-800 leading-relaxed">
            {answer}
          </p>
        )}
      </div>

      {/* Top Performers */}
      <div className="kb-card rounded-3xl p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <IconTrophy className="w-4 h-4 text-amber-500" />
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-slate-800">
            Top Performers
          </h2>
        </div>

        <div className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Batting
          </div>
          {battingTable.length === 0 ? (
            <div className="text-xs text-slate-400">—</div>
          ) : (
            battingTable.slice(0, 3).map((b, idx) => (
              <div
                key={b.batter}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
              >
                <span className="flex items-center gap-2 text-slate-800 font-semibold min-w-0">
                  <span
                    className={`h-5 w-5 shrink-0 rounded-md text-[10px] font-extrabold flex items-center justify-center ${
                      idx === 0
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200/70 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate">{b.batter}</span>
                </span>
                <span className="font-display font-bold text-emerald-700 tabular-nums shrink-0 ml-2">
                  {b.runs} <span className="text-slate-400 font-normal">({b.balls})</span>
                </span>
              </div>
            ))
          )}
        </div>

        {bowlingTable.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bowling
            </div>
            {bowlingTable.slice(0, 2).map((b) => (
              <div
                key={b.bowler}
                className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
              >
                <span className="text-slate-800 font-semibold truncate">{b.bowler}</span>
                <span className="font-display font-bold text-rose-600 tabular-nums shrink-0 ml-2">
                  {b.wickets}W <span className="text-slate-400 font-normal">/ {b.runsConceded}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
