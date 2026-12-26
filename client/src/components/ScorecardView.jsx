import { calcStrikeRate, teamColorClass, teamInitials } from '../utils/cricket.js';

export default function ScorecardView({ matchMeta, stats }) {
  const battingTable = stats?.battingTable || [];
  const bowlingTable = stats?.bowlingTable || [];
  const maxRuns = Math.max(1, ...battingTable.map((r) => r.runs));
  const maxWickets = Math.max(1, ...bowlingTable.map((r) => r.wickets));

  const battingTeam = matchMeta.batting_team || matchMeta.team_a;
  const bowlingTeam =
    battingTeam === matchMeta.team_a ? matchMeta.team_b : matchMeta.team_a;

  return (
    <div className="space-y-4 lg:h-[580px] lg:overflow-y-auto lg:pr-1">
      {/* Batting Card */}
      <section className="kb-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`h-8 w-8 rounded-xl bg-gradient-to-br border font-display font-extrabold text-[10px] flex items-center justify-center ${teamColorClass(
                battingTeam,
                0
              )}`}
            >
              {teamInitials(battingTeam)}
            </div>
            <div>
              <h2 className="font-display text-sm font-extrabold text-slate-900">
                {battingTeam} Batting
              </h2>
              <p className="text-[11px] text-slate-500">
                Innings {matchMeta.current_innings || 1} scorecard
              </p>
            </div>
          </div>
          <div className="text-right">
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
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50/40">
                  <th className="text-left px-5 py-3 font-bold">Batter</th>
                  <th className="text-right px-4 py-3 font-bold">R</th>
                  <th className="text-right px-4 py-3 font-bold">B</th>
                  <th className="text-right px-5 py-3 font-bold">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {battingTable.map((row, idx) => {
                  const sr = calcStrikeRate(row.runs, row.balls);
                  const pct = Math.round((row.runs / maxRuns) * 100);
                  return (
                    <tr
                      key={row.batter}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{row.batter}</span>
                          {idx === 0 && (
                            <span className="rounded-md bg-emerald-100 border border-emerald-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                              Top
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 h-1.5 w-28 sm:w-40 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-display font-extrabold text-emerald-700 tabular-nums">
                        {row.runs}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 tabular-nums">
                        {row.balls}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-700 font-semibold tabular-nums">
                        {sr}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50/60 text-xs">
                  <td className="px-5 py-2.5 text-slate-600 font-semibold">Extras</td>
                  <td className="px-4 py-2.5 text-right font-bold text-amber-700 tabular-nums">
                    {stats?.extrasTotal ?? 0}
                  </td>
                  <td colSpan={2} className="px-5 py-2.5 text-right text-slate-500 tabular-nums">
                    (wd {stats?.extrasBreakdown?.wides ?? 0})
                  </td>
                </tr>
                <tr className="border-t border-slate-200 bg-slate-100/70 text-sm font-bold">
                  <td className="px-5 py-3 text-slate-900">Total</td>
                  <td className="px-4 py-3 text-right text-slate-900 font-display tabular-nums">
                    {stats?.runs ?? 0}/{stats?.wickets ?? 0}
                  </td>
                  <td colSpan={2} className="px-5 py-3 text-right text-slate-500 text-xs font-medium tabular-nums">
                    ({stats?.overs ?? '0.0'} Overs)
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* Bowling Card */}
      <section className="kb-card rounded-3xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 bg-slate-50/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`h-8 w-8 rounded-xl bg-gradient-to-br border font-display font-extrabold text-[10px] flex items-center justify-center ${teamColorClass(
                bowlingTeam,
                1
              )}`}
            >
              {teamInitials(bowlingTeam)}
            </div>
            <div>
              <h2 className="font-display text-sm font-extrabold text-slate-900">
                {bowlingTeam} Bowling
              </h2>
              <p className="text-[11px] text-slate-500">
                Wickets & runs conceded
              </p>
            </div>
          </div>
        </div>

        {bowlingTable.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No bowling data recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200 bg-slate-50/40">
                  <th className="text-left px-5 py-3 font-bold">Bowler</th>
                  <th className="text-right px-4 py-3 font-bold">W</th>
                  <th className="text-right px-5 py-3 font-bold">Runs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bowlingTable.map((row, idx) => {
                  const wPct = row.wickets > 0 ? Math.round((row.wickets / maxWickets) * 100) : 0;
                  return (
                    <tr
                      key={row.bowler}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{row.bowler}</span>
                          {idx === 0 && row.wickets > 0 && (
                            <span className="rounded-md bg-rose-100 border border-rose-200 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-700">
                              Lead
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 h-1.5 w-28 sm:w-40 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                            style={{ width: `${wPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-display font-extrabold text-rose-600 tabular-nums">
                        {row.wickets}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-700 font-semibold tabular-nums">
                        {row.runsConceded}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
