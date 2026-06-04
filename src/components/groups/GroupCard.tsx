'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { GroupId, Team } from '@/engine/types';
import { cardItem } from '@/components/motion/transitions';

type Slot = 1 | 2 | null;

export function GroupCard({
  group,
  teams,
  initialOrder,
  decided,
  onChange,
}: {
  group: GroupId;
  teams: Team[];
  initialOrder: string[];
  decided: boolean;
  onChange: (group: GroupId, orderedIds: string[], decided: boolean) => void;
}) {
  const [pick1, setPick1] = useState<string | null>(decided ? initialOrder[0] : null);
  const [pick2, setPick2] = useState<string | null>(decided ? initialOrder[1] : null);

  function slotOf(id: string): Slot {
    if (id === pick1) return 1;
    if (id === pick2) return 2;
    return null;
  }

  function emit(p1: string | null, p2: string | null) {
    const rest = teams.map((t) => t.id).filter((id) => id !== p1 && id !== p2);
    const ordered = [p1, p2, ...rest].filter((x): x is string => Boolean(x));
    // pad with rest to keep length 4 even if p1/p2 missing
    const full = ordered.length === 4 ? ordered : teams.map((t) => t.id);
    onChange(group, p1 && p2 ? [p1, p2, ...rest] : full, Boolean(p1 && p2));
  }

  function handleClick(id: string) {
    let p1 = pick1;
    let p2 = pick2;
    if (id === p1) p1 = null;
    else if (id === p2) p2 = null;
    else if (!p1) p1 = id;
    else if (!p2) p2 = id;
    else p2 = id;
    setPick1(p1);
    setPick2(p2);
    emit(p1, p2);
  }

  const done = Boolean(pick1 && pick2);

  return (
    <motion.div
      variants={cardItem}
      className={[
        'rounded-2xl border bg-slate-900/60 p-4 backdrop-blur transition-colors',
        done ? 'border-pitch-600/60 shadow-glow' : 'border-slate-800',
      ].join(' ')}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-bold tracking-wide text-slate-200">
          Group {group}
        </h3>
        {done ? (
          <span className="rounded-full bg-pitch-600/20 px-2 py-0.5 text-[10px] font-semibold text-pitch-400">
            ✓ done
          </span>
        ) : (
          <span className="text-[10px] text-slate-500">pick 1st &amp; 2nd</span>
        )}
      </div>

      <ul className="space-y-1.5">
        {teams.map((t) => {
          const slot = slotOf(t.id);
          const advancing = slot !== null;
          return (
            <li key={t.id}>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => handleClick(t.id)}
                className={[
                  'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition',
                  advancing
                    ? 'bg-pitch-600/20 text-white ring-1 ring-pitch-500/50'
                    : 'bg-slate-800/40 text-slate-300 hover:bg-slate-800',
                ].join(' ')}
              >
                <span className="text-lg leading-none">{t.flag}</span>
                <span className="flex-1 font-medium">{t.name}</span>
                {slot && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className={[
                      'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold',
                      slot === 1 ? 'bg-yellow-400 text-yellow-950' : 'bg-slate-300 text-slate-900',
                    ].join(' ')}
                  >
                    {slot}
                  </motion.span>
                )}
              </motion.button>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
