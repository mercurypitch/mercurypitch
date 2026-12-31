// ============================================================
// A voiceprint that somebody sent, in the reader's words
// ============================================================
//
// A link carries numbers and a name or two, never a sentence, so whoever
// opens it reads it in a language of their own. The preview of the same link,
// which a chat shows before anybody opens it, is the site worker's and in
// English (lib/mirror/shared-voiceprint.ts); shared-voiceprint-words.test.ts
// holds the two to one English.

import { sharedRange, spanParts } from '@/lib/mirror/shared-voiceprint'
import type { VoiceprintShareData } from '@/lib/share-codec'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import { MIRROR_START } from './mirror-start.messages'

/** "David Bowie is Marko's voice twin", or whatever of that the link has. */
export function theirTitle(data: VoiceprintShareData): string {
  const name = data.n ?? ''
  const singer = data.tw ?? ''
  if (singer !== '') {
    return name !== ''
      ? MIRROR_START.twinOf({ singer, name })
      : MIRROR_START.theirTwin({ singer })
  }
  return name !== ''
    ? MIRROR_START.voiceprintOf({ name })
    : MIRROR_START.theirVoiceprint
}

/** "C3 to D5"; null where the link carries no range. */
export function theirRange(data: VoiceprintShareData): string | null {
  const range = sharedRange(data)
  return range === null ? null : VOICEPRINT.notes(range)
}

/** "2 octaves + 2 semitones"; null where the link carries no span. */
export function theirSpan(data: VoiceprintShareData): string | null {
  const span = spanParts(data.st)
  if (span === null) return null
  const semitones = MIRROR_START.semitones(span.semitones)
  if (span.octaves === 0) return semitones
  const octaves = MIRROR_START.octaves(span.octaves)
  return span.semitones === 0 ? octaves : `${octaves} + ${semitones}`
}
