import { useApp } from '../App';
import { Noodle } from '../components/Cat';
import { EmojiView } from '../components/EmojiView';
import { MuteButton, ThemeButton } from '../components/Ui';
import { animUrl } from '../fx/fx';
import { packsWaiting } from '../game/unlocks';
import { PACKS } from '../model/packs';

const TIPS = [
  'Yo! I’m Noodle. Let’s make something epic.',
  'Hit Create and go wild.',
  'Stuck? The dice makes a random face.',
  'Beat puzzle levels to unlock secret parts.',
  'Your emojis work as stickers in Messages.',
  'Night mode lives in the moon button.',
];

export function Home() {
  const { go, progress } = useApp();
  const waiting = packsWaiting(progress);
  return (
    <main className="home screen">
      <div className="home-bar">
        <MuteButton />
        <div className="home-bar-r">
          <ThemeButton />
          <button className="mini-btn" onClick={() => go('/about')} aria-label="About and grown-ups info" data-testid="go-about">
            ?
          </button>
        </div>
      </div>
      <div className="home-title">
        <h1 className="logo" aria-label="Uncle Honzi's Gigglemoji">
          <small className="logo-pre" aria-hidden="true">Uncle Honzi&apos;s</small>
          {'Gigglemoji'.split('').map((ch, i) => (
            <span key={i} aria-hidden="true" style={{ animationDelay: `${i * 70}ms` }}>{ch}</span>
          ))}
        </h1>
        <img className="logo-pop" src={animUrl('star-struck')} alt="" />
      </div>
      <Noodle tips={TIPS} size={124} testId="noodle-home" />
      <nav className="home-grid">
        <button className="big-btn pink" onClick={() => go('/create')} data-testid="go-create">
          <EmojiView model={PACKS[0].items[2].model} className="big-btn-art" />
          <span>Create</span>
        </button>
        <button className="big-btn sky" onClick={() => go('/mine')} data-testid="go-mine">
          <EmojiView model={PACKS[1].items[0].model} className="big-btn-art" />
          <span>My Emojis</span>
        </button>
        <button className="big-btn lime" onClick={() => go('/packs')} data-testid="go-packs">
          <EmojiView model={PACKS[2].items[0].model} className="big-btn-art" />
          <span>Packs</span>
        </button>
        <button className="big-btn sun" onClick={() => go('/puzzle')} data-testid="go-puzzle">
          <EmojiView model={PACKS[5].items[0].model} className="big-btn-art" />
          <span>Puzzle</span>
          {waiting > 0 && <b className="badge" aria-label={`${waiting} mystery packs waiting`}>{waiting}</b>}
        </button>
      </nav>
    </main>
  );
}
