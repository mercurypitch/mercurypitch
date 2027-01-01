import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { VoiceSession } from '@/lib/voice-session'

// The microphone is a stand-in: each session answers when a test says so, and
// gives the level and the pitch a test puts there. What is held is what the
// page claims of it: nothing of its own song, and everything of a singer.

interface FakeSession extends Pick<VoiceSession, 'close' | 'arm'> {
  name: string
  answer: (ok: boolean) => void
  openNow: boolean
  probeSays: 'ok' | 'silent'
}

const mic = vi.hoisted(() => ({
  sessions: [] as FakeSession[],
  level: 0,
  frame: null as PitchFrame | null,
  forgotten: 0,
  watchdog: null as (() => void) | null,
}))

vi.mock('@/lib/voice-session', () => ({
  createVoiceSession: (name: string) => {
    let answer: (ok: boolean) => void = () => undefined
    const asked = new Promise<boolean>((resolve) => {
      answer = resolve
    })
    const session: FakeSession & Record<string, unknown> = {
      name,
      answer,
      openNow: false,
      probeSays: 'ok',
      open: async () => {
        const ok = await asked
        session.openNow = ok
        return { ok, message: '' }
      },
      probe: async () => session.probeSays,
      arm: vi.fn(),
      isOpen: () => session.openNow,
      level: () => mic.level,
      latestSmoothed: () => mic.frame,
      close: vi.fn(() => {
        session.openNow = false
      }),
    }
    mic.sessions.push(session)
    return session
  },
}))
vi.mock('@/lib/mic-sentinel', () => ({
  registerMicIndicator: (
    _id: string,
    _on: () => boolean,
    forceOff: () => void,
  ) => {
    mic.watchdog = forceOff
    return () => {
      mic.forgotten += 1
    }
  },
}))

import { micBlockedBy, setMicBlockedBy } from '@/stores/mic-store'
import { examplePitch, OTHER_PITCHES, singBed, until, wrap } from './song'
import { createVoiceLine } from './sung-line'
import { createVisitorVoice } from './visitor-voice'

const FRAME = 1 / 60
const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)
const frameOf = (midi: number | null): PitchFrame => ({
  t: 0,
  f0: midi === null ? 0 : hz(midi),
  conf: midi === null ? 0 : 0.95,
  rms: 0,
})

/** The song's piano plays the written note; a person strays around it. */
const written = (at: number): number | null => {
  const pitch = examplePitch(wrap(at))
  return pitch === null ? null : Math.round(pitch)
}
const sung = (at: number, beside = 0): number | null => {
  const note = written(at)
  return note === null ? null : note + beside + 0.28 * Math.sin(at * 7)
}

beforeEach(() => {
  Object.assign(mic, {
    sessions: [],
    level: 0,
    frame: null,
    forgotten: 0,
    watchdog: null,
  })
})

async function opened() {
  const voice = createVisitorVoice()
  const answer = voice.open(true)
  mic.sessions[0].answer(true)
  expect(await answer).toBe('open')
  return voice
}

/** What a phone hears: its own song as loud as `back` says, and a singer. */
function listen(
  voice: ReturnType<typeof createVisitorVoice>,
  seconds: readonly [number, number],
  back: number,
  singer: number | null,
  beside = 0,
  step = FRAME,
) {
  const line = createVoiceLine()
  const singing: number[] = []
  for (let at = seconds[0]; at < seconds[1]; at += step) {
    const bed = singBed(at)
    const song = bed * back + 0.001
    const over = singer !== null && sung(at) !== null ? singer : 0
    mic.level = Math.hypot(song, over)
    mic.frame = frameOf(
      over > song ? sung(at, beside) : back > 0 ? written(at) : null,
    )
    if (voice.hear(line, at, bed).singing) singing.push(at)
  }
  return { line, singing }
}

describe("the page's own song in the microphone", () => {
  it.each([0.3, 1, 3])('is nobody, coming back at %s', async (back) => {
    const voice = await opened()
    const { line, singing } = listen(voice, [0, 20], back, null)
    expect(singing).toEqual([])
    expect(line.notesIn(0, 20)).toBe(0)
  })

  it('is nobody when somebody turns it up, or pulls the headphones out', async () => {
    for (const [before, after] of [
      [0.3, 0.6],
      [0.3, 1.2],
      [0, 0.5],
    ]) {
      mic.sessions = []
      const voice = await opened()
      listen(voice, [0, 8], before, null)
      const { line, singing } = listen(voice, [8, 28], after, null)
      expect(singing).toEqual([])
      expect(line.notesIn(8, 28)).toBe(0)
    }
  })

  it('is nobody through a speaker that gives the bass and the chords for the tune', async () => {
    /** What such a speaker lets through: another of the song's own notes. */
    const other = (at: number, which: number): number | null => {
      const now = wrap(at)
      const heard = OTHER_PITCHES.filter((one) => {
        const ahead = until(one.at, now)
        return ahead <= 0 && ahead + one.length >= 0
      })
      return heard.length === 0 ? null : 48 + heard[which % heard.length].tone
    }
    for (const which of [0, 1, 2]) {
      mic.sessions = []
      const voice = await opened()
      const line = createVoiceLine()
      for (let at = 0; at < 20; at += FRAME) {
        const bed = singBed(at)
        // Louder from the third second on: the first question is passed.
        mic.level = bed * (at < 3 ? 0.3 : 1) + 0.001
        mic.frame = frameOf(other(at, which))
        expect(voice.hear(line, at, bed).singing).toBe(false)
      }
      expect(line.notesIn(0, 20)).toBe(0)
    }
  })

  it('is nobody on a screen of 120 frames a second', async () => {
    const voice = await opened()
    const line = createVoiceLine()
    for (let at = 0; at < 20; at += 1 / 120) {
      const bed = singBed(at)
      // The microphone wakes up six tenths of a second late.
      mic.level = at < 0.6 ? 0 : bed * 0.5 + 0.001
      mic.frame = frameOf(written(at))
      expect(voice.hear(line, at, bed).singing).toBe(false)
    }
  })
})

describe('a singer', () => {
  it('has their line over the song, from its first moment', async () => {
    const voice = await opened()
    listen(voice, [0, 3], 0.5, null)
    const { line, singing } = listen(voice, [3, 20], 0.5, 0.3)
    expect(singing.length * FRAME).toBeGreaterThan(9)
    expect(singing[0]).toBeLessThan(4.5)
    expect(line.notesIn(3, 20)).toBeGreaterThan(12)
    // Drawn back to where they came in, once it is known to be them.
    const first = singing[0]
    expect(line.at(first - 0.2)).not.toBeNull()
  })

  it('has it within two seconds when they sing as the microphone comes on', async () => {
    const voice = await opened()
    const { line, singing } = listen(voice, [0, 20], 0.3, 0.3)
    expect(singing[0]).toBeLessThan(2)
    expect(line.notesIn(0, 20)).toBeGreaterThan(8)
  })

  it('has it drawn back for a second and a half, and no further', async () => {
    const voice = await opened()
    listen(voice, [0, 3], 0.3, null)
    // A hoarse voice has a pitch in every sixth moment, and is known late.
    const line = createVoiceLine()
    let first = Number.POSITIVE_INFINITY
    for (let n = 0; first === Number.POSITIVE_INFINITY && n < 600; n += 1) {
      const at = 3 + n * FRAME
      mic.level = 0.5
      mic.frame = frameOf(n % 6 === 0 ? 61.5 : null)
      if (voice.hear(line, at, singBed(at)).singing) first = at
    }
    expect(first).toBeGreaterThan(5.5)
    expect(line.at(first - 1.4)).not.toBeNull()
    expect(line.at(first - 1.7)).toBeNull()
  })

  it.each([1.5, -3, -5])(
    'has it %s semitones beside the tune as well, within two seconds',
    async (beside) => {
      const voice = await opened()
      listen(voice, [0, 3], 0.5, null)
      const { singing } = listen(voice, [3, 20], 0.5, 0.3, beside)
      expect(singing[0]).toBeLessThan(5)
      expect(singing.length * FRAME).toBeGreaterThan(9)
    },
  )

  it('comes up after as long on a screen of 120 frames as on one of 60', async () => {
    const began: number[] = []
    for (const step of [1 / 60, 1 / 120]) {
      mic.sessions = []
      const voice = await opened()
      listen(voice, [0, 3], 0.5, null, 0, step)
      began.push(listen(voice, [3, 20], 0.5, 0.3, 0, step).singing[0])
    }
    expect(Math.abs(began[0] - began[1])).toBeLessThan(0.2)
  })

  it('is heard after the song was turned up, too', async () => {
    const voice = await opened()
    listen(voice, [0, 6], 0.3, null)
    listen(voice, [6, 12], 0.6, null)
    const { singing } = listen(voice, [12, 24], 0.6, 0.4)
    expect(singing.length * FRAME).toBeGreaterThan(6)
  })

  it('is no fan, where no song sounds', async () => {
    const voice = await opened()
    const line = createVoiceLine()
    mic.level = 0.02
    mic.frame = frameOf(null)
    for (let at = 0; at < 3; at += FRAME) {
      expect(voice.hear(line, at, null).singing).toBe(false)
    }
  })

  it('is taken at their word where no song sounds', async () => {
    const voice = await opened()
    const line = createVoiceLine()
    mic.level = 0.05
    mic.frame = frameOf(62.2)
    let singing = false
    for (let at = 0; at < 1; at += FRAME) {
      singing = voice.hear(line, at, null).singing
    }
    expect(singing).toBe(true)
    expect(line.at(0.4)).not.toBeNull()
  })
})

describe('opening the microphone', () => {
  it('is one attempt however often it is tapped', async () => {
    const voice = createVisitorVoice()
    const first = voice.open(true)
    const second = voice.open(true)
    expect(mic.sessions).toHaveLength(1)
    mic.sessions[0].answer(true)
    expect(await Promise.all([first, second])).toEqual(['open', 'open'])
    expect(voice.isOpen()).toBe(true)
  })

  it('gives up an attempt without a finger for one with', async () => {
    const voice = createVisitorVoice()
    const stuck = voice.open(false)
    const tapped = voice.open(true)
    expect(mic.sessions).toHaveLength(2)
    expect(mic.sessions[0].name).not.toBe(mic.sessions[1].name)
    mic.sessions[1].answer(true)
    expect(await tapped).toBe('open')
    // The one given up answers late, and is let go without a word.
    mic.sessions[0].answer(true)
    expect(await stuck).toBe('gone')
    expect(mic.sessions[0].openNow).toBe(false)
    expect(voice.isOpen()).toBe(true)
  })

  it('says no to a refusal, and asks anew the next time', async () => {
    const voice = createVisitorVoice()
    const answer = voice.open(true)
    mic.sessions[0].answer(false)
    expect(await answer).toBe('refused')
    const again = voice.open(true)
    expect(mic.sessions).toHaveLength(2)
    mic.sessions[1].answer(true)
    expect(await again).toBe('open')
  })

  it('says that another tab has it, and leaves the app nothing to ask about', async () => {
    const voice = createVisitorVoice()
    const answer = voice.open(true)
    setMicBlockedBy({ tabId: 'other', label: 'Karaoke', at: 0 })
    mic.sessions[0].answer(false)
    expect(await answer).toBe('taken')
    expect(micBlockedBy()).toBeNull()
  })

  it('takes a microphone that hears nothing at all for none', async () => {
    const voice = createVisitorVoice()
    const answer = voice.open(true)
    mic.sessions[0].probeSays = 'silent'
    mic.sessions[0].answer(true)
    expect(await answer).toBe('silent')
    expect(voice.isOpen()).toBe(false)
  })

  it('leaves nothing open for somebody who went on meanwhile', async () => {
    const voice = createVisitorVoice()
    const answer = voice.open(true)
    voice.close()
    mic.sessions[0].answer(true)
    expect(await answer).toBe('gone')
    expect(mic.sessions[0].openNow).toBe(false)
  })

  it('is really closed when the room is left, and opens anew after', async () => {
    const voice = await opened()
    voice.close()
    expect(mic.sessions[0].openNow).toBe(false)
    expect(voice.isOpen()).toBe(false)
    const again = voice.open(false)
    mic.sessions[1].answer(true)
    expect(await again).toBe('open')
  })

  it('knows when the app has closed it', async () => {
    const voice = await opened()
    mic.watchdog?.()
    expect(voice.isOpen()).toBe(false)
    expect(voice.hear(createVoiceLine(), 1, null).singing).toBe(false)
    voice.close()
    expect(mic.forgotten).toBe(1)
  })
})
