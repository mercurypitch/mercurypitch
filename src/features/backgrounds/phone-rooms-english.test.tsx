// ============================================================
// The phone's room pictures in English, word for word
// ============================================================
//
// The picker as the Karaoke room, the Ear Lab, the Sing room and the Piano
// and Guitar rooms show it: its name, each picture with its line, the mark on
// the one in use, what it says while a choice is made, and what it says when
// the choice failed.
//
// The first three rooms' were written before the English moved into messages,
// and left as they were by the move.

import { cleanup, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import type { PhoneSurface } from './phone-rooms.fixture'
import { openPictures } from './phone-rooms.fixture'

afterEach(cleanup)

type Picture = readonly [name: string, line: string]

const PICKER: Record<
  PhoneSurface,
  { name: string; inUse: number; pictures: readonly Picture[]; busy: string }
> = {
  karaoke: {
    name: 'Choose your karaoke stage',
    inUse: 2,
    pictures: [
      ['Mercury Theatre', 'Included stage'],
      ['Tokyo Cyber', 'Rain-slick neon, three floors up'],
      ['Broadway Theater', 'A gilded proscenium arch and an empty house'],
    ],
    busy: 'Preparing your stage…',
  },
  ear: {
    name: 'Choose your Ear Lab room',
    inUse: 0,
    pictures: [
      [
        'Regulator Room',
        'A chronometer workshop after hours, one lamp on the bench',
      ],
      [
        'Glasshouse Bench',
        'The same bench in a Victorian glasshouse at morning',
      ],
    ],
    busy: 'Preparing your room…',
  },
  sing: {
    name: 'Choose your Sing room',
    inUse: 0,
    pictures: [
      [
        'Retro Analog Studio',
        'A walnut control room, the console lit under one pendant',
      ],
      [
        'Rehearsal Attic',
        'Oak rafters, an upright piano, one brass lamp at night',
      ],
      ['Choir Room', 'Empty risers after hours, one lamp by the music stand'],
    ],
    busy: 'Preparing your room…',
  },
  piano: {
    name: 'Choose your Piano room',
    inUse: 0,
    pictures: [
      ['Afterglow Studio', 'Blue-hour focus around a concert grand'],
      [
        'Morning Conservatory',
        'Warm daylight for an unhurried practice session',
      ],
      [
        'Nocturne Studio',
        'A blue-black studio shaped for quiet evening practice',
      ],
      ['Brick Practice Loft', 'An open rehearsal loft in warm brick'],
      [
        'Quiet Music Library',
        'A book-lined practice room with a soft after-hours glow',
      ],
      ['Ambient LED Studio', 'A dark studio washed in slow color'],
    ],
    busy: 'Preparing your room…',
  },
  guitar: {
    name: 'Choose your Guitar room',
    inUse: 0,
    pictures: [
      ['Velvet Rehearsal', 'Amber lamps, curtains drawn'],
      ['Valve Corner', 'Warm glass, stacked cabinets'],
      ['Blue-hour Roof', 'City dusk, open air'],
      ['Daylight Loft', 'Bright windows, bare floor'],
      ['Midnight Canyon', 'Desert rock, one amp, and the night sky'],
    ],
    busy: 'Preparing your room…',
  },
}

const SURFACES = Object.keys(PICKER) as PhoneSurface[]

function says(surface: PhoneSurface): string[] {
  const { name, inUse, pictures } = PICKER[surface]
  return [
    `name: ${name}`,
    'name: Available backgrounds',
    ...pictures.flatMap(([room, line], index) => [
      room,
      ...(index === inUse ? [' Selected'] : []),
      line,
      'Included',
    ]),
  ]
}

describe.each(SURFACES)('the pictures of %s', (surface) => {
  it('are named, each with its line, and the one in use is marked', () => {
    expect(openPictures(surface).said()).toEqual(says(surface))
  })

  it('say that a choice is being made', () => {
    const open = openPictures(surface, async () => new Promise(() => undefined))
    open.choose(PICKER[surface].inUse === 0 ? 1 : 0)
    expect(open.said()).toEqual([...says(surface), PICKER[surface].busy])
  })

  it('say that a choice failed', async () => {
    const open = openPictures(surface, async () =>
      Promise.reject(new Error('no')),
    )
    open.choose(PICKER[surface].inUse === 0 ? 1 : 0)
    await screen.findByText('That background could not be selected. Try again.')
    expect(open.said()).toEqual([
      ...says(surface),
      'That background could not be selected. Try again.',
    ])
  })
})
