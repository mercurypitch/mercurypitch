// ============================================================
// Merc's lines in First note: his bubble in the app's language, his voice
// in English
// ============================================================
//
// His recordings are English. A line he says aloud is found by its id, so
// in another language his bubble shows the translation, like a subtitle,
// while his English recording of the same line plays. The Spanish here is a
// test's own catalog, not a translation the app ships.

import { describe, expect, it, vi } from 'vitest'
import { createMercSpeech, speakingLines, } from '@/components/room-kit/merc-speech'
import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import { withLocale } from '@/lib/i18n/testing'
import { createFirstLines, FIRST_LINES } from './merc-lines'
import type { FirstNoteMercMessages } from './merc-lines.messages'
import { FIRST_SPOKEN } from './merc-spoken'

/** Three of his lines in Spanish: a fixture for this test alone. */
const SPANISH = {
  introStop:
    'Pongo una canción y paro la banda donde entra quien canta. Canta su primera nota.',
  allOn: 'Cada entrada en la nota. Oyes dónde te quiere una canción.',
  missedWas: 'Era {note}. Escúchala, y luego cómo entra quien canta.',
} satisfies Partial<Translation<FirstNoteMercMessages>>

interface Sounded {
  buffer: unknown
  readonly starts: number[]
}

/** A running clock that keeps what it plays. */
function runningClock() {
  const sounded: Sounded[] = []
  const node = () => ({
    gain: {
      value: 1,
      cancelScheduledValues: () => undefined,
      setValueAtTime: () => undefined,
      setTargetAtTime: () => undefined,
    },
    connect: () => undefined,
    disconnect: () => undefined,
  })
  const ctx = {
    currentTime: 2,
    state: 'running',
    destination: {},
    createGain: node,
    createBufferSource: () => {
      const source = {
        ...node(),
        buffer: null as unknown,
        starts: [] as number[],
        onended: null,
        start: (at: number) => source.starts.push(at),
        stop: () => undefined,
      }
      sounded.push(source)
      return source
    },
  }
  return { ctx: ctx as unknown as AudioContext, sounded }
}

/** A recording decodes to where it was read from, so a test can tell which. */
const decoder = {
  decodeAudioData: (bytes: ArrayBuffer) =>
    Promise.resolve({ duration: 4.2, from: new TextDecoder().decode(bytes) }),
} as unknown as BaseAudioContext

/** Lets every pending promise settle. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

/** First note's say, as its controller makes it, on a running clock. */
function firstNoteSay() {
  const { ctx, sounded } = runningClock()
  const read = vi.fn((url: string) =>
    Promise.resolve({
      bytes: new TextEncoder().encode(url).buffer as ArrayBuffer,
    }),
  )
  const report = vi.fn()
  const speech = createMercSpeech(FIRST_SPOKEN, {
    clock: () => ctx,
    read,
    decoder: () => decoder,
    report,
  })
  const shown: string[] = []
  const say = speakingLines(
    createFirstLines(() => 0),
    speech,
    (text) => shown.push(text),
  )
  /** The recordings that sounded, by where each was read from. */
  const played = () =>
    sounded.map((source) => (source.buffer as { from: string }).from)
  const saidIds = () =>
    report.mock.calls
      .filter(([event]) => event === 'said')
      .map(([, detail]) => (detail as { id: string }).id)
  return { say, shown, read, played, saidIds }
}

describe("Merc's lines in First note, in the app's language", () => {
  it('in English, shows the line he says and plays his recording of it', async () => {
    const { say, shown, read, played, saidIds } = firstNoteSay()
    say('intro', undefined, true)
    await settle()
    say('resultAll', undefined, true)
    await settle()
    expect(shown).toEqual([
      "I'll play a song and stop the band where the singer comes in. Sing their first note.",
      'Every entry on the note. You hear where a song wants you.',
    ])
    expect(FIRST_SPOKEN['intro-stop']).toMatch(/merc-says-intro-stop\.mp3$/u)
    expect(FIRST_SPOKEN['all-on']).toMatch(/merc-says-all-on\.mp3$/u)
    expect(read.mock.calls).toEqual([
      [FIRST_SPOKEN['intro-stop']],
      [FIRST_SPOKEN['all-on']],
    ])
    expect(played()).toEqual([
      FIRST_SPOKEN['intro-stop'],
      FIRST_SPOKEN['all-on'],
    ])
    expect(saidIds()).toEqual(['intro-stop', 'all-on'])
  })

  it('in another language, shows the translation while his English recording of the same line plays', async () => {
    registerCatalog('i18n:first-note-merc.es', SPANISH)
    const { say, shown, read, played, saidIds } = firstNoteSay()
    await withLocale('es', async () => {
      say('intro', undefined, true)
      await settle()
      say('resultAll', undefined, true)
      await settle()
    })
    expect(shown).toEqual([SPANISH.introStop, SPANISH.allOn])
    expect(read.mock.calls).toEqual([
      [FIRST_SPOKEN['intro-stop']],
      [FIRST_SPOKEN['all-on']],
    ])
    expect(played()).toEqual([
      FIRST_SPOKEN['intro-stop'],
      FIRST_SPOKEN['all-on'],
    ])
    expect(saidIds()).toEqual(['intro-stop', 'all-on'])
  })

  it('fills the note into a translated line he has no recording of, and stays quiet', async () => {
    registerCatalog('i18n:first-note-merc.es', SPANISH)
    const { say, shown, read, played } = firstNoteSay()
    await withLocale('es', async () => {
      say('missed', { note: 'E3' }, true)
      await settle()
    })
    expect(shown).toEqual([
      'Era E3. Escúchala, y luego cómo entra quien canta.',
    ])
    expect(read).not.toHaveBeenCalled()
    expect(played()).toEqual([])
  })

  it('reads a line in English where its translation is missing, and still plays his recording of it', async () => {
    registerCatalog('i18n:first-note-merc.es', SPANISH)
    const { say, shown, played } = firstNoteSay()
    await withLocale('es', async () => {
      say('resultNone', undefined, true)
      await settle()
    })
    expect(shown).toEqual([
      'Coming in on a note takes practice. At Learning, the line shows from the start.',
    ])
    expect(played()).toEqual([FIRST_SPOKEN['none-learning']])
  })

  it('reads its words each time, and keeps its id, so its recording, in every language', () => {
    const lines = Object.values(FIRST_LINES).flat()
    const english = lines.map((line) => [line.id, line.text])
    const pseudo = withLocale('en-XA', () =>
      lines.map((line) => [line.id, line.text]),
    )
    expect(pseudo.map(([id]) => id)).toEqual(english.map(([id]) => id))
    expect(pseudo.filter(([, text]) => !/^⟦.*⟧$/su.test(text))).toEqual([])
    // The note's lines keep their field for the room kit to fill.
    expect(
      pseudo.filter(([, text]) => text.includes('{note}')).map(([id]) => id),
    ).toEqual(['missed-was', 'missed-listen', 'silent-sing'])
    // English again, from the same lines.
    expect(lines.map((line) => [line.id, line.text])).toEqual(english)
    expect(FIRST_LINES.intro[0].text).toBe(
      "I'll play a song and stop the band where the singer comes in. Sing their first note.",
    )
  })
})
