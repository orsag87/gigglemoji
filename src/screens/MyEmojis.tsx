import { useEffect, useState } from 'react';
import { useApp } from '../App';
import { Noodle } from '../components/Cat';
import { EmojiView } from '../components/EmojiView';
import { Icon } from '../components/Icons';
import { Modal, TopBar } from '../components/Ui';
import { downloadBlob, exportPng, fileName, shareOrDownload } from '../model/export';
import type { SavedEmoji } from '../model/types';
import { deleteEmoji, duplicateEmoji, listEmojis } from '../storage/db';

export function MyEmojis() {
  const { go, toast } = useApp();
  const [list, setList] = useState<SavedEmoji[] | null>(null);
  const [open, setOpen] = useState<SavedEmoji | null>(null);
  const [confirmDel, setConfirmDel] = useState<SavedEmoji | null>(null);
  const [help, setHelp] = useState(false);
  const newId = new URLSearchParams(location.hash.split('?')[1] ?? '').get('new');

  const refresh = () => listEmojis().then(setList);
  useEffect(() => {
    void refresh();
  }, []);

  return (
    <main className="mine screen">
      <TopBar
        title="My Emojis"
        onBack={() => go('/')}
        right={
          <button className="round-btn" onClick={() => setHelp(true)} aria-label="How to send emojis" data-testid="send-help">
            {Icon.info(28)}
          </button>
        }
      />
      {list && list.length === 0 && (
        <div className="empty">
          <Noodle tips={['Nothing here yet.', 'Go make your first one!']} size={120} />
          <button className="pill pink big" onClick={() => go('/create?new=1')}>Create</button>
        </div>
      )}
      {list && list.length > 0 && (
        <>
          <p className="screen-hint">Tap one to send, edit or save it.</p>
          <div className="mine-grid" data-testid="mine-grid">
            {list.map((e) => (
              <button key={e.id} className={`mine-tile ${e.id === newId ? 'fresh' : ''}`} onClick={() => setOpen(e)} data-testid="mine-item" aria-label={e.name}>
                <EmojiView model={e.model} />
                <span className="mine-name">{e.name}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {open && (
        <Modal label={open.name} onClose={() => setOpen(null)} testId="emoji-sheet">
          <EmojiView model={open.model} className="sheet-preview" />
          <h2 className="sheet-name">{open.name}</h2>
          <div className="sheet-btns">
            <button className="pill pink" onClick={() => go(`/create?edit=${open.id}`)} data-testid="act-edit">{Icon.edit(24)} Edit</button>
            <button
              className="pill sky"
              data-testid="act-share"
              onClick={async () => {
                const r = await shareOrDownload(open.model, open.name);
                if (r === 'downloaded') toast('Picture saved.');
              }}
            >
              {Icon.share(24)} Share
            </button>
            <button
              className="pill lime"
              data-testid="act-download"
              onClick={async () => {
                downloadBlob(await exportPng(open.model), fileName(open.name));
                toast('Picture saved.');
              }}
            >
              {Icon.download(24)} Save picture
            </button>
            <button
              className="pill sun"
              data-testid="act-copy"
              onClick={async () => {
                await duplicateEmoji(open.id);
                setOpen(null);
                await refresh();
                toast('Copy made.');
              }}
            >
              {Icon.copy(24)} Copy
            </button>
            <button className="pill danger" data-testid="act-delete" onClick={() => { setConfirmDel(open); setOpen(null); }}>
              {Icon.trash(24)} Delete
            </button>
          </div>
        </Modal>
      )}

      {confirmDel && (
        <Modal label="Delete this emoji?" onClose={() => setConfirmDel(null)} testId="confirm-delete">
          <EmojiView model={confirmDel.model} className="save-preview" />
          <h2 className="sheet-name">Delete {confirmDel.name}?</h2>
          <p className="modal-text">It’s gone for good after this.</p>
          <div className="modal-btns">
            <button className="pill ghost" onClick={() => setConfirmDel(null)} data-autofocus>Keep it</button>
            <button
              className="pill danger"
              data-testid="confirm-delete-yes"
              data-sfx="trash"
              onClick={async () => {
                await deleteEmoji(confirmDel.id);
                setConfirmDel(null);
                await refresh();
              }}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}

      {help && (
        <Modal label="How to send your emojis" onClose={() => setHelp(false)} testId="help-modal">
          <h2 className="sheet-name">Send your emojis</h2>
          <p className="modal-text">Tap an emoji, then <b>Share</b>. Pick Messages or WhatsApp to send it as a sticker picture.</p>
          <p className="modal-text small">
            For grown-ups: phones don’t let apps add new emojis to the built-in emoji keyboard, so these go as pictures (PNG with a see-through background).
            On iPhone, tap Share then “Save Image”. In Messages you can turn a saved picture into a sticker: tap +, then Stickers, then the + tile.
          </p>
          <div className="modal-btns">
            <button className="pill lime" onClick={() => setHelp(false)} data-autofocus>Got it</button>
          </div>
        </Modal>
      )}
    </main>
  );
}
