import type { GamePropsInsight, PlayerProp, TeamProp } from '@/lib/types/nfl';

// Mock prop markets keyed by game id. Informational only — no real lines.
// For live/halftime games the `projected` values are baselines; the
// propProjections util re-paces them from each player's current production.

// ---------------------------------------------------------------------------
// Player props
// ---------------------------------------------------------------------------

const liveProps: PlayerProp[] = [
  {
    playerName: 'Jalen Hurts',
    position: 'QB',
    team: 'away',
    teamAbbr: 'PHI',
    statType: 'passing_yards',
    line: 269.5,
    projected: 360,
    trend: 'up',
    confidence: 'high',
    note: 'Carving the DAL secondary at a career-high clip',
  },
  {
    playerName: 'Saquon Barkley',
    position: 'RB',
    team: 'away',
    teamAbbr: 'PHI',
    statType: 'rushing_yards',
    line: 96.5,
    projected: 150,
    trend: 'up',
    confidence: 'high',
    note: 'Eagles leaning on the ground game with a lead',
  },
  {
    playerName: 'CeeDee Lamb',
    position: 'WR',
    team: 'home',
    teamAbbr: 'DAL',
    statType: 'receiving_yards',
    line: 92.5,
    projected: 128,
    trend: 'up',
    confidence: 'medium',
    note: 'Dallas funneling targets to WR1 in catch-up mode',
  },
  {
    playerName: 'A.J. Brown',
    position: 'WR',
    team: 'away',
    teamAbbr: 'PHI',
    statType: 'receiving_yards',
    line: 84.5,
    projected: 120,
    trend: 'up',
    confidence: 'medium',
    note: 'Target share rising in the second half',
  },
  {
    playerName: 'Dak Prescott',
    position: 'QB',
    team: 'home',
    teamAbbr: 'DAL',
    statType: 'passing_yards',
    line: 259.5,
    projected: 270,
    trend: 'neutral',
    confidence: 'medium',
    note: 'Behind schedule but volume should climb',
  },
];

const halftimeProps: PlayerProp[] = [
  {
    playerName: 'Brock Purdy',
    position: 'QB',
    team: 'away',
    teamAbbr: 'SF',
    statType: 'passing_yards',
    line: 251.5,
    projected: 284,
    trend: 'up',
    confidence: 'medium',
    note: 'Efficient first half, pace points higher',
  },
  {
    playerName: 'Christian McCaffrey',
    position: 'RB',
    team: 'away',
    teamAbbr: 'SF',
    statType: 'rushing_yards',
    line: 112.5,
    projected: 148,
    trend: 'up',
    confidence: 'high',
    note: 'Workhorse volume on track for 25+ touches',
  },
  {
    playerName: 'Puka Nacua',
    position: 'WR',
    team: 'home',
    teamAbbr: 'LAR',
    statType: 'receiving_yards',
    line: 88.5,
    projected: 162,
    trend: 'up',
    confidence: 'high',
    note: 'Already past half his line at the break',
  },
  {
    playerName: 'Cooper Kupp',
    position: 'WR',
    team: 'home',
    teamAbbr: 'LAR',
    statType: 'receiving_yards',
    line: 78.5,
    projected: 104,
    trend: 'up',
    confidence: 'medium',
    note: 'Red-zone role keeps the floor high',
  },
  {
    playerName: 'Matthew Stafford',
    position: 'QB',
    team: 'home',
    teamAbbr: 'LAR',
    statType: 'passing_yards',
    line: 248.5,
    projected: 238,
    trend: 'down',
    confidence: 'low',
    note: 'Slow start, leaning under at current pace',
  },
];

const finalProps: PlayerProp[] = [
  {
    playerName: 'Derrick Henry',
    position: 'RB',
    team: 'away',
    teamAbbr: 'BAL',
    statType: 'rushing_yards',
    line: 112.5,
    projected: 148,
    trend: 'up',
    confidence: 'high',
    note: 'Cleared the line — 148 on the ground',
  },
  {
    playerName: 'Lamar Jackson',
    position: 'QB',
    team: 'away',
    teamAbbr: 'BAL',
    statType: 'passing_yards',
    line: 244.5,
    projected: 238,
    trend: 'down',
    confidence: 'medium',
    note: 'Finished just under through the air',
  },
  {
    playerName: 'Ja’Marr Chase',
    position: 'WR',
    team: 'home',
    teamAbbr: 'CIN',
    statType: 'receiving_yards',
    line: 105.5,
    projected: 134,
    trend: 'up',
    confidence: 'high',
    note: 'Comfortably over with 134 receiving',
  },
  {
    playerName: 'Joe Burrow',
    position: 'QB',
    team: 'home',
    teamAbbr: 'CIN',
    statType: 'passing_yards',
    line: 278.5,
    projected: 296,
    trend: 'up',
    confidence: 'medium',
    note: 'Topped the number in a high-volume loss',
  },
  {
    playerName: 'Tee Higgins',
    position: 'WR',
    team: 'home',
    teamAbbr: 'CIN',
    statType: 'receiving_yards',
    line: 64.5,
    projected: 77,
    trend: 'up',
    confidence: 'low',
    note: 'Edged over on a late target push',
  },
];

const upcomingProps: PlayerProp[] = [
  {
    playerName: 'Patrick Mahomes',
    position: 'QB',
    team: 'home',
    teamAbbr: 'KC',
    statType: 'passing_yards',
    line: 274.5,
    projected: 291,
    trend: 'up',
    confidence: 'medium',
    note: 'Full arsenal healthy at Arrowhead',
  },
  {
    playerName: 'Josh Allen',
    position: 'QB',
    team: 'away',
    teamAbbr: 'BUF',
    statType: 'passing_yards',
    line: 268.5,
    projected: 281,
    trend: 'up',
    confidence: 'medium',
    note: 'Dual-threat ceiling vs a blitzing front',
  },
  {
    playerName: 'James Cook',
    position: 'RB',
    team: 'away',
    teamAbbr: 'BUF',
    statType: 'rushing_yards',
    line: 78.5,
    projected: 84,
    trend: 'up',
    confidence: 'low',
    note: 'Game script could lift the carry count',
  },
  {
    playerName: 'Travis Kelce',
    position: 'TE',
    team: 'home',
    teamAbbr: 'KC',
    statType: 'receiving_yards',
    line: 66.5,
    projected: 71,
    trend: 'neutral',
    confidence: 'low',
    note: 'Steady target share in a tight matchup',
  },
  {
    playerName: 'Xavier Worthy',
    position: 'WR',
    team: 'home',
    teamAbbr: 'KC',
    statType: 'receiving_yards',
    line: 58.5,
    projected: 64,
    trend: 'up',
    confidence: 'low',
    note: 'Big-play upside stretches the field',
  },
];

export const playerProps: Record<string, PlayerProp[]> = {
  'phi-dal-live': liveProps,
  'sf-lar-halftime': halftimeProps,
  'bal-cin-final': finalProps,
  'kc-buf-upcoming': upcomingProps,
};

// ---------------------------------------------------------------------------
// Team props
// ---------------------------------------------------------------------------

export const teamProps: Record<string, TeamProp[]> = {
  'phi-dal-live': [
    { label: 'Total Rushing Yards', team: 'away', teamAbbr: 'PHI', line: 120.5, projected: 168, trend: 'up' },
    { label: 'Team Total Points', team: 'away', teamAbbr: 'PHI', line: 24.5, projected: 30, trend: 'up' },
    { label: 'Total Passing Yards', team: 'home', teamAbbr: 'DAL', line: 245.5, projected: 250, trend: 'neutral' },
  ],
  'sf-lar-halftime': [
    { label: 'Team Total Points', team: 'away', teamAbbr: 'SF', line: 24.5, projected: 27, trend: 'up' },
    { label: 'Total Rushing Yards', team: 'away', teamAbbr: 'SF', line: 110.5, projected: 132, trend: 'up' },
    { label: 'Team Total Points', team: 'home', teamAbbr: 'LAR', line: 21.5, projected: 20, trend: 'down' },
  ],
  'bal-cin-final': [
    { label: 'Total Rushing Yards', team: 'away', teamAbbr: 'BAL', line: 150.5, projected: 174, trend: 'up' },
    { label: 'Total Passing Yards', team: 'home', teamAbbr: 'CIN', line: 285.5, projected: 296, trend: 'up' },
    { label: 'Team Total Points', team: 'home', teamAbbr: 'CIN', line: 26.5, projected: 24, trend: 'down' },
  ],
  'kc-buf-upcoming': [
    { label: 'Team Total Points', team: 'home', teamAbbr: 'KC', line: 27.5, projected: 28, trend: 'up' },
    { label: 'Team Total Points', team: 'away', teamAbbr: 'BUF', line: 24.5, projected: 24, trend: 'neutral' },
    { label: 'Total Rushing Yards', team: 'away', teamAbbr: 'BUF', line: 105.5, projected: 112, trend: 'up' },
  ],
};

// ---------------------------------------------------------------------------
// Game props
// ---------------------------------------------------------------------------

export const gameProps: Record<string, GamePropsInsight[]> = {
  'phi-dal-live': [
    { label: 'OT Probability', value: '8%', trend: 'neutral', description: 'Close game, but the Eagles are pulling away in Q3.' },
    { label: 'Largest Lead', value: 'PHI by 7', trend: 'up', description: 'Philadelphia has led for most of the second half.' },
    { label: 'Both Teams 25+', value: 'Likely', trend: 'up', description: 'Combined pace supports both teams clearing 25.' },
    { label: 'Next Score', value: 'PHI FG', trend: 'up', description: 'Eagles approaching field-goal range on the live drive.' },
  ],
  'sf-lar-halftime': [
    { label: '2nd-Half Total', value: '21.5', trend: 'up', description: 'Second-half scoring projected to climb above the first.' },
    { label: 'Largest Lead', value: 'SF by 6', trend: 'neutral', description: 'San Francisco’s edge has stayed within one score.' },
    { label: 'OT Probability', value: '11%', trend: 'neutral', description: 'A tight margin keeps overtime in the picture.' },
  ],
  'bal-cin-final': [
    { label: 'OT Probability', value: '0%', trend: 'neutral', description: 'Settled in regulation, 27–24.' },
    { label: 'Largest Lead', value: 'BAL by 10', trend: 'up', description: 'Baltimore led by double digits in the third quarter.' },
    { label: 'Total Result', value: 'Over 49.5', trend: 'up', description: '51 combined points cleared the closing total.' },
  ],
  'kc-buf-upcoming': [
    { label: 'Projected Total', value: '48.5', trend: 'neutral', description: 'Model projection aligns with the posted total.' },
    { label: 'OT Probability', value: '9%', trend: 'neutral', description: 'Evenly matched contenders raise overtime odds.' },
    { label: 'First TD', value: 'KC', trend: 'up', description: 'Chiefs favored to strike first at home.' },
  ],
};

export function getPlayerProps(id: string): PlayerProp[] {
  return playerProps[id] ?? [];
}

export function getTeamProps(id: string): TeamProp[] {
  return teamProps[id] ?? [];
}

export function getGameProps(id: string): GamePropsInsight[] {
  return gameProps[id] ?? [];
}
