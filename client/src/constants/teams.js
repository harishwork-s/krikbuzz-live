export const TEAMS = {
  IND: {
    code: 'IND',
    country: 'India',
    displayName: 'India XI',
    flag: '🇮🇳',
    badgeClass: 'from-sky-500 to-blue-700 text-white border-sky-300/60',
  },
  AUS: {
    code: 'AUS',
    country: 'Australia',
    displayName: 'Australia XI',
    flag: '🇦🇺',
    badgeClass: 'from-amber-400 to-emerald-600 text-slate-950 border-amber-300/70',
  },
  ENG: {
    code: 'ENG',
    country: 'England',
    displayName: 'England XI',
    flag: '🏴',
    badgeClass: 'from-blue-600 to-rose-600 text-white border-blue-300/60',
  },
  SA: {
    code: 'SA',
    country: 'South Africa',
    displayName: 'South Africa XI',
    flag: '🇿🇦',
    badgeClass: 'from-emerald-700 to-amber-500 text-white border-emerald-300/60',
  },
  NZ: {
    code: 'NZ',
    country: 'New Zealand',
    displayName: 'New Zealand XI',
    flag: '🇳🇿',
    badgeClass: 'from-slate-800 to-slate-950 text-white border-slate-500/50',
  },
  PAK: {
    code: 'PAK',
    country: 'Pakistan',
    displayName: 'Pakistan XI',
    flag: '🇵🇰',
    badgeClass: 'from-emerald-600 to-green-800 text-white border-emerald-300/60',
  },
};

export const TEAM_LIST = Object.values(TEAMS);

export function resolveTeam(input) {
  if (!input) return null;
  const raw = String(input).trim();
  const upper = raw.toUpperCase();
  if (TEAMS[upper]) return TEAMS[upper];

  const lower = raw.toLowerCase();
  for (const team of TEAM_LIST) {
    if (
      team.displayName.toLowerCase() === lower ||
      team.country.toLowerCase() === lower ||
      lower.includes(team.country.toLowerCase())
    ) {
      return team;
    }
  }
  return null;
}
