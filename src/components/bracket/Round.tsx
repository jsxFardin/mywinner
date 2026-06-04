'use client';

import type { RoundId } from '@/engine/types';
import { ROUND_LABEL } from '@/engine/types';
import { ROUND_MATCHES } from '@/data/bracketMap';
import { MatchCard } from './MatchCard';

export function Round({ round }: { round: Exclude<RoundId, 'THIRD'> }) {
  const matches = ROUND_MATCHES[round];
  return (
    <div className="flex flex-col">
      <h3 className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
        {ROUND_LABEL[round]}
      </h3>
      <div className="flex flex-1 flex-col justify-around gap-3">
        {matches.map((m) => (
          <MatchCard key={m.id} matchId={m.id} compact />
        ))}
      </div>
    </div>
  );
}
