// Build social-media share targets and trigger native share / clipboard.

export type SharePlatform =
  | 'x' | 'facebook' | 'whatsapp' | 'telegram' | 'linkedin' | 'reddit';

export interface ShareData {
  url: string;
  caption: string; // e.g. "My FIFA World Cup 26 winner: 🇧🇷 Brazil!"
  title?: string;
}

const enc = encodeURIComponent;

export function intentUrl(platform: SharePlatform, { url, caption }: ShareData): string {
  switch (platform) {
    case 'x':
      return `https://twitter.com/intent/tweet?text=${enc(caption)}&url=${enc(url)}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}&quote=${enc(caption)}`;
    case 'whatsapp':
      return `https://wa.me/?text=${enc(`${caption} ${url}`)}`;
    case 'telegram':
      return `https://t.me/share/url?url=${enc(url)}&text=${enc(caption)}`;
    case 'linkedin':
      return `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`;
    case 'reddit':
      return `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(caption)}`;
  }
}

export function openShare(platform: SharePlatform, data: ShareData): void {
  if (typeof window === 'undefined') return;
  window.open(intentUrl(platform, data), '_blank', 'noopener,noreferrer,width=640,height=640');
}

export function canNativeShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

export async function nativeShare(data: ShareData, file?: File): Promise<boolean> {
  if (!canNativeShare()) return false;
  const nav = navigator as Navigator & { canShare?: (d: ShareData & { files?: File[] }) => boolean };
  const shareArg: { title: string; text: string; url: string; files?: File[] } = {
    title: data.title ?? 'MyCupWinner',
    text: data.caption,
    url: data.url,
  };
  if (file && nav.canShare?.({ url: data.url, caption: data.caption, files: [file] })) {
    shareArg.files = [file];
  }
  try {
    await nav.share(shareArg);
    return true;
  } catch {
    return false;
  }
}

export async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

export const PLATFORM_META: Record<SharePlatform, { label: string; icon: string; color: string }> = {
  x: { label: 'X', icon: '𝕏', color: '#000000' },
  facebook: { label: 'Facebook', icon: 'f', color: '#1877F2' },
  whatsapp: { label: 'WhatsApp', icon: '✆', color: '#25D366' },
  telegram: { label: 'Telegram', icon: '✈', color: '#229ED9' },
  linkedin: { label: 'LinkedIn', icon: 'in', color: '#0A66C2' },
  reddit: { label: 'Reddit', icon: '🤖', color: '#FF4500' },
};
