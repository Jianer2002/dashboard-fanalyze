# Design Rules — Fanalyze NFL Live Dashboard

The aesthetic target: **ESPN Stats & Info meets a Bloomberg Terminal**. Dense,
calm, data-first. Dark theme only. Investor-demo quality — nothing on screen
should look like a placeholder to an end user.

## Color tokens

Defined as CSS variables in `app/globals.css` and consumed via Tailwind.

| Token | Value | Use |
| --- | --- | --- |
| Background | `#0a0a0a` | App background |
| Card | `#111111` | Card surfaces |
| Border | `#1f1f1f` / `white/8` | Hairline card borders |
| Primary (blue) | `#3b82f6` | Accent, active states, charts |
| Positive | `#22c55e` | Better stat, gains, healthy feed |
| Negative | `#ef4444` | Turnovers, drops, LIVE dot, errors |
| Warning | `#f59e0b` | Halftime, caution |
| Muted text | `#6b7280` | Tertiary labels |
| Secondary text | `#9ca3af` | Secondary labels |

Team color accents come from mock data (`Team.primaryColor`) and are used for
logos and possession cues — never for large fills that hurt contrast.

## Layout

- App frame: fixed icon sidebar (left) + sticky top nav + scrollable content.
- Content max width `1600px`, centered, `px-4 py-5`.
- Dashboard grid: 3 columns on `xl`, 2 on `lg`, stacked on mobile.
- Card spacing: `gap-4` between cards; cards never touch.

## Card pattern

```
rounded-xl border border-white/8 bg-card p-4
```

- Header: small uppercase, tracked label in muted text, optional numbered badge.
- Body: tabular numbers for stats (`tabular-nums`), generous line height for prose.
- Every card must handle all four game states (see matrix below).

## Typography

- One clean sans (system/Geist). No decorative fonts.
- Stats: bold, `tabular-nums` so digits don't jitter.
- Labels: `text-[10px]`–`text-xs`, uppercase, `tracking-wide`, low-opacity white.

## Motion

- LIVE indicator: a single pulsing red dot. Pulsing is reserved for "live".
- Data-health dot pulses green when healthy.
- Honor the Settings → "Reduce motion" toggle (disables pulse/ping).
- Charts: animation off (`isAnimationActive={false}`) for instant, stable paint.

## State matrix (every card respects this)

| Component | upcoming | live | halftime | final |
| --- | --- | --- | --- | --- |
| ScoreboardHero | kickoff/stadium/network, no score | full live info | HALFTIME badge, score, no clock | FINAL, winner highlighted |
| LiveGameFeed | empty: "hasn't started" | full feed + filters | first-half plays | full game feed |
| DriveSummary | empty state | current drive | last drive of half | last drive of game |
| WinProbability | pre-game (strength-based) | live model | halftime model | winner = 100% |
| Momentum | "hasn't started" | live meter | last-5 of first half | final momentum |
| BettingInsights | pre-game projections | live trends | HT adjustments | actuals |

## Accessibility & polish

- Interactive elements have `aria-label`s; focus states are visible.
- No raw `undefined`, `null`, or `NaN` may ever render — guard every optional.
- Empty states are designed, not blank: icon + one calm sentence.
