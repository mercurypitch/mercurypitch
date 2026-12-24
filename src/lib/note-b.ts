// ============================================================
// The note B, for singers whose language calls it H
// ============================================================
//
// Note names are the same in every language the app speaks: C D E F G A B.
// A German singer reads B as the note a half step lower: German calls B "H",
// and B flat "B", and so does Croatian. One line says so (note-b.messages.ts),
// in the rooms' "?", in Settings, and once by itself, the first time a B
// shows (the app's shell/note-b-notice.ts).

import type { Locale } from '@/lib/i18n/locale'
import { appLocale } from '@/lib/i18n/locale'

/** The languages that call the note H. */
const SAYS_H: ReadonlySet<Locale> = new Set<Locale>(['de', 'hr'])

/** Whether the app's language calls the note B by another name. */
export function saysHForB(): boolean {
  return SAYS_H.has(appLocale())
}

/** The canvases that have written a B: their words are pixels, not text. */
const written = new WeakSet<Element>()

/** A canvas tells that it has written a B, as often as it paints one. */
export function wroteNoteB(canvas: HTMLCanvasElement | undefined): void {
  if (canvas !== undefined) written.add(canvas)
}

/** Whether `canvas` has told so. */
export function hasWrittenNoteB(canvas: Element): boolean {
  return written.has(canvas)
}
