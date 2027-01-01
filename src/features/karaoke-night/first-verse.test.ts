// ============================================================
// createFirstVerse: when the song stops, for whom, and what comes after
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { demoSessionId } from '@/lib/example-session'
import type { StageRun } from '@/lib/stage-run'
import type { VerseScore } from '@/lib/verse-score'
import type { FirstVerse, Verse } from './first-verse'
import { createFirstVerse, firstVerseOf, forgetKeepGoing, keepsGoing, } from './first-verse'

const VERSE: Verse = { firstLine: 10, end: 30, resume: 28.5 }
const SUNG: VerseScore = {
  heard: 'singer',
  accuracyPct: 62,
  bestLine: { text: 'Lay, and put your weary soul to rest', accuracyPct: 81 },
}

let dispose = (): void => undefined
afterEach(() => {
  dispose()
  forgetKeepGoing()
})

/** A song on stage, its clock and its singer in the test's hands. */
function song(
  given: {
    verdict?: VerseScore
    firstLineAt?: number | null
    /** The best of it from another visit. */
    best?: number
    /** A list runs, or somebody adds a song. */
    playsOn?: boolean
    /** What the browser answers when the microphone is opened again. */
    mic?: () => Promise<boolean>
  } = {},
) {
  const [elapsed, setElapsed] = createSignal(5)
  const [playing, setPlaying] = createSignal(true)
  const [micOn, setMicOn] = createSignal(true)
  const did: string[] = []
  let verdict = given.verdict ?? SUNG
  const run: StageRun = {
    playing,
    elapsed,
    firstLine: () =>
      given.firstLineAt === null
        ? null
        : { time: given.firstLineAt ?? 10, text: 'Lay' },
    micOn,
    openMic: async () => {
      did.push('mic')
      const on = await (given.mic?.() ?? true)
      setMicOn(on)
      return on
    },
    score: (from, to) => {
      did.push(`score ${from}-${to}`)
      return verdict
    },
    hold: () => {
      did.push('hold')
      setPlaying(false)
    },
    playFrom: (sec) => {
      did.push(`play ${sec}`)
      setElapsed(sec)
      setPlaying(true)
    },
    startOver: () => did.push('over'),
    recording: () => 'recording',
    recordingNote: () => '',
    keepRecording: () => undefined,
  }
  // The page keeps the best, as KaraokeStageHost does with verse-best.ts.
  let best = given.best ?? null
  const onScored = vi.fn(({ accuracyPct }: { accuracyPct: number }) => {
    best = Math.max(best ?? 0, accuracyPct)
  })
  const onSongHeard = vi.fn()
  const onWithoutMic = vi.fn()
  let verse!: FirstVerse
  createRoot((end) => {
    dispose = end
    verse = createFirstVerse({
      run,
      verse: VERSE,
      best: () => best,
      playsOn: () => given.playsOn === true,
      onScored,
      onSongHeard,
      why: () => 'device-busy',
      onWithoutMic,
    })
  })
  return {
    verse,
    did,
    onScored,
    onSongHeard,
    onWithoutMic,
    setPlaying,
    setMicOn,
    seek: setElapsed,
    sings: (next: VerseScore) => {
      verdict = next
    },
    /** The song plays on to here, a frame at a time. */
    playTo: (to: number) => {
      for (let t = elapsed(); t < to && playing(); t += 1 / 30) setElapsed(t)
      if (playing()) setElapsed(to)
    },
  }
}

describe('where the song stops', () => {
  it('stops at the end of the verse, with its score', () => {
    const { verse, did, onScored, playTo } = song()
    playTo(29.9)
    expect(did).toEqual([])
    expect(verse.score()).toBeNull()

    playTo(40)

    expect(did).toEqual(['score 10-30', 'hold'])
    expect(verse.score()).toEqual(SUNG)
    expect(verse.before()).toBeNull()
    expect(onScored).toHaveBeenCalledTimes(1)
  })

  it('leaves a seek over that place alone, and stops for the verse sung after it', () => {
    const { verse, did, seek, playTo } = song()
    playTo(12)
    seek(50)
    playTo(52)
    expect(did).toEqual([])

    seek(20)
    playTo(40)
    expect(verse.score()).toEqual(SUNG)
  })

  it('plays on for a listener', () => {
    const { did, setMicOn, playTo } = song()
    setMicOn(false)
    playTo(40)
    expect(did).toEqual([])
  })

  it('plays on while others wait for the song to end', () => {
    const { did, onScored, playTo } = song({ playsOn: true })
    playTo(40)
    expect(did).toEqual([])
    expect(onScored).not.toHaveBeenCalled()
  })

  it('plays on when too little was sung to say', () => {
    const { verse, did, onScored, playTo } = song({
      verdict: { heard: 'little' },
    })
    playTo(40)
    expect(did).toEqual(['score 10-30'])
    expect(verse.score()).toBeNull()
    expect(onScored).not.toHaveBeenCalled()
  })

  it('plays on when the microphone heard the song, and says so once', () => {
    const { verse, did, sings, seek, onScored, onSongHeard, playTo } = song({
      verdict: { heard: 'song' },
    })
    playTo(40)
    expect(did).toEqual(['score 10-30'])
    expect(onScored).not.toHaveBeenCalled()
    seek(20)
    playTo(40)
    expect(onSongHeard).toHaveBeenCalledTimes(1)

    // The headphones went on, and the verse is sung once more.
    seek(20)
    sings(SUNG)
    playTo(40)
    expect(verse.score()).toEqual(SUNG)
  })

  it('leaves a song alone whose lyrics are not the ones it knows', () => {
    const later = song({ firstLineAt: 14 })
    later.playTo(40)
    expect(later.did).toEqual([])
    dispose()

    const none = song({ firstLineAt: null })
    none.playTo(40)
    expect(none.did).toEqual([])
  })
})

describe('the ways on', () => {
  it('sings the verse again from just before its first line, and has its best to beat', async () => {
    const { verse, did, sings, playTo } = song()
    playTo(40)
    did.length = 0

    await verse.again()

    expect(did).toEqual(['over', 'play 5'])
    expect(verse.score()).toBeNull()

    // Each score against the best before it, its own not counted.
    for (const [percent, before] of [
      [71, 62],
      [50, 71],
      [80, 71],
    ]) {
      sings({ heard: 'singer', accuracyPct: percent, bestLine: null })
      playTo(40)
      expect(verse.score()?.accuracyPct).toBe(percent)
      expect(verse.before()).toBe(before)
      await verse.again()
    }
  })

  it('has the best of another visit to beat, from the first score on', () => {
    const { verse, playTo } = song({ best: 55 })
    playTo(40)
    expect(verse.score()).toEqual(SUNG)
    expect(verse.before()).toBe(55)
  })

  it('turns the microphone back on for the next go, if it went off under the card', async () => {
    const { verse, did, setMicOn, playTo } = song()
    playTo(40)
    setMicOn(false)
    did.length = 0

    await verse.again()

    expect(did).toEqual(['mic', 'over', 'play 5'])
  })

  describe('with the microphone gone off under the card', () => {
    /** The verse sung, its microphone off, and the browser not yet asked. */
    function micGone(mic?: () => Promise<boolean>) {
      const onStage = song({ mic })
      onStage.playTo(40)
      onStage.setMicOn(false)
      onStage.did.length = 0
      return onStage
    }

    /** A browser that is still asking, answered by the test. */
    function asking() {
      let answer!: (on: boolean) => void
      const asked = new Promise<boolean>((resolve) => {
        answer = resolve
      })
      return { mic: async () => asked, answer }
    }

    it('keeps the card, and says why, for a verse that has none to be sung with', async () => {
      const { verse, did } = micGone(async () => false)

      await verse.again()

      expect(did).toEqual(['mic'])
      expect(verse.score()).toEqual(SUNG)
      expect(verse.trouble()).toBe('device-busy')
      expect(verse.opening()).toBe(false)
    })

    it('opens it for the rest of the song too', async () => {
      const { verse, did, onWithoutMic } = micGone()

      await verse.keepGoing()

      expect(did).toEqual(['mic', 'play 28.5'])
      expect(onWithoutMic).not.toHaveBeenCalled()
    })

    it('goes on without one that does not open, and says so', async () => {
      const { verse, did, onWithoutMic } = micGone(async () => false)

      await verse.keepGoing()

      expect(did).toEqual(['mic', 'play 28.5'])
      expect(verse.score()).toBeNull()
      expect(onWithoutMic.mock.calls).toEqual([['device-busy']])
    })

    it('takes one answer at a time', async () => {
      const { mic, answer } = asking()
      const { verse, did } = micGone(mic)

      const again = verse.again()
      expect(verse.opening()).toBe(true)
      await verse.keepGoing()
      await verse.again()
      expect(did).toEqual(['mic'])

      answer(true)
      await again
      expect(did).toEqual(['mic', 'over', 'play 5'])
      expect(verse.opening()).toBe(false)
    })

    it.each(['again', 'keepGoing'] as const)(
      'starts nothing for a singer who has left meanwhile (%s)',
      async (way) => {
        const { mic, answer } = asking()
        const { verse, did, onWithoutMic } = micGone(mic)

        const going = verse[way]()
        dispose()
        answer(way === 'again')
        await going

        expect(did).toEqual(['mic'])
        expect(onWithoutMic).not.toHaveBeenCalled()
      },
    )
  })

  it('goes on with the song, and stops nobody again on this visit', () => {
    const first = song()
    first.playTo(40)
    first.did.length = 0

    // In the tap itself: a phone lets a page make sound only from there.
    void first.verse.keepGoing()

    expect(first.did).toEqual(['play 28.5'])
    expect(first.verse.score()).toBeNull()
    expect(keepsGoing()).toBe(true)
    first.playTo(60)
    expect(first.did).toEqual(['play 28.5'])
    dispose()

    const next = song()
    next.playTo(40)
    expect(next.did).toEqual([])
  })

  it('does nothing without a card to answer', async () => {
    const { verse, did } = song()
    await verse.keepGoing()
    await verse.again()
    expect(did).toEqual([])
    expect(keepsGoing()).toBe(false)
  })
})

describe('the songs that have a first verse', () => {
  beforeEach(() => forgetKeepGoing())

  it('are the three examples, each stopped after its first line and before it goes on', () => {
    for (const slug of ['karaoke-night', 'josephine', 'nothing-in-the-dark']) {
      const verse = firstVerseOf(demoSessionId(slug))
      expect(verse, slug).not.toBeNull()
      expect(verse!.end - verse!.firstLine).toBeGreaterThan(20)
      expect(verse!.resume).toBeLessThanOrEqual(verse!.end)
      expect(verse!.end - verse!.resume).toBeLessThan(2)
    }
    expect(firstVerseOf('my-own-song')).toBeNull()
  })
})
