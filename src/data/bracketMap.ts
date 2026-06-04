import type { MatchSlot, GroupId } from '@/engine/types';

// Knockout slot mapping for the WC26 32-team bracket.
// 32 = 12 group winners + 12 runners-up + 8 best third-placed teams.
//
// NOTE: this is a structurally valid bracket (every team appears exactly once
// in R32, single-elimination through to the Final + third-place play-off).
// The exact official third-place->slot assignment table depends on which
// groups' thirds qualify; this file is the single edit point if FIFA's
// published bracket differs. Swapping it does not touch the engine or UI.

const W = (group: GroupId): MatchSlot['homeSource'] => ({ kind: 'groupWinner', group });
const R = (group: GroupId): MatchSlot['homeSource'] => ({ kind: 'groupRunnerUp', group });
const T = (index: number): MatchSlot['homeSource'] => ({ kind: 'thirdPlace', index });
const MW = (matchId: string): MatchSlot['homeSource'] => ({ kind: 'matchWinner', matchId });
const ML = (matchId: string): MatchSlot['homeSource'] => ({ kind: 'matchLoser', matchId });

// Round of 32 — 16 matches.
// 8x (group winner vs third), 4x (group winner vs runner-up), 4x (runner-up vs runner-up).
const R32: MatchSlot[] = [
  { id: 'R32-1', round: 'R32', homeSource: W('A'), awaySource: T(1) },
  { id: 'R32-2', round: 'R32', homeSource: W('B'), awaySource: T(2) },
  { id: 'R32-3', round: 'R32', homeSource: W('C'), awaySource: T(3) },
  { id: 'R32-4', round: 'R32', homeSource: W('D'), awaySource: T(4) },
  { id: 'R32-5', round: 'R32', homeSource: W('E'), awaySource: T(5) },
  { id: 'R32-6', round: 'R32', homeSource: W('F'), awaySource: T(6) },
  { id: 'R32-7', round: 'R32', homeSource: W('G'), awaySource: T(7) },
  { id: 'R32-8', round: 'R32', homeSource: W('H'), awaySource: T(8) },
  { id: 'R32-9', round: 'R32', homeSource: W('I'), awaySource: R('A') },
  { id: 'R32-10', round: 'R32', homeSource: W('J'), awaySource: R('B') },
  { id: 'R32-11', round: 'R32', homeSource: W('K'), awaySource: R('C') },
  { id: 'R32-12', round: 'R32', homeSource: W('L'), awaySource: R('D') },
  { id: 'R32-13', round: 'R32', homeSource: R('E'), awaySource: R('F') },
  { id: 'R32-14', round: 'R32', homeSource: R('G'), awaySource: R('H') },
  { id: 'R32-15', round: 'R32', homeSource: R('I'), awaySource: R('J') },
  { id: 'R32-16', round: 'R32', homeSource: R('K'), awaySource: R('L') },
];

// Round of 16 — winners of consecutive R32 matches.
const R16: MatchSlot[] = Array.from({ length: 8 }, (_, i) => ({
  id: `R16-${i + 1}`,
  round: 'R16' as const,
  homeSource: MW(`R32-${i * 2 + 1}`),
  awaySource: MW(`R32-${i * 2 + 2}`),
}));

// Quarter-finals — winners of consecutive R16 matches.
const QF: MatchSlot[] = Array.from({ length: 4 }, (_, i) => ({
  id: `QF-${i + 1}`,
  round: 'QF' as const,
  homeSource: MW(`R16-${i * 2 + 1}`),
  awaySource: MW(`R16-${i * 2 + 2}`),
}));

// Semi-finals.
const SF: MatchSlot[] = [
  { id: 'SF-1', round: 'SF', homeSource: MW('QF-1'), awaySource: MW('QF-2') },
  { id: 'SF-2', round: 'SF', homeSource: MW('QF-3'), awaySource: MW('QF-4') },
];

// Third-place play-off — the two beaten semi-finalists.
const THIRD: MatchSlot[] = [
  { id: 'THIRD-1', round: 'THIRD', homeSource: ML('SF-1'), awaySource: ML('SF-2') },
];

// Final.
const FINAL: MatchSlot[] = [
  { id: 'FINAL', round: 'FINAL', homeSource: MW('SF-1'), awaySource: MW('SF-2') },
];

export const BRACKET: MatchSlot[] = [...R32, ...R16, ...QF, ...SF, ...THIRD, ...FINAL];

export const MATCH_BY_ID: Record<string, MatchSlot> = Object.fromEntries(
  BRACKET.map((m) => [m.id, m]),
);

export const ROUND_MATCHES = {
  R32, R16, QF, SF, THIRD, FINAL,
} as const;
