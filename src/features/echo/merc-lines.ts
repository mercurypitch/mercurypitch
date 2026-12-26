// ============================================================
// Merc's lines for Echo: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running. Echo's lines name more than the note: `{nth}` is
// a note's place in the phrase (2 for the second), `{sung}` and `{target}`
// are notes ("C4"), `{landed}`, `{count}` and `{total}` are counts, and
// `{level}` is the level's name.
//
// Owner, 11 Oct 2026: plain words, one register. Each line says what the
// voice did (on the note, flat, sharp, another note) and what to do about
// it. No decoration, and nothing about the singer: the lines are about the
// sound.
//
// The words are in merc-lines.messages.ts, read in the app's language each
// time a line is said. Merc speaks English only: a line he says aloud is
// found by its id, which no language changes, so his English recording
// plays while his bubble shows the line translated, like a subtitle. A
// count or a note's place can change a sentence's words in a language, so
// each line reads its message with the fields it is said with (`write`):
// a count picks its form, a place its whole sentence. Echo is the one room
// whose lines do this today, so it is done here rather than in the room
// kit's room-lines.ts.

import type { LineValue, MercLine, RoomLines, } from '@/components/room-kit/room-lines'
import { createRoomLines, fillLine } from '@/components/room-kit/room-lines'
import { ECHO_MERC } from './merc-lines.messages'

export type EchoMoment =
  | 'intro'
  | 'routine'
  | 'introAny'
  | 'found'
  | 'early'
  | 'flatNote'
  | 'sharpNote'
  | 'otherNote'
  | 'slid'
  | 'silent'
  | 'phraseAll'
  | 'phraseSome'
  | 'lastAll'
  | 'lastSome'
  | 'replay'
  | 'resultAll'
  | 'resultLeapsFlat'
  | 'resultStepsSharp'
  | 'resultEnds'
  | 'result'
  | 'newBest'
  | 'again'
  | 'rest'
  | 'left'

/** What a line's placeholders become. */
export interface LineFields {
  readonly note?: string
  /** A note's place in its phrase, from 1: 2 is the second (echo-run.ts). */
  readonly nth?: number
  readonly sung?: string
  readonly target?: string
  readonly landed?: number
  readonly count?: number
  readonly total?: number
  readonly level?: string
}

/**
 * One of Merc's lines: its id, its words as written (`text`, each field
 * left as its `{name}`), and its words for the fields it is said with.
 */
export interface EchoLine extends MercLine {
  write(fields: LineFields): string
}

/** A field's value, or its `{name}` as written while it has none. */
function field(fields: LineFields, name: keyof LineFields): LineValue {
  return fields[name] ?? `{${name}}`
}

/** The count that picks a counted line's form; none counts as "other". */
function counted(count: number | undefined): number {
  return count ?? Number.NaN
}

/** The places a line names whole; a later one is `other`, by its number. */
const PLACES = ['1', '2', '3', '4', '5', '6'] as const

/** The case of a line that names a note by its place in the phrase. */
function placeOf(nth: number | undefined): (typeof PLACES)[number] | 'other' {
  return nth === undefined ? 'other' : (PLACES[nth - 1] ?? 'other')
}

/** A line whose words are read from its message each time it is said. */
function line(id: string, words: (fields: LineFields) => string): EchoLine {
  return {
    id,
    write: words,
    get text() {
      return words({})
    },
  }
}

export const ECHO_LINES: Readonly<Record<EchoMoment, readonly EchoLine[]>> = {
  intro: [
    line('intro-first', () => ECHO_MERC.introFirst),
    line('intro-listen', () => ECHO_MERC.introListen),
  ],
  // In the Warm-up: the storyboard's cue, one line every time.
  routine: [line('routine-first', () => ECHO_MERC.introFirst)],
  // No root yet: the singer's own note starts the phrases.
  introAny: [
    line('any-easy', () => ECHO_MERC.anyEasy),
    line('any-start', () => ECHO_MERC.anyStart),
  ],
  found: [
    line('found-first', (f) =>
      ECHO_MERC.foundFirst({ note: field(f, 'note') }),
    ),
    line('found-from', (f) => ECHO_MERC.foundFrom({ note: field(f, 'note') })),
  ],
  // Singing while Merc still sings: his voice is all the mic would hear.
  early: [
    line('early-last', () => ECHO_MERC.earlyLast),
    line('early-finish', () => ECHO_MERC.earlyFinish),
  ],
  flatNote: [
    line('flat-lift', (f) =>
      ECHO_MERC.flatLift(placeOf(f.nth), { nth: field(f, 'nth') }),
    ),
    line('flat-up', (f) =>
      ECHO_MERC.flatUp(placeOf(f.nth), { nth: field(f, 'nth') }),
    ),
  ],
  sharpNote: [
    line('sharp-ease', (f) =>
      ECHO_MERC.sharpEase(placeOf(f.nth), { nth: field(f, 'nth') }),
    ),
    line('sharp-down', (f) =>
      ECHO_MERC.sharpDown(placeOf(f.nth), { nth: field(f, 'nth') }),
    ),
  ],
  otherNote: [
    line('other-was', (f) =>
      ECHO_MERC.otherWas({
        sung: field(f, 'sung'),
        target: field(f, 'target'),
      }),
    ),
    line('other-landed', (f) =>
      ECHO_MERC.otherLanded({
        sung: field(f, 'sung'),
        target: field(f, 'target'),
      }),
    ),
  ],
  slid: [
    line('slid-land', () => ECHO_MERC.slidLand),
    line('slid-stay', () => ECHO_MERC.slidStay),
  ],
  silent: [
    line('silent-after', () => ECHO_MERC.silentAfter),
    line('silent-turn', () => ECHO_MERC.silentTurn),
  ],
  phraseAll: [
    line('all-count', (f) =>
      ECHO_MERC.allCount(counted(f.count), { n: field(f, 'count') }),
    ),
    line('all-pitch', () => ECHO_MERC.allPitch),
  ],
  phraseSome: [
    line('some-next', (f) =>
      ECHO_MERC.someNext(counted(f.count), {
        n: field(f, 'count'),
        landed: field(f, 'landed'),
      }),
    ),
    line('some-on', (f) =>
      ECHO_MERC.someOn(counted(f.count), {
        n: field(f, 'count'),
        landed: field(f, 'landed'),
      }),
    ),
  ],
  // The run's last phrase: the result comes next, so no line names another.
  // The words are the result's, with this phrase's own counts.
  lastAll: [
    line('last-all', (f) =>
      ECHO_MERC.resultAll(counted(f.count), { n: field(f, 'count') }),
    ),
  ],
  lastSome: [
    line('last-some', (f) =>
      ECHO_MERC.resultOn(counted(f.count), {
        n: field(f, 'count'),
        landed: field(f, 'landed'),
      }),
    ),
  ],
  replay: [
    line('replay-once', () => ECHO_MERC.replayOnce),
    line('replay-again', () => ECHO_MERC.replayAgain),
  ],
  resultAll: [
    line('result-all', (f) =>
      ECHO_MERC.resultAll(counted(f.total), { n: field(f, 'total') }),
    ),
    line('result-every', (f) =>
      ECHO_MERC.resultEvery(counted(f.total), { n: field(f, 'total') }),
    ),
  ],
  resultLeapsFlat: [line('leaps-flat', () => ECHO_MERC.leapsFlat)],
  resultStepsSharp: [line('steps-sharp', () => ECHO_MERC.stepsSharp)],
  resultEnds: [line('ends-slipped', () => ECHO_MERC.endsSlipped)],
  result: [
    line('result-on', (f) =>
      ECHO_MERC.resultOn(counted(f.total), {
        n: field(f, 'total'),
        landed: field(f, 'landed'),
      }),
    ),
    line('result-stars', (f) =>
      ECHO_MERC.resultStars(counted(f.total), {
        n: field(f, 'total'),
        landed: field(f, 'landed'),
      }),
    ),
  ],
  newBest: [
    line('best-level', (f) =>
      ECHO_MERC.bestLevel(counted(f.total), {
        n: field(f, 'total'),
        landed: field(f, 'landed'),
        level: field(f, 'level'),
      }),
    ),
  ],
  again: [
    line('again-new', () => ECHO_MERC.againNew),
    line('again-fresh', () => ECHO_MERC.againFresh),
  ],
  rest: [line('rest-off', () => ECHO_MERC.restOff)],
  left: [line('left-stopped', () => ECHO_MERC.leftStopped)],
}

/** The lines with every placeholder filled in (the room kit's fillLine). */
export const fillFields: (text: string, fields: LineFields) => string = fillLine

export type EchoLines = RoomLines<EchoMoment, LineFields>

/**
 * Merc's next line for a moment, never the same one twice running: the room
 * kit picks it (room-lines.ts), and the line writes its words for the
 * fields it is said with.
 */
export function createEchoLines(random: () => number = Math.random): EchoLines {
  const picks = createRoomLines<EchoMoment, LineFields>(ECHO_LINES, random)
  const said = (moment: EchoMoment, fields: LineFields = {}): MercLine => {
    const { id } = picks.line(moment)
    const picked = ECHO_LINES[moment].find((each) => each.id === id)
    return { id, text: picked === undefined ? '' : picked.write(fields) }
  }
  return { next: (moment, fields) => said(moment, fields).text, line: said }
}
