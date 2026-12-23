import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EXAMPLE_SONGS, exampleAudioUrl, exampleSong, } from '../src/example-songs'

interface Manifest {
  songs: {
    title: string
    artist: string
    durationSec: number
    notes: string
    attribution: { url: string; license: string }
  }[]
}

const manifest = JSON.parse(
  readFileSync(
    new URL(
      '../../../apps/mercurypitch/native-only/karaoke/examples/manifest.json',
      import.meta.url,
    ),
    'utf8',
  ),
) as Manifest

describe('example songs', () => {
  it('are the app’s own, with their credits', () => {
    const app = manifest.songs.map((song) => ({
      id: song.notes.split('/').slice(-2)[0],
      title: song.title.replace(/'/g, '’'),
      artist: song.artist,
      duration: song.durationSec,
      license: song.attribution.license,
      url: song.attribution.url,
    }))
    expect(EXAMPLE_SONGS).toEqual(app)
  })

  it('are found by id, and nothing else is', () => {
    expect(exampleSong('josephine')?.artist).toBe('Josh Woodward')
    expect(exampleSong('constructor')).toBeNull()
    expect(exampleAudioUrl('josephine')).toMatch(
      /^https:.*\/josephine\/instrumental\.m4a$/,
    )
  })
})
