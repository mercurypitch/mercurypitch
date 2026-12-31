// ============================================================
// Merc's lines for Home note: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running, and fills its fields: `{note}` is home's name
// ("D4").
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
import { HOME_NOTE_MERC } from './merc-lines.messages'

export type HomeMoment =
  | 'intro'
  | 'introMatch'
  | 'landed'
  | 'landedLast'
  | 'landedQuick'
  | 'missed'
  | 'missedSilent'
  | 'resultAll'
  | 'resultAllLast'
  | 'resultMost'
  | 'resultSome'
  | 'resultNone'
  | 'newBest'
  | 'silentRun'

export interface HomeLineFields {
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

export const HOME_LINES: LineTable<HomeMoment> = {
  intro: [
    line('intro-feels', () => HOME_NOTE_MERC.introFeels),
    line('intro-karaoke', () => HOME_NOTE_MERC.introKaraoke),
  ],
  // Learning: Merc sings home after the band, and the singer matches it.
  introMatch: [line('match-after', () => HOME_NOTE_MERC.introMatch)],
  landed: [
    line('landed-home', () => HOME_NOTE_MERC.landedHome),
    line('landed-there', () => HOME_NOTE_MERC.landedThere),
  ],
  // The run's last key: the result comes next, so no line names another key.
  landedLast: [line('landed-home', () => HOME_NOTE_MERC.landedHome)],
  landedQuick: [
    line('quick-straight', () => HOME_NOTE_MERC.quickStraight),
    line('quick-ear', () => HOME_NOTE_MERC.quickEar),
  ],
  missed: [
    line('missed-here', () => HOME_NOTE_MERC.missedHere(NOTE)),
    line('missed-close', () => HOME_NOTE_MERC.missedClose(NOTE)),
  ],
  missedSilent: [line('silent-sing', () => HOME_NOTE_MERC.silentSing(NOTE))],
  resultAll: [line('all-home', () => HOME_NOTE_MERC.allHome)],
  // At the last level there is no next one to try.
  resultAllLast: [line('all-home-last', () => HOME_NOTE_MERC.allHomeLast)],
  resultMost: [line('most-home', () => HOME_NOTE_MERC.mostHome)],
  resultSome: [line('some-home', () => HOME_NOTE_MERC.someHome)],
  resultNone: [line('none-learning', () => HOME_NOTE_MERC.noneLearning)],
  newBest: [line('best-new', () => HOME_NOTE_MERC.bestNew)],
  silentRun: [line('silent-run', () => HOME_NOTE_MERC.silentRun)],
}

export function createHomeLines(random: () => number = Math.random) {
  return createRoomLines<HomeMoment, HomeLineFields>(HOME_LINES, random)
}
