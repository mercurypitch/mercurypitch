import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_TV_STAGE } from '@/lib/tv-stage/model'
import type { TvStageNote } from '@/lib/tv-stage/protocol'
import type { PartyStage } from '../client/stage-api'

vi.mock('@/lib/tv-stage/stage-loop', () => ({
  startTvStageLoop: () => ({
    state: () => EMPTY_TV_STAGE,
    receive: () => undefined,
  }),
}))

/** Forty notes starting at t = 4 s (leaving an instrumental intro 0..4 s). */
const NOTES: TvStageNote[] = Array.from({ length: 40 }, (_, n) => ({
  t0: 4 + n * 0.7,
  t1: 4 + n * 0.7 + 0.6,
  midi: 55 + ((n * 5) % 12),
}))
const END = 33
const noteAt = (t: number): number =>
  NOTES.find((note) => t >= note.t0 && t < note.t1)?.midi ?? 0

async function startStage(
  notes: TvStageNote[],
  noVocals?: true,
): Promise<PartyStage> {
  vi.resetModules()
  await import('./stage')
  const stage = await window.PartyStage!.start(
    { clientWidth: 1920, width: 1920, height: 1080 } as HTMLCanvasElement,
    () => undefined,
  )
  stage.song(
    {
      v: 1,
      kind: 'song',
      title: 'Test',
      duration: END,
      notes,
      lyrics: [],
      noVocals,
    },
    'Ana',
    '#ff6bb0',
  )
  return stage
}

beforeEach(() => {
  vi.stubGlobal('window', {
    ...globalThis,
    innerWidth: 1920,
    innerHeight: 1080,
    devicePixelRatio: 1,
    getComputedStyle: () => ({ fontFamily: 'sans-serif' }),
  })
  vi.stubGlobal('document', { fonts: { load: async () => [] } })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('stage finish reason', () => {
  /** Somebody sings a whole song, and the card's reason comes back. */
  async function sungThrough(
    notes: TvStageNote[],
    noVocals?: true,
  ): Promise<string | null> {
    const stage = await startStage(notes, noVocals)
    const t0 = 1_000_000
    for (let pos = 0; pos < END; pos += 0.05) {
      vi.spyOn(Date, 'now').mockReturnValue(t0 + Math.round(pos * 1000))
      stage.frame(pos, true, false, false)
      stage.hear(t0 + Math.round(pos * 1000), 60, true)
    }
    return stage.finish?.().voice ?? null
  }

  it('says that a song has no vocals, and only of one that hasn’t', async () => {
    expect(await sungThrough([], true)).toBe('no-vocals')
    expect(await sungThrough([])).not.toBe('no-vocals')
    expect(await sungThrough(NOTES.slice(0, 1))).not.toBe('no-vocals')
  })

  it('says Too few notes when original only played in the intro and mic joined at 75%', async () => {
    const stage = await startStage(NOTES)
    const t0 = 1_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => t0)
    for (let pos = 0; pos < END; pos += 0.05) {
      vi.spyOn(Date, 'now').mockReturnValue(t0 + Math.round(pos * 1000))
      // Original on for 1 s during intro (before any notes), then off.
      const withOrig = pos >= 1 && pos < 2
      stage.frame(pos, true, false, withOrig)
      // Mic connects at 75% of the song (~25 s).
      if (pos >= 25.5)
        stage.hear(t0 + Math.round(pos * 1000), noteAt(pos - 0.16), true)
    }
    expect(stage.score()).toBeNull()
    expect(stage.finish?.().voice).toBe('few')
  })

  it('says Too few notes when original covered only a minority of uncounted notes', async () => {
    const stage = await startStage(NOTES)
    const t0 = 1_000_000
    for (let pos = 0; pos < END; pos += 0.05) {
      vi.spyOn(Date, 'now').mockReturnValue(t0 + Math.round(pos * 1000))
      // Original on for first ~4 notes (4..7 s); mic only connects at 26 s (~9 notes counted).
      const withOrig = pos >= 4 && pos < 7
      stage.frame(pos, true, false, withOrig)
      if (pos >= 26)
        stage.hear(t0 + Math.round(pos * 1000), noteAt(pos - 0.16), true)
    }
    expect(stage.score()).toBeNull()
    expect(stage.finish?.().voice).toBe('few')
  })

  it('says The original singer was on when original caused most uncounted notes', async () => {
    const stage = await startStage(NOTES)
    const t0 = 1_000_000
    for (let pos = 0; pos < END; pos += 0.05) {
      vi.spyOn(Date, 'now').mockReturnValue(t0 + Math.round(pos * 1000))
      const withOrig = pos < 25
      stage.frame(pos, true, false, withOrig)
      stage.hear(t0 + Math.round(pos * 1000), noteAt(pos - 0.16), !withOrig)
    }
    expect(stage.score()).toBeNull()
    expect(stage.finish?.().voice).toBe('original')
  })

  it('opens an unscored end screen when someone sings on a song without notes', async () => {
    const stage = await startStage([])
    const t0 = 1_000_000
    for (let pos = 0; pos < 10; pos += 0.05) {
      vi.spyOn(Date, 'now').mockReturnValue(t0 + Math.round(pos * 1000))
      stage.frame(pos, true, false, false)
      if (pos >= 2 && pos < 8) stage.hear(t0 + Math.round(pos * 1000), 62, true)
    }
    expect(stage.score()).toBeNull()
    expect(stage.finish?.().voice).toBe('few')
    expect(stage.print(null).points.length).toBeGreaterThan(5)
  })
})
