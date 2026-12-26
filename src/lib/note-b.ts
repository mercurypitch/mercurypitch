// ============================================================
// What the app's note names mean, for singers who learned others
// ============================================================
//
// Note names are the same in every language the app speaks: C D E F G A B.
// Two kinds of singers read them wrong, or not at all:
//
//   B      A German singer reads B as the note a half step lower: German calls
//          B "H", and B flat "B", and so does Croatian.
//   all    A French singer learned do ré mi fa sol la si, and a letter names no
//          note there.
//
// One line says what the names mean (note-b.messages.ts), in the rooms' "?",
// in Settings, and once by itself, the first time such a note shows (the app's
// shell/note-b-notice.ts).

import type { Locale } from '@/lib/i18n/locale'
import { appLocale } from '@/lib/i18n/locale'

/** The notes the line is about: B alone, or all seven. */
export type NotesExplained = 'B' | 'all'

/** The languages that call the note H. */
const SAYS_H: ReadonlySet<Locale> = new Set<Locale>(['de', 'hr'])

/**
 * The languages that call the notes do, re, mi, and have a line about it.
 * Spanish and Italian call them so too, and have none.
 */
const SAYS_DO: ReadonlySet<Locale> = new Set<Locale>(['fr'])

/** The notes whose names the app's language needs explained, or null. */
export function notesExplained(): NotesExplained | null {
  const language = appLocale()
  if (SAYS_H.has(language)) return 'B'
  return SAYS_DO.has(language) ? 'all' : null
}

/**
 * The canvases that have written a note's name, and whether a B was among
 * them: their words are pixels, not text.
 */
const written = new WeakMap<Element, boolean>()

/** A canvas tells the name of a note it has written, as often as it paints one. */
export function wroteNote(
  canvas: HTMLCanvasElement | undefined,
  name: string,
): void {
  if (canvas === undefined || written.get(canvas) === true) return
  written.set(canvas, name === 'B')
}

/** Whether `canvas` has told of a note the line is about. */
export function hasWrittenNote(
  canvas: Element,
  notes: NotesExplained,
): boolean {
  return notes === 'B' ? written.get(canvas) === true : written.has(canvas)
}
