// Core domain types for the WC26 predictor.
// The engine is pure and UI-agnostic — these types are shared by data, store, and UI.

export type GroupId =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
  | 'G' | 'H' | 'I' | 'J' | 'K' | 'L';

export const GROUP_IDS: GroupId[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L',
];

export type Confederation =
  | 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'CAF' | 'AFC' | 'OFC';

export interface Team {
  id: string;          // stable slug, e.g. "bra"
  name: string;        // "Brazil"
  code: string;        // short code for flag asset / label
  flag: string;        // emoji flag (provisional; swap for SVG later)
  group: GroupId;
  confederation: Confederation;
}

export type RoundId = 'R32' | 'R16' | 'QF' | 'SF' | 'THIRD' | 'FINAL';

export const ROUND_ORDER: RoundId[] = ['R32', 'R16', 'QF', 'SF', 'THIRD', 'FINAL'];

export const ROUND_LABEL: Record<RoundId, string> = {
  R32: 'Round of 32',
  R16: 'Round of 16',
  QF: 'Quarter-finals',
  SF: 'Semi-finals',
  THIRD: 'Third-place Play-off',
  FINAL: 'Final',
};

// A slot resolves to a concrete team given the current prediction.
export type SlotSource =
  | { kind: 'groupWinner'; group: GroupId }
  | { kind: 'groupRunnerUp'; group: GroupId }
  | { kind: 'thirdPlace'; index: number }   // 1..8, resolved from third-place ranking
  | { kind: 'matchWinner'; matchId: string }
  | { kind: 'matchLoser'; matchId: string };

export interface MatchSlot {
  id: string;            // "R32-1"
  round: RoundId;
  homeSource: SlotSource;
  awaySource: SlotSource;
}

// The user's complete prediction. Serialized to localStorage and shareable URL.
export interface Prediction {
  // group -> ordered team ids [1st, 2nd, 3rd, 4th]
  groups: Record<GroupId, string[]>;
  // groups the user has actively decided (for progress tracking)
  decidedGroups: GroupId[];
  // ordered ranking of the 12 third-placed teams (best first); first 8 advance
  thirdPlaceRanking: string[];
  // matchId -> winning team id
  knockout: Record<string, string>;
  version: number;
}

export const SCHEMA_VERSION = 3;
