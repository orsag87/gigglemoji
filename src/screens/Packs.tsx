import { useApp } from '../App';
import { EmojiView } from '../components/EmojiView';
import { TopBar } from '../components/Ui';
import { PACKS } from '../model/packs';

export function Packs() {
  const { go } = useApp();
  return (
    <main className="packs screen">
      <TopBar title="Packs" onBack={() => go('/')} />
      <p className="screen-hint">Tap one to remix it.</p>
      {PACKS.map((p) => (
        <section key={p.id} className="pack" style={{ background: p.bg }} aria-label={`${p.name} pack`}>
          <h2 className="pack-name">{p.name}</h2>
          <div className="pack-grid">
            {p.items.map((it, i) => (
              <button key={i} className="pack-item" onClick={() => go(`/create?pack=${p.id}&i=${i}`)} aria-label={`${it.name}, open in editor`} data-testid={`pack-${p.id}-${i}`}>
                <EmojiView model={it.model} />
              </button>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
