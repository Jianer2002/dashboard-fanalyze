# AI Agent Integration Contract (Week 8)

The dashboard intern does **not** build the AI Agent. The agent is built on a
separate branch by another intern and merged here in Week 8. This document is the
contract between the two.

The dashboard already reserves the panel and exposes everything the agent needs.
The merge should be a **drop-in component swap** — no dashboard layout changes.

---

## 1. Where the boundary lives

| Thing | Location |
| --- | --- |
| Reserved panel (placeholder) | `components/dashboard/AIAgentPlaceholder.tsx` |
| Where it's mounted | `components/dashboard/DashboardView.tsx` (right column, Live tab) |
| Contract types | `lib/types/nfl.ts` (`GameContext`, `AIAgentIntegrationProps`, `AIAgentResponse`) |

The placeholder occupies the bottom of the right-hand column and is sized
`min-h-[16rem]`. Keep the real panel in the same slot so the responsive grid is
unaffected.

## 2. Props the dashboard passes IN

```ts
export type AIAgentIntegrationProps = {
  selectedGameId: string;
  gameContext: GameContext;
  gameStatus: 'upcoming' | 'live' | 'halftime' | 'final';
};

export interface GameContext {
  game: GameState;              // full selected-game record
  winProbability: WinProbability;
  momentum: Momentum;
  topPlayers: PlayerStat[];     // pre-sorted by impactScore, highest first
  recentPlays: Play[];          // most-recent first; empty for upcoming games
}
```

`gameContext` is assembled in `DashboardView` and always reflects the currently
selected game. When the user switches games, the agent receives a new
`selectedGameId` + `gameContext` on the next render — it must react to that change
(re-seed, clear transcript, etc.).

## 3. What the agent renders FROM

```ts
export type AIAgentResponse = {
  answer: string;
  responseType: string;                      // e.g. "momentum", "win_prob", "player"
  confidence?: 'low' | 'medium' | 'high';
  supportingSignals?: string[];              // short bullet evidence
  disclaimerRequired?: boolean;
  disclaimer?: string | null;
};
```

If a response touches betting-style topics, set `disclaimerRequired: true` and
reuse the dashboard's disclaimer copy (see §6).

## 4. Merge steps (Week 8)

1. Review the AI Agent branch and confirm its component accepts
   `AIAgentIntegrationProps` and renders `AIAgentResponse` values.
2. In `DashboardView.tsx`, replace:
   ```tsx
   <AIAgentPlaceholder selectedGameId={...} gameContext={...} gameStatus={...} />
   ```
   with:
   ```tsx
   <AIAgentPanel selectedGameId={game.id} gameContext={gameContext} gameStatus={game.status} />
   ```
   The three props are already in scope — no other wiring needed.
3. Delete `AIAgentPlaceholder.tsx` once the panel is in.
4. Verify: `npx tsc --noEmit`, `npm run lint`, `npm run build` all pass.
5. Test all four game states (switch games) and the mobile layout (375px).
6. Confirm the agent reacts to game switches (uses the selected `gameContext`).

## 5. Hard rules (do not break at merge)

- No API keys committed. AI calls go through env vars / a server route — never
  expose secrets to the client bundle.
- The agent must not crash the dashboard. Wrap network/LLM calls with loading and
  error states; a failed agent should degrade to a message, not a blank page.
- Do not modify the dashboard grid, card components, or mock-data shapes to make
  the agent fit. The contract above is the only surface.

## 6. Shared disclaimer copy

> Fanalyze insights are for informational and entertainment purposes only.
> Fanalyze does not offer wagering or guarantee outcomes.
