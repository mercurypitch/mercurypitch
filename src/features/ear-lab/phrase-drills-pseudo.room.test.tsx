// ============================================================
// Echo and Span in another language
// ============================================================
//
// The Shape station's two drills that play a phrase and take it back, as
// Merc's room (EAR_LAB_WITH_MERC) draws them. Each is opened in English and
// turned to another language as it stands: at rest, through a phrase, at each
// verdict and on the plate, tapped on the ladder and sung into the microphone.
// The two languages ask two things.
//
//   - The pseudo-language accents every letter that comes through the language
//     layer. A plain letter left is English in the code, or a word handed to a
//     message as a value. None is, but for a degree's syllable and a chord's
//     numeral, which are data in every language.
//   - Spanish calls the notes themselves Do, Re, Mi, so there a degree is its
//     number (src/lib/ear/degree-words.ts), and no syllable is left on a
//     screen, not even in a wrong answer, which the record keeps in syllables.
//     No catalog is loaded here, so the sentences around it stay as their
//     messages have them.
//
// The walk is held to every message of the two drills. What they share with
// Echo in the Wild is held by function-wild-languages.room.test.tsx.
//
// What only the older bench draws (a drill's mode and progress words, its own
// plate, the line it says while its phrase sounds, the note a slip was at)
// stays in English and is not walked.

import { fireEvent, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as ItemBank from '@/lib/ear/item-bank'
import type * as Phrase from '@/lib/ear/phrase'
import { PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { holdsNumberByHand, withLocale } from '@/lib/i18n/testing'
import type * as NativeBuild from '@/lib/native-build'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { setEarAnswerMode } from '@/stores/ear-lab-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import type { EarStageProps } from './EarStage'
import { EchoDrill } from './EchoDrill'
import type { Scene } from './merc/time-drills.fixture'
import { ask, asked, askNext, consoleNode, open, plateNow, press, room, setUp, StandInStage, tearDown, until, walksThrough, withWords, } from './merc/time-drills.fixture'
import { SpanDrill } from './SpanDrill'
import { sungNotes } from './sung-notes.fixture'

/** A messages module whose copy notes each message it is asked for. */
const { noting } = vi.hoisted(() => ({
  noting: async <Module extends object>(
    original: () => Promise<Module>,
    id: string,
  ): Promise<Module> => {
    const { noteAsked } = await import('@/tests/helpers/messages-asked')
    const exports = Object.entries(await original()).map(([name, value]) => [
      name,
      noteAsked(id, value),
    ])
    return Object.fromEntries(exports) as Module
  },
}))
vi.mock('./echo-drill.messages', (original) =>
  noting(original, 'i18n:ear-echo-drill'),
)
vi.mock('./span-drill.messages', (original) =>
  noting(original, 'i18n:ear-span-drill'),
)

const mic = vi.hoisted(() => ({
  frames: [] as PitchFrame[],
  refused: false,
}))
/** The phrase Span plays next, cut to its level. */
const phrase = vi.hoisted(() => ({ next: [] as number[] }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
  // The app: the website's line for a refused microphone is English only.
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  installAudioUnlock: vi.fn(),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))
vi.mock('@/lib/mic-manager', () => ({
  micManager: {
    acquire: async () => {
      if (mic.refused) return Promise.reject({ kind: 'permission-denied' })
      return {} as MediaStream
    },
    release: () => undefined,
    getPreferredDevice: () => null,
    getResolvedDevice: () => null,
  },
}))
vi.mock('@/lib/pitch-f0-stream', () => ({
  createF0Stream: () => ({
    startTask: () => undefined,
    takeFrames: () => mic.frames,
    peekFrames: () => mic.frames,
    latest: () => null,
    latestLevel: () => 0,
    dispose: () => undefined,
  }),
}))
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) =>
    bank.find((item) => item.itemId === asked.item) ?? bank[0],
}))
// Do is middle C.
vi.mock('@/lib/ear/item-bank', async (importOriginal) => ({
  ...(await importOriginal<typeof ItemBank>()),
  roveRootMidi: () => 60,
}))
vi.mock('@/lib/ear/phrase', async (importOriginal) => ({
  ...(await importOriginal<typeof Phrase>()),
  randomPhrase: (length: number) => phrase.next.slice(0, length),
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const echo = (): JSX.Element => <EchoDrill onBack={() => undefined} />
const span = (): JSX.Element => <SpanDrill onBack={() => undefined} />

type Look = () => void

/** "Use Tap instead", the last thing on the console under a refused
 *  microphone's line, in whatever language it is. */
function tapInstead(): void {
  const pads = within(consoleNode()).getAllByRole('button')
  fireEvent.click(pads[pads.length - 1])
}

/** Tap a phrase back on the ladder, by its rungs. The line for where Span goes
 *  next is made as the last is tapped and kept with it, so the answer is given
 *  in the language it is looked for in. */
function tap(rungs: readonly number[], look: Look): void {
  withLocale(PSEUDO_LOCALE, () => {
    for (const rung of rungs) press(String(rung))
  })
  look()
}

/** Phrases tapped back one after the other, then the plate. */
async function tapThrough(
  answers: readonly (readonly number[])[],
  look: Look,
): Promise<void> {
  look()
  for (const [i, rungs] of answers.entries()) {
    await (i === 0 ? ask(look) : askNext(look))
    tap(rungs, look)
  }
  await plateNow()
  look()
}

/** Phrases sung back one after the other, each by its midis, then the plate.
 *  An answer closes itself, in the language it is looked for in. */
async function singThrough(
  answers: readonly (readonly number[])[],
  look: Look,
): Promise<void> {
  look()
  for (const [i, midis] of answers.entries()) {
    mic.frames = midis.length === 0 ? [] : sungNotes(midis)
    await (i === 0 ? ask(look) : askNext(look))
    await withLocale(PSEUDO_LOCALE, () => until('reveal'))
    look()
  }
  await plateNow()
  look()
}

const SCENES: Readonly<Record<string, Scene>> = {
  'Echo, tapped back right and missed': async (look) => {
    asked.item = 'e-steps-up'
    open(echo)
    await tapThrough(
      [
        [1, 2, 3],
        [1, 3, 2],
        [8, 7, 6],
      ],
      look,
    )
  },
  'Echo, sung back right, missed and not heard': async (look) => {
    setEarAnswerMode('echo', 'mic')
    asked.item = 'e-steps-up'
    open(echo)
    await singThrough([[60, 62, 64], [60, 71, 62], []], look)
  },
  'Echo where the microphone is refused': async (look) => {
    setEarAnswerMode('echo', 'mic')
    mic.refused = true
    open(echo)
    room().again?.()
    await vi.advanceTimersByTimeAsync(0)
    look()
    tapInstead()
    await until('answer', look)
  },
  'Span, held and slipped, tapped back': async (look) => {
    open(span)
    await tapThrough(
      [
        [1, 5, 1],
        [1, 5, 1],
        [1, 5, 1, 3],
        [1, 4, 8, 3],
        [5, 5, 5],
      ],
      look,
    )
  },
  'Span where the microphone is refused': async (look) => {
    setEarAnswerMode('span', 'mic')
    mic.refused = true
    open(span)
    room().again?.()
    await vi.advanceTimersByTimeAsync(0)
    look()
    tapInstead()
    await until('answer', look)
  },
  'Span, held and slipped, sung back': async (look) => {
    setEarAnswerMode('span', 'mic')
    open(span)
    await singThrough([[60, 67, 60], [60, 65], []], look)
  },
}

/** Each scene's lines, in the three languages. */
const walk = walksThrough(SCENES, {
  english: 'en',
  pseudo: PSEUDO_LOCALE,
  spanish: 'es',
})

const SYLLABLE = /(?<![A-Za-z])(?:Do|Re|Mi|Fa|Sol|La|Ti)(?![A-Za-z])/gu
/** The chords of the cadence that plants the key, as the chain draws them. */
const NUMERAL = /^(?:I|IV|V)$/u
/** The lines in which a plain letter is left once the data is taken out, or a
 *  number in the marks code types. */
const inEnglish = (lines: Iterable<string>): string[] =>
  [...lines].filter(
    (line) =>
      holdsNumberByHand(line) ||
      (!NUMERAL.test(line) && /[a-z]/iu.test(line.replaceAll(SYLLABLE, ''))),
  )

function startOver(): void {
  setUp()
  mic.frames = []
  mic.refused = false
  phrase.next = [1, 5, 1, 3, 2, 4]
  setEarAnswerMode('echo', 'tap')
  setEarAnswerMode('span', 'tap')
}

beforeEach(startOver)
afterEach(tearDown)

describe('Echo and Span in another language', () => {
  it.each(Object.keys(SCENES))(
    'leaves no word in English of %s',
    async (name) => {
      const { english, pseudo } = await walk(name)

      // Turned back, the same screens are in English, line for line.
      expect(inEnglish(english).length).toBeGreaterThan(5)
      expect(withWords(pseudo).length).toBe(withWords(english).length)
      expect(inEnglish(pseudo)).toEqual([])
    },
  )

  it.each(Object.keys(SCENES))(
    'leaves no syllable in Spanish of %s',
    async (name) => {
      const { english, spanish } = await walk(name)
      const withSyllable = (lines: Iterable<string>): string[] =>
        [...lines].filter((line) => line.search(SYLLABLE) >= 0)

      expect(withSyllable(english).length).toBeGreaterThan(0)
      expect(withSyllable(spanish)).toEqual([])
    },
  )

  it('writes a phrase in numbers there, a wrong answer as a right one', async () => {
    const echoed = await walk('Echo, tapped back right and missed')
    const sung = await walk('Echo, sung back right, missed and not heard')
    const spanned = await walk('Span, held and slipped, tapped back')

    // The numbers of a phrase keep to one line.
    const row = (numbers: string): string => numbers.replaceAll(' ', '\u00a0')
    expect([...echoed.spanish]).toEqual(
      expect.arrayContaining([
        `Yes. ${row('1 2 3')}.`,
        `${row('1 2 3')} (answered ${row('1 3 2')})`,
        `${row('1 2 3')} (answered ${row('8 7 6')})`,
      ]),
    )
    expect([...sung.spanish]).toEqual(
      expect.arrayContaining([
        `${row('1 2 3')} (answered ${row('1 7 2')})`,
        `${row('1 2 3')} (answered nothing the mic could hear)`,
      ]),
    )
    expect([...spanned.spanish]).toEqual(
      expect.arrayContaining([
        `Held. All 3 notes, ${row('1 5 1')}.`,
        `Slipped at note 2 of 4. It was ${row('1 5 1 3')}, you tapped ${row('1 4 8 3')}.`,
      ]),
    )
  })

  it('comes to every message of the two drills', async () => {
    for (const name of Object.keys(SCENES)) {
      tearDown()
      startOver()
      await walk(name)
    }

    expect(neverAsked('i18n:ear-echo-drill')).toEqual([])
    expect(neverAsked('i18n:ear-span-drill')).toEqual([])
  }, 20_000)
})
