// ============================================================
// The Karaoke room's sheets in English, word for word
// ============================================================
//
// What opens over the stage: the options behind the gear, the songs, a
// song's menu, the room's pictures, and the option pinned beside the gear.
// Every line is held whole, where it stands, with what a screen reader
// hears of it, on each device where it names the one in hand, and with
// Mercury Pitch Cloud and without where that changes a line. The songs
// left are Cloud's own words (karaoke-songs.ts), so a stand-in says them,
// and so are the ways to import a song (KaraokeLibraryImports.tsx), which
// draw nothing here.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ cloud: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))
vi.mock('./KaraokeLibraryImports', () => ({
  LibraryImportHead: () => null,
  LibraryQueueRows: () => null,
  SongNewMark: () => null,
  libraryQueueLength: () => 0,
}))
vi.mock('@/features/backgrounds/PremiumBackgroundPicker', () => ({
  PremiumBackgroundPicker: (props: {
    onSelect: (option: { id: string; label: string }) => boolean
  }) => (
    <button
      data-testid="a-picture"
      onClick={() => props.onSelect({ id: 'tokyo', label: 'Tokyo Cyber' })}
    />
  ),
}))

import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { pinnedRoomToggle } from './karaoke-pinned-toggle'
import { GOODBYE, notesOf, openOptions, openPicker, openSongs, PAPER, } from './karaoke-room.fixture'
import { resetKaraokeRoomForTests, setKaraokeLyricsSize, setKaraokePinned, } from './karaoke-room-store'

/** The device in hand, by the word the app has for it. */
const DEVICES = [
  ['phone', () => () => undefined],
  ['iPad', actAsIpad],
  ['tablet', actAsAndroidTablet],
] as const

beforeEach(() => {
  build.cloud = false
  localStorage.clear()
  resetKaraokeRoomForTests()
})
afterEach(cleanup)

describe('the options behind the gear', () => {
  it('say every row, and name every control', () => {
    const left = { label: 'Songs this month', value: '18 of 20 left' }
    expect(saidIn(openOptions(notesOf('has them'), left))).toEqual([
      'name: Karaoke options',
      'Karaoke options',
      'Lyrics',
      'Text size',
      'name: Text size',
      'Small',
      'Medium',
      'Large',
      'Show notes over the lyrics',
      'This song has its notes',
      'name: Show notes over the lyrics',
      'Playing',
      'Play the next song automatically',
      'name: Play the next song automatically',
      'Key',
      "Moves the song to suit your voice. Tap the number for the song's own key.",
      'name: Key',
      'name: Lower the key',
      'name: Key 0, the original key',
      'tip: Back to the original key',
      '0',
      'name: Raise the key',
      'name: Find my key',
      'tip: Fit the song to your voice',
      'Find my key',
      'Music level',
      'The speaker button sets it while you sing',
      '70%',
      'name: Reset the music level to 100%',
      'Reset',
      'More',
      'Beside the gear',
      'One option, a tap away',
      'name: Beside the gear',
      'Nothing',
      'Text size',
      'Notes over the lyrics',
      'The next song by itself',
      'Songs this month',
      'name: Songs this month: 18 of 20 left',
      '18 of 20 left',
      'Manage songs',
      'The studio: your groups, playlists and lyrics',
      'name: Manage songs',
      'Open',
      'All settings',
      'name: Open all settings',
      'Open',
    ])
  })

  it('say what the switch for the notes will do, and how far they have got', () => {
    const under = (options: HTMLElement): string[] => {
      const lines = saidIn(options)
      cleanup()
      return lines.slice(lines.indexOf('Show notes over the lyrics'), 11)
    }
    expect(under(openOptions(notesOf('can be read')))).toEqual([
      'Show notes over the lyrics',
      'Turning this on reads them from the vocal',
      'name: Show notes over the lyrics',
    ])
    expect(under(openOptions(notesOf('is being read')))).toEqual([
      'Show notes over the lyrics',
      'Reading the vocal to find the notes: 43%',
      'name: Show notes over the lyrics',
    ])
  })
})

describe('the option pinned beside the gear', () => {
  it('is named as its row in the options is', () => {
    const named = (): string | undefined =>
      pinnedRoomToggle(notesOf('has them'))?.label

    setKaraokePinned('lyrics-size')
    expect(named()).toBe('Text size: Medium')
    setKaraokeLyricsSize('bigger')
    expect(named()).toBe('Text size: Large')
    setKaraokeLyricsSize('smaller')
    expect(named()).toBe('Text size: Small')
    setKaraokePinned('notes')
    expect(named()).toBe('Show notes over the lyrics')
    setKaraokePinned('play-next')
    expect(named()).toBe('Play the next song automatically')
  })
})

describe("the songs' sheet", () => {
  it.each(DEVICES)(
    'says its rows and its headings, on the %s in hand',
    (device, act) => {
      const restore = act()
      expect(saidIn(openSongs([PAPER, GOODBYE]))).toEqual([
        'name: Songs',
        'Songs',
        'name: Close',
        'Find by singing',
        'Sing a bit of a song, and it plays from there',
        'Your songs',
        'Paper Moon Waltz',
        '4:31',
        'name: More for Paper Moon Waltz',
        'Examples',
        'Goodbye to Spring',
        'Josh Woodward · CC BY 4.0',
        '4:06',
        `Part of the app: they play with the ${device} offline.`,
      ])
      restore()
    },
  )

  it('says where imported songs go while there are none, with Cloud alone', () => {
    build.cloud = true
    expect(saidIn(openSongs([GOODBYE])).slice(5, 8)).toEqual([
      'Your songs',
      'Songs you import appear here.',
      'Examples',
    ])
    cleanup()
    build.cloud = false
    expect(saidIn(openSongs([GOODBYE]))[5]).toBe('Examples')
  })

  it.each(DEVICES)(
    'removes a song of the singer from the %s, in its menu',
    (device, act) => {
      const restore = act()
      openSongs([PAPER])
      fireEvent.click(
        screen.getByRole('button', { name: 'More for Paper Moon Waltz' }),
      )
      expect(saidIn(screen.getByRole('menu'))).toEqual([
        'name: Paper Moon Waltz',
        `Remove from this ${device}`,
      ])
      restore()
    },
  )
})

describe("the room's pictures", () => {
  it.each(DEVICES)(
    'say what they are, and where the choice stays, on the %s in hand',
    (device, act) => {
      const restore = act()
      expect(saidIn(openPicker())).toEqual([
        'name: Choose your Karaoke room',
        'Your room',
        `The room is the picture behind your songs. Your choice stays on this ${device}.`,
      ])
      restore()
    },
  )

  it('tell a screen reader which one was chosen', () => {
    const sheet = openPicker()
    fireEvent.click(screen.getByTestId('a-picture'))
    expect(
      within(sheet)
        .getAllByRole('status')
        .map((said) => said.textContent)
        .filter((said) => said !== ''),
    ).toEqual(['Tokyo Cyber selected.'])
  })
})
