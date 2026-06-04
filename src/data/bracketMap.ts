import type { MatchSlot, GroupId } from '@/engine/types';

// Knockout slot mapping for the WC26 32-team bracket.
// 32 = 12 group winners + 12 runners-up + 8 best third-placed teams.
//
// Mirrors the OFFICIAL FIFA World Cup 2026 bracket (matches 73–104). Internal
// slot IDs R32-1..16 correspond to official match numbers 73..88 in order;
// R16-1..8 -> 89..96; QF-1..4 -> 97..100; SF-1/2 -> 101/102.
//
// CAVEAT: the 8 third-placed slots (T(1)..T(8)) use this app's rank model —
// the user ranks the 12 thirds and the top 8 fill the slots in match order.
// FIFA's real allocation maps each qualifying group-combination to a specific
// slot (the "3rd Group X/Y/Z" annotations below). That 16-row combination
// table is NOT modelled yet; implementing it is an engine change in
// standings.ts (qualifiedThirdPlace), not here. The W/RU pairings and the
// R16/QF/SF tree below are exact to the official bracket.

const W = (group: GroupId): MatchSlot['homeSource'] => ({ kind: 'groupWinner', group });
const R = (group: GroupId): MatchSlot['homeSource'] => ({ kind: 'groupRunnerUp', group });
const T = (index: number): MatchSlot['homeSource'] => ({ kind: 'thirdPlace', index });
const MW = (matchId: string): MatchSlot['homeSource'] => ({ kind: 'matchWinner', matchId });
const ML = (matchId: string): MatchSlot['homeSource'] => ({ kind: 'matchLoser', matchId });

// Round of 32 — 16 matches (official 73–88).
// 8x (group winner vs third), 4x (group winner vs runner-up), 4x (runner-up vs runner-up).
const R32: MatchSlot[] = [
  // R32-1 = M73: RU A vs RU B
  { id: 'R32-1', round: 'R32', homeSource: R('A'), awaySource: R('B') },
  // R32-2 = M74: W E vs 3rd (A/B/C/D/F)
  { id: 'R32-2', round: 'R32', homeSource: W('E'), awaySource: T(1) },
  // R32-3 = M75: W F vs RU C
  { id: 'R32-3', round: 'R32', homeSource: W('F'), awaySource: R('C') },
  // R32-4 = M76: W C vs RU F
  { id: 'R32-4', round: 'R32', homeSource: W('C'), awaySource: R('F') },
  // R32-5 = M77: W I vs 3rd (C/D/F/G/H)
  { id: 'R32-5', round: 'R32', homeSource: W('I'), awaySource: T(2) },
  // R32-6 = M78: RU E vs RU I
  { id: 'R32-6', round: 'R32', homeSource: R('E'), awaySource: R('I') },
  // R32-7 = M79: W A vs 3rd (C/E/F/H/I)
  { id: 'R32-7', round: 'R32', homeSource: W('A'), awaySource: T(3) },
  // R32-8 = M80: W L vs 3rd (E/H/I/J/K)
  { id: 'R32-8', round: 'R32', homeSource: W('L'), awaySource: T(4) },
  // R32-9 = M81: W D vs 3rd (B/E/F/I/J)
  { id: 'R32-9', round: 'R32', homeSource: W('D'), awaySource: T(5) },
  // R32-10 = M82: W G vs 3rd (A/E/H/I/J)
  { id: 'R32-10', round: 'R32', homeSource: W('G'), awaySource: T(6) },
  // R32-11 = M83: RU K vs RU L
  { id: 'R32-11', round: 'R32', homeSource: R('K'), awaySource: R('L') },
  // R32-12 = M84: W H vs RU J
  { id: 'R32-12', round: 'R32', homeSource: W('H'), awaySource: R('J') },
  // R32-13 = M85: W B vs 3rd (E/F/G/I/J)
  { id: 'R32-13', round: 'R32', homeSource: W('B'), awaySource: T(7) },
  // R32-14 = M86: W J vs RU H
  { id: 'R32-14', round: 'R32', homeSource: W('J'), awaySource: R('H') },
  // R32-15 = M87: W K vs 3rd (D/E/I/J/L)
  { id: 'R32-15', round: 'R32', homeSource: W('K'), awaySource: T(8) },
  // R32-16 = M88: RU D vs RU G
  { id: 'R32-16', round: 'R32', homeSource: R('D'), awaySource: R('G') },
];

// Round of 16 — official 89–96. Pairings are interleaved, not consecutive.
const R16: MatchSlot[] = [
  // R16-1 = M89: W74 vs W77
  { id: 'R16-1', round: 'R16', homeSource: MW('R32-2'), awaySource: MW('R32-5') },
  // R16-2 = M90: W73 vs W75
  { id: 'R16-2', round: 'R16', homeSource: MW('R32-1'), awaySource: MW('R32-3') },
  // R16-3 = M91: W76 vs W78
  { id: 'R16-3', round: 'R16', homeSource: MW('R32-4'), awaySource: MW('R32-6') },
  // R16-4 = M92: W79 vs W80
  { id: 'R16-4', round: 'R16', homeSource: MW('R32-7'), awaySource: MW('R32-8') },
  // R16-5 = M93: W83 vs W84
  { id: 'R16-5', round: 'R16', homeSource: MW('R32-11'), awaySource: MW('R32-12') },
  // R16-6 = M94: W81 vs W82
  { id: 'R16-6', round: 'R16', homeSource: MW('R32-9'), awaySource: MW('R32-10') },
  // R16-7 = M95: W86 vs W88
  { id: 'R16-7', round: 'R16', homeSource: MW('R32-14'), awaySource: MW('R32-16') },
  // R16-8 = M96: W85 vs W87
  { id: 'R16-8', round: 'R16', homeSource: MW('R32-13'), awaySource: MW('R32-15') },
];

// Quarter-finals — official 97–100.
const QF: MatchSlot[] = [
  // QF-1 = M97: W89 vs W90
  { id: 'QF-1', round: 'QF', homeSource: MW('R16-1'), awaySource: MW('R16-2') },
  // QF-2 = M98: W93 vs W94
  { id: 'QF-2', round: 'QF', homeSource: MW('R16-5'), awaySource: MW('R16-6') },
  // QF-3 = M99: W91 vs W92
  { id: 'QF-3', round: 'QF', homeSource: MW('R16-3'), awaySource: MW('R16-4') },
  // QF-4 = M100: W95 vs W96
  { id: 'QF-4', round: 'QF', homeSource: MW('R16-7'), awaySource: MW('R16-8') },
];

// Semi-finals — official 101/102.
const SF: MatchSlot[] = [
  // SF-1 = M101: W97 vs W98
  { id: 'SF-1', round: 'SF', homeSource: MW('QF-1'), awaySource: MW('QF-2') },
  // SF-2 = M102: W99 vs W100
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
