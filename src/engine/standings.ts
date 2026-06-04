import type { GroupId, Prediction } from './types';
import { GROUP_IDS } from './types';
import { TOURNAMENT } from './tournament';

// In v1 there are no scores: the user directly orders each group 1st->4th.
// These helpers derive qualifiers from that ordering.

export function groupWinner(p: Prediction, g: GroupId): string | null {
  return p.groups[g]?.[0] ?? null;
}

export function groupRunnerUp(p: Prediction, g: GroupId): string | null {
  return p.groups[g]?.[1] ?? null;
}

export function groupThird(p: Prediction, g: GroupId): string | null {
  return p.groups[g]?.[2] ?? null;
}

// The 12 third-placed team ids in group order (A..L).
export function thirdPlacedTeams(p: Prediction): string[] {
  return GROUP_IDS
    .map((g) => groupThird(p, g))
    .filter((id): id is string => Boolean(id));
}

// The 8 third-placed teams the user has ranked highest. Order = thirdPlaceRanking.
export function qualifiedThirdPlace(p: Prediction): string[] {
  const valid = new Set(thirdPlacedTeams(p));
  return p.thirdPlaceRanking
    .filter((id) => valid.has(id))
    .slice(0, TOURNAMENT.thirdPlaceAdvance);
}

export function isGroupDecided(p: Prediction, g: GroupId): boolean {
  return p.decidedGroups.includes(g) && (p.groups[g]?.length ?? 0) === 4;
}

export function decidedGroupCount(p: Prediction): number {
  return GROUP_IDS.filter((g) => isGroupDecided(p, g)).length;
}

export function isGroupStageComplete(p: Prediction): boolean {
  return decidedGroupCount(p) === TOURNAMENT.groups;
}

export function isThirdPlaceComplete(p: Prediction): boolean {
  return qualifiedThirdPlace(p).length === TOURNAMENT.thirdPlaceAdvance;
}
