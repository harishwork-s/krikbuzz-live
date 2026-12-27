import { useState } from 'react';
import {
  UPCOMING_FIXTURES,
  getActiveInningsTeams,
} from '../utils/cricket.js';
import { TeamFlag } from './TeamFlag.jsx';
import {
  IconArrowRight,
  IconCalendar,
  IconClock,
  IconMapPin,
} from './Icons.jsx';

export default function ScheduleView({ matchMeta, stats, onOpenMatch }) {
  const [filter, setFilter] = useState('all');
  const { activeInnings, battingTeam, bowlingTeam } = getActiveInningsTeams(
    matchMeta,
    stats
  );

  const showLive = filter === 'all' || filter === 'live';
  const showUpcoming = filter === 'all' || filter === 'upcoming';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#ecfdf5] via-[#e2fbf0] to-[#d1fae5] shadow-[0_14px_38px_-14px_rgba(5,150,105,0.2),0_2px_8px_rgba(6,78,59,0.05)] p-5 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_12%_0%,rgba(255,255,255,0.7),transparent_60%)]"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-emerald-700/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#065f46]">
              <IconCalendar className="w-3.5 h-3.5 text-emerald-600" />
              Fixtures &amp; Schedule
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#064e3b]">
              Cricket Match Schedule
            </h1>
            <p className="text-sm text-[#047857] leading-relaxed">
              Track the live T20 simulator match and upcoming international fixtures in Indian Standard Time (IST).
            </p>
          </div>

          <div className="w-full sm:w-auto flex items-center gap-1 rounded-2xl bg-white/80 border border-emerald-700/15 p-1 overflow-x-auto no-scrollbar">
            {[
              ['all', 'All (3)'],
              ['live', 'Live (1)'],
              ['upcoming', 'Upcoming (2)'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`flex-1 sm:flex-none whitespace-nowrap min-h-[38px] rounded-xl px-3 sm:px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  filter === id
                    ? 'bg-[#065f46] text-white shadow-sm'
                    : 'text-[#047857] hover:bg-emerald-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Fixture List */}
      <div className="space-y-4">
        {showLive && (
          <article className="kb-card kb-card-hover rounded-3xl p-5 sm:p-6 border-emerald-200/90 bg-gradient-to-r from-emerald-50/55 via-white to-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-3 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-rose-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                    Live Now
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    T20 Match Centre · #{matchMeta.id}
                  </span>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <span className="text-xs text-slate-500">
                    Innings {activeInnings} of 2
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 px-2 rounded-xl bg-white border border-emerald-200/80 flex items-center justify-center shadow-xs">
                      <TeamFlag name={battingTeam} size="md" />
                    </div>
                    <div>
                      <div className="font-display text-base font-extrabold text-slate-900">
                        {battingTeam}
                      </div>
                      <div className="text-xs font-bold text-[#065f46] tabular-nums">
                        {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}{' '}
                        <span className="text-slate-500 font-medium">
                          ({stats?.overs ?? '0.0'} ov)
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-bold uppercase text-slate-400">vs</span>

                  <div className="flex items-center gap-2.5">
                    <div className="h-10 px-2 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                      <TeamFlag name={bowlingTeam} size="md" />
                    </div>
                    <div>
                      <div className="font-display text-base font-extrabold text-slate-900">
                        {bowlingTeam}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        CRR {stats?.runRate ?? '0.00'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenMatch('feed')}
                className="w-full md:w-auto shrink-0 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/25 cursor-pointer"
              >
                <span>Open Live Match</span>
                <IconArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        )}

        {showUpcoming &&
          UPCOMING_FIXTURES.map((fixture) => (
            <article key={fixture.id} className="kb-card rounded-3xl p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-3 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-600">
                      Upcoming
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {fixture.format}
                    </span>
                    <span className="text-slate-300 hidden sm:inline">•</span>
                    <span className="text-xs text-slate-500">{fixture.series}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="flex items-center gap-2.5">
                      <TeamFlag code={fixture.team_a_code} name={fixture.team_a} size="md" />
                      <span className="font-display text-base font-extrabold text-slate-900">
                        {fixture.team_a}
                      </span>
                    </div>

                    <span className="text-xs font-bold uppercase text-slate-400">vs</span>

                    <div className="flex items-center gap-2.5">
                      <TeamFlag code={fixture.team_b_code} name={fixture.team_b} size="md" />
                      <span className="font-display text-base font-extrabold text-slate-900">
                        {fixture.team_b}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-0.5">
                    <span className="inline-flex items-center gap-1.5">
                      <IconMapPin className="w-3.5 h-3.5 text-slate-400" />
                      {fixture.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <IconClock className="w-3.5 h-3.5 text-emerald-600" />
                      {fixture.schedule}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Coverage
                  </div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">
                    Opens at Toss
                  </div>
                </div>
              </div>
            </article>
          ))}
      </div>
    </div>
  );
}
