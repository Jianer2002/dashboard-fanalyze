import type { GameState, Team } from '@/lib/types/nfl';

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------

const chiefs: Team = {
  id: 'kc',
  name: 'Chiefs',
  city: 'Kansas City',
  abbreviation: 'KC',
  record: '12-2',
  primaryColor: '#e31837',
  strengthRating: 92,
};

const bills: Team = {
  id: 'buf',
  name: 'Bills',
  city: 'Buffalo',
  abbreviation: 'BUF',
  record: '11-3',
  primaryColor: '#00338d',
  strengthRating: 89,
};

const eagles: Team = {
  id: 'phi',
  name: 'Eagles',
  city: 'Philadelphia',
  abbreviation: 'PHI',
  record: '10-4',
  primaryColor: '#004c54',
  strengthRating: 85,
};

const cowboys: Team = {
  id: 'dal',
  name: 'Cowboys',
  city: 'Dallas',
  abbreviation: 'DAL',
  record: '9-5',
  primaryColor: '#041e42',
  strengthRating: 81,
};

const niners: Team = {
  id: 'sf',
  name: '49ers',
  city: 'San Francisco',
  abbreviation: 'SF',
  record: '11-3',
  primaryColor: '#aa0000',
  strengthRating: 88,
};

const rams: Team = {
  id: 'lar',
  name: 'Rams',
  city: 'Los Angeles',
  abbreviation: 'LAR',
  record: '8-6',
  primaryColor: '#003594',
  strengthRating: 78,
};

const ravens: Team = {
  id: 'bal',
  name: 'Ravens',
  city: 'Baltimore',
  abbreviation: 'BAL',
  record: '11-3',
  primaryColor: '#241773',
  strengthRating: 90,
};

const bengals: Team = {
  id: 'cin',
  name: 'Bengals',
  city: 'Cincinnati',
  abbreviation: 'CIN',
  record: '8-6',
  primaryColor: '#fb4f14',
  strengthRating: 80,
};

// ---------------------------------------------------------------------------
// Games — one per status, exercising every empty/active state in the UI.
// ---------------------------------------------------------------------------

const upcomingGame: GameState = {
  id: 'kc-buf-upcoming',
  status: 'upcoming',
  home: chiefs,
  away: bills,
  scoreHome: 0,
  scoreAway: 0,
  quarterScores: {
    home: { q1: 0, q2: 0, q3: 0, q4: 0 },
    away: { q1: 0, q2: 0, q3: 0, q4: 0 },
  },
  timeouts: { home: 3, away: 3 },
  scheduledAt: '2026-01-18T23:30:00Z',
  kickoffDisplay: 'Sun · 6:30 PM ET',
  stadium: 'Arrowhead Stadium',
  network: 'CBS',
  situation: null,
  stats: null,
  drive: null,
  bettingLine: { spread: '-2.5', overUnder: 48.5, favorite: 'home' },
  prevWinProbHome: 54,
  lastUpdated: '2026-01-18T23:18:00Z',
};

const liveGame: GameState = {
  id: 'phi-dal-live',
  status: 'live',
  home: cowboys,
  away: eagles,
  scoreHome: 17,
  scoreAway: 20,
  quarterScores: {
    home: { q1: 7, q2: 3, q3: 7, q4: 0 },
    away: { q1: 3, q2: 14, q3: 3, q4: 0 },
  },
  timeouts: { home: 2, away: 3 },
  scheduledAt: '2026-01-18T21:00:00Z',
  kickoffDisplay: 'Sun · 4:00 PM ET',
  stadium: 'AT&T Stadium',
  network: 'FOX',
  situation: {
    quarter: 3,
    clock: '8:24',
    possession: 'away',
    down: 2,
    distance: 7,
    yardLine: 'DAL 35',
    fieldPositionPct: 65,
    lastPlay: 'A.J. Brown catches a 12-yard pass over the middle for a first down.',
    redZone: false,
  },
  stats: {
    home: {
      totalYards: 248,
      passingYards: 171,
      rushingYards: 77,
      firstDowns: 14,
      thirdDownMade: 4,
      thirdDownAtt: 9,
      turnovers: 1,
      penalties: 5,
      penaltyYards: 41,
      timeOfPossession: 1042,
      redZoneMade: 2,
      redZoneAtt: 3,
    },
    away: {
      totalYards: 301,
      passingYards: 224,
      rushingYards: 77,
      firstDowns: 17,
      thirdDownMade: 6,
      thirdDownAtt: 10,
      turnovers: 0,
      penalties: 3,
      penaltyYards: 25,
      timeOfPossession: 1118,
      redZoneMade: 2,
      redZoneAtt: 2,
    },
  },
  drive: {
    team: 'away',
    result: 'ongoing',
    plays: 6,
    yards: 41,
    timeElapsed: '3:12',
    thirdDownMade: 1,
    thirdDownAtt: 1,
    startYardLine: 'PHI 24',
    currentYardLinePct: 65,
  },
  bettingLine: { spread: '-1.5', overUnder: 45.5, favorite: 'home' },
  prevWinProbHome: 47,
  lastUpdated: '2026-01-18T22:07:00Z',
};

const halftimeGame: GameState = {
  id: 'sf-lar-halftime',
  status: 'halftime',
  home: rams,
  away: niners,
  scoreHome: 10,
  scoreAway: 13,
  quarterScores: {
    home: { q1: 3, q2: 7, q3: 0, q4: 0 },
    away: { q1: 7, q2: 6, q3: 0, q4: 0 },
  },
  timeouts: { home: 3, away: 3 },
  scheduledAt: '2026-01-18T21:05:00Z',
  kickoffDisplay: 'Sun · 4:05 PM ET',
  stadium: 'SoFi Stadium',
  network: 'NBC',
  situation: {
    quarter: 2,
    clock: '0:00',
    possession: 'home',
    down: 1,
    distance: 10,
    yardLine: 'LAR 25',
    fieldPositionPct: 25,
    lastPlay: 'End of the second quarter. The 49ers lead the Rams 13-10 at the half.',
    redZone: false,
  },
  stats: {
    home: {
      totalYards: 168,
      passingYards: 119,
      rushingYards: 49,
      firstDowns: 9,
      thirdDownMade: 3,
      thirdDownAtt: 7,
      turnovers: 1,
      penalties: 4,
      penaltyYards: 30,
      timeOfPossession: 842,
      redZoneMade: 1,
      redZoneAtt: 2,
    },
    away: {
      totalYards: 205,
      passingYards: 142,
      rushingYards: 63,
      firstDowns: 11,
      thirdDownMade: 4,
      thirdDownAtt: 6,
      turnovers: 0,
      penalties: 2,
      penaltyYards: 15,
      timeOfPossession: 958,
      redZoneMade: 1,
      redZoneAtt: 1,
    },
  },
  drive: {
    team: 'away',
    result: 'field_goal',
    plays: 9,
    yards: 52,
    timeElapsed: '4:38',
    thirdDownMade: 2,
    thirdDownAtt: 2,
    startYardLine: 'SF 20',
    currentYardLinePct: 72,
  },
  bettingLine: { spread: '-3.5', overUnder: 44.5, favorite: 'away' },
  prevWinProbHome: 44,
  lastUpdated: '2026-01-18T22:01:00Z',
};

const finalGame: GameState = {
  id: 'bal-cin-final',
  status: 'final',
  home: bengals,
  away: ravens,
  scoreHome: 24,
  scoreAway: 27,
  quarterScores: {
    home: { q1: 7, q2: 10, q3: 0, q4: 7 },
    away: { q1: 7, q2: 3, q3: 10, q4: 7 },
  },
  timeouts: { home: 1, away: 2 },
  scheduledAt: '2026-01-18T18:00:00Z',
  kickoffDisplay: 'Sun · 1:00 PM ET',
  stadium: 'Paycor Stadium',
  network: 'CBS',
  situation: {
    quarter: 4,
    clock: '0:00',
    possession: 'home',
    down: 4,
    distance: 6,
    yardLine: 'CIN 38',
    fieldPositionPct: 38,
    lastPlay: 'Burrow’s fourth-down pass falls incomplete. Ravens run out the clock to win 27-24.',
    redZone: false,
  },
  stats: {
    home: {
      totalYards: 388,
      passingYards: 296,
      rushingYards: 92,
      firstDowns: 22,
      thirdDownMade: 7,
      thirdDownAtt: 14,
      turnovers: 2,
      penalties: 6,
      penaltyYards: 55,
      timeOfPossession: 1742,
      redZoneMade: 3,
      redZoneAtt: 5,
    },
    away: {
      totalYards: 412,
      passingYards: 238,
      rushingYards: 174,
      firstDowns: 24,
      thirdDownMade: 9,
      thirdDownAtt: 15,
      turnovers: 1,
      penalties: 4,
      penaltyYards: 35,
      timeOfPossession: 1858,
      redZoneMade: 3,
      redZoneAtt: 3,
    },
  },
  drive: {
    team: 'home',
    result: 'downs',
    plays: 8,
    yards: 47,
    timeElapsed: '2:51',
    thirdDownMade: 2,
    thirdDownAtt: 3,
    startYardLine: 'CIN 15',
    currentYardLinePct: 38,
  },
  bettingLine: { spread: '-3.5', overUnder: 49.5, favorite: 'away' },
  prevWinProbHome: 18,
  lastUpdated: '2026-01-18T21:42:00Z',
};

export const mockGames: GameState[] = [
  liveGame,
  halftimeGame,
  upcomingGame,
  finalGame,
];

/** The dashboard's default selection (live Eagles @ Cowboys). */
export const DEFAULT_GAME_ID = liveGame.id;

export function getGameById(id: string): GameState | undefined {
  return mockGames.find((game) => game.id === id);
}