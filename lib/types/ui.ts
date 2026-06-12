/** Top-level dashboard view tabs (header). */
export type DashboardTab = 'live' | 'predictions' | 'creator' | 'admin';

export const DASHBOARD_TABS: { id: DashboardTab; label: string }[] = [
  { id: 'live', label: 'Live' },
  { id: 'predictions', label: 'Predictions' },
  { id: 'creator', label: 'Creator Mode' },
  { id: 'admin', label: 'Admin' },
];

/** Left-sidebar app sections. */
export type AppSection =
  | 'dashboard'
  | 'games'
  | 'insights'
  | 'players'
  | 'props'
  | 'alerts'
  | 'watchlist'
  | 'settings';

/** A single chat turn in the (offline, scripted) AI Agent. */
export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  time: string;
}

/** A notification/alert item derived from game events. */
export interface AlertItem {
  id: string;
  gameId: string;
  type: 'scoring' | 'turnover' | 'big_play' | 'info';
  title: string;
  detail: string;
  time: string;
}
