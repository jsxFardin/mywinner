'use client';

import { motion } from 'framer-motion';
import { TEAM_BY_ID } from '@/data/teams';

export function TeamChip({
  teamId,
  state,
  onClick,
  compact,
}: {
  teamId: string | null;
  state: 'idle' | 'winner' | 'eliminated';
  onClick?: () => void;
  compact?: boolean;
}) {
  const team = teamId ? TEAM_BY_ID[teamId] : null;
  const disabled = !team || !onClick;

  return (
    <motion.button
      layout
      whileTap={disabled ? undefined : { scale: 0.95 }}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      disabled={disabled}
      onClick={onClick}
      className={[
        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition',
        compact ? 'text-xs' : 'text-sm',
        state === 'winner'
          ? 'bg-pitch-600/30 font-semibold text-white ring-1 ring-pitch-500/60'
          : state === 'eliminated'
            ? 'text-slate-600 line-through'
            : team
              ? 'bg-slate-800/50 text-slate-200 hover:bg-slate-700/60'
              : 'bg-slate-900/40 text-slate-700',
      ].join(' ')}
    >
      <span className={compact ? 'text-sm' : 'text-base'}>{team ? team.flag : '—'}</span>
      <span className="flex-1 truncate">{team ? team.name : 'TBD'}</span>
      {state === 'winner' && <span className="text-pitch-400">✓</span>}
    </motion.button>
  );
}
