'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { usePredictionStore } from '@/store/predictionStore';
import { thirdPlacedTeams, qualifiedThirdPlace } from '@/engine/standings';
import { TOURNAMENT } from '@/engine/tournament';
import { TEAM_BY_ID } from '@/data/teams';
import { ProgressBar } from '@/components/layout/ProgressBar';
import { staggerContainer, cardItem } from '@/components/motion/transitions';

export function ThirdPlaceSelector({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const prediction = usePredictionStore((s) => s.prediction);
  const setRanking = usePredictionStore((s) => s.setThirdPlaceRanking);

  const candidates = useMemo(() => thirdPlacedTeams(prediction), [prediction]);
  const need = TOURNAMENT.thirdPlaceAdvance;

  const [selected, setSelected] = useState<string[]>(() =>
    qualifiedThirdPlace(prediction),
  );

  function toggle(id: string) {
    let next: string[];
    if (selected.includes(id)) {
      next = selected.filter((x) => x !== id);
    } else if (selected.length < need) {
      next = [...selected, id];
    } else {
      return; // already at 8
    }
    setSelected(next);
    const unselected = candidates.filter((c) => !next.includes(c));
    setRanking([...next, ...unselected]);
  }

  const complete = selected.length === need;

  return (
    <div>
      <header className="mb-5">
        <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
          Best Third-Placed Teams
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {need} of the 12 third-placed teams advance to the Round of 32. Choose {need}.
        </p>
        <div className="mt-3">
          <ProgressBar value={selected.length / need} label={`${selected.length} / ${need} selected`} />
        </div>
      </header>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
      >
        {candidates.map((id) => {
          const t = TEAM_BY_ID[id];
          if (!t) return null;
          const isSel = selected.includes(id);
          const rank = selected.indexOf(id) + 1;
          return (
            <motion.button
              key={id}
              variants={cardItem}
              whileTap={{ scale: 0.96 }}
              onClick={() => toggle(id)}
              className={[
                'relative flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm transition',
                isSel
                  ? 'border-pitch-500 bg-pitch-600/20 text-white shadow-glow'
                  : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600',
              ].join(' ')}
            >
              <span className="text-xl leading-none">{t.flag}</span>
              <span className="flex-1 font-medium">{t.name}</span>
              <span className="text-[10px] text-slate-500">Grp {t.group}</span>
              {isSel && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-pitch-500 text-[11px] font-bold text-ink-900"
                >
                  {rank}
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      <div className="sticky bottom-4 mt-6 flex justify-between">
        <button
          onClick={onBack}
          className="rounded-full px-5 py-3 text-sm font-semibold text-slate-300 hover:text-white"
        >
          ← Back
        </button>
        <button
          disabled={!complete}
          onClick={onNext}
          className={[
            'rounded-full px-6 py-3 text-sm font-bold shadow-lg transition',
            complete
              ? 'bg-pitch-500 text-ink-900 hover:bg-pitch-400'
              : 'cursor-not-allowed bg-slate-800 text-slate-500',
          ].join(' ')}
        >
          {complete ? 'Build Bracket →' : `Pick ${need - selected.length} more`}
        </button>
      </div>
    </div>
  );
}
