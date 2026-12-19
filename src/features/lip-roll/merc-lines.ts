// ============================================================
// Merc's lines for Lip roll: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running, and fills its fields (GlideLineFields): `{note}`
// is a note ("G3"), `{top}` a wave's top note ("G3"),
// `{pct}` a share ("88%").
//
// DESIGN-lip-roll.md 5 drafts them; the owner's rule for every room's
// lines holds (11 Oct 2026): plain words, one register, each line says
// what the voice did and what to do about it. The app follows the pitch,
// not the lips, so no line claims to hear the buzz. Merc speaks between
// waves only, never while the singer rides one.
//
// The words are in merc-lines.messages.ts, read in the app's language each
// time a line is picked. Merc speaks English only: a line he says aloud is
// found by its id, which no language changes, so his English recording
// plays while his bubble shows the line translated, like a subtitle.

import type { GlideLines } from '@/components/room-kit/glide/glide-room-contract'
import type { LineTable, MercLine } from '@/components/room-kit/room-lines'
import { createRoomLines } from '@/components/room-kit/room-lines'
import { LIP_ROLL_MERC } from './merc-lines.messages'

export type LipMoment =
  | 'intro'
  | 'routine'
  | 'introAny'
  | 'found'
  | 'listen'
  | 'onPath'
  | 'waveClean'
  | 'behind'
  | 'ahead'
  | 'shortTop'
  | 'pastTop'
  | 'jump'
  | 'break'
  | 'breath'
  | 'tip'
  | 'resultClean'
  | 'resultFlip'
  | 'resultBreaks'
  | 'tipOo'
  | 'resultShort'
  | 'result'
  | 'newBest'
  | 'again'
  | 'rest'
  | 'left'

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
 * The lines with fields are read with each field left as written, for the
 * room kit to fill as the line is said (room-lines.ts fillLine).
 */
const NOTE = { note: '{note}' } as const
const TOP = { top: '{top}' } as const
const PCT = { pct: '{pct}' } as const

export const LIP_LINES: LineTable<LipMoment> = {
  // The scene names each wave's top, so the opening lines leave it out
  // and Merc can say them aloud (merc-spoken.ts).
  intro: [
    line('intro-roll', () => LIP_ROLL_MERC.introRoll),
    line('intro-follow', () => LIP_ROLL_MERC.introFollow),
  ],
  // In the Warm-up: the storyboard's cue, the intro in fewer words.
  routine: [line('routine-roll', () => LIP_ROLL_MERC.routineRoll)],
  // No voiceprint and no note kept: the singer's own note sets the waves.
  introAny: [line('any-set', () => LIP_ROLL_MERC.anySet)],
  found: [line('found-start', () => LIP_ROLL_MERC.foundStart(NOTE))],
  // The count-in: the root's tone, then the first wave rolls in.
  listen: [
    line('listen-reach', () => LIP_ROLL_MERC.listenReach(NOTE)),
    line('listen-ride', () => LIP_ROLL_MERC.listenRide(NOTE)),
  ],
  onPath: [line('on-air', () => LIP_ROLL_MERC.onAir)],
  waveClean: [
    line('clean-lit', () => LIP_ROLL_MERC.cleanLit),
    line('clean-breaks', () => LIP_ROLL_MERC.cleanBreaks),
  ],
  behind: [line('behind', () => LIP_ROLL_MERC.behind)],
  ahead: [line('ahead', () => LIP_ROLL_MERC.ahead)],
  shortTop: [line('short-top', () => LIP_ROLL_MERC.shortTop(TOP))],
  pastTop: [line('past-top', () => LIP_ROLL_MERC.pastTop(TOP))],
  jump: [line('jump', () => LIP_ROLL_MERC.jump(NOTE))],
  break: [line('break', () => LIP_ROLL_MERC.break(NOTE))],
  breath: [line('breath', () => LIP_ROLL_MERC.breath(NOTE))],
  // A wave with no voice on it.
  tip: [line('tip-cheeks', () => LIP_ROLL_MERC.tipCheeks)],
  resultClean: [line('result-clean', () => LIP_ROLL_MERC.resultClean)],
  resultFlip: [line('result-flip', () => LIP_ROLL_MERC.resultFlip(NOTE))],
  resultBreaks: [line('result-breaks', () => LIP_ROLL_MERC.resultBreaks(NOTE))],
  // A take whose voice kept stopping: three breaks or more.
  tipOo: [line('tip-oo', () => LIP_ROLL_MERC.tipOo)],
  resultShort: [line('result-short', () => LIP_ROLL_MERC.resultShort)],
  result: [line('result', () => LIP_ROLL_MERC.result(PCT))],
  newBest: [line('new-best', () => LIP_ROLL_MERC.newBest(PCT))],
  again: [line('again', () => LIP_ROLL_MERC.again)],
  rest: [line('rest-off', () => LIP_ROLL_MERC.restOff)],
  left: [line('left-stopped', () => LIP_ROLL_MERC.leftStopped)],
}

export type LipLines = GlideLines<LipMoment>

export function createLipLines(random: () => number = Math.random): LipLines {
  return createRoomLines(LIP_LINES, random)
}
