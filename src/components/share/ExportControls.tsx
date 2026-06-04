'use client';

import { useState, type RefObject } from 'react';
import { nodeToPng, downloadDataUrl } from '@/lib/exportImage';

export function ExportControls({
  targetRef,
  filename = 'wc26-bracket.png',
  label = 'Download PNG',
}: {
  targetRef: RefObject<HTMLElement>;
  filename?: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);

  async function handleDownload() {
    if (!targetRef.current || busy) return;
    setBusy(true);
    try {
      const { dataUrl } = await nodeToPng(targetRef.current);
      downloadDataUrl(dataUrl, filename);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={handleDownload}
      disabled={busy}
      className="rounded-full border border-slate-700 px-4 py-1.5 text-xs font-medium text-slate-300 transition hover:border-pitch-500 hover:text-white disabled:opacity-60"
    >
      {busy ? 'Rendering…' : `⬇ ${label}`}
    </button>
  );
}
