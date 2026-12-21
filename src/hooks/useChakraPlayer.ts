// Thin re-export shim: the implementation lives in ChakraPlayerContext (a Provider mounted once at
// the app root in src/App.tsx) so playback survives route navigation.
//
// useChakraPlayer() returns the player's state and actions. It does NOT carry the ticking
// elapsed / remaining time (that would re-render every consumer on every page once a second): read
// that with useChakraClock() in the few components that show it.
export { useChakraPlayerContext as useChakraPlayer, useChakraClock, usePauseChakraIfPlaying, preloadChakraEngine } from '@/contexts/ChakraPlayerContext';
export type { SleepMinutes, UseChakraPlayerReturn, ChakraClock } from '@/contexts/ChakraPlayerContext';
