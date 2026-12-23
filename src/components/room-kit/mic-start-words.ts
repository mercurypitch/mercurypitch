// ============================================================
// What a phone says of a microphone that did not open
// ============================================================
//
// The microphone's owner gives each failure a sentence (mic-errors.ts), and
// the sentences are the website's: they speak of a browser, its permission
// and its tabs. The app has none of these. What a singer can act on there is
// one of two things, and Merc's rooms have a line for each: the phone
// refused the microphone, or it did not open.
//
// The kind decides, never the sentence, which reads differently in every
// language. Call it behind IS_NATIVE_BUILD, so that the website loads
// neither line.

import type { MicErrorKind } from '@/lib/mic-errors'
import { ROOM_KIT } from './room-kit.messages'

export const micStartWords = (kind: MicErrorKind): string =>
  kind === 'permission-denied'
    ? ROOM_KIT.micRefusedSettings
    : ROOM_KIT.micFailed
