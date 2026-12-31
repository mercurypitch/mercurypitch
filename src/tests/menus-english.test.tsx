// ============================================================
// The website's menus, in English
// ============================================================
//
// Every screen of menus.fixture.tsx, word for word: what it shows and what it
// says to a screen reader, with the two places outside the menus that say a
// tab's name (the question before a tour) or answer a press in them (the link
// that is copied for the desktop).
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<object>()),
  isNarrow: () => true,
}))
vi.mock('@/features/sidebar/sidebar-registry', () => ({
  SIDEBAR_PANELS: {},
  sidebarPanelIdsFor: () => [],
}))

import { TAB_EXERCISES } from '@/features/tabs/constants'
import { platform } from '@/lib/platform'
import { answerTourAsk, provideTourDetour, tourAsk } from '@/lib/tour-screen'
import { startPageTour } from '@/stores/app-store'
import { notifications } from '@/stores/notifications-store'
import { saidIn } from './helpers/said-in'
import type { Screen } from './menus.fixture'
import { clearAway, copyTheLink, SCREENS } from './menus.fixture'

beforeEach(clearAway)
afterEach(clearAway)

/** A tab with its name beside its picture. */
const tab = (name: string, full = name): string[] => [`name: ${full}`, name]

/** A tab as its picture alone: the name is a tip. */
const picture = (name: string, full = name): string[] => [
  `name: ${full}`,
  `tip: ${name}`,
  name,
]

const TABS = {
  home: ['Home'],
  path: ['Path', 'The Ascent guided path'],
  progress: ['Progress', 'Practice progress'],
  voiceHistory: ['Hear Yourself', 'Hear Yourself take history'],
  singing: ['Singing', 'Singing practice'],
  piano: ['Piano', 'Falling notes piano'],
  guitar: ['Guitar', 'Guitar practice'],
  exercises: ['Exercises', 'Singing Exercises'],
  challenges: ['Challenges'],
  earLab: ['Ear Lab'],
  karaoke: ['Karaoke'],
  jam: ['Jam', 'Jam session'],
  community: ['Community'],
  leaderboard: ['Leaderboard'],
  studio: ['Studio', 'Studio audio projects'],
  compose: ['Compose', 'Compose melodies'],
  analysis: ['Analysis', 'Vocal analysis'],
  settings: ['Settings'],
} satisfies Record<string, [name: string, full?: string]>

type Tab = keyof typeof TABS
const tabs = (...names: Tab[]): string[] =>
  names.flatMap((name) => {
    const [short, full]: [string, string?] = TABS[name]
    return tab(short, full)
  })
const pictures = (...names: Tab[]): string[] =>
  names.flatMap((name) => {
    const [short, full]: [string, string?] = TABS[name]
    return picture(short, full)
  })

const DRUMS = ['name: Drums \u2014 open Drum Night room', 'Drums']
const YOU = [...tabs('home', 'path', 'progress'), 'name: More You tabs']
const PRACTICE = [
  ...tabs('singing', 'piano', 'guitar'),
  ...DRUMS,
  'name: More Practice tabs',
]
const PLAY = [...tabs('karaoke', 'jam', 'community'), 'name: More Play tabs']

/** A door to a room of its own, as a row of the sheet. */
const door = (room: string): string[] => [
  `name: ${room} \u2014 open standalone room`,
  room,
  'Open the standalone room',
]
const DESKTOP = [
  'The full studio (piano-roll editor, vocal analysis, stem mixing) lives on desktop.',
  'Copy link',
]

const phone = (instrument: Tab): string[] => [
  'name: Primary navigation',
  ...tabs('home', 'path', 'progress', instrument),
  'name: More tabs',
  'More',
]

const side = (title: string, tour: boolean): string[] => [
  `tip: ${title}`,
  'name: Close menu',
  'tip: Close menu',
  'tip: Read-along chapters about the app',
  'Learn',
  'tip: Interactive guide tours',
  'Guide',
  ...(tour ? ['tip: Take a guided tour of this page', 'Tour'] : []),
]

const SAID: Record<Screen, string[]> = {
  'the row at the top': [
    'tip: Collapse You',
    'You',
    ...YOU,
    'tip: Collapse Practice',
    'Practice',
    ...PRACTICE,
    'tip: Collapse Play',
    'Play',
    ...PLAY,
    'tip: Collapse Create',
    'Create',
    ...tabs('studio', 'compose', 'settings'),
    'name: More Create tabs',
  ],
  'the row at the top without Studio': [
    'tip: Collapse You',
    'You',
    ...YOU,
    'tip: Collapse Practice',
    'Practice',
    ...PRACTICE,
    'tip: Collapse Play',
    'Play',
    ...PLAY,
    'tip: Collapse Studio',
    'Studio',
    ...tabs('compose', 'analysis', 'settings'),
  ],
  'the row at the top in the simple mode': [
    ...YOU,
    ...PRACTICE,
    ...tabs('studio', 'settings'),
  ],
  'the row at the top with You closed': [
    'tip: Expand You',
    'You',
    ...YOU,
    'tip: Collapse Practice',
    'Practice',
    ...PRACTICE,
    'tip: Collapse Play',
    'Play',
    ...PLAY,
    'tip: Collapse Create',
    'Create',
    ...tabs('studio', 'compose', 'settings'),
    'name: More Create tabs',
  ],
  'the row at the top as pictures': [
    ...pictures('home', 'path', 'progress'),
    'name: More You tabs',
    ...pictures('singing', 'piano', 'guitar'),
    'name: Drums \u2014 open Drum Night room',
    'tip: Drum Night room',
    'Drums',
    'name: More Practice tabs',
    ...pictures('karaoke', 'jam', 'community'),
    'name: More Play tabs',
    ...pictures('studio', 'compose', 'settings'),
    'name: More Create tabs',
  ],
  'the row at the top as pictures, for a guitarist': [
    ...pictures('home', 'path', 'progress'),
    'name: More You tabs',
    ...pictures('guitar', 'earLab'),
    'name: Drums \u2014 open Drum Night room',
    'tip: Drum Night room',
    'Drums',
    ...pictures('community', 'leaderboard', 'studio', 'settings'),
  ],
  'the menu of You': ['name: More You tabs', 'You', ...tabs('voiceHistory')],
  'the menu of Practice': [
    'name: More Practice tabs',
    'Practice',
    ...tabs('exercises', 'challenges', 'earLab'),
  ],
  'the menu of Play': ['name: More Play tabs', 'Play', ...tabs('leaderboard')],
  'the menu of Create': [
    'name: More Create tabs',
    'Create',
    ...tabs('analysis'),
  ],
  'the door to Drum Night as it opens': [...DRUMS, 'Opening Drum Night…'],
  'the phone’s bar': phone('singing'),
  'the phone’s bar for a pianist': phone('piano'),
  'the phone’s bar for a guitarist': phone('guitar'),
  'the sheet behind More': [
    'name: More tabs',
    ...tabs('voiceHistory'),
    ...door('Piano Night'),
    ...door('Guitar Night'),
    ...door('Drum Night'),
    ...tabs('exercises', 'challenges', 'earLab', 'karaoke', 'jam'),
    ...tabs('community', 'leaderboard', 'studio', 'compose', 'settings'),
    ...tabs('analysis'),
    ...DESKTOP,
  ],
  'the sheet behind More for a guitarist': [
    'name: More tabs',
    ...tabs('voiceHistory', 'earLab'),
    ...door('Drum Night'),
    ...tabs('community', 'leaderboard', 'studio', 'settings'),
    ...DESKTOP,
  ],
  'the panel at the side': side('Collapse sidebar', true),
  'the panel at the side of a page without a tour': side(
    'Collapse sidebar',
    false,
  ),
  'the panel at the side, closed': side('Expand sidebar', true),
}

describe('the website’s menus, in English', () => {
  it.each(Object.entries(SAID) as [Screen, string[]][])(
    'says %s as it did',
    async (name, said) => {
      expect(saidIn(await SCREENS[name]())).toEqual(said)
    },
  )

  it('shares the address under the product’s name, and says it is copied', async () => {
    await copyTheLink()
    expect(platform.share).toHaveBeenCalledWith({
      title: 'Mercury Pitch',
      url: window.location.origin,
    })
    await vi.waitFor(() =>
      expect(notifications().map((notice) => notice.message)).toEqual([
        'Link copied. Open it on your computer',
      ]),
    )
  })

  it('names the tab a tour is of, before it closes what is open there', () => {
    const takeBack = provideTourDetour((of) =>
      of === TAB_EXERCISES
        ? { name: 'Long Note', close: () => undefined }
        : null,
    )
    startPageTour(TAB_EXERCISES)
    expect(tourAsk()?.tour).toBe('the Exercises tour')
    answerTourAsk(false)
    takeBack()
  })
})
