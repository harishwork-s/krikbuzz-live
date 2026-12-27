import { TEAMS, resolveTeam } from '../constants/teams.js';

export function ballBadgeMeta(ball) {
  if (ball.is_wicket) {
    return {
      label: 'W',
      kind: 'wicket',
      cls: 'bg-rose-600 text-white border-rose-500 shadow-sm shadow-rose-500/30',
      rowTint: 'border-rose-200 bg-rose-50/70',
      tag: 'WICKET',
      tagCls: 'bg-rose-100 text-rose-700 border-rose-200',
    };
  }
  if (ball.extra_type === 'wd') {
    return {
      label: 'Wd',
      kind: 'extra',
      cls: 'bg-amber-100 text-amber-800 border-amber-300',
      rowTint: 'border-amber-200/80 bg-amber-50/55',
      tag: 'WIDE',
      tagCls: 'bg-amber-100 text-amber-800 border-amber-200',
    };
  }
  const total = (ball.runs_batter || 0) + (ball.runs_extras || 0);
  if (total === 6) {
    return {
      label: '6',
      kind: 'six',
      cls: 'bg-violet-600 text-white border-violet-500 shadow-sm shadow-violet-500/30',
      rowTint: 'border-violet-200 bg-violet-50/65',
      tag: 'SIX',
      tagCls: 'bg-violet-100 text-violet-700 border-violet-200',
    };
  }
  if (total === 4) {
    return {
      label: '4',
      kind: 'four',
      cls: 'bg-emerald-600 text-white border-emerald-500 shadow-sm shadow-emerald-500/30',
      rowTint: 'border-emerald-200 bg-emerald-50/65',
      tag: 'FOUR',
      tagCls: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
  }
  if (total === 0) {
    return {
      label: '•',
      kind: 'dot',
      cls: 'bg-slate-100 text-slate-500 border-slate-200',
      rowTint: 'border-slate-200/80 bg-white',
      tag: 'DOT',
      tagCls: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  }
  return {
    label: String(total),
    kind: 'run',
    cls: 'bg-sky-100 text-sky-800 border-sky-200',
    rowTint: 'border-slate-200/80 bg-white',
    tag: `${total} RUN${total > 1 ? 'S' : ''}`,
    tagCls: 'bg-sky-100 text-sky-700 border-sky-200',
  };
}

export function teamInitials(name = '') {
  const resolved = resolveTeam(name);
  if (resolved) return resolved.code;
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'TM';
  const filtered = words.filter((w) => w.toUpperCase() !== 'XI');
  if (filtered.length === 1) return filtered[0].slice(0, 3).toUpperCase();
  if (filtered.length >= 2) {
    return filtered.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  }
  return words[0].slice(0, 3).toUpperCase();
}

export function teamColorClass(name = '', fallbackIndex = 0) {
  const resolved = resolveTeam(name);
  if (resolved) return resolved.badgeClass;
  return fallbackIndex === 0
    ? 'from-emerald-600 to-teal-700 text-white border-emerald-300/60'
    : 'from-amber-500 to-orange-600 text-white border-amber-300/60';
}

export const UPCOMING_FIXTURES = [
  {
    id: 'eng-sa-upcoming',
    team_a_code: TEAMS.ENG.code,
    team_b_code: TEAMS.SA.code,
    team_a: TEAMS.ENG.displayName,
    team_b: TEAMS.SA.displayName,
    format: 'T20 International',
    venue: "Lord's Cricket Ground, London",
    schedule: 'Tomorrow · 19:00 IST',
    status: 'upcoming',
    series: 'Bilateral T20 Series',
  },
  {
    id: 'nz-pak-upcoming',
    team_a_code: TEAMS.NZ.code,
    team_b_code: TEAMS.PAK.code,
    team_a: TEAMS.NZ.displayName,
    team_b: TEAMS.PAK.displayName,
    format: 'T20 International',
    venue: 'Eden Park, Auckland',
    schedule: 'In 2 Days · 13:30 IST',
    status: 'upcoming',
    series: 'Bilateral T20 Series',
  },
];

export function groupBallsByOver(balls = []) {
  const groups = [];
  const map = new Map();

  for (const b of balls) {
    const key = `${b.innings ?? 1}-${b.over_num}`;
    if (!map.has(key)) {
      const group = {
        key,
        innings: b.innings ?? 1,
        overNum: b.over_num,
        runs: 0,
        wickets: 0,
        bowler: b.bowler,
        balls: [],
      };
      map.set(key, group);
      groups.push(group);
    }
    const g = map.get(key);
    g.balls.push(b);
    g.runs += (b.runs_batter || 0) + (b.runs_extras || 0);
    if (b.is_wicket) g.wickets += 1;
  }

  return groups;
}

export function computeOverMomentum(balls = [], maxOvers = 8) {
  const map = new Map();
  for (const b of balls) {
    const key = `${b.innings ?? 1}-${b.over_num}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        over: b.over_num + 1,
        innings: b.innings ?? 1,
        runs: 0,
        wickets: 0,
      });
    }
    const item = map.get(key);
    item.runs += (b.runs_batter || 0) + (b.runs_extras || 0);
    if (b.is_wicket) item.wickets += 1;
  }
  return Array.from(map.values())
    .sort((a, b) => a.innings - b.innings || a.over - b.over)
    .slice(-maxOvers);
}

export function avatarColor(name = '') {
  const palette = [
    'bg-emerald-100 text-emerald-700 border-emerald-200',
    'bg-sky-100 text-sky-700 border-sky-200',
    'bg-violet-100 text-violet-700 border-violet-200',
    'bg-amber-100 text-amber-800 border-amber-200',
    'bg-rose-100 text-rose-700 border-rose-200',
    'bg-teal-100 text-teal-700 border-teal-200',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % palette.length;
  }
  return palette[Math.abs(hash) % palette.length];
}

export function formatTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function getActiveInningsTeams(matchMeta = {}, stats = null) {
  const activeInnings = stats?.innings ?? matchMeta.current_innings ?? 1;
  const teamA = matchMeta.team_a || 'India XI';
  const teamB = matchMeta.team_b || 'Australia XI';
  const battingTeam = stats?.battingTeam || (activeInnings === 1 ? teamA : teamB);
  const bowlingTeam = stats?.bowlingTeam || (activeInnings === 1 ? teamB : teamA);
  return { activeInnings, battingTeam, bowlingTeam };
}

export function calcStrikeRate(runs, balls) {
  if (!balls || balls <= 0) return '0.0';
  return ((runs / balls) * 100).toFixed(1);
}
