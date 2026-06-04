import type { Prediction, SlotSource, MatchSlot } from './types';
import { BRACKET, MATCH_BY_ID, ROUND_MATCHES } from '@/data/bracketMap';
import { qualifiedThirdPlace } from './standings';

// Resolve a slot source to a concrete team id given the current prediction.
// Returns null if the upstream pick the source depends on is not yet made.
export function resolveSource(src: SlotSource, p: Prediction): string | null {
  switch (src.kind) {
    case 'groupWinner':
      return p.groups[src.group]?.[0] ?? null;
    case 'groupRunnerUp':
      return p.groups[src.group]?.[1] ?? null;
    case 'thirdPlace': {
      const q = qualifiedThirdPlace(p);
      return q[src.index - 1] ?? null;
    }
    case 'matchWinner':
      return p.knockout[src.matchId] ?? null;
    case 'matchLoser': {
      const winner = p.knockout[src.matchId];
      if (!winner) return null;
      const m = MATCH_BY_ID[src.matchId];
      const home = resolveSource(m.homeSource, p);
      const away = resolveSource(m.awaySource, p);
      if (!home || !away) return null;
      return winner === home ? away : home;
    }
  }
}

export interface ResolvedMatch {
  slot: MatchSlot;
  homeId: string | null;
  awayId: string | null;
  winnerId: string | null;
  ready: boolean; // both participants known
}

export function resolveMatch(matchId: string, p: Prediction): ResolvedMatch {
  const slot = MATCH_BY_ID[matchId];
  const homeId = resolveSource(slot.homeSource, p);
  const awayId = resolveSource(slot.awaySource, p);
  const winnerId = p.knockout[matchId] ?? null;
  return { slot, homeId, awayId, winnerId, ready: Boolean(homeId && awayId) };
}

// Drop any knockout winner that is no longer one of its match's participants.
// Iterating in bracket order makes a single pass enough: upstream matches are
// fixed before the downstream matches that read their result. Returns a new
// prediction (pure).
export function validateKnockout(p: Prediction): Prediction {
  const knockout: Record<string, string> = { ...p.knockout };
  let changed = false;

  for (const slot of BRACKET) {
    const winner = knockout[slot.id];
    if (!winner) continue;
    const next = { ...p, knockout };
    const home = resolveSource(slot.homeSource, next);
    const away = resolveSource(slot.awaySource, next);
    if (winner !== home && winner !== away) {
      delete knockout[slot.id];
      changed = true;
    }
  }

  return changed ? { ...p, knockout } : p;
}

// Pick a winner for a knockout match, then re-validate downstream.
export function pickWinner(matchId: string, teamId: string, p: Prediction): Prediction {
  const m = resolveMatch(matchId, p);
  if (teamId !== m.homeId && teamId !== m.awayId) return p; // ignore invalid
  return validateKnockout({
    ...p,
    knockout: { ...p.knockout, [matchId]: teamId },
  });
}

export function champion(p: Prediction): string | null {
  return p.knockout['FINAL'] ?? null;
}

export function thirdPlaceWinner(p: Prediction): string | null {
  return p.knockout['THIRD-1'] ?? null;
}

export function runnerUp(p: Prediction): string | null {
  const final = resolveMatch('FINAL', p);
  const champ = final.winnerId;
  if (!champ || !final.ready) return null;
  return champ === final.homeId ? final.awayId : final.homeId;
}

export function isBracketComplete(p: Prediction): boolean {
  return BRACKET.every((slot) => Boolean(p.knockout[slot.id]));
}

export function knockoutPickedCount(p: Prediction): number {
  return BRACKET.filter((slot) => Boolean(p.knockout[slot.id])).length;
}

export const TOTAL_KNOCKOUT_MATCHES = BRACKET.length;
export { ROUND_MATCHES };
