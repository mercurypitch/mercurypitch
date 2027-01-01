// ============================================================
// What the TV's stage writes, word for word and place by place
// ============================================================
//
// The seven lines the stage writes by itself, each held to its whole English,
// to where it stands on a 1080-line screen and to its size: the invitation
// while the room has no song, the one to sing where the score will be, and
// the paused screen's label and line, paused part way and ready at the
// start. The canvas is the recording one (recording-context.fixture.ts).
// Written before the English moved into messages, and left as it was by the
// move.

import { describe, expect, it } from 'vitest'
import type { TvStageState } from '@/lib/tv-stage/model'
import { EMPTY_TV_STAGE, LONG_AGO } from '@/lib/tv-stage/model'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createTvStageView, drawTvStage } from '@/lib/tv-stage/renderer'

const song = (position: number, playing: boolean): TvStageState => ({
  song: {
    v: 1,
    kind: 'song',
    title: 'River Road',
    duration: 245,
    notes: [],
    lyrics: [{ at: 0, current: [], next: 'Hold the light', words: [] }],
  },
  clock: { at: 0, position, playing, rate: 1 },
  trail: [],
  score: null,
  turn: LONG_AGO,
})

/** What is the song's or the clock's, and no line of the stage's own. */
const DATA = /^(?:River Road|C4|Hold|the|light|\D?\d+:\d\d)$/u

/** Each line on a 1920 by 1080 screen: what, where, how big. */
function written(state: TvStageState): [string, number, number, number][] {
  const recording = recordingContext()
  drawTvStage(
    recording.ctx,
    state,
    0,
    { width: 1920, height: 1080 },
    createTvStageView(recordingSprites().factory),
  )
  return recording.texts
    .filter(({ text }) => !DATA.test(text))
    .map(({ text, x, y, px }) => [text, Math.round(x), Math.round(y), px])
}

describe('what the stage writes', () => {
  it('invites to choose a song while the room has none', () => {
    expect(written(EMPTY_TV_STAGE)).toEqual([
      ['Mercury Pitch', 960, 500, 96],
      ['Choose a song on your phone', 960, 600, 40],
    ])
  })

  it('invites to sing where the score will be', () => {
    expect(written(song(12, true))).toEqual([
      ['Sing along to score', 1824, 112, 32],
    ])
  })

  it('says the song is paused, and names the line that comes next', () => {
    expect(written(song(12, false))).toEqual([
      ['Sing along to score', 1824, 112, 32],
      ['Paused', 96, 736, 36],
      ['Next line', 96, 878, 36],
      ['Hold the light', 280, 878, 36],
    ])
  })

  it('says the song is ready, and how it starts', () => {
    expect(written(song(0, false))).toEqual([
      ['Sing along to score', 1824, 112, 32],
      ['Ready to sing', 96, 736, 36],
      ['Press play on your phone to start', 96, 878, 36],
    ])
  })
})
