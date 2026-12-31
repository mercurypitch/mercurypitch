// ============================================================
// What stands around every page of the website, in English
// ============================================================
//
// Every screen of page-around.fixture.tsx, word for word: what it shows and
// what it says to a screen reader. The words of the cookie banner and of the
// two legal lines are held to the letter, no-break spaces with them.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  GOOGLE_ADS_TAG_ID: 'AW-TEST',
  GA4_MEASUREMENT_ID: 'G-TEST',
  APP_VERSION: '9.9.9',
  COMMIT_SHA: 'abc1234',
}))
vi.mock('@/components/account/HeaderAccount', () => ({
  HeaderAccount: () => null,
}))

import { COMPOSE_VIEWS } from '@/components/compose/ComposeToolbar'
import { micManager } from '@/lib/mic-manager'
import { notifications } from '@/stores/notifications-store'
import { saidIn } from './helpers/said-in'
import type { Screen } from './page-around.fixture'
import { clearAway, GRADED, gradeFor, SCREENS, useMicHere, } from './page-around.fixture'

afterEach(clearAway)

const HEAD = [
  'name: Menu',
  'tip: Menu',
  'name: MercuryPitch: go to Practice',
  'tip: Go to Practice',
  'MercuryPitch',
]
const BADGE = [
  'name: Show the changelog',
  "tip: MercuryPitch v9.9.9 (abc1234) — what's new",
  'v9.9.9',
  'name: Support MercuryPitch',
  'tip: Support MercuryPitch',
]
const INSTALL = [
  'name: Install MercuryPitch as an app',
  'tip: Install MercuryPitch as an app',
  'Install app',
]

/** Cookie settings, with the line about the choice over the question. */
const cookies = (line: string): string[] => [
  'name: Cookie consent',
  line,
  'name: Close cookie settings',
  "We'd like to use Google cookies to measure our ads and see how the site is used. Pitch detection runs on your device either way. Privacy\u00a0Notice",
  'Decline',
  'Accept',
]

const OLD_BUILD = 'A new version of Mercury Pitch is ready'

/** The question about a microphone another tab has. */
const micElsewhere = (line: string): string[] => [
  'Your mic is open in another tab',
  line,
  'Cancel',
  ' Use it here',
]

const compose = (name: string, tip = name): string[] => [
  `tip: ${tip}`,
  name,
  'name: Editor view',
  'tip: Piano Roll',
  ' Piano Roll',
  'tip: Sheet Music',
  ' Sheet Music',
  'tip: Split piano roll and sheet music',
  ' Split',
  'tip: Session Editor',
  ' Session Editor',
  'name: Compose mode',
  'tip: Melody preset: pitched note rows',
  ' Melody',
  'tip: Drum preset: GM drum lanes with synthesized kit sounds',
  ' Drums',
]

const RUN = [
  '×',
  'Run Complete!',
  'Pitch Perfect!',
  '91%',
  '12 notes · 8.4¢ avg',
  '2',
  'Perfect',
  '1',
  'Excellent',
  '1',
  'Good',
  '1',
  'Okay',
  '1',
  'Off',
  'name: Try again',
  'tip: Try again',
  ' Try Again',
  'name: Close',
  'tip: Close',
  ' Close',
]
const SPARKLINE = 'name: Score trend sparkline'

const SAID: Record<Screen, string[]> = {
  'the header': [...HEAD, 'Voice Pitch Practice', ...BADGE],
  'the header over a song and who sings it': [
    ...HEAD,
    'tip: Now loaded: Blue Moon · Aria (Click to change)',
    'picture: ',
    'Blue Moon',
    'Aria',
    ...BADGE,
  ],
  'the header over a melody without a name': [
    ...HEAD,
    'tip: Now loaded: Untitled · Aria (Click to change)',
    'picture: ',
    'Untitled',
    'Aria',
    ...BADGE,
  ],
  'the header over a song for the piano': [
    ...HEAD,
    'tip: Now loaded: Blue Moon (Click to change)',
    'Blue Moon',
    ...BADGE,
  ],
  'the offer to install, in the header': [
    ...HEAD,
    'Voice Pitch Practice',
    ...INSTALL,
    ...BADGE,
  ],
  'the offer to install, in Settings': INSTALL,
  'the way to install on an iPhone': [
    'On iPhone and iPad, open the Share menu in Safari and choose Add to Home Screen.',
  ],
  'the version and the heart': BADGE,
  'the legal line of a page': [
    'name: Legal',
    'Privacy',
    'Terms',
    'Imprint',
    'Cookie settings',
  ],
  'what a new account accepts': [
    'By creating an account you accept our Terms. Our Privacy\u00a0Notice explains what we keep and why.',
  ],
  'what signing in accepts': [
    'By continuing, you accept our Terms. Our Privacy\u00a0Notice explains what we keep and why.',
  ],
  'the store chips before the listings': [
    'name: MercuryPitch phone apps',
    'name: Coming soon: App Store. Opens a video of the app on YouTube, in a new tab.',
    'Coming soon',
    'App Store',
    'name: Coming soon: Google Play. Opens a video of the app on YouTube, in a new tab.',
    'Coming soon',
    'Google Play',
  ],
  'the stores’ badges': [
    'name: MercuryPitch phone apps',
    'picture: Download on the App Store',
    'picture: Get it on Google Play',
  ],
  'Cookie settings before a choice': cookies(
    'You haven\u2019t made a choice for this site yet.',
  ),
  'Cookie settings after Accept': cookies(
    'You accepted cookies on 9 October 2026.',
  ),
  'Cookie settings after Decline': cookies(
    'You declined cookies on 9 October 2026.',
  ),
  'Cookie settings after an Accept of no known day': cookies(
    'You accepted cookies on this site.',
  ),
  'Cookie settings after a Decline of no known day': cookies(
    'You declined cookies on this site.',
  ),
  'Cookie settings after Decline was pressed in them': cookies(
    'Google cookies are off for this site.',
  ),
  'the notices': [
    'name: Notifications',
    'Blue Moon',
    'name: Dismiss notification',
  ],
  'Merc in a corner': [
    'name: Merc — drag to reposition, or press Enter to move to the next corner',
    'tip: Drag Merc anywhere',
  ],
  'a page of an old build that reloads': [
    OLD_BUILD,
    'Updating to the latest version…',
  ],
  'a page of an old build that asks': [
    OLD_BUILD,
    'This page is running a build the server has already replaced, and the automatic update did not stick. Reload to fetch the latest version.',
    'Reload now',
  ],
  'a page that stayed after a link': [
    "Part of this page didn't load",
    'Reload to get the rest.',
    'Reload now',
  ],
  'a room that could not be loaded': [
    'The rehearsal room could not be loaded. Check your connection and reload the page.',
    'Reload',
  ],
  'a tab whose library moved on': [
    'This tab is out of date. Another tab updated Mercury Pitch while you were here. Reload to carry on. Nothing has been lost.',
    'Reload',
  ],
  'a tab that waits for another': [
    'Waiting on another tab. Mercury Pitch is open somewhere else on an older version, and it is holding your library while this one updates. Close the other tabs and this will carry on. Nothing has been lost.',
  ],
  'a microphone open in another tab': micElsewhere(
    'Another Mercury Pitch tab is already listening. Only one tab can use the microphone at a time.',
  ),
  'a microphone open in a tab with a name': micElsewhere(
    'The tab Late set is already listening. Only one tab can use the microphone at a time.',
  ),
  'Compose’s toolbar': compose('Blue Moon'),
  'Compose’s toolbar over a melody without a name': compose(
    'Untitled',
    'No melody loaded',
  ),
  'a run’s result': RUN,
  'a run’s result, after a better week': [
    ...RUN,
    'Recent Progress',
    'tip: Score: 80%',
    'tip: Score: 59.5%',
    SPARKLINE,
    '1 session this week · 70% avg',
    '↑ 20.0 pts/week',
    'tip: 32.5¢ avg deviation',
    'A4 32.5¢',
  ],
  'a run’s result, after a worse week': [
    ...RUN,
    'Recent Progress',
    'tip: Score: 60%',
    'tip: Score: 62%',
    'tip: Score: 80%',
    SPARKLINE,
    '2 sessions this week · 67% avg',
    '↓ 19.0 pts/week',
  ],
  'a run’s result, after a week like the last': [
    ...RUN,
    'Recent Progress',
    'tip: Score: 70%',
    'tip: Score: 70%',
    SPARKLINE,
    '1 session this week · 70% avg',
    '→ 0.0 pts/week',
  ],
  'a whole session’s summary': [
    '×',
    'Session Complete!',
    'Blue Moon',
    '84%',
    '3 items completed',
    'New Session',
    'Close',
  ],
  'the frame of the release page': [
    'New in 0.9',
    "What's new",
    "name: Close what's new",
    'One line for the release.',
    'Ear Lab',
    'What it is.',
    'Try it: Do this first.',
    'Open it ›',
    'Also in this release',
    'And a small thing.',
    'Start singing',
    'September 2026 · this page is in the Home header whenever you want it again.',
  ],
}

describe('what stands around a page', () => {
  it.each(Object.keys(SCREENS) as Screen[])('says it in %s', (name) => {
    expect(saidIn(SCREENS[name]())).toEqual(SAID[name])
  })

  it('grades a run by its score', () => {
    expect(GRADED.map(gradeFor)).toEqual([
      'Pitch Perfect!',
      'Excellent!',
      'Good!',
      'Okay!',
      'Needs Work',
    ])
  })

  it('names the four views of Compose for a phone, which has their pictures alone', () => {
    expect(COMPOSE_VIEWS.map((view) => [view.id, view.label])).toEqual([
      ['piano-roll', 'Piano Roll'],
      ['sheet-music', 'Sheet Music'],
      ['split', 'Split piano roll and sheet music'],
      ['session-editor', 'Session Editor'],
    ])
  })

  it.each([
    [true, 'Microphone moved to this tab. Turn it on to start singing.'],
    [false, 'The other tab did not respond. Close it, then try again.'],
  ])('says whether the microphone moved here: %s', async (won, line) => {
    vi.spyOn(micManager, 'takeOverFromOtherTab').mockResolvedValue(won)
    SCREENS['a microphone open in another tab']()
    useMicHere('Use it here')
    await vi.waitFor(() => {
      expect(notifications().map((notice) => notice.message)).toEqual([line])
    })
  })
})
