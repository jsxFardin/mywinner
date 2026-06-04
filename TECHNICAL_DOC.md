# Technical Documentation — FIFA World Cup 26 Predictor

**Version:** 1.0
**Date:** 2026-06-04
**Stack:** Next.js (App Router) + Tailwind CSS — frontend only, statically exportable.

---

## 1. Architecture

Client-only SPA built on Next.js App Router, exported as static HTML/JS (`output: 'export'`). No server, no API routes, no database. All state in React + `localStorage`. Deployable to any static host (Vercel, Netlify, S3, GitHub Pages).

```
Browser
 ├─ Next.js (static export)
 ├─ React component tree (group stage, bracket)
 ├─ Prediction state (Zustand store)
 ├─ Bracket engine (pure TS functions)
 └─ Persistence: localStorage + URL encoding
```

### 1.1 Why this stack

- **Next.js App Router**: file routing, fast static export, good DX.
- **Tailwind**: utility styling, fast responsive bracket layout.
- **Zustand**: tiny, simple global state for the prediction; avoids prop drilling across deep bracket tree.
- **Pure-function engine**: bracket/advancement logic isolated from UI → unit-testable, deterministic.

---

## 2. Tech Choices

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 14+ (App Router) | `output: 'export'` for static |
| Language | TypeScript | strict mode |
| Styling | Tailwind CSS v3+ | + `clsx`/`tailwind-merge` |
| State | Zustand | with `persist` middleware → localStorage |
| Icons/flags | local SVG flag set | avoid runtime API |
| Animation | Framer Motion | transitions, micro-interactions, layout animations |
| Confetti | `canvas-confetti` | champion reveal |
| Image export | `html-to-image` | bracket → PNG |
| Social share | platform intent URLs + Web Share API | X/FB/WhatsApp/Telegram/LinkedIn/Reddit |
| URL encode | `lz-string` | compress prediction into shareable hash |
| Tests | Vitest + Testing Library | engine + components |
| Lint/format | ESLint + Prettier | |
| Pkg manager | pnpm | |

---

## 3. Project Structure

```
fifa-predication/
├─ docs/
│  ├─ PRODUCT_SPEC.md
│  └─ TECHNICAL_DOC.md
├─ public/
│  └─ flags/                 # SVG flags by country code
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx
│  │  ├─ page.tsx            # landing / orchestrator
│  │  └─ globals.css
│  ├─ components/
│  │  ├─ groups/
│  │  │  ├─ GroupStage.tsx
│  │  │  ├─ GroupCard.tsx
│  │  │  └─ TeamRow.tsx
│  │  ├─ thirdplace/
│  │  │  └─ ThirdPlaceSelector.tsx
│  │  ├─ bracket/
│  │  │  ├─ Bracket.tsx
│  │  │  ├─ Round.tsx
│  │  │  ├─ MatchCard.tsx
│  │  │  └─ TeamChip.tsx
│  │  ├─ layout/
│  │  │  ├─ StepNav.tsx
│  │  │  └─ ProgressBar.tsx
│  │  ├─ share/
│  │  │  ├─ ExportControls.tsx
│  │  │  ├─ SocialShareBar.tsx   # X/FB/WhatsApp/Telegram/LinkedIn/Reddit + native + copy
│  │  │  └─ ChampionReveal.tsx   # animated + confetti
│  │  └─ motion/
│  │     └─ transitions.ts       # shared Framer Motion variants
│  ├─ engine/
│  │  ├─ types.ts
│  │  ├─ tournament.ts       # WC26 format constants
│  │  ├─ standings.ts        # group ranking + 3rd-place ranking
│  │  ├─ bracket.ts          # slot mapping + advancement
│  │  └─ engine.test.ts
│  ├─ store/
│  │  └─ predictionStore.ts  # Zustand + persist
│  ├─ data/
│  │  ├─ teams.ts            # 48 teams (provisional)
│  │  └─ bracketMap.ts       # official R32 slot mapping
│  └─ lib/
│     ├─ share.ts            # encode/decode URL
│     ├─ socialShare.ts      # build platform intent URLs + Web Share API
│     └─ exportImage.ts
├─ next.config.js
├─ tailwind.config.ts
├─ tsconfig.json
└─ package.json
```

---

## 4. Data Model

```ts
// engine/types.ts

export type GroupId =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
  | 'G' | 'H' | 'I' | 'J' | 'K' | 'L';

export interface Team {
  id: string;          // stable slug, e.g. "bra"
  name: string;        // "Brazil"
  code: string;        // ISO-ish code for flag asset
  group: GroupId;
  confederation: 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';
}

export type RoundId = 'R32' | 'R16' | 'QF' | 'SF' | 'THIRD' | 'FINAL';

export interface MatchSlot {
  id: string;            // "R32-1"
  round: RoundId;
  // sources can be a fixed seed ref or "winner of match X"
  homeSource: SlotSource;
  awaySource: SlotSource;
  winnerId?: string;     // team id picked by user
}

export type SlotSource =
  | { kind: 'groupWinner'; group: GroupId }
  | { kind: 'groupRunnerUp'; group: GroupId }
  | { kind: 'thirdPlace'; index: number }   // 1..8, resolved from 3rd-place ranking
  | { kind: 'matchWinner'; matchId: string };
```

### 4.1 Prediction State

```ts
export interface Prediction {
  // group -> ordered team ids [1st, 2nd, 3rd, 4th]
  groups: Record<GroupId, string[]>;
  // ordered ranking of the 12 third-placed teams (best first); first 8 advance
  thirdPlaceRanking: string[];
  // matchId -> winning team id
  knockout: Record<string, string>;
  version: number; // schema version for migration
}
```

---

## 5. Bracket Engine (pure functions)

The engine is UI-agnostic. UI dispatches intents; engine computes derived state.

```ts
// group ranking: user orders teams directly (no scores in v1)
function setGroupOrder(group: GroupId, orderedIds: string[]): void;

// derive which 8 of 12 third-place teams advance
function qualifiedThirdPlace(ranking: string[]): string[]; // length 8

// resolve a SlotSource to a concrete team id given current prediction
function resolveSource(src: SlotSource, p: Prediction): string | null;

// pick a winner in a knockout match
function pickWinner(matchId: string, teamId: string, p: Prediction): Prediction;

// cascade: clearing downstream picks when an upstream source changes
function invalidateDownstream(matchId: string, p: Prediction): Prediction;

// completion checks
function isGroupStageComplete(p: Prediction): boolean;
function isBracketComplete(p: Prediction): boolean;
function champion(p: Prediction): string | null;
```

### 5.1 Advancement Rules (engine constants)

- 12 group winners + 12 runners-up = 24 fixed seeds.
- 8 third-place seeds resolved from `thirdPlaceRanking` (first 8).
- R32 = 16 matches built from `bracketMap.ts` slot definitions.
- Winner of R32 match → predetermined R16 slot, etc., to FINAL.
- THIRD play-off = the two losing SF teams.

### 5.2 Cascade Invalidation

When user changes a group order or third-place selection:
1. Re-resolve all R32 sources.
2. For any match whose resolved participants changed, clear its `winnerId`.
3. Recursively clear all downstream matches fed by cleared matches.

This guarantees **no invalid state** (FR-6).

---

## 6. State Management

Zustand store with `persist` middleware:

```ts
// store/predictionStore.ts
interface Store {
  prediction: Prediction;
  setGroupOrder(group: GroupId, ids: string[]): void;
  setThirdPlaceRanking(ids: string[]): void;
  pickWinner(matchId: string, teamId: string): void;
  reset(): void;
  loadFromEncoded(hash: string): void;
}
```

- `persist` → `localStorage` key `wc26-prediction-v1`.
- On store mutation, all derived bracket views recompute via selectors.
- Schema `version` enables migration if the model changes.

---

## 7. Persistence & Sharing

### 7.1 localStorage
- Auto-save on every mutation (Zustand persist).
- Restore on app mount.

### 7.2 Shareable URL
- `encode(prediction)` → JSON → `lz-string` compress → base64url → `#p=...`.
- On load, if `#p=` present, decode and hydrate store (with confirm if local data exists).
- Only IDs and pick maps are encoded → compact.

### 7.3 PNG Export
- `html-to-image` on the bracket/champion container ref → download `wc26-bracket.png`.

### 7.4 Social Media Share
`lib/socialShare.ts` builds share targets from `{ url, caption, champion }`:

```ts
// caption example: "My FIFA World Cup 26 winner: 🇧🇷 Brazil! Build yours →"
const intents = {
  x:        `https://twitter.com/intent/tweet?text=${enc(caption)}&url=${enc(url)}`,
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
  whatsapp: `https://wa.me/?text=${enc(caption + ' ' + url)}`,
  telegram: `https://t.me/share/url?url=${enc(url)}&text=${enc(caption)}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
  reddit:   `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(caption)}`,
};
```

- `SocialShareBar.tsx` renders branded buttons → `window.open(intent, '_blank')`.
- **Native share:** if `navigator.share` exists, "Share" calls `navigator.share({ title, text: caption, url })`; can attach the PNG `File` via `navigator.canShare({ files })`.
- **Copy link:** `navigator.clipboard.writeText(url)` with toast.
- **OG/Twitter Card preview:** static export can't emit per-prediction meta tags. Options (pick at build time):
  1. **Static OG (v1):** one well-designed site-wide OG card (title, generic bracket art). Simplest; works with `output: 'export'`.
  2. **Dynamic OG (post-v1):** deploy on Vercel and add a tiny edge/serverless OG-image route reading the encoded prediction → per-champion preview. Requires dropping pure-static export. Documented as a future toggle.
- Share image for platforms that don't pull OG (WhatsApp/Telegram inline) relies on the downloaded PNG; caption + link always present.

---

## 8. UI / Layout & Animation

### 8.1 Layout
- **Group stage:** responsive grid of 12 `GroupCard`s. Tap-to-rank or drag-to-reorder (dnd-kit optional).
- **Bracket:** horizontal scroll on mobile; CSS grid columns per round on desktop. Connector lines via CSS pseudo-elements or SVG layer.
- **TeamChip:** flag + name; selected/winner state styled with Tailwind variants.
- **Sticky StepNav** + ProgressBar across steps.
- Dark mode via Tailwind `dark:`.

### 8.2 Animation & UX (Framer Motion)
Goal: modern, animated, premium feel. Shared variants live in `components/motion/transitions.ts`.

- **Step transitions:** `AnimatePresence` between Group → Third-place → Bracket → Champion (slide/fade, `mode="wait"`).
- **Pick micro-interactions:** TeamChip on select → scale pop + flag flip + color fill; spring easing.
- **Bracket advance:** advancing team animates into the next-round slot (`layoutId` shared-element transition).
- **Progress bar:** animated width + count-up.
- **Champion reveal:** staged reveal (flag zoom, name, trophy) + `canvas-confetti` burst. Lives in `ChampionReveal.tsx`.
- **List/grid mount:** stagger children on group cards.
- **Hover/press states:** subtle scale + shadow on interactive elements.
- **Reduced motion:** all motion gated behind `useReducedMotion()` / `prefers-reduced-motion` → cut to instant fades. Never block usability on animation.
- **Performance:** animate `transform`/`opacity` only; avoid layout thrash on the large bracket. Keep 60fps on mid-range mobile.

---

## 9. Testing

- **Engine unit tests (priority):** group ranking, third-place selection of 8, source resolution, cascade invalidation, champion derivation.
- **Component tests:** group card selection, match pick, downstream clear.
- **E2E (optional):** Playwright happy path — complete full bracket, refresh, verify persistence.

---

## 10. Build & Deploy

```bash
pnpm install
pnpm dev        # local dev
pnpm build      # static export -> ./out
pnpm test
```

```js
// next.config.js
module.exports = {
  output: 'export',
  images: { unoptimized: true }, // static export
};
```

Deploy `./out` to any static host. No env vars, no secrets.

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Official team list not final until draw | Provisional dataset flagged; slot logic decoupled from team identity. |
| Official R32 slot map differs from assumption | Centralize in `bracketMap.ts`; single edit point. |
| Cascade bugs → invalid bracket | Pure engine + heavy unit tests. |
| Large bracket on mobile | Horizontal scroll + zoom-out view. |

---

## 12. Build Phases

1. **Scaffold** — Next.js + Tailwind + TS + Zustand, static export config.
2. **Data + engine** — teams, tournament constants, bracket map, pure functions + tests.
3. **Group stage UI** — group cards, ranking, progress.
4. **Third-place selector** — pick 8 of 12.
5. **Knockout bracket UI** — rounds, match cards, advancement + cascade.
6. **Persistence** — localStorage + URL share + PNG export.
7. **Polish** — responsive, a11y, dark mode, empty/reset states.
8. **Test + deploy** — unit/E2E, static deploy.
