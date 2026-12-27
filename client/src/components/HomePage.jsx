import { useMemo } from 'react';
import {
  UPCOMING_FIXTURES,
  ballBadgeMeta,
  getActiveInningsTeams,
} from '../utils/cricket.js';
import { TeamFlag } from './TeamFlag.jsx';
import {
  IconArrowRight,
  IconCalendar,
  IconChat,
  IconClock,
  IconList,
  IconMapPin,
  IconSparkles,
  IconTrophy,
} from './Icons.jsx';

const FEATURE_SHORTCUTS = [
  {
    tab: 'scorecard',
    title: 'Full Scorecard',
    desc: 'Live batting, bowling, extras & strike rates',
    Icon: IconList,
    tint: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    tab: 'predict',
    title: 'Over Predictions',
    desc: 'Call the next over bucket & climb the board',
    Icon: IconTrophy,
    tint: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    tab: 'chat',
    title: 'Stadium Chat',
    desc: 'AI-moderated real-time reactions with fans',
    Icon: IconChat,
    tint: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    tab: 'ask',
    title: 'Ask the Match',
    desc: 'Grounded AI answers straight from ball data',
    Icon: IconSparkles,
    tint: 'bg-violet-50 text-violet-700 border-violet-200',
  },
];

export default function HomePage({
  matchMeta,
  stats,
  balls,
  connected,
  onOpenMatch,
}) {
  const recentBalls = useMemo(() => [...balls].slice(0, 6).reverse(), [balls]);
  const { activeInnings, battingTeam, bowlingTeam } = getActiveInningsTeams(
    matchMeta,
    stats
  );

  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Featured Cricket Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#ecfdf5] via-[#e2fbf0] to-[#d1fae5] shadow-[0_14px_38px_-14px_rgba(5,150,105,0.22),0_2px_8px_rgba(6,78,59,0.05)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_12%_0%,rgba(255,255,255,0.7),transparent_60%),radial-gradient(ellipse_45%_45%_at_95%_100%,rgba(16,185,129,0.16),transparent_60%)]"
        />

        <div className="relative p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Spotlight Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-300/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-rose-700 shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                Live
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                T20 Match Centre · Featured Fixture
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#064e3b] leading-[1.08]">
                {matchMeta.team_a}{' '}
                <span className="text-emerald-700/60 font-semibold">vs</span>{' '}
                {matchMeta.team_b}
              </h1>
              <p className="text-sm sm:text-[15px] text-[#047857] max-w-xl leading-relaxed">
                Follow every delivery with sub-second ball-by-ball commentary, live
                over predictions, AI-moderated stadium chat, and grounded match Q&amp;A.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenMatch('feed')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-2xl bg-[#065f46] px-6 py-3 text-sm font-bold text-white hover:bg-[#064e3b] transition shadow-md shadow-emerald-900/20 cursor-pointer"
              >
                <span>Open Live Match Centre</span>
                <IconArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenMatch('scorecard')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-2xl border border-emerald-700/20 bg-white/80 px-5 py-3 text-sm font-bold text-[#065f46] hover:bg-white transition cursor-pointer"
              >
                <IconList className="w-4 h-4" />
                <span>View Scorecard</span>
              </button>
            </div>
          </div>

          {/* Right Live Match Snapshot Card */}
          <div className="lg:col-span-5 min-w-0">
            <div className="rounded-3xl border border-emerald-700/15 bg-white/85 backdrop-blur-sm p-4 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#047857]">
                  Innings {activeInnings} of 2 · #{matchMeta.id}
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    connected
                      ? 'border-emerald-400/50 bg-emerald-50 text-emerald-700'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                  }`}
                >
                  {connected ? 'Live Feed' : 'Cached'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-11 px-2 rounded-2xl border border-emerald-700/15 bg-white flex items-center justify-center shadow-xs shrink-0">
                    <TeamFlag name={battingTeam} size="md" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-extrabold text-[#064e3b] truncate">
                      {battingTeam}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#047857] truncate">
                      <span>vs</span>
                      <TeamFlag name={bowlingTeam} size="xs" />
                      <span className="truncate">{bowlingTeam}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#064e3b] tabular-nums leading-none">
                    {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}
                  </div>
                  <div className="text-xs font-bold text-[#065f46] tabular-nums mt-1">
                    {stats?.overs ?? '0.0'} ov
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-xl bg-emerald-50/80 border border-emerald-700/10 px-3 py-2">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-[#047857]">
                    CRR
                  </div>
                  <div className="font-display text-base font-extrabold text-[#064e3b] tabular-nums">
                    {stats?.runRate ?? '0.00'}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50/80 border border-emerald-700/10 px-3 py-2">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-[#047857]">
                    Extras
                  </div>
                  <div className="font-display text-base font-extrabold text-amber-700 tabular-nums">
                    {stats?.extrasTotal ?? 0}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50/80 border border-emerald-700/10 px-3 py-2 min-w-0">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-[#047857]">
                    Top Bat
                  </div>
                  <div className="font-display text-sm font-extrabold text-[#064e3b] tabular-nums truncate">
                    {stats?.topScorer ? `${stats.topScorer.runs}*` : '—'}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-emerald-700/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#047857] shrink-0">
                  Recent Balls
                </span>
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {recentBalls.length === 0 ? (
                    <span className="text-[11px] text-[#047857]">Waiting…</span>
                  ) : (
                    recentBalls.map((b) => {
                      const m = ballBadgeMeta(b);
                      return (
                        <span
                          key={b.seq}
                          className={`h-6 min-w-6 px-1 rounded-full border text-[10px] font-extrabold flex items-center justify-center tabular-nums shrink-0 ${m.cls}`}
                        >
                          {m.label}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Matches Section (Exactly 3 Cards) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
              Matches
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Jump into the live T20 match centre or check upcoming international fixtures.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600">
            <IconCalendar className="w-3.5 h-3.5 text-emerald-600" />
            3 Fixtures
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: LIVE Match (Opens demo match centre) */}
          <button
            type="button"
            onClick={() => onOpenMatch('feed')}
            className="group text-left kb-card kb-card-hover rounded-3xl p-5 flex flex-col justify-between gap-5 cursor-pointer border-emerald-200/90 bg-gradient-to-b from-emerald-50/55 via-white to-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-rose-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                  Live
                </span>
                <span className="text-[11px] font-semibold text-emerald-700">
                  T20 · Match #{matchMeta.id}
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TeamFlag name={battingTeam} size="md" />
                    <span className="font-display text-sm font-extrabold text-slate-900 truncate">
                      {battingTeam}
                    </span>
                  </div>
                  <span className="font-display text-base font-extrabold text-[#064e3b] tabular-nums shrink-0">
                    {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TeamFlag name={bowlingTeam} size="md" />
                    <span className="font-display text-sm font-bold text-slate-700 truncate">
                      {bowlingTeam}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
                    {stats?.overs ?? '0.0'} ov
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-emerald-50/80 border border-emerald-200/70 px-3 py-2 text-[11px] font-semibold text-[#065f46]">
                <span>Innings {activeInnings} in progress</span>
                <span className="tabular-nums">CRR {stats?.runRate ?? '0.00'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 group-hover:text-emerald-800">
              <span>Enter Live Match Centre</span>
              <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* Cards 2 & 3: Upcoming Fixtures */}
          {UPCOMING_FIXTURES.map((fixture) => (
            <article
              key={fixture.id}
              className="kb-card rounded-3xl p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-600">
                    Upcoming
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {fixture.format}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <TeamFlag code={fixture.team_a_code} name={fixture.team_a} size="md" />
                    <span className="font-display text-sm font-extrabold text-slate-900 truncate">
                      {fixture.team_a}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <TeamFlag code={fixture.team_b_code} name={fixture.team_b} size="md" />
                    <span className="font-display text-sm font-extrabold text-slate-900 truncate">
                      {fixture.team_b}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <IconMapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{fixture.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IconClock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium text-slate-700">{fixture.schedule}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Pre-match · Opens at toss</span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Scheduled
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Match Centre Features Strip */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-slate-500">
          Inside the Live Match Centre
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {FEATURE_SHORTCUTS.map(({ tab, title, desc, Icon, tint }) => (
            <button
              key={tab}
              type="button"
              onClick={() => onOpenMatch(tab)}
              className="group text-left kb-card kb-card-hover rounded-2xl p-4 flex items-start gap-3 cursor-pointer"
            >
              <span
                className={`h-9 w-9 shrink-0 rounded-xl border flex items-center justify-center ${tint}`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {title}
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                  {desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
