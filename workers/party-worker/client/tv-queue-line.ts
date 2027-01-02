// ============================================================
// Party TV queue line — what the queue shows of the party right now
// ============================================================

import type { PublicGuest, PublicItem } from '../src/protocol'
import type { LineUp, Scene } from './tv-queue-places'
import { EMPTY, FULL } from './tv-queue-places'
import type { TvView } from './tv-view'

export interface Show {
  line: LineUp
  /** The song has the whole screen. Everybody still goes where they belong. */
  isHidden: boolean
  /** Over whoever is on stage. */
  nowLabel: string
  /** Over the first in line. */
  nextLabel: string
  /** In the glass of whoever is called: the time until their song. */
  count: string
  /** As full as that glass is, or null for as it is. */
  called: number | null
  /** The phone of this song can't be reached. */
  isStuck(item: PublicItem): boolean
}

const SCENES: Partial<Record<TvView['screen'], Scene>> = {
  welcome: 'lobby',
  idle: 'lobby',
  waiting: 'call',
  intro: 'call',
  playing: 'song',
  score: 'score',
}

export function sceneOf(view: TvView): Scene {
  if (view.party === null) return 'none'

  return SCENES[view.screen] ?? 'none'
}

/** Those at the party who have no song in line, in the order they came. */
function withoutSong(
  guests: readonly PublicGuest[],
  queue: readonly PublicItem[],
): PublicGuest[] {
  const inLine: Record<string, boolean> = {}
  for (const { guestId, unassigned } of queue)
    if (unassigned !== true) inLine[guestId] = true
  return guests.filter(({ id, online }) => online && !inLine[id])
}

/** Who sings next, once the score has been shown. */
function nextAfter(view: TvView, isBarHidden: boolean): PublicItem | null {
  const card = view.after
  if (card === null || card.room === undefined || isBarHidden) return null
  return card.room.kind === 'waiting' ? null : (card.next ?? null)
}

export function lineOf(view: TvView, isBarHidden: boolean): LineUp {
  const scene = sceneOf(view)
  const { party, current, waiting, after } = view
  const line: LineUp = { scene, now: null, queue: [], guests: [], aside: null }
  if (party === null || scene === 'none') return line
  if (scene === 'lobby') {
    // Before the first OK the first song is on stage already, and waits there.
    const queue = party.current === null ? [] : [party.current]
    line.queue = queue.concat(party.queue)
    line.guests = withoutSong(party.guests, line.queue)
    return line
  }
  if (scene === 'score') {
    line.now = after === null ? null : after.item
    line.aside = nextAfter(view, isBarHidden)
    return line
  }
  line.now = waiting === null ? current : waiting.item
  line.queue = party.queue.filter(({ id }) => id !== line.now?.id)
  return line
}

/** The whole count, as INTRO_MS in tv.ts has it. */
const CALL_MS = 6000

/** As the countdown runs, so does the liquid; the last of it goes with the
 * last second. */
export const calledLevel = (leftMs: number): number =>
  0.02 +
  (FULL - 0.02) * Math.max(0, Math.min(1, (leftMs - 950) / (CALL_MS - 950)))

/** `isThen`: the stage itself says who is up next, and these come after. */
function nextLabelOf({ queue }: LineUp, isThen: boolean): string {
  const isRefused = queue.length > 0 && queue[0].arrival === 'refused'
  if (isRefused) return 'Waiting for YouTube'
  return isThen ? 'Then' : 'Up next'
}

export function showOf(view: TvView, isBarHidden: boolean): Show {
  const left = view.screen === 'intro' ? (view.introLeftMs ?? null) : null
  const seconds = left === null ? 0 : Math.max(1, Math.ceil(left / 1000))
  let called: number | null = null
  if (left !== null) called = calledLevel(left)
  else if (view.waiting !== null) called = view.waiting.share ?? EMPTY
  let nowLabel = view.paused ? 'Paused' : 'Now singing'
  if (view.stuck) nowLabel = 'Up now'
  const line = lineOf(view, isBarHidden)
  return {
    line,
    isHidden: line.scene === 'none' || (view.screen === 'playing' && view.wide),
    nowLabel,
    nextLabel: nextLabelOf(line, view.waiting !== null),
    count: left === null ? '' : `0:0${seconds}`,
    called,
    isStuck: view.isStuck,
  }
}
