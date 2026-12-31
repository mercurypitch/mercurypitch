// ============================================================
// What stands around every page of the website, state by state
// ============================================================
//
// Each screen of the page's own furniture, drawn by itself: the header, the
// footer's legal line, the cookie banner, the store chips, the offers to
// install and to reload, the notices when something is broken, the cards a run
// ends with, Compose's toolbar and the frame of the release page. The English
// pins and the pseudo-language walk read the same screens.
//
// A test that uses this mocks the build's version and Google tag, and the
// account chip in the header, whose words are another surface's.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import type { HeaderPracticeContext } from '@/components/AppHeader'
import { AppHeader } from '@/components/AppHeader'
import { ChunkErrorBoundary } from '@/components/ChunkErrorBoundary'
import { ComposeToolbar } from '@/components/compose/ComposeToolbar'
import { ConsentBanner } from '@/components/ConsentBanner'
import { DatabaseLifecycleNotice } from '@/components/DatabaseLifecycleNotice'
import { InstallAppButton } from '@/components/InstallAppButton'
import { LegalLinks, SignUpLegalLine } from '@/components/LegalLinks'
import { MascotDock } from '@/components/MascotDock'
import { MicHandoffPrompt } from '@/components/MicHandoffPrompt'
import { Notifications } from '@/components/Notifications'
import { StoreChips } from '@/components/shared/StoreChips'
import { STALE_RELOAD_STAMP_KEY, StaleBuildRecovery, } from '@/components/StaleBuildRecovery'
import { SupportBadge } from '@/components/SupportBadge'
import type { LifecycleDatabase } from '@/db/database-lifecycle'
import { installDatabaseLifecycle, resetDatabaseLifecycleForTests, } from '@/db/database-lifecycle'
import { RunResultCard, SessionSummaryCard, } from '@/features/practice-intelligence/components/RunCards'
import { WhatsNewPage } from '@/features/whats-new/WhatsNewPage'
import { acceptConsent, declineConsent, markConsentBannerMounted, openConsentSettings, } from '@/lib/consent'
import { forgetLeaving, noteLeaving } from '@/lib/page-leave'
import { installPwaInstallListeners, promptInstall } from '@/lib/pwa-install'
import { setMicBlockedBy } from '@/stores/mic-store'
import { resetNotifications, showNotification, } from '@/stores/notifications-store'
import { setSessionResults } from '@/stores/practice-session-store'
import type { NoteResult, PracticeResult, SessionResult } from '@/types'

installPwaInstallListeners()

/** The browser offers to install the page, as Chrome does. */
const offered = (): void => {
  window.dispatchEvent(new Event('beforeinstallprompt'))
}

/** The browser is Safari on an iPhone, which has no offer of its own. */
const onIphone = (): void => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
  )
}

/** Puts back what a screen left behind it. Call it after each. */
export async function clearAway(): Promise<void> {
  cleanup()
  setMicBlockedBy(null)
  resetDatabaseLifecycleForTests()
  forgetLeaving()
  resetNotifications()
  setSessionResults([])
  vi.useRealTimers()
  await promptInstall()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
}

/** Names and words that are nobody's to translate. */
export const NAMES = {
  song: 'Blue Moon',
  character: 'Aria',
  room: 'The rehearsal room',
  tab: 'Late set',
  release: ['0.9', 'September 2026', 'One line for the release.'],
  highlight: ['Ear Lab', 'What it is.', 'Do this first.', 'Open it'],
  also: 'And a small thing.',
}

const nothing = (): void => undefined

/** The day the banner's stored choice was made. */
export const CHOSEN = new Date(2026, 9, 9, 21, 30)

const header = (context: HeaderPracticeContext | null): Element =>
  render(() => (
    <AppHeader
      talking={false}
      context={context}
      onMenu={nothing}
      onTitle={nothing}
      onOpenGuide={nothing}
      tabs={null}
      voice={null}
    />
  )).container

const compose = (
  name: string | null,
  view: 'piano-roll' | 'split' = 'piano-roll',
): Element =>
  render(() => (
    <ComposeToolbar
      melodyName={() => name}
      editorView={() => view}
      onSelectView={nothing}
      kind={() => 'melody'}
      onSelectKind={nothing}
      controls={null}
    />
  )).container

/** Cookie settings, opened over what `stored` says was chosen. */
const cookies = (stored: object | null): Element => {
  if (stored === null) localStorage.removeItem('mp.consent.v1')
  else localStorage.setItem('mp.consent.v1', JSON.stringify(stored))
  openConsentSettings()
  return render(() => <ConsentBanner />).container
}

const stale = (stamp: number, reload = () => new Promise<void>(nothing)) => {
  sessionStorage.setItem(STALE_RELOAD_STAMP_KEY, String(stamp))
  return render(() => <StaleBuildRecovery reload={reload} />).container
}

/** A database whose other tab does `event`. */
const database = (event: 'versionchange' | 'blocked'): Element => {
  const heard: Partial<Record<string, (change: object) => void>> = {}
  installDatabaseLifecycle({
    on: (name: string, handler: (change: object) => void) => {
      heard[name] = handler
    },
    close: nothing,
  } as unknown as LifecycleDatabase)
  const { container } = render(() => <DatabaseLifecycleNotice />)
  heard[event]?.({ newVersion: 120 })
  return container
}

const micElsewhere = (label: string): Element => {
  setMicBlockedBy({ tabId: 'other', label, at: Date.now() } as never)
  render(() => <MicHandoffPrompt />)
  // The dialog stands at the end of the page, not where it is mounted.
  return document.body
}

const result = (score: number): PracticeResult =>
  ({
    score,
    noteCount: 12,
    avgCents: 8.44,
    itemsCompleted: 1,
    name: NAMES.song,
    completedAt: 0,
  }) as PracticeResult

const RATED = ['perfect', 'perfect', 'excellent', 'good', 'okay', 'off']

const card = (score: number): Element =>
  render(() => (
    <RunResultCard
      result={result(score)}
      notes={RATED.map((rating) => ({ rating }) as NoteResult)}
      onClose={nothing}
      onAgain={nothing}
    />
  )).container

/** A Wednesday, so that a week before and after it has whole days. */
const TODAY = new Date(2026, 9, 14, 12).getTime()
const WEEK = 7 * 24 * 60 * 60 * 1000

/** A note sung off, as the history keeps it: A4 where no other is asked. */
const off = (avgCents: number, midi = 69): NoteResult =>
  ({
    item: { note: { midi } },
    avgCents,
    pitchFreq: 440,
    rating: 'okay',
  }) as NoteResult

/** Runs kept from before: `scores` this week, and `before` a week ago. */
const history = (
  scores: readonly number[],
  before: readonly number[],
  notes: readonly NoteResult[] = [],
): void => {
  vi.useFakeTimers({ toFake: ['Date'], now: TODAY })
  const run = (score: number, completedAt: number): SessionResult =>
    ({
      name: NAMES.song,
      sessionName: NAMES.song,
      score,
      itemsCompleted: 1,
      completedAt,
      practiceItemResult: [{ noteResult: notes }],
    }) as unknown as SessionResult
  setSessionResults([
    ...scores.map((score) => run(score, TODAY)),
    ...before.map((score) => run(score, TODAY - WEEK)),
  ])
}

const Broken = (): JSX.Element => {
  throw new Error('the network dropped')
}

/** Every screen, by what it shows. */
export const SCREENS = {
  'the header': () => header(null),
  'the header over a song and who sings it': () =>
    header({ tab: 'singing', name: NAMES.song, character: NAMES.character }),
  'the header over a melody without a name': () =>
    header({ tab: 'singing', name: undefined, character: NAMES.character }),
  'the header over a song for the piano': () =>
    header({ tab: 'piano', name: NAMES.song }),
  'the offer to install, in the header': () => {
    offered()
    return header(null)
  },
  'the offer to install, in Settings': () => {
    offered()
    return render(() => <InstallAppButton variant="panel" />).container
  },
  'the way to install on an iPhone': () => {
    onIphone()
    return render(() => <InstallAppButton variant="panel" />).container
  },
  'the version and the heart': () => render(() => <SupportBadge />).container,
  'the legal line of a page': () => {
    markConsentBannerMounted()
    return render(() => <LegalLinks />).container
  },
  'what a new account accepts': () =>
    render(() => <SignUpLegalLine />).container,
  'what signing in accepts': () =>
    render(() => <SignUpLegalLine variant="continue" />).container,
  'the store chips before the listings': () =>
    render(() => (
      <StoreChips
        listings={{
          appStore: { live: false, appleId: '' },
          googlePlay: { live: false, packageName: 'com.example.app' },
        }}
      />
    )).container,
  'the stores’ badges': () =>
    render(() => (
      <StoreChips
        listings={{
          appStore: { live: true, appleId: '1234567890' },
          googlePlay: { live: true, packageName: 'com.example.app' },
        }}
      />
    )).container,
  'Cookie settings before a choice': () => cookies(null),
  'Cookie settings after Accept': () =>
    cookies({ status: 'granted', at: CHOSEN.getTime() }),
  'Cookie settings after Decline': () =>
    cookies({ status: 'denied', at: CHOSEN.getTime() }),
  'Cookie settings after an Accept of no known day': () =>
    cookies({ status: 'granted' }),
  'Cookie settings after a Decline of no known day': () =>
    cookies({ status: 'denied' }),
  'Cookie settings after Decline was pressed in them': () => {
    acceptConsent()
    const drawn = cookies({ status: 'granted', at: CHOSEN.getTime() })
    declineConsent()
    return drawn
  },
  'the notices': () => {
    showNotification(NAMES.song, 'info')
    return render(() => <Notifications />).container
  },
  'Merc in a corner': () => render(() => <MascotDock state="idle" />).container,
  'a page of an old build that reloads': () => stale(0),
  'a page of an old build that asks': () => stale(Date.now()),
  'a page that stayed after a link': () => {
    vi.useFakeTimers()
    noteLeaving()
    const drawn = stale(0)
    vi.advanceTimersByTime(60_000)
    vi.useRealTimers()
    return drawn
  },
  'a room that could not be loaded': () => {
    vi.spyOn(console, 'error').mockImplementation(nothing)
    return render(() => (
      <ChunkErrorBoundary label={NAMES.room}>
        <Broken />
      </ChunkErrorBoundary>
    )).container
  },
  'a tab whose library moved on': () => database('versionchange'),
  'a tab that waits for another': () => database('blocked'),
  'a microphone open in another tab': () => micElsewhere(''),
  'a microphone open in a tab with a name': () => micElsewhere(NAMES.tab),
  'Compose’s toolbar': () => compose(NAMES.song, 'split'),
  'Compose’s toolbar over a melody without a name': () => compose(null),
  'a run’s result': () => card(91),
  'a run’s result, after a better week': () => {
    history([80], [59.5], [off(32.5), off(32.5), off(32.5)])
    return card(91)
  },
  'a run’s result, after a worse week': () => {
    history([60, 62], [80])
    return card(91)
  },
  'a run’s result, after a week like the last': () => {
    history([70], [70])
    return card(91)
  },
  'a whole session’s summary': () =>
    render(() => (
      <SessionSummaryCard
        summary={{ name: NAMES.song, score: 84, items: 3 }}
        onClose={nothing}
        onNew={nothing}
      />
    )).container,
  'the frame of the release page': () =>
    render(() => (
      <WhatsNewPage
        release={{
          version: NAMES.release[0],
          date: NAMES.release[1],
          headline: NAMES.release[2],
          highlights: [
            {
              id: 'one',
              title: NAMES.highlight[0],
              icon: () => null,
              body: NAMES.highlight[1],
              tryIt: NAMES.highlight[2],
              go: { label: NAMES.highlight[3], run: nothing },
            },
          ],
          alsoIn: [NAMES.also],
        }}
        onClose={nothing}
      />
    )).container,
} satisfies Record<string, () => Element>

export type Screen = keyof typeof SCREENS

/** The grade a run is given, off its card: for the lowest score of the best
 *  one, and the highest of each of the others. */
export const GRADED = [90, 89, 79, 64, 49]
export const gradeFor = (score: number): string => {
  const drawn = card(score)
  return drawn.querySelector('#score-grade')?.textContent ?? ''
}

/** Presses "Use it here", in the words the page says it in now. */
export const useMicHere = (words: string): void => {
  fireEvent.click(screen.getByRole('button', { name: words }))
}
