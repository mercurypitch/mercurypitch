// ============================================================
// StemMixer: the next song waits for the score of the one just sung
// ============================================================
//
// A song that plays the next one by itself takes the whole mixer with it, its
// score card included. The website waited for the card to be closed; the
// app's Karaoke room did not, so with "Play the next song automatically" on,
// which it is until the singer turns it off, only the last song of the list
// ever showed its score. Both wait now, for the card that says why there is no
// score as well. A song nobody sang to has no card, and the next one starts at
// once.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { HostedMixerControls } from '@/components/stem-mixer-hosting'

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => true,
  isPhoneStage: () => true,
  isMobile: () => true,
}))

const run = vi.hoisted(() => ({
  /** The song was sung with the microphone on. */
  sung: true,
  /** The judge heard a singer in it. */
  scored: true,
  /** The song runs out, as the audio controller's own clock reads it. */
  end: (): void => undefined,
  played: 0,
}))

vi.mock('@/features/stem-mixer/zen-navigation', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  autoAdvanceTarget: (on: boolean) => (on ? 'song-c' : null),
}))

vi.mock(
  '@/features/stem-mixer/useStemMixerAudioController',
  async (importOriginal) => {
    interface Deps {
      onPlaybackEnded?: () => void
    }
    const actual = await importOriginal<{
      useStemMixerAudioController: (deps: Deps) => {
        handleStop: () => void
      }
    }>()
    return {
      ...actual,
      useStemMixerAudioController: (deps: Deps) => {
        const audio = actual.useStemMixerAudioController(deps)
        run.end = () => {
          deps.onPlaybackEnded?.()
          audio.handleStop()
        }
        return {
          ...audio,
          handlePlay: () => {
            run.played += 1
          },
        }
      },
    }
  },
)

vi.mock(
  '@/features/stem-mixer/useStemMixerMicController',
  async (importOriginal) => {
    const actual = await importOriginal<{
      useStemMixerMicController: (deps: unknown) => { judgeRun: () => unknown }
    }>()
    const score = {
      totalNotes: 100,
      matchedNotes: 80,
      accuracyPct: 80,
      avgCentsOff: 14,
      grade: 'A',
      notesTotal: 12,
      notesHit: 10,
    }
    return {
      ...actual,
      useStemMixerMicController: (deps: unknown) => {
        const mic = actual.useStemMixerMicController(deps)
        return {
          ...mic,
          micActive: () => run.sung,
          comparisonData: () => (run.sung ? [{}] : []),
          judgeRun: () => (run.scored ? score : mic.judgeRun()),
        }
      },
    }
  },
)

import { StemMixer } from '@/components/StemMixer'
import { KARAOKE_SCORE } from '@/lib/karaoke-score.messages'
import { mountHosted, stubMixerBrowser } from './hosted-mixer.fixture'

beforeEach(() => {
  stubMixerBrowser()
  run.sung = true
  run.scored = true
  run.played = 0
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const card = (): HTMLElement | null =>
  screen.queryByRole('dialog', { name: 'Karaoke score' })

const closeCard = (): void => {
  fireEvent.click(screen.getByRole('button', { name: 'Close score' }))
}

describe("the app's Karaoke room", () => {
  /** The room with a song after this one, and what it was handed. */
  function room(next: (() => void) | undefined): HostedMixerControls {
    const [controls, attach] = createSignal<HostedMixerControls>()
    mountHosted({ attach, onEnded: () => next })
    return controls() as HostedMixerControls
  }

  it('shows the score first, and goes on once the card is closed', () => {
    const next = vi.fn()
    room(next)

    run.end()

    expect(card()).toHaveTextContent('80')
    expect(next).not.toHaveBeenCalled()

    closeCard()

    expect(card()).toBeNull()
    expect(next).toHaveBeenCalledTimes(1)
  })

  it('waits the same for the card that says why there is no score', () => {
    run.scored = false
    const next = vi.fn()
    room(next)

    run.end()

    expect(card()).toHaveTextContent(KARAOKE_SCORE.noScore)
    expect(next).not.toHaveBeenCalled()

    closeCard()

    expect(card()).toBeNull()
    expect(next).toHaveBeenCalledTimes(1)
  })

  it("goes on when Android's Back closes the card, and only once", () => {
    const next = vi.fn()
    const controls = room(next)
    run.end()

    expect(controls.closeScore()).toBe(true)
    expect(controls.closeScore()).toBe(false)

    expect(next).toHaveBeenCalledTimes(1)
  })

  it('goes on when play is pressed outside the app, not back to the old song', () => {
    const next = vi.fn()
    const controls = room(next)
    run.end()

    controls.play()

    expect(card()).toBeNull()
    expect(next).toHaveBeenCalledTimes(1)
    expect(run.played).toBe(0)
  })

  it('goes on at once from a song nobody sang to', () => {
    run.sung = false
    const next = vi.fn()
    room(next)

    run.end()

    expect(next).toHaveBeenCalledTimes(1)
    expect(card()).toBeNull()
  })

  it('stays with the last song, whose card closes and leaves it there', () => {
    const controls = room(undefined)
    run.end()
    expect(card()).toBeInTheDocument()

    closeCard()
    expect(card()).toBeNull()

    controls.play()
    expect(run.played).toBe(1)
  })
})

describe('the website, with autoplay on', () => {
  function song(): ReturnType<typeof vi.fn> {
    localStorage.setItem('sm-zen-autoplay', 'true')
    const onPickSession = vi.fn()
    render(() => (
      <StemMixer
        stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
        sessionId="song-b"
        songTitle="Consent"
        onPickSession={onPickSession}
      />
    ))
    return onPickSession
  }

  it('shows the score first, and goes on once the card is closed', () => {
    const onPickSession = song()

    run.end()

    expect(card()).toHaveTextContent('80')
    expect(onPickSession).not.toHaveBeenCalled()

    closeCard()

    // By itself, and not by a tap: the page asks no question over it.
    expect(onPickSession).toHaveBeenCalledExactlyOnceWith('song-c', true)
  })

  it('goes on at once from a song nobody sang to', () => {
    run.sung = false
    const onPickSession = song()

    run.end()

    expect(onPickSession).toHaveBeenCalledExactlyOnceWith('song-c', true)
  })
})
