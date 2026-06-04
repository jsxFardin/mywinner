'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  type SharePlatform,
  PLATFORM_META,
  openShare,
  canNativeShare,
  nativeShare,
  copyLink,
} from '@/lib/socialShare';

const PLATFORMS: SharePlatform[] = ['x', 'facebook', 'whatsapp', 'telegram', 'linkedin', 'reddit'];

// Platforms that prefill text from the intent URL (caption shows up automatically).
const TEXT_OK: Record<SharePlatform, boolean> = {
  x: true,
  whatsapp: true,
  telegram: true,
  reddit: true, // title param
  facebook: false, // scrapes OG only — needs assist flow
  linkedin: false,
};

export function SocialShareBar({
  url,
  caption,
  file,
  onSaveImage,
}: {
  url: string;
  caption: string;
  file?: File | null;
  // Downloads the champion PNG so the user can attach it in FB/LinkedIn.
  onSaveImage?: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleCopy() {
    if (await copyLink(url)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  async function handlePlatform(p: SharePlatform) {
    if (TEXT_OK[p]) {
      openShare(p, { url, caption });
      return;
    }
    // FB / LinkedIn: they only render Open Graph from the URL (the hash-encoded
    // prediction isn't visible to their scraper), so prefill the user instead:
    // copy the caption + save the champion image, then open the composer.
    await navigator.clipboard.writeText(`${caption} ${url}`).catch(() => {});
    if (onSaveImage) await onSaveImage().catch(() => {});
    flash('Caption copied + image saved — paste the caption and attach the image in the post.');
    openShare(p, { url, caption });
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Share your prediction
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {PLATFORMS.map((p) => {
          const meta = PLATFORM_META[p];
          return (
            <motion.button
              key={p}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => handlePlatform(p)}
              aria-label={`Share on ${meta.label}`}
              title={`Share on ${meta.label}`}
              className="flex h-11 w-11 items-center justify-center rounded-full text-base font-bold text-white shadow-chip"
              style={{ backgroundColor: meta.color }}
            >
              {meta.icon}
            </motion.button>
          );
        })}

        {canNativeShare() && (
          <motion.button
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => nativeShare({ url, caption }, file ?? undefined)}
            aria-label="Share via device"
            title="Share…"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-700 text-base text-white shadow-chip"
          >
            ⤴
          </motion.button>
        )}
      </div>

      <button
        onClick={handleCopy}
        className="rounded-full border border-slate-700 px-4 py-1.5 text-xs font-medium text-slate-300 transition hover:border-pitch-500 hover:text-white"
      >
        {copied ? '✓ Link copied' : 'Copy link'}
      </button>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="max-w-xs rounded-xl border border-pitch-700/50 bg-slate-900 px-4 py-2.5 text-center text-xs text-pitch-200 shadow-glow"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
