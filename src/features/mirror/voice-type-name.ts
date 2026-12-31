// ============================================================
// A voice type in the app's words
// ============================================================
//
// A range is given its type by name (`voiceHint`, from legend-catalog.ts),
// and that name is an id: it is kept with a take and it picks the voice twin.
// The Mirror says it through here, on the page and on its cards.

import type { VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
import { BASS_BARITONE, voiceTypeBand } from '@/lib/mirror/legend-catalog'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import { VOICEPRINT } from '@/lib/voiceprint.messages'

/** "Tenor", on its own. A name that no voice type has is shown as it is. */
export function voiceTypeName(voiceHint: string): string {
  if (voiceHint === BASS_BARITONE) return VOICEPRINT.bassBaritone
  const band = voiceTypeBand(voiceHint)
  return band === null
    ? voiceHint
    : VOICE_NAMES.name(band.toLowerCase() as Lowercase<VoiceTypeBandId>)
}
