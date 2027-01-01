// ============================================================
// Party stage, measured — the real stage puts each time under its own name
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import type { PartyStage } from '../client/stage-api'

let clock = 0
let nextFrame: (time: number) => void = () => undefined
/** The browser has drawn the picture, and the page goes on. */
let goOn = (): void => undefined
/** Something on the page has changed, and nothing has asked for a size since. */
let isStale = false

/** What it takes to write a text, in ms. The rest costs nothing. */
const WRITING: Record<string, number> = { Ana: 3, Listening: 7, River: 11 }

class Turn {
  port1 = { onmessage: (): void => undefined }
  port2 = {
    postMessage: (): void => {
      goOn = () => this.port1.onmessage()
    },
  }
}

async function startStage(measures: boolean): Promise<PartyStage> {
  vi.resetModules()
  await import('./stage')
  const { ctx } = recordingContext()
  const write = ctx.fillText.bind(ctx)
  ctx.fillText = (text, x, y) => {
    clock += WRITING[text] ?? 0
    write(text, x, y)
  }
  const canvas = {
    get clientWidth() {
      if (isStale) clock += 40
      isStale = false
      return 1920
    },
    clientHeight: 1080,
    width: 1920,
    height: 1080,
    getContext: () => ctx,
  } as unknown as HTMLCanvasElement
  const stage = await window.PartyStage!.start(
    canvas,
    () => undefined,
    measures,
  )
  const notes = [{ t0: 2, t1: 3, midi: 60 }]
  stage.song(
    { v: 1, kind: 'song', title: 'River', duration: 60, notes, lyrics: [] },
    'Ana',
    '#ff6bb0',
  )
  stage.listen(true)
  stage.micState?.('listening')
  return stage
}

beforeEach(() => {
  clock = 1000
  isStale = false
  vi.stubGlobal('performance', { now: () => clock })
  vi.stubGlobal('MessageChannel', Turn)
  vi.stubGlobal('requestAnimationFrame', (run: (time: number) => void) => {
    nextFrame = run
    return 1
  })
  vi.stubGlobal('window', {
    ...globalThis,
    innerWidth: 1920,
    innerHeight: 1080,
    devicePixelRatio: 1,
    getComputedStyle: () => ({ fontFamily: 'sans-serif' }),
  })
  vi.stubGlobal('document', {
    fonts: { load: async () => [] },
    createElement: () => ({ getContext: () => null }),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('a picture of the real stage', () => {
  it('has the page’s layout, the title, the singer and the sign apart', async () => {
    const stage = await startStage(true)
    stage.frame(1, true)
    stage.pace?.()
    isStale = true
    nextFrame(16.7)
    clock += 5
    goOn()
    // What the page does itself, between two pictures.
    stage.spent!('singer', 2)

    const { parts, pictures, size } = stage.pace!()
    expect({ pictures, size }).toEqual({ pictures: 1, size: '1920x1080' })
    expect(parts).toMatchObject({
      layout: 40,
      title: 11,
      score: 3,
      sign: 7,
      browser: 5,
      singer: 2,
    })
    const all = Object.keys(parts).reduce((sum, name) => sum + parts[name], 0)
    expect(all).toBe(68)
  })

  it('is timed only where the page asked for it', async () => {
    const stage = await startStage(false)
    nextFrame(16.7)
    expect(stage.pace).toBeUndefined()
    expect(stage.spent).toBeUndefined()
  })
})
