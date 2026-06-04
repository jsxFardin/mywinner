import { toPng } from 'html-to-image';

// Render a DOM node to a PNG. Returns a Blob + a data URL.
export async function nodeToPng(
  node: HTMLElement,
  scale = 2,
): Promise<{ blob: Blob; dataUrl: string }> {
  const dataUrl = await toPng(node, {
    pixelRatio: scale,
    cacheBust: true,
    backgroundColor: '#020617',
  });
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return { blob, dataUrl };
}

export function downloadDataUrl(dataUrl: string, filename = 'wc26-bracket.png'): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function blobToFile(blob: Blob, filename = 'wc26-bracket.png'): Promise<File> {
  return new File([blob], filename, { type: 'image/png' });
}
