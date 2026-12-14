/** Her own photos (kept on the phone in IndexedDB), loaded into memory so emojis can draw them instantly. */
const cache = new Map<string, string>();

export const photoUrl = (id: string | undefined) => (id ? cache.get(id) : undefined);
export const rememberPhoto = (id: string, dataUrl: string) => void cache.set(id, dataUrl);
export const forgetPhoto = (id: string) => void cache.delete(id);
export const photoIds = () => [...cache.keys()];
