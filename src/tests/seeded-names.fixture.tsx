// ============================================================
// The scales every library starts with, in the lists that draw them
// ============================================================
//
// The app saves forty scales on the first launch, named in English, and a
// phone draws them where any song is picked: the Sing room's song sheet, the
// Piano's and the Guitar's lists, and the line that says which one is open.
// The tests of the English and of the words in the pseudo-language both draw
// them from here.

import { render } from '@solidjs/testing-library'
import { createRoot } from 'solid-js'
import { MidiSongSelectModal } from '@/components/shared/MidiSongSelectModal'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import { useMidiSongPicker } from '@/lib/use-midi-song-picker'
import { getMelodyLibrary, seedDefaultSession } from '@/stores/melody-store'
import type { MelodyData } from '@/types'

/** The scales, as the first launch saves them. */
export function seeds(): MelodyData[] {
  seedDefaultSession()
  return Object.values(getMelodyLibrary().melodies).filter((melody) =>
    melody.id.startsWith('scale-'),
  )
}

/** The list a song is picked from, open with `melodies` in it. */
export const openList = (melodies: MelodyData[]): ReturnType<typeof render> =>
  render(() => (
    <MidiSongSelectModal
      prefix="fn"
      melodies={() => melodies}
      savedSongs={() => []}
      selectedId={() => null}
      onClose={() => undefined}
      onPickMelody={() => undefined}
      onPickSaved={() => undefined}
      onOpenTracks={() => undefined}
      onDeleteSaved={() => undefined}
    />
  ))

/** The names an open list draws, from the top. */
export const namesIn = (list: Element): string[] =>
  [...list.querySelectorAll('.fn-item-name')].map((name) => name.textContent)

/** The names a list of `melodies` draws. */
export function namesListed(melodies: MelodyData[]): string[] {
  const { container, unmount } = openList(melodies)
  const names = namesIn(container)
  unmount()
  return names
}

export interface OpenSong {
  /** What the bar says of it. */
  named: () => string
  /** What the instrument was handed as its name. */
  handed: () => string
  dispose: () => void
}

/** The song with `id`, picked from the library. */
export function openSong(id: string): OpenSong {
  let handed = ''
  return createRoot((dispose) => {
    const picker: MidiSongPicker = useMidiSongPicker({
      fromMelodyItems: () => [],
      onSongLoaded: (_: unknown, name: string) => {
        handed = name
      },
    } as unknown as Parameters<typeof useMidiSongPicker>[0])
    picker.setSelectedId(id)
    picker.loadMelody(id)
    return {
      named: () => picker.currentMelodyName(),
      handed: () => handed,
      dispose,
    }
  })
}
