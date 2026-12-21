import { useChakraPlayer } from '@/hooks/useChakraPlayer';

/** A polite live region: says which tone is now playing and what the timer did. Not shown on screen. */
export function ChakraLiveRegion() {
  const { announcement } = useChakraPlayer();
  return <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</div>;
}
