import { describe, it, expect } from 'vitest';
import { GROUP_IDS, type Prediction, SCHEMA_VERSION } from './types';
import { teamsInGroup } from '@/data/teams';
import { BRACKET, MATCH_BY_ID } from '@/data/bracketMap';
import { qualifiedThirdPlace, thirdPlacedTeams, isGroupStageComplete } from './standings';
import { resolveMatch, pickWinner, validateKnockout, champion } from './bracket';

// Build a fully-decided prediction with deterministic group orders.
function basePrediction(): Prediction {
  const groups = {} as Prediction['groups'];
  for (const g of GROUP_IDS) {
    groups[g] = teamsInGroup(g).map((t) => t.id); // [1st,2nd,3rd,4th]
  }
  const ranking = thirdPlacedTeamsFrom(groups);
  return {
    groups,
    decidedGroups: [...GROUP_IDS],
    thirdPlaceRanking: ranking,
    knockout: {},
    version: SCHEMA_VERSION,
  };
}

function thirdPlacedTeamsFrom(groups: Prediction['groups']): string[] {
  return GROUP_IDS.map((g) => groups[g][2]);
}

describe('format constants', () => {
  it('has 48 teams across 12 groups of 4', () => {
    expect(GROUP_IDS.length).toBe(12);
    for (const g of GROUP_IDS) expect(teamsInGroup(g).length).toBe(4);
  });

  it('bracket has 31 single-elimination matches + 1 third-place playoff', () => {
    // R32(16)+R16(8)+QF(4)+SF(2)+THIRD(1)+FINAL(1) = 32
    expect(BRACKET.length).toBe(32);
  });
});

describe('third place selection', () => {
  it('returns exactly 8 of the 12 third-placed teams', () => {
    const p = basePrediction();
    expect(thirdPlacedTeams(p).length).toBe(12);
    expect(qualifiedThirdPlace(p).length).toBe(8);
  });
});

describe('bracket resolution + cascade', () => {
  it('R32 participants are fully resolved from a decided prediction', () => {
    const p = basePrediction();
    for (const slot of BRACKET.filter((m) => m.round === 'R32')) {
      const r = resolveMatch(slot.id, p);
      expect(r.homeId).toBeTruthy();
      expect(r.awayId).toBeTruthy();
      expect(r.ready).toBe(true);
    }
  });

  it('downstream picks clear when an upstream pick changes', () => {
    let p = basePrediction();
    // Derive R16-1's two feeder R32 matches from the bracket (topology-agnostic).
    const r16Slot = MATCH_BY_ID['R16-1'];
    const homeFeeder = (r16Slot.homeSource as { matchId: string }).matchId;
    const awayFeeder = (r16Slot.awaySource as { matchId: string }).matchId;

    const feedA = resolveMatch(homeFeeder, p);
    p = pickWinner(homeFeeder, feedA.homeId!, p);
    const feedB = resolveMatch(awayFeeder, p);
    p = pickWinner(awayFeeder, feedB.homeId!, p);
    // R16-1 now has both participants -> pick one
    const r16 = resolveMatch('R16-1', p);
    expect(r16.ready).toBe(true);
    p = pickWinner('R16-1', r16.homeId!, p);
    expect(p.knockout['R16-1']).toBeTruthy();

    // Change the home feeder winner -> R16-1 participant changes -> its pick must clear
    p = pickWinner(homeFeeder, feedA.awayId!, p);
    expect(p.knockout['R16-1']).toBeUndefined();
  });

  it('can resolve a full bracket to a champion', () => {
    let p = basePrediction();
    // greedily pick home team each ready match until final decided
    for (let i = 0; i < 200; i++) {
      const next = BRACKET.find((s) => {
        const r = resolveMatch(s.id, p);
        return r.ready && !r.winnerId;
      });
      if (!next) break;
      const r = resolveMatch(next.id, p);
      p = pickWinner(next.id, r.homeId!, p);
    }
    expect(champion(p)).toBeTruthy();
  });

  it('validateKnockout drops orphaned winners', () => {
    let p = basePrediction();
    p = { ...p, knockout: { 'FINAL': 'not-a-real-team' } };
    p = validateKnockout(p);
    expect(p.knockout['FINAL']).toBeUndefined();
  });
});

describe('group stage completion', () => {
  it('is complete when all 12 groups decided', () => {
    expect(isGroupStageComplete(basePrediction())).toBe(true);
  });
});
