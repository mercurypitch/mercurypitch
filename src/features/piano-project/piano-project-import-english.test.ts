// ============================================================
// Why an imported song was not kept, in English, word for word
// ============================================================
//
// The Piano room's song bar shows one of three sentences where an imported
// song, or a choice of its tracks, could not be kept: the song failed its
// checks, the device is full, or it could not be saved. Each is held to its
// whole English here, by the code that storage answers with. Written before
// the English moved into messages, and left as it was by the move.

import { describe, expect, it } from 'vitest'
import { importPianoProjectForLegacy, persistPianoCompatibilitySelection, } from './import-piano-project-for-legacy'
import type { PianoProject } from './piano-project'

type Refusal =
  | 'invalid-project'
  | 'not-found'
  | 'quota-exceeded'
  | 'storage-unavailable'

const CREATED = '2001-02-03T04:05:06.000Z'

/** A project of one note, which storage is asked to keep. */
const PROJECT = {
  schemaVersion: 1,
  id: 'project-1',
  name: 'Canon in D',
  createdAt: CREATED,
  updatedAt: CREATED,
  source: {
    kind: 'midi',
    fileName: 'canon.mid',
    byteLength: 128,
    sha256: 'a'.repeat(64),
    format: 1,
    ticksPerQuarter: 480,
  },
  durationTicks: 960,
  tempoMap: [
    {
      sourceTrackIndex: 0,
      order: 0,
      tick: 0,
      microsecondsPerQuarter: 600_000,
    },
  ],
  timeSignatures: [],
  keySignatures: [],
  tracks: [
    {
      id: 'melody',
      sourceTrackIndex: 0,
      channel: 0,
      isPercussion: false,
      name: 'Melody',
      instrumentName: 'Flute',
      events: [
        {
          type: 'note-on',
          sourceTrackIndex: 0,
          order: 0,
          tick: 240,
          channel: 0,
          note: 60,
          velocity: 96,
        },
        {
          type: 'note-off',
          sourceTrackIndex: 0,
          order: 1,
          tick: 720,
          channel: 0,
          note: 60,
          velocity: 32,
        },
      ],
    },
  ],
  scoreTrackId: 'melody',
  backingTrackIds: [],
  metaEvents: [],
  systemEvents: [],
} satisfies PianoProject

/** The sentence a promise is refused with. */
const refusal = async (work: Promise<unknown>): Promise<string> =>
  work.then(
    () => 'kept',
    (error: unknown) => (error instanceof Error ? error.message : 'no error'),
  )

describe('why an imported song was not kept', () => {
  it.each<[Refusal, string]>([
    [
      'invalid-project',
      'The imported Piano project failed validation and was not saved.',
    ],
    [
      'quota-exceeded',
      'The Piano project was not saved because device storage is full.',
    ],
    ['not-found', 'The Piano project could not be saved on this device.'],
    [
      'storage-unavailable',
      'The Piano project could not be saved on this device.',
    ],
  ])(
    'says why, for the song and for its tracks: %s',
    async (code, sentence) => {
      const imported = refusal(
        importPianoProjectForLegacy(
          new File([], 'canon.mid'),
          {},
          {
            importProject: async () => Promise.resolve(PROJECT),
            saveProject: async () => Promise.resolve({ ok: false, code }),
          },
        ),
      )
      const chosen = refusal(
        persistPianoCompatibilitySelection(
          {
            id: PROJECT.id,
            name: PROJECT.name,
            bpm: 100,
            tracks: [],
            persistenceAuthority: 'piano-project',
            scoreTrackId: 'melody',
            backingTrackIds: [],
            importedAt: Date.parse(CREATED),
          },
          {
            updateProjectSelection: async () =>
              Promise.resolve({ ok: false, code }),
            updateLegacySelection: () => undefined,
          },
        ),
      )

      expect([await imported, await chosen]).toEqual([sentence, sentence])
    },
  )
})
