import { layers, newPrefix, toSvg } from './render';
import type { EmojiModel } from './types';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`could not load ${src.slice(0, 60)}`));
    img.src = src;
  });
}

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/**
 * Paint the emoji onto a transparent canvas, layer by layer.
 * Pictures are drawn straight onto the canvas (not inside an SVG), which is reliable on iPhone Safari.
 */
export async function renderToCanvas(m: EmojiModel, size = 512): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  ctx.clearRect(0, 0, size, size);
  ctx.scale(size / 512, size / 512);
  const p = newPrefix();
  const ls = layers(m, p);
  const imgs = await Promise.all(
    ls.map((l) => (l.kind === 'svg' ? loadImage(svgUrl(toSvg(m, { prefix: p, size: 512, onlyLayers: [l] }))) : loadImage(l.src))),
  );
  ls.forEach((l, i) => {
    const img = imgs[i];
    if (l.kind === 'svg') {
      ctx.drawImage(img, 0, 0, 512, 512);
      return;
    }
    if (l.kind === 'photo') {
      // her photo, cut to the face circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(l.cx, l.cy, l.r, 0, Math.PI * 2);
      ctx.clip();
      const k = Math.max((l.r * 2) / img.width, (l.r * 2) / img.height);
      const w = img.width * k;
      const h = img.height * k;
      ctx.drawImage(img, l.cx - w / 2, l.cy - h / 2, w, h);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(l.t.x, l.t.y);
    ctx.rotate((l.t.rotate * Math.PI) / 180);
    ctx.scale(l.t.flip ? -l.t.scale : l.t.scale, l.t.scale);
    ctx.drawImage(img, -l.w / 2, -l.h / 2, l.w, l.h);
    ctx.restore();
  });
  return canvas;
}

/** 512 x 512 PNG with a see-through background. */
export async function exportPng(m: EmojiModel, size = 512): Promise<Blob> {
  const canvas = await renderToCanvas(m, size);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no png'))), 'image/png'));
}

export const fileName = (name: string) => `${(name.trim() || 'emoji').replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-').toLowerCase() || 'emoji'}.png`;

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Share sheet where the phone supports sharing files, otherwise a download. */
export async function shareOrDownload(m: EmojiModel, name: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = await exportPng(m);
  const file = new File([blob], fileName(name), { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, file.name);
  return 'downloaded';
}
