import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Field';
import { Switch } from '@/components/ui/Switch';
import { SLEEP_CHOICES } from '@/lib/chakraPlayerCore';
import { useChakraPlayer, type SleepMinutes } from '@/hooks/useChakraPlayer';

/** The switches are 24px tall; this widens the tap area to 44px without changing how they look. */
const TAP = 'relative after:absolute after:-inset-x-1 after:-inset-y-[11px] after:content-[""]';

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="mt-0.5 text-xs text-white/60">{hint}</p>
      </div>
      <div className="flex h-11 shrink-0 items-center">{children}</div>
    </div>
  );
}

export function PlayerOptionsPanel() {
  const player = useChakraPlayer();
  const isSleepActive = player.selectedPreset === 'sleep';

  return (
    <Card className="p-5 sm:p-6">
      <p className="eyebrow mb-4">Player Options</p>

      <div className="space-y-5">
        <div>
          <Row title="Binaural beat"
            hint={isSleepActive ? 'Not available on the Sleep Mix.' : 'Requires stereo headphones for the effect.'}>
            <Switch checked={player.binauralOn} disabled={isSleepActive} onChange={player.setBinauralOn}
              label="Enable binaural beat (requires headphones)" className={TAP} />
          </Row>
          {player.binauralOn && !isSleepActive && (
            <div className="mt-1">
              <input type="range" min={1} max={12} step={0.5} value={player.beatHz}
                onChange={(e) => player.setBeatHz(Number(e.target.value))}
                className="h-11 w-full accent-gold-400" aria-label="Binaural beat rate in hertz" aria-valuetext={`${player.beatHz} hertz`} />
              <p className="font-mono text-xs text-white/60">{player.beatHz} Hz beat</p>
            </div>
          )}
        </div>

        <div>
          <Row title="Isochronic pulse" hint="Works with speakers or headphones.">
            <Switch checked={player.isochronicOn} onChange={player.setIsochronicOn}
              label="Enable isochronic pulse" accent="cyan" className={TAP} />
          </Row>
          {player.isochronicOn && (
            <div className="mt-1">
              <input type="range" min={1} max={12} step={0.5} value={player.pulseHz}
                onChange={(e) => player.setPulseHz(Number(e.target.value))}
                className="h-11 w-full accent-gold-400" aria-label="Isochronic pulse rate in hertz" aria-valuetext={`${player.pulseHz} hertz`} />
              <p className="font-mono text-xs text-white/60">{player.pulseHz} Hz pulse</p>
            </div>
          )}
        </div>

        <div>
          <Select
            label="Sleep timer"
            id="chakra-sleep-timer"
            className="min-h-11 focus-visible:ring-2 focus-visible:ring-brand-cyan"
            value={player.sleepTimerMinutes ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              player.setSleepTimer(v === '' ? null : (Number(v) as SleepMinutes));
            }}
          >
            <option value="">Off</option>
            {SLEEP_CHOICES.map((m) => <option key={m} value={m}>{m} minutes</option>)}
          </Select>
          <p className="mt-1.5 text-xs text-white/60">
            {player.sleepTimerMinutes != null && !player.isPlaying
              ? 'The countdown starts when you press play, then the sound fades out over six seconds.'
              : 'Audio fades out and stops automatically after the selected time.'}
          </p>
        </div>

        {(player.wakeLockSupported || player.mediaRouteSupported) && (
          <div className="space-y-5 border-t border-white/10 pt-5">
            {player.wakeLockSupported && (
              <Row title="Keep screen awake" hint="Stops the screen from dimming or locking while a tone plays.">
                <Switch checked={player.keepAwake} onChange={player.setKeepAwake} label="Keep the screen awake while playing" className={TAP} />
              </Row>
            )}
            {player.mediaRouteSupported && (
              <Row title="Lock-screen controls" hint="Plays through a media player, so the lock screen and headset buttons can pause and skip, and some phones keep playing with the screen off.">
                <Switch checked={player.mediaRoute} onChange={player.setMediaRoute} label="Play as media, with lock-screen controls" accent="cyan" className={TAP} />
              </Row>
            )}
          </div>
        )}
      </div>

      <p className="mt-6 text-xs leading-relaxed text-white/60">
        Binaural beats can be intense for some listeners: keep the volume moderate and stop if you feel dizzy or uneasy;
        avoid using them while driving. On iPhone, check your silent switch is off. Whether sound carries on with the
        screen locked depends on your phone and browser, so if it stops, keep this tab open and the screen awake.
      </p>
    </Card>
  );
}
