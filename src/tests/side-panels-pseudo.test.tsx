// ============================================================
// The panels at the side of the website, in the pseudo-language
// ============================================================
//
// Every screen of side-panels.fixture.tsx, opened in English and turned with
// it up: each line of it comes through the language layer, a singer's own
// names and titles aside. The walk is held to every message of the modules it
// opens, so one that no screen shows is named here with its reason.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<object>()),
  isPhoneStage: () => false,
}))
vi.mock('@/lib/device-tier', async (original) => ({
  ...(await original<object>()),
  isTvDevice: vi.fn(() => false),
}))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: vi.fn(() => []),
  getGroupsReactive: vi.fn(() => []),
  karaokeActiveGroupId: vi.fn(() => null),
  setKaraokeActiveGroupId: vi.fn(),
}))
vi.mock('@/stores/karaoke-playlist-store', () => ({
  activePlaylistId: vi.fn(() => null),
  currentIndex: vi.fn(() => 0),
  currentSong: vi.fn(() => null),
  getPlaylist: vi.fn(() => undefined),
  getPlaylistsReactive: vi.fn(() => []),
  isPlaylistActive: vi.fn(() => false),
  nextSong: vi.fn(() => null),
  queue: vi.fn(() => []),
  startPlaylist: vi.fn(),
}))
vi.mock('@/features/sidebar/sidebar-registry', () => ({
  SIDEBAR_PANELS: {},
  sidebarPanelIdsFor: () => [],
}))
vi.mock('@/components/SessionGroupTabs', () => ({
  SessionGroupTabs: () => null,
}))
vi.mock('@/components/CharacterIcons', () => ({
  CharacterIcons: (props: { onSelect: (name: string) => void }) => (
    <button data-testid="a-voice" onClick={() => props.onSelect('aria')} />
  ),
}))
vi.mock('@/components/MicSensitivityControls', () => ({
  MicSensitivityControls: () => null,
}))
vi.mock('@/components/StreakCalendar', () => ({ StreakCalendar: () => null }))
vi.mock('@/features/practice-intelligence/components/CalendarHeatmap', () => ({
  CalendarHeatmap: () => null,
}))
vi.mock('@/components/jam/JamNetworkPanel', () => ({
  JamNetworkPanel: () => null,
  jamNetworkPanelAvailable: vi.fn(() => false),
}))
vi.mock('@/components/jam/JamPeerList', () => ({ JamPeerList: () => null }))
vi.mock('@/components/jam/JamPickerList', () => ({ JamPickerList: () => null }))
vi.mock('@/components/jam/JamPitchDisplay', () => ({
  JamPitchDisplay: () => null,
}))
vi.mock('@/components/jam/JamRoomCode', () => ({ JamRoomCode: () => null }))
vi.mock('@/components/jam/JamSourcePicker', () => ({
  JamSourcePicker: () => null,
}))

vi.mock('@/components/app-sidebar.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:app-sidebar',
    'APP_SIDEBAR',
    original,
  ),
)
vi.mock('@/features/sidebar/panels/jam-rail.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:jam-rail',
    'JAM_RAIL',
    original,
  ),
)
vi.mock('@/features/sidebar/panels/karaoke-rail.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:karaoke-rail',
    'KARAOKE_RAIL',
    original,
  ),
)
vi.mock('@/features/sidebar/panels/studio-rail.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:studio-rail',
    'STUDIO_RAIL',
    original,
  ),
)

import { STUDIO_RAIL } from '@/features/sidebar/panels/studio-rail.messages'
import { formatDate } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { notifications } from '@/stores/notifications-store'
import { turned } from './helpers/language-turned'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'
import { SCREENS as MENUS } from './menus.fixture'
import type { Screen } from './side-panels.fixture'
import { chooseVoice, clearAway, NAMES, SAVED_BY_THE_APP, SCREENS, } from './side-panels.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]
const SAVED = Object.keys(SAVED_BY_THE_APP) as (keyof typeof SAVED_BY_THE_APP)[]

/** Names, and the two days in the list of songs as the language layer writes
 *  them. */
const GIVEN = [
  ...NAMES,
  formatDate(new Date(2026, 4, 8), { month: 'short', day: 'numeric' }),
  formatDate(new Date(2025, 4, 13), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }),
]

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the panels at the side, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', (name) => {
    const [before, after, plain] = turned(SCREENS[name](), GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(SAVED)('turns the name of %s', (name) => {
    const [before, after, plain] = turned(SAVED_BY_THE_APP[name]())
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it('writes the day in a song’s row as the translation has it', () => {
    // English alone writes it in small letters there.
    setAppLocale('en-XA')
    const row = SCREENS['the songs of Studio']().querySelector('li button')
    const said = row?.getAttribute('aria-label')?.split(', ').at(-1)
    expect(said).toBe(STUDIO_RAIL.editedToday)
    expect(said).not.toBe(said?.toLowerCase())
  })

  it('turns what is said of the voice that was chosen', () => {
    setAppLocale('en-XA')
    chooseVoice()
    const said = notifications().map((notice) => notice.message)
    expect(said).toHaveLength(1)
    expect(said.filter((line) => holdsPlain(line, ['Aria']))).toEqual([])
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    for (const name of EVERY) {
      SCREENS[name]()
      clearAway()
    }
    chooseVoice()
    // What they stand in, which menus-pseudo.test.tsx turns.
    MENUS['the panel at the side']()
    MENUS['the panel at the side, closed']()

    const left = [
      'i18n:jam-rail',
      'i18n:karaoke-rail',
      'i18n:app-sidebar',
      'i18n:studio-rail',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([])
  })
})
