Fanalyze NFL Dashboard — Build Tasks
Work through these in order. Read CLAUDE.md fully before starting. After each section, verify npm run dev still runs and npx tsc --noEmit passes.

Phase 1: Types & Mock Data

 Create lib/types/nfl.ts with all types from CLAUDE.md (GameStatus, Team, GameState, TeamStats, GameStats, Play, PlayerStat, WinProbability, Momentum, BettingInsight)
 Create lib/mock-data/games.ts with 4 games: upcoming (Chiefs vs Bills), live (Eagles vs Cowboys, Q3), halftime (49ers vs Rams), final (Ravens vs Bengals)
 Create lib/mock-data/plays.ts with 15–20 plays per game, covering all play types (normal, scoring, turnover, big_play, penalty)
 Create lib/mock-data/players.ts with 4–6 players per game including impact scores
 Create lib/utils/formatters.ts — clock formatter, yards formatter, percentage formatter, possession formatter
 Create lib/utils/winProbability.ts — rules-based formula from CLAUDE.md, returns WinProbability object
 Create lib/utils/momentum.ts — last-5-plays momentum formula from CLAUDE.md, returns Momentum object


Phase 2: Layout Shell

 Update app/layout.tsx — dark background #0a0a0a, default font, metadata
 Create app/page.tsx — redirect to /dashboard
 Create components/layout/TopNav.tsx

Fanalyze logo (text or simple SVG)
Active game name + status badge (pulsing dot if LIVE)
Tab links: Live | Predictions | Debug
DataHealthIndicator inline (small dot + "Mock Data")


 Create components/layout/DashboardShell.tsx

Wraps TopNav
3-column CSS grid on desktop, stacked on mobile
Named slots: left, center, right


 Create app/dashboard/page.tsx

Game selector state (useState for selectedGameId)
Renders DashboardShell with all feature components
Default selected game: the live Eagles vs Cowboys game




Phase 3: Game Selector

 Create components/dashboard/GameSelector.tsx

Dropdown showing all 4 mock games
Each entry: away @ home, game time/status, status badge
Status badges: UPCOMING (gray), LIVE (red pulsing), HALFTIME (amber), FINAL (muted)
Selecting updates selectedGame state in parent
Currently selected game highlighted




Phase 4: Scoreboard Hero

 Create components/dashboard/ScoreboardHero.tsx

Away team | score — score | home team layout
Team abbreviations + placeholder logo area
Quarter + clock (e.g. "Q3 · 8:24")
Possession arrow indicator
Down & distance (e.g. "2nd & 7")
Field position (e.g. "DAL 35")
Last play text (scrollable if long)
Upcoming state: show kickoff time + stadium + network, no score
Halftime state: show "HALFTIME" badge, scores, no clock
Final state: show "FINAL" badge, scores, winner highlighted




Phase 5: Team Stats Comparison

 Create components/dashboard/TeamStatsComparison.tsx

Stats: Total Yards, Passing Yards, Rushing Yards, First Downs, 3rd Down %, Turnovers, Penalties, Time of Possession, Red Zone %
Layout: away value | label | progress bar | home value
Better value highlighted (green or team accent)
Upcoming state: show pre-game strength ratings instead




Phase 6: Win Probability Card

 Create components/dashboard/WinProbabilityCard.tsx

Home % and away % (always totals 100)
Horizontal bar split by probability
Movement arrow (↑↓) showing change from previous
Short explanation text (from winProbability.ts)
Upcoming: use strength-rating-based pre-game probability
Final: winning team = 100%




Phase 7: Momentum Card

 Create components/dashboard/MomentumCard.tsx

Horizontal momentum meter: away ←——|——→ home
Needle/indicator showing current momentum position
Team name + "has momentum" label
Short explanation (from momentum.ts)
Neutral state: centered meter, "Evenly matched"
Upcoming: show "Game hasn't started"
Final: show final game momentum




Phase 8: Live Game Feed

 Create components/dashboard/LiveGameFeed.tsx

Filter tabs: All | Scoring | Turnovers | Big Plays
Play list: clock | down+dist | team | description
Scoring plays: highlighted with score badge
Turnover plays: highlighted in amber
Big plays (20+ yards): highlighted in blue
Most recent play at top
Upcoming state: "Game hasn't started yet" empty state with kickoff time
Final state: full game feed, no filter active by default




Phase 9: Drive Summary Card

 Create components/dashboard/DriveSummaryCard.tsx

"Current Drive" or "Last Drive" label
Possessing team name
Plays count | Yards gained | Time elapsed
3rd down conversions (e.g. "1/2")
Drive result badge: ONGOING / TOUCHDOWN / FIELD GOAL / PUNT / TURNOVER / MISSED FG
Visual drive field (optional: simple yard line progress bar)
Upcoming: empty state
Final: show last drive of game




Phase 10: Player Impact Card

 Create components/dashboard/PlayerImpactCard.tsx

Title: "Top Performers"
List of 4–6 players ranked by impactScore
Each row: rank | name | position | team | primary stat | impact score bar
Trend indicator (↑↓→) next to name
Home/away color-coded team indicator




Phase 11: Betting Insights Card

 Create components/dashboard/BettingInsightsCard.tsx

Title: "Game Trends" (avoid using "betting" prominently in UI)
Disclaimer: "For informational purposes only. Not financial advice."
Insight rows: label | value | trend arrow
Fields: Projected Final Score, Scoring Pace, Passing Dominance %, Top Performer Trend, O/U Movement
All derived from mock data — no real odds
Upcoming: show pre-game projections
Final: show actuals vs projections




Phase 12: Data Health Indicator

 Create components/dashboard/DataHealthIndicator.tsx

Small status pill: green dot + "Mock Data · Live" or "Mock Data · Simulated"
Show last "updated" timestamp (static mock timestamp that looks recent)
Used in TopNav and optionally as standalone card




Phase 13: AI Agent Placeholder

 Create components/dashboard/AIAgentPlaceholder.tsx

Dashed border card, muted opacity (50%)
Fanalyze logo/icon
Label: "AI Agent"
Subtitle: "Coming in Week 8 — Powered by Fanalyze AI"
No interactivity




Phase 14: Polish & QA

 Verify all 4 game states render correctly by switching between games
 Verify npx tsc --noEmit passes with zero errors
 Verify npm run dev runs clean with no console errors
 Check responsive layout at 375px mobile width
 Check layout at 1440px desktop width
 Confirm no external API calls exist (grep for fetch, axios, http)
 Confirm no AI/LLM imports exist
 Confirm all empty states are polished (no raw "undefined" or placeholder text visible)
 Confirm pulsing LIVE badge only shows on live game
 Add README.md with: what this is, how to run it, mock data explanation


Claude Code Prompt (use this to kick off the build)

Read CLAUDE.md and TASKS.md fully before writing any code. Then work through TASKS.md in order, phase by phase. After completing each phase, run npx tsc --noEmit and fix any errors before moving to the next phase. Use mock data only — no external APIs. Build all components to handle all 4 game states: upcoming, live, halftime, and final. Do not build AI Agent logic.