// ============================================================
// What the app, and the website, say of a microphone that did not open
// ============================================================
//
// The microphone's owner gives each failure a sentence (mic-errors.ts), and
// the sentences are the website's: they speak of a browser, its permission
// and its tabs. The app has none of these. What a singer can act on there is
// one of two things, and Merc's rooms have a line for each: the phone
// refused the microphone, or it did not open (`micStartWords`).
//
// The kind decides, never the sentence, which reads differently in every
// language. Call it behind IS_NATIVE_BUILD, so that the website loads
// neither line.
//
// Merc's rooms stand on the website too, and there it is the browser that
// keeps a site from the microphone, not the phone (`micRefusedWords`).

import type { MicErrorKind } from '@/lib/mic-errors'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { ROOM_KIT } from './room-kit.messages'

export const micStartWords = (kind: MicErrorKind): string =>
  kind === 'permission-denied'
    ? ROOM_KIT.micRefusedSettings
    : ROOM_KIT.micFailed

/** What Merc's rooms ask for over Try again when the microphone was refused.
 *  The website's line leaves the trying again to that button: with it, two
 *  words stood alone on a third row. */
export const micRefusedWords = (): string =>
  IS_NATIVE_BUILD
    ? ROOM_KIT.micRefused
    : "Merc needs the microphone to hear you. Allow it in your browser's site settings."
