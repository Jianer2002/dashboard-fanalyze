Fanalyze NFL Live Dashboard
Project Overview
Build a complete, investor-demo-ready NFL live dashboard MVP. The dashboard shows live game intelligence — scores, stats, win probability, momentum, play-by-play, drive summaries, player impact, and betting-style informational insights — all from mock data.
No AI Agent, no external APIs, no real money or betting functionality.

Tech Stack

Framework: Next.js 14+ (App Router)
Language: TypeScript (strict mode)
Styling: Tailwind CSS + shadcn/ui components
Data: Mock data only — no external API calls ever
Icons: lucide-react


Design System
Colors

Background: #0a0a0a
Card background: #111111
Card border: #1f1f1f
Blue accent: #3b82f6
Green: #22c55e
Red: #ef4444
Amber: #f59e0b
Muted text: #6b7280
Secondary text: #9ca3af

Style Rules

Dark theme throughout — no light mode
Card-based layout with subtle borders
Sports analytics dashboard aesthetic (think ESPN Stats & Info meets Bloomberg Terminal)
Investor-demo quality — polished, no placeholder text visible to end users
Responsive: works on desktop (primary) and mobile
Pulsing dot indicator for LIVE status
All typography: clean, no decorative fonts

Component Patterns

Cards: bg-[#111111] border border-[#1f1f1f] rounded-xl p-4
Section headers: small uppercase tracking-wide labels in muted text
Progress bars: rounded, colored by team or value
Stat comparisons: left team | bar | right team layout


Project Rules

Use mock data only. Do not connect any external APIs.
Do not build AI Agent logic or chat functionality.
Do not integrate OpenAI or any LLM APIs.
Do not build creator tools, social captions, or video scripts.
Do not expose API keys.
Do not build user accounts, payments, or sportsbook integration.
TypeScript strict — no any types, no ts-ignore.
All components must handle all 4 game states: upcoming, live, halftime, final.


Folder Structure
app/
  dashboard/
    page.tsx              # Main dashboard page
  layout.tsx
  page.tsx                # Redirect to /dashboard

components/
  layout/
    TopNav.tsx            # Sticky nav: logo, game selector trigger, LIVE badge, tabs
    DashboardShell.tsx    # Wraps TopNav, sets max-width, handles layout grid
  dashboard/
    GameSelector.tsx      # Dropdown/modal to pick active game
    ScoreboardHero.tsx    # Hero: scores, quarter, clock, possession, down+distance, field pos, last play
    TeamStatsComparison.tsx  # Side-by-side stat bars
    WinProbabilityCard.tsx   # Home/away win %, chart, movement, explanation
    MomentumCard.tsx         # Momentum team, horizontal meter, explanation
    LiveGameFeed.tsx         # Play-by-play with filters (All, Scoring, Turnovers, Big Plays)
    DriveSummaryCard.tsx     # Current/last drive: plays, yards, time, 3rd down conversions, result
    PlayerImpactCard.tsx     # Top player rankings by impact score
    BettingInsightsCard.tsx  # Betting-style informational trends (not real odds)
    DataHealthIndicator.tsx  # Shows mock data status
    AIAgentPlaceholder.tsx   # Reserved panel for future AI Agent (Week 8)

lib/
  types/
    nfl.ts               # All TypeScript types
  mock-data/
    games.ts             # 4 mock games (upcoming, live, halftime, final)
    plays.ts             # Mock play-by-play data per game
    players.ts           # Mock player stats per game
  utils/
    winProbability.ts    # Rules-based win probability formula
    momentum.ts          # Momentum calculation logic
    formatters.ts        # Clock, yards, percentage formatters

TypeScript Types (lib/types/nfl.ts)
typescriptexport type GameStatus = 'upcoming' | 'live' | 'halftime' | 'final'

export interface Team {
  id: string
  name: string          // e.g. "Kansas City Chiefs"
  abbreviation: string  // e.g. "KC"
  primaryColor: string  // hex
  record: string        // e.g. "8-2"
  strengthRating: number // 1-100
}

export interface GameState {
  id: string
  status: GameStatus
  homeTeam: Team
  awayTeam: Team
  homeScore: number
  awayScore: number
  quarter: number | null       // null if upcoming
  clock: string | null         // e.g. "4:32" — null if upcoming/final
  possession: 'home' | 'away' | null
  down: number | null          // 1-4
  distance: number | null      // yards to first down
  fieldPosition: string | null // e.g. "KC 32"
  lastPlay: string | null
  gameTime: string             // e.g. "Sun 4:25 PM ET"
  stadium: string
  network: string              // e.g. "CBS"
}

export interface TeamStats {
  totalYards: number
  passingYards: number
  rushingYards: number
  firstDowns: number
  thirdDownEfficiency: string   // e.g. "4/10"
  turnovers: number
  penalties: number
  timeOfPossession: string      // e.g. "28:14"
  redZoneEfficiency: string     // e.g. "2/3"
}

export interface GameStats {
  gameId: string
  home: TeamStats
  away: TeamStats
}

export interface Play {
  id: string
  gameId: string
  quarter: number
  clock: string
  down: number | null
  distance: number | null
  team: 'home' | 'away'
  description: string
  yardsGained: number | null
  type: 'normal' | 'scoring' | 'turnover' | 'big_play' | 'penalty'
  isScoringPlay: boolean
  pointsScored: number | null
}

export interface PlayerStat {
  id: string
  gameId: string
  name: string
  team: 'home' | 'away'
  position: string
  impactScore: number       // 0-100 calculated score
  primaryStat: string       // e.g. "312 pass yds, 3 TD"
  secondaryStat: string     // e.g. "68% completion"
  trend: 'up' | 'down' | 'neutral'
}

export interface WinProbability {
  home: number   // 0-100
  away: number   // 0-100
  previousHome: number | null
  explanation: string
}

export interface Momentum {
  team: 'home' | 'away' | 'neutral'
  score: number   // -100 (full away) to 100 (full home)
  explanation: string
}

export interface BettingInsight {
  id: string
  label: string
  value: string
  trend: 'up' | 'down' | 'neutral'
  description: string
}

Mock Data Requirements (lib/mock-data/games.ts)
Create 4 games covering all statuses:

Upcoming: Chiefs vs Bills — Sunday 4:25 PM ET, no score, no game state
Live (Q3, ~8 min left): Eagles vs Cowboys — Eagles leading 24-17, Eagles possession, 2nd & 7 at DAL 35
Halftime: 49ers vs Rams — 49ers lead 17-10, show halftime stats
Final: Ravens vs Bengals — Ravens won 31-24, final stats

Each game needs corresponding entries in plays.ts (15–20 plays per game) and players.ts (4–6 players per game).

Win Probability Formula (lib/utils/winProbability.ts)
Rules-based, no AI:
base = 50
scoreDiff = (homeScore - awayScore)
quarterFactor = quarter * 8           // higher = more decisive
scoreFactor = scoreDiff * quarterFactor / 100
possessionBonus = possession === 'home' ? 3 : -3
fieldPositionBonus: if home possession and past opp 40 = +2, etc.
strengthDiff = (home.strengthRating - away.strengthRating) * 0.1

homeProb = clamp(50 + scoreFactor + possessionBonus + fieldPositionBonus + strengthDiff, 5, 95)
awayProb = 100 - homeProb
Generate a plain-English explanation based on the dominant factor.

Momentum Formula (lib/utils/momentum.ts)
Based on last 5 plays:

Scoring play: +25 to scoring team
Turnover: +20 to recovering team, -20 to losing team
Big play (20+ yards): +10
3-and-out: -10 to offense
Sack: +8 to defense

Sum and clamp to [-100, 100]. Determine team from sign. Generate explanation.

Dashboard Layout
TopNav (sticky)
  └── Logo | GameSelector | [LIVE badge if live] | Tabs: Live / Predictions / Debug

DashboardShell
  └── 3-column grid (desktop) / stacked (mobile)

Left column:
  - WinProbabilityCard
  - MomentumCard
  - TeamStatsComparison

Center column:
  - ScoreboardHero (full width on mobile)
  - LiveGameFeed
  - DriveSummaryCard

Right column:
  - PlayerImpactCard
  - BettingInsightsCard
  - DataHealthIndicator
  - AIAgentPlaceholder

Component Behavior by Game State
ComponentupcominglivehalftimefinalScoreboardHeroShows kickoff time, no scoreFull live infoShows HT score + statsFinal score, no clockLiveGameFeedEmpty state: "Game hasn't started"Full feedShows first-half playsFull game playsDriveSummaryCardEmpty stateCurrent driveLast drive of first halfLast drive of gameWinProbabilityCardPre-game % based on strengthLive formulaHalftime formulaWinner = 100%MomentumCardNeutralLive calculationLast 5 plays of first halfN/A — show final momentumBettingInsightsCardPre-game linesLive trendsHT adjustmentsFinal result

Betting Insights (Informational Only)
Show these fields — clearly labeled "For informational purposes only. Not financial advice.":

Projected final score
Pace (above/below average scoring pace)
Passing game dominance %
Top performer prop trend
Over/under movement direction

All values derived from mock game data + simple formulas. No real odds.

AI Agent Placeholder
Reserve the bottom of the right column for a visually distinct panel:

Label: "AI Agent — Coming Soon"
Subtitle: "Powered by Fanalyze AI"
Dashed border, muted opacity
No functionality


Acceptance Criteria

 npm run dev runs with zero errors
 All 4 game states render correctly
 No TypeScript errors (npx tsc --noEmit passes)
 All components handle null/undefined gracefully
 No hardcoded strings outside mock data files
 Responsive on 375px (mobile) and 1440px (desktop)
 No external API calls
 No AI/LLM integration