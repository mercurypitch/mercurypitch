// ============================================================
// The Piano room's notice about its tracks in English, word for word
// ============================================================
//
// Muting a track that plays along is kept with the song. Where it could not
// be kept the room says so in a notice, held to its whole English here.
// Written before the English moved into messages, and left as it was by the
// move.

import { createRoot } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import type { AudioEngine } from '@/lib/audio-engine'
import { DRUMS, pitched, songOf } from '@/lib/use-midi-song-picker.fixture'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { useFallingNotesController } from './useFallingNotesController'

vi.mock('@/features/piano-project/import-piano-project-for-legacy', () => ({
  persistPianoCompatibilitySelection: async () =>
    Promise.reject(new Error('The device is full.')),
}))

afterEach(() => {
  vi.restoreAllMocks()
  setNotifications([])
})

it('says so when the choice of tracks could not be kept', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  const song = songOf('Canon in D', [pitched('a', 'Melody', 1), DRUMS])
  const dispose = createRoot((end) => {
    // Nothing sounds here: the engine is only held until a run starts.
    const controller = useFallingNotesController({
      isMicActive: () => false,
      onMicLost: () => () => undefined,
      stopAllNotes: () => undefined,
      stopTone: () => undefined,
    } as unknown as AudioEngine)
    controller.loadSong([], song.name, song.bpm, [], [], song)
    controller.toggleTrackMute('drums')
    return end
  })

  await vi.waitFor(() => {
    expect(
      notifications().map((notice) => [notice.type, notice.message]),
    ).toEqual([
      [
        'error',
        'Backing-track choice changed for this session but could not be saved. Try again.',
      ],
    ])
  })
  dispose()
})
