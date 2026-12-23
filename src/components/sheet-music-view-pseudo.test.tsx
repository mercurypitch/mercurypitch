// ============================================================
// The sheet view in the pseudo-language
// ============================================================
//
// What the view writes around its staff comes through the language layer
// (sheet-music.messages.ts), so a view that stands open while the language
// changes shows none of it in plain English: its heading in every scale the
// app has and in those a library melody carries, what a click does, and the
// lines that stand in the staff's place. What it still shows is named: a
// song's title, a scale the singer built, by its own name, and the words
// the engraver threw, which are the library's. The walk comes to every
// message of the module, so to a case for each scale.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Renderer from '@/lib/sheet-music-renderer'

const engraver = vi.hoisted(() => ({
  fonts: async (): Promise<void> => Promise.resolve(),
  draw: (): unknown => null,
}))

vi.mock('@/lib/sheet-music-fonts', () => ({
  ensureSheetMusicFonts: async () => engraver.fonts(),
}))
vi.mock('@/lib/sheet-music-renderer', async (importOriginal) => ({
  ...(await importOriginal<typeof Renderer>()),
  renderSheetMusic: () => engraver.draw(),
}))
vi.mock('./sheet-music.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { SHEET_MUSIC } = await importOriginal<{ SHEET_MUSIC: object }>()
  return { SHEET_MUSIC: noteAsked('i18n:sheet-music', SHEET_MUSIC) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { SCALE_DEFINITIONS } from '@/lib/scale-data'
import { setSheetInteractionMode } from '@/stores/settings-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { SheetProps } from './sheet-music-view.fixture'
import { NO_STAFF, sheetAt } from './sheet-music-view.fixture'
import { SheetMusicView } from './SheetMusicView'

/** The heading of a view that was open as the language changed. */
const heading = (over: Partial<SheetProps> = {}): Element => {
  setAppLocale('en')
  const { container } = render(() => <SheetMusicView {...sheetAt(over)} />)
  setAppLocale('en-XA')
  return container.querySelector('header')!
}

const editable = (mode: 'edit' | 'scrub'): Element => {
  setSheetInteractionMode(mode)
  return heading({ onMelodyChange: () => undefined })
}

/** What stands in the staff's place, there as the language changed. */
const inPlaceOfStaff = async (
  role: 'status' | 'alert',
  over: Partial<SheetProps> = {},
): Promise<Element> => {
  setAppLocale('en')
  render(() => <SheetMusicView {...sheetAt(over)} />)
  const line = await screen.findByRole(role)
  setAppLocale('en-XA')
  return line
}

const SCALES = [...Object.keys(SCALE_DEFINITIONS), 'minor', 'pentatonic']

/** Each heading the view can have, with how much it says. */
const HEADINGS: Record<string, [() => Element, number]> = {
  ...Object.fromEntries(
    SCALES.map((scale) => [
      `in ${scale}`,
      [() => heading({ scaleType: () => scale }), 3],
    ]),
  ),
  'while the song plays': [() => heading({ isPlaying: () => true }), 3],
  'where a click adds a note': [() => editable('edit'), 8],
  'where a click moves the song': [() => editable('scrub'), 8],
}

/** Each line that can stand in the staff's place. */
const PLACES: Record<string, () => Promise<Element>> = {
  'with no notes': async () => inPlaceOfStaff('status', { melody: () => [] }),
  'while its font loads': async () => {
    engraver.fonts = async () => new Promise(() => undefined)
    return inPlaceOfStaff('status')
  },
  'when its font did not arrive': async () => {
    engraver.fonts = async () => Promise.reject(new Error('Bravura'))
    return inPlaceOfStaff('alert')
  },
  'when the score could not be drawn': async () => {
    engraver.draw = () => {
      // eslint-disable-next-line no-throw-literal -- a thrown value that is no Error is the case under test
      throw 'nothing to say'
    }
    return inPlaceOfStaff('alert')
  },
}

beforeEach(() => {
  engraver.fonts = async () => Promise.resolve()
  engraver.draw = () => NO_STAFF
})

afterEach(() => {
  cleanup()
  setSheetInteractionMode('edit')
})

describe('the sheet view in the pseudo-language', () => {
  it.each(Object.entries(HEADINGS))(
    'says nothing in plain English in its heading %s',
    (_, [open, lines]) => {
      const root = open()

      expect([saidIn(root).length, plainIn(root)]).toEqual([lines, []])
    },
  )

  it.each(Object.entries(PLACES))(
    "says nothing in plain English in the staff's place %s",
    async (_, open) => {
      const line = await open()

      expect([saidIn(line).length, plainIn(line)]).toEqual([2, []])
    },
  )

  it('leaves a title, and a scale the singer built, as they are named', () => {
    const root = heading({
      melodyName: () => 'Canon in D',
      scaleType: () => 'custom:Morning',
    })

    expect(plainIn(root)).toEqual([
      saidIn(root)[0],
      'tip: Canon in D',
      'Canon in D',
    ])
    expect(plainIn(root, ['Canon in D', 'custom:Morning'])).toEqual([])
  })

  it("leaves the engraver's own words as they came", async () => {
    const why = 'BadArguments: Too many ticks.'
    engraver.draw = () => {
      throw new Error(why)
    }

    expect(plainIn(await inPlaceOfStaff('alert'))).toEqual([why])
  })

  it('comes to every message there is', async () => {
    for (const [open] of Object.values(HEADINGS)) open()
    heading({ scaleType: () => 'custom:Morning' })
    cleanup()
    for (const open of Object.values(PLACES)) {
      await open()
      cleanup()
      engraver.fonts = async () => Promise.resolve()
    }

    expect(neverAsked('i18n:sheet-music')).toEqual([])
  })
})
