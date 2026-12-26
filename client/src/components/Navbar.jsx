import { teamInitials } from '../utils/cricket.js';
import BrandLogo from './BrandLogo.jsx';
import { IconUser } from './Icons.jsx';

export default function Navbar({
  matchMeta,
  stats,
  connected,
  lastSeq,
  user,
  onOpenAuth,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/92 backdrop-blur-xl shadow-[0_1px_12px_-6px_rgba(15,23,42,0.08)]">
      {/* Main Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <BrandLogo size="md" />
            <div className="leading-none">
              <div className="font-display font-extrabold tracking-tight text-slate-900 text-[17px]">
                Krikbuzz <span className="text-emerald-600">Live</span>
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mt-0.5">
                Match Centre
              </div>
            </div>
          </div>

          <span className="hidden sm:block h-5 w-px bg-slate-200" />

          {/* Live WebSocket Sync Pill */}
          <div
            title={connected ? `Connected to live feed (Sequence ${lastSeq})` : 'Reconnecting to live feed'}
            className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
              connected
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {connected && (
                <span className="animate-kb-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  connected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            </span>
            <span>{connected ? 'LIVE SYNC' : 'RECONNECTING'}</span>
            {connected && (
              <span className="text-emerald-600/80 font-mono text-[10px] border-l border-emerald-200 pl-2">
                #{lastSeq}
              </span>
            )}
          </div>
        </div>

        {/* Auth / User Area */}
        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 pl-1.5 pr-3 py-1">
                <span className="h-6 w-6 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center text-[11px] font-bold">
                  {user.name?.charAt(0)?.toUpperCase() || <IconUser className="w-3.5 h-3.5" />}
                </span>
                <span className="hidden md:inline text-xs font-semibold text-slate-700">
                  {user.name}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                    user.role === 'admin'
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/25 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Broadcast Match Ticker Strip */}
      <div className="border-t border-slate-200/80 bg-slate-50/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-3 overflow-x-auto no-scrollbar text-xs">
          <div className="shrink-0 flex items-center gap-2 rounded-lg bg-emerald-100/80 border border-emerald-200 px-2.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              In Play
            </span>
          </div>

          <div className="shrink-0 flex items-center gap-2.5 text-slate-700 font-semibold">
            <span>{teamInitials(matchMeta.team_a)}</span>
            <span className="font-display font-extrabold text-slate-900 tabular-nums">
              {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}
            </span>
            <span className="text-slate-500 font-normal tabular-nums">
              ({stats?.overs ?? '0.0'})
            </span>
            <span className="text-slate-400 font-normal">vs</span>
            <span className="text-slate-600">{teamInitials(matchMeta.team_b)}</span>
          </div>

          <span className="shrink-0 h-3.5 w-px bg-slate-300/80" />

          <div className="shrink-0 text-slate-500">
            CRR{' '}
            <strong className="text-emerald-700 font-bold tabular-nums ml-1">
              {stats?.runRate ?? '0.00'}
            </strong>
          </div>

          <span className="shrink-0 h-3.5 w-px bg-slate-300/80" />

          <div className="shrink-0 text-slate-500">
            Innings{' '}
            <strong className="text-slate-800 font-semibold ml-1">
              {matchMeta.current_innings || 1}
            </strong>
          </div>

          <span className="shrink-0 h-3.5 w-px bg-slate-300/80 hidden sm:block" />

          <div className="shrink-0 text-slate-500 hidden sm:block">
            Extras{' '}
            <strong className="text-slate-800 font-semibold tabular-nums ml-1">
              {stats?.extrasTotal ?? 0}
            </strong>
          </div>

          <div className="sm:hidden shrink-0 ml-auto flex items-center gap-1.5 text-[10px] font-bold">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className={connected ? 'text-emerald-700' : 'text-amber-700'}>
              {connected ? `SEQ ${lastSeq}` : 'SYNC…'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
