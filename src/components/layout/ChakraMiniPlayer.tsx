import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { ChevronUp, Play, Pause, Volume2, VolumeX, X } from 'lucide-react';
import { useChakraClock, useChakraPlayer } from '@/hooks/useChakraPlayer';
import { PRESET_BRIEF, PRESET_FREQUENCIES, formatMmSs } from '@/lib/chakraPlayerCore';
import { ChakraLiveRegion } from '@/tools/chakra-player/ChakraLiveRegion';

const OWN_PAGE = '/tools/chakra-frequency-player';
const BTN = 'grid h-11 w-11 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white';

/** The time label, in its own component so only this re-renders each second, not the whole bar. */
function MiniTime() {
  const clock = useChakraClock();
  const label = clock.totalMs != null && clock.remainingMs != null
    ? `${formatMmSs(clock.remainingMs)} left`
    : clock.elapsedMs != null ? `${formatMmSs(clock.elapsedMs)} elapsed` : null;
  return label ? <> · {label}</> : null;
}

/**
 * A docked bar, sitewide, mounted in Layout.tsx as a fixed sibling of <Outlet/>, like BackToTop.
 * Visible once a tone has been played this session (activePreset !== null), stays through pause,
 * hidden again only on stop(). Hidden on the tool's own page, where the full player is.
 */
export function ChakraMiniPlayer() {
  const player = useChakraPlayer();
  const { pathname } = useLocation();
  const onOwnPage = pathname === OWN_PAGE;
  const id = player.activePreset;
  const visible = id !== null && !onOwnPage;
  const barRef = useRef<HTMLDivElement>(null);

  // Lets BackToTop, toasts and the footer clear this bar: publishes its real height as a CSS variable.
  useEffect(() => {
    const root = document.documentElement;
    const el = barRef.current;
    if (!visible || !el) { root.style.setProperty('--vc-mini-player-h', '0px'); return; }
    const set = () => root.style.setProperty('--vc-mini-player-h', `${el.offsetHeight}px`);
    set();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(set) : null;
    ro?.observe(el);
    return () => { ro?.disconnect(); root.style.setProperty('--vc-mini-player-h', '0px'); };
  }, [visible]);

  const pct = Math.round(player.masterVolume * 100);

  return (
    <AnimatePresence>
      {visible && id && (
        <motion.div
          ref={barRef}
          role="region"
          aria-label="Chakra tone player"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
          className="glass fixed inset-x-0 bottom-0 z-50 border-t border-white/10 px-3 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:px-6"
        >
          <ChakraLiveRegion />
          <div className="container-vc flex items-center gap-2 sm:gap-4">
            <span className="ml-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PRESET_BRIEF[id].color }} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{PRESET_BRIEF[id].name}</p>
              <p className="truncate font-mono text-xs text-white/60">
                {PRESET_FREQUENCIES[id]} Hz<MiniTime />
              </p>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              {player.masterVolume === 0 ? <VolumeX className="h-4 w-4 text-white/60" aria-hidden /> : <Volume2 className="h-4 w-4 text-white/60" aria-hidden />}
              <input type="range" min={0} max={100} value={pct}
                onChange={(e) => player.setMasterVolume(Number(e.target.value) / 100)}
                className="h-11 w-24 accent-gold-400" aria-label="Master volume" aria-valuetext={`${pct} percent`} />
            </div>
            <button type="button" className={`${BTN} bg-gold-400/15`} aria-label={player.isPlaying ? 'Pause' : 'Resume'} onClick={player.togglePlay}>
              {player.isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>
            <Link to={OWN_PAGE} className={`${BTN} sm:w-auto sm:gap-1 sm:px-3 sm:text-xs`} aria-label="Open the full player">
              <ChevronUp className="h-5 w-5 sm:hidden" aria-hidden />
              <span className="hidden sm:inline">Open player</span>
            </Link>
            <button type="button" className={BTN} aria-label="Stop and close" onClick={player.stop}>
              <X className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
