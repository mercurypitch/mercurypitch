// ============================================================
// FirstVerseCard: what the singer sees once the first verse is over
// ============================================================
//
// When it stops is first-verse.test.ts's. Here: the number, the best line and
// the words, what each button does, the recording's way to being kept, the
// keys, and what the page hears.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StageRun } from '@/lib/stage-run'
import type { KaraokeVoiceCaptureState } from '@/lib/use-karaoke-voice-capture-controller'
import type { VerseScore } from '@/lib/verse-score'
import { forgetKeepGoing, keepsGoing } from './first-verse'
import { FirstVerseCard } from './FirstVerse'

const { sent, motion, refused } = vi.hoisted(() => ({
  sent: [] as string[],
  motion: { less: true },
  refused: { kind: 'unknown' },
}))
vi.mock('./funnel', () => ({
  trackKaraokeSessionOnce: (event: string) => sent.push(event),
}))
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => motion.less,
}))
vi.mock('@/lib/mic-manager', () => ({
  micManager: { getError: () => refused },
}))

const SUNG: VerseScore = {
  heard: 'singer',
  accuracyPct: 62,
  bestLine: { text: 'And keep the gravity from pulling you', accuracyPct: 81 },
}

beforeEach(() => {
  sent.length = 0
  motion.less = true
  forgetKeepGoing()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function sing(verdict: VerseScore = SUNG, best: number | null = null) {
  const [elapsed, setElapsed] = createSignal(29.9)
  const [micOn, setMicOn] = createSignal(true)
  const [recording, setRecording] =
    createSignal<KaraokeVoiceCaptureState>('paused')
  const [note, setNote] = createSignal('')
  const run = {
    playing: () => true,
    elapsed,
    firstLine: () => ({ time: 10, text: 'Lay' }),
    micOn,
    openMic: vi.fn(async () => Promise.resolve(true)),
    score: () => verdict,
    hold: vi.fn(),
    playFrom: vi.fn(),
    startOver: vi.fn(),
    recording,
    recordingNote: note,
    keepRecording: vi.fn(),
  } satisfies StageRun
  const page = {
    onOpen: vi.fn(),
    onScored: vi.fn(),
    onSongHeard: vi.fn(),
    onWithoutMic: vi.fn(),
    onLeave: vi.fn(),
  }
  render(() => (
    <FirstVerseCard
      run={run}
      verse={{ firstLine: 10, end: 30, resume: 30 }}
      best={() => best}
      {...page}
    />
  ))
  expect(screen.queryByRole('dialog')).toBeNull()
  setElapsed(30)
  return { run, page, setMicOn, setRecording, setNote }
}
const button = (name: string): HTMLButtonElement =>
  screen.getByRole('button', { name })
const settled = async (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0))

describe('the card', () => {
  it('shows the share in tune and the line that went best', async () => {
    const { page } = sing()
    const card = screen.getByRole('dialog', { name: 'First verse' })
    expect(card.textContent).toContain('62%')
    expect(card.textContent).toContain('Your best line, 81%')
    expect(card.textContent).toContain('And keep the gravity from pulling you')
    // Read out as one sentence: the ring says nothing to a screen reader.
    const spoken = document.getElementById(
      card.getAttribute('aria-describedby') ?? '',
    )
    expect(spoken?.textContent).toBe(
      '62% in tune. Your best line, 81%: And keep the gravity from pulling you',
    )
    await settled()
    expect(document.activeElement).toBe(button('Sing it again'))
    expect(page.onOpen.mock.calls).toEqual([[true]])
    expect(page.onScored.mock.calls).toEqual([[62]])
    expect(sent).toEqual(['karaoke_verse_scored'])
  })

  it.each([
    ['up from the best before it', 57, 'Up from 57%'],
    ['short of it', 73, 'Your best is 73%'],
    ['level with it', 62, 'Your best is 62%'],
  ])('says when a verse sung again is %s', (_what, best, line) => {
    sing(SUNG, best)
    const card = screen.getByRole('dialog')
    expect(card).toHaveTextContent(line)
    expect(card).toHaveAccessibleDescription(
      expect.stringContaining(`62% in tune. ${line}. `),
    )
  })

  it('names no best on a first go', () => {
    sing()
    expect(screen.getByRole('dialog')).not.toHaveTextContent(
      /Up from|Your best is/,
    )
  })

  it('leaves the best line out when there is none to name', () => {
    sing({ heard: 'singer', accuracyPct: 40, bestLine: null })
    expect(screen.getByRole('dialog').textContent).not.toContain('best line')
  })

  it('counts up to the number, and stops at it', () => {
    motion.less = false
    // The shared setup never calls a frame: this one hands them out.
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) =>
      frames.push(frame),
    )
    sing()
    const shown = (): string =>
      screen.getByRole('dialog').querySelector('b')?.textContent ?? ''
    expect(shown()).toBe('0%')

    const seen: number[] = []
    for (let at = 5000; frames.length > 0; at += 100) {
      frames.shift()?.(at)
      seen.push(parseInt(shown()))
    }
    expect(seen[0]).toBe(0)
    expect(seen).toEqual([...seen].sort((a, b) => a - b))
    expect(seen.at(-1)).toBe(62)
    expect(seen).toHaveLength(10)
  })

  it('stays away when the microphone heard the song, and tells the page', () => {
    const { page } = sing({ heard: 'song' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(page.onSongHeard).toHaveBeenCalledTimes(1)
    expect(page.onScored).not.toHaveBeenCalled()
    expect(sent).toEqual(['karaoke_verse_song_heard'])
  })
})

describe('the answers', () => {
  it('sings it again', async () => {
    const { run, page } = sing()
    fireEvent.click(button('Sing it again'))
    await settled()
    expect(run.startOver).toHaveBeenCalledTimes(1)
    expect(run.playFrom).toHaveBeenCalledWith(5)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(page.onOpen.mock.calls).toEqual([[true], [false]])
    expect(sent).toContain('karaoke_verse_again')
  })

  it('keeps going, by its button or by Escape', () => {
    const { run } = sing()
    fireEvent.click(button('Keep going'))
    expect(run.playFrom).toHaveBeenCalledWith(30)
    expect(run.startOver).not.toHaveBeenCalled()
    expect(keepsGoing()).toBe(true)
    expect(sent).toContain('karaoke_verse_on')
    cleanup()
    forgetKeepGoing()

    const next = sing()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(next.run.playFrom).toHaveBeenCalledWith(30)
    expect(next.page.onLeave).not.toHaveBeenCalled()
  })

  it('goes back to the songs', () => {
    const { run, page } = sing()
    fireEvent.click(button('Back to the songs'))
    expect(page.onLeave).toHaveBeenCalledTimes(1)
    expect(run.playFrom).not.toHaveBeenCalled()
  })

  it('tells the page it has gone when its stage goes with it', () => {
    const { page } = sing()
    cleanup()
    expect(page.onOpen.mock.calls).toEqual([[true], [false]])
  })
})

describe('a microphone that went off under the card', () => {
  /** The browser is asked again, and the test answers for the singer. */
  function asked(run: ReturnType<typeof sing>['run']) {
    let answer!: (on: boolean) => void
    run.openMic.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve
      }),
    )
    return async (on: boolean): Promise<void> => {
      answer(on)
      await settled()
    }
  }

  it('is opened again before anything plays, one answer at a time', async () => {
    const { run, setMicOn } = sing()
    const answer = asked(run)
    setMicOn(false)

    fireEvent.click(button('Sing it again'))

    expect(button('Sing it again').disabled).toBe(true)
    expect(button('Keep going').disabled).toBe(true)
    expect(screen.queryByText('Keeping it')).toBeNull()
    expect(run.playFrom).not.toHaveBeenCalled()

    await answer(true)
    expect(run.playFrom).toHaveBeenCalledWith(5)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('says why the verse cannot be sung again, and leaves both ways open', async () => {
    const { run, page, setMicOn } = sing()
    const answer = asked(run)
    setMicOn(false)
    refused.kind = 'permission-denied'

    fireEvent.click(button('Sing it again'))
    await answer(false)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your browser said no to the mic',
    )
    expect(run.playFrom).not.toHaveBeenCalled()
    expect(page.onWithoutMic).not.toHaveBeenCalled()
    expect(button('Sing it again').disabled).toBe(false)

    // The second try has one, and the reason goes with the card.
    fireEvent.click(button('Sing it again'))
    await settled()
    expect(run.playFrom).toHaveBeenCalledWith(5)
  })

  it('is told to the page when the song goes on without it', async () => {
    const { run, page, setMicOn } = sing()
    const answer = asked(run)
    setMicOn(false)
    refused.kind = 'held-elsewhere'

    fireEvent.click(button('Keep going'))
    await answer(false)

    expect(page.onWithoutMic.mock.calls).toEqual([['held-elsewhere']])
    expect(run.playFrom).toHaveBeenCalledWith(30)
  })
})

describe('the recording', () => {
  it('is kept on a yes, and nothing plays over it until it is', () => {
    const { run, setRecording } = sing()
    fireEvent.click(button('Keep this take'))
    expect(run.keepRecording).toHaveBeenCalledTimes(1)
    expect(sent).toContain('karaoke_verse_kept')

    for (const state of ['processing', 'saving'] as const) {
      setRecording(state)
      expect(screen.getByText('Keeping it')).toBeTruthy()
      expect(button('Sing it again').disabled).toBe(true)
      expect(button('Keep going').disabled).toBe(true)
    }
    // Not by the keyboard's way on either.
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(run.playFrom).not.toHaveBeenCalled()

    setRecording('saved')
    expect(screen.getByText('Kept in Hear Yourself')).toBeTruthy()
    expect(button('Sing it again').disabled).toBe(false)
  })

  it('says why it could not be kept, with the button there to try again', () => {
    const { setRecording, setNote } = sing()
    fireEvent.click(button('Keep this take'))
    setRecording('saving')
    expect(screen.queryByRole('alert')).toBeNull()

    setRecording('ready')
    setNote('This device does not have enough local space for the take.')
    expect(screen.getByRole('alert').textContent).toBe(
      'This device does not have enough local space for the take.',
    )
    fireEvent.click(button('Keep this take'))
    setRecording('saved')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('waits for a yes when it ended by itself, and says why there is none', () => {
    const { setRecording, setNote } = sing()
    setRecording('ready')
    setNote('Your private replay is ready.')
    expect(button('Keep this take')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()

    setRecording('unsupported')
    setNote('This browser cannot prepare a replay.')
    expect(screen.queryByRole('button', { name: 'Keep this take' })).toBeNull()
    expect(
      screen.getByText('This browser cannot prepare a replay.'),
    ).toBeTruthy()
  })
})
