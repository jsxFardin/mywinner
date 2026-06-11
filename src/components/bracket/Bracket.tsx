'use client';

import { forwardRef } from 'react';
import { Round } from './Round';
import { MatchCard } from './MatchCard';
import { ROUND_LABEL } from '@/engine/types';

// Horizontally-scrolling bracket. Forwarded ref targets the inner board so the
// PNG export captures exactly the bracket.
export const Bracket = forwardRef<HTMLDivElement>(function Bracket(_props, ref) {
  return (
    <div className="overflow-x-auto pb-4">
      <div ref={ref} className="min-w-max bg-ink-900 p-2 sm:p-4">
        <div className="flex items-stretch gap-2 sm:gap-5">
          <Round round="R32" />
          <Round round="R16" />
          <Round round="QF" />
          <Round round="SF" />
          <div className="flex flex-col justify-center gap-6">
            <div className="flex flex-col">
              <h3 className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-yellow-400">
                {ROUND_LABEL.FINAL}
              </h3>
              <MatchCard matchId="FINAL" compact />
            </div>
            <div className="flex flex-col">
              <h3 className="mb-3 text-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {ROUND_LABEL.THIRD}
              </h3>
              <MatchCard matchId="THIRD-1" compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
