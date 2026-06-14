# QA Checklist — NFL Live Dashboard MVP

Run before every demo and before the Week 8 merge. Last verified state noted in
the right column.

## Build & types

- [x] `npx tsc --noEmit` passes with zero errors
- [x] `npm run lint` passes clean
- [x] `npm run build` succeeds (production build, all routes static)
- [x] `npm run dev` runs with no runtime console errors

## Feature acceptance (PRD §7)

- [x] **Game Selector** — switches between all 4 mock games; selection persists & highlights
- [x] **Scoreboard Hero** — score, quarter, clock, possession, down & distance, field position, last play
- [x] **Team Stats Comparison** — all 9 stats; better value highlighted
- [x] **Win Probability** — home/away total 100%; chart renders on first paint; movement + explanation
- [x] **Momentum** — home / away / neutral; meter + non-AI explanation
- [x] **Live Game Feed** — reverse-chronological; All / Scoring / Turnovers / Big Plays filters; highlights
- [x] **Drive Summary** — possessing team, plays, yards, time, 3rd-down, result badge
- [x] **Player Impact** — top performers ranked by impact score; readable stat line
- [x] **Betting Insights** — spread lean, O/U pace, prop pace, confidence; PRD disclaimer present; no "bet this" language
- [x] **Data Health** — Mock/Live API/Cached/Error modes; last-updated; manual refresh works
- [x] **AI Agent Placeholder** — visible, no AI logic, exposes Week-8 integration contract

## Game-state coverage (all 4 games)

- [x] Upcoming (Bills @ Chiefs) — kickoff info, pre-game ratings, clean empty feeds
- [x] Live (Eagles @ Cowboys, Q3) — full live data, chart, momentum
- [x] Halftime (49ers @ Rams) — HALFTIME badge, first-half stats, no clock
- [x] Final (Ravens @ Bengals) — FINAL badge, winner highlight, full recap

## Responsive

- [x] 375px (mobile) — single column, nav usable, no overflow
- [x] 1280px+ (desktop) — 3-column grid, balanced
- [x] No horizontal scroll at any breakpoint

## Scope guardrails (PRD §2)

- [x] No external API calls (`fetch`/`axios`/`XMLHttpRequest`) — verified by grep
- [x] No AI/LLM SDK imports (`openai`/`anthropic`/etc.) — verified by grep
- [x] No `process.env` secret usage in client code — verified by grep
- [x] No creator tools / social captions / video scripts
- [x] AI Agent is a placeholder only (no chat logic shipped on this branch)

## Data integrity

- [x] No raw `undefined` / `null` / `NaN` rendered in any state
- [x] Win probability always sums to 100
- [x] All copy comes from mock data / formatters, not hardcoded in views
