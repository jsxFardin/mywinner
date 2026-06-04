# Product Specification — FIFA World Cup 26 Predictor

**Version:** 1.0
**Date:** 2026-06-04
**Status:** Draft for build
**Type:** Frontend-only web application (no backend, no auth)

---

## 1. Overview

A single-page web app where a user predicts the entire FIFA World Cup 2026 bracket — from the group stage through to the final — by clicking to pick winners. The app enforces the official FIFA World Cup 2026 tournament structure: 48 teams, 12 groups, expanded knockout starting at a Round of 32.

The app is **stateless on the server**. All user predictions live in the browser (local state + `localStorage`). No accounts, no database, no API.

### 1.1 Goals

- Let a user fill out a complete, valid WC26 prediction in one sitting.
- Enforce the real tournament format so predictions are always structurally valid.
- Auto-advance picks: choosing a group winner pushes that team into the correct knockout slot.
- Persist progress locally so a refresh does not lose the bracket.
- Allow share/export of the final predicted bracket (image or shareable link).

### 1.2 Non-Goals

- No live scores, no real fixtures sync, no real-time data feeds.
- No login, no multiplayer leaderboards, no server persistence.
- No betting / money features.
- No prediction scoring against real results (v1).

---

## 2. Tournament Format (Official FIFA WC26 Rules)

> Source of truth for all bracket logic. The engine MUST follow this exactly.

### 2.1 Scale

- **48 teams** total.
- **12 groups**: A through L, **4 teams each**.
- Hosts: **USA, Canada, Mexico** (auto-qualified).
- Tournament window: **June 11 – July 19, 2026**.
- Final venue: **MetLife Stadium, New Jersey**.

### 2.2 Group Stage

- Each team plays the other 3 in its group → **3 matches per team**, 6 matches per group.
- Standings ranked by: points → goal difference → goals scored → (tiebreakers).
- **Advancement:**
  - Top 2 of every group advance → **24 teams**.
  - **8 best third-placed teams** (ranked across all 12 groups) advance → **8 teams**.
  - Total = **32 teams** into the knockout stage.

> For a predictor (no scores), the user directly **orders** each group 1st→4th rather than entering match results. Third-place ranking is then derived from the user's cross-group ranking of the 12 third-placed teams.

### 2.3 Knockout Stage (single elimination)

- **Round of 32** (16 matches) — NEW for 2026.
- **Round of 16** (8 matches).
- **Quarter-finals** (4 matches).
- **Semi-finals** (2 matches).
- **Third-place play-off** (1 match).
- **Final** (1 match).

Bracket pairing follows the official FIFA WC26 knockout bracket slotting (group winners / runners-up / qualified third-place teams mapped to fixed R32 slots per the published bracket).

---

## 3. User Flow

```
Landing → Group Stage (12 groups) → 3rd-place selection → Knockout bracket → Champion → Share/Export
```

### 3.1 Step 1 — Group Stage
- 12 group cards (A–L), each listing its 4 teams.
- User ranks each group: pick 1st and 2nd (advance), implicitly 3rd and 4th.
- Progress indicator: "7 / 12 groups completed".

### 3.2 Step 2 — Best Third-Placed Teams
- Show the 12 third-placed teams (one per group, from Step 1).
- User selects the **8** that advance (ordered or checkbox-limited to 8).
- These fill the third-place knockout slots.

### 3.3 Step 3 — Knockout Bracket
- Visual bracket: R32 → R16 → QF → SF → Final, plus 3rd-place play-off.
- Each match = two team chips; click a team to advance it.
- Advancing a team auto-populates the next round slot.
- Changing an earlier pick clears downstream picks that depended on it.

### 3.4 Step 4 — Champion & Share
- Champion highlight screen (animated reveal).
- Export bracket as image (PNG) and/or copy a shareable URL encoding the prediction.
- **Share to social media:** one-tap share buttons for **X/Twitter, Facebook, WhatsApp, Telegram, LinkedIn, Reddit**, plus native device share (Web Share API) and "Copy link".
  - Each share opens the platform's intent/share dialog pre-filled with a caption (e.g. "My FIFA World Cup 26 winner: 🇧🇷 Brazil! Make your own bracket →") + the shareable prediction URL.
  - Generated bracket/champion PNG used as the share image where the platform supports it; otherwise an Open Graph preview card is served from the shareable URL.
  - Download PNG also available for manual posting (Instagram/TikTok/Stories).

---

## 4. Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-1 | Render 12 groups of 4 with official team list. |
| FR-2 | User selects 1st & 2nd per group; UI marks 3rd/4th. |
| FR-3 | User selects exactly 8 of 12 third-placed teams to advance. |
| FR-4 | Knockout bracket built from group winners, runners-up, and the 8 third-place teams per official slotting. |
| FR-5 | Clicking a team in a knockout match advances it to the next round. |
| FR-6 | Editing an upstream pick invalidates and clears affected downstream picks. |
| FR-7 | Whole prediction persists to `localStorage`; restored on reload. |
| FR-8 | "Reset" clears the entire prediction with confirmation. |
| FR-9 | Progress/completion state shown throughout. |
| FR-10 | Export final bracket as PNG. |
| FR-11 | Encode prediction into a shareable URL; decode on load. |
| FR-12 | Fully responsive (mobile → desktop). |
| FR-13 | Share prediction to social media (X, Facebook, WhatsApp, Telegram, LinkedIn, Reddit) via platform intent URLs, with pre-filled caption + shareable link. |
| FR-14 | Native share via Web Share API on supported devices; "Copy link" fallback. |
| FR-15 | Shareable URL serves an Open Graph / Twitter Card preview (champion + caption + image). |
| FR-16 | Animated, polished, user-friendly UI: smooth transitions, micro-interactions, champion reveal. |

---

## 5. Non-Functional Requirements

- **Performance:** First load < 2s on broadband; static export, no server round-trips.
- **Offline-capable** after first load (static assets + localStorage).
- **Accessibility:** keyboard navigable, ARIA on interactive chips, WCAG AA contrast.
- **Browser support:** latest 2 versions of Chrome, Safari, Firefox, Edge.
- **i18n-ready** structure (v1 ships English only).
- **Design & UX:** modern, animated, user-friendly. Smooth page/step transitions, micro-interactions on pick (chip pop/flag flip), animated progress, celebratory champion reveal (confetti). Motion must respect `prefers-reduced-motion`. Must feel premium on both mobile and desktop.

---

## 6. Data Needs

- Static dataset of 48 teams: name, country code, flag/crest, group assignment, FIFA confederation.
- Group → knockout slot mapping table (official R32 bracket).

> **Note on team list:** Qualification completes before the draw. Until the official draw, seed with placeholders/qualified teams and a clearly-marked "provisional" dataset. The bracket *slot logic* is final regardless of which teams fill the slots.

---

## 7. Success Criteria

- A user can complete a full, structurally valid bracket end-to-end.
- Refresh never loses progress.
- No invalid state reachable (e.g. a team in two slots, >8 third-place teams).
- Shared link reproduces an identical bracket on another device.

---

## 8. Future (post-v1)

- Score predictions vs real results + points.
- Multiple saved brackets / compare.
- Accounts + leaderboard (requires backend).
- Live fixture sync after official draw.
