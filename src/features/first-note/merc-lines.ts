// ============================================================
// Merc's lines for First note: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running, and fills its fields: `{note}` is the entry's
// note ("E3").
//
// A result's counts are on its card, so the result lines leave them out:
// each says what the run asks of the singer next, in words Merc can say
// aloud from a recording (room-kit merc-speech.ts).
//
// The words are in merc-lines.messages.ts, read in the app's language each
// time a line is picked. Merc speaks English only: a line he says aloud is
// found by its id, which no language changes, so his English recording
// plays while his bubble shows the line translated, like a subtitle.
//
// The owner's rule for every room's lines holds (11 Oct 2026): plain words,
// one register, each line says what the voice did and what to do about it.
// Merc speaks between rounds only, never while the band plays or the
// singer sings.

import type { LineTable, MercLine } from '@/components/room-kit/room-lines'
import { createRoomLines } from '@/components/room-kit/room-lines'
import { FIRST_NOTE_MERC } from './merc-lines.messages'

export type FirstMoment =
  | 'intro'
  | 'introLine'
  | 'routine'
  | 'landedOnNote'
  | 'landed'
  | 'missed'
  | 'missedSilent'
  | 'songFailed'
  | 'resultAll'
  | 'resultMost'
  | 'resultSome'
  | 'resultNone'
  | 'newBest'
  | 'silentRun'

export interface FirstLineFields {
  readonly note?: string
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
 * The `{note}` lines are read with the field left as written, for the room
 * kit to fill as the line is said (room-lines.ts fillLine).
 */
const NOTE = { note: '{note}' } as const

export const FIRST_LINES: LineTable<FirstMoment> = {
  intro: [
    line('intro-stop', () => FIRST_NOTE_MERC.introStop),
    line('intro-entry', () => FIRST_NOTE_MERC.introEntry),
  ],
  // The Warm-up's cue (room-kit routine-stop.ts): the first opening line,
  // which holds at every level, and its take.
  routine: [line('routine-stop', () => FIRST_NOTE_MERC.introStop)],
  // Learning: the note's line is there from the start.
  introLine: [line('line-slide', () => FIRST_NOTE_MERC.introLine)],
  landedOnNote: [
    line('on-straight', () => FIRST_NOTE_MERC.onStraight),
    line('on-ear', () => FIRST_NOTE_MERC.onEar),
  ],
  landed: [
    line('found-there', () => FIRST_NOTE_MERC.foundThere),
    line('found-start', () => FIRST_NOTE_MERC.foundStart),
  ],
  missed: [
    line('missed-was', () => FIRST_NOTE_MERC.missedWas(NOTE)),
    line('missed-listen', () => FIRST_NOTE_MERC.missedListen(NOTE)),
  ],
  missedSilent: [line('silent-sing', () => FIRST_NOTE_MERC.silentSing(NOTE))],
  songFailed: [line('song-failed', () => FIRST_NOTE_MERC.songFailed)],
  resultAll: [line('all-on', () => FIRST_NOTE_MERC.allOn)],
  resultMost: [line('most-bar', () => FIRST_NOTE_MERC.mostBar)],
  resultSome: [line('some-hum', () => FIRST_NOTE_MERC.someHum)],
  resultNone: [line('none-learning', () => FIRST_NOTE_MERC.noneLearning)],
  newBest: [line('best-new', () => FIRST_NOTE_MERC.bestNew)],
  silentRun: [line('silent-run', () => FIRST_NOTE_MERC.silentRun)],
}

export function createFirstLines(random: () => number = Math.random) {
  return createRoomLines<FirstMoment, FirstLineFields>(FIRST_LINES, random)
}
