// ============================================================
// A song nobody sings in, on the TV
// ============================================================
//
// The pitch line goes, the lyrics get its room, and one line says why. Only
// when the phone said so and there is no note: a song whose notes are still
// to come, or couldn't be read, keeps its lane, and so does one with a note.

import { describe, expect, it } from 'vitest'
import { tvStageSong } from '@/lib/tv-stage/feed'
import { tvStageLayout } from '@/lib/tv-stage/layout'
import type { TvStageState } from '@/lib/tv-stage/model'
import { applyTvStageMessage, EMPTY_TV_STAGE } from '@/lib/tv-stage/model'
import type { TvStageSong } from '@/lib/tv-stage/protocol'
import { readTvStageMessage } from '@/lib/tv-stage/protocol'
import { recordingContext, recordingSprites, } from '@/lib/tv-stage/recording-context.fixture'
import type { TvStageView } from '@/lib/tv-stage/renderer'
import { createTvStageView, drawTvStage } from '@/lib/tv-stage/renderer'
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
    ...applyTvStageMessage(EMPTY_TV_STAGE, read, 0),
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
