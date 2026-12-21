import { Play, Pause, SkipBack, SkipForward, Shuffle, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useChakraClock, useChakraPlayer } from '@/hooks/useChakraPlayer';
import { PRESETS, getPreset, formatMmSs } from '@/data/chakraPresets';
import { ChakraFigureArt } from './ChakraFigureArt';
import { WaveformVisualizer } from './WaveformVisualizer';

const ICON_BTN =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/5 hover:text-white';

/** The only part of the hero that changes every second, so it is the only part that re-renders every second. */
function HeroClock({ color, isPlaying }: { color: string; isPlaying: boolean }) {
  const clock = useChakraClock();
  // Honest progress, not a fake seekable duration: a bar toward the sleep-timer deadline if one is set,
  // otherwise a plain elapsed readout (a bar with no end would read as "buffering").
  const hasTimer = clock.totalMs != null && clock.remainingMs != null;
  if (hasTimer) {
    const total = clock.totalMs!;
    const pct = total > 0 ? Math.min(100, Math.max(0, Math.round(((total - clock.remainingMs!) / total) * 100))) : 0;
    return (
      <div>
        <div role="progressbar" aria-label="Sleep timer progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
          aria-valuetext={`${formatMmSs(clock.remainingMs!)} until sleep`}
          className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full transition-[width]" style={{ width: `${pct}%`, background: color }} />
        </div>
        <p className="mt-1.5 font-mono text-xs text-white/60">{formatMmSs(clock.remainingMs!)} until sleep{isPlaying ? '' : ' (paused)'}</p>
      </div>
    );
  }
  if (clock.elapsedMs != null) {
    return <p className="font-mono text-xs text-white/60">{formatMmSs(clock.elapsedMs)} elapsed{isPlaying ? '' : ' (paused)'}</p>;
  }
  return <p className="text-xs text-white/60">Press play, or choose another tone</p>;
}

export function ChakraHeroPlayer() {
  const player = useChakraPlayer();
  const active = getPreset(player.selectedPreset) ?? PRESETS[0];

  return (
    <Card className="relative overflow-hidden p-5 sm:p-8">
      <ChakraFigureArt />

      <div className="relative z-10">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold"
            style={{ background: `${active.color}1A`, borderColor: `${active.color}44`, color: active.color }}>
            {active.bija === '—' ? '☾' : active.bija}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-h2 leading-tight text-white">{active.name}</h2>
            <p className="mt-0.5 font-mono text-3xl font-semibold" style={{ color: active.color }}>{active.freq} Hz</p>
            <p className="mt-0.5 text-sm text-white/60">{active.sanskrit}</p>
          </div>
          {player.isPlaying && (
            <Badge tone="cyan">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
              Live
            </Badge>
          )}
        </div>

        <div className="mt-5">
          <WaveformVisualizer color={active.color} />
        </div>

        <div className="mt-3">
          <HeroClock color={active.color} isPlaying={player.isPlaying} />
        </div>

        <div className="mt-4 flex items-center justify-center gap-1 sm:justify-start sm:gap-3">
          <button type="button" onClick={player.shuffle} aria-label="Play a random tone" className={ICON_BTN}>
            <Shuffle className="h-4 w-4" />
          </button>
          <button type="button" onClick={player.previous} aria-label="Previous tone" className={ICON_BTN}>
            <SkipBack className="h-5 w-5" />
          </button>
          <Button
            size="lg"
            className="h-16 w-16 !px-0 !py-0"
            aria-label={player.isPlaying ? 'Pause' : 'Play'}
            aria-keyshortcuts="Space K"
            onClick={player.togglePlay}
          >
            {player.isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
          </Button>
          <button type="button" onClick={player.next} aria-label="Next tone" className={ICON_BTN}>
            <SkipForward className="h-5 w-5" />
          </button>

          <div className="ml-auto hidden w-full max-w-[220px] items-center gap-2 sm:flex">
            <VolumeControl />
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2 sm:hidden">
          <VolumeControl />
        </div>

        <p className="mt-4 max-w-md text-sm italic leading-relaxed text-white/60">&ldquo;{active.affirmation}&rdquo;</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {active.tags.map((t) => (
            <span key={t} className="rounded-full border border-white/12 px-3 py-1 text-xs text-white/60">{t}</span>
          ))}
        </div>

        <p className="mt-5 text-xs text-white/60">
          Site background music pauses automatically while a tone plays, and returns when you pause.
        </p>
        <p className="mt-1 hidden text-xs text-white/50 lg:block">
          Keyboard: Space or K to play and pause, left and right arrows for the previous and next tone, up and down for volume.
        </p>
      </div>
    </Card>
  );
}

function VolumeControl() {
  const player = useChakraPlayer();
  const pct = Math.round(player.masterVolume * 100);
  return (
    <>
      {player.masterVolume === 0
        ? <VolumeX className="h-4 w-4 shrink-0 text-white/60" aria-hidden />
        : <Volume2 className="h-4 w-4 shrink-0 text-white/60" aria-hidden />}
      <input type="range" min={0} max={100} value={pct}
        onChange={(e) => player.setMasterVolume(Number(e.target.value) / 100)}
        className="h-11 w-full min-w-0 accent-gold-400" aria-label="Master volume" aria-valuetext={`${pct} percent`} />
      <span className="w-10 shrink-0 text-right font-mono text-xs text-white/60" aria-hidden>{pct}%</span>
    </>
  );
}
