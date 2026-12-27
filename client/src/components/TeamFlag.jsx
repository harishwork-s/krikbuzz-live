import { resolveTeam } from '../constants/teams.js';

const FLAG_SIZES = {
  xs: 'w-4 h-3 rounded-[2px]',
  sm: 'w-5 h-3.5 rounded-[3px]',
  md: 'w-7 h-5 rounded-[4px]',
  lg: 'w-9 h-6 rounded-[5px]',
};

function renderFlagSvg(code) {
  switch (code) {
    case 'IND':
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="5.34" fill="#FF9933" />
          <rect y="10.66" width="24" height="5.34" fill="#138808" />
          <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.7" />
          <circle cx="12" cy="8" r="0.55" fill="#000080" />
        </>
      );
    case 'AUS':
      return (
        <>
          <rect width="24" height="16" fill="#00008B" />
          <rect width="12" height="8" fill="#012169" />
          <path d="M0 0L12 8M12 0L0 8" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M0 0L12 8M12 0L0 8" stroke="#C8102E" strokeWidth="0.9" />
          <path d="M6 0V8M0 4H12" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M6 0V8M0 4H12" stroke="#C8102E" strokeWidth="1.3" />
          <circle cx="6" cy="12" r="1.4" fill="#FFFFFF" />
          <circle cx="18" cy="4.2" r="0.9" fill="#FFFFFF" />
          <circle cx="20.4" cy="7.5" r="0.9" fill="#FFFFFF" />
          <circle cx="17.8" cy="11.8" r="1" fill="#FFFFFF" />
          <circle cx="15.3" cy="8.2" r="0.85" fill="#FFFFFF" />
        </>
      );
    case 'ENG':
      return (
        <>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect x="10.2" width="3.6" height="16" fill="#CE1124" />
          <rect y="6.2" width="24" height="3.6" fill="#CE1124" />
        </>
      );
    case 'SA':
      return (
        <>
          <rect width="24" height="8" fill="#E03C31" />
          <rect y="8" width="24" height="8" fill="#001489" />
          <path d="M0 0L10.5 8L0 16Z" fill="#000000" />
          <path d="M0 0L10.5 8L0 16" fill="none" stroke="#FFB81C" strokeWidth="2.2" />
          <path d="M0 0L10.5 8H24" fill="none" stroke="#FFFFFF" strokeWidth="4.4" />
          <path d="M0 16L10.5 8H24" fill="none" stroke="#FFFFFF" strokeWidth="4.4" />
          <path d="M0 0L10.5 8H24" fill="none" stroke="#007749" strokeWidth="2.7" />
          <path d="M0 16L10.5 8H24" fill="none" stroke="#007749" strokeWidth="2.7" />
        </>
      );
    case 'NZ':
      return (
        <>
          <rect width="24" height="16" fill="#00247D" />
          <rect width="12" height="8" fill="#012169" />
          <path d="M0 0L12 8M12 0L0 8" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M0 0L12 8M12 0L0 8" stroke="#C8102E" strokeWidth="0.9" />
          <path d="M6 0V8M0 4H12" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M6 0V8M0 4H12" stroke="#C8102E" strokeWidth="1.3" />
          <circle cx="18.2" cy="4" r="1.15" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="20.6" cy="7.6" r="1.05" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="18" cy="12" r="1.25" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="15.4" cy="8" r="1.05" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
        </>
      );
    case 'PAK':
      return (
        <>
          <rect width="24" height="16" fill="#01411C" />
          <rect width="6.2" height="16" fill="#FFFFFF" />
          <circle cx="15.2" cy="8" r="4.1" fill="#FFFFFF" />
          <circle cx="16.4" cy="7.2" r="3.4" fill="#01411C" />
          <circle cx="17.8" cy="5.7" r="1.1" fill="#FFFFFF" />
        </>
      );
    default:
      return null;
  }
}

export function TeamFlag({ code, name, size = 'sm', className = '' }) {
  const team = resolveTeam(code || name);
  const resolvedCode = team?.code || String(code || '').toUpperCase();
  const label = team ? `${team.country} flag` : `${name || resolvedCode || 'Team'} flag`;
  const dims = FLAG_SIZES[size] || FLAG_SIZES.sm;
  const svgBody = renderFlagSvg(resolvedCode);

  if (!svgBody) {
    return (
      <span
        role="img"
        aria-label={label}
        title={team?.country || name || resolvedCode}
        className={`inline-flex items-center justify-center bg-slate-200 text-slate-700 font-bold text-[9px] shrink-0 ${dims} ${className}`}
      >
        {(resolvedCode || 'TM').slice(0, 3)}
      </span>
    );
  }

  return (
    <svg
      viewBox="0 0 24 16"
      role="img"
      aria-label={label}
      className={`inline-block shrink-0 ring-1 ring-black/10 shadow-[0_1px_2px_rgba(0,0,0,0.08)] overflow-hidden ${dims} ${className}`}
    >
      <title>{team?.country || name || resolvedCode}</title>
      {svgBody}
    </svg>
  );
}
