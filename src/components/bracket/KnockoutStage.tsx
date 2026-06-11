'use client';

import { useRef } from 'react';
import { usePredictionStore } from '@/store/predictionStore';
import { champion, knockoutPickedCount, TOTAL_KNOCKOUT_MATCHES } from '@/engine/bracket';
import { Bracket } from './Bracket';
import { MobileBracket } from './MobileBracket';
import { ProgressBar } from '@/components/layout/ProgressBar';
import { ExportControls } from '@/components/share/ExportControls';

export function KnockoutStage({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const prediction = usePredictionStore((s) => s.prediction);
  const boardRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);

  const picked = knockoutPickedCount(prediction);
  const complete = Boolean(champion(prediction));

  return (
    <div>
      <header className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Knockout Bracket
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              <span className="md:hidden">
                Tap a team to advance them. Switch rounds with the tabs.
              </span>
              <span className="hidden md:inline">
                Tap a team to advance them. Scroll sideways to reach the Final.
              </span>
            </p>
          </div>
          <ExportControls targetRef={[boardRef, mobileRef]} />
        </div>
        <div className="mt-3">
          <ProgressBar
            value={picked / TOTAL_KNOCKOUT_MATCHES}
            label={`${picked} / ${TOTAL_KNOCKOUT_MATCHES} matches decided`}
          />
        </div>
      </header>

      <div className="hidden md:block">
        <Bracket ref={boardRef} />
      </div>
      <div className="md:hidden">
        <MobileBracket ref={mobileRef} />
      </div>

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
              ? 'bg-yellow-400 text-yellow-950 hover:bg-yellow-300'
              : 'cursor-not-allowed bg-slate-800 text-slate-500',
          ].join(' ')}
        >
          {complete ? 'Crown Champion 🏆' : 'Pick the Final winner'}
        </button>
      </div>
    </div>
  );
}
