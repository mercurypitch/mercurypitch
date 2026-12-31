// ============================================================
// Merc's lines for Leap: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running, and fills its fields: `{leap}` is the leap's
// name ("Up a fifth"), `{size}` its size alone ("fifth"), `{song}` the
// song that opens on it ("Twinkle, Twinkle"), `{from}` and `{note}` Merc's
// note and the target ("G3", "D4"); `way`, up or down, picks the missed
// line's words.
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
// Merc names the leap as he calls it, and speaks between leaps, never
// while the singer sings.

import { createFieldLines } from '@/components/room-kit/field-lines'
import type { LineTable, MercLine } from '@/components/room-kit/room-lines'
import { LEAP_MERC } from './merc-lines.messages'

export type LeapMoment =
  | 'intro'
  | 'introMatch'
  | 'call'
  | 'callMatch'
  | 'callPlain'
  | 'landed'
  | 'landedLast'
  | 'landedSong'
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

export interface LeapLineFields {
  readonly leap?: string
  readonly size?: string
  readonly song?: string
  readonly from?: string
  readonly note?: string
  /** The leap's way from his note: `up` or `down`. */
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
 * The lines are read with their fields left as written, for the room kit
 * to fill as the line is said (room-lines.ts fillLine).
 */
const NAMED = { leap: '{leap}' } as const
const NAMED_SONG = { leap: '{leap}', song: '{song}' } as const
const PAIR = { from: '{from}', note: '{note}' } as const

/** The table over the fields of the line being drawn: `way` picks a missed line's words. */
function leapLines(fields: () => LeapLineFields): LineTable<LeapMoment> {
  const way = (): 'up' | 'down' => (fields().way === 'down' ? 'down' : 'up')
  return {
    intro: [
      line('intro-ledges', () => LEAP_MERC.introLedges),
      line('intro-lantern', () => LEAP_MERC.introLantern),
    ],
    // Learning: Merc sings both notes, and the singer matches them.
    introMatch: [line('match-both', () => LEAP_MERC.introMatch)],
    call: [line('call-song', () => LEAP_MERC.callSong(NAMED_SONG))],
    callMatch: [line('match-song', () => LEAP_MERC.callMatch(NAMED_SONG))],
    callPlain: [line('plain-note', () => LEAP_MERC.callPlain(NAMED))],
    landed: [
      line('landed-on', () => LEAP_MERC.landedOn({ note: '{note}' })),
      line('landed-leap', () => LEAP_MERC.landedLeap({ size: '{size}' })),
    ],
    // The run's last leap: the result comes next, so no line names another.
    landedLast: [
      line('landed-on', () => LEAP_MERC.landedOn({ note: '{note}' })),
    ],
    landedSong: [
      line('song-opens', () =>
        LEAP_MERC.songOpens({ size: '{size}', song: '{song}' }),
      ),
      line('song-landed', () => LEAP_MERC.songLanded({ song: '{song}' })),
    ],
    missed: [line('missed-listen', () => LEAP_MERC.missedListen(way(), PAIR))],
    missedShort: [line('short-of', () => LEAP_MERC.shortOf(way(), PAIR))],
    missedOver: [line('over-past', () => LEAP_MERC.overPast(way(), PAIR))],
    missedSilent: [
      line('silent-leap', () => LEAP_MERC.silentLeap(way(), PAIR)),
    ],
    resultAll: [line('all-landed', () => LEAP_MERC.allLanded)],
    // At the last level there is no next one to try.
    resultAllLast: [line('all-landed-last', () => LEAP_MERC.allLandedLast)],
    resultMost: [line('most-landed', () => LEAP_MERC.mostLanded)],
    resultSome: [line('some-landed', () => LEAP_MERC.someLanded)],
    resultNone: [line('none-learning', () => LEAP_MERC.noneLearning)],
    newBest: [line('best-new', () => LEAP_MERC.bestNew)],
    silentRun: [line('silent-run', () => LEAP_MERC.silentRun)],
  }
}

/** Every line, read as it is drawn; a missed line's words as up. */
export const LEAP_LINES: LineTable<LeapMoment> = leapLines(() => ({}))

export function createLeapLines(random: () => number = Math.random) {
  return createFieldLines<LeapMoment, LeapLineFields>(leapLines, random)
}
