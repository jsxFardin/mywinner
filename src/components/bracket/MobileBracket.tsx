'use client';

import { forwardRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePredictionStore } from '@/store/predictionStore';
import { resolveMatch } from '@/engine/bracket';
import { ROUND_MATCHES } from '@/data/bracketMap';
import { ROUND_LABEL, type RoundId } from '@/engine/types';
import { MatchCard } from './MatchCard';

// Mobile-only knockout view: one round at a time, no horizontal scroll.
// A round-tab switcher drives a full-width vertical list of matches. Desktop
// keeps the spatial <Bracket />. The forwarded ref targets the match list so
// PNG export captures the visible round.

const TAB_ORDER: RoundId[] = ['R32', 'R16', 'QF', 'SF', 'FINAL', 'THIRD'];
const TAB_SHORT: Record<RoundId, string> = {
  R32: 'R32',
  R16: 'R16',
  QF: 'QF',
  SF: 'SF',
  FINAL: '🏆',
  THIRD: '🥉',
};

export const MobileBracket = forwardRef<HTMLDivElement>(function MobileBracket(_props, ref) {
  const prediction = usePredictionStore((s) => s.prediction);

  const decidedCount = (round: RoundId) =>
    ROUND_MATCHES[round].filter((m) => resolveMatch(m.id, prediction).winnerId).length;

  // Default to the first round still missing a pick.
  const firstOpen =
    TAB_ORDER.find((r) => decidedCount(r) < ROUND_MATCHES[r].length) ?? 'R32';
  const [active, setActive] = useState<RoundId>(firstOpen);

  const matches = ROUND_MATCHES[active];
  const done = decidedCount(active);
  const total = matches.length;
  const roundComplete = done === total;
  const next = TAB_ORDER[TAB_ORDER.indexOf(active) + 1];

  return (
    <div>
      {/* Round switcher */}
      <div className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-2">
        {TAB_ORDER.map((r) => {
          const full = decidedCount(r) === ROUND_MATCHES[r].length;
          const sel = r === active;
          return (
            <button
              key={r}
              onClick={() => setActive(r)}
              aria-pressed={sel}
              className={[
                'flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold transition',
                sel
                  ? 'bg-pitch-600 text-white shadow-glow'
                  : full
                    ? 'bg-pitch-600/15 text-pitch-300'
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800',
              ].join(' ')}
            >
              <span>{TAB_SHORT[r]}</span>
              {full && <span className="text-pitch-300">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Active-round heading */}
      <div className="mb-3 mt-1 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-white">{ROUND_LABEL[active]}</h3>
        <span className="text-xs font-medium text-slate-400">
          {done}/{total} decided
        </span>
      </div>

      {/* Exportable match list */}
      <div ref={ref} className="rounded-2xl bg-ink-900 p-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
            className="flex flex-col gap-2.5"
          >
            {matches.map((m) => (
              <MatchCard key={m.id} matchId={m.id} fullWidth />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Advance to the next round once the current one is settled */}
      {roundComplete && next && (
        <button
          onClick={() => setActive(next)}
          className="mt-4 w-full rounded-full bg-pitch-500/20 px-4 py-2.5 text-sm font-semibold text-pitch-200 transition hover:bg-pitch-500/30"
        >
          Next: {ROUND_LABEL[next]} →
        </button>
      )}
    </div>
  );
});
