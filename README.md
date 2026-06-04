# 🏆 MyCupWinner

**Predict the entire FIFA World Cup 2026 — from the group stage to the Final.**

MyCupWinner is a frontend-only web app. Pick the winners of all 48 teams across
12 groups, advance them through an expanded knockout bracket, crown your
champion, and share your prediction. No accounts, no backend — everything lives
in your browser.

> Built with Next.js (static export) + Tailwind CSS + Zustand + Framer Motion.

---

## Features

- **Full official WC26 format** — 48 teams, 12 groups (A–L), top 2 + 8 best
  third-placed teams → 32-team knockout (R32 → R16 → QF → SF → Final, plus
  third-place play-off).
- **Click-to-pick** group ordering and knockout advancement.
- **Cascade invalidation** — change an upstream pick and dependent downstream
  picks clear automatically. Invalid brackets are never reachable.
- **Animated, mobile-first UI** — step transitions, micro-interactions, and a
  confetti champion reveal (respects `prefers-reduced-motion`).
- **Persistence** — your bracket auto-saves to `localStorage` and survives
  refreshes.
- **Share** — shareable URL (prediction encoded in the link), PNG export, and
  one-tap social sharing (X, Facebook, WhatsApp, Telegram, LinkedIn, Reddit) +
  native device share.

---

## Tech Stack

| Concern    | Choice                                   |
| ---------- | ---------------------------------------- |
| Framework  | Next.js (App Router, `output: 'export'`) |
| Language   | TypeScript (strict)                      |
| Styling    | Tailwind CSS                             |
| State      | Zustand (`persist` → localStorage)       |
| Animation  | Framer Motion + `canvas-confetti`        |
| Engine     | Pure TypeScript (UI-agnostic, tested)    |
| Share/IO   | `lz-string` (URL), `html-to-image` (PNG) |
| Tests      | Vitest                                   |
| Package mgr| pnpm                                     |

---

## Getting Started

```bash
pnpm install      # install dependencies
pnpm dev          # local dev server → http://localhost:3000
pnpm test         # run unit tests
pnpm build        # static export → ./out
pnpm lint         # lint
```

Deploy the generated `./out` directory to any static host (Vercel, Netlify,
GitHub Pages, S3 — no server or env vars required).

---

## How It Works

1. **Group Stage** — for each of the 12 groups, pick the top 2 to advance.
2. **Best Third-Placed** — choose the 8 (of 12) third-placed teams that qualify.
3. **Knockout** — tap a team in each match to advance them, all the way to the Final.
4. **Champion** — confetti reveal, then export/share your bracket.

The user directly **orders** teams (no scores in v1); qualifiers and the
knockout bracket are derived from those picks.

---

## Project Structure

```
src/
├─ app/                  # Next.js App Router (layout, page, globals)
├─ components/
│  ├─ groups/            # group stage UI
│  ├─ thirdplace/        # best-third selector
│  ├─ bracket/           # knockout bracket (Round → MatchCard → TeamChip)
│  ├─ share/             # champion reveal, social share, export
│  ├─ layout/            # step nav, progress bar
│  └─ motion/            # shared Framer Motion variants
├─ engine/               # pure bracket engine + tests (no React/DOM)
│  ├─ types.ts           # domain types + schema version
│  ├─ tournament.ts      # WC26 format constants (single source of truth)
│  ├─ standings.ts       # group ranking + third-place qualification
│  ├─ bracket.ts         # slot resolution, advancement, cascade invalidation
│  └─ engine.test.ts
├─ store/                # Zustand prediction store (+ persist)
├─ data/
│  ├─ teams.ts           # 48 teams (official WC26 draw)
│  └─ bracketMap.ts      # knockout slot mapping (R32 → Final)
└─ lib/                  # URL share, social share, PNG export
```

See [PRODUCT_SPEC.md](PRODUCT_SPEC.md) and [TECHNICAL_DOC.md](TECHNICAL_DOC.md)
for full detail, and [CLAUDE.md](CLAUDE.md) for contributor guidance.

---

## Architecture Notes

- **The engine is pure.** `src/engine/` contains deterministic functions over a
  `Prediction` object — no React, no side effects — and is unit-tested heavily.
- **Slot logic is decoupled from team identity.** Swapping the team list never
  touches the bracket logic.
- **Format constants live in one place** (`engine/tournament.ts` +
  `data/bracketMap.ts`). Counts are never hardcoded elsewhere.
- **Schema versioning.** `SCHEMA_VERSION` bumps invalidate stale saved brackets
  (e.g. after a team-data change).

---

## Sharing & Social Preview

- **X / WhatsApp / Telegram / Reddit** prefill the caption from the share link.
- **Facebook / LinkedIn** scrape Open Graph tags server-side, so on the static
  build they can't auto-render a per-prediction image. The app instead copies
  the caption and saves the champion PNG, prompting you to paste & attach.
- **Mobile** uses the Web Share API to share the image + caption natively.

> Automatic per-champion social previews require a dynamic Open Graph image
> route (a small server), which means dropping pure static export. This is
> documented as a post-v1 option in [TECHNICAL_DOC.md](TECHNICAL_DOC.md) §7.4.

---

## Notes

- **Teams** reflect the official FIFA World Cup 2026 group-stage draw.
- **localStorage key:** `wc26-prediction-v1`.
- **No scores in v1** — predictions are by direct ordering, not match results.

---

## License

MIT — for educational/entertainment use. Not affiliated with FIFA.
