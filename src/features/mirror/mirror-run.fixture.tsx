// ============================================================
// Voice Mirror as it runs, screen by screen
// ============================================================
//
// What a singer meets between Start and the results: everything that can go
// wrong with the microphone, the three tasks with their count-ins and takes,
// the twin in the middle of them, Free Sing's take, Sing the Universe, and
// what is said once a card or a link was handed on. The English pins and the
// walk in the pseudo-language read the same screens, each reached as a
// singer reaches it, on a fake clock.
//
// A test that uses this mocks the Mirror's edges (mirror-edges.fixture.ts)
// and opens each screen on a page of its own (mirror-page.fixture.ts). The
// parts that are drawn without a take are in mirror-screens.fixture.tsx.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { classifyError, heldElsewhere } from '@/lib/mic-errors'
import { saveAttempt } from '@/lib/mirror/attempts'
import { glide, hold, matchTake, seeded } from '@/lib/mirror/demo-frames'
import type { F0Frame } from '@/lib/mirror/metrics'
import { markHowItWorksSeen } from '@/lib/mirror/onboarding'
import { CosmicMode } from './CosmicMode'
import type { MirrorEntryIntent } from './entry-intent'
import { cards, mic } from './mirror-edges.fixture'
import { clipboard, found, painted, pass, press } from './mirror-page.fixture'
import { MirrorApp } from './MirrorApp'

/** The microphone's level is listened to for nine tenths of a second. */
const LEVEL_CHECK = 1000
/** Two frames for the first number to be painted, and four seconds. */
const COUNT_IN = 4100

const panel = (): HTMLElement => found('.mirror-panel')

async function open(
  address = '/mirror',
  entryIntent: MirrorEntryIntent = 'voice-mirror',
): Promise<void> {
  // The overview opens before the first run alone.
  markHowItWorksSeen(localStorage)
  history.replaceState(null, '', address)
  render(() => <MirrorApp entryIntent={entryIntent} />)
  await pass(0)
}

/** Pressed Start, and the microphone has answered and been listened to. */
async function started(): Promise<void> {
  await open()
  await press('Find my voice twin')
  await pass(LEVEL_CHECK)
}

/** A take, from "I'm ready" to its end. */
async function take(hears: readonly F0Frame[], seconds: number): Promise<void> {
  await press("I'm ready")
  mic.hears = hears
  await pass(COUNT_IN + seconds * 1000 + 200)
}

const random = seeded(7)
/** A take that lands on its note. */
const onNote = (midi: number): readonly F0Frame[] =>
  matchTake(midi, 8, 0.2, random)
const UP = glide(48, 74, 6, random)
const DOWN = glide(74, 48, 6, random)
const HELD = hold(60, 6, random)

/** Sung as far as the twin. */
async function toTheTwin(): Promise<void> {
  await started()
  await take(UP, 6)
  await take(DOWN, 6)
  await take(HELD, 6)
}

/** Past the twin, before the first of the five notes. */
async function toTheNotes(): Promise<void> {
  await toTheTwin()
  await press('Add my accuracy score')
}

/** The first note has been played, and its count-in is on. */
async function toTheFirstNote(): Promise<void> {
  await toTheNotes()
  mic.hears = []
  await press("I'm ready")
  // Two seconds to get ready, and the note with its release.
  await pass(2000 + 1950)
}

/** The microphone's panel, `ms` after Start. */
async function askedFor(ms: number): Promise<HTMLElement> {
  await open()
  await press('Find my voice twin')
  await pass(ms)
  return panel()
}

async function hearsLittle(): Promise<HTMLElement> {
  mic.level = 0.001
  return askedFor(2 * LEVEL_CHECK)
}

const USB = { deviceId: 'in-use', label: 'USB Mic' }
const NAMELESS = { deviceId: 'other', label: '' }

const refuses = (error: unknown) => () => Promise.reject(error)
const DENIED = classifyError({ name: 'NotAllowedError' })

/** Free Sing, `ms` after its microphone was heard. */
async function freeTake(ms: number): Promise<HTMLElement> {
  await open('/free-sing', 'free-sing')
  await press('Just sing · 40 s')
  await pass(LEVEL_CHECK + ms)
  return panel()
}

/** The page after a reload at the twin, on the way to the notes. */
async function backAtTheTwin(): Promise<void> {
  await toTheTwin()
  cleanup()
  await open('/mirror#twin')
}

/** The results of a run kept from before, opened by its address. */
async function toTheResults(): Promise<void> {
  saveAttempt(localStorage, {
    result: {
      range: {
        lowMidi: 48,
        highMidi: 74,
        lowNote: 'C3',
        highNote: 'D5',
        semitones: 26,
        qualifyingMidis: [48, 60, 74],
        voiceHint: 'Tenor',
      },
      accuracy: null,
      steadiness: null,
    },
    glides: [UP, DOWN],
    deltaLine: '',
  })
  await open('/mirror#take-1')
}

/** Presses one button under the results and gives the line it leaves. */
async function underTheResults(button: string): Promise<HTMLElement> {
  await toTheResults()
  await press(button)
  return found('.mirror-sharestatus')
}

/** Sing the Universe, `ms` after one of its melodies was picked. */
async function melody(name: string, ms: number): Promise<HTMLElement> {
  render(() => <CosmicMode range={null} onBack={() => undefined} />)
  fireEvent.click(screen.getByText(name))
  await pass(ms)
  return panel()
}

/** The one note of the shortest melody, heard and scored. */
function scored(): Promise<HTMLElement> {
  mic.hears = onNote(58)
  return melody('The Perseus Note', 9200)
}

/** What is said under its score once a button there was pressed. */
async function underTheScore(button: string): Promise<HTMLElement> {
  const score = await scored()
  await press(button)
  const line = score.lastElementChild
  if (!(line instanceof HTMLElement)) throw new Error('nothing was said')
  return line
}

export const RUN = {
  'the microphone, not answered yet': () => {
    mic.open = () => new Promise(() => undefined)
    return askedFor(100)
  },
  'the microphone, refused': () => {
    mic.open = refuses(DENIED)
    return askedFor(100)
  },
  'the microphone, held by another tab': () => {
    mic.open = refuses(heldElsewhere())
    return askedFor(100)
  },
  'the microphone, failed without a word': () => {
    mic.open = refuses(null)
    return askedFor(100)
  },
  'the microphone, listened to': () => askedFor(100),
  'the microphone, listened to by its name': () => {
    mic.label = 'USB Mic'
    return askedFor(100)
  },
  'hears little, and no other microphone': () => {
    mic.inputs = [USB]
    return hearsLittle()
  },
  'hears little, with another microphone': () => {
    mic.label = 'USB Mic'
    mic.inputs = [USB, NAMELESS]
    return hearsLittle()
  },
  'hears little, and nobody knows which': () => {
    mic.inputs = [USB, NAMELESS]
    return hearsLittle()
  },
  'another microphone, which does not open': async () => {
    mic.inputs = [USB, NAMELESS]
    await hearsLittle()
    mic.prefer = refuses(null)
    fireEvent.change(found('#mirror-mic-select'), {
      target: { value: 'other' },
    })
    await pass(0)
    return panel()
  },

  'the glide up, shown': async () => {
    await started()
    return panel()
  },
  'the glide up, counted in': async () => {
    await started()
    await press("I'm ready")
    await pass(1200)
    return panel()
  },
  'the glide up, sung': async () => {
    await started()
    await press("I'm ready")
    await pass(COUNT_IN + 500)
    return panel()
  },
  'the glide up, sung long enough': async () => {
    await started()
    await press("I'm ready")
    await pass(COUNT_IN + 3000)
    return panel()
  },
  'the glide down, shown': async () => {
    await started()
    await take(UP, 6)
    return panel()
  },
  'the glide down, sung': async () => {
    await started()
    await take(UP, 6)
    await press("I'm ready")
    await pass(COUNT_IN + 500)
    return panel()
  },
  'the held note, shown': async () => {
    await started()
    await take(UP, 6)
    await take(DOWN, 6)
    return panel()
  },
  'the held note, sung': async () => {
    await started()
    await take(UP, 6)
    await take(DOWN, 6)
    await press("I'm ready")
    await pass(COUNT_IN + 500)
    return panel()
  },

  'the twin': async () => {
    await toTheTwin()
    return panel()
  },
  'the twin, its link copied': async () => {
    await toTheTwin()
    await press('Copy a link to this')
    return found('.mirror-sharestatus')
  },
  'the twin, its link refused': async () => {
    clipboard(false)
    await toTheTwin()
    await press('Copy a link to this')
    return found('.mirror-sharestatus')
  },
  'back at the twin, the microphone refused': async () => {
    await backAtTheTwin()
    mic.open = refuses(DENIED)
    await press('Add my accuracy score')
    await pass(100)
    return found('.mirror-error')
  },
  'back at the twin, hearing little': async () => {
    await backAtTheTwin()
    mic.level = 0.001
    await press('Add my accuracy score')
    await pass(2 * LEVEL_CHECK)
    return found('.mirror-error')
  },

  'the five notes, shown': async () => {
    await toTheNotes()
    return panel()
  },
  // The demo of it says its own words in turn: a tone, a count, a voice.
  'the five notes, their demo counting in': async () => {
    await toTheNotes()
    await pass(2000)
    return found('.mirror-demo')
  },
  'the five notes, their demo singing': async () => {
    await toTheNotes()
    await pass(3000)
    return found('.mirror-demo')
  },
  'the five notes, about to start': async () => {
    await toTheNotes()
    await press("I'm ready")
    await pass(500)
    return panel()
  },
  'a note, played': async () => {
    await toTheNotes()
    await press("I'm ready")
    await pass(2100)
    return panel()
  },
  'a note, counted in': async () => {
    await toTheFirstNote()
    await pass(1200)
    return panel()
  },
  'a note, sung': async () => {
    await toTheFirstNote()
    await pass(COUNT_IN + 500)
    return panel()
  },
  'a note, not heard': async () => {
    await toTheFirstNote()
    await pass(COUNT_IN + 3000 + 500)
    return panel()
  },

  'Free Sing, counted in': () => freeTake(1200),
  'Free Sing, sung': () => freeTake(COUNT_IN + 500),
  'Free Sing, sung long enough': () => freeTake(COUNT_IN + 3000),

  'the results, their link copied': () => underTheResults('Copy link'),
  'the results, their link refused': () => {
    clipboard(false)
    return underTheResults('Copy link')
  },
  'the results, the card shared': () => underTheResults('Share voiceprint'),

  'the universe, by its address': async () => {
    await open('/mirror#sing-the-universe')
    return panel()
  },
  'the universe, from the results': async () => {
    await toTheResults()
    await press('Options')
    await press('Sing the Universe')
    return panel()
  },
  'a melody, the microphone refused': () => {
    mic.open = refuses(DENIED)
    return melody('Orion Rising', 100)
  },
  'a melody, played': () => melody('Orion Rising', 1000),
  'a melody, its first note played': () => melody('Orion Rising', 6800),
  'a melody, its first note sung': () => melody('Orion Rising', 8500),
  'a melody, scored': scored,
  'a melody, its card shared': () => underTheScore('Share it'),
  'a melody, its card saved': () => {
    cards.outcome = 'downloaded'
    return underTheScore('Share it')
  },
  'a melody, its card copied': () => underTheScore('Copy'),
} as const satisfies Record<string, () => Promise<HTMLElement>>

export type RunScreen = keyof typeof RUN

/** Presses the button that hands a card on, and gives the first line painted
 *  on the card, its title and the words beside it. */
async function sent(button: string): Promise<string[]> {
  painted.length = 0
  await press(button)
  return [painted[0], ...cards.words.splice(0)]
}

/** Every card there is, on its way: Free Sing's, a melody's, a run's, and the
 *  one with the twin on it. */
export async function everyCardSent(): Promise<string[][]> {
  const all: string[][] = []
  mic.hears = hold(60, 40, random)
  await freeTake(COUNT_IN + 41_000)
  all.push(await sent('Share my voiceprint'))
  cleanup()
  await scored()
  all.push(await sent('Share it'))
  cleanup()
  await toTheResults()
  all.push(await sent('Share voiceprint'))
  // Turned over, so that the twin has been met.
  fireEvent.click(found('.mirror-reveal-card'))
  all.push(await sent('Share with twin'))
  return all
}
