// ============================================================
// First Light's beats around the voiceprint, state by state
// ============================================================
//
// The Fork that offers it, the takes of a singer who has some already, the
// twin with the numbers under it, and the one ask to keep it. Each beat takes
// what it shows as props, so these draw it alone. The English pins and the
// pseudo-language walk read the same states.

import { cleanup, render, waitFor } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import type { FeaturedPromo } from '@/db/services/billing-service'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import type { MirrorResult, RangeResult, SteadinessResult, } from '@/lib/mirror/metrics'
import { browserIn } from '@/tests/helpers/browser-in'
import { voiceprintCardIs } from '@/tests/helpers/voiceprint-card'
import type { NextPart } from '../flow'
import { BeatFork } from './BeatFork'
import { BeatKeep } from './BeatKeep'
import { BeatPrints } from './BeatPrints'
import { BeatTwin } from './BeatTwin'

/** E2 to G4: a baritone, whose twin is David Bowie. */
const BARITONE: RangeResult = {
  lowMidi: 40,
  highMidi: 67,
  lowNote: 'E2',
  highNote: 'G4',
  semitones: 27,
  qualifyingMidis: [40, 52, 67],
  voiceHint: 'Baritone',
}
/** The narrowest range that reads at all. */
const ONE_SEMITONE: RangeResult = {
  ...BARITONE,
  highMidi: 41,
  highNote: 'F2',
  semitones: 1,
}

const measured = (
  range: RangeResult | null,
  steadiness: number | null = null,
  accuracy: number | null = null,
): MirrorResult => ({
  range,
  steadiness:
    steadiness === null ? null : ({ score: steadiness } as SteadinessResult),
  accuracy:
    accuracy === null
      ? null
      : { score: accuracy, takes: [], scoopMedianMs: null },
})

/** A saved take: sung on that day, with a twin and a range or without. */
const taken = (day: string, twin: string | null): VoiceprintRecord =>
  ({
    id: day,
    takenAt: `${day}T12:00:00.000Z`,
    twin,
    source: 'mirror',
    summary: twin === null ? {} : { lowMidi: 40, highMidi: 67, semitones: 27 },
  }) as VoiceprintRecord

/** The launch gift, with or without a last day and the offer's terms. */
const gift = (more: Partial<FeaturedPromo>): FeaturedPromo =>
  ({
    code: 'LAUNCH',
    credits: 5,
    expiresAt: null,
    offer: null,
    ...more,
  }) as FeaturedPromo

const noop = (): void => undefined

/** A share card drawn, without the canvas that the test's page has not. */
const CARD = {
  toDataURL: () => 'data:image/png;base64,',
} as unknown as HTMLCanvasElement

/** No card is drawn until a state asks for one. Call it before each. */
export function begin(): void {
  // The day of a take is in the order of the browser's country.
  browserIn('en-US')
  voiceprintCardIs(null)
}

/** Puts back what a state left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  vi.restoreAllMocks()
}

const drawn = (element: () => JSX.Element): HTMLElement =>
  render(element).container

const fork = (
  firstNote: string | null,
  savedCount: number,
  savedWhen: string | null,
): HTMLElement =>
  drawn(() => (
    <BeatFork
      firstNote={firstNote}
      savedCount={savedCount}
      savedWhen={savedWhen}
      onChoose={noop}
      onAnother={noop}
    />
  ))

const prints = (records: VoiceprintRecord[], next: NextPart): HTMLElement =>
  drawn(() => (
    <BeatPrints
      records={records}
      next={next}
      onContinue={noop}
      onAnother={noop}
      onExplore={noop}
    />
  ))

const twin = (
  result: MirrorResult,
  next: NextPart,
  share?: () => Promise<null>,
): HTMLElement =>
  drawn(() => (
    <BeatTwin result={result} next={next} onShare={share} onContinue={noop} />
  ))

const keep = (
  name: string | null,
  result: MirrorResult | null,
  offered: FeaturedPromo | null,
): HTMLElement =>
  drawn(() => (
    <BeatKeep
      twin={name}
      voiceprint={result}
      gift={offered}
      onCreateAccount={noop}
    />
  ))

/** Each state of the beats, by what a singer sees in it. */
export const STATES = {
  'the fork, on a first run': () => fork('A3', 0, null),
  'the fork, with one voiceprint': () => fork('A3', 1, 'Oct 10, 2026'),
  'the fork, with one voiceprint and no day': () => fork('G3', 1, null),
  'the fork, with three, and no note heard': () =>
    fork(null, 3, 'Oct 10, 2026'),
  'the fork, with three and no day': () => fork(null, 3, null),

  'one take, before the plan': () =>
    prints([taken('2026-10-10', null)], 'plan'),
  'three takes, drawn': async () => {
    voiceprintCardIs(CARD)
    const root = prints(
      [
        taken('2026-10-10', 'David Bowie'),
        taken('2026-09-01', null),
        taken('2026-08-02', 'David Bowie'),
      ],
      'map',
    )
    await waitFor(() => {
      if (root.querySelectorAll('img').length < 3)
        throw new Error('the cards are not drawn yet')
    })
    return root
  },

  'the twin, before the plan': () =>
    twin(measured(BARITONE, 82, 74), 'plan', () => Promise.resolve(null)),
  'the twin, after the plan': () => twin(measured(BARITONE), 'map'),
  'the twin, before One song': () => twin(measured(BARITONE), 'song'),
  'one take, before One song': () =>
    prints([taken('2026-10-10', null)], 'song'),
  'no twin, and nothing measured': () => twin(measured(null), 'plan'),
  'a range of one semitone': () => twin(measured(ONE_SEMITONE, 82), 'map'),

  'to keep: a twin, with the gift until a day': () =>
    keep(
      'David Bowie',
      measured(BARITONE),
      gift({
        expiresAt: '2099-01-01T23:59:59.000Z',
        offer: {
          goal: 5,
          deadline: '2099-01-14T23:59:59.000Z',
          bonusCredits: 10,
        } as FeaturedPromo['offer'],
      }),
    ),
  'to keep: a twin, with a gift of one song and no last day': () =>
    keep('David Bowie', measured(BARITONE), gift({ credits: 1 })),
  'to keep: a range with no twin, and no gift': () =>
    keep(null, measured(BARITONE), null),
  'to keep: nothing but the voiceprint': () => keep(null, null, null),
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type State = keyof typeof STATES
