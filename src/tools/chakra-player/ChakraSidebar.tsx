import { useEffect, useRef } from 'react';
import { PRESETS } from '@/data/chakraPresets';
import { useChakraPlayer } from '@/hooks/useChakraPlayer';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { PresetRow } from './PresetRow';

/** Vertical list at lg+, horizontal scrollable chip row below. A chip row rather than an Accordion,
 *  deliberately: switching tones is the most frequent action on this page while audio is running.
 *  On a phone the chosen chip is scrolled into the middle of the row so it is never hidden off-screen. */
export function ChakraSidebar() {
  const { selectedPreset, prefsReady } = useChakraPlayer();
  const reduced = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || list.scrollWidth <= list.clientWidth + 1) return; // the vertical list at lg+ does not scroll sideways
    const btn = list.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!btn) return;
    list.scrollTo({ left: btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2, behavior: reduced || !prefsReady ? 'auto' : 'smooth' });
  }, [selectedPreset, prefsReady, reduced]);

  return (
    <div className="min-w-0 lg:sticky lg:top-[5.5rem] lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto lg:pr-1">
      <p className="eyebrow mb-3 px-1" id="chakra-tone-list">♪ 7 Chakra Player</p>
      <div ref={listRef} role="group" aria-labelledby="chakra-tone-list"
        className="no-scrollbar relative -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0 lg:pb-0">
        {PRESETS.map((p) => <PresetRow key={p.id} preset={p} />)}
      </div>
      <p className="mt-4 hidden text-xs leading-relaxed text-white/60 lg:block">
        Every tone is synthesised live in your browser using the Web Audio API — nothing here is a recording.
        Headphones are recommended, and required for the binaural effect.
      </p>
    </div>
  );
}
