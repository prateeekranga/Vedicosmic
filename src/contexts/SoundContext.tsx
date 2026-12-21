import { createContext, startTransition, useContext, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Ambient, toolSceneDef } from '@/lib/ambient';
import { audioConfig } from '@/config/audio';

interface SoundCtx {
  enabled: boolean;
  toggle: () => void;
  beginTratak: (ambient: boolean) => void;
  endTratak: () => void;
  enterTool: (category: string, seed: string) => void;
  exitTool: () => void;
  speak: (text: string, lang?: 'en' | 'hi') => void;
  stopSpeak: () => void;
}
const Ctx = createContext<SoundCtx>({
  enabled: true, toggle: () => {}, beginTratak: () => {}, endTratak: () => {},
  enterTool: () => {}, exitTool: () => {}, speak: () => {}, stopSpeak: () => {},
});
export const useSound = () => useContext(Ctx);

/** The visitor's saved choice for background music; the site's default where nothing is saved or storage is closed. */
function savedChoice(): boolean {
  try { const s = localStorage.getItem('vc.music'); return s === null ? audioConfig.background.enabled : s === 'on'; }
  catch { return audioConfig.background.enabled; }
}

/** Manages the site-wide ambient background music, per-tool soundscapes and Trataka audio/voice. */
export function SoundProvider({ children }: { children: ReactNode }) {
  // What is drawn starts as the pre-rendered page has it (the default), and the saved choice is shown a moment
  // after the page is live. Drawing the saved choice at once gave a visitor with music on a different speaker
  // icon from the one in the page's HTML, and React then threw the whole page away and drew it again on every
  // page load (errors 418 and 423).
  const [enabled, setEnabled] = useState(audioConfig.background.enabled);
  // What the sound itself goes by: the saved choice, known from the first render, because a tool page starts
  // its soundscape in an effect that runs before this provider's own.
  const enabledRef = useRef<boolean | null>(null);
  if (enabledRef.current === null) enabledRef.current = savedChoice();

  // try to start immediately; browsers will resume it on the first gesture (ms later)
  useEffect(() => {
    // A transition, so the header's icon changes once the page has finished hydrating and not in the middle of it.
    if (enabledRef.current !== audioConfig.background.enabled) startTransition(() => setEnabled(enabledRef.current === true));
    if (enabledRef.current) { Ambient.unlock(); Ambient.startBackground(); }
    let done = false;
    const onFirst = () => {
      if (done) return; done = true;
      Ambient.unlock();
      if (enabledRef.current) Ambient.startBackground();
      window.removeEventListener('pointerdown', onFirst);
      window.removeEventListener('keydown', onFirst);
    };
    window.addEventListener('pointerdown', onFirst);
    window.addEventListener('keydown', onFirst);
    return () => { window.removeEventListener('pointerdown', onFirst); window.removeEventListener('keydown', onFirst); };
  }, []);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try { localStorage.setItem('vc.music', next ? 'on' : 'off'); } catch { /* */ }
    if (next) { Ambient.unlock(); Ambient.startBackground(); }
    else { Ambient.stopBackground(); Ambient.endTratak(); Ambient.exitTool(); Ambient.stopSpeak(); }
  }, []);

  const beginTratak = useCallback((ambient: boolean) => { Ambient.unlock(); Ambient.beginTratak(ambient); }, []);
  const endTratak = useCallback(() => { Ambient.endTratak(); Ambient.stopSpeak(); }, []);
  const enterTool = useCallback((category: string, seed: string) => {
    if (!enabledRef.current) return;
    Ambient.unlock(); Ambient.enterTool(toolSceneDef(category, seed));
  }, []);
  const exitTool = useCallback(() => { Ambient.exitTool(); }, []);
  const speak = useCallback((t: string, lang?: 'en' | 'hi') => Ambient.speak(t, lang), []);
  const stopSpeak = useCallback(() => Ambient.stopSpeak(), []);

  return (
    <Ctx.Provider value={{ enabled, toggle, beginTratak, endTratak, enterTool, exitTool, speak, stopSpeak }}>
      {children}
    </Ctx.Provider>
  );
}
