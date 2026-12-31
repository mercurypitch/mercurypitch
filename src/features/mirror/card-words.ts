// ============================================================
// Voice Mirror: the words on the card
// ============================================================
//
// What card-renderer.ts paints beside the drawing, worded at the moment it
// paints: a card is a picture and travels, so it keeps the language it was
// drawn in. Everything under the two notes stands in capitals. They are set
// here, so a message is written the way its language writes a word.

import { VOICEPRINT } from '@/lib/voiceprint.messages'
import { voiceTypeName } from './voice-type-name'

/** Structural slice of MirrorResult the data block reads, widened so a
 *  stored voiceprint (summary numbers only) can rebuild the same card. */
export interface CardReadings {
  range: {
    lowNote: string
    highNote: string
    semitones: number
    voiceHint?: string | null
  } | null
  accuracy: { score: number } | null
  steadiness: { score: number } | null
}

type CardRange = NonNullable<CardReadings['range']>

/** The range, large: "C3 to D5". */
export function cardNotes({ lowNote, highNote }: CardRange): string {
  return VOICEPRINT.notes({ low: lowNote, high: highNote })
}

/** Its span, under it: "RANGE · 26 SEMITONES". */
export function cardSpan({ semitones }: CardRange): string {
  return VOICEPRINT.spans(semitones).toUpperCase()
}

/** The scores a take has, side by side: "ACCURACY 87   ·   STEADINESS 80";
 *  '' for a take with neither. */
export function cardScores({
  accuracy,
  steadiness,
}: Pick<CardReadings, 'accuracy' | 'steadiness'>): string {
  const said: string[] = []
  if (accuracy) {
    said.push(VOICEPRINT.scoreIs('accuracy', { score: accuracy.score }))
  }
  if (steadiness) {
    said.push(VOICEPRINT.scoreIs('steadiness', { score: steadiness.score }))
  }
  return said.join('   ·   ').toUpperCase()
}

/** The voice type, and beside it the twin once there is one to name. */
export function cardPills(voiceHint: string, twin: string | null): string[] {
  const type = voiceTypeName(voiceHint)
  return twin === null ? [type] : [type, VOICEPRINT.like({ singer: twin })]
}

/** Over the twin's name: "Y O U R   V O I C E   T W I N". */
export function cardKicker(): string {
  return setWide(VOICEPRINT.yourTwin)
}

/** Under it: "TENOR   R A N G E", the type's own letters kept together. */
export function cardTypeRange(voiceType: string): string {
  return setWide(VOICEPRINT.typeRange({ type: TYPE }), voiceTypeName(voiceType))
}

const TYPE = '{type}'

/** Small capitals set wide apart, with no help from the canvas: a space
 *  between two letters, three between two words. */
function setWide(text: string, type = ''): string {
  return text
    .split(' ')
    .map((word) =>
      word.includes(TYPE) ? word.replace(TYPE, type) : [...word].join(' '),
    )
    .join('   ')
    .toUpperCase()
}
