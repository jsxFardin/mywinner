import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { Prediction } from '@/engine/types';
import { SCHEMA_VERSION } from '@/engine/types';

// Compact (de)serialization of a prediction for the shareable URL hash.
// Only ids + pick maps are encoded, then lz-string compressed.

export function encodePrediction(p: Prediction): string {
  const payload = {
    v: p.version,
    g: p.groups,
    d: p.decidedGroups,
    t: p.thirdPlaceRanking,
    k: p.knockout,
  };
  return compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodePrediction(encoded: string): Prediction | null {
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== 'object' || !raw.g) return null;
    return {
      groups: raw.g,
      decidedGroups: raw.d ?? [],
      thirdPlaceRanking: raw.t ?? [],
      knockout: raw.k ?? {},
      version: raw.v ?? SCHEMA_VERSION,
    };
  } catch {
    return null;
  }
}

export const SHARE_HASH_KEY = 'p';

export function buildShareUrl(p: Prediction, base?: string): string {
  const origin =
    base ?? (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');
  return `${origin}#${SHARE_HASH_KEY}=${encodePrediction(p)}`;
}

// Read an encoded prediction from the current URL hash, if present.
export function readSharedFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  return params.get(SHARE_HASH_KEY);
}
