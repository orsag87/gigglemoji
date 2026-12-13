import { describe, expect, it } from 'vitest';
import { applyOption, defaultModel, setTransform } from '../../src/model/model';
import { createEmoji, deleteEmoji, duplicateEmoji, getDraft, getEmoji, getProgress, listEmojis, saveEmoji, setDraft, setProgress } from '../../src/storage/db';
import { recordWin } from '../../src/game/unlocks';

describe('saving on the device', () => {
  it('saves and loads an emoji exactly', async () => {
    let m = applyOption(applyOption(defaultModel(), 'hat', 'crown'), 'mouth', 'laugh');
    m = setTransform(m, 'hat', { x: 301.25, rotate: 12, flip: true });
    m.strokes.push({ color: '#4fc3ff', size: 28, erase: false, points: [1, 2, 3, 4, 5, 6] });
    const saved = await createEmoji('Round Trip', m);
    const back = await getEmoji(saved.id);
    expect(back).toEqual(saved);
    expect(back!.model).toEqual(m);
    // the stored copy is independent of the object we passed in
    m.eyes = 'xx';
    expect((await getEmoji(saved.id))!.model.eyes).toBe('dots');
  });

  it('lists newest first, duplicates and deletes', async () => {
    const a = await createEmoji('A', defaultModel());
    await new Promise((r) => setTimeout(r, 5));
    const b = await createEmoji('B', applyOption(defaultModel(), 'color', 'pink'));
    const list = await listEmojis();
    expect(list[0].id).toBe(b.id);
    const c = await duplicateEmoji(a.id);
    expect(c!.name).toBe('A copy');
    expect(c!.model).toEqual(a.model);
    expect(c!.id).not.toBe(a.id);
    await deleteEmoji(a.id);
    expect(await getEmoji(a.id)).toBeUndefined();
    expect((await listEmojis()).some((e) => e.id === c!.id)).toBe(true);
  });

  it('ignores corrupted records', async () => {
    const e = await createEmoji('Bad', defaultModel());
    await saveEmoji({ ...e, model: { ...e.model, base: 'nope' } });
    expect(await getEmoji(e.id)).toBeUndefined();
  });

  it('keeps the draft and the puzzle progress', async () => {
    await setDraft({ model: applyOption(defaultModel(), 'eyes', 'stars') });
    expect((await getDraft())!.model.eyes).toBe('stars');
    await setDraft(null);
    expect(await getDraft()).toBeUndefined();
    const p = recordWin(await getProgress(), 1).progress;
    await setProgress(p);
    expect(await getProgress()).toEqual(p);
  });
});
