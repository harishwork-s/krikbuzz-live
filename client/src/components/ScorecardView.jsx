import {
  calcStrikeRate,
  getActiveInningsTeams,
} from '../utils/cricket.js';
import { TeamFlag } from './TeamFlag.jsx';

export default function ScorecardView({ matchMeta, stats }) {
  const battingTable = stats?.battingTable || [];
  const bowlingTable = stats?.bowlingTable || [];
  const maxRuns = Math.max(1, ...battingTable.map((r) => r.runs));
  const maxWickets = Math.max(1, ...bowlingTable.map((r) => r.wickets));

  const { activeInnings, battingTeam, bowlingTeam } = getActiveInningsTeams(
    matchMeta,
    stats
  );

  return (
    <div className="space-y-4">
      {/* Batting Card */}
      <section className="kb-card rounded-3xl overflow-hidden flex flex-col">
        {/* Fixed Card Header */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 px-2 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0">
              <TeamFlag name={battingTeam} size="md" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-extrabold text-slate-900 truncate">
                {battingTeam} Batting
              </h2>
              <p className="text-[11px] text-slate-500">
                Innings {activeInnings} scorecard
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="font-display text-lg font-extrabold text-slate-900 tabular-nums leading-none">
              {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}
            </div>
            <div className="text-[10px] text-emerald-700 font-bold tabular-nums mt-0.5">
              {stats?.overs ?? '0.0'} ov · CRR {stats?.runRate ?? '0.00'}
            </div>
          </div>
        </div>

        {battingTable.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No batting data recorded yet.
          </div>
        ) : (
          <>
            {/* Fixed Column Headers */}
            <div className="shrink-0 grid grid-cols-[minmax(0,1fr)_36px_34px_48px] sm:grid-cols-[minmax(0,1fr)_48px_48px_60px] items-center px-4 sm:px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50/50">
              <span>Batter</span>
              <span className="text-right">R</span>
              <span className="text-right">B</span>
              <span className="text-right">SR</span>
            </div>

            {/* Independent Scrollable Batter Rows */}
            <div className="max-h-64 overflow-y-auto overflow-x-hidden divide-y divide-slate-100">
              {battingTable.map((row, idx) => {
                const sr = calcStrikeRate(row.runs, row.balls);
                const pct = Math.round((row.runs / maxRuns) * 100);
                return (
                  <div
                    key={row.batter}
                    className="grid grid-cols-[minmax(0,1fr)_36px_34px_48px] sm:grid-cols-[minmax(0,1fr)_48px_48px_60px] items-center px-4 sm:px-5 py-3 text-xs sm:text-sm hover:bg-emerald-50/40 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-slate-900 truncate">
                          {row.batter}
                        </span>
                        {idx === 0 && (
                          <span className="shrink-0 rounded-md bg-emerald-100 border border-emerald-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                            Top
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full max-w-[160px] rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-right font-display font-extrabold text-emerald-700 tabular-nums">
                      {row.runs}
                    </span>
                    <span className="text-right text-slate-500 tabular-nums">
                      {row.balls}
                    </span>
                    <span className="text-right text-slate-700 font-semibold tabular-nums">
                      {sr}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Fixed Summary Footer */}
            <div className="shrink-0">
              <div className="grid grid-cols-[minmax(0,1fr)_36px_82px] sm:grid-cols-[minmax(0,1fr)_48px_108px] items-center px-4 sm:px-5 py-2.5 border-t border-slate-200 bg-slate-50/60 text-xs">
                <span className="text-slate-600 font-semibold">Extras</span>
                <span className="text-right font-bold text-amber-700 tabular-nums">
                  {stats?.extrasTotal ?? 0}
                </span>
                <span className="text-right text-slate-500 tabular-nums">
                  (wd {stats?.extrasBreakdown?.wides ?? 0})
                </span>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-100/70 text-sm font-bold">
                <span className="text-slate-900">Total</span>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-slate-900 font-display tabular-nums">
                    {stats?.runs ?? 0}/{stats?.wickets ?? 0}
                  </span>
                  <span className="text-slate-500 text-xs font-medium tabular-nums">
                    ({stats?.overs ?? '0.0'} Overs)
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Bowling Card */}
      <section className="kb-card rounded-3xl overflow-hidden flex flex-col">
        {/* Fixed Card Header */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 px-2 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0">
              <TeamFlag name={bowlingTeam} size="md" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm font-extrabold text-slate-900 truncate">
                {bowlingTeam} Bowling
              </h2>
              <p className="text-[11px] text-slate-500">
                Wickets &amp; runs conceded
              </p>
            </div>
          </div>
          {bowlingTable.length > 0 && (
            <span className="shrink-0 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-500 tabular-nums">
              {bowlingTable.length} bowlers
            </span>
          )}
        </div>

        {bowlingTable.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No bowling data recorded yet.
          </div>
        ) : (
          <>
            {/* Fixed Column Headers */}
            <div className="shrink-0 grid grid-cols-[minmax(0,1fr)_40px_56px] sm:grid-cols-[minmax(0,1fr)_52px_68px] items-center px-4 sm:px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50/50">
              <span>Bowler</span>
              <span className="text-right">W</span>
              <span className="text-right">Runs</span>
            </div>

            {/* Independent Scrollable Bowler Rows */}
            <div className="max-h-56 overflow-y-auto overflow-x-hidden divide-y divide-slate-100">
              {bowlingTable.map((row, idx) => {
                const wPct = row.wickets > 0 ? Math.round((row.wickets / maxWickets) * 100) : 0;
                return (
                  <div
                    key={row.bowler}
                    className="grid grid-cols-[minmax(0,1fr)_40px_56px] sm:grid-cols-[minmax(0,1fr)_52px_68px] items-center px-4 sm:px-5 py-3 text-xs sm:text-sm hover:bg-rose-50/35 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-slate-900 truncate">
                          {row.bowler}
                        </span>
                        {idx === 0 && row.wickets > 0 && (
                          <span className="shrink-0 rounded-md bg-rose-100 border border-rose-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-700">
                            Lead
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full max-w-[160px] rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                          style={{ width: `${wPct}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-right font-display font-extrabold text-rose-600 tabular-nums">
                      {row.wickets}
                    </span>
                    <span className="text-right text-slate-700 font-semibold tabular-nums">
                      {row.runsConceded}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
