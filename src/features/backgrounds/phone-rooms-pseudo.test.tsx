// ============================================================
// The phone's room pictures in the pseudo-language
// ============================================================
//
// The picker as the Karaoke room, the Ear Lab, the Sing room and the Piano
// and Guitar rooms show it, opened in English and turned with it up: at rest,
// while a choice is made and once it has failed. The rooms' names are names
// of places and stay; nothing else does, and every message is read, so a room
// a phone lists without a line of its own would show here.

import { cleanup, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('./room-pictures.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ ROOM_PICTURES: object }>()
  return {
    ...module,
    ROOM_PICTURES: noteAsked('i18n:room-pictures', module.ROOM_PICTURES),
  }
})

import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import type { PhoneSurface } from './phone-rooms.fixture'
import { openPictures, PHONE_SURFACES } from './phone-rooms.fixture'

afterEach(cleanup)

const ROOMS: Record<PhoneSurface, readonly string[]> = {
  karaoke: ['Mercury Theatre', 'Tokyo Cyber', 'Broadway Theater'],
  ear: ['Regulator Room', 'Glasshouse Bench'],
  sing: ['Retro Analog Studio', 'Rehearsal Attic', 'Choir Room'],
  piano: [
    'Afterglow Studio',
    'Morning Conservatory',
    'Nocturne Studio',
    'Brick Practice Loft',
    'Quiet Music Library',
    'Ambient LED Studio',
  ],
  guitar: [
    'Velvet Rehearsal',
    'Valve Corner',
    'Blue-hour Roof',
    'Daylight Loft',
    'Midnight Canyon',
  ],
}

/**
 * The lines of a picker at rest: its two names, then for each room the
 * picture with nothing said of it, the name, the line and "Included", and
 * the mark on the one in use.
 */
const atRest = (surface: PhoneSurface): number => 3 + 4 * ROOMS[surface].length

/** A room other than the one in use. */
const another = (surface: PhoneSurface): number =>
  surface === 'karaoke' ? 0 : 1

describe.each(PHONE_SURFACES)(
  'the pictures of %s, in the pseudo-language',
  (surface) => {
    it('turn, but for the names of the rooms', () => {
      const { element } = openPictures(surface)
      const lines = atRest(surface)
      expect(turned(element, ROOMS[surface])).toEqual([lines, lines, []])
    })

    it('turn while a choice is being made', () => {
      const open = openPictures(
        surface,
        async () => new Promise(() => undefined),
      )
      open.choose(another(surface))
      const lines = atRest(surface) + 1
      expect(turned(open.element, ROOMS[surface])).toEqual([lines, lines, []])
    })

    it('turn once a choice has failed', async () => {
      const open = openPictures(surface, async () =>
        Promise.reject(new Error('no')),
      )
      open.choose(another(surface))
      await screen.findByText(
        'That background could not be selected. Try again.',
      )
      const lines = atRest(surface) + 1
      expect(turned(open.element, ROOMS[surface])).toEqual([lines, lines, []])
    })
  },
)

describe('the messages', () => {
  it('are each on one of these pictures', () => {
    expect(neverAsked('i18n:room-pictures')).toEqual([])
  })
})
