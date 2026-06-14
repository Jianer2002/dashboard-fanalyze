/** Top-level dashboard view tabs (header). */
export type DashboardTab = 'live' | 'predictions' | 'admin';

export const DASHBOARD_TABS: { id: DashboardTab; label: string }[] = [
  { id: 'live', label: 'Live' },
  { id: 'predictions', label: 'Predictions' },
  { id: 'admin', label: 'Admin' },
];

/** Data source mode shown by the Data Health card. MVP runs in 'mock'. */
export type DataMode = 'mock' | 'live' | 'cached' | 'error';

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

/** A notification/alert item derived from game events. */
export interface AlertItem {
  id: string;
  gameId: string;
  type: 'scoring' | 'turnover' | 'big_play' | 'info';
  title: string;
  detail: string;
  time: string;
}
