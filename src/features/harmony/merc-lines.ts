// ============================================================
// Merc's lines for Harmony: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running, and fills its fields: `{from}` is Merc's note
// and `{note}` the harmony's at the note that missed ("B3", "D4"); `way`,
// above or below, picks the missed line's words.
//
// A result's counts are on its card, so the result lines leave them out:
// each says what the run asks of the singer next, in words Merc can say
// aloud from a recording (room-kit merc-speech.ts).
//
// The words are in merc-lines.messages.ts, read in the app's language each
// time a line is picked. Merc speaks English only: a line he says aloud is
// found by its id, which no language changes, so his English recording
// plays while his bubble shows the line translated, like a subtitle. A
// missed line's words depend on `way`, so it is a select whose case the
// field picks as the line is drawn (room-kit field-lines.ts).
//
// The owner's rule for every room's lines holds (11 Oct 2026): plain words,
// one register, each line says what the voice did and what to do about it.
// Merc speaks before a line and between lines, and says nothing while the
// singer sings, alone or with him.

import { createFieldLines } from '@/components/room-kit/field-lines'
import type { LineTable, MercLine } from '@/components/room-kit/room-lines'
import { HARMONY_MERC } from './merc-lines.messages'

export type HarmonyMoment =
  | 'intro'
  | 'introBoth'
  | 'introTogether'
  | 'introBothTogether'
  | 'call'
  | 'callBoth'
  | 'callBelow'
  | 'callTogether'
  | 'callBothTogether'
  | 'landed'
  | 'landedLast'
  | 'landedBelow'
  | 'missed'
  | 'missedShort'
  | 'missedOver'
  | 'missedSilent'
  | 'resultAll'
  | 'resultAllLast'
  | 'resultMost'
  | 'resultSome'
  | 'resultNone'
  | 'newBest'
  | 'silentRun'

export interface HarmonyLineFields {
  readonly from?: string
  readonly note?: string
  /** Where the harmony sits from his line: `above` or `below`. */
  readonly way?: string
}

/**
 * A line whose words are read from its message each time it is picked, so
 * its bubble shows it in the app's language; its id, which names its
 * recording, is the same in every language.
 */
function line(id: string, text: () => string): MercLine {
  return {
    id,
    get text() {
      return text()
    },
  }
}

/**
 * The missed lines are read with their notes left as written, for the room
 * kit to fill as the line is said (room-lines.ts fillLine).
 */
const PAIR = { from: '{from}', note: '{note}' } as const

/** The table over the fields of the line being drawn: `way` picks a missed line's words. */
function harmonyLines(
  fields: () => HarmonyLineFields,
): LineTable<HarmonyMoment> {
  const way = (): 'above' | 'below' =>
    fields().way === 'below' ? 'below' : 'above'
  return {
    intro: [
      line('intro-third', () => HARMONY_MERC.introThird),
      line('intro-lamps', () => HARMONY_MERC.introLamps),
    ],
    // Learning: Merc sings the harmony too, before the singer's turn.
    introBoth: [line('both-first', () => HARMONY_MERC.introBoth)],
    introTogether: [line('together-first', () => HARMONY_MERC.introTogether)],
    // Learning, together: the harmony first from him, then both voices.
    introBothTogether: [
      line('both-together-first', () => HARMONY_MERC.introBothTogether),
    ],
    call: [line('call-first', () => HARMONY_MERC.callFirst)],
    callBoth: [line('call-both', () => HARMONY_MERC.callBoth)],
    callBelow: [line('call-below', () => HARMONY_MERC.callBelow)],
    callTogether: [line('call-together', () => HARMONY_MERC.callTogether)],
    callBothTogether: [
      line('call-both-together', () => HARMONY_MERC.callBothTogether),
    ],
    landed: [
      line('landed-harmony', () => HARMONY_MERC.landedHarmony),
      line('landed-third', () => HARMONY_MERC.landedThird),
    ],
    // The run's last line: the result comes next, so nothing names another.
    landedLast: [line('landed-third', () => HARMONY_MERC.landedThird)],
    landedBelow: [line('landed-below', () => HARMONY_MERC.landedBelow)],
    missed: [
      line('missed-listen', () => HARMONY_MERC.missedListen(way(), PAIR)),
    ],
    missedShort: [line('short-of', () => HARMONY_MERC.shortOf(way(), PAIR))],
    missedOver: [line('over-past', () => HARMONY_MERC.overPast(way(), PAIR))],
    missedSilent: [
      line('silent-line', () => HARMONY_MERC.silentLine(way(), PAIR)),
    ],
    resultAll: [line('all-harmony', () => HARMONY_MERC.allHarmony)],
    // At the last level there is no next one to try.
    resultAllLast: [
      line('all-harmony-last', () => HARMONY_MERC.allHarmonyLast),
    ],
    resultMost: [line('most-harmony', () => HARMONY_MERC.mostHarmony)],
    resultSome: [line('some-harmony', () => HARMONY_MERC.someHarmony)],
    resultNone: [line('none-learning', () => HARMONY_MERC.noneLearning)],
    newBest: [line('best-new', () => HARMONY_MERC.bestNew)],
    silentRun: [line('silent-run', () => HARMONY_MERC.silentRun)],
  }
}

/** Every line, read as it is drawn; a missed line's words as above. */
export const HARMONY_LINES_TABLE: LineTable<HarmonyMoment> = harmonyLines(
  () => ({}),
)

export function createHarmonyLines(random: () => number = Math.random) {
  return createFieldLines<HarmonyMoment, HarmonyLineFields>(
    harmonyLines,
    random,
  )
}
