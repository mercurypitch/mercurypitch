// ============================================================
// The Voice Mirror's parts that need no take, each on its own
// ============================================================
//
// The doors, the overview, the results and what stands on them, the weekly
// Check-up's then and now, the ask for an account and somebody else's
// voiceprint: each with the readings that bring out what it can say. The
// English pins and the walk in the pseudo-language read the same screens.
//
// A test that uses this mocks the Mirror's edges (mirror-edges.fixture.ts)
// and opens each screen on a page of its own (mirror-page.fixture.ts). What
// a singer meets between Start and the results is mirror-run.fixture.tsx.

import { render } from '@solidjs/testing-library'
import type { ComponentProps, JSX } from 'solid-js'
import { setAuthToken } from '@/db/services/user-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { thenAndNow } from '@/lib/check-up/then-and-now'
import type { FreeSingResult } from '@/lib/mirror/free-sing'
import type { MatchBand, MirrorResult, MirrorSummary, } from '@/lib/mirror/metrics'
import type { VoiceprintShareData } from '@/lib/share-codec'
import { askForAccount, hostDidNotLoad, resetAccountAskForTests, } from './account-ask'
import { CardOptionsSheet } from './CardOptionsSheet'
import type { MirrorEntryIntent } from './entry-intent'
import { HowItWorks } from './HowItWorks'
import { RANGE } from './mirror-card.fixture'
import { cards, gift } from './mirror-edges.fixture'
import { found, pass, press } from './mirror-page.fixture'
import { MirrorAccountAsk } from './MirrorAccountAsk'
import { MirrorLanding } from './MirrorLanding'
import { FreeResults, Results, VocalRangeResultSummary } from './MirrorResults'
import { RevealCard } from './RevealCard'
import { SharedVoiceprintWelcome } from './SharedVoiceprintWelcome'
import { ThenAndNowPanel } from './ThenAndNowPanel'

const noop = (): void => undefined

/** Draws it, and gives the element to read once what it loads is there. */
async function shown(ui: () => JSX.Element): Promise<HTMLElement> {
  const { container } = render(ui)
  await pass(0)
  return container
}

const door = (entryIntent: MirrorEntryIntent, checkup = false) =>
  shown(() => (
    <MirrorLanding
      entryIntent={entryIntent}
      checkup={checkup}
      onStart={noop}
      onHowItWorks={noop}
    />
  ))

// ── A run's results ──────────────────────────────────────────────

const accuracy = (
  bands: readonly MatchBand[],
  scoopMedianMs: number | null,
): MirrorResult['accuracy'] => ({
  score: 64,
  scoopMedianMs,
  takes: bands.map((band, i) => ({
    targetMidi: 60 + i,
    locked: band !== 'no-voice',
    deviationCents: 10,
    band,
    score: 64,
    onsetMs: null,
  })),
})

const steadiness = (
  over: Partial<NonNullable<MirrorResult['steadiness']>> = {},
): MirrorResult['steadiness'] => ({
  referenceCents: 6000,
  referenceNote: 'C4',
  driftCentsPerSec: -3.24,
  wobbleSdCents: 11.6,
  vibrato: null,
  score: 81,
  voicedSeconds: 5.2,
  ...over,
})

/** What each of the five notes can have come to. */
const EVERY_BAND = ['bullseye', 'hit', 'close', 'miss', 'no-voice'] as const

/** An account's token: the ask under the results stays away, and has screens
 *  of its own below. */
function signIn(): void {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const body = btoa(JSON.stringify({ sub: 'user-1', provider: 'google', exp }))
  setAuthToken(`h.${body}.s`)
}

function signOut(): void {
  setAuthToken(null)
  resetAccountAskForTests()
}

function results(
  result: Partial<MirrorResult>,
  over: Partial<ComponentProps<typeof Results>> = {},
): Promise<HTMLElement> {
  signIn()
  return shown(() => (
    <Results
      entryIntent="voice-mirror"
      result={{ range: null, accuracy: null, steadiness: null, ...result }}
      deltaLine={null}
      shareStatus={null}
      revealed={false}
      revealMode="flip"
      twinReady={false}
      includeTrace
      onToggleTrace={noop}
      cardFormat="square"
      onToggleFormat={noop}
      twinTrace={false}
      onToggleTwinTrace={noop}
      twinData={false}
      onToggleTwinData={noop}
      onToggleReveal={noop}
      onShare={noop}
      onShareTwin={noop}
      onCopy={noop}
      onCopyLink={noop}
      onCosmic={noop}
      onStartOver={noop}
      appUrl="/"
      voiceprintRef={noop}
      {...over}
    />
  ))
}

const freeResults = (over: Partial<FreeSingResult> | null) =>
  shown(() => (
    <FreeResults
      result={
        over && {
          range: RANGE,
          homeMidi: 60,
          homeNote: 'C4',
          tessituraLowMidi: 57,
          tessituraHighMidi: 64,
          tessituraLowNote: 'A3',
          tessituraHighNote: 'E4',
          phrases: null,
          agilityMovesPerSec: 0.5,
          vibrato: null,
          voicedSeconds: 30,
          ...over,
        }
      }
      shareStatus={null}
      onShare={noop}
      onCopy={noop}
      onAgain={noop}
      onStartOver={noop}
      appUrl="/"
    />
  ))

/** The range test's own answer, for a voice of this type. */
export const rangeResult = (voiceHint: string | null): Promise<HTMLElement> =>
  shown(() => <VocalRangeResultSummary range={{ ...RANGE, voiceHint }} />)

/** The card that turns over, with nobody's numbers in its name. */
export const revealCard = (
  over: Partial<ComponentProps<typeof RevealCard>>,
): Promise<HTMLElement> =>
  shown(() => (
    <RevealCard
      legend="Freddie Mercury"
      voiceType="Tenor"
      mode="flip"
      revealed={false}
      onToggle={noop}
      mountFront={noop}
      {...over}
    />
  ))

const options = (twinReady: boolean) =>
  shown(() => (
    <CardOptionsSheet
      isOpen
      onClose={noop}
      twinReady={twinReady}
      includeTrace
      onToggleTrace={noop}
      cardFormat="square"
      onToggleFormat={noop}
      twinTrace={false}
      onToggleTwinTrace={noop}
      twinData={false}
      onToggleTwinData={noop}
      canCopy
      onCopy={noop}
      onCosmic={noop}
    />
  ))

// ── Then and now ─────────────────────────────────────────────────

const DAY = 24 * 60 * 60 * 1000
const START = Date.parse('2026-10-05T12:00:00.000Z')

const sung = (day: number, summary: Partial<MirrorSummary>) =>
  ({
    id: `take-${day}`,
    takenAt: new Date(START + day * DAY).toISOString(),
    twin: null,
    source: 'mirror',
    madeBy: 'anonymous',
    summary: {
      lowMidi: 43,
      highMidi: 60,
      semitones: 17,
      accuracy: 60,
      steadiness: 70,
      ...summary,
    },
  }) satisfies VoiceprintRecord

function thenAndNowOf(
  takes: readonly VoiceprintRecord[],
  practice: number,
): Promise<HTMLElement> {
  signOut()
  const comparison = thenAndNow(takes)
  if (comparison === null) throw new Error('no week between them')
  return shown(() => (
    <ThenAndNowPanel
      view={{ comparison, practice }}
      format="square"
      onSingAgain={noop}
      now={() => START + 14 * DAY}
    />
  ))
}

/** Three weeks later, wider, truer and less steady. */
const moved = (practice = 9) =>
  thenAndNowOf(
    [
      sung(0, {}),
      sung(4, {}),
      sung(14, { lowMidi: 41, highMidi: 61, accuracy: 69, steadiness: 64 }),
    ],
    practice,
  )

/** The line under it once its card was handed on. */
async function checkupCard(outcome: string): Promise<HTMLElement> {
  cards.checkup = outcome
  await moved()
  await press('Share then and now')
  return found('[role="status"]')
}

// ── The ask for an account ───────────────────────────────────────

const ask = (): Promise<HTMLElement> => {
  signOut()
  return shown(() => <MirrorAccountAsk />)
}

// ── Somebody else's voiceprint ───────────────────────────────────

const theirs = (data: VoiceprintShareData) =>
  shown(() => <SharedVoiceprintWelcome data={data} onStart={noop} />)

export const SCREENS = {
  'the door to a vocal range': () => door('vocal-range'),
  'the door to a voice type': () => door('voice-type'),
  'the door to a singer': () => door('singer-match'),
  'the door to the Mirror': () => door('voice-mirror'),
  'the door to Free Sing': () => door('free-sing'),
  'the door from the weekly Check-up': () => door('voice-mirror', true),

  'how it works': () =>
    shown(() => <HowItWorks onLetsGo={noop} onBack={noop} />),

  'a whole run': () =>
    results(
      {
        range: RANGE,
        accuracy: accuracy(EVERY_BAND, 180),
        steadiness: steadiness({ vibrato: { rateHz: 5.64, extentCents: 38 } }),
      },
      { deltaLine: 'Since 5 Oct: span 24 to 26 semitones' },
    ),
  'a clean run, the twin met': () =>
    results(
      {
        range: RANGE,
        accuracy: accuracy(['bullseye', 'hit', 'hit'], 80),
        steadiness: steadiness({ driftCentsPerSec: 1.5 }),
      },
      { revealed: true, twinReady: true },
    ),
  'the range test, its accuracy read': () =>
    results(
      { range: RANGE, accuracy: accuracy(['hit'], null) },
      { entryIntent: 'vocal-range' },
    ),
  'the voice-type test, its steadiness read': () =>
    results(
      { range: { ...RANGE, voiceHint: null }, steadiness: steadiness() },
      { entryIntent: 'voice-type' },
    ),
  'a range and nothing more': () => results({ range: RANGE }),
  'nothing read': () => results({}),

  'a free take of a mover': () =>
    freeResults({
      agilityMovesPerSec: 0.8,
      phrases: { count: 7, medianSec: 3.25, longestSec: 6 },
      vibrato: { rateHz: 5.64, extentCents: 38 },
    }),
  'a free take of a sustainer': () =>
    freeResults({
      agilityMovesPerSec: 0.3,
      phrases: { count: 1, medianSec: 5.9, longestSec: 5.9 },
    }),
  'a free take in between, with no range': () => freeResults({ range: null }),
  'a free take nobody heard': () => freeResults(null),

  'the twin, hidden': () => revealCard({}),
  'the twin, shown': () => revealCard({ revealed: true }),
  'the card with no twin': () => revealCard({ legend: null, voiceType: null }),
  "the card's options": () => options(false),
  "the card's options, the twin met": () => options(true),

  'then and now, moved': () => moved(),
  'then and now, about the same': () =>
    thenAndNowOf([sung(0, {}), sung(14, { accuracy: 61, steadiness: 72 })], 1),
  'then and now, readings missing': () =>
    thenAndNowOf(
      [
        sung(0, { lowMidi: null, highMidi: null, accuracy: null }),
        sung(14, { steadiness: null }),
      ],
      0,
    ),
  'its card shared': () => checkupCard('shared'),
  'its card saved': () => checkupCard('downloaded'),
  'its card not made': () => checkupCard('failed'),

  'the ask for an account': ask,
  'the ask, with a gift until a day': () => {
    gift.offered = {
      code: 'LAUNCH',
      credits: 30,
      expiresAt: '2027-01-01T00:00:00.000Z',
    }
    return ask()
  },
  'the ask, with a gift and what using it earns': () => {
    gift.offered = {
      code: 'LAUNCH',
      credits: 5,
      expiresAt: '2027-01-01T23:59:59.000Z',
      // The page judges this day by the clock on the wall, so it is far off.
      offer: {
        goal: 5,
        deadline: '2099-01-14T23:59:59.999Z',
        bonusCredits: 30,
      },
    }
    return ask()
  },
  'the ask, opening its form': async () => {
    const page = await ask()
    askForAccount()
    return page
  },
  'the ask, whose form did not load': async () => {
    const page = await ask()
    askForAccount()
    hostDidNotLoad()
    return page
  },

  'theirs, with a twin and a name': () =>
    theirs({ lo: 48, hi: 74, st: 26, ac: 87, sd: 92, tw: 'Cher', n: 'Marko' }),
  'theirs, with a twin': () => theirs({ lo: 57, hi: 69, st: 12, tw: 'Cher' }),
  'theirs, with a name': () => theirs({ lo: 60, hi: 73, st: 13, n: 'Marko' }),
  'theirs, with neither': () => theirs({ lo: 60, hi: 67, st: 7, ac: 40 }),
} as const satisfies Record<string, () => Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
