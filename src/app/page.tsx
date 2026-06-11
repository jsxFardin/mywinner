'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePredictionStore } from '@/store/predictionStore';
import { isGroupStageComplete, isThirdPlaceComplete } from '@/engine/standings';
import { champion } from '@/engine/bracket';
import { readSharedFromHash } from '@/lib/share';
import { StepNav, STEPS, type StepKey } from '@/components/layout/StepNav';
import { GroupStage } from '@/components/groups/GroupStage';
import { ThirdPlaceSelector } from '@/components/thirdplace/ThirdPlaceSelector';
import { KnockoutStage } from '@/components/bracket/KnockoutStage';
import { ChampionStage } from '@/components/share/ChampionStage';
import { stepVariants } from '@/components/motion/transitions';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<StepKey>('groups');
  const [confirmReset, setConfirmReset] = useState(false);

  const prediction = usePredictionStore((s) => s.prediction);
  const loadFromEncoded = usePredictionStore((s) => s.loadFromEncoded);
  const reset = usePredictionStore((s) => s.reset);

  // Hydrate from a shared URL hash (if present), then mark mounted.
  useEffect(() => {
    const shared = readSharedFromHash();
    if (shared) {
      const ok = loadFromEncoded(shared);
      if (ok) setStep('champion');
      history.replaceState(null, '', window.location.pathname);
    }
    setMounted(true);
  }, [loadFromEncoded]);

  const groupsDone = isGroupStageComplete(prediction);
  const thirdsDone = isThirdPlaceComplete(prediction);
  const hasChampion = Boolean(champion(prediction));

  const reachable: Record<StepKey, boolean> = {
    groups: true,
    thirds: groupsDone,
    bracket: groupsDone && thirdsDone,
    champion: hasChampion,
  };

  function handleReset() {
    reset();
    setStep('groups');
    setConfirmReset(false);
  }

  if (!mounted) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-sm text-slate-500">Loading predictor…</div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-3 pb-24 pt-6 sm:px-4">
      <div className="mb-6 flex flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏆</span>
            <span className="font-display text-sm font-extrabold tracking-tight text-white sm:text-base">
              MyCupWinner
            </span>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Reset everything?</span>
              <button onClick={handleReset} className="font-semibold text-red-400 hover:text-red-300">
                Yes
              </button>
              <button onClick={() => setConfirmReset(false)} className="text-slate-400 hover:text-white">
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-400 hover:border-red-500/60 hover:text-red-300"
            >
              Reset
            </button>
          )}
        </div>

        <StepNav
          current={step}
          reachable={reachable}
          onGo={(s) => setStep(s)}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          variants={stepVariants}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {step === 'groups' && <GroupStage onNext={() => setStep('thirds')} />}
          {step === 'thirds' && (
            <ThirdPlaceSelector onNext={() => setStep('bracket')} onBack={() => setStep('groups')} />
          )}
          {step === 'bracket' && (
            <KnockoutStage onNext={() => setStep('champion')} onBack={() => setStep('thirds')} />
          )}
          {step === 'champion' && <ChampionStage onBack={() => setStep('bracket')} />}
        </motion.section>
      </AnimatePresence>

      <footer className="mt-16 text-center text-[11px] text-slate-600">
        Provisional teams &amp; draw — bracket format follows official FIFA World Cup 26 rules.
        Built with Next.js + Tailwind. {STEPS.length}-step predictor.
      </footer>
    </main>
  );
}
