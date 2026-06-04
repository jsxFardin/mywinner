# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**FIFA World Cup 26 Predictor** — frontend-only web app. User predicts the full WC26 bracket (group stage → final) by clicking to pick winners. No backend, no auth, no database. All state in browser (`localStorage` + URL).

See [PRODUCT_SPEC.md](PRODUCT_SPEC.md) and [TECHNICAL_DOC.md](TECHNICAL_DOC.md) for full detail. Those two docs are the source of truth — keep them in sync with the code.

## Stack

- Next.js (App Router), static export (`output: 'export'`) — no server/API routes.
- TypeScript (strict).
- Tailwind CSS.
- Zustand (`persist` middleware → localStorage) for prediction state.
- Pure-function bracket engine (`src/engine/`), UI-agnostic and unit-tested.
- Vitest + Testing Library. pnpm.

## Commands

```bash
pnpm install
pnpm dev        # local dev server
pnpm build      # static export -> ./out
pnpm test       # run tests
pnpm lint
```

## Tournament Format — DO NOT VIOLATE

Official FIFA World Cup 2026 structure. The engine must enforce it exactly:

- **48 teams**, **12 groups** (A–L), **4 teams each**.
- Group stage: each team plays 3. Top 2 per group advance (24) + **8 best third-placed teams** = **32**.
- Knockout: **R32** (16 matches, new for 2026) → R16 → QF → SF → Final, plus 3rd-place play-off.
- No scores in v1: user directly orders each group 1st→4th, then ranks the 12 third-placed teams (first 8 advance).

Any change to format constants goes in `src/engine/tournament.ts` and `src/data/bracketMap.ts` — single source, never hardcode counts elsewhere.

## Architecture Rules

- **Engine is pure.** `src/engine/` = deterministic functions over `Prediction`. No React, no DOM, no side effects. Test it heavily.
- **UI dispatches intents** to the Zustand store; store calls engine; components read derived state via selectors.
- **Cascade invalidation:** changing an upstream pick (group order / third-place) must clear all downstream knockout picks that depended on it. Never leave invalid bracket state reachable.
- **Slot logic decoupled from team identity** — team list is provisional until the official draw; bracket slot mapping is final regardless.

## Conventions

- Match existing file naming and folder layout (see TECHNICAL_DOC.md §3).
- Keep components small; bracket = Round → MatchCard → TeamChip.
- Tailwind utility classes; dark mode via `dark:`.
- Accessibility: keyboard-navigable chips, ARIA, WCAG AA contrast.

## Notes / Gotchas

- Static export: `next/image` needs `images.unoptimized = true`; use local SVG flags, no runtime image APIs.
- WC26 final draw not yet done → `src/data/teams.ts` is provisional and flagged as such.
- localStorage key: `wc26-prediction-v1`. Bump `version` in `Prediction` on schema change + add migration.
