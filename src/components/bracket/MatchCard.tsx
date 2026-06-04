'use client';

import { usePredictionStore } from '@/store/predictionStore';
import { resolveMatch } from '@/engine/bracket';
import { TeamChip } from './TeamChip';

export function MatchCard({ matchId, compact }: { matchId: string; compact?: boolean }) {
  const prediction = usePredictionStore((s) => s.prediction);
  const pickWinner = usePredictionStore((s) => s.pickWinner);
  const m = resolveMatch(matchId, prediction);

  function chipState(teamId: string | null): 'idle' | 'winner' | 'eliminated' {
    if (!teamId || !m.winnerId) return 'idle';
    return teamId === m.winnerId ? 'winner' : 'eliminated';
  }

  return (
    <div
      className={[
        'flex w-44 flex-col gap-1 rounded-xl border bg-slate-900/70 p-1.5 sm:w-48',
        m.winnerId ? 'border-pitch-700/50' : 'border-slate-800',
      ].join(' ')}
    >
      <TeamChip
        teamId={m.homeId}
        state={chipState(m.homeId)}
        compact={compact}
        onClick={m.homeId ? () => pickWinner(matchId, m.homeId!) : undefined}
      />
      <TeamChip
        teamId={m.awayId}
        state={chipState(m.awayId)}
        compact={compact}
        onClick={m.awayId ? () => pickWinner(matchId, m.awayId!) : undefined}
      />
    </div>
  );
}
