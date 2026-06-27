Fanalyze NFL Dashboard — Build Progress
Read CLAUDE.md fully before writing any code. After each section, verify `npm run dev` still runs and `npx tsc --noEmit` passes.

---

## ✅ Week 1 — Core Dashboard MVP (complete)

All 14 original phases shipped:

- Types & mock data (`lib/types/nfl.ts`, `lib/mock-data/`)
- Win probability + momentum calculators (`lib/utils/`)
- Layout shell: TopNav, Sidebar, DashboardShell
- All dashboard cards: ScoreboardHero, TeamStatsComparison, WinProbabilityCard,
  MomentumCard, LiveGameFeed, DriveSummaryCard, PlayerImpactCard, BettingInsightsCard,
  DataHealthCard, DataHealthIndicator, AIAgentPlaceholder
- All 4 game states handled: upcoming, live, halftime, final
- Zero TypeScript errors, zero external API calls
- Responsive at 375px (mobile) and 1440px (desktop)

---

## ✅ Week 2 — Analytics Layer (complete)

Phase-aware analytics on top of the live dashboard:

- `GamePhase` type (`pregame | q1 | q2 | halftime | q3 | q4 | final`)
- `PhaseStrip` — PRE|Q1|Q2|HT|Q3|Q4 navigation bar
- `PhaseInsightBar` — plain-English analytics that change per phase
- `AnalyticsPanel` — 4-tab panel: Overview · Props · Quarter Lines · Game Props
  - Overview: phase-specific win probability context (updates per phase)
  - Props: player prop projections, pace-adjusted live
  - Quarter Lines: predicted vs actual scores per quarter
  - Game Props: misc game-level insights (OT probability, largest lead, etc.)
- `QuarterScoreCard` — ESPN-style Q1 Q2 Q3 Q4 Total box score
- `QuarterScoringChart` — bar chart of scoring by quarter
- Expanded types: `PlayerProp`, `TeamProp`, `QuarterLine`, `PhaseInsights`, `GameContext`
- Mock prop data: `lib/mock-data/props.ts`
- Phase logic: `lib/utils/phaseInsights.ts`, `lib/utils/propProjections.ts`
- Bug fix: React duplicate key error in AnalyticsPanel PropsTab

---

## ✅ Week 3 — Theme Toggle (complete)

- Light/dark theme toggle in Settings sidebar panel
- `ThemeProvider` component with React Context API
- `lib/utils/theme.ts` — Fanalyze brand color CSS variables
- Light theme follows fanalyze.com brand: white (#FFFFFF), dark green (#2D5A27),
  mint (#C8E6C0), light grey (#F0F2F0)
- Theme persists via localStorage

---

## 🔜 Week 4 — Sportradar Live API Integration (upcoming)

Goal: replace mock data with real Sportradar NFL data (or simulation data during off-season).

Key decisions already made:
- Use simulation environment (`sim`) during off-season, switch to `production` in Sept
- API key goes in `.env.local` ONLY — never in code or git
- Next.js API routes proxy all Sportradar calls (key stays server-side)
- Mock data stays as fallback when `NEXT_PUBLIC_USE_LIVE_DATA=false`
- Poll every 30 seconds during live games

Files to create:
- `lib/sportradar/client.ts` — server-side fetch functions
- `lib/sportradar/mapper.ts` — maps Sportradar JSON → our TypeScript types
- `lib/sportradar/gameIds.ts` — maps mock game IDs to Sportradar game IDs
- `app/api/sportradar/boxscore/[gameId]/route.ts`
- `app/api/sportradar/pbp/[gameId]/route.ts`
- `app/api/sportradar/schedule/[year]/[type]/[week]/route.ts`
- `lib/hooks/useLiveGame.ts` — polling hook
- Update `DataHealthIndicator` to show live/error status

Steps:
 Get simulation game IDs from Sportradar docs (Juan's link)
 Create `.env.local` with API key (do not commit)
 Run the Week 4 Claude Code prompt
 Test with `NEXT_PUBLIC_USE_LIVE_DATA=true` + a real sim game ID
 Commit and push on a new branch `feat/week4-sportradar-api`

---

## 🔮 Future Weeks (roadmap)

- Week 5–6: World Cup soccer dashboard (separate branch)
- Week 7: ML/AI win probability model (replaces rules-based formula)
- Week 8: AI Agent panel (separate intern, drop-in merge via `AIAgentIntegrationProps`)
