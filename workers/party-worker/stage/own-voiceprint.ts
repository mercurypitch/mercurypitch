// ============================================================
// Party own voiceprint — the portrait the app gave this singer
// ============================================================
//
// Whoever has made a voiceprint in the app has met a legend there. That
// portrait lights up first after their song. The app keeps voiceprints on the
// device, so the party's page finds one only on the app's own address. All
// that leaves the phone is the portrait's name, straight to the TV.

import { VOICE_LEGENDS } from '@/lib/mirror/legend-catalog'
import { store } from '../client/common'
import { faceOf } from './legend-faces'

/** Where the app keeps them, the newest first
 * (src/db/services/voiceprint-service.ts). */
const VOICEPRINTS_KEY = 'mercurypitch.voiceprints.v1'

/** The legend of the newest voiceprint that has one. */
function twinOf(kept: string): unknown {
  const prints = JSON.parse(kept) as ({ twin?: unknown } | null)[]
  return prints.find((print) => typeof print?.twin === 'string')?.twin
}

/** The name of this singer's own portrait, or null. */
export function ownFace(): string | null {
  const kept = store.get(VOICEPRINTS_KEY)
  if (kept === null) return null
  try {
    const twin = twinOf(kept)
    const legend = VOICE_LEGENDS.find(({ name }) => name === twin)
    return legend === undefined ? null : faceOf(legend)
  } catch {
    return null
  }
}
