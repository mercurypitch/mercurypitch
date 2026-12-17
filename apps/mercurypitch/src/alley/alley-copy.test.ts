// The alley's words, read as a singer reads them. A store build may promise
// no room that is not there (App Review 2.1), so no line here says a room is
// coming, and every door is named for what its tab does on a phone today.

import { describe, expect, it } from 'vitest'
import { roomName } from '@/features/rooms/room-names'
import { ALLEY_COPY, DOOR_LINE, DOOR_ROOM_LABEL, doorLabel, doorTitle, } from './alley-copy'
import { DOORS } from './alley-plate'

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
    for (const words of everyWord()) {
      expect(words).not.toMatch(/\bsoon\b/iu)
      expect(words).not.toMatch(/on the way|to come|not yet|later/iu)
    }
  })

  it('carry no dash a person would read', () => {
    for (const words of everyWord())
      expect(words).not.toMatch(/[\u2013\u2014]/u)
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
      'Piano, Nocturne Studio. Falling notes. Play along.',
      'Karaoke, Broadway Theater. Sing your favorite songs.',
      'Sing, Retro Analog Studio. A live stage for your voice.',
      'Guitar, Alpine Lodge. Tuner, fretboard and tab.',
    ])
  })

  it("claim no MIDI for the Piano: an iPhone's web view has none to give it", () => {
    expect(DOOR_LINE.piano).not.toMatch(/midi/iu)
  })
})
