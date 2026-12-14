# Gigglemoji

A kid-friendly emoji maker (with night mode and sound) that installs to the home screen and works offline.
Make faces from layered parts, decorate them, draw on them, save them, send them as stickers,
remix premade packs, and play a 20-level match-3 puzzle that unlocks bonus parts.

**Live:** https://orsag87.github.io/gigglemoji/

## What's inside

- React + TypeScript + Vite, PWA via `vite-plugin-pwa` (everything precached; no network after first load).
- Emojis are a JSON layer model (`src/model/types.ts`): base (or one of her own photos), colour, eyes, brows,
  mouth, optional legs and shoes (the body shrinks to stand on them), up to six placed accessories (hair, glasses,
  hat, effect, hand, extra: move / size / turn / flip / layer order) and a vector drawing layer.
- 740+ parts in named sections with "Show more", plus Recent and Favourites rows (press and hold a tile).
- Her photos are cropped on the phone to a 400 px JPEG and kept in IndexedDB (`gigglemoji-photos`), never uploaded.
  Rendered to SVG on screen and to a 512 × 512 transparent PNG for sharing.
- Saved on the device in IndexedDB (`src/storage/db.ts`). No accounts, ads, purchases or tracking.
- Match-3 engine is pure functions (`src/game/engine.ts`); levels and rewards in `src/game/`.

## Art

- Face shapes, ears, animal prints, Halloween and Christmas faces, eyes, brows, mouths, hair, legs and shoes, glasses,
  drawn hats, extras and Noodle the cat: original SVG made for this app (`src/art/`).
- 3D faces (animals, food, sports, space), hats, hands, hearts, effects, stickers and puzzle tiles in `public/fluent/w/`: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji), © Microsoft Corporation, MIT License (`public/fluent/LICENSE.txt`), converted from the 3D PNGs to 160 px WebP by `scripts/fetch_fluent.py`.
- Animations in `public/fluent/anim/`: [Microsoft Fluent Emoji Animated](https://github.com/microsoft/fluentui-emoji-animated), © Microsoft Corporation, MIT License, shrunk to 128 px animated WebP.
- Sounds in `public/sfx/`: [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney, CC0 (`public/sfx/LICENSE-kenney.txt`), converted to MP3.
- Confetti: [canvas-confetti](https://github.com/catdad/canvas-confetti), ISC License.
- Font: Fredoka (SIL Open Font License), bundled via `@fontsource/fredoka`.

## Develop

```bash
npm install
npx playwright install chromium webkit
npm run dev            # local dev server
npm test               # unit tests (Node) + PNG export tests (Chromium and WebKit)
npm run e2e            # end-to-end on iPhone, iPad and Android-sized screens (builds first: npm run build)
./scripts/test-all.sh  # build, then the whole suite three times in a row
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.
