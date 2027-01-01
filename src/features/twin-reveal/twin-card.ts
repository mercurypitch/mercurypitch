// ============================================================
// Twin card — a singer's range and their twin, as the card prints them
// ============================================================
//
// The card compares the singer's notes with the twin's voice type, not with
// the twin: nobody has measured which notes a famous singer can sing, and the
// catalogue forbids implying it (src/lib/mirror/legend-catalog.ts). So the
// violet bar is the type's band, it carries the type's name, and the count
// says whose notes they are ("22 tenor notes in common").

import { slots } from '@/lib/i18n/rich-text'
import type { VoiceTypeBandId } from '@/lib/mirror/legend-catalog'
import { BASS_BARITONE, VOICE_TYPE_BANDS, voiceTypeBand, voiceTypeHint, } from '@/lib/mirror/legend-catalog'
import { midiToNoteNameOctave, noteOnScreen } from '@/lib/note-utils'
import type { NoteSpan } from '@/lib/twin-reveal/card-keys'
import { notesInCommon } from '@/lib/twin-reveal/card-keys'
import type { CardPhrase, RevealCard } from '@/lib/twin-reveal/card-print'
import { VOICE_NAMES } from '@/lib/voice-names.messages'
import { VOICEPRINT } from '@/lib/voiceprint.messages'
import { TWIN_REVEAL } from './twin-reveal.messages'

/** What a reveal is about: whose notes, and whom they led to. */
export interface TwinMatch {
  readonly range: { readonly lowMidi: number; readonly highMidi: number }
  /** The twin's name as the catalogue has it. */
  readonly twin: string
}

/** The two sides of a match, in notes, with the voice type between them. */
export interface TwinNotes {
  readonly range: NoteSpan
  readonly band: NoteSpan
  readonly bandId: VoiceTypeBandId
  readonly count: number
}

/** Null for a range that overlaps no voice type: it has no twin either. */
export function twinNotes(match: TwinMatch): TwinNotes | null {
  const { lowMidi, highMidi } = match.range
  const id = voiceTypeBand(voiceTypeHint(lowMidi, highMidi))
  const found = VOICE_TYPE_BANDS.find((b) => b.id === id)
  if (found === undefined) return null
  const range = { low: lowMidi, high: highMidi }
  const band = { low: found.lowMidi, high: found.highMidi }
  return { range, band, bandId: found.id, count: notesInCommon(range, band) }
}

/** "22 tenor notes" */
export function notesPhrase(notes: TwinNotes): string {
  const { count } = notes
  switch (notes.bandId) {
    case 'Bass':
      return TWIN_REVEAL.bassNotes(count)
    case 'Baritone':
      return TWIN_REVEAL.baritoneNotes(count)
    case 'Tenor':
      return TWIN_REVEAL.tenorNotes(count)
    case 'Alto':
      return TWIN_REVEAL.altoNotes(count)
    case 'Mezzo-soprano':
      return TWIN_REVEAL.mezzoNotes(count)
    case 'Soprano':
      return TWIN_REVEAL.sopranoNotes(count)
  }
}

export type SpanKey =
  | 'under'
  | 'one'
  | 'overOne'
  | 'nearTwo'
  | 'two'
  | 'overTwo'
  | 'three'
  | 'overThree'

/** How wide a range is, in octaves a new singer can picture. */
export function spanKey(semitones: number): SpanKey {
  if (semitones < 11) return 'under'
  if (semitones <= 12) return 'one'
  if (semitones < 21) return 'overOne'
  if (semitones < 24) return 'nearTwo'
  if (semitones === 24) return 'two'
  if (semitones < 36) return 'overTwo'
  return semitones === 36 ? 'three' : 'overThree'
}

const bandName = (id: VoiceTypeBandId): string =>
  VOICE_NAMES.name(id.toLowerCase() as Lowercase<VoiceTypeBandId>)

/** The singer's own voice type: a bass-baritone keeps that name. */
function typeName(match: TwinMatch, notes: TwinNotes): string {
  const { lowMidi, highMidi } = match.range
  return voiceTypeHint(lowMidi, highMidi) === BASS_BARITONE
    ? VOICEPRINT.bassBaritone
    : bandName(notes.bandId)
}

const noteName = (midi: number): string =>
  noteOnScreen(midiToNoteNameOctave(midi))

/** A line with one golden part, cut where a translation puts it. */
function phrases(line: string, slot: string, gold: string): CardPhrase[] {
  const at = line.indexOf(slot)
  if (at < 0) return [{ text: line, gold: false }]
  return [
    { text: line.slice(0, at), gold: false },
    { text: gold, gold: true },
    { text: line.slice(at + slot.length), gold: false },
  ].filter((p) => p.text !== '')
}

/** What the card says, in the language of the moment it is printed. */
export function revealCard(match: TwinMatch, notes: TwinNotes): RevealCard {
  const { lowMidi, highMidi } = match.range
  return {
    range: notes.range,
    band: notes.band,
    words: {
      type: typeName(match, notes),
      span: TWIN_REVEAL.span(spanKey(highMidi - lowMidi)),
      lowest: TWIN_REVEAL.lowest,
      highest: TWIN_REVEAL.highest,
      lowNote: noteName(lowMidi),
      highNote: noteName(highMidi),
      twinTitle: TWIN_REVEAL.twinTitle,
      twinName: match.twin,
      bandName: bandName(notes.bandId),
      common: phrases(
        TWIN_REVEAL.inCommon(slots('notes')),
        '{notes}',
        notesPhrase(notes),
      ),
    },
  }
}

/** "G3 to C6 · more than two octaves" */
export function rangeLine(match: TwinMatch): string {
  const { lowMidi, highMidi } = match.range
  return TWIN_REVEAL.rangeLine({
    low: noteName(lowMidi),
    high: noteName(highMidi),
    span: TWIN_REVEAL.spanInLine(spanKey(highMidi - lowMidi)),
  })
}
