/**
 * Everything a visitor's own use of the site leaves in this browser. The device store
 * (src/contexts/DeviceStoreContext.tsx) holds readings, reflections, the crystal kit and the
 * practice streak; each item below is saved by the tool or setting it belongs to.
 *
 * "Delete everything on this device" removes all of it. tests/shell.test.ts reads the source for
 * storage keys and fails when a new one is missing from this file.
 */
export const DEVICE_STORE_KEY = 'vc:device:v1';

export const OTHER_SAVED: readonly { key: string; label: string }[] = [
  { key: 'vc.urdhva.v1', label: 'your Urdhva Shakti count and vow' },
  { key: 'vc.japa.v1', label: 'japa counts' },
  { key: 'vc:place:v1', label: 'the city you chose' },
  { key: 'vc:print:v1', label: 'print preferences' },
  { key: 'vc.music', label: 'the sound setting' },
  { key: 'vc.chakra.v1', label: 'your chakra player tone, volume and options' },
];

/**
 * Keys that are not a visitor's data: edits made in the admin screens, and names of in-page
 * signals (not storage at all). Listed so the test can tell them from a forgotten key.
 */
export const NOT_VISITOR_DATA: readonly string[] = [
  'vc.seo', 'vc.overrides.blog', 'vc:overrides', 'vc:print-options', 'vc:chunk-reload', 'vc:device-cleared',
];

/** Sent on the window after "Delete everything", so a setting shown on the page can return to its default. */
export const DEVICE_CLEARED_EVENT = 'vc:device-cleared';

/** The labels of the other items saved in this browser right now. Never throws. */
export function otherSaved(): string[] {
  try {
    return OTHER_SAVED.filter((o) => localStorage.getItem(o.key) !== null).map((o) => o.label);
  } catch {
    return [];
  }
}

/** Removes every other saved item and tells the page. Never throws. */
export function clearOtherSaved(): void {
  for (const o of OTHER_SAVED) {
    try { localStorage.removeItem(o.key); } catch { /* storage unavailable */ }
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(DEVICE_CLEARED_EVENT));
}
