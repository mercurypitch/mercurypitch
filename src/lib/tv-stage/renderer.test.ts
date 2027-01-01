// ============================================================
// TV stage renderer tests — where things go, and what gets drawn
// ============================================================
//
// The geometry is checked as numbers. The drawing is checked against a
// context that records what it was asked to draw, since jsdom has no canvas
// (recording-context.fixture.ts): enough to say the idle screen names the
// app, a song's title and words are written, a note in view is drawn while
// one long gone is not, and the lane is cut to its panel inside the margin.
// The lyrics' sizes and rows are in renderer.lyrics.test.ts, the lane's in
// lane.test.ts.

import { describe, expect, it } from 'vitest'
import { laneGeometry, timeX } from '@/lib/tv-stage/lane'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { EMPTY_TV_STAGE, LONG_AGO } from '@/lib/tv-stage/model'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createTvStageView, drawTvStage, segmentAt, wordFill, } from '@/lib/tv-stage/renderer'

const LAYOUT = tvStageLayout(1920, 1080)

/** A stage that has drawn nothing yet, its sprites on canvases that record. */
const newView = () => createTvStageView(recordingSprites().factory)

const SONG_STATE: TvStageState = {
  song: {
    v: 1,
    kind: 'song',
    title: 'Goodbye to Spring',
    duration: 120,
    notes: [
      { t0: 9, t1: 11, midi: 64 },
      { t0: 1, t1: 2, midi: 60 },
    ],
    lyrics: [
      { at: 0, current: [], next: 'Sing it slow', words: [] },
      {
        at: 9.5,
        current: ['Sing', 'it', 'slow'],
        next: 'and then again',
        words: [
          [9.5, 9.8],
          [9.8, 10.2],
          [10.2, 11],
        ],
      },
    ],
  },
  clock: { at: 0, position: 10, playing: true, rate: 1 },
  trail: [[9.9, 64.1]],
  score: { pct: 82, grade: 'B' },
  turn: LONG_AGO,
}

describe('the layout', () => {
  it('keeps everything inside a 5% margin on every side', () => {
    expect(LAYOUT.safe).toEqual({ x: 96, y: 54, w: 1728, h: 972 })
    for (const box of [LAYOUT.header, LAYOUT.lane, LAYOUT.lyrics]) {
      expect(box.x).toBeGreaterThanOrEqual(LAYOUT.safe.x)
      expect(box.y).toBeGreaterThanOrEqual(LAYOUT.safe.y)
      expect(box.y + box.h).toBeLessThanOrEqual(
        LAYOUT.safe.y + LAYOUT.safe.h + 0.001,
      )
    }
  })

  it('sizes type from the screen’s height', () => {
    expect(tvStageLayout(3840, 2160).unit).toBe(2)
    expect(LAYOUT.unit).toBe(1)
  })
})

describe('the lyrics', () => {
  const lyrics = SONG_STATE.song?.lyrics ?? []

  it('finds the segment being sung, and none before the first', () => {
    expect(segmentAt(lyrics, -1)).toBe(-1)
    expect(segmentAt(lyrics, 3)).toBe(0)
    expect(segmentAt(lyrics, 9.5)).toBe(1)
    expect(segmentAt(lyrics, 60)).toBe(1)
  })

  it('fills a word from its start to the moment it is lit', () => {
    expect(wordFill([1, 2], 0.5)).toBe(0)
    expect(wordFill([1, 2], 1.5)).toBe(0.5)
    expect(wordFill([1, 2], 2.5)).toBe(1)
    expect(wordFill([1, 1], 1.2)).toBe(1)
  })
})

describe('a frame', () => {
  it('names the app while the room has no song', () => {
    const { ctx, texts } = recordingContext()

    drawTvStage(
      ctx,
      EMPTY_TV_STAGE,
      0,
      { width: 1920, height: 1080 },
      newView(),
    )

    expect(texts.map((written) => written.text)).toContain('Mercury Pitch')
  })

  it('writes the title, the score, the words being sung and the next line', () => {
    const { ctx, texts } = recordingContext()

    drawTvStage(ctx, SONG_STATE, 0, { width: 1920, height: 1080 }, newView())

    expect(texts.map((written) => written.text)).toEqual(
      expect.arrayContaining([
        'Goodbye to Spring',
        '82%  B',
        'Sing',
        'it',
        'slow',
        'and then again',
      ]),
    )
  })

  it('leaves the title to the paused screen while the song stands, one title on screen', () => {
    const titleSizes = (at: TvStageState): number[] => {
      const { ctx, texts } = recordingContext()
      drawTvStage(ctx, at, 0, { width: 1920, height: 1080 }, newView())
      return texts
        .filter((written) => written.text === 'Goodbye to Spring')
        .map((written) => written.px)
    }
    const standing: TvStageState = {
      ...SONG_STATE,
      clock: { at: 0, position: 10, playing: false, rate: 1 },
    }

    // Playing: the header's title, at 44 px a 1080-line screen.
    expect(titleSizes(SONG_STATE)).toEqual([44])
    // Standing: the paused screen's title alone, larger than the header's.
    const paused = titleSizes(standing)
    expect(paused).toHaveLength(1)
    expect(paused[0]).toBeGreaterThan(44)
  })

  it('lets a page draw between the notes and the words', () => {
    const { ctx, texts, images } = recordingContext()
    const size = { width: 1920, height: 1080 }
    const drawn: { notes: number; words: string[]; size: unknown }[] = []
    const behindWords = (_: unknown, at: unknown): void => {
      const words = texts.map((written) => written.text)
      drawn.push({ notes: images.length, words, size: at })
    }

    drawTvStage(ctx, SONG_STATE, 0, size, { ...newView(), behindWords })

    expect(drawn).toHaveLength(1)
    expect(drawn[0].size).toBe(size)
    expect(drawn[0].notes).toBeGreaterThan(0)
    expect(drawn[0].words).toContain('Goodbye to Spring')
    expect(drawn[0].words).not.toContain('slow')
    expect(texts.map((written) => written.text)).toContain('slow')
  })

  it('leaves no fade behind: not the title’s as a song stops, nor the chip’s at a note’s edge', () => {
    const { ctx } = recordingContext()
    const kept: number[] = []
    ctx.save = () => void kept.push(ctx.globalAlpha)
    ctx.restore = () => {
      ctx.globalAlpha = kept.pop() ?? 1
    }
    const left = new Set<number>()
    const look = (): void => void left.add(ctx.globalAlpha)
    // Asked behind the words, and after each part of a picture.
    const view = { ...newView(), behindWords: look, drawn: look }
    const size = { width: 1920, height: 1080 }
    for (let nowMs = 0; nowMs < 4000; nowMs += 20) {
      for (const playing of [true, false]) {
        const clock = { at: 0, position: 8.5, playing, rate: 1 }
        // The song stops, or goes on, a second in.
        const turn = { at: 1000, position: 9.5 }
        const state = { ...SONG_STATE, clock, turn }
        drawTvStage(ctx, state, nowMs, size, view)
      }
    }
    expect([...left]).toEqual([1])
  })

  it('says as it goes which part is drawn, for a page that times them', () => {
    const { ctx } = recordingContext()
    const parts: string[] = []
    const view = {
      ...newView(),
      drawn: (part: string) => {
        parts.push(part)
      },
    }

    drawTvStage(ctx, SONG_STATE, 0, { width: 1920, height: 1080 }, view)

    expect(parts).toEqual([
      'back',
      'title',
      'lane',
      'curve',
      // The fog, the chip and the names lie over the singer's curve.
      'lane',
      'words',
      'pause',
    ])
  })

  it('draws a note in view, and not one long gone', () => {
    const { ctx, images } = recordingContext()

    drawTvStage(ctx, SONG_STATE, 0, { width: 1920, height: 1080 }, newView())

    // A note is stamped in two parts, its left end with its middle and its
    // right end, as yellow glass ahead of the marker or an empty tube once
    // gone by. Its glow takes 24 units round it.
    const notes = images.filter((image) =>
      /^long:(glass|past):/u.test(image.key),
    )
    expect(notes).toHaveLength(2)
    const lane = laneGeometry(LAYOUT)
    const [body, end] = notes.map(({ box }) => box)
    expect(body.x).toBeCloseTo(timeX(lane, 9, 10) - 24, 0)
    expect(end.x).toBe(body.x + body.w)
    expect(end.x + end.w).toBeCloseTo(timeX(lane, 11, 10) + 24, 0)
  })

  it('cuts the lane to its panel, inside the 5% margin', () => {
    const { ctx, images } = recordingContext()
    const song = {
      ...SONG_STATE.song!,
      // One that runs off both ends, and two that run off one.
      notes: [
        { t0: 2, t1: 30, midi: 64 },
        { t0: 8, t1: 9, midi: 60 },
        { t0: 15, t1: 17, midi: 67 },
      ],
    }

    drawTvStage(ctx, { ...SONG_STATE, song }, 0, LAYOUT, newView())

    const { cut } = laneGeometry(LAYOUT)
    expect(cut.x).toBeGreaterThanOrEqual(LAYOUT.safe.x)
    expect(cut.x + cut.w).toBeLessThanOrEqual(LAYOUT.safe.x + LAYOUT.safe.w)
    expect(cut.y).toBeGreaterThanOrEqual(LAYOUT.lane.y)
    expect(cut.y + cut.h).toBeLessThanOrEqual(LAYOUT.lane.y + LAYOUT.lane.h)
    const moving = images.filter(({ key }) => /^(long|dot|flare):/u.test(key))
    expect(moving.length).toBeGreaterThan(4)
    for (const { box } of moving) {
      expect(box.x).toBeGreaterThanOrEqual(cut.x)
      expect(box.x + box.w).toBeLessThanOrEqual(cut.x + cut.w)
      expect(box.y).toBeGreaterThanOrEqual(cut.y)
      expect(box.y + box.h).toBeLessThanOrEqual(cut.y + cut.h)
    }
    // The long one goes all the way across.
    expect(moving[0].box).toMatchObject({ x: cut.x, w: cut.w })
  })

  it('invites singing until there is a score', () => {
    const { ctx, texts } = recordingContext()

    drawTvStage(
      ctx,
      { ...SONG_STATE, score: null },
      0,
      { width: 1920, height: 1080 },
      newView(),
    )

    expect(texts.map((written) => written.text)).toContain(
      'Sing along to score',
    )
  })

  it('keeps a delayed singer’s dot at their line’s end, and on the now marker when stageLag is provided', () => {
    const lane = laneGeometry(LAYOUT)
    const delayedState: TvStageState = {
      ...SONG_STATE,
      clock: { at: 0, position: 10.7, playing: true, rate: 1 },
      trail: [
        [9.8, 64.0],
        [9.9, 64.0],
        [10.0, 64.0],
      ],
      heardAt: 10.7,
    }
    const { ctx: uncompensatedCtx, images: uncompensated } = recordingContext()
    drawTvStage(
      uncompensatedCtx,
      delayedState,
      0,
      { width: 1920, height: 1080 },
      newView(),
    )
    const late = uncompensated.find((image) => image.key.startsWith('dot:'))
    expect(
      Math.abs(
        late!.box.x + late!.box.w / 2 - (lane.nowX - 0.7 * lane.pxPerSec),
      ),
    ).toBeLessThanOrEqual(2)

    const { ctx: alignedCtx, images: aligned } = recordingContext()
    drawTvStage(
      alignedCtx,
      delayedState,
      0,
      { width: 1920, height: 1080 },
      {
        ...createTvStageView(recordingSprites().factory),
        stageLag: () => ({ lane: 0.7, lyrics: 0.56 }),
      },
    )
    const dot = aligned.find((image) => image.key.startsWith('dot:'))
    expect(dot).toBeDefined()
    const dotCentreX = dot!.box.x + dot!.box.w / 2
    expect(Math.abs(dotCentreX - lane.nowX)).toBeLessThanOrEqual(2)
    expect(dot!.alpha).toBe(1)
  })

  it('counts a singer’s silence by the song, not by the lane that runs behind it', () => {
    const { ctx, images } = recordingContext()
    drawTvStage(
      ctx,
      {
        ...SONG_STATE,
        clock: { at: 0, position: 10.7, playing: true, rate: 1 },
        trail: [
          [9.3, 64.0],
          [9.4, 64.0],
          [9.5, 64.0],
        ],
        heardAt: 9.9,
      },
      0,
      { width: 1920, height: 1080 },
      {
        ...createTvStageView(recordingSprites().factory),
        stageLag: () => ({ lane: 0.7, lyrics: 0.56 }),
      },
    )

    // Silent for 0.8 s: back on the marker, and dimmer.
    const dot = images.find((image) => image.key.startsWith('dot:'))!
    const lane = laneGeometry(LAYOUT)
    expect(Math.abs(dot.box.x + dot.box.w / 2 - lane.nowX)).toBeLessThanOrEqual(
      1,
    )
    expect(dot.alpha).toBeLessThan(0.7)
  })
})
