'use client';

import { useState, type RefObject } from 'react';
import { nodeToPng, downloadDataUrl } from '@/lib/exportImage';

export function ExportControls({
  targetRef,
  filename = 'wc26-bracket.png',
  label = 'Download PNG',
}: {
  // Single ref, or several — the first visible one is exported (desktop
  // spatial bracket vs. mobile round list, only one is on screen at a time).
  targetRef: RefObject<HTMLElement> | RefObject<HTMLElement>[];
  filename?: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);

  function visibleTarget(): HTMLElement | null {
    const refs = Array.isArray(targetRef) ? targetRef : [targetRef];
    for (const r of refs) {
      // offsetParent is null when an ancestor is display:none (hidden view).
      if (r.current && r.current.offsetParent !== null) return r.current;
    }
    return refs[0]?.current ?? null;
  }

  async function handleDownload() {
    const node = visibleTarget();
    if (!node || busy) return;
    setBusy(true);
    try {
      const { dataUrl } = await nodeToPng(node);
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
