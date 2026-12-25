// ============================================================
// The alley's doors in English, word for word
// ============================================================
//
// What each door says to a screen reader and on its card, built with the
// venue's name, held to its whole English in each build: the tests' own,
// a build with Cloud, and one without, whose Karaoke door promises no song
// of the singer's own. Written before the English moved into messages, and
// left as it was by the move.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { roomName } from '@/features/rooms/room-names'
import { doorLabel, doorTitle } from './alley-copy'
import { DOORS } from './alley-plate'

const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

afterEach(() => {
  build.native = false
  build.cloud = false
})

const labels = () =>
  DOORS.map((door) => doorLabel(door.key, roomName(door.roomId)))

describe("the doors' names, word for word", () => {
  it('say the room, the venue and the line in one breath, with Cloud', () => {
    build.native = true
    build.cloud = true

    expect(labels()).toEqual([
      'Ear Lab, Workshop. Cents and milliseconds, never a percent.',
      'Piano, Afterglow Studio. Falling notes. Play along.',
      'Karaoke, Broadway Theater. Sing your favorite songs.',
      'Sing, Retro Analog Studio. A live stage for your voice.',
      'Guitar, Velvet Rehearsal. Your tabs, bar by bar.',
    ])
  })

  it('say the Karaoke door holds the words, without Cloud', () => {
    build.native = true
    build.cloud = false

    expect(labels()).toEqual([
      'Ear Lab, Workshop. Cents and milliseconds, never a percent.',
      'Piano, Afterglow Studio. Falling notes. Play along.',
      'Karaoke, Broadway Theater. Sing along with the words.',
      'Sing, Retro Analog Studio. A live stage for your voice.',
      'Guitar, Velvet Rehearsal. Your tabs, bar by bar.',
    ])
  })

  it('carry any venue name as it is written', () => {
    expect(doorLabel('sing', 'The Blue Room')).toBe(
      'Sing, The Blue Room. A live stage for your voice.',
    )
    expect(doorTitle('guitar', 'The Blue Room')).toBe('Guitar · The Blue Room')
  })
})

describe("the doors' cards, word for word", () => {
  it('name the room and the venue, a middle dot between', () => {
    expect(
      DOORS.map((door) => doorTitle(door.key, roomName(door.roomId))),
    ).toEqual([
      'Ear Lab · Workshop',
      'Piano · Afterglow Studio',
      'Karaoke · Broadway Theater',
      'Sing · Retro Analog Studio',
      'Guitar · Velvet Rehearsal',
    ])
  })
})
