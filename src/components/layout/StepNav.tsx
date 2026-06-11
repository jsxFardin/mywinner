'use client';

import { motion } from 'framer-motion';

export type StepKey = 'groups' | 'thirds' | 'bracket' | 'champion';

export const STEPS: { key: StepKey; label: string; short: string }[] = [
  { key: 'groups', label: 'Group Stage', short: 'Groups' },
  { key: 'thirds', label: 'Best 3rd-Placed', short: '3rd' },
  { key: 'bracket', label: 'Knockout', short: 'Bracket' },
  { key: 'champion', label: 'Champion', short: 'Winner' },
];

export function StepNav({
  current,
  reachable,
  onGo,
}: {
  current: StepKey;
  reachable: Record<StepKey, boolean>;
  onGo: (s: StepKey) => void;
}) {
  return (
    <nav className="flex items-center justify-center gap-1 sm:gap-2">
      {STEPS.map((s, i) => {
        const active = s.key === current;
        const ok = reachable[s.key];
        return (
          <div key={s.key} className="flex items-center">
            <button
              disabled={!ok}
              onClick={() => ok && onGo(s.key)}
              className={[
                'relative flex items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-semibold transition sm:gap-2 sm:px-3',
                active
                  ? 'text-white'
                  : ok
                    ? 'text-slate-300 hover:text-white'
                    : 'cursor-not-allowed text-slate-600',
              ].join(' ')}
            >
              {active && (
                <motion.span
                  layoutId="step-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-pitch-600/90 shadow-glow"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span
                className={[
                  'flex h-5 w-5 items-center justify-center rounded-full text-[10px]',
                  active ? 'bg-white text-pitch-700' : 'bg-slate-700 text-slate-300',
                ].join(' ')}
              >
                {i + 1}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
              <span className="sm:hidden">{s.short}</span>
            </button>
            {i < STEPS.length - 1 && <span className="mx-0.5 h-px w-3 bg-slate-700 sm:w-5" />}
          </div>
        );
      })}
    </nav>
  );
}
