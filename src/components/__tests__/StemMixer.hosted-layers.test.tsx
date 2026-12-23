// ============================================================
// The mixer's own layers over the native Karaoke room
// ============================================================
//
// The room lies under the shell's bar and its tab bar, and the score card was
// drawn in the room's tree, so both lay over it: on an iPhone SE the gear
// covered the card's x and the tab bar its last button, and on any phone on
// its side the tab bar covered both of its buttons. The card is drawn over
// them now.
//
// Android's Back closes what the room has open before it leaves. It did not
// know of the card, nor of the voice picker Find my key opens over the room's
// options: the mixer closes both, and tells the room whether one was up.

import { cleanup, screen, waitFor, within } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { HostedMixerControls } from '@/components/stem-mixer-hosting'
import type { NoScore } from '@/lib/whose-voice'

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => true,
  isPhoneStage: () => true,
  isMobile: () => true,
}))

const run = vi.hoisted(() => ({
  shown: (() => false) as () => boolean,
  show: (_: boolean): void => undefined,
  take: 'ready' as 'ready' | 'saving',
  /** Why the run has no score, for the card that says so. */
  why: null as NoScore | null,
}))

vi.mock(
  '@/features/stem-mixer/useStemMixerMicController',
  async (importOriginal) => {
    const { scored, sung } = await import('./sung-through.fixture')
    sung.through = true
    const module = scored(await importOriginal<Record<string, unknown>>()) as {
      useStemMixerMicController: (deps: unknown) => object
    }
    return {
      ...module,
      useStemMixerMicController: (deps: unknown) => ({
        ...module.useStemMixerMicController(deps),
        showScore: () => run.shown(),
        setShowScore: (up: boolean) => run.show(up),
        ...(run.why !== null && {
          score: () => null,
          noScore: () => run.why,
        }),
      }),
    }
  },
)
vi.mock(
  '@/lib/use-karaoke-voice-capture-controller',
  async (importOriginal) => {
    const { replayed } = await import('./sung-through.fixture')
    const module = replayed(
      await importOriginal<Record<string, unknown>>(),
    ) as unknown as { useKaraokeVoiceCaptureController: () => object }
    return {
      ...module,
      useKaraokeVoiceCaptureController: () => ({
        ...module.useKaraokeVoiceCaptureController(),
        state: () => run.take,
      }),
    }
  },
)

import { StemMixerStyles } from '@/components/StemMixer'
import { mountHosted, stubMixerBrowser } from './hosted-mixer.fixture'

beforeEach(() => {
  stubMixerBrowser()
  const [shown, setShown] = createSignal(true)
  run.shown = shown
  run.show = setShown
  run.take = 'ready'
  run.why = null
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** The room with the card up, and what the mixer handed the room. */
function sungThrough(): HostedMixerControls {
  const attach = vi.fn<(controls: HostedMixerControls) => void>()
  mountHosted({ attach })
  return attach.mock.calls[0][0]
}

const card = (): HTMLElement | null =>
  screen.queryByRole('dialog', { name: 'Karaoke score' })

describe('the score card in the Karaoke room', () => {
  it("is drawn beside the room, over the shell's bars and under its sheets", () => {
    sungThrough()

    const room = document.querySelector('[data-testid="hosted-room"]')
    expect(room).not.toBeNull()
    expect(within(room as HTMLElement).queryByRole('dialog')).toBeNull()
    expect(card()?.parentElement).toHaveClass(
      'sm-mic-score-overlay--over-stage',
      'sm-mic-score-overlay--under-sheets',
    )
  })

  it('closes on Back, which leaves the room only after that', () => {
    const controls = sungThrough()

    expect(controls.closeScore()).toBe(true)
    expect(card()).toBeNull()
    expect(controls.closeScore()).toBe(false)
  })

  it('closes on Back when it says why there is no score, too', () => {
    run.why = 'song'
    const controls = sungThrough()
    expect(card()).toHaveTextContent('No score this time')

    expect(controls.closeScore()).toBe(true)
    expect(card()).toBeNull()
    expect(controls.closeScore()).toBe(false)
  })

  it('stays up on Back while the take is being saved, and so does the room', () => {
    run.take = 'saving'
    const controls = sungThrough()

    expect(controls.closeScore()).toBe(true)
    expect(card()).not.toBeNull()
  })
})

describe("Find my key's voice picker in the Karaoke room", () => {
  const picker = (): HTMLElement | null =>
    screen.queryByRole('dialog', { name: 'Which is your voice?' })

  it('closes on Back', async () => {
    run.show(false)
    const controls = sungThrough()
    expect(controls.closeVoicePicker()).toBe(false)

    controls.key.onFindKey()
    await waitFor(() => expect(picker()).not.toBeNull())

    expect(controls.closeVoicePicker()).toBe(true)
    expect(picker()).toBeNull()
    expect(controls.closeVoicePicker()).toBe(false)
  })
})

describe("the card's layers", () => {
  /** A rule's own block, by its selector alone on its line. */
  const rule = (selector: string): string => {
    const at = StemMixerStyles.indexOf(`\n${selector} {`)
    expect(at, selector).toBeGreaterThan(-1)
    return StemMixerStyles.slice(at, StemMixerStyles.indexOf('}', at))
  }

  it('clears the status bar and the home indicator over a stage', () => {
    const over = rule('.sm-mic-score-overlay--over-stage')
    for (const side of ['top', 'right', 'bottom', 'left']) {
      expect(over).toContain(`var(--safe-${side}, 0px)`)
    }
  })

  it("stands between the shell's bars and its sheets in the room", () => {
    expect(rule('.sm-mic-score-overlay--under-sheets')).toContain(
      'z-index: var(--z-focus, 500);',
    )
    // The later of two rules of one weight decides.
    expect(
      StemMixerStyles.indexOf('\n.sm-mic-score-overlay--under-sheets {'),
    ).toBeGreaterThan(
      StemMixerStyles.indexOf('\n.sm-mic-score-overlay--over-stage {'),
    )
  })
})
