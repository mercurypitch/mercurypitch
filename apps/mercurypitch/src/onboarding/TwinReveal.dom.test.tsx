// ============================================================
// The reveal as a card that turns: what the app adds around it
// ============================================================
//
// The card is stood in for (src/lib/twin-reveal/fake-reveal.test-fixtures):
// each case says when it comes to rest. What is pinned: the tap in the hand
// and Merc's pride come with the landing and not before, a twin gone back to
// is there at once, and a phone that cannot draw the card has the two cards
// of RevealView, their twin on its beat as ever.

import type { JSX } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { MercView } from '@/components/room-kit/MercView'
import { createRevealAhead } from '@/components/twin-reveal/reveal-loader'
import { legendSingerArt } from '@/features/mirror/LegendCaricature'
import type { RangeResult } from '@/lib/mirror/metrics'
import { singerForRange } from '@/lib/mirror/singer-match'
import { fakeWorld, pretendCanvas, resetReveals, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { settle } from './onboarding-capture.test-fixtures'
import { ONBOARDING_COPY } from './onboarding-copy'
import type { ShareWays } from './reveal-share'
import { revealPayload } from './reveal-share'
import type { RevealViewProps } from './RevealView'
import { TwinRevealView } from './TwinRevealView'
import type { RevealController } from './useReveal'
import { TWIN_MS, useReveal } from './useReveal'

const hand = vi.hoisted(() => ({ taps: 0 }))
vi.mock('@/lib/haptics', () => ({
  haptics: {
    tapLight: () => {
      hand.taps += 1
    },
    success: () => undefined,
    warning: () => undefined,
  },
}))
vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: false,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    setStill: () => undefined,
    destroy: () => undefined,
  }),
}))
vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)

const E2_G4: RangeResult = {
  lowMidi: 40,
  highMidi: 67,
  lowNote: 'E2',
  highNote: 'G4',
  semitones: 27,
  qualifyingMidis: [40, 67],
  voiceHint: 'Baritone',
}

/** A range no voice type overlaps: no type, no twin. */
const UNDER_ALL: RangeResult = {
  ...E2_G4,
  lowMidi: 20,
  highMidi: 27,
  semitones: 7,
  qualifyingMidis: [20, 27],
  voiceHint: null,
}

let view: RenderedShell | null = null
let controller: RevealController

interface Shown extends Partial<
  Pick<RevealViewProps, 'keeps' | 'onContinue' | 'onFindAgain'>
> {
  range?: RangeResult
  /** Gone back to. */
  seen?: boolean
  ways?: ShareWays
}

async function show(on: Shown = {}): Promise<void> {
  const Harness = (): JSX.Element => {
    controller = useReveal({ still: () => false, ways: on.ways })
    controller.arrive(on.seen)
    return (
      <TwinRevealView
        controller={controller}
        range={on.range ?? E2_G4}
        ahead={createRevealAhead(legendSingerArt)}
        insets={{ top: 56, bottom: 34 }}
        keeps={on.keeps ?? true}
        onContinue={() => on.onContinue?.()}
        onFindAgain={() => on.onFindAgain?.()}
        morphed={false}
        merc={
          <MercView
            state={controller.mercState}
            voice={controller.mercVoice}
            testId="onboarding-merc"
          />
        }
      />
    )
  }
  view = renderShell(() => <Harness />)
  await vi.waitFor(() => {
    if (reveals.length === 0 && q('onboarding-card') === null) {
      throw new Error('Neither the turning card nor the two cards yet')
    }
  })
  await settle()
}

const q = (id: string): HTMLElement | null =>
  view?.container.querySelector(`[data-testid="${id}"]`) ?? null

// Compiled on the first ask, which can take longer than a case waits.
beforeAll(async () => {
  await import('@/components/twin-reveal/TwinReveal')
})

beforeEach(() => {
  pretendCanvas()
  resetReveals()
  hand.taps = 0
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the turning card', () => {
  it('taps the hand once, as the twin lands', async () => {
    await show()
    expect(controller.turning()).toBe(true)
    expect(controller.mercState()).not.toBe('celebrate')
    expect(hand.taps).toBe(0)

    // It stands still, and its buttons come half a second later.
    reveals[0].stage?.onLand?.()
    expect(controller.turning()).toBe(true)
    expect(hand.taps).toBe(1)

    reveals[0].stage?.onDone(true)
    expect(controller.turning()).toBe(false)
    expect(controller.mercState()).toBe('celebrate')
    expect(hand.taps).toBe(1)
    expect(q('onboarding-reveal')?.textContent).toContain(singerForRange(E2_G4))
  })

  it('does not bring the twin by the clock while it turns', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await show()
    vi.advanceTimersByTime(TWIN_MS * 4)
    expect(hand.taps).toBe(0)
  })

  it('keeps clear of the row above and the edge of the phone', async () => {
    await show()
    expect(reveals[0].stage?.needs()).toMatchObject({ top: 56, bottom: 34 })
  })

  it('is on its end for a singer who comes back to it, and lands again when played again', async () => {
    await show({ seen: true })
    expect(controller.turning()).toBe(false)
    expect(hand.taps).toBe(0)

    q('twin-reveal-again')?.click()
    expect(controller.turning()).toBe(true)
    reveals[0].land()
    expect(hand.taps).toBe(1)
  })

  it('has the ways on: keep or sing, share, and the range once more', async () => {
    const onContinue = vi.fn()
    const onFindAgain = vi.fn()
    const sheet = vi.fn<ShareWays['sheet']>(async () => Promise.resolve(false))
    const copy = vi.fn<ShareWays['copy']>(async () => Promise.resolve(true))
    await show({ onContinue, onFindAgain, ways: { sheet, copy } })
    reveals[0].land()

    const go = q('twin-reveal-go')
    expect(go?.textContent).toBe(ONBOARDING_COPY.keepVoiceprint)
    // Only the Voice Mirror's button starts a minute of singing.
    expect(go?.hasAttribute('aria-describedby')).toBe(false)
    go?.click()
    q('onboarding-find-range')?.click()
    q('twin-reveal-share')?.click()
    await settle()

    expect(onContinue).toHaveBeenCalledTimes(1)
    expect(onFindAgain).toHaveBeenCalledTimes(1)
    expect(sheet).toHaveBeenCalledWith(
      revealPayload(E2_G4, singerForRange(E2_G4)),
    )
    const note = (): string | null | undefined =>
      q('twin-reveal-note')?.textContent
    await vi.waitFor(() => expect(note()).not.toBe(''))

    // The same words again are read out only if they went in between.
    let shared = (_: boolean): void => undefined
    copy.mockReturnValueOnce(
      new Promise((resolve) => {
        shared = resolve
      }),
    )
    q('twin-reveal-share')?.click()
    await settle()
    expect(note()).toBe('')
    shared(true)
    await vi.waitFor(() => expect(note()).not.toBe(''))
  })

  it('says "sing with Merc" where nothing is kept', async () => {
    await show({ keeps: false })
    expect(q('twin-reveal-go')?.textContent).toBe(ONBOARDING_COPY.singWithMerc)
  })
})

describe('the two cards in its place', () => {
  it('are there for a range with no twin', async () => {
    await show({ range: UNDER_ALL })
    expect(q('twin-reveal')).toBeNull()
    expect(q('onboarding-card')).not.toBeNull()
    expect(reveals).toHaveLength(0)
  })

  it('are there where the card cannot be drawn, the twin on its beat', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    fakeWorld.kind = 'none'
    await show()
    expect(q('twin-reveal')).toBeNull()
    expect(controller.turning()).toBe(false)

    vi.advanceTimersByTime(TWIN_MS + 50)

    expect(hand.taps).toBe(1)
    expect(q('onboarding-twin-card')?.getAttribute('data-shown')).toBe('on')
  })
})
