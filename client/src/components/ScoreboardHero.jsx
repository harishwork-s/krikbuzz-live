import { useMemo } from 'react';
import {
  ballBadgeMeta,
  getActiveInningsTeams,
} from '../utils/cricket.js';
import { TeamFlag } from './TeamFlag.jsx';
import { IconBolt } from './Icons.jsx';

export default function ScoreboardHero({ matchMeta, stats, balls, connected }) {
  const recentBalls = useMemo(() => [...balls].slice(0, 12).reverse(), [balls]);
  const latestBall = balls[0] || null;

  const thisOverBalls = useMemo(() => {
    if (!latestBall) return [];
    const targetInnings = latestBall.innings ?? 1;
    const targetOver = latestBall.over_num;
    return balls
      .filter((b) => (b.innings ?? 1) === targetInnings && b.over_num === targetOver)
      .slice()
      .reverse();
  }, [balls, latestBall]);

  const thisOverRuns = useMemo(
    () => thisOverBalls.reduce((sum, b) => sum + (b.runs_batter || 0) + (b.runs_extras || 0), 0),
    [thisOverBalls]
  );

  const { activeInnings, battingTeam, bowlingTeam } = getActiveInningsTeams(
    matchMeta,
    stats
  );
  const battingTeamName = battingTeam;
  const bowlingTeamName = bowlingTeam;

  const maxOvers = 20;
  const oversFloat = (stats?.legalBalls || 0) / 6;
  const progressPct = Math.min(100, Math.round((oversFloat / maxOvers) * 100));

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#ecfdf5] via-[#e2fbf0] to-[#d1fae5] shadow-[0_14px_38px_-14px_rgba(5,150,105,0.22),0_2px_8px_rgba(6,78,59,0.05)]">
      {/* Soft Broadcast Light Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_10%_0%,rgba(255,255,255,0.65),transparent_60%),radial-gradient(ellipse_45%_45%_at_95%_100%,rgba(16,185,129,0.14),transparent_60%)]"
      />

      <div className="relative p-4 sm:p-7">
        {/* Top Meta Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50/95 border border-rose-300/80 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-rose-700 shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
              Live
            </span>
            <span className="text-xs font-medium text-[#047857]">
              T20 Simulator · Match{' '}
              <span className="text-[#064e3b] font-bold">#{matchMeta.id}</span>
            </span>
            <span className="text-emerald-700/40 hidden sm:inline">•</span>
            <span className="text-xs text-[#047857]">
              Innings{' '}
              <strong className="text-[#064e3b]">{activeInnings}</strong>{' '}
              of 2
            </span>
            {activeInnings === 2 && stats?.target != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-emerald-700/20 px-2.5 py-0.5 text-[11px] font-bold text-[#064e3b] tabular-nums shadow-xs">
                Target: {stats.target}
                <span className="text-emerald-700/40">·</span>
                <span className="text-[#047857]">
                  Need {stats.runsNeeded ?? Math.max(0, stats.target - stats.runs)}
                </span>
              </span>
            )}
          </div>

          <span
            className={`text-[11px] font-bold px-3 py-0.5 rounded-full border shadow-xs ${
              connected
                ? 'border-emerald-500/45 bg-emerald-600/15 text-[#065f46]'
                : 'border-amber-400/60 bg-amber-100/90 text-amber-900'
            }`}
          >
            {connected ? 'Real-time WebSocket' : 'Offline Cache'}
          </span>
        </div>

        {/* Main Score Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left: Teams & Hero Score */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="h-11 px-2.5 rounded-2xl border border-emerald-700/15 bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-xs">
                <TeamFlag name={battingTeamName} size="lg" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#064e3b] leading-tight">
                    {battingTeamName}
                  </h1>
                  <span
                    title="Currently batting"
                    className="h-2.5 w-2.5 rounded-full bg-emerald-600 ring-4 ring-emerald-500/25"
                  />
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#047857] mt-0.5">
                  <span>vs</span>
                  <TeamFlag name={bowlingTeamName} size="xs" />
                  <span className="text-[#065f46] font-semibold">
                    {bowlingTeamName}
                  </span>
                </div>
              </div>
            </div>

            {/* Big Broadcast Score */}
            <div className="flex items-baseline gap-2.5 sm:gap-4 flex-wrap">
              <div className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#064e3b] tabular-nums leading-none">
                {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}
              </div>
              <div className="flex flex-col">
                <span className="font-display text-base sm:text-xl font-extrabold text-[#065f46] tabular-nums leading-tight">
                  {stats?.overs ?? '0.0'} ov
                </span>
                <span className="text-[11px] text-[#047857] font-semibold">
                  of {maxOvers}.0 overs
                </span>
              </div>
            </div>

            {/* Innings Progress Bar */}
            <div className="max-w-md space-y-1.5">
              <div className="h-2 w-full rounded-full bg-emerald-950/10 overflow-hidden border border-emerald-700/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-[#047857] tabular-nums">
                <span>Innings Progress</span>
                <span>{progressPct}% complete</span>
              </div>
            </div>
          </div>

          {/* Right: Frosted White/Mint Stat Sub-Cards */}
          <div className="md:col-span-5 grid grid-cols-2 gap-2 sm:gap-3 min-w-0">
            <div className="min-w-0 rounded-2xl border border-emerald-700/15 bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 shadow-xs hover:bg-white/95 transition-colors">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#047857] truncate">
                Current Run Rate
              </div>
              <div className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#064e3b] tabular-nums">
                {stats?.runRate ?? '0.00'}
              </div>
              <div className="text-[10px] text-[#047857]/80 mt-0.5">runs per over</div>
            </div>

            <div className="min-w-0 rounded-2xl border border-emerald-700/15 bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 shadow-xs hover:bg-white/95 transition-colors">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#047857] truncate">
                This Over
              </div>
              <div className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#064e3b] tabular-nums">
                {thisOverRuns}
                <span className="text-xs font-semibold text-[#047857] ml-1">runs</span>
              </div>
              <div className="text-[10px] text-[#047857]/80 mt-0.5">
                Over {(latestBall?.over_num ?? 0) + 1}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-emerald-700/15 bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 shadow-xs hover:bg-white/95 transition-colors">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#047857] truncate">
                Top Batter
              </div>
              <div className="mt-1 font-bold text-xs sm:text-sm text-[#064e3b] truncate">
                {stats?.topScorer ? stats.topScorer.batter : '—'}
              </div>
              <div className="text-xs font-bold text-[#065f46] tabular-nums mt-0.5">
                {stats?.topScorer
                  ? `${stats.topScorer.runs} (${stats.topScorer.balls})`
                  : 'Waiting'}
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-emerald-700/15 bg-white/80 backdrop-blur-sm p-3 sm:p-3.5 shadow-xs hover:bg-white/95 transition-colors">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#047857] truncate">
                Extras
              </div>
              <div className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-amber-700 tabular-nums">
                {stats?.extrasTotal ?? 0}
              </div>
              <div className="text-[10px] text-[#047857]/80 mt-0.5 tabular-nums">
                Wd: {stats?.extrasBreakdown?.wides ?? 0}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Active Matchup & Recent Balls Momentum Strip */}
        <div className="mt-5 rounded-2xl bg-white/50 backdrop-blur-sm px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#047857] min-w-0">
            <IconBolt className="w-3.5 h-3.5 text-[#065f46] shrink-0" />
            {latestBall ? (
              <span className="truncate">
                Last ball:{' '}
                <strong className="text-[#064e3b]">{latestBall.bowler}</strong>{' '}
                <span className="text-emerald-700/60">to</span>{' '}
                <strong className="text-[#064e3b]">{latestBall.batter}</strong>
                {latestBall.is_wicket && (
                  <span className="ml-2 rounded-full bg-rose-600 text-white px-2 py-0.5 text-[10px] font-bold shadow-xs">
                    WICKET
                  </span>
                )}
              </span>
            ) : (
              <span>Waiting for the first delivery…</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#047857] mr-1 shrink-0">
              Recent
            </span>
            {recentBalls.length === 0 ? (
              <span className="text-[11px] text-[#047857]">—</span>
            ) : (
              recentBalls.map((b, idx) => {
                const m = ballBadgeMeta(b);
                const prev = recentBalls[idx - 1];
                const isNewOver = prev && prev.over_num !== b.over_num;
                return (
                  <div key={b.seq} className="flex items-center gap-1.5 shrink-0">
                    {isNewOver && (
                      <span
                        className="h-5 w-px bg-emerald-700/25 mx-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      title={`Over ${b.over_num}.${b.ball_in_over} · ${b.bowler} to ${b.batter}`}
                      className={`animate-kb-pop h-7 min-w-7 px-1.5 rounded-full border text-[11px] font-extrabold flex items-center justify-center tabular-nums ${m.cls}`}
                    >
                      {m.label}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
