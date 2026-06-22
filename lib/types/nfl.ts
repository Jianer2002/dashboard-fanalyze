// Core domain types for the Fanalyze NFL Live Dashboard.
// Mock-data only — these shapes are designed to drive every dashboard card
// across all four game states: upcoming, live, halftime, and final.

export type GameStatus = 'upcoming' | 'live' | 'halftime' | 'final';

export type TeamSide = 'home' | 'away';

/** Used by momentum / win-probability when neither side is favored. */
export type Side = TeamSide | 'neutral';

export type Trend = 'up' | 'down' | 'neutral';

export type PlayType =
  | 'normal'
  | 'scoring'
  | 'turnover'
  | 'big_play'
  | 'penalty';

export type DriveResult =
  | 'ongoing'
  | 'touchdown'
  | 'field_goal'
  | 'punt'
  | 'turnover'
  | 'missed_fg'
  | 'downs'
  | 'end_of_half';

export interface Team {
  id: string;
  /** Nickname, e.g. "Chiefs". */
  name: string;
  /** Locale, e.g. "Kansas City". */
  city: string;
  /** Short code, e.g. "KC". */
  abbreviation: string;
  /** Win-loss record, e.g. "11-3". */
  record: string;
  primaryColor: string;
  /** Pre-game power rating 0–100, used for upcoming-state projections. */
  strengthRating: number;
}

export interface QuarterScores {
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  ot?: number;
}

/** Per-team statistical line for a single game. */
export interface TeamStats {
  totalYards: number;
  passingYards: number;
  rushingYards: number;
  firstDowns: number;
  thirdDownMade: number;
  thirdDownAtt: number;
  turnovers: number;
  penalties: number;
  penaltyYards: number;
  /** Time of possession in seconds. */
  timeOfPossession: number;
  redZoneMade: number;
  redZoneAtt: number;
}

export interface GameStats {
  home: TeamStats;
  away: TeamStats;
}

/** A single play in the play-by-play feed. */
export interface Play {
  id: string;
  quarter: number;
  /** Game clock at the snap, e.g. "8:24". */
  clock: string;
  /** Which side ran the play. */
  team: TeamSide;
  teamAbbr: string;
  down?: number;
  distance?: number;
  /** Human-readable spot, e.g. "DAL 35". */
  yardLine?: string;
  description: string;
  type: PlayType;
  /** Net yards gained on the play (negative for losses). */
  yards?: number;
  /** Points scored on the play, when type === 'scoring'. */
  points?: number;
  /** Running score after the play, for scoring rows. */
  scoreHome?: number;
  scoreAway?: number;
}

/** A ranked player line for the Top Performers card. */
export interface PlayerStat {
  id: string;
  name: string;
  position: string;
  team: TeamSide;
  teamAbbr: string;
  /** Pre-formatted stat line, e.g. "24/31 · 312 YDS · 3 TD". */
  statLine: string;
  /** Primary stat headline, e.g. "312 PASS YDS". */
  primaryStat: string;
  /** 0–100 derived impact score. */
  impactScore: number;
  trend: Trend;
}

export interface WinProbability {
  /** 0–100, always totals 100 with `away`. */
  home: number;
  away: number;
  /** Home probability from the previous snapshot, for movement. */
  previousHome: number;
  /** home - previousHome (signed). */
  movement: number;
  explanation: string;
}

export interface Momentum {
  /** -100 (all away) … 0 (neutral) … 100 (all home). */
  value: number;
  team: Side;
  explanation: string;
}

/** A momentum reading at a point in the recent play sequence. */
export interface MomentumSnapshot {
  /** Sequential play index (1 = oldest shown). */
  play: number;
  /** Momentum at that play, -100 (away) … 100 (home). */
  value: number;
}

/** A single "Game Trends" row (informational only — not real odds). */
export interface BettingInsight {
  label: string;
  value: string;
  trend: Trend;
}

/** Per-quarter line and (once the quarter ends) its actual scoring. */
export interface QuarterLine {
  quarter: number; // 1–4
  spreadFavorite: TeamSide;
  spread: number; // e.g. 1.5
  total: number; // e.g. 13.5
  actualHome?: number; // filled in after the quarter ends
  actualAway?: number;
}

export interface BettingLine {
  /** Spread relative to the favorite, e.g. "-3.5". */
  spread: string;
  overUnder: number;
  favorite: TeamSide;
  /** Per-quarter lines (always 4, in order Q1–Q4). */
  quarterLines: QuarterLine[];
}

/* -------------------------------------------------------------------------- */
/* Expanded analytics layer (phase-aware, informational only).                 */
/* -------------------------------------------------------------------------- */

/** Where the game is in its lifecycle, used to shape analytics. */
export type GamePhase = 'pregame' | 'q1' | 'q2' | 'halftime' | 'q3' | 'q4' | 'final';

export interface PlayerProp {
  playerName: string;
  position: string;
  team: TeamSide;
  teamAbbr: string;
  statType:
    | 'passing_yards'
    | 'rushing_yards'
    | 'receiving_yards'
    | 'touchdowns'
    | 'completions'
    | 'receptions'
    | 'interceptions';
  line: number;
  projected: number;
  trend: Trend;
  confidence: 'low' | 'medium' | 'high';
  /** e.g. "On pace for career-high vs DAL secondary". */
  note: string;
}

export interface TeamProp {
  /** e.g. "Total Rushing Yards". */
  label: string;
  team: TeamSide;
  teamAbbr: string;
  line: number;
  projected: number;
  trend: Trend;
}

export interface GamePropsInsight {
  /** e.g. "OT Probability", "Largest Lead". */
  label: string;
  /** e.g. "12%", "PHI by 14". */
  value: string;
  trend: Trend;
  description: string;
}

export interface PhaseInsights {
  phase: GamePhase;
  /** e.g. "Q3 in-game picture". */
  headline: string;
  /** e.g. "Eagles covering — pace shifting". */
  keyAlert?: string;
  /** Plain-language win-probability context. */
  moneylineNote: string;
  /** Plain-language spread context. */
  spreadNote: string;
  /** Plain-language over/under context. */
  totalNote: string;
  /** Real-time projected total, when meaningful. */
  liveAdjustedTotal?: number;
}

/** Live ball situation. Null when the game has not started. */
export interface GameSituation {
  quarter: number;
  clock: string;
  possession: TeamSide;
  down: number;
  distance: number;
  /** Human-readable spot, e.g. "DAL 35". */
  yardLine: string;
  /** 0–100 from the home end zone, for the field visual. */
  fieldPositionPct: number;
  lastPlay: string;
  redZone: boolean;
}

/** Current or last drive summary. Null when the game has not started. */
export interface DriveState {
  team: TeamSide;
  result: DriveResult;
  plays: number;
  yards: number;
  /** Elapsed drive time, e.g. "3:45". */
  timeElapsed: string;
  thirdDownMade: number;
  thirdDownAtt: number;
  /** Where the drive started, e.g. "DAL 25". */
  startYardLine: string;
  /** 0–100 absolute field position of the ball, for the progress bar. */
  currentYardLinePct: number;
}

/** The full game record consumed across the dashboard. */
export interface GameState {
  id: string;
  status: GameStatus;
  home: Team;
  away: Team;
  scoreHome: number;
  scoreAway: number;
  quarterScores: { home: QuarterScores; away: QuarterScores };
  timeouts: { home: number; away: number };
  /** ISO timestamp of kickoff. */
  scheduledAt: string;
  /** Display string for kickoff, e.g. "Sun · 1:00 PM ET". */
  kickoffDisplay: string;
  stadium: string;
  network: string;
  /** Live situation, or null for upcoming games. */
  situation: GameSituation | null;
  /** Box-score stats, or null for upcoming games. */
  stats: GameStats | null;
  /** Current/last drive, or null for upcoming games. */
  drive: DriveState | null;
  /** Recent momentum readings (up to 10) for the momentum history chart. */
  momentumHistory?: MomentumSnapshot[];
  bettingLine: BettingLine;
  /** Home win probability before the most recent play (for movement). */
  prevWinProbHome: number;
  /** Static mock "last updated" timestamp that looks recent. */
  lastUpdated: string;
}

/* -------------------------------------------------------------------------- */
/* AI Agent integration contract (Week 8 merge boundary)                      */
/*                                                                            */
/* The dashboard does NOT build any AI logic. It only reserves a panel and    */
/* defines the props it will hand the AI Agent intern's component, plus the   */
/* response shape that component is expected to return. See                   */
/* docs/AI_AGENT_INTEGRATION.md for the full merge guide.                     */
/* -------------------------------------------------------------------------- */

/**
 * A self-contained snapshot of everything the AI Agent needs to reason about
 * the selected game. The dashboard owns this object; the agent only reads it.
 */
export interface GameContext {
  game: GameState;
  winProbability: WinProbability;
  momentum: Momentum;
  /** Top performers, already ranked by impact score (highest first). */
  topPlayers: PlayerStat[];
  /** Most-recent plays first; empty for upcoming games. */
  recentPlays: Play[];
}

/** Props the dashboard passes down to the future <AIAgentPanel />. */
export type AIAgentIntegrationProps = {
  selectedGameId: string;
  gameContext: GameContext;
  gameStatus: GameStatus;
};

/** The shape the AI Agent component is expected to render from. */
export type AIAgentResponse = {
  answer: string;
  responseType: string;
  confidence?: 'low' | 'medium' | 'high';
  supportingSignals?: string[];
  disclaimerRequired?: boolean;
  disclaimer?: string | null;
};