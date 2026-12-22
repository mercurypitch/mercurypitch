// ============================================================
// The Guitar Pro importer's own refusal in English, word for word
// ============================================================
//
// A tab with nothing to play is refused by the importer itself, in words
// that Guitar Night and the Lab draw as they come. The Guitar page draws
// its own (guitar-page-english.test.tsx). Written before the English moved
// into messages, and left as it was by the move.

import { describe, expect, it, vi } from 'vitest'
import { parseGuitarProFile } from './gp-import'

vi.mock('@coderline/alphatab', () => ({
  importer: {
    ScoreLoader: {
      loadScoreFromBytes: () => ({ tracks: [], tempo: 96, masterBars: [] }),
    },
  },
}))

describe('a tab with nothing to play, in English', () => {
  it('is refused in words of its own', async () => {
    const file = {
      name: 'rests.gp',
      arrayBuffer: async () => Promise.resolve(new ArrayBuffer(0)),
    } as unknown as File

    const refusal: unknown = await parseGuitarProFile(file).catch(
      (error: unknown) => error,
    )

    expect([refusal instanceof Error, String(refusal)]).toEqual([
      true,
      'Error: No playable tracks found in this tab.',
    ])
  })
})
