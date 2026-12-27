import { getActiveInningsTeams, teamInitials } from '../utils/cricket.js';
import { resolveTeam } from '../constants/teams.js';
import { TeamFlag } from './TeamFlag.jsx';
import BrandLogo from './BrandLogo.jsx';
import {
  IconCalendar,
  IconEdit,
  IconHome,
  IconInfo,
  IconRadio,
  IconUser,
} from './Icons.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'match', label: 'Live Match', Icon: IconRadio },
  { id: 'schedule', label: 'Schedule', Icon: IconCalendar },
  { id: 'about', label: 'About', Icon: IconInfo },
];

export default function Navbar({
  view,
  matchMeta,
  stats,
  connected,
  lastSeq,
  user,
  profile,
  onNavigate,
  onOpenAuth,
  onOpenProfile,
  onLogout,
}) {
  const { activeInnings, battingTeam, bowlingTeam } = getActiveInningsTeams(
    matchMeta,
    stats
  );
  const displayName = (profile?.name || user?.name || '').trim() || 'User';
  const avatarInitial = (displayName[0] || 'U').toUpperCase();
  const favTeam = resolveTeam(profile?.favoriteTeam);
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/92 backdrop-blur-xl shadow-[0_1px_12px_-6px_rgba(15,23,42,0.08)]">
      {/* Main Brand Bar */}
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 cursor-pointer text-left focus:outline-none rounded-xl min-h-[44px]"
            aria-label="Go to Krikbuzz Live Home"
          >
            <BrandLogo size="md" className="h-9 w-9 sm:h-10 sm:w-10" />
            <div className="leading-none">
              <div className="font-display font-extrabold tracking-tight text-slate-900 text-[15px] sm:text-[17px] whitespace-nowrap">
                Krikbuzz <span className="text-emerald-600">Live</span>
              </div>
              <div className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-slate-500 mt-0.5 whitespace-nowrap">
                Match Centre
              </div>
            </div>
          </button>

          {/* Desktop 4-Link Cricket Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 pl-3 border-l border-slate-200"
          >
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/90'
                      : 'text-slate-600 border border-transparent hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Auth / User Area */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 p-1 sm:pl-1.5 sm:pr-3 sm:py-1">
                <span className="h-7 w-7 sm:h-6 sm:w-6 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center text-[11px] font-bold">
                  {user ? avatarInitial : <IconUser className="w-3.5 h-3.5" />}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-slate-700 whitespace-nowrap">
                  {displayName}
                </span>
                {favTeam && (
                  <TeamFlag
                    code={favTeam.code}
                    size="xs"
                    className="hidden sm:inline-block"
                  />
                )}
                <span
                  className={`hidden sm:inline text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                    user.role === 'admin'
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Edit Profile"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] min-w-[40px] sm:min-w-0 sm:min-h-[34px] rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer whitespace-nowrap"
              >
                <IconEdit className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[40px] sm:min-h-[34px] rounded-xl border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition cursor-pointer whitespace-nowrap"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[40px] sm:min-h-[36px] rounded-xl bg-emerald-600 px-3.5 sm:px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/25 cursor-pointer whitespace-nowrap"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile 4-Link Navigation Strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-slate-100 bg-white"
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-1.5 flex items-center justify-between sm:justify-start gap-1 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`shrink-0 min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'text-slate-600 border border-transparent hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label === 'Live Match' ? 'Live' : label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Broadcast Live Match Ticker Strip */}
      <div className="border-t border-slate-200/80 bg-slate-50/90">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2 flex items-center gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar whitespace-nowrap text-xs">
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="shrink-0 flex items-center gap-2 rounded-lg bg-emerald-100/80 border border-emerald-200 px-2.5 py-0.5 cursor-pointer hover:bg-emerald-100 transition"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              In Play
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="shrink-0 flex items-center gap-2 text-slate-700 font-semibold cursor-pointer hover:text-emerald-700 transition"
          >
            <span className="inline-flex items-center gap-1.5">
              <TeamFlag name={battingTeam} size="xs" />
              <span>{teamInitials(battingTeam)}</span>
            </span>
            <span className="font-display font-extrabold text-slate-900 tabular-nums">
              {stats ? `${stats.runs}/${stats.wickets}` : '--/--'}
            </span>
            <span className="text-slate-500 font-normal tabular-nums">
              ({stats?.overs ?? '0.0'})
            </span>
            <span className="text-slate-400 font-normal">vs</span>
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <TeamFlag name={bowlingTeam} size="xs" />
              <span>{teamInitials(bowlingTeam)}</span>
            </span>
          </button>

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
              {activeInnings}
            </strong>
          </div>

          <span className="shrink-0 h-3.5 w-px bg-slate-300/80 hidden sm:block" />

          <div className="shrink-0 text-slate-500 hidden sm:block">
            Extras{' '}
            <strong className="text-slate-800 font-semibold tabular-nums ml-1">
              {stats?.extrasTotal ?? 0}
            </strong>
          </div>

          <div className="shrink-0 ml-auto hidden sm:inline-flex items-center gap-1.5 text-[10px] font-bold">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className={connected ? 'text-emerald-700' : 'text-amber-700'}>
              {connected ? `LIVE · #${lastSeq}` : 'RECONNECTING'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
