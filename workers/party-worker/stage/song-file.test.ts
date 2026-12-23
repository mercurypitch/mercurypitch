import { describe, expect, it } from 'vitest'
import { readSongFile, sourceOf } from './song-file'
import { BACKING, bytes, PREP, songFile, VOCAL } from './testing/made-up-song'

const noMeasure = () => Promise.reject(new Error('not needed'))

describe('a song file', () => {
  it('gives the backing track, the chosen lyrics and the corrected melody', async () => {
    const read = await readSongFile(
      sourceOf(songFile([VOCAL, BACKING, PREP])),
      noMeasure,
    )
    if (typeof read === 'string') throw new Error(read)
    expect(read).toMatchObject({
      id: 'a-made-up-fingerprint',
      title: 'Made up song',
      mime: 'audio/mp4',
    })
    expect([...new Uint8Array(read.audio)]).toEqual([...bytes(500, 2)])
    const stage = JSON.stringify(read.stage)
    expect(stage).toContain('corrected')
    expect(stage).not.toContain('imported')
    expect(read.stage.notes).toHaveLength(1)
  })

  it('measures a song that doesn’t say how long it is, and sings it by ear', async () => {
    const file = songFile([BACKING], {})
    const read = await readSongFile(
      sourceOf(file),
      async (audio) => audio.size / 10,
    )
    if (typeof read === 'string') throw new Error(read)
    expect(read.stage).toMatchObject({ duration: 50, notes: [] })
  })

  it('is refused when it is something else, cut short or without a backing', async () => {
    const good = songFile([VOCAL, BACKING])
    const read = (file: Blob) => readSongFile(sourceOf(file), noMeasure)
    expect(await read(new Blob(['a holiday photo']))).toBe('not_a_song')
    expect(await read(good.slice(0, good.size - 1))).toBe('not_a_song')
    expect(await read(songFile([VOCAL]))).toBe('no_backing')
  })
})
