// ============================================================
// What a picture of a song costs a TV — held here, so it can't creep back up
// ============================================================
//
// The whole stage as the TV page starts it, on a canvas that counts: a song
// with words and notes, somebody singing, their microphone's sign. A browser
// notes down each order a canvas gets and plays it all back once the page's
// turn is over; on a TV that is most of a picture's time, and every 51 orders
// cost it one more pass. Measured on 1 January 2027 in a TV's browser of 2020
// (Chromium 87): an image 0.008 ms, a text or a stroke 0.02 to 0.03.
//
// Before the stage was made lighter this song took 119 orders a picture, 16 of
// them texts, and measured nine lines anew for each.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import type { PartyStage } from '../client/stage-api'
import { stageSong } from './stage-song'

const WORDS = 'We carry the river over the silver morning'.split(' ')
/** A line every four seconds, with a note for each of its words. */
const LINES = Array.from({ length: 10 }, (_, line) => 4 + line * 4)
const SONG = stageSong({
  title: 'The river and the lantern',
  duration: 48,
  lines: LINES.map((startSec) => ({
    startSec,
    text: WORDS.join(' '),
    wordStartsSec: WORDS.map((_, n) => startSec + n * 0.4),
    wordEndsSec: WORDS.map((_, n) => startSec + n * 0.4 + 0.4),
  })),
  notes: LINES.flatMap((startSec) =>
    WORDS.map((_, n) => ({
      startSec: startSec + n * 0.4,
      endSec: startSec + n * 0.4 + 0.34,
      midi: 57 + ((n * 5) % 9),
    })),
  ),
})

let clock = 0
let nextFrame: ((time: number) => void) | null = null
let screen = recordingContext()
/** How many canvases of its own the stage has painted pictures on. */
let painted = 0

/** A canvas of the page's own, which the stage keeps its pictures on. */
const pictureCanvas = () => {
  const { ctx } = recordingContext()
  painted += 1
  return { key: 'picture', width: 0, height: 0, getContext: () => ctx }
}

beforeEach(() => {
  clock = 1_000_000
  nextFrame = null
  screen = recordingContext()
  painted = 0
  vi.spyOn(Date, 'now').mockImplementation(() => clock)
  vi.stubGlobal('window', {
    ...globalThis,
    innerWidth: 1920,
    innerHeight: 1080,
    devicePixelRatio: 1,
    getComputedStyle: () => ({ fontFamily: 'sans-serif' }),
  })
  vi.stubGlobal('document', {
    fonts: { load: async () => [] },
    createElement: pictureCanvas,
  })
  vi.stubGlobal('requestAnimationFrame', (frame: (time: number) => void) => {
    nextFrame = frame
    return 1
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function startStage(
  shown = { clientWidth: 1920, clientHeight: 1080 },
): Promise<PartyStage> {
  vi.resetModules()
  await import('./stage')
  const canvas = Object.assign(shown, {
    getContext: () => screen.ctx,
  }) as unknown as HTMLCanvasElement
  const stage = await window.PartyStage!.start(canvas, () => undefined)
  if (!stage.song(SONG, 'Ana', '#ff6bb0')) throw new Error('no such song')
  stage.listen(true)
  stage.micState?.('listening')
  return stage
}

/** Sings from `from` to `to`, in seconds, and gives each picture's cost. */
function sing(stage: PartyStage, from: number, to: number) {
  const pictures: { orders: number; texts: number; measured: number }[] = []
  for (let at = Math.round(from * 60); at < to * 60; at += 1) {
    const t = at / 60
    clock = 1_000_000 + t * 1000
    if (at % 3 === 0) {
      stage.frame(t, true, false, false)
      const sung = t - 0.16
      const note = SONG.notes.find(({ t0, t1 }) => sung >= t0 && sung < t1)
      const swing = 0.2 * Math.sin(t * 30)
      const midi = note === undefined ? 0 : note.midi + swing
      stage.hear(clock, midi, true, midi > 0 ? 0.6 : 0.05)
    }
    const before = {
      orders: screen.orders(),
      texts: screen.texts.length,
      measured: screen.measured(),
    }
    nextFrame?.(clock)
    pictures.push({
      orders: screen.orders() - before.orders,
      texts: screen.texts.length - before.texts,
      measured: screen.measured() - before.measured,
    })
  }
  return pictures
}

const mean = (of: readonly number[]): number =>
  of.reduce((sum, one) => sum + one, 0) / of.length

describe('a picture of a song that is being sung', () => {
  it('takes half the orders it once did, and next to no text', async () => {
    const stage = await startStage()
    sing(stage, 10, 14)
    const pictures = sing(stage, 14, 30)

    const orders = pictures.map((picture) => picture.orders)
    const texts = pictures.map((picture) => picture.texts)
    expect(mean(orders)).toBeLessThan(70)
    expect(Math.max(...orders)).toBeLessThan(90)
    expect(mean(texts)).toBeLessThan(2)
    // A new line is measured once.
    expect(mean(pictures.map((picture) => picture.measured))).toBeLessThan(1)
    // Blur is the costliest thing a canvas can be asked for.
    expect(screen.blurs.filter((blur) => blur > 0)).toEqual([])
  })

  it('paints nothing anew for a slider that closes below it and opens again', async () => {
    // Beside the queue, where the buttons take their room from the stage.
    const shown = { clientWidth: 1345, clientHeight: 860 }
    const stage = await startStage(shown)
    sing(stage, 10, 14)
    shown.clientHeight = 745
    sing(stage, 14, 18)
    const before = painted
    for (const [clientHeight, from] of [
      [860, 18],
      [745, 19],
      [860, 20],
    ]) {
      shown.clientHeight = clientHeight
      sing(stage, from, from + 1 / 60)
    }
    expect(painted).toBe(before)
  })
})
