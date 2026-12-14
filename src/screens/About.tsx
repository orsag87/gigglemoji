import { useApp } from '../App';
import { NoodleArt } from '../components/Cat';
import { TopBar } from '../components/Ui';

export function About() {
  const { go } = useApp();
  return (
    <main className="about screen">
      <TopBar title="About" onBack={() => go('/')} />
      <div className="about-card">
        <NoodleArt size={110} />
        <h2>Gigglemoji</h2>
        <p>Build your own emojis, beat the puzzle, unlock secret parts and send your creations to your friends.</p>
      </div>
      <div className="about-card left">
        <h3>For grown-ups</h3>
        <ul>
          <li>No ads, no purchases, no accounts, no tracking.</li>
          <li>Everything is saved on this device only, including any photos used as faces. Nothing is sent anywhere.</li>
          <li>Works offline once it has been opened.</li>
          <li>Sounds follow the iPhone’s silent switch, and the speaker button on the home screen turns them off.</li>
          <li>Emojis export as 512 × 512 PNG pictures with a see-through background, so they work as stickers in Messages or WhatsApp. Phones don’t let apps add to the built-in emoji keyboard.</li>
        </ul>
        <h3>Thank you</h3>
        <ul>
          <li>3D and animated pictures (animal, food, sports and space faces, hats, hands, hearts, stickers, puzzle tiles, party animations): <b>Microsoft Fluent Emoji</b> and <b>Fluent Emoji Animated</b>, Copyright © Microsoft Corporation, MIT License. Shrunk to small WebP pictures so the app stays light.</li>
          <li>Sound effects: <b>Interface Sounds</b> by Kenney (kenney.nl), CC0.</li>
          <li>Confetti: <b>canvas-confetti</b> by Kiril Vatev, ISC License.</li>
          <li>Font: <b>Fredoka</b>, SIL Open Font License.</li>
          <li>Faces, ears, animal prints, Halloween and Christmas faces, eyes, eyebrows, mouths, hair, legs and shoes, glasses, drawn hats and Noodle the cat are original art made for this app.</li>
          <li>Your own photos stay on this device. They are never sent anywhere.</li>
        </ul>
      </div>
    </main>
  );
}
