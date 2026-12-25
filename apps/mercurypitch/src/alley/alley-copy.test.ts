// The alley's words, read as a singer reads them. A store build may promise
// no room that is not there (App Review 2.1), so no line here says a room is
// coming, and every door is named for what its tab does on a phone today.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { roomName } from '@/features/rooms/room-names'
import { ALLEY_COPY, DOOR_LINE, DOOR_ROOM_LABEL, doorLabel, doorTitle, } from './alley-copy'
import { DOORS } from './alley-plate'

// Which build the words are read in: the app, and whether it imports songs
// (Mercury Pitch Cloud). A hoisted getter, so one file reads all three.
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

/** The builds a door's line is read in: the tests' own, with Cloud, without. */
const BUILDS = [
  { native: false, cloud: false },
  { native: true, cloud: true },
  { native: true, cloud: false },
]

const inBuild = (to: { native: boolean; cloud: boolean }): void => {
  build.native = to.native
  build.cloud = to.cloud
}

afterEach(() => {
  inBuild({ native: false, cloud: false })
})

/** Every string the alley can put on screen or in a screen reader's mouth. */
const everyWord = (): string[] => [
  ...Object.values(ALLEY_COPY),
  ...Object.values(DOOR_ROOM_LABEL),
  ...Object.values(DOOR_LINE),
  ...DOORS.flatMap((door) => [
    doorLabel(door.key, roomName(door.roomId)),
    doorTitle(door.key, roomName(door.roomId)),
  ]),
]

describe("the alley's words", () => {
  it('promise no room that is not there', () => {
    for (const to of BUILDS) {
      inBuild(to)
      for (const words of everyWord()) {
        expect(words).not.toMatch(/\bsoon\b/iu)
        expect(words).not.toMatch(/on the way|to come|not yet|later/iu)
      }
    }
  })

  it('carry no dash a person would read', () => {
    for (const to of BUILDS) {
      inBuild(to)
      for (const words of everyWord())
        expect(words).not.toMatch(/[\u2013\u2014]/u)
    }
  })

  it('name the rooms that are open on the first run, and nothing more', () => {
    expect(ALLEY_COPY.subline).toBe(
      'Open tonight: Sing, Karaoke, Ear Lab, Piano and Guitar.',
    )
    // Every door is in it, by the name its card wears.
    for (const door of DOORS) {
      expect(ALLEY_COPY.subline).toContain(DOOR_ROOM_LABEL[door.key])
    }
  })

  it('have a name and a line for each of the five doors, and none for Drums', () => {
    const keys = DOORS.map((door) => door.key).sort()
    expect(Object.keys(DOOR_ROOM_LABEL).sort()).toEqual(keys)
    expect(Object.keys(DOOR_LINE).sort()).toEqual(keys)
    expect(keys).toEqual(['ear', 'guitar', 'karaoke', 'piano', 'sing'])
  })

  it('say what each door is in one breath, for a screen reader', () => {
    expect(
      DOORS.map((door) => doorLabel(door.key, roomName(door.roomId))),
    ).toEqual([
      'Ear Lab, Workshop. Cents and milliseconds, never a percent.',
      'Piano, Afterglow Studio. Falling notes. Play along.',
      'Karaoke, Broadway Theater. Sing your favorite songs.',
      'Sing, Retro Analog Studio. A live stage for your voice.',
      'Guitar, Velvet Rehearsal. Your tabs, bar by bar.',
    ])
  })

  it("claim no MIDI for the Piano: an iPhone's web view has none to give it", () => {
    expect(DOOR_LINE.piano).not.toMatch(/midi/iu)
  })

  it("speak of the singer's own songs at the Karaoke door of a build that imports them", () => {
    inBuild({ native: true, cloud: true })
    expect(DOOR_LINE.karaoke).toBe('Sing your favorite songs.')
  })

  it('promise no song of their own at the Karaoke door of a build without Cloud, which holds the examples', () => {
    inBuild({ native: true, cloud: false })
    const karaoke = DOORS.find((door) => door.key === 'karaoke')
    expect(DOOR_LINE.karaoke).toBe('Sing along with the words.')
    expect(
      karaoke === undefined
        ? null
        : doorLabel('karaoke', roomName(karaoke.roomId)),
    ).toBe('Karaoke, Broadway Theater. Sing along with the words.')
  })
})
