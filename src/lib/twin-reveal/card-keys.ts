// ============================================================
// Card keys — where every note sits on the printed card
// ============================================================
//
// The card's sheet is 1024 by 1600. Five octaves of piano keys (C2 to C7)
// stand at its left edge, low notes at the bottom, and both sides use the
// same ones: a high and a low voice light up different places of one piano,
// which is what makes two ranges comparable at a glance.
//
// Pure geometry, no canvas. Notes are MIDI numbers.

import { clamp, ease, mix } from './reveal-clock'

/** The printed sheet, in its own pixels. */
export const SHEET_WIDTH = 1024
export const SHEET_HEIGHT = 1600

/** The piano on the card: C2 to C7. */
export const KEYS_LOW = 36
export const KEYS_HIGH = 96
export const KEYS_TOP = 110
export const KEYS_BOTTOM = 1310

/** A stretch of notes, both ends included. */
export interface NoteSpan {
  readonly low: number
  readonly high: number
}

const WHITE_STEPS: readonly number[] = [0, 2, 4, 5, 7, 9, 11]

export const isWhiteKey = (midi: number): boolean =>
  WHITE_STEPS.includes(((midi % 12) + 12) % 12)

/** Every note on the card's piano, lowest first. */
export const CARD_NOTES: readonly number[] = Array.from(
  { length: KEYS_HIGH - KEYS_LOW + 1 },
  (_, i) => KEYS_LOW + i,
)

export const WHITE_KEYS: readonly number[] = CARD_NOTES.filter(isWhiteKey)

/** One white key, edge to edge. */
export const WHITE_KEY_HEIGHT = (KEYS_BOTTOM - KEYS_TOP) / WHITE_KEYS.length

const keyMiddle = (midi: number): number =>
  isWhiteKey(midi)
    ? KEYS_BOTTOM - (WHITE_KEYS.indexOf(midi) + 0.5) * WHITE_KEY_HEIGHT
    : (keyMiddle(midi - 1) + keyMiddle(midi + 1)) / 2

/** The height of a pitch on the sheet; between two notes, between their keys. */
export function noteY(pitch: number): number {
  const p = clamp(pitch, KEYS_LOW, KEYS_HIGH)
  const below = Math.floor(p)
  const k = p - below
  return k > 0
    ? mix(keyMiddle(below), keyMiddle(below + 1), k)
    : keyMiddle(below)
}

/** The golden line, from its left end to its right one. */
export const LINE_LEFT = 236
export const LINE_RIGHT = 958
/** How far along the line its highest note is. */
export const LINE_PEAK = 0.62

/**
 * The pitch of the golden line at `u` (0 to 1): an ideal glide from the
 * singer's lowest note up to the highest and back down, with a voice's small
 * waver on the way.
 */
export function linePitch(range: NoteSpan, u: number): number {
  let k: number
  if (u < 0.09) k = 0
  else if (u < LINE_PEAK - 0.05) k = ease(0.09, LINE_PEAK - 0.05, u)
  else if (u < LINE_PEAK + 0.07) k = 1
  else k = 1 - ease(LINE_PEAK + 0.07, 0.985, u) * 0.97
  const moving = k > 0.02 && k < 0.985
  const waver = moving
    ? 0.022 * Math.sin(u * 60) * Math.sin(Math.PI * clamp(u * 1.02, 0, 1))
    : 0
  return range.low + (range.high - range.low) * clamp(k + waver, 0, 1)
}

/** How far along the line it first reaches a note, so its key lights up then. */
export function lineReaches(range: NoteSpan, midi: number): number {
  for (let u = 0; u <= 1; u += 0.004) {
    if (linePitch(range, u) >= midi - 0.5) return Math.max(0.012, u)
  }
  return LINE_PEAK
}

/** How many notes two spans have in common, both ends counted. */
export function notesInCommon(a: NoteSpan, b: NoteSpan): number {
  return Math.max(0, Math.min(a.high, b.high) - Math.max(a.low, b.low) + 1)
}

/** Two of the twin side's labels need this much between their lines. */
const LABEL_GAP = 58

/**
 * The line for the band's name beside its violet bar. It wants to stand at
 * the bar's upper end; the singer's own highest and lowest note are written
 * in the same column and keep their places, so it steps aside for them,
 * up first, since the face is lower down.
 */
export function bandLabelY(range: NoteSpan, band: NoteSpan): number {
  const wish = noteY(band.high) - WHITE_KEY_HEIGHT / 2 + 36
  const top = noteY(range.high)
  // The voice's highest note stands below the bar's upper end.
  if (band.high > range.high) return Math.min(wish, top - 52)
  const taken = [top + 18, noteY(range.low) + 18]
  const free = (y: number): boolean =>
    y >= 60 && taken.every((t) => Math.abs(y - t) >= LABEL_GAP)
  const near = [wish, ...taken.flatMap((t) => [t - LABEL_GAP, t + LABEL_GAP])]
    .filter(free)
    .sort((a, b) => Math.abs(a - wish) - Math.abs(b - wish))
  return near[0] ?? wish
}
