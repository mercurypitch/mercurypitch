// ============================================================
// The stage's own lines, as a phone of any age sends them
// ============================================================
//
// The page on the TV writes seven lines by itself, and a percentage. A phone
// sends the lines and the sign in its language with the song and with idle;
// one that speaks English, or whose app is older, sends none. Each message
// here goes through its JSON, the page's reader and its state, onto the
// recording canvas: the lines are drawn as they were sent, a line that did
// not come right is the page's own English, and no song is lost over one.

import { describe, expect, it } from 'vitest'
import type { TvStageState } from '@/lib/tv-stage/model'
import { applyTvStageMessage, EMPTY_TV_STAGE } from '@/lib/tv-stage/model'
import type { TvStageFrame, TvStageMessage, TvStageSong, } from '@/lib/tv-stage/protocol'
import { readTvStageMessage, TV_STAGE_IDLE } from '@/lib/tv-stage/protocol'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import { createTvStageView, drawTvStage } from '@/lib/tv-stage/renderer'
import type { TvStageWords } from '@/lib/tv-stage/stage-words'
import { STAGE_ENGLISH } from '@/lib/tv-stage/stage-words'

const WORDS: TvStageWords = {
  paused: 'PAUSED?',
  ready: 'READY?',
  next: 'NEXT, AND LONGER?',
  press: 'PRESS?',
  choose: 'CHOOSE?',
  sing: 'SING?',
  noVocals: 'NO VOCALS?',
  percent: ' PERCENT?',
}

const SONG: TvStageSong = {
  v: 1,
  kind: 'song',
  title: 'River Road',
  duration: 245,
  notes: [],
  lyrics: [{ at: 0, current: [], next: 'Hold the light', words: [] }],
}

const frame = (position: number, playing = false): TvStageFrame => ({
  v: 1,
  kind: 'frame',
  at: 0,
  position,
  playing,
  rate: 1,
  singer: [],
  score: null,
})

/** A frame of somebody singing, eight in ten in tune. */
const sung: TvStageFrame = {
  ...frame(12, true),
  score: { pct: 82, grade: 'B' },
}

/** The state the page is in once it has read these, each from its JSON. */
const after = (...messages: readonly object[]): TvStageState =>
  messages.reduce<TvStageState>((state, message) => {
    const read = readTvStageMessage(JSON.stringify(message))
    return read === null ? state : applyTvStageMessage(state, read)
  }, EMPTY_TV_STAGE)

/** What is the song's or the clock's: its title, its lyrics, a note, a time. */
const DATA = /^(?:River Road|C4|Hold|the|light|\D?\d+:\d\d)$/u

/** What the stage writes by itself on a 1920 by 1080 screen, and where. */
function written(state: TvStageState): [string, number, number][] {
  const recording = recordingContext()
  drawTvStage(
    recording.ctx,
    state,
    // Long after the song stopped, so the paused screen stands.
    60_000,
    { width: 1920, height: 1080 },
    createTvStageView(recordingSprites().factory),
  )
  return recording.texts
    .filter(({ text }) => !DATA.test(text))
    .map(({ text, x, y }) => [text, Math.round(x), Math.round(y)])
}

/** The same without where: the lines in their order. */
const lines = (state: TvStageState): string[] =>
  written(state).map(([text]) => text)

/** What `words` brings to each screen that writes by itself, and the score. */
const screens = (words: unknown): string[][] => {
  const song = { ...SONG, words }
  return [
    lines(after({ ...TV_STAGE_IDLE, words })),
    lines(after(song, frame(0))),
    lines(after(song, frame(12))),
    lines(after(song, sung)),
  ]
}

describe('the lines a phone sends', () => {
  it('stand where the English does, each on its own screen', () => {
    expect(written(after({ ...TV_STAGE_IDLE, words: WORDS }))).toEqual([
      ['Mercury Pitch', 960, 500],
      ['CHOOSE?', 960, 600],
    ])
    const song = { ...SONG, words: WORDS }
    expect(written(after(song, frame(0)))).toEqual([
      ['SING?', 1824, 112],
      ['READY?', 96, 736],
      ['PRESS?', 96, 878],
    ])
    expect(written(after(song, frame(12)))).toEqual([
      ['SING?', 1824, 112],
      ['PAUSED?', 96, 736],
      ['NEXT, AND LONGER?', 96, 878],
      // After the label, however long it is: 17 letters of 18 px, and 21.6.
      ['Hold the light', 424, 878],
    ])
    expect(written(after(song, sung))).toEqual([['82 PERCENT?  B', 1824, 112]])
  })

  it('hold through the song, and change without losing what was sung', () => {
    const playing = after(
      { ...SONG, words: WORDS },
      { ...frame(12, true), singer: [[11.9, 60]] },
    )
    expect(lines(playing)).toContain('SING?')

    const turned = applyTvStageMessage(playing, {
      ...SONG,
      words: { ...WORDS, sing: 'SING AGAIN?' },
    })
    expect(lines(turned)).toContain('SING AGAIN?')
    expect([turned.trail, turned.clock]).toEqual([playing.trail, playing.clock])
  })

  it('go when the next song or idle brings none', () => {
    const song: TvStageMessage = { ...SONG, words: WORDS }
    expect(lines(after(song, frame(12), TV_STAGE_IDLE))).toEqual([
      'Mercury Pitch',
      'Choose a song on your phone',
    ])
    expect(lines(after(song, frame(0), SONG, frame(0)))).toContain(
      'Sing along to score',
    )
  })
})

describe('a phone that sends no lines, or not all of them', () => {
  const ENGLISH = screens(undefined)

  it('leaves the stage the page’s own English', () => {
    expect(ENGLISH).toEqual([
      ['Mercury Pitch', STAGE_ENGLISH.choose],
      [STAGE_ENGLISH.sing, STAGE_ENGLISH.ready, STAGE_ENGLISH.press],
      [
        STAGE_ENGLISH.sing,
        STAGE_ENGLISH.paused,
        STAGE_ENGLISH.next,
        'Hold the light',
      ],
      ['82%  B'],
    ])
  })

  it.each([
    ['nothing', null],
    ['a text', 'Paused'],
    ['a number', 6],
    ['a list', ['Paused']],
    ['no line', {}],
    [
      'lines that are no text',
      { paused: 1, ready: null, next: {}, sing: [], percent: 5 },
    ],
    [
      'empty lines',
      { paused: '', ready: '', next: '', press: '', sing: '', percent: '' },
    ],
    ['lines of a later stage', { applause: 'Well sung' }],
  ])('and so does one whose words are %s', (_name, words) => {
    expect(screens(words)).toEqual(ENGLISH)
  })

  it('has the lines it sent and the English of the rest', () => {
    const { next: _next, ...rest } = WORDS
    expect(lines(after({ ...SONG, words: rest }, frame(12)))).toEqual([
      'SING?',
      'PAUSED?',
      'Next line',
      'Hold the light',
    ])
  })
})
