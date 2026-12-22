// ============================================================
// How a screen writes a degree of the scale, in the app's language
// ============================================================
//
// In English the third of a key is Mi, whatever the key, and a drill says it
// with its number: "Mi (3)". In Spanish, French and Italian Do Re Mi are the
// names of the notes themselves: Mi is E in every key, so the third of
// D major called Mi would name a note that is not sounding. There a degree is
// its number alone: 3, and a phrase is "1 3 5".
//
// Everything here reads the language each time it is called, so call it where
// a word is drawn and never at module scope. A drill hands in the syllable
// and the label it has, since each names its degrees from a table of its own
// (the major seven, Gravity's twelve, a song's minor key); for the major
// scale and for a song's key there is a form that looks both up.
//
// None of this is what the player's record keeps. A missed phrase is saved in
// syllables in every language (`solfegeOf` in phrase.ts, `solfegeOfPhrase` in
// wild.ts), so that a record reads the same after a change of language; a
// screen makes its words from that when it draws them.

import type { Locale } from '@/lib/i18n/locale'
import { appLocale } from '@/lib/i18n/locale'
import { degreeSolfege } from './phrase'
import type { WildMode } from './wild'
import { solfegeOfDegree } from './wild'

/** The languages that call the notes themselves Do, Re, Mi: a syllable names
 *  a pitch there, not a place in the key, so it cannot name a degree. */
const SYLLABLES_NAME_NOTES: readonly Locale[] = ['es', 'fr', 'it']

/** Whether the app's language names a degree by its syllable. Where it does
 *  not, no syllable is drawn: not beside a number, and not under one. */
export function degreesBySyllable(): boolean {
  return !SYLLABLES_NAME_NOTES.includes(appLocale())
}

/** A degree in one word, where its syllable stands alone: "Mi", or "3". */
export function degreeWord(syllable: string, label: string): string {
  return degreesBySyllable() ? syllable : label
}

/** The syllable as a second line under a number that is already drawn, or
 *  undefined where there is no such line. */
export function syllableUnder(syllable: string): string | undefined {
  return degreesBySyllable() ? syllable : undefined
}

// ── The syllable and the number together ───────────────────────

/** "Mi (3)", or "3": a degree told in a sentence. */
export function degreeInFull(syllable: string, label: string): string {
  return degreesBySyllable() ? `${syllable} (${label})` : label
}

/** "♭7 (Te)", or "♭7": the same with the number first, where the number is
 *  what the question asks for, and in a list of degrees. */
export function numberInFull(syllable: string, label: string): string {
  return degreesBySyllable() ? `${label} (${syllable})` : label
}

/** "4 Fa", or "4": the number and its syllable side by side, where a degree
 *  is a name of its own (the two sides of a slip on the plate). */
export function numberAndSyllable(syllable: string, label: string): string {
  return degreesBySyllable() ? `${label} ${syllable}` : label
}

/** The notes of a phrase, side by side. Numbers keep to one line, since a
 *  "1 3 / 5" across two of them reads as two phrases; syllables wrap as
 *  words do. */
function inARow(words: readonly string[]): string {
  return words.join(degreesBySyllable() ? ' ' : '\u00a0')
}

// ── The major scale, 1 to the tonic above (8) ──────────────────

/** "Mi", or "3"; the tonic above is "Do′", or "8". */
export function scaleDegreeWord(degree: number): string {
  return degreeWord(degreeSolfege(degree), String(degree))
}

/** The number on a pad of the ladder. The tonic above is "1′" there, home
 *  again, with its "Do′" under it; where a degree is its number alone it is
 *  "8", as the strip, the drawing and the verdict beside it write it. */
export function ladderNumber(degree: number): string {
  return degree === 8 && degreesBySyllable() ? '1′' : String(degree)
}

/** A phrase: "Do Mi Sol", or "1 3 5". */
export function phraseWords(degrees: readonly number[]): string {
  return inARow(degrees.map(scaleDegreeWord))
}

// ── The key of a song in the Field Book, 1 to 7 ────────────────

/** "Me", or "3", for the third of a song in a minor key. A song's degrees
 *  are named within the octave, so its tonic above is 1 before it is here. */
export function songDegreeWord(degree: number, mode: WildMode): string {
  return degreeWord(solfegeOfDegree(degree, mode), String(degree))
}

/** A phrase of the song: "Do Me Sol", or "1 3 5". */
export function songPhraseWords(
  degrees: readonly number[],
  mode: WildMode,
): string {
  return inARow(degrees.map((degree) => songDegreeWord(degree, mode)))
}
