// ============================================================
// Voice Mirror in the pseudo-language
// ============================================================
//
// Every screen of the two fixtures, opened in English and turned with it up,
// and every card, painted with the pseudo-language on: each line comes
// through the language layer, the names aside. The walk is held to every
// message of the Mirror's modules, so one that nothing here shows is named
// at the end with its reason.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./funnel', async (original) =>
  (await import('./mirror-edges.fixture')).fake.funnel(original),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./mirror-edges.fixture')).fake.promo(),
)
vi.mock('@/lib/pitch-f0-stream', async () =>
  (await import('./mirror-edges.fixture')).fake.stream(),
)
vi.mock('@/lib/mic-manager', async () =>
  (await import('./mirror-edges.fixture')).fake.manager(),
)
vi.mock('@/lib/card-share', async (original) =>
  (await import('./mirror-edges.fixture')).fake.cards(original),
)
vi.mock('@/features/progress/then-and-now-card', async () =>
  (await import('./mirror-edges.fixture')).fake.checkupCard(),
)
vi.mock('@/components/shared/StoreChips', () => ({ StoreChips: () => null }))

vi.mock('./mirror-account.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mirror-account',
    'MIRROR_ACCOUNT',
    original,
  ),
)
vi.mock('./mirror-results.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mirror-results',
    'MIRROR_RESULTS',
    original,
  ),
)
vi.mock('./mirror-run.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mirror-run',
    'MIRROR_RUN',
    original,
  ),
)
vi.mock('./mirror-start.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mirror-start',
    'MIRROR_START',
    original,
  ),
)
vi.mock('./take-cues.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:take-cues',
    'TAKE_CUES',
    original,
  ),
)
vi.mock('@/lib/check-up/check-up-name.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:check-up-name',
    'CHECK_UP_NAME',
    original,
  ),
)
vi.mock('@/lib/check-up/then-and-now.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:then-and-now',
    'THEN_AND_NOW',
    original,
  ),
)
vi.mock('./cosmic-melodies.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:cosmic',
    'COSMIC',
    original,
  ),
)
vi.mock('@/lib/mic-panel.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:mic-panel',
    'MIC_PANEL',
    original,
  ),
)
vi.mock('@/lib/voiceprint.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:voiceprint',
    'VOICEPRINT',
    original,
  ),
)

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type * as CheckupCard from '@/features/progress/then-and-now-card'
import { thenAndNow } from '@/lib/check-up/then-and-now'
import { formatDate, formatDay, formatList } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import { saveAttempt } from '@/lib/mirror/attempts'
import { saveBaseline } from '@/lib/mirror/baseline'
import { hold, seeded } from '@/lib/mirror/demo-frames'
import { BASS_BARITONE, VOICE_TYPE_BANDS } from '@/lib/mirror/legend-catalog'
import type { MirrorSummary } from '@/lib/mirror/metrics'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { formatDeltaLine } from './card-renderer'
import { COSMIC } from './cosmic-melodies.messages'
import type { Card } from './mirror-card.fixture'
import { CARDS, RANGE, twin } from './mirror-card.fixture'
import { cards, mic } from './mirror-edges.fixture'
import { found, leavePage, openPage, painted, pass, press, } from './mirror-page.fixture'
import { MIRROR_RESULTS } from './mirror-results.messages'
import type { RunScreen } from './mirror-run.fixture'
import { RUN } from './mirror-run.fixture'
import type { Screen } from './mirror-screens.fixture'
import { rangeResult, revealCard, SCREENS } from './mirror-screens.fixture'
import { MirrorApp } from './MirrorApp'
import { twinPeekLine } from './twin-peek-line'

const DAY = 24 * 60 * 60 * 1000
const START = Date.parse('2026-10-05T12:00:00.000Z')
const later = (days: number): string =>
  formatDay(START + days * DAY, { day: 'numeric', month: 'short' })
/** The day in the line of a change, which is the reader's region's. */
const SINCE = formatDate(START, { day: 'numeric', month: 'short' })

/** Names, days as the language layer writes them, and what a screen here is
 *  handed whole: longest first, for one can hold another. */
const GIVEN = [
  'Freddie Mercury',
  'Michael Jackson',
  'mercurypitch.com/mirror',
  'MercuryPitch',
  'USB Mic',
  'Marko',
  'Cher',
  '(its own link)',
  '(link)',
  formatList([later(0), later(4)]),
  later(0),
  later(14),
  SINCE,
  formatDay(Date.UTC(2027, 0, 1), {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }),
  // The line of a change, a melody's name and the singer's own title are
  // worded before the results or a card is drawn. The first two have cases of
  // their own below, the third is legend-epithets-pseudo.test.tsx's.
  'Since 5 Oct: span 24 to 26 semitones',
  'Since 5 Oct: accuracy 60 to 87',
  'Orion Rising · 87',
  'Champion of the mic stand',
].sort((a, b) => b.length - a.length)

const plainOf = (lines: readonly string[]): string[] =>
  lines.filter((line) => holdsPlain(line, GIVEN))

/** What the launch gift is and does, in launch-gift-copy.ts's words. */
const OF_OTHERS: Partial<Record<Screen, string[]>> = {
  'the ask, with a gift until a day': [
    'Up to 30 free song separations',
    'Sing your favorite songs at Karaoke Night and see how you score.',
    'Your gift arrives when your email is confirmed.',
  ],
}

/** One run against the one before, for each thing the line can say. */
const run = (
  semitones: number,
  accuracy: number,
  steadiness: number,
): MirrorSummary => ({
  lowMidi: 48,
  highMidi: 48 + semitones,
  semitones,
  accuracy,
  steadiness,
})
const BEFORE = run(24, 60, 70)
const changeLines = (): string[] =>
  [BEFORE, run(26, 60, 70), run(24, 65, 70), run(24, 60, 64)].map((now) =>
    formatDeltaLine(BEFORE, now, new Date(START)),
  )

/** The twin's line for each type of voice, and for none. */
const twinLines = (): string[] =>
  [...VOICE_TYPE_BANDS.map((band) => band.id), BASS_BARITONE, null].map(
    (type) => twinPeekLine('Cher', type),
  )

/** Presses the button of that name, in the language that is up, and gives
 *  the first line painted on the card, its title and the words beside it. */
async function sent(button: string): Promise<string[]> {
  painted.length = 0
  await press(button)
  return [painted[0], ...cards.words.splice(0)]
}

/** Each card on its way, its last button pressed in the pseudo-language. */
const SENT = {
  "Free Sing's": async () => {
    await RUN['Free Sing, sung long enough']()
    mic.hears = hold(60, 40, seeded(7))
    await pass(40_000)
    setAppLocale('en-XA')
    return sent(MIRROR_RESULTS.shareMine)
  },
  "a melody's": async () => {
    await RUN['a melody, scored']()
    setAppLocale('en-XA')
    return sent(COSMIC.share)
  },
  "a run's": async () => {
    await RUN['the results, their link copied']()
    setAppLocale('en-XA')
    return sent(MIRROR_RESULTS.share)
  },
  'one with the twin': async () => {
    await RUN['the results, their link copied']()
    fireEvent.click(found('.mirror-reveal-card'))
    setAppLocale('en-XA')
    return sent(MIRROR_RESULTS.shareTwin)
  },
} as const satisfies Record<string, () => Promise<string[]>>

const week = (day: number, over: Partial<MirrorSummary>) => ({
  takenAt: new Date(START + day * DAY).toISOString(),
  summary: { ...run(17, 60, 70), ...over },
})

/** The weekly Check-up's own card: what each of these weeks came to. */
const WEEKS = {
  'wider, truer and steadier': [
    { semitones: 20, highMidi: 68, accuracy: 69, steadiness: 80 },
    0,
  ],
  'narrower, less true and less steady': [
    { semitones: 14, highMidi: 62, accuracy: 50, steadiness: 60 },
    0,
  ],
  'about the same, with practice': [{ accuracy: 62 }, 9],
} as const satisfies Record<string, readonly [Partial<MirrorSummary>, number]>

async function checkupCard(name: keyof typeof WEEKS): Promise<string> {
  const [now, practice] = WEEKS[name]
  const comparison = thenAndNow([week(0, {}), week(14, now)])
  if (comparison === null) throw new Error('no week between them')
  const { renderThenAndNowCard, shareThenAndNowCard } = await vi.importActual<
    typeof CheckupCard
  >('@/features/progress/then-and-now-card')
  painted.length = 0
  const card = await renderThenAndNowCard(comparison, practice, 'square', {
    loadPlate: async () => null,
  })
  await shareThenAndNowCard(card)
  // Its lines wrap, and the app's name is painted in two colors.
  return painted.join(' ').replace('Mercury Pitch', 'MercuryPitch')
}

beforeEach(() => {
  openPage()
  setAppLocale('en')
})
afterEach(leavePage)

describe('Voice Mirror, in the pseudo-language', () => {
  it.each(Object.keys(SCREENS) as Screen[])('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual(OF_OTHERS[name] ?? [])
  })

  it.each(Object.keys(RUN) as RunScreen[])('turns %s', async (name) => {
    const [before, after, plain] = turned(await RUN[name](), GIVEN)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(Object.keys(CARDS) as Card[])('paints %s', (name) => {
    const inEnglish = CARDS[name]().length
    setAppLocale('en-XA')
    const lines = CARDS[name]()
    expect(lines).toHaveLength(inEnglish)
    expect(plainOf(lines)).toEqual([])
  })

  it.each(Object.keys(SENT) as (keyof typeof SENT)[])(
    'sends %s with words of the layer alone',
    async (name) => {
      const lines = await SENT[name]()
      expect(lines).toHaveLength(3)
      expect(plainOf(lines)).toEqual([])
    },
  )

  it('says what changed since the last run', () => {
    setAppLocale('en-XA')
    expect(plainOf(changeLines())).toEqual([])
  })

  it('says it as a run ends, and again from its address', async () => {
    saveBaseline(localStorage, BEFORE, START)
    await RUN['the five notes, shown']()
    mic.hears = hold(60, 8, seeded(7))
    await press("I'm ready")
    // Two seconds to get ready, and five notes, each played, counted in and
    // sung.
    await pass(120_000)
    const line = () => found('.mirror-delta')
    expect(line().textContent).toContain(
      `Since ${SINCE}: span 24 to 26 semitones · accuracy 60 to`,
    )
    expect(turned(line(), GIVEN)).toEqual([1, 1, []])
    cleanup()
    setAppLocale('en')
    render(() => <MirrorApp entryIntent="voice-mirror" />)
    await pass(0)
    expect(turned(line(), GIVEN)).toEqual([1, 1, []])
  })

  it('says it again for a take kept from before', async () => {
    saveAttempt(localStorage, {
      result: { range: RANGE, accuracy: null, steadiness: null },
      glides: [],
      deltaLine: 'the line as it was said that day',
      baseline: { summary: BEFORE, savedAt: START },
    })
    history.replaceState(null, '', '/mirror#take-1')
    render(() => <MirrorApp entryIntent="voice-mirror" />)
    await pass(0)
    const line = found('.mirror-delta')
    expect(line.textContent).toBe(`Since ${SINCE}: span 24 to 26 semitones`)
    expect(turned(line, GIVEN)).toEqual([1, 1, []])
  })

  it('names each type of voice, and what the twin is worth', async () => {
    setAppLocale('en-XA')
    expect(plainOf(twinLines())).toEqual([])
    for (const type of [
      ...VOICE_TYPE_BANDS.map((band) => band.id),
      BASS_BARITONE,
    ]) {
      const card = await revealCard({ voiceType: type, revealed: true })
      expect(plainIn(card, GIVEN)).toEqual([])
      expect(plainIn(await rangeResult(type), GIVEN)).toEqual([])
      expect(plainOf(twin({ voiceType: type }))).toEqual([])
    }
  })

  it.each(Object.keys(WEEKS) as (keyof typeof WEEKS)[])(
    'paints the card of a week that came out %s',
    async (name) => {
      setAppLocale('en-XA')
      expect(plainOf([await checkupCard(name)])).toEqual([])
    },
  )
})

describe('the messages', () => {
  it('has none that none of these shows', async () => {
    forgetAsked()
    for (const open of [...Object.values(SCREENS), ...Object.values(RUN)]) {
      openPage()
      await open()
      leavePage()
    }
    for (const send of Object.values(SENT)) {
      openPage()
      setAppLocale('en')
      await send()
      leavePage()
    }
    openPage()
    setAppLocale('en')
    for (const paint of Object.values(CARDS)) paint()
    twin({ voiceType: BASS_BARITONE })
    changeLines()
    twinLines()
    for (const name of Object.keys(WEEKS) as (keyof typeof WEEKS)[]) {
      await checkupCard(name)
    }
    const left = [
      'i18n:check-up-name',
      'i18n:cosmic',
      'i18n:mic-panel',
      'i18n:mirror-account',
      'i18n:mirror-results',
      'i18n:mirror-run',
      'i18n:mirror-start',
      'i18n:take-cues',
      'i18n:then-and-now',
      'i18n:voiceprint',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([
      // A notice in the corner: MirrorAccountHost.test.tsx.
      'i18n:mirror-account canceled',
      // What `changeWords` calls a change too small to name. The panel gives
      // both readings instead: then-and-now.test.ts.
      'i18n:then-and-now aboutTheSame',
    ])
  }, 60_000)
})
