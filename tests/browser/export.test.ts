import { describe, expect, it } from 'vitest';
import { exportPng } from '../../src/model/export';
import { applyOption, defaultModel } from '../../src/model/model';

async function pixels(blob: Blob) {
  const bmp = await createImageBitmap(blob);
  const c = document.createElement('canvas');
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0);
  return { w: bmp.width, h: bmp.height, at: (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data };
}

describe('PNG export', () => {
  it('is a 512 x 512 PNG with a see-through background', async () => {
    const blob = await exportPng(defaultModel());
    expect(blob.type).toBe('image/png');
    const p = await pixels(blob);
    expect([p.w, p.h]).toEqual([512, 512]);
    expect(p.at(2, 2)[3]).toBe(0); // corners are clear
    expect(p.at(509, 509)[3]).toBe(0);
    expect(p.at(256, 300)[3]).toBe(255); // the face is solid
  });

  it('includes 3D pictures and hand drawing', async () => {
    let m = applyOption(defaultModel(), 'hand', 'thumbs_up');
    m.strokes.push({ color: '#0000ff', size: 20, erase: false, points: [30, 30, 90, 30] });
    const p = await pixels(await exportPng(m));
    expect(p.at(392, 412)[3]).toBeGreaterThan(200); // thumbs up sits here
    const s = p.at(60, 30);
    expect(s[3]).toBe(255);
    expect(s[2]).toBeGreaterThan(200); // blue line
    expect(s[0]).toBeLessThan(40);
  });
});
