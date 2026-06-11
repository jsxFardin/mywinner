'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { usePredictionStore } from '@/store/predictionStore';
import { champion, runnerUp, thirdPlaceWinner } from '@/engine/bracket';
import { TEAM_BY_ID } from '@/data/teams';
import { buildShareUrl } from '@/lib/share';
import { nodeToPng, blobToFile, downloadDataUrl } from '@/lib/exportImage';
import { ChampionReveal } from './ChampionReveal';
import { SocialShareBar } from './SocialShareBar';

export function ChampionStage({ onBack }: { onBack: () => void }) {
  const prediction = usePredictionStore((s) => s.prediction);
  const cardRef = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const champId = champion(prediction);
  const ruId = runnerUp(prediction);
  const thirdId = thirdPlaceWinner(prediction);
  const champTeam = champId ? TEAM_BY_ID[champId] : null;

  useEffect(() => {
    setUrl(buildShareUrl(prediction));
  }, [prediction]);

  // Pre-render a PNG of the share card so native share can attach an image.
  useEffect(() => {
    let cancelled = false;
    const id = setTimeout(async () => {
      if (!cardRef.current) return;
      try {
        const { blob } = await nodeToPng(cardRef.current);
        if (!cancelled) setFile(await blobToFile(blob, 'wc26-champion.png'));
      } catch {
        /* ignore — share still works without image */
      }
    }, 900);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [champId]);

  const caption = champTeam
    ? `My World Cup 26 winner: ${champTeam.flag} ${champTeam.name}! Make your pick on MyCupWinner →`
    : 'My World Cup 26 bracket on MyCupWinner →';

  async function downloadCard() {
    if (!cardRef.current || busy) return;
    setBusy(true);
    try {
      const { dataUrl } = await nodeToPng(cardRef.current);
      downloadDataUrl(dataUrl, 'wc26-champion.png');
    } finally {
      setBusy(false);
    }
  }

  // Used by the share bar for FB/LinkedIn: save the image so the user can attach it.
  async function saveImage() {
    if (!cardRef.current) return;
    const { dataUrl } = await nodeToPng(cardRef.current);
    downloadDataUrl(dataUrl, 'wc26-champion.png');
  }

  if (!champId) return null;

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Exportable share card */}
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm rounded-3xl border border-pitch-700/40 bg-gradient-to-b from-ink-800 to-ink-900 p-6 shadow-glow sm:max-w-md sm:p-8"
      >
        <p className="mb-4 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500">
          MyCupWinner · World Cup 26
        </p>

        <ChampionReveal championId={champId} />

        <div className="mt-6 grid grid-cols-2 gap-3 text-center text-sm">
          <Podium label="Runner-up" teamId={ruId} accent="text-slate-300" />
          <Podium label="Third place" teamId={thirdId} accent="text-amber-600" />
        </div>
      </motion.div>

      <SocialShareBar url={url} caption={caption} file={file} onSaveImage={saveImage} />

      <div className="flex items-center gap-3">
        <button
          onClick={downloadCard}
          disabled={busy}
          className="rounded-full border border-slate-700 px-4 py-1.5 text-xs font-medium text-slate-300 transition hover:border-pitch-500 hover:text-white disabled:opacity-60"
        >
          {busy ? 'Rendering…' : '⬇ Download image'}
        </button>
        <button
          onClick={onBack}
          className="rounded-full px-4 py-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          ← Edit bracket
        </button>
      </div>
    </div>
  );
}

function Podium({
  label,
  teamId,
  accent,
}: {
  label: string;
  teamId: string | null;
  accent: string;
}) {
  const t = teamId ? TEAM_BY_ID[teamId] : null;
  return (
    <div className="rounded-xl bg-slate-900/60 p-3">
      <p className={`text-[10px] font-bold uppercase tracking-widest ${accent}`}>{label}</p>
      <p className="mt-1 flex items-center justify-center gap-1.5 font-semibold text-white">
        <span className="text-lg">{t?.flag ?? '—'}</span>
        <span>{t?.name ?? 'TBD'}</span>
      </p>
    </div>
  );
}
