// ============================================================
// What stands around every page of the website, in the pseudo-language
// ============================================================
//
// Every screen of page-around.fixture.tsx, opened in English and turned with
// it up: each line of it comes through the language layer, the names aside.
// The walk is held to every message of the modules it opens, so one that no
// screen shows is named here with its reason.
//
// Two of the screens can come up in the phone app too, which is in five
// languages while these words are in one. There they stay the English they
// were, and that is held as well.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

vi.mock('@/components/app-header.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:app-header',
    'APP_HEADER',
    original,
  ),
)
vi.mock('@/components/chunk-error.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:chunk-error',
    'CHUNK_ERROR',
    original,
  ),
)
vi.mock('@/components/compose/compose-toolbar.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:compose-toolbar',
    'COMPOSE_TOOLBAR',
    original,
  ),
)
vi.mock('@/components/consent-banner.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:consent-banner',
    'CONSENT_BANNER',
    original,
  ),
)
vi.mock('@/components/database-lifecycle.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:database-lifecycle',
    'DATABASE_LIFECYCLE',
    original,
  ),
)
vi.mock('@/components/install-app.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:install-app',
    'INSTALL_APP',
    original,
  ),
)
vi.mock('@/components/legal-links.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:legal-links',
    'LEGAL_LINKS',
    original,
  ),
)
vi.mock('@/components/mascot-dock.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:mascot-dock',
    'MASCOT_DOCK',
    original,
  ),
)
vi.mock('@/components/mic-handoff.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:mic-handoff',
    'MIC_HANDOFF',
    original,
  ),
)
vi.mock('@/components/notifications.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:notifications',
    'NOTIFICATIONS',
    original,
  ),
)
vi.mock('@/components/sign-up-legal.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:sign-up-legal',
    'SIGN_UP_LEGAL',
    original,
  ),
)
vi.mock('@/components/shared/store-chips.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:store-chips',
    'STORE_CHIPS',
    original,
  ),
)
vi.mock('@/components/stale-build.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:stale-build',
    'STALE_BUILD',
    original,
  ),
)
vi.mock(
  '@/features/practice-intelligence/components/run-cards.messages',
  async (original) =>
    (await import('./helpers/messages-asked')).noted(
      'i18n:run-cards',
      'RUN_CARDS',
      original,
    ),
)
vi.mock('@/features/whats-new/whats-new-page.messages', async (original) =>
  (await import('./helpers/messages-asked')).noted(
    'i18n:whats-new-page',
    'WHATS_NEW_PAGE',
    original,
  ),
)

import { COMPOSE_VIEWS } from '@/components/compose/ComposeToolbar'
import { MIC_HANDOFF } from '@/components/mic-handoff.messages'
import { formatDay } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { micManager } from '@/lib/mic-manager'
import { notifications } from '@/stores/notifications-store'
import { turned } from './helpers/language-turned'
import { forgetAsked, neverAsked } from './helpers/messages-asked'
import { holdsPlain } from './helpers/plain-letters'
import type { Screen } from './page-around.fixture'
import { CHOSEN, clearAway, GRADED, gradeFor, NAMES, SCREENS, useMicHere, } from './page-around.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

/** Names, what is nobody's here to translate, and a day as the language layer
 *  writes it: longest first, for one can hold another. */
const GIVEN = [
  ...Object.values(NAMES).flat(),
  formatDay(CHOSEN),
  'MercuryPitch',
  'App Store',
  'Google Play',
  'v9.9.9',
  'abc1234',
  'Merc',
].sort((a, b) => b.length - a.length)

/** The small chart of the last runs, which the exercises draw as well. */
const SPARKLINE = 'name: Score trend sparkline'
const OF_OTHERS: Partial<Record<Screen, string[]>> = {
  'a run’s result, after a better week': [SPARKLINE],
  'a run’s result, after a worse week': [SPARKLINE],
  'a run’s result, after a week like the last': [SPARKLINE],
}

beforeEach(() => {
  setAppLocale('en')
})
afterEach(async () => {
  build.native = false
  await clearAway()
})

describe('what stands around a page, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', (name) => {
    const [before, after, plain] = turned(SCREENS[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual(OF_OTHERS[name] ?? [])
  })

  it('turns the grade of a run, whatever its score', () => {
    setAppLocale('en-XA')
    const grades = GRADED.map(gradeFor)
    expect(new Set(grades).size).toBe(GRADED.length)
    expect(grades.filter((grade) => holdsPlain(grade))).toEqual([])
  })

  it('turns the names of the views of Compose on a phone', () => {
    setAppLocale('en-XA')
    expect(COMPOSE_VIEWS.filter((view) => holdsPlain(view.label))).toEqual([])
  })

  it.each([true, false])(
    'turns what is said after the microphone was asked for: %s',
    async (won) => {
      vi.spyOn(micManager, 'takeOverFromOtherTab').mockResolvedValue(won)
      setAppLocale('en-XA')
      SCREENS['a microphone open in another tab']()
      useMicHere(MIC_HANDOFF.useHere)
      await vi.waitFor(() => {
        const said = notifications().map((notice) => notice.message)
        expect(said).toHaveLength(1)
        expect(said.filter((line) => holdsPlain(line))).toEqual([])
      })
    },
  )

  it('has no message that none of these shows', async () => {
    forgetAsked()
    for (const name of EVERY) {
      SCREENS[name]()
      await clearAway()
    }
    GRADED.map(gradeFor)
    for (const won of [true, false]) {
      vi.spyOn(micManager, 'takeOverFromOtherTab').mockResolvedValue(won)
      SCREENS['a microphone open in another tab']()
      useMicHere(MIC_HANDOFF.useHere)
      await vi.waitFor(() => expect(notifications()).toHaveLength(1))
      await clearAway()
    }
    const left = [
      'i18n:app-header',
      'i18n:chunk-error',
      'i18n:compose-toolbar',
      'i18n:consent-banner',
      'i18n:database-lifecycle',
      'i18n:install-app',
      'i18n:legal-links',
      'i18n:mascot-dock',
      'i18n:mic-handoff',
      'i18n:notifications',
      'i18n:store-chips',
      'i18n:stale-build',
      'i18n:run-cards',
      'i18n:sign-up-legal',
      'i18n:whats-new-page',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([
      // A notice, which App.tsx raises: web-shell.test.ts.
      'i18n:compose-toolbar biggerScreen',
    ])
  })
})

describe('in the phone app, which has no translation of them', () => {
  it.each([
    'a page of an old build that reloads',
    'a page of an old build that asks',
    'a page that stayed after a link',
  ] as const)('stays in English: %s', (name) => {
    build.native = true
    const [before, after, plain] = turned(SCREENS[name]())
    expect(after).toBe(before)
    expect(plain).toHaveLength(before)
  })

  it('stays in English: a microphone open in another tab', async () => {
    build.native = true
    vi.spyOn(micManager, 'takeOverFromOtherTab').mockResolvedValue(true)
    const page = SCREENS['a microphone open in a tab with a name']()
    // Cancel is the dialog's own word, and in every language.
    expect(turned(page)[2]).toEqual([
      'Your mic is open in another tab',
      'The tab Late set is already listening. Only one tab can use the microphone at a time.',
      ' Use it here',
    ])
    useMicHere('Use it here')
    await vi.waitFor(() => {
      expect(notifications().map((notice) => notice.message)).toEqual([
        'Microphone moved to this tab. Turn it on to start singing.',
      ])
    })
  })
})
