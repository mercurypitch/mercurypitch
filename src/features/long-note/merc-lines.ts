// ============================================================
// Merc's lines for Long note — one table, easy to swap
// ============================================================
//
// Owner, 9 Oct 2026: Merc's lines live in one place and change in one file.
// Every moment has a few variants, and the room kit's room-lines.ts never
// says the same line twice in a row for a moment. `{note}` becomes the
// target ("A3"), the room's one field: `next(moment, { note })`.
//
// Owner, 11 Oct 2026: plain words, one register. Each line says what the
// voice is doing (on the note, a little sharp, flat, steady, off the note)
// and what to do about it (come down a touch, lift a little). Merc stays
// warm but never decorates: no glass, glow or pouring light. No "wrong",
// "failed" or "bad" either; the lines are about the sound, never the singer.
//
// Review of the levels, 12 Oct 2026: a level sets how steady the lantern's
// top asks a voice to be, and at Learning a natural vibrato (a steadiness
// of about 44) fills it. So the light is no sign of a steady voice, and only
// the STEADY_CLAIMS lines call a voice steady: the chip says them by the
// steadiness itself (STEADY_WORDS, chip-follower.ts), the same at every
// level. Past the goal the lines say what the top did and the one fix.
//
// The words are in merc-lines.messages.ts, read in the app's language each
// time a line is picked. Merc speaks English only: a line he says aloud is
// found by its id, which no language changes, so his English recording
// plays while his bubble shows the line translated, like a subtitle.

import type { LineTable, MercLine, RoomLines, } from '@/components/room-kit/room-lines'
import { createRoomLines, fillLine } from '@/components/room-kit/room-lines'
import { LONG_NOTE_MERC } from './merc-lines.messages'

export type LongNoteMoment =
  | 'intro'
  | 'routine'
  | 'introAny'
  | 'listen'
  | 'found'
  | 'lock'
  | 'steady'
  | 'driftSharp'
  | 'driftFlat'
  | 'break'
  | 'full'
  | 'topSteady'
  | 'topFilling'
  | 'topStalled'
  | 'brim'
  | 'newBest'
  | 'result'
  | 'resultLonger'
  | 'resultSteadier'
  | 'resultBrim'
  | 'missed'
  | 'again'
  | 'sleep'
  | 'sleepAny'
  | 'rest'
  | 'left'

/**
 * The moments whose lines call the voice steady. The chip says them only
 * while the voice's steadiness is STEADY_WORDS or more (chip-follower.ts),
 * whatever the level; no other line uses the word.
 */
export const STEADY_CLAIMS: ReadonlySet<LongNoteMoment> =
  new Set<LongNoteMoment>(['steady', 'topSteady'])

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

export const MERC_LINES: LineTable<LongNoteMoment> = {
  // The opening lines leave the note to the stage's tag and the picker,
  // which name it, so Merc can say them aloud (merc-spoken.ts).
  intro: [
    line('intro-breathe', () => LONG_NOTE_MERC.introBreathe),
    line('intro-easy', () => LONG_NOTE_MERC.introEasy),
    line('intro-fills', () => LONG_NOTE_MERC.introFills),
  ],
  // In the Warm-up: the storyboard's cue, one line every time.
  routine: [line('routine-breathe', () => LONG_NOTE_MERC.introBreathe)],
  // No note yet: the singer picks one by singing it.
  introAny: [
    line('any-easy', () => LONG_NOTE_MERC.anyEasy),
    line('any-follow', () => LONG_NOTE_MERC.anyFollow),
  ],
  listen: [
    line('listen-ready', () => LONG_NOTE_MERC.listenReady),
    line('listen-breathe', () => LONG_NOTE_MERC.listenBreathe(NOTE)),
  ],
  // On the note: the first lock, and every lock after a break.
  lock: [
    line('lock-hold', () => LONG_NOTE_MERC.lockHold(NOTE)),
    line('lock-right', () => LONG_NOTE_MERC.lockRight(NOTE)),
  ],
  // The singer's own note, named as Merc catches it.
  found: [
    line('found-hold', () => LONG_NOTE_MERC.foundHold(NOTE)),
    line('found-there', () => LONG_NOTE_MERC.foundThere(NOTE)),
  ],
  // On the note a while, and steady by the steadiness itself.
  steady: [
    line('steady-keep', () => LONG_NOTE_MERC.steadyKeep),
    line('steady-nice', () => LONG_NOTE_MERC.steadyNice),
  ],
  driftSharp: [
    line('sharp-touch', () => LONG_NOTE_MERC.sharpTouch),
    line('sharp-ease', () => LONG_NOTE_MERC.sharpEase),
  ],
  driftFlat: [
    line('flat-touch', () => LONG_NOTE_MERC.flatTouch),
    line('flat-lift', () => LONG_NOTE_MERC.flatLift),
  ],
  // A semitone or more away, or back from a gap off the note.
  break: [line('break-off', () => LONG_NOTE_MERC.breakOff(NOTE))],
  // The goal: 12 seconds on the note fill the lantern halfway. Past it
  // the top fills as far as the voice's steadiness since the goal lets
  // it at the singer's level (the hold engine's stretch).
  full: [
    line('full-keep-going', () => LONG_NOTE_MERC.fullKeepGoing),
    line('full-halfway', () => LONG_NOTE_MERC.fullHalfway),
  ],
  // Past the goal, on the note, the top filling: a steady voice's lines
  // (STEADY_CLAIMS), and any other voice's.
  topSteady: [
    line('top-steady', () => LONG_NOTE_MERC.topSteady),
    line('top-rising', () => LONG_NOTE_MERC.topRising),
  ],
  topFilling: [
    line('top-filling', () => LONG_NOTE_MERC.topFilling),
    line('top-stay', () => LONG_NOTE_MERC.topStay),
  ],
  // The top has filled as far as this steadiness lets it at the level.
  topStalled: [
    line('top-steadier', () => LONG_NOTE_MERC.topSteadier),
    line('top-still', () => LONG_NOTE_MERC.topStill),
  ],
  // The top is full too.
  brim: [
    line('brim-let-go', () => LONG_NOTE_MERC.brimLetGo),
    line('brim-go', () => LONG_NOTE_MERC.brimGo),
  ],
  newBest: [
    line('best-note', () => LONG_NOTE_MERC.bestNote(NOTE)),
    line('best-longest', () => LONG_NOTE_MERC.bestLongest(NOTE)),
  ],
  result: [
    line('result-again', () => LONG_NOTE_MERC.resultAgain),
    line('result-twelve', () => LONG_NOTE_MERC.resultTwelve),
  ],
  // Past the goal and short of the brim, the take says why. Steady
  // enough for the brim at this level, but the note ended first:
  resultLonger: [
    line('result-longer', () => LONG_NOTE_MERC.resultLonger(NOTE)),
    line('result-hold-longer', () => LONG_NOTE_MERC.resultHoldLonger(NOTE)),
  ],
  // or not steady enough for it, however long the note went on.
  resultSteadier: [
    line('result-steadier', () => LONG_NOTE_MERC.resultSteadier(NOTE)),
    line('result-stiller', () => LONG_NOTE_MERC.resultStiller(NOTE)),
  ],
  // The top filled as well.
  resultBrim: [
    line('result-brim-on', () => LONG_NOTE_MERC.resultBrimOn(NOTE)),
    line('result-top', () => LONG_NOTE_MERC.resultTop(NOTE)),
  ],
  // The take ended without ever finding the note; the mic is closed.
  missed: [
    line('missed-hear', () => LONG_NOTE_MERC.missedHear(NOTE)),
    line('missed-never', () => LONG_NOTE_MERC.missedNever(NOTE)),
  ],
  again: [
    line('again-fresh', () => LONG_NOTE_MERC.againFresh),
    line('again-two', () => LONG_NOTE_MERC.againTwo),
  ],
  sleep: [line('sleep-wake', () => LONG_NOTE_MERC.sleepWake(NOTE))],
  sleepAny: [line('sleep-any', () => LONG_NOTE_MERC.sleepAny)],
  // A minute with no voice: the mic closed, the room is back at rest.
  rest: [
    line('rest-quiet', () => LONG_NOTE_MERC.restQuiet),
    line('rest-again', () => LONG_NOTE_MERC.restAgain),
  ],
  // The singer left the app mid-hold: the take was dropped, nothing kept.
  left: [line('left-stopped', () => LONG_NOTE_MERC.leftStopped)],
}

/** A centre this far off the note is on another one: off, not sharp. */
const OFF_NOTE_CENTS = 95

/**
 * The line for a voice off the band, by the hold engine's smoothed centre
 * (the same one the trace turns amber on): which way it is off, or off the
 * note altogether when it sits a semitone or more away. The engine clamps
 * readings to 100 cents, so a centre near that is another note.
 */
export function offMoment(
  needleCents: number,
): 'driftSharp' | 'driftFlat' | 'break' {
  if (Math.abs(needleCents) >= OFF_NOTE_CENTS) return 'break'
  return needleCents > 0 ? 'driftSharp' : 'driftFlat'
}

/** `{note}` filled in: the one field Long note's lines have. */
export function fillNote(text: string, note: string): string {
  return fillLine(text, { note })
}

/** Merc's lines for Long note: the next for a moment, `{note}` filled in. */
export type MercLineSelector = RoomLines<LongNoteMoment, { note?: string }>

/** Merc's lines for Long note, from this table. */
export function createMercLineSelector(
  random: () => number = Math.random,
): MercLineSelector {
  return createRoomLines<LongNoteMoment, { note?: string }>(MERC_LINES, random)
}
