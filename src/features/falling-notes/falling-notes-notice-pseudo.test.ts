// ============================================================
// The Piano room's notice about its tracks in the pseudo-language
// ============================================================
//
// A notice is written once, as it is sent, so the room's one notice
// (piano-room.messages.ts) is in the language of that moment.

import { createRoot } from 'solid-js'
import { afterEach, expect, it, vi } from 'vitest'
import type { AudioEngine } from '@/lib/audio-engine'
import { setAppLocale } from '@/lib/i18n/locale'
import { DRUMS, pitched, songOf } from '@/lib/use-midi-song-picker.fixture'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { useFallingNotesController } from './useFallingNotesController'

vi.mock('@/features/piano-project/import-piano-project-for-legacy', () => ({
  persistPianoCompatibilitySelection: async () =>
    Promise.reject(new Error('The device is full.')),
}))

afterEach(() => {
  vi.restoreAllMocks()
  setNotifications([])
})

it('says in the language shown that the choice of tracks could not be kept', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  const song = songOf('Canon in D', [pitched('a', 'Melody', 1), DRUMS])
  const dispose = createRoot((end) => {
    const controller = useFallingNotesController({
      isMicActive: () => false,
      onMicLost: () => () => undefined,
      stopAllNotes: () => undefined,
      stopTone: () => undefined,
    } as unknown as AudioEngine)
    controller.loadSong([], song.name, song.bpm, [], [], song)
    setAppLocale('en-XA')
    controller.toggleTrackMute('drums')
    return end
  })

  await vi.waitFor(() => {
    expect(notifications().map((notice) => holdsPlain(notice.message))).toEqual(
      [false],
    )
  })
  dispose()
})
