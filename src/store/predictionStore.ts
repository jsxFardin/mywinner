'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  type GroupId,
  type Prediction,
  GROUP_IDS,
  SCHEMA_VERSION,
} from '@/engine/types';
import { teamsInGroup } from '@/data/teams';
import { validateKnockout, pickWinner as enginePickWinner } from '@/engine/bracket';
import { thirdPlacedTeams } from '@/engine/standings';
import { decodePrediction } from '@/lib/share';

function emptyPrediction(): Prediction {
  const groups = {} as Prediction['groups'];
  for (const g of GROUP_IDS) {
    // seed with data order; not "decided" until the user confirms
    groups[g] = teamsInGroup(g).map((t) => t.id);
  }
  return {
    groups,
    decidedGroups: [],
    thirdPlaceRanking: [],
    knockout: {},
    version: SCHEMA_VERSION,
  };
}

// Keep thirdPlaceRanking consistent with current group thirds: keep existing
// order for ids still valid, append any newly-third teams at the end.
function syncThirdRanking(p: Prediction): Prediction {
  const thirds = thirdPlacedTeams(p);
  const valid = new Set(thirds);
  const kept = p.thirdPlaceRanking.filter((id) => valid.has(id));
  const keptSet = new Set(kept);
  const appended = thirds.filter((id) => !keptSet.has(id));
  return { ...p, thirdPlaceRanking: [...kept, ...appended] };
}

interface Store {
  prediction: Prediction;
  setGroupOrder: (group: GroupId, orderedIds: string[]) => void;
  setThirdPlaceRanking: (orderedIds: string[]) => void;
  pickWinner: (matchId: string, teamId: string) => void;
  loadFromEncoded: (encoded: string) => boolean;
  reset: () => void;
}

export const usePredictionStore = create<Store>()(
  persist(
    (set, get) => ({
      prediction: emptyPrediction(),

      setGroupOrder: (group, orderedIds) =>
        set(() => {
          const cur = get().prediction;
          const decided = cur.decidedGroups.includes(group)
            ? cur.decidedGroups
            : [...cur.decidedGroups, group];
          let next: Prediction = {
            ...cur,
            groups: { ...cur.groups, [group]: orderedIds },
            decidedGroups: decided,
          };
          next = syncThirdRanking(next);
          next = validateKnockout(next); // changed group -> clear stale downstream
          return { prediction: next };
        }),

      setThirdPlaceRanking: (orderedIds) =>
        set(() => {
          const cur = get().prediction;
          let next: Prediction = { ...cur, thirdPlaceRanking: orderedIds };
          next = validateKnockout(next);
          return { prediction: next };
        }),

      pickWinner: (matchId, teamId) =>
        set(() => ({ prediction: enginePickWinner(matchId, teamId, get().prediction) })),

      loadFromEncoded: (encoded) => {
        const decoded = decodePrediction(encoded);
        if (!decoded) return false;
        const next = validateKnockout(syncThirdRanking(decoded));
        set({ prediction: next });
        return true;
      },

      reset: () => set({ prediction: emptyPrediction() }),
    }),
    {
      name: 'wc26-prediction-v1',
      version: SCHEMA_VERSION,
    },
  ),
);
