// ============================================================
// A song nobody sings in, on the TV
// ============================================================
//
// The pitch line goes, the lyrics get its room, and one line says why. Only
// when the phone said so and there is no note: a song whose notes are still
// to come, or couldn't be read, keeps its lane, and so does one with a note.

import { describe, expect, it } from 'vitest'
import { tvStageSong } from '@/lib/tv-stage/feed'
import { drawStageBackdrop } from '@/lib/tv-stage/lane'
import type { TvStageLayout } from '@/lib/tv-stage/layout'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { applyTvStageMessage, EMPTY_TV_STAGE } from '@/lib/tv-stage/model'
import type { TvStageSong } from '@/lib/tv-stage/protocol'
import { readTvStageMessage } from '@/lib/tv-stage/protocol'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import type { TvStageView } from '@/lib/tv-stage/renderer'
import { createTvStageView, drawTvStage } from '@/lib/tv-stage/renderer'
import { createSpriteCache } from '@/lib/tv-stage/sprites'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'

const WHY = STAGE_ENGLISH.noVocals
const LYRICS: TvStageSong['lyrics'] = [
  {
    at: 1,
    current: ['Hold', 'the', 'light'],
    next: 'over the harbour',
    words: [
      [1, 2],
      [2, 3],
      [3, 9],
    ],
  },
]
const NOTE = { midi: 60, startSec: 4, endSec: 6 }

/** The song through its JSON and the page's reader, as the TV gets it. */
function onTv(source: {
  noVocals?: boolean
  notes?: (typeof NOTE)[]
  lyrics?: TvStageSong['lyrics']
  title?: string
}): TvStageState {
  const song = tvStageSong({
    title: source.title ?? 'River Road',
    duration: 60,
    notes: source.notes ?? [],
    lyrics: source.lyrics ?? LYRICS,
    noVocals: source.noVocals,
  })
  const read = readTvStageMessage(JSON.stringify(song))
  if (read === null) throw new Error('the page took no song')
  return {
    ...applyTvStageMessage(EMPTY_TV_STAGE, read),
    clock: { at: 0, position: 5, playing: true, rate: 1 },
  }
}

const SIZE = { width: 1920, height: 1080 }

function draw(state: TvStageState, view: Partial<TvStageView> = {}) {
  const canvas = recordingContext()
  drawTvStage(canvas.ctx, state, 0, SIZE, {
    ...createTvStageView(recordingSprites().factory),
    ...view,
  })
  return canvas.texts
}
const words = (state: TvStageState): string[] =>
  draw(state).map(({ text }) => text)

/**
 * How much light the backdrop lays on each row, down the middle of the
 * screen: pools of light and pictures are added up, plain fills are none.
 */
function lightByRow(layout: TvStageLayout): number[] {
  type Column = { rows: number[] }
  const canvas = (width: number, height: number) => {
    const column: Column = { rows: new Array<number>(height).fill(0) }
    let at = { x: 0, y: 0, tall: 1 }
    const { ctx } = recordingContext()
    const plainFill = (): void => undefined
    ctx.fillRect = plainFill
    ctx.restore = () => {
      ctx.fillRect = plainFill
    }
    ctx.translate = (x, y) => {
      at = { ...at, x, y }
    }
    ctx.scale = (_, tall) => {
      at = { ...at, tall }
    }
    ctx.createRadialGradient = (...[, , , , , radius]) => {
      const stops: [number, number][] = []
      const { x, y, tall } = at
      ctx.fillRect = () => {
        column.rows = column.rows.map((light, row) => {
          const far = Math.hypot(width / 2 - x, (row - y) / tall) / radius
          const next = stops.findIndex(([stop]) => stop >= far)
          if (next === -1) return light
          const [to, high] = stops[next]!
          const [from, low] = stops[next - 1] ?? [0, high]
          const part = to === from ? 1 : (far - from) / (to - from)
          return light + low + (high - low) * part
        })
      }
      return {
        addColorStop: (stop: number, color: string) => {
          stops.push([stop, Number(/([\d.]+)\)$/.exec(color)?.[1])])
        },
      } as CanvasGradient
    }
    ctx.drawImage = (image: unknown, _x: number, top: number) => {
      const { rows } = image as Column
      column.rows = column.rows.map(
        (light, row) => light + (rows[row - top] ?? 0),
      )
    }
    return { ctx, column }
  }
  const sprites = createSpriteCache((width, height) => {
    const { ctx, column } = canvas(width, height)
    return { ctx, done: () => column as unknown as CanvasImageSource }
  })
  const screen = canvas(layout.width, layout.height)
  drawStageBackdrop(screen.ctx, layout, sprites, '#0b0d12')
  return screen.column.rows
}

describe('the line about a song without vocals', () => {
  it('stands for a song whose vocal was read and has no note', () => {
    expect(words(onTv({ noVocals: true }))).toContain(WHY)
  })

  it('does not for a song whose notes are still to come', () => {
    expect(words(onTv({}))).not.toContain(WHY)
  })

  it('does not for a song whose notes could not be read', () => {
    expect(words(onTv({ noVocals: false }))).not.toContain(WHY)
  })

  it('does not for a song with a single note, whatever its sender says', () => {
    const state = onTv({ noVocals: true, notes: [NOTE] })
    expect(state.song?.noVocals).toBeUndefined()
    expect(words(state)).not.toContain(WHY)
  })
})

describe('the stage of a song without vocals', () => {
  it('gives the lyrics the lane’s room, and covers none of them', () => {
    const plain = tvStageLayout(1920, 1080)
    const open = tvStageLayout(1920, 1080, { noLane: true })
    expect(open.lyrics.h).toBeGreaterThan(plain.lyrics.h)
    expect(open.lane.y + open.lane.h).toBeLessThanOrEqual(open.lyrics.y)

    const texts = draw(onTv({ noVocals: true }))
    const line = texts.find(({ text }) => text === WHY)
    const sung = texts.filter(({ text }) => /Hold|light|harbour/.test(text))
    expect(sung.length).toBeGreaterThan(0)
    for (const lyric of sung)
      expect(lyric.y - lyric.px / 2).toBeGreaterThan(line!.y + line!.px / 2)
  })

  it('does so when the room chose Big pitch too', () => {
    const big = tvStageLayout(1920, 1080, { mode: 'big-pitch', noLane: true })
    expect(big).toEqual(tvStageLayout(1920, 1080, { noLane: true }))
  })

  it.each([
    ['full screen', tvStageLayout(1920, 1080, { noLane: true })],
    [
      'beside the queue',
      tvStageLayout(1180, 1080, {
        noLane: true,
        inset: 0.025,
        hideHeader: true,
        unit: 1,
      }),
    ],
  ])('has no hard edge in its background %s', (_, layout) => {
    const light = lightByRow(layout)
    const steps = light.slice(1).map((row, y) => Math.abs(row - light[y]!))
    // One step of a screen's 256.
    expect(Math.max(...steps)).toBeLessThan(1 / 256)
  })

  it('has neither the lane’s light nor its panel behind it', () => {
    const painted = (noLane: boolean): number => {
      const { factory, painted: made } = recordingSprites()
      const sprites = createSpriteCache(factory)
      const layout = tvStageLayout(1920, 1080, { noLane })
      drawStageBackdrop(recordingContext().ctx, layout, sprites, '#0b0d12')
      return made.length
    }
    // The ground alone; with a lane its light and its panel too.
    expect(painted(true)).toBe(1)
    expect(painted(false)).toBe(3)
  })

  // Beside the queue at 720 lines: 753 px for a line, 22 px the sung line's
  // least size, and a letter half as wide as it is high.
  describe('with the queue beside it', () => {
    const before =
      'Long after the lanterns went out we kept singing by the river'
    const after = 'And nobody on the harbour wall would be the first to go home'
    const drawn = (words: readonly string[], noVocals: boolean) => {
      const { ctx, texts } = recordingContext()
      const size = { width: 793, height: 544 }
      const view: TvStageView = {
        ...createTvStageView(recordingSprites().factory),
        layoutOf: (_size, noLane) =>
          tvStageLayout(size.width, size.height, {
            mode: 'big-lyrics',
            inset: 0.025,
            hideHeader: true,
            unit: 720 / 1080,
            noLane,
          }),
      }
      const lyrics = words.map((line, n) => ({
        at: n * 4,
        current: line.split(' '),
        next: words[n + 1] ?? null,
        words: line
          .split(' ')
          .map((_, k): [number, number] => [
            n * 4 + k / 5,
            n * 4 + k / 5 + 0.2,
          ]),
      }))
      const notes = noVocals ? [] : [NOTE]
      drawTvStage(ctx, onTv({ noVocals, notes, lyrics }), 0, size, view)
      return texts
    }

    it('makes the lines around the sung one a little smaller, and keeps their words', () => {
      // 753 px hold 68 letters at 22 px. Measured at 25 px and reckoned with
      // the 25.33 that were asked for, 69 got 22 px and lost their last.
      const [wide, wider] = [before.padEnd(69, ' la'), after.padEnd(70, ' la')]
      expect([wide.length, wider.length]).toEqual([69, 70])
      const texts = drawn([wide, 'Hold the light', wider], true)
      for (const line of [wide, wider]) {
        const px = texts.find(({ text }) => text === line)?.px ?? 0
        expect(px).toBe(21)
      }
    })

    it('cuts a line that is too long even then', () => {
      const texts = drawn(
        [`${before} ${before}`, 'Hold the light', after],
        true,
      )
      const cut = texts.find(({ text }) => text.startsWith('Long after'))
      expect(cut?.text.endsWith('…')).toBe(true)
      expect(cut?.px).toBe(18)
    })

    it('never makes the sung line that small', () => {
      const sung = `${before} ${after} ${before} ${after}`
      const texts = drawn([before, sung, after], true)
      const yOf = (line: string) =>
        texts.find(({ text }) => text === line)?.y ?? 0
      const words = texts.filter(({ y }) => y > yOf(before) && y < yOf(after))
      expect(words.length).toBeGreaterThan(10)
      for (const { px } of words) expect(px).toBe(22)
    })

    it('leaves a song with notes as it was', () => {
      const texts = drawn(
        [before.padEnd(70, ' la'), 'Hold the light', after],
        false,
      )
      const cut = texts.find(({ text }) => text.startsWith('Long after'))
      expect(cut?.text.endsWith('…')).toBe(true)
      expect(cut?.px).toBe(22)
    })
  })

  it('asks nobody to sing for a score', () => {
    expect(words(onTv({}))).toContain(STAGE_ENGLISH.sing)
    expect(words(onTv({ noVocals: true }))).not.toContain(STAGE_ENGLISH.sing)
  })
})

describe('a song with neither vocals nor lyrics', () => {
  it('shows its name large, and the line under it', () => {
    const texts = draw(onTv({ noVocals: true, lyrics: [] }))
    const name = texts.filter(({ text }) => text.includes('River'))
    expect(name).toHaveLength(1)
    const line = texts.find(({ text }) => text === WHY)
    expect(line!.y).toBeGreaterThan(name[0]!.y + name[0]!.px / 2)
    expect(name[0]!.px).toBeGreaterThan(line!.px)
  })

  it.each([
    ['with spaces', 'Lanternlight over the harbour '.repeat(4).trim()],
    ['without any', 'Lanternlight'.repeat(10)],
  ])('cuts a name of 120 letters %s after two rows', (_, title) => {
    const texts = draw(onTv({ noVocals: true, lyrics: [], title }))
    const line = texts.find(({ text }) => text === WHY)!
    const name = texts.filter(({ px }) => px > line.px)
    expect(new Set(name.map(({ y }) => y)).size).toBe(2)
    expect(texts.some(({ text }) => text.includes('…'))).toBe(true)
    expect(line.y).toBeLessThan(1080 - 54)
  })
})
