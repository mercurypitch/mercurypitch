// ============================================================
// The sheet view without its engraver, for its tests
// ============================================================
//
// What the sheet view is handed for one song of one note, read only and not
// playing. VexFlow needs fonts and a measured page that jsdom has not, so a
// test mocks the engraver and the fonts; `NO_STAFF` is the page it answers
// with. A test names only what differs.

import type { SheetLayout } from '@/lib/sheet-music-renderer'
import type { MelodyItem } from '@/types'
import type { SheetMusicView } from './SheetMusicView'

export type SheetProps = Parameters<typeof SheetMusicView>[0]

const NOTE: MelodyItem = {
  id: 1,
  note: { midi: 60, name: 'C', octave: 4, freq: 261.63 },
  duration: 1,
  startBeat: 0,
}

/** One note of a song in B flat natural minor, with `over` in place. */
export const sheetAt = (over: Partial<SheetProps> = {}): SheetProps => ({
  melody: () => [NOTE],
  musicKey: () => 'Bb',
  scaleType: () => 'natural-minor',
  ...over,
})

/** A page with nothing engraved on it. */
export const NO_STAFF: SheetLayout = {
  width: 390,
  height: 200,
  notes: [],
  systems: [],
  clef: 'treble',
  beatsPerBar: 4,
  totalBeats: 1,
}
