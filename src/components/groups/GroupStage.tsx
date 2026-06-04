'use client';

import { motion } from 'framer-motion';
import { GROUP_IDS } from '@/engine/types';
import { teamsInGroup } from '@/data/teams';
import { usePredictionStore } from '@/store/predictionStore';
import { decidedGroupCount } from '@/engine/standings';
import { TOURNAMENT } from '@/engine/tournament';
import { GroupCard } from './GroupCard';
import { ProgressBar } from '@/components/layout/ProgressBar';
import { staggerContainer } from '@/components/motion/transitions';

export function GroupStage({ onNext }: { onNext: () => void }) {
  const prediction = usePredictionStore((s) => s.prediction);
  const setGroupOrder = usePredictionStore((s) => s.setGroupOrder);

  const done = decidedGroupCount(prediction);
  const total = TOURNAMENT.groups;
  const complete = done === total;

  return (
    <div>
      <header className="mb-5">
        <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
          Group Stage
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Pick the top 2 of each group to advance. {done} / {total} groups done.
        </p>
        <div className="mt-3">
          <ProgressBar value={done / total} />
        </div>
      </header>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {GROUP_IDS.map((g) => (
          <GroupCard
            key={g}
            group={g}
            teams={teamsInGroup(g)}
            initialOrder={prediction.groups[g]}
            decided={prediction.decidedGroups.includes(g)}
            onChange={(group, order) => setGroupOrder(group, order)}
          />
        ))}
      </motion.div>

      <div className="sticky bottom-4 mt-6 flex justify-end">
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
          {complete ? 'Continue →' : `Decide all ${total} groups`}
        </button>
      </div>
    </div>
  );
}
