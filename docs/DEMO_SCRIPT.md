# Demo Script — Fanalyze NFL Live Dashboard MVP

A ~4-minute investor / stakeholder walkthrough. Start on the **Live** game
(Eagles @ Cowboys) — it's the default.

> One-line pitch: *"Fanalyze pulls every live-game signal a fan checks across
> five different apps — score, win probability, momentum, play-by-play, player
> impact, betting-style trends — into one calm, real-time dashboard."*

## 0. Setup (before the room)

- `npm run dev`, open `http://localhost:3000` (redirects to `/dashboard`).
- Full-screen the browser. Confirm the LIVE game loads with the win-prob chart drawn.

## 1. The problem (15s)

"To understand a live NFL game today you're juggling a scoreboard app, a
play-by-play feed, an odds page, a fantasy app, and Twitter. Fanalyze is one
screen."

## 2. Scoreboard hero (20s)

Point to the top: teams, score, **Q3 · 8:24**, possession arrow on PHI, **2nd & 7
at DAL 35**, and the live last-play line. "Everything about the current moment,
above the fold."

## 3. Win probability — the model (40s)

"PHI 70% / DAL 30%. This is a transparent, rules-based model — score margin
weighted by time remaining, pre-game team strength, home field, possession, field
position. No black box." Show the chart trend (KICKOFF → HALF → NOW) and the
"since last play" movement. Read the plain-English explanation aloud.

## 4. Momentum (20s)

"Separate from who's winning — who's *trending*. Built from the last five plays:
scoring, turnovers, explosive plays, 3-and-outs. Right now the meter leans PHI."
Note the one-sentence explanation is generated from data, not AI.

## 5. Team stats + center column (30s)

Scroll: team stats comparison (better value highlighted), then the **Live Game
Feed** — click the **Scoring / Turnovers / Big Plays** filters to show it react.
Then the **Drive Summary** (plays, yards, result) and **Top Performers** ranked by
impact score.

## 6. Betting-style insights (20s)

"Informational only — spread lean, over/under pace, player-prop pace, with a
confidence level." Point to the disclaimer: *"for informational and entertainment
purposes only… does not offer wagering or guarantee outcomes."* "We're a signal
product, not a sportsbook."

## 7. Data health + refresh (15s)

"Data source is clearly labeled — today it's Mock; the same card supports Live
API / Cached / Error." Click **Refresh** → "Last updated → just now."

## 8. AI Agent — the tease (15s)

Point to the reserved **AI Agent** panel. "This slot is contracted and ready. A
second workstream is building a game-aware AI assistant that drops straight into
this space in Week 8 — it already receives the selected game's full context."

## 9. Every game state (30s)

Open the **game selector** (top-left) and cycle:
- **Upcoming** (Bills @ Chiefs) — kickoff info, pre-game projections, clean empty states.
- **Halftime** (49ers @ Rams) — halftime badge, first-half stats.
- **Final** (Ravens @ Bengals) — winner highlighted, full recap.
"Same components, four states — nothing breaks."

## 10. Responsive (10s)

Shrink the window (or open on a phone). "Desktop-first, fully responsive — the
three columns stack cleanly."

## Close

"That's the MVP: the live-game foundation for Fanalyze, on mock data today, with a
clean adapter path to a real feed and an AI agent. Same shell extends to NBA, MLB,
and MLS."

## If something breaks (recovery lines)

- Chart blank: hard-refresh (Ctrl/Cmd-Shift-R). It's a known dev-HMR quirk, not
  in the production build.
- Stale state: re-select the game from the selector.
