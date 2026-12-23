// ============================================================
// clear-settings: which of localStorage's keys a reset takes
// ============================================================
//
// Two buttons clear the settings: the Danger Zone's in Settings
// (reset-app-data.ts) and the crash card's (CrashModal.tsx). The second is
// pressed in an app that may be able to load nothing more, so this file
// imports nothing, and the keys are written out here. A test holds them to
// the stores that own them.

/**
 * The device's identity and its sign-in, which no reset of the settings
 * takes. Every row in the on-device database is owned by this identity;
 * clearing it while keeping the database would leave every song on the
 * device under an id the next visitor never gets back.
 */
export const PRESERVED_KEY_PREFIX = 'mp:'

/**
 * What a singer made that is kept beside the settings, not in the database:
 * the melodies and their sessions, the mark that the first ones were put in,
 * and the songs imported from MIDI files.
 */
export const SINGERS_OWN_KEYS: readonly string[] = [
  'pitchperfect_library',
  'pitchperfect_seeded',
  'pitchperfect_guitar_songs',
]

/** Remove every key but the identity's, and those in `own`. */
export function clearSettingsKeys(
  storage: Pick<Storage, 'key' | 'length' | 'removeItem'>,
  own: readonly string[] = [],
): void {
  const doomed: string[] = []
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (key === null) continue
    if (key.startsWith(PRESERVED_KEY_PREFIX) || own.includes(key)) continue
    doomed.push(key)
  }
  for (const key of doomed) storage.removeItem(key)
}
