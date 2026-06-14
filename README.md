# Fanalyze — NFL Live Dashboard (MVP)

A real-time-style NFL game dashboard with betting-style **informational** insights.
This is an investor-demo MVP built entirely on **mock data** — no external APIs, no
live feeds, and no AI/LLM integrations.

The dashboard renders the same set of feature cards across **four game states**, so you
can switch between games to see every UI state:

| State        | Demo game            | What it shows                                  |
| ------------ | -------------------- | ---------------------------------------------- |
| **Live**     | Eagles @ Cowboys, Q3 | Live clock, drive, feed, momentum, win prob    |
| **Halftime** | 49ers @ Rams         | Halftime badge, first-half stats, no clock     |
| **Upcoming** | Bills @ Chiefs       | Kickoff info, pre-game ratings, empty feeds    |
| **Final**    | Ravens @ Bengals     | Final badge, winner highlight, full game recap |

## Getting started

```bash
npm install      # if dependencies aren't installed yet
npm run dev      # start the dev server
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to
`/dashboard`.

Other scripts:

```bash
npm run build    # production build (Turbopack)
npm run start    # serve the production build
npx tsc --noEmit # type-check
```

## Using the dashboard

- **Sidebar** (left) — switch app sections: Dashboard, Games, Insights, Players,
  Props, Alerts, Watchlist, Settings. Each is functional (e.g. Games selects the
  active game, Watchlist stars games, Alerts marks notifications read, Settings
  toggles demo preferences).
- **Game selector** (top-left) — switch between the four mock games. The whole
  dashboard re-renders for the selected game's state.
- **Tabs** (top nav):
  - **Live** — scoreboard hero, win probability (area chart), momentum, team
    stats, play-by-play feed, drive summary, top players, betting-style insights,
    data health, and the reserved AI Agent panel.
  - **Predictions** — win probability, momentum, betting insights, player impact.
  - **Admin** — computed model output as raw JSON + data-health panel.
- **Top-right** — data-status pill, notifications bell (derived from game events),
  help, and the account menu.

### AI Agent (reserved for Week 8)

The AI Agent panel is a **non-interactive placeholder**. The dashboard intern does
not build the agent — a separate intern builds it and it merges in Week 8. The
panel already exposes the integration contract (`AIAgentIntegrationProps`,
`GameContext`, `AIAgentResponse` in `lib/types/nfl.ts`) and receives the selected
game's context, so the merge is a drop-in component swap. See
[docs/AI_AGENT_INTEGRATION.md](docs/AI_AGENT_INTEGRATION.md).

## How the mock data works

Everything is static TypeScript — there are no network requests anywhere in the app
(verified: no `fetch`/`axios`/`http`, no LLM/AI SDKs).

- **`lib/mock-data/games.ts`** — the four `GameState` records (teams, scores,
  situation, stats, drive, lines).
- **`lib/mock-data/plays.ts`** — 15–20 plays per active game, covering normal,
  scoring, turnover, big-play, and penalty types. Upcoming games have no plays.
- **`lib/mock-data/players.ts`** — top performers per game with impact scores.

Two values are **derived** from that data by simple, rules-based models (no ML):

- **`lib/utils/winProbability.ts`** — blends score margin (weighted by time
  remaining), pre-game team strength + home-field edge, possession, and red-zone
  position into a 0–100 home/away split.
- **`lib/utils/momentum.ts`** — scores the last five plays by type, yardage, and
  recency to place a needle on a −100…100 momentum meter.

The "Data Health" indicator and the "Game Trends" card are clearly labeled as
simulated / informational only.

## Project structure

```
app/                       Next.js App Router (layout, /, /dashboard)
components/layout/          Sidebar, TopNav, DashboardShell
components/dashboard/       Feature cards (incl. AIAgentPlaceholder, DataHealthCard)
components/sections/        Sidebar section views (Games, Players, Alerts, …)
lib/types/                  TypeScript domain + UI types (incl. AI Agent contract)
lib/mock-data/              Mock games, plays, players
lib/utils/                  Formatters, win-probability & momentum models
docs/                      PRD, design rules, QA checklist, demo & AI-merge guide
```

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
shadcn/ui primitives · lucide-react icons.

## Scope guardrails

Per the project brief, this MVP intentionally does **not**: connect external APIs,
integrate any LLM/AI, expose API keys, or include chat/creator tooling. The
"AI Agent" card is a non-interactive placeholder only.
