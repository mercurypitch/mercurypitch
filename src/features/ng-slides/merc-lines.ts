// ============================================================
// Merc's lines for Ng slides: one table, easy to swap
// ============================================================
//
// The room kit's room-lines.ts picks the next line for a moment, never the
// same one twice running, and fills its fields (GlideLineFields): `{note}`
// is a note ("A2"), `{top}` a slide's top note ("E3"),
// `{pct}` a share ("84%").
//
// DESIGN-ng-slides.md 5 drafts them; the owner's rule for every room's
// lines holds (11 Oct 2026): plain words, one register, each line says
// what the voice did and what to do about it. Merc speaks between slides
// only, never while the singer slides.
//
// The words are in merc-lines.messages.ts, read in the app's language each
// time a line is picked. Merc speaks English only: a line he says aloud is
// found by its id, which no language changes, so his English recording
// plays while his bubble shows the line translated, like a subtitle.

import type { GlideLines } from '@/components/room-kit/glide/glide-room-contract'
import type { LineTable, MercLine } from '@/components/room-kit/room-lines'
import { createRoomLines } from '@/components/room-kit/room-lines'
import { NG_SLIDES_MERC } from './merc-lines.messages'

export type NgMoment =
  | 'intro'
  | 'routine'
  | 'introAny'
  | 'found'
  | 'listen'
  | 'onPath'
  | 'behind'
  | 'ahead'
  | 'topFlat'
  | 'topSharp'
  | 'jump'
  | 'break'
  | 'breath'
  | 'silent'
  | 'archClean'
  | 'resultClean'
  | 'resultFlip'
  | 'resultTopsFlat'
  | 'resultLate'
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

export const NG_LINES: LineTable<NgMoment> = {
  // The scene names the root and each slide's top, so the opening lines
  // leave them out and Merc can say them aloud (merc-spoken.ts).
  intro: [
    line('intro-sing', () => NG_SLIDES_MERC.introSing),
    line('intro-follow', () => NG_SLIDES_MERC.introFollow),
  ],
  // In the Warm-up: the storyboard's cue, the intro in fewer words.
  routine: [line('routine-slide', () => NG_SLIDES_MERC.routineSlide)],
  // No voiceprint and no note kept: the singer's own note fits the slides.
  introAny: [line('any-build', () => NG_SLIDES_MERC.anyBuild)],
  found: [line('found-start', () => NG_SLIDES_MERC.foundStart(NOTE))],
  // The count-in: the root's tone, then the first arch rolls in.
  listen: [
    line('listen-reach', () => NG_SLIDES_MERC.listenReach(NOTE)),
    line('listen-start', () => NG_SLIDES_MERC.listenStart(NOTE)),
  ],
  onPath: [line('on-keep', () => NG_SLIDES_MERC.onKeep)],
  behind: [line('behind', () => NG_SLIDES_MERC.behind)],
  ahead: [line('ahead', () => NG_SLIDES_MERC.ahead)],
  topFlat: [line('top-flat', () => NG_SLIDES_MERC.topFlat(TOP))],
  topSharp: [line('top-sharp', () => NG_SLIDES_MERC.topSharp(TOP))],
  jump: [line('jump', () => NG_SLIDES_MERC.jump(NOTE))],
  break: [line('break', () => NG_SLIDES_MERC.break)],
  breath: [line('breath', () => NG_SLIDES_MERC.breath(NOTE))],
  silent: [line('silent', () => NG_SLIDES_MERC.silent(NOTE))],
  archClean: [
    line('clean-smooth', () => NG_SLIDES_MERC.cleanSmooth),
    line('clean-jumps', () => NG_SLIDES_MERC.cleanJumps),
  ],
  resultClean: [line('result-clean', () => NG_SLIDES_MERC.resultClean)],
  resultFlip: [line('result-flip', () => NG_SLIDES_MERC.resultFlip(NOTE))],
  resultTopsFlat: [line('result-tops', () => NG_SLIDES_MERC.resultTops)],
  resultLate: [line('result-late', () => NG_SLIDES_MERC.resultLate)],
  result: [line('result', () => NG_SLIDES_MERC.result(PCT))],
  newBest: [line('new-best', () => NG_SLIDES_MERC.newBest(PCT))],
  again: [line('again', () => NG_SLIDES_MERC.again)],
  rest: [line('rest-off', () => NG_SLIDES_MERC.restOff)],
  left: [line('left-stopped', () => NG_SLIDES_MERC.leftStopped)],
}

export type NgLines = GlideLines<NgMoment>

export function createNgLines(random: () => number = Math.random): NgLines {
  return createRoomLines(NG_LINES, random)
}
