import { useMemo } from 'react';
import { ballBadgeMeta, groupBallsByOver } from '../utils/cricket.js';
import { IconRadio, IconSparkles } from './Icons.jsx';

export default function CommentaryFeed({ balls, loading }) {
  const overGroups = useMemo(() => groupBallsByOver(balls), [balls]);

  return (
    <section className="kb-card rounded-3xl flex flex-col h-[480px] sm:h-[520px] lg:h-[580px] overflow-hidden">
      {/* Sticky Panel Header */}
      <div className="shrink-0 px-4 sm:px-5 py-3 sm:py-3.5 border-b border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-7 rounded-lg bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center">
            <IconRadio className="w-3.5 h-3.5" />
          </span>
          <div>
            <h2 className="font-display text-sm font-extrabold text-slate-900 leading-none">
              Ball-by-Ball Commentary
            </h2>
            <p className="text-[10px] text-slate-500 mt-1">
              Live updates grouped by over · Scroll for earlier deliveries
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-emerald-700">
            <IconSparkles className="w-3 h-3" />
            AI Powered
          </span>
          <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-slate-600 tabular-nums">
            {balls.length} balls
          </span>
        </div>
      </div>

      {/* Scrollable Feed Body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 sm:px-5 py-3.5 sm:py-4 space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl border border-slate-200/60 kb-shimmer"
              />
            ))}
          </div>
        ) : balls.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-2 py-8">
            <div className="h-11 w-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <IconSparkles className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-slate-900 text-base">
              Waiting for the first delivery
            </h3>
            <p className="text-xs text-slate-500 max-w-xs">
              Live ball-by-ball commentary will stream here automatically the moment the next ball is bowled.
            </p>
          </div>
        ) : (
          overGroups.map((group) => (
            <div key={group.key} className="space-y-2">
              {/* Over Summary Divider */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white tabular-nums">
                    Over {group.overNum + 1}
                  </span>
                  <span className="text-xs text-slate-500">
                    Inn {group.innings} · <strong className="text-slate-800">{group.bowler}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1">
                    {group.balls
                      .slice()
                      .reverse()
                      .map((b) => {
                        const m = ballBadgeMeta(b);
                        return (
                          <span
                            key={b.seq}
                            className={`h-5 min-w-5 px-1 rounded-full border text-[10px] font-bold flex items-center justify-center tabular-nums ${m.cls}`}
                          >
                            {m.label}
                          </span>
                        );
                      })}
                  </div>
                  <span className="text-xs font-extrabold text-slate-900 tabular-nums pl-2 sm:border-l sm:border-slate-200">
                    {group.runs} <span className="text-slate-500 font-medium">runs</span>
                    {group.wickets > 0 && (
                      <span className="text-rose-600 ml-1.5">{group.wickets}W</span>
                    )}
                  </span>
                </div>
              </div>

              {/* Delivery Rows */}
              <div className="space-y-2">
                {group.balls.map((b) => {
                  const badge = ballBadgeMeta(b);
                  return (
                    <article
                      key={b.seq}
                      className={`animate-kb-in rounded-2xl border p-3 sm:p-3.5 flex gap-2.5 sm:gap-3 items-start transition-colors hover:border-slate-300 min-w-0 ${badge.rowTint}`}
                    >
                      <div className="shrink-0 flex flex-col items-center w-11 pt-0.5">
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {b.over_num}.{b.ball_in_over}
                        </span>
                        <span
                          className={`mt-1 inline-flex h-7 min-w-7 px-1.5 rounded-full border text-[11px] font-extrabold items-center justify-center tabular-nums ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap text-xs">
                            <span className="font-bold text-slate-900">{b.bowler}</span>
                            <span className="text-slate-400">to</span>
                            <span className="font-bold text-slate-900">{b.batter}</span>
                            <span
                              className={`rounded-md border px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${badge.tagCls}`}
                            >
                              {badge.tag}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                            #{b.seq}
                          </span>
                        </div>

                        <p className="text-[13px] text-slate-700 leading-relaxed">
                          {b.commentary ? (
                            b.commentary
                          ) : (
                            <span className="inline-flex items-center gap-1.5 italic text-slate-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Generating live AI commentary…
                            </span>
                          )}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
