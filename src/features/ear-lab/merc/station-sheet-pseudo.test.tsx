// ============================================================
// A station's sheet in the pseudo-language
// ============================================================
//
// Every word on a station's sheet comes through the language layer
// (station-sheet.messages.ts, with the station's title and its drills'
// names and units from their own modules): what the station measures, Merc's
// line, the choice between tapping and singing, each row and what a screen
// reader calls it, and the Field Book with songs and without. The Cloud
// lines are walked in each build. What is left is the songs' own names, and
// the name of the one drill Wild's sheet takes from the Wild's catalogue
// (lib/ear/wild.ts), which moves with the Wild.
//
// Each sheet is opened in English, and the app turns to the pseudo-language
// with it open: a word read once, as the sheet opened, would stay in English.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FacultyId } from '@/lib/ear/drills'
import type { Rating } from '@/lib/ear/elo'
import { WILD_DRILLS } from '@/lib/ear/wild'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import type { ThresholdReadingEntry } from '@/stores/ear-lab-store'
import { resetEarLabStore, setEarAnswerMode, setHomeAnswerMode, } from '@/stores/ear-lab-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { STATION_ORDER } from './stations'
import { StationSheet } from './StationSheet'

/** The build: the web's, until a case makes it a native one, with Cloud or without. */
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

/** Every drill's rating and reading while `measured`, settled or not. */
const kept = vi.hoisted(() => ({ measured: false, attempts: 20, songs: 0 }))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earPlayerRating: (): Rating => ({
    rating: 1420,
    attempts: kept.measured ? kept.attempts : 0,
  }),
  latestThresholdReading: (drillId: string): ThresholdReadingEntry | null =>
    kept.measured
      ? {
          drillId,
          value: 9.4,
          spread: 1,
          tracks: 1,
          at: 0,
          source: 'practice',
          provisional: kept.attempts < 20,
        }
      : null,
}))
vi.mock('@/features/ear-lab/wild-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  fieldBookSessions: () =>
    Array.from({ length: kept.songs }, (_, i) => ({
      sessionId: `song-${i}`,
      originalFile: { name: `${i + 1}.mp3` },
    })),
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

/** Letters the pseudo-language did not write: a word handed to a message
 *  as a value without coming through the layer, which a sweep lets pass. */
const PLAIN = /[a-z]+/giu

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  kept.measured = false
  kept.attempts = 20
  kept.songs = 0
})

afterEach(() => {
  cleanup()
  build.native = false
  build.cloud = false
  setAppLocale('en')
})

/** A sheet's text without the name its line takes from the Wild. */
const withoutWildName = (text: string | null): string | undefined =>
  text?.split(WILD_DRILLS['wild-echo'].name).join('')

/** How many pieces of text a sheet shows. */
function pieces(sheet: HTMLElement): number {
  const texts = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT)
  let count = 0
  while (texts.nextNode()) {
    if (texts.currentNode.nodeValue?.trim() !== '') count += 1
  }
  return count
}

/** Open a station's sheet in English. */
function openSheet(faculty: FacultyId): HTMLElement {
  setAppLocale('en')
  render(() => (
    <StationSheet
      faculty={faculty}
      lit={null}
      onStart={() => undefined}
      onOpenFieldBook={() => undefined}
      onClose={() => undefined}
    />
  ))
  return screen.getByTestId('merc-station-sheet')
}

/** Turn the open sheet from English to the pseudo-language, and list what
 *  did not come through the layer. A sheet that shows fewer pieces of text
 *  or more than it did in English, or none at all, is on the list too. */
function leftInEnglish(sheet: HTMLElement): string[] {
  const english = pieces(sheet)
  setAppLocale('en-XA')
  const turned = pieces(sheet)
  const names = [...sheet.querySelectorAll('[aria-label]')].map((named) =>
    named.getAttribute('aria-label'),
  )
  return [
    ...(english > 0 && turned === english
      ? []
      : [`${english} pieces of text, then ${turned}`]),
    ...plainEnglish(sheet),
    ...[withoutWildName(sheet.textContent), ...names].flatMap(
      (text) => text?.match(PLAIN) ?? [],
    ),
  ]
}

describe("a station's sheet in the pseudo-language", () => {
  it.each(STATION_ORDER)(
    '%s, with no number and with each it can have',
    (faculty) => {
      expect(leftInEnglish(openSheet(faculty)), 'unmeasured').toEqual([])
      cleanup()

      kept.measured = true
      kept.songs = 3
      expect(leftInEnglish(openSheet(faculty)), 'measured').toEqual([])
      cleanup()

      kept.attempts = 3
      expect(leftInEnglish(openSheet(faculty)), 'settling').toEqual([])
    },
  )

  it.each(STATION_ORDER)('%s, answered by singing', (faculty) => {
    setHomeAnswerMode('mic')
    for (const drill of ['echo', 'span', 'wild-echo']) {
      setEarAnswerMode(drill, 'mic')
    }
    kept.measured = true
    kept.songs = 1

    expect(leftInEnglish(openSheet(faculty))).toEqual([])
  })

  it("says Color's and Wild's lines and the empty Field Book in every build", () => {
    const said = [
      { native: false, cloud: false },
      { native: true, cloud: true },
      { native: true, cloud: false },
    ].map((which) => {
      Object.assign(build, which)
      const words = (['colour', 'wild'] as const).map((faculty) => {
        const sheet = openSheet(faculty)
        expect(leftInEnglish(sheet), JSON.stringify(which)).toEqual([])
        const text = sheet.textContent
        cleanup()
        return text
      })
      return words.join('\n')
    })
    // The web and a phone with Cloud say the same; without Cloud, another.
    expect(said[1]).toBe(said[0])
    expect(said[2]).not.toBe(said[0])
  })
})
