import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { preloadChakraEngine, useChakraPlayer } from '@/hooks/useChakraPlayer';
import { keyAction, parseToneHash, toneHash } from '@/lib/chakraPlayerCore';
import { ChakraSidebar } from './chakra-player/ChakraSidebar';
import { ChakraHeroPlayer } from './chakra-player/ChakraHeroPlayer';
import { QuickActionCards } from './chakra-player/QuickActionCards';
import { PlayerOptionsPanel } from './chakra-player/PlayerOptionsPanel';
import { TrackInfoPanel } from './chakra-player/TrackInfoPanel';
import { QuoteCard } from './chakra-player/QuoteCard';
import { TrustBadgesRow } from './chakra-player/TrustBadgesRow';
import { ChakraLiveRegion } from './chakra-player/ChakraLiveRegion';

/**
 * Thin orchestrator. All state lives in the global ChakraPlayerContext (so it survives navigating
 * to other pages, backing the sitewide docked mini player); the visual regions are in
 * src/tools/chakra-player/*. Responsive: lg:grid-cols-[240px_1fr] for the sidebar split, nested
 * xl:grid-cols-[1fr_300px] for hero versus right rail. Below lg the sidebar becomes a chip row.
 *
 * Also here: the audio engine is fetched as the page opens, a link fragment (#heart, #528hz) picks
 * the tone, and the keyboard shortcuts work while focus is inside the player.
 */
export default function ChakraFrequencyPlayerTool() {
  const player = useChakraPlayer();
  const { hash } = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);

  // So the AudioContext can be made inside the press-play click (needed on iPhone), not after a download.
  useEffect(() => { void preloadChakraEngine().catch(() => { /* retried on play */ }); }, []);

  // A link fragment picks the tone and leaves it ready. With nothing sounding it starts no sound; with a tone
  // already sounding it switches to the one asked for, as choosing it from the list would.
  const { prefsReady, selectPreset, selectedPreset } = player;
  useEffect(() => {
    if (!prefsReady) return;
    const id = parseToneHash(hash);
    if (id && id !== selectedPreset) selectPreset(id);
    // Only when the link or the readiness changes, not each time the visitor picks another tone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, prefsReady]);

  // Keep the address in step with the tone, so a copied link opens on it. The fragment leaves the canonical address as it is.
  useEffect(() => {
    if (!prefsReady || !parseToneHash(window.location.hash)) return;
    const want = toneHash(selectedPreset);
    if (window.location.hash !== want) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + want);
  }, [selectedPreset, prefsReady]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const action = keyAction(e.key, {
      tag: t.tagName, editable: t.isContentEditable, role: t.getAttribute('role'), type: (t as HTMLInputElement).type ?? null,
    }, { ctrl: e.ctrlKey, alt: e.altKey, meta: e.metaKey });
    if (!action || e.repeat && action === 'toggle') return;
    e.preventDefault();
    if (action === 'toggle') player.togglePlay();
    else if (action === 'next') player.next();
    else if (action === 'previous') player.previous();
    else if (action === 'volume-up') player.nudgeVolume(0.05);
    else if (action === 'volume-down') player.nudgeVolume(-0.05);
  };

  if (!player.supported) {
    return (
      <Card className="p-6 sm:p-8">
        <p className="text-sm text-white/70">
          Your browser doesn&apos;t support the Web Audio API needed for this player. Try a recent version of Chrome,
          Firefox, Edge or Safari.
        </p>
      </Card>
    );
  }

  return (
    // The keys act only while focus is inside this block, and never in a text field.
    <div ref={rootRef} onKeyDown={onKeyDown} className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
      <ChakraLiveRegion />
      <ChakraSidebar />
      <div className="min-w-0 space-y-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
          <div className="min-w-0 space-y-8">
            <ChakraHeroPlayer />
            <QuickActionCards />
          </div>
          <div className="space-y-6">
            <PlayerOptionsPanel />
            <TrackInfoPanel />
            <QuoteCard />
          </div>
        </div>
        <TrustBadgesRow />
      </div>
    </div>
  );
}
