// ============================================================
// Why an imported song was not kept, in the pseudo-language
// ============================================================
//
// The reason is one of the layer's sentences (piano-project-import.
// messages.ts), read as the error is built, so it is in the language of that
// moment and stays in it: the line under the song bar that quotes it
// follows a later change of language, and the reason inside does not.

import { describe, expect, it } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import { MIDI_PICKER_STATUS } from '@/lib/midi-picker-status.messages'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { persistPianoCompatibilitySelection } from './import-piano-project-for-legacy'

const SONG: SavedMidiSong = {
  id: 'canon',
  name: 'Canon in D',
  bpm: 96,
  tracks: [],
  persistenceAuthority: 'piano-project',
  scoreTrackId: 'melody',
  backingTrackIds: [],
  importedAt: 1,
}

type Refusal = 'invalid-project' | 'quota-exceeded' | 'storage-unavailable'

/** The error a choice of tracks is refused with. */
const refused = async (code: Refusal): Promise<unknown> =>
  persistPianoCompatibilitySelection(SONG, {
    updateProjectSelection: async () => Promise.resolve({ ok: false, code }),
    updateLegacySelection: () => undefined,
  }).catch((error: unknown) => error)

describe('why an imported song was not kept, in the pseudo-language', () => {
  it.each<Refusal>([
    'invalid-project',
    'quota-exceeded',
    'storage-unavailable',
  ])(
    'says why in the language shown, after the kind of error: %s',
    async (code) => {
      const line = await withLocale('en-XA', async () => {
        const reason = String(await refused(code))
        return MIDI_PICKER_STATUS.trackNotSaved({ reason })
      })

      expect([holdsPlain(line), holdsPlain(line, ['Error'])]).toEqual([
        true,
        false,
      ])
    },
  )
})
