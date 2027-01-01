// ============================================================
// TV stage renderer tests — the lyrics, legible from the sofa
// ============================================================
//
// REQ-TV-022: no lyric under 32 px at 1080 lines. A long sung line wraps
// onto two rows rather than shrink; the fill runs on across the break; two
// rows stay clear of the lane and of the next line; a line too long even
// for two rows at the floor shows two at a time. Drawn on the recording
// canvas (recording-context.fixture.ts), which measures text as a font
// would: at 1080 lines the lyrics are 1728 px wide, 48 characters at the
// sung line's 72 px and 108 at the 32 px floor.

import { describe, expect, it } from 'vitest'
import type { LyricWindowSegment } from '@/lib/lyric-window-script'
import { fitText, stageFont, tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { LONG_AGO } from '@/lib/tv-stage/model'
import type { Written } from '@/lib/tv-stage/recording-context.fixture'
import { recordingContext, recordingSprites, widthOf, } from '@/lib/tv-stage/recording-context.fixture'
import { createTvStageView, drawTvStage, LYRIC_FLOOR_PX, lyricSpots, SUNG_LINE_PX, TV_STAGE_COLORS, } from '@/lib/tv-stage/renderer'

const LAYOUT = tvStageLayout(1920, 1080)

/** The stage's sprites, on canvases that record. */
/** A stage that has drawn nothing yet. */
const newView = () => createTvStageView(recordingSprites().factory)

/** A sung segment from `at`, each word given `perWord` seconds to fill. */
function sungSegment(
  at: number,
  text: string,
  next: string | null,
  perWord = 0.4,
): LyricWindowSegment {
  const current = text.split(' ')
  return {
    at,
    current,
    next,
    words: current.map(
      (_, index) => [at + index * perWord, at + (index + 1) * perWord] as const,
    ),
  }
}

/** A song of these segments, paused at `position`. */
function lyricState(
  lyrics: readonly LyricWindowSegment[],
  position: number,
): TvStageState {
  return {
    song: {
      v: 1,
      kind: 'song',
      title: 'River Road',
      duration: 120,
      notes: [],
      lyrics,
    },
    clock: { at: 0, position, playing: true, rate: 1 },
    trail: [],
    score: null,
    turn: LONG_AGO,
  }
}

const SCREENS = [
  { width: 1920, height: 1080 },
  { width: 3840, height: 2160 },
]

/** 73 characters: eight words on the first row at 72 px, six on the second. */
const LONG =
  'Every light along the river road was singing back the words we never said'
const NEXT = 'and the water carried every one of them away'

/** 339 characters of distinct words: four rows even at the floor. */
const RUN_ON = Array.from(
  { length: 70 },
  (_, index) => `la${String(index)}`,
).join(' ')

/** What the renderer wrote of these words, in the order it wrote them. */
const writtenOf = (texts: readonly Written[], words: readonly string[]) =>
  texts.filter((written) => words.includes(written.text))

/** The distinct heights rows were written at, top first. */
const rowsOf = (written: readonly Written[]): number[] =>
  [...new Set(written.map((piece) => piece.y))].sort((a, b) => a - b)

describe('the line being sung', () => {
  it.each(SCREENS)(
    'wraps onto two rows at its full size, rather than shrink, at $height lines',
    (screen) => {
      const { ctx, texts } = recordingContext()
      const layout = tvStageLayout(screen.width, screen.height)
      const segment = sungSegment(10, LONG, NEXT)

      drawTvStage(ctx, lyricState([segment], 10), 0, screen, newView())

      const written = writtenOf(texts, segment.current)
      expect(written.map((piece) => piece.text)).toEqual(segment.current)
      expect(rowsOf(written)).toHaveLength(2)
      for (const piece of written) {
        expect(piece.px).toBe(SUNG_LINE_PX * layout.unit)
        expect(piece.x).toBeGreaterThanOrEqual(layout.lyrics.x)
        expect(piece.x + widthOf(piece)).toBeLessThanOrEqual(
          layout.lyrics.x + layout.lyrics.w,
        )
      }
    },
  )

  it.each(SCREENS)(
    'never goes under 32 px per 1080 lines, however long, at $height lines',
    (screen) => {
      const { ctx, texts } = recordingContext()
      const layout = tvStageLayout(screen.width, screen.height)
      const segment = sungSegment(10, RUN_ON, NEXT)

      drawTvStage(ctx, lyricState([segment], 10), 0, screen, newView())

      const written = writtenOf(texts, segment.current)
      expect(written.length).toBeGreaterThan(0)
      for (const piece of written) {
        expect(piece.px).toBe(LYRIC_FLOOR_PX * layout.unit)
      }
    },
  )

  it('shows two rows of a line too long for two at the floor, and an ellipsis while more follows', () => {
    const { ctx, texts } = recordingContext()
    const segment = sungSegment(10, RUN_ON, NEXT)

    drawTvStage(ctx, lyricState([segment], 10), 0, LAYOUT, newView())

    const written = writtenOf(texts, segment.current)
    const rows = rowsOf(written)
    const ellipsis = texts.find((piece) => piece.text === '…')
    const lastRow = written.filter((piece) => piece.y === rows[1])
    expect(rows).toHaveLength(2)
    expect(written[0]?.text).toBe('la0')
    expect(written.length).toBeLessThan(segment.current.length)
    expect(ellipsis?.y).toBe(rows[1])
    expect(ellipsis?.x).toBeGreaterThan(
      Math.max(...lastRow.map((piece) => piece.x + widthOf(piece))),
    )
  })

  it('moves the two rows down when the singer starts the next row', () => {
    const before = recordingContext()
    const segment = sungSegment(10, RUN_ON, NEXT)
    drawTvStage(before.ctx, lyricState([segment], 10), 0, LAYOUT, newView())
    const shown = writtenOf(before.texts, segment.current)
    const second = shown.find((piece) => piece.y === rowsOf(shown)[1])
    const reached = segment.current.indexOf(second?.text ?? '')
    const after = recordingContext()

    drawTvStage(
      after.ctx,
      lyricState([segment], 10.1 + reached * 0.4),
      0,
      LAYOUT,
      newView(),
    )

    const moved = writtenOf(after.texts, segment.current)
    expect(reached).toBeGreaterThan(0)
    expect(moved[0]?.text).toBe(second?.text)
    expect(rowsOf(moved)).toHaveLength(2)
  })

  it('opens a line with no timing, too long for two rows, on its first two', () => {
    const { ctx, texts } = recordingContext()
    // Every word lit from the line's first moment, as lyric-window-script
    // hands over a line with no timing.
    const timed = sungSegment(10, RUN_ON, NEXT)
    const untimed = {
      ...timed,
      words: timed.current.map(() => [10, 10] as const),
    }

    drawTvStage(ctx, lyricState([untimed], 12), 0, LAYOUT, newView())

    const written = writtenOf(texts, untimed.current)
    expect(written[0]?.text).toBe('la0')
    expect(written[0]?.color).toBe(TV_STAGE_COLORS.sung)
    expect(texts.some((piece) => piece.text === '…')).toBe(true)
  })

  it('carries the fill from the first row into the second', () => {
    const { ctx, texts, clips } = recordingContext()
    const segment = sungSegment(10, LONG, NEXT)

    // Eight words lit on the first row, and 'back', the first on the second,
    // half way: it fills from 13.2 s to 13.6 s.
    drawTvStage(ctx, lyricState([segment], 13.4), 0, LAYOUT, newView())

    const written = writtenOf(texts, segment.current)
    const rows = rowsOf(written)
    const back = written.filter((piece) => piece.text === 'back')
    const rest = written.filter(
      (piece) => piece.y === rows[1] && piece.text !== 'back',
    )
    expect(
      written
        .filter((piece) => piece.y === rows[0])
        .map((piece) => piece.color),
    ).toEqual(Array(8).fill(TV_STAGE_COLORS.sung))
    expect(back.map((piece) => piece.y)).toEqual([rows[1], rows[1]])
    expect(back.map((piece) => piece.color)).toEqual([
      TV_STAGE_COLORS.unsung,
      TV_STAGE_COLORS.sung,
    ])
    const lyricClips = clips.filter(
      (clip) => clip.y > LAYOUT.lane.y + LAYOUT.lane.h,
    )
    expect(lyricClips).toHaveLength(1)
    expect(lyricClips[0]?.x).toBe(back[0]?.x)
    expect(lyricClips[0]?.w).toBeCloseTo(widthOf(back[0] as Written) / 2)
    expect(rest.map((piece) => piece.color)).toEqual(
      Array(5).fill(TV_STAGE_COLORS.unsung),
    )
  })

  it.each(SCREENS)(
    'keeps two rows clear of the lane above and the next line below, at $height lines',
    (screen) => {
      const { ctx, texts } = recordingContext()
      const layout = tvStageLayout(screen.width, screen.height)
      const segment = sungSegment(10, LONG, NEXT)

      drawTvStage(ctx, lyricState([segment], 10), 0, screen, newView())

      const written = writtenOf(texts, segment.current)
      const [first, second] = rowsOf(written)
      const px = written[0]?.px ?? 0
      const next = texts.find((piece) => piece.text === NEXT)
      expect(next?.y).toBe(lyricSpots(layout).next)
      expect(first - px / 2).toBeGreaterThan(layout.lane.y + layout.lane.h)
      expect(second - first).toBeGreaterThanOrEqual(px)
      expect(second + px / 2).toBeLessThan((next?.y ?? 0) - (next?.px ?? 0) / 2)
      expect((next?.y ?? 0) + (next?.px ?? 0) / 2).toBeLessThanOrEqual(
        layout.safe.y + layout.safe.h,
      )
    },
  )

  it('measures its words once, not on every frame', () => {
    const { ctx, measured } = recordingContext()
    const state = lyricState([sungSegment(10, LONG, NEXT)], 11)

    drawTvStage(ctx, state, 0, LAYOUT, newView())
    const first = measured()
    drawTvStage(ctx, state, 0, LAYOUT, newView())
    const second = measured() - first

    expect(first - second).toBeGreaterThanOrEqual(LONG.split(' ').length)
  })
})

describe('the line waited for in a rest', () => {
  it('wraps as the sung line does, quiet, clear of the lane', () => {
    const { ctx, texts } = recordingContext()
    const rest = { at: 0, current: [], next: LONG, words: [] }

    drawTvStage(ctx, lyricState([rest], 1), 0, LAYOUT, newView())

    const written = writtenOf(texts, LONG.split(' '))
    const rows = rowsOf(written)
    expect(written.map((piece) => piece.text)).toEqual(LONG.split(' '))
    expect(rows).toHaveLength(2)
    for (const piece of written) {
      expect(piece.px).toBe(60)
      expect(piece.color).toBe(TV_STAGE_COLORS.quiet)
      expect(piece.y - piece.px / 2).toBeGreaterThan(
        LAYOUT.lane.y + LAYOUT.lane.h,
      )
    }
  })
})

describe('the next line', () => {
  /** 95 characters: 2185 px wide at 46 px, too wide; 1710 px at 36, whole. */
  const SOMEWHAT_LONG = `${NEXT} and the water carried every one of them away again`

  it('shrinks to fit when it is a little too wide', () => {
    const { ctx, texts } = recordingContext()
    const segment = sungSegment(10, 'Sing it slow', SOMEWHAT_LONG)

    drawTvStage(ctx, lyricState([segment], 10), 0, LAYOUT, newView())

    const next = texts.find((piece) => piece.text === SOMEWHAT_LONG)
    expect(next?.px).toBe(36)
  })

  it('leaves room beside it for a page that draws there, and says how wide it is', () => {
    const { ctx, texts } = recordingContext()
    const widths: number[] = []
    const view = {
      ...newView(),
      nextLineShare: () => 0.6,
      behindWords: (_: unknown, __: unknown, nextWidth: number): void => {
        widths.push(nextWidth)
      },
    }
    const draw = (segment: LyricWindowSegment, position: number): void => {
      drawTvStage(ctx, lyricState([segment], position), 0, LAYOUT, view)
    }

    draw(sungSegment(10, 'Sing it slow', NEXT), 10)
    draw(sungSegment(10, 'Sing it slow', RUN_ON), 10)
    // Before the first line, in a rest, and at the end of the song.
    draw(sungSegment(10, 'Sing it slow', NEXT), 5)
    draw({ at: 10, current: [], next: NEXT, words: [] }, 10)
    draw(sungSegment(10, 'Sing it slow', null), 10)

    const next = texts.filter((piece) => piece.color === TV_STAGE_COLORS.next)
    expect(next.map((piece) => widthOf(piece))).toEqual(widths.slice(0, 2))
    expect(Math.max(...widths)).toBeLessThanOrEqual(0.6 * LAYOUT.lyrics.w)
    expect(Math.min(...widths.slice(0, 2))).toBeGreaterThan(0)
    expect(widths.slice(2)).toEqual([0, 0, 0])
  })

  it('is never bigger than the line being sung', () => {
    const { ctx, texts } = recordingContext()
    const segment = sungSegment(10, RUN_ON, 'Sing it slow')

    drawTvStage(ctx, lyricState([segment], 10), 0, LAYOUT, newView())

    const next = texts.find((piece) => piece.text === 'Sing it slow')
    expect(next?.px).toBe(LYRIC_FLOOR_PX)
  })

  it.each(SCREENS)(
    'stops at 32 px per 1080 lines and is cut short past that, at $height lines',
    (screen) => {
      const { ctx, texts } = recordingContext()
      const layout = tvStageLayout(screen.width, screen.height)
      const segment = sungSegment(10, 'Sing it slow', RUN_ON)

      drawTvStage(ctx, lyricState([segment], 10), 0, screen, newView())

      const next = texts.find((piece) => piece.color === TV_STAGE_COLORS.next)
      expect(next?.px).toBe(LYRIC_FLOOR_PX * layout.unit)
      expect(next?.text.endsWith('…')).toBe(true)
      expect(RUN_ON.startsWith(next?.text.slice(0, -1).trimEnd() ?? '-')).toBe(
        true,
      )
    },
  )
})

describe('big-lyrics and big-pitch layouts', () => {
  const FOUR_LINES: readonly LyricWindowSegment[] = [
    sungSegment(2, 'First lantern along the harbour wall', LONG),
    sungSegment(10, LONG, NEXT),
    sungSegment(18, NEXT, 'Fourth verse waits until the chorus lands'),
    sungSegment(26, 'Fourth verse waits until the chorus lands', null),
  ]

  const ALL_SCREENS = [
    { name: '720p', width: 1280, height: 720, inset: 0.05 },
    { name: '1080p', width: 1920, height: 1080, inset: 0.05 },
    { name: '4K', width: 3840, height: 2160, inset: 0.05 },
    { name: '1080p queue', width: 1190, height: 820, inset: 0.025 },
  ] as const

  it.each(ALL_SCREENS)(
    'draws prev, 2-row current, next and after at >= 32u without overlap in big-lyrics at $name',
    ({ width, height, inset }) => {
      const { ctx, texts } = recordingContext()
      const layout = tvStageLayout(width, height, { mode: 'big-lyrics', inset })
      const view = {
        ...createTvStageView(recordingSprites().factory),
        layoutOf: () => layout,
      }
      const state: TvStageState = {
        ...lyricState(FOUR_LINES, 11),
        song: {
          ...lyricState(FOUR_LINES, 11).song!,
          title:
            'A Very Long Song Title That Must Stay Strictly Inside The Safe Header Area',
        },
      }

      drawTvStage(ctx, state, 0, { width, height }, view)

      const prev = texts.find((t) => t.text.startsWith('First lantern'))
      const cur = writtenOf(texts, FOUR_LINES[1].current)
      const next = texts.find((t) => t.text.startsWith('and the water'))
      const after = texts.find((t) => t.text.startsWith('Fourth verse'))
      expect(prev).toBeDefined()
      expect(cur.length).toBeGreaterThanOrEqual(FOUR_LINES[1].current.length)
      expect(next).toBeDefined()
      expect(after).toBeDefined()

      const floor = Math.ceil(LYRIC_FLOOR_PX * layout.unit - 1e-9)
      for (const piece of [prev!, ...cur, next!, after!]) {
        expect(piece.px).toBeGreaterThanOrEqual(floor)
        expect(piece.y - piece.px / 2).toBeGreaterThanOrEqual(
          layout.lyrics.y - 1,
        )
        expect(piece.y + piece.px / 2).toBeLessThanOrEqual(
          layout.lyrics.y + layout.lyrics.h + 1,
        )
      }

      // Context lines (prev/after) must keep readable sofa contrast (alpha >= 0.5).
      const alphaOf = (color: string): number => {
        const match = /rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/.exec(color)
        return match === null ? 1 : Number(match[1])
      }
      expect(alphaOf(prev!.color)).toBeGreaterThanOrEqual(0.5)
      expect(alphaOf(after!.color)).toBeGreaterThanOrEqual(0.5)

      // Strict top-to-bottom non-overlap even when current wraps onto two rows.
      const curTop = Math.min(...cur.map((p) => p.y - p.px / 2))
      const curBottom = Math.max(...cur.map((p) => p.y + p.px / 2))
      expect(prev!.y + prev!.px / 2).toBeLessThan(curTop)
      expect(curBottom).toBeLessThan(next!.y - next!.px / 2)
      expect(next!.y + next!.px / 2).toBeLessThan(after!.y - after!.px / 2)
    },
  )

  it.each(ALL_SCREENS)(
    'draws 2-row current and next cleanly inside big-pitch lyrics box at $name',
    ({ width, height, inset }) => {
      const { ctx, texts } = recordingContext()
      const layout = tvStageLayout(width, height, { mode: 'big-pitch', inset })
      const view = {
        ...createTvStageView(recordingSprites().factory),
        layoutOf: () => layout,
      }

      drawTvStage(ctx, lyricState(FOUR_LINES, 11), 0, { width, height }, view)

      const cur = writtenOf(texts, FOUR_LINES[1].current)
      const next = texts.find((t) => t.text.startsWith('and the water'))
      expect(cur.length).toBeGreaterThanOrEqual(FOUR_LINES[1].current.length)
      expect(next).toBeDefined()

      const floor = Math.ceil(LYRIC_FLOOR_PX * layout.unit - 1e-9)
      for (const piece of [...cur, next!]) {
        expect(piece.px).toBeGreaterThanOrEqual(floor)
        expect(piece.y - piece.px / 2).toBeGreaterThanOrEqual(
          layout.lyrics.y - 1,
        )
        expect(piece.y + piece.px / 2).toBeLessThanOrEqual(
          layout.lyrics.y + layout.lyrics.h + 1,
        )
      }
      const curBottom = Math.max(...cur.map((p) => p.y + p.px / 2))
      expect(curBottom).toBeLessThan(next!.y - next!.px / 2)
    },
  )

  it('keeps main’s 60% header title cut on the default view and lets the party view use free width', () => {
    const title =
      'Northern Lights Over The Old Harbour Promenade On A Quiet Winter Evening At The Edge Of The Northern'
    expect(title).toHaveLength(100)

    const measure = recordingContext()
    measure.ctx.font = stageFont(600, 44 * LAYOUT.unit)
    const mainCut = fitText(measure.ctx, title, LAYOUT.header.w * 0.6)

    const state: TvStageState = {
      ...lyricState(FOUR_LINES, 11),
      song: { ...lyricState(FOUR_LINES, 11).song!, title },
    }

    const app = recordingContext()
    drawTvStage(app.ctx, state, 0, { width: 1920, height: 1080 }, newView())
    const appTitle = app.texts.find((t) => t.text.startsWith('Northern Lights'))
    expect(appTitle?.text).toBe(mainCut)

    const party = recordingContext()
    const partyView = {
      ...createTvStageView(recordingSprites().factory),
      headerRightWidth: () => 260,
    }
    drawTvStage(party.ctx, state, 0, { width: 1920, height: 1080 }, partyView)
    const partyTitle = party.texts.find((t) =>
      t.text.startsWith('Northern Lights'),
    )
    expect(partyTitle).toBeDefined()
    expect(partyTitle!.text.length).toBeGreaterThan(mainCut.length)
  })

  it('keeps every queue-open text >= 24 px at 720p and >= 32 px at 1080p, hides duplicate title, and drops context before shrinking', () => {
    const cases = [
      { width: 793, height: 544, unit: 0.75, minPx: 24 },
      { width: 1190, height: 816, unit: 1.0, minPx: 32 },
    ] as const
    for (const { width, height, unit, minPx } of cases) {
      for (const mode of ['both', 'big-lyrics', 'big-pitch'] as const) {
        const { ctx, texts } = recordingContext()
        const view = {
          ...createTvStageView(recordingSprites().factory),
          layoutOf: (s: { readonly width: number; readonly height: number }) =>
            tvStageLayout(s.width, s.height, {
              mode,
              inset: 0.025,
              hideHeader: true,
              unit,
            }),
        }
        drawTvStage(ctx, lyricState(FOUR_LINES, 11), 0, { width, height }, view)

        expect(texts.some((t) => t.text === 'River Road')).toBe(false)
        for (const piece of texts) {
          if (piece.text.trim() === '') continue
          expect(piece.px).toBeGreaterThanOrEqual(minPx)
        }
      }
    }

    // In a deliberately shallow big-lyrics box, drop after/prev rather than shrink under floor.
    const { ctx, texts } = recordingContext()
    const view = {
      ...createTvStageView(recordingSprites().factory),
      layoutOf: (s: { readonly width: number; readonly height: number }) =>
        tvStageLayout(s.width, s.height, {
          mode: 'big-lyrics',
          inset: 0.025,
          hideHeader: true,
          unit: 1.0,
        }),
    }
    drawTvStage(
      ctx,
      lyricState(FOUR_LINES, 11),
      0,
      { width: 900, height: 300 },
      view,
    )
    expect(texts.some((t) => t.text.startsWith('Fourth verse'))).toBe(false)
    for (const piece of texts) {
      if (piece.text.trim() === '') continue
      expect(piece.px).toBeGreaterThanOrEqual(32)
    }
  })

  it('does not skip a repeated line in big-lyrics when three equal lines follow in a row', () => {
    const repeated: readonly LyricWindowSegment[] = [
      sungSegment(0, 'Opening line', 'Hold on tonight'),
      sungSegment(2, 'Hold on tonight', 'Hold on tonight'),
      sungSegment(8, 'Hold on tonight', 'Hold on tonight'),
      sungSegment(14, 'Hold on tonight', 'Until the morning comes'),
      sungSegment(20, 'Until the morning comes', null),
    ]
    const layout = tvStageLayout(1920, 1080, { mode: 'big-lyrics' })
    const view = {
      ...createTvStageView(recordingSprites().factory),
      layoutOf: () => layout,
    }
    const spots = lyricSpots(layout)

    // At the first of the three equal lines, next and after are both 'Hold on tonight'.
    const first = recordingContext()
    drawTvStage(first.ctx, lyricState(repeated, 3), 0, LAYOUT, view)
    const afterFirst = first.texts.find(
      (t) => Math.abs(t.y - (spots.after ?? 0)) < 1,
    )
    expect(afterFirst?.text).toBe('Hold on tonight')

    // At the second of the three equal lines, after is 'Until the morning comes'.
    const second = recordingContext()
    drawTvStage(second.ctx, lyricState(repeated, 9), 0, LAYOUT, view)
    const afterSecond = second.texts.find(
      (t) => Math.abs(t.y - (spots.after ?? 0)) < 1,
    )
    expect(afterSecond?.text).toBe('Until the morning comes')

    // At line 0 (no prev line), after is still shown rather than dropped.
    const intro = recordingContext()
    drawTvStage(intro.ctx, lyricState(repeated, 0.5), 0, LAYOUT, view)
    const afterIntro = intro.texts.find(
      (t) => Math.abs(t.y - (spots.after ?? 0)) < 1,
    )
    expect(afterIntro?.text).toBe('Hold on tonight')
  })
})
