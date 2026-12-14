import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { emptyProgress, type Progress } from './game/unlocks';
import { askPersist, getProgress, loadPhotos, setProgress as saveProgress } from './storage/db';
import { Toast } from './components/Ui';
import { Home } from './screens/Home';
import { Editor } from './screens/Editor';
import { MyEmojis } from './screens/MyEmojis';
import { Packs } from './screens/Packs';
import { Puzzle } from './screens/Puzzle';
import { About } from './screens/About';
import { installButtonSounds } from './fx/sound';

export type Theme = 'light' | 'dark';
const THEME_KEY = 'gm-theme';
function startTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {
    /* ignore */
  }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface AppCtx {
  progress: Progress;
  setProgress: (p: Progress) => Promise<void>;
  go: (hash: string) => void;
  toast: (text: string) => void;
  theme: Theme;
  toggleTheme: () => void;
}
const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);

function parseHash(): { path: string; params: URLSearchParams } {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, q] = h.split('?');
  return { path: path || '', params: new URLSearchParams(q ?? '') };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const [progress, setP] = useState<Progress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>(startTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#170a2e' : '#ff2d95');
  }, [theme]);
  useEffect(() => installButtonSounds(), []);
  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const n = t === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, n);
      } catch {
        /* ignore */
      }
      return n;
    });
  }, []);

  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener('hashchange', on);
    askPersist();
    Promise.all([getProgress(), loadPhotos().catch(() => [])]).then(([p]) => {
      setP(p);
      setLoaded(true);
    });
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const t = setTimeout(() => setToastText(null), 2600);
    return () => clearTimeout(t);
  }, [toastText]);

  const setProgress = useCallback(async (p: Progress) => {
    setP(p);
    await saveProgress(p);
  }, []);
  const go = useCallback((hash: string) => {
    location.hash = hash;
    window.scrollTo(0, 0);
  }, []);
  const toast = useCallback((t: string) => setToastText(t), []);

  if (!loaded) return <div className="app" />;
  const { path, params } = route;
  const key = `${path}?${params.toString()}`;
  let screen;
  if (path === 'create') screen = <Editor key={key} params={params} />;
  else if (path === 'mine') screen = <MyEmojis />;
  else if (path === 'packs') screen = <Packs />;
  else if (path.startsWith('puzzle')) screen = <Puzzle key={path} level={Number(path.split('/')[1]) || 0} />;
  else if (path === 'about') screen = <About />;
  else screen = <Home />;

  return (
    <Ctx.Provider value={{ progress, setProgress, go, toast, theme, toggleTheme }}>
      <div className="app">
        {screen}
        {toastText && <Toast text={toastText} />}
      </div>
    </Ctx.Provider>
  );
}
