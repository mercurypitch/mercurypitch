// ============================================================
// The Ear Quiz played whole, by a listener who has only its sound to go by
// ============================================================
//
// The player here keeps the score's time and makes no sound. What it was
// asked to play is all the listener gets, so a pad that answered for another
// sound, or a verdict that called one wrong, fails here.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { GRID_IOI_S } from '@/lib/ear/grid-pattern'
import { QUIZ_OFFER_KEY } from '@/lib/ear/quiz-offer'
import { QUIZ_OFFER } from '@/lib/ear/quiz-offer.messages'
import type { SoundScore } from '@/lib/ear/quiz-questions'
import { setAppLocale } from '@/lib/i18n/locale'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { EarQuizApp } from './EarQuizApp'
import { DRILL_ADDRESS } from './lab-door'

// What is counted goes out only from a build that has an API: give it one.
vi.mock('@/lib/defaults', async (original) => ({
  ...(await original<typeof Defaults>()),
  API_BASE_URL: 'https://api.example.test',
}))
const wire = vi.fn<typeof fetch>(async () => new Response(null))

/** Every event sent so far: its name, and its numbers when it has any. */
const counted = (): { event: string; metrics?: unknown }[] =>
  wire.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))
const names = (): string[] => counted().map(({ event }) => event)

const sound = vi.hoisted(() => ({
  last: null as SoundScore | null,
  hold: (_held: boolean): void => undefined,
  /** Null in a browser that has no Web Audio. */
  wake: vi.fn(),
}))

vi.mock('./quiz-audio', () => ({
  createQuizPlayer: () => ({
    wake: sound.wake,
    context: () => null,
    close: () => undefined,
    play: (
      score: SoundScore,
      onCue: (cue: SoundScore['cues'][number]) => void,
      onOver: () => void,
      onHeld: (held: boolean) => void,
    ) => {
      sound.last = score
      sound.hold = onHeld
      const timers = score.cues.map((cue) =>
        setTimeout(() => onCue(cue), cue.at),
      )
      timers.push(setTimeout(onOver, score.over))
      return () => timers.forEach((timer) => clearTimeout(timer))
    },
  }),
}))

// jsdom draws no canvas, so the result has no card to show: a share the page
// must do without, as on a phone that gives it none. A test that needs one
// says so.
const cards = vi.hoisted(() => ({
  drawn: false,
  /** Whose ear, and against whose. */
  of: [] as unknown[],
  share: vi.fn<() => Promise<unknown>>(),
}))

vi.mock('./share-card', () => ({
  drawEarCard: (...ears: unknown[]) => {
    cards.of = ears
    return cards.drawn
      ? Promise.resolve(new Blob(['a card']))
      : Promise.reject(new Error('no canvas'))
  },
  shareEar: cards.share,
}))

/** The pad that answers for what was just played, by ear alone. */
function padHeard(): number {
  const { clicks, cues } = sound.last ?? { clicks: [], cues: [] }
  if (clicks.length > 0) {
    const off = clicks.map((at, i) => Math.abs(at - clicks[0] - i * GRID_IOI_S))
    return off.indexOf(Math.max(...off)) + 1
  }
  const midis = cues.flatMap(({ note }) => (note ? [note.midi] : []))
  if (midis.length === 2) return midis[0] > midis[1] ? 1 : 2
  const again = midis.slice(midis.length / 2)
  return again.findIndex((midi, i) => midi !== midis[i]) + 1
}

const pads = (): HTMLElement[] => screen.getAllByTestId(/^ear-quiz-pad-/u)
const pad = (value: number): HTMLElement =>
  screen.getByTestId(`ear-quiz-pad-${value}`)
const heading = (): string | null =>
  screen.getByRole('heading', { level: 1 }).textContent
const beat = (): string | undefined =>
  document.querySelector<HTMLElement>('main')?.dataset.beat

const wait = (ms: number): Promise<unknown> => vi.advanceTimersByTimeAsync(ms)

/** Hears the question out. */
async function listen(): Promise<void> {
  while (beat() === 'reveal') await wait(100)
  while (beat() === 'listen') await wait(100)
}

/** Answers what is asked, right or wrong. */
async function answer(right = true): Promise<number> {
  await listen()
  const heard = padHeard()
  const wrong = pads().find((el) => el !== pad(heard))
  fireEvent.click(right || wrong === undefined ? pad(heard) : wrong)
  return heard
}

/** Plays a round of `questions`, right in all but the ones named. */
async function playRound(
  questions: number,
  missed: readonly number[] = [],
): Promise<void> {
  for (let n = 1; n <= questions; n++) await answer(!missed.includes(n))
  while (beat() === 'reveal') await wait(100)
}

const open = (search = ''): HTMLElement => {
  window.history.replaceState(null, '', `/ear-quiz${search}`)
  return render(() => <EarQuizApp />).container
}

/** What stands over the way into the Ear Lab. */
const wayOn = (): string | null =>
  within(screen.getByTestId('ear-quiz-way-on')).getByRole('heading').textContent

const start = (): boolean =>
  fireEvent.click(screen.getByTestId('ear-quiz-start'))
const next = (): boolean => fireEvent.click(screen.getByTestId('ear-quiz-next'))

/** From Start to the result, with some of each round missed. */
async function playAll(
  missed: Partial<Record<'tones' | 'clicks' | 'tune', readonly number[]>> = {},
): Promise<void> {
  start()
  await playRound(12, missed.tones)
  next()
  await playRound(8, missed.clicks)
  next()
  await playRound(6, missed.tune)
}

/** The same sounds on every run (mulberry32): which note moves, and which
 *  click is off, is drawn at random. */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockImplementation(seeded(26))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  // Merc asks a canvas whether he can be live, and jsdom has none.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  cards.drawn = false
  cards.share.mockReset()
  sound.wake.mockReset()
  wire.mockClear()
  vi.stubGlobal('fetch', wire)
})

afterEach(() => {
  cleanup()
  setAppLocale('en')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  window.history.replaceState(null, '', '/')
  localStorage.clear()
  sessionStorage.clear()
})

describe('the Ear Quiz', () => {
  it('asks 26 questions, calls every one by its sound, and ends in a result', async () => {
    open()
    expect(heading()).toBe('How sharp is your ear?')
    start()
    let right = 0
    for (const [questions, choices] of [
      [12, 2],
      [8, 4],
      [6, 4],
    ]) {
      await listen()
      expect(pads()).toHaveLength(choices)
      for (let n = 0; n < questions; n++) {
        const heard = await answer()
        expect(pad(heard).dataset.look).toBe('picked-right')
        right++
      }
      while (beat() === 'reveal') await wait(100)
      if (screen.queryByTestId('ear-quiz-next') !== null) next()
    }
    expect(right).toBe(26)
    // Every tune was caught, the longest of nine notes.
    // In two lines, the first of them short (ear-quiz.messages.ts).
    expect(heading()).toBe("You have a\nbandleader's ear")
    expect(screen.getByTestId('ear-reading-tune').textContent).toContain(
      '9 notes',
    )
    // The three came out level, so none of them was the hardest.
    expect(wayOn()).toBe('Start with pitch')
  })

  it('opens under the question the app offers it with, and ends the offer', async () => {
    open()
    expect(heading()).toBe(QUIZ_OFFER.ask)

    await playAll()

    expect(localStorage.getItem(QUIZ_OFFER_KEY)).toBe('played')
  })

  it('shows a miss for what it was, and offers it once more', async () => {
    open()
    start()
    const heard = await answer(false)
    expect(pad(heard).dataset.look).toBe('truth')
    expect(pad(heard).getAttribute('aria-label')).toMatch(/, The answer$/u)
    const picked = pads().find((el) => el !== pad(heard))
    expect(picked?.getAttribute('aria-label')).toMatch(/, Your pick$/u)
    expect(screen.getByRole('status').textContent).toBe(
      `It was the ${heard === 1 ? 'first' : 'second'}. By about one piano step. First miss. Everybody gets one.`,
    )
    const again = screen.getByTestId('ear-quiz-hear-again')
    expect(again.getAttribute('aria-disabled')).toBe('false')
  })

  it('says a right answer aloud in as little time as there is, and what a piano step is to the eye', async () => {
    open()
    start()
    const heard = await answer()
    const yes = `Yes, the ${heard === 1 ? 'first' : 'second'}.`
    expect(screen.getByRole('status').textContent).toBe(yes)
    expect(document.querySelector('main')?.textContent).toContain(
      `${yes}By one piano step: one key to the next.`,
    )
    // The pad not picked keeps its wave, or its word would stand over a gap.
    expect(pads().map((el) => el.querySelectorAll('svg').length)).toEqual([
      1, 1,
    ])
  })

  it('says so when the sound is taken away, and how to have it back', async () => {
    open()
    start()
    await wait(1_800)
    const again = screen.getByTestId('ear-quiz-hear-again')
    expect(again.getAttribute('aria-disabled')).toBe('true')
    sound.hold(true)
    expect(screen.getByRole('status').textContent).toBe(
      'No sound is coming out. Tap “Hear it again”.',
    )
    expect(again.getAttribute('aria-disabled')).toBe('false')
    sound.hold(false)
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('says nothing of the answer while the sound is on', async () => {
    open()
    start()
    await wait(1_800)
    expect(beat()).toBe('listen')
    expect(screen.getByRole('status').textContent).toBe('')
    expect(pads().map((el) => el.getAttribute('aria-disabled'))).toEqual([
      'true',
      'true',
    ])
    fireEvent.click(pad(1))
    expect(beat()).toBe('listen')
  })

  it('takes the number keys for the pads', async () => {
    open()
    start()
    await listen()
    fireEvent.keyDown(window, { key: '3' })
    expect(beat()).toBe('answer')
    const heard = padHeard()
    fireEvent.keyDown(window, { key: `${heard}` })
    expect(pad(heard).dataset.look).toBe('picked-right')
  })

  it("puts the focus on each new screen's title", async () => {
    open()
    start()
    const titled = (): string | null | undefined =>
      document.activeElement?.hasAttribute('data-screen-title') === true
        ? document.activeElement.textContent
        : undefined
    expect(titled()).toBe('Round 1 of 3')
    await playRound(12)
    expect(titled()).toBe('Pitch')
    // Once, or a screen reader says the title it leaves as well.
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    next()
    expect(titled()).toBe('Round 2 of 3')
    expect(focus).toHaveBeenCalledOnce()
  })

  it('keeps the keyboard on the pads when a missed tune takes the last one away', async () => {
    open()
    start()
    await playRound(12)
    next()
    await playRound(8)
    next()
    // The last pad has to be a wrong answer: a tune whose last note is the one
    // that moved is caught, and the next is a note longer.
    await listen()
    while (padHeard() === pads().length) {
      await answer()
      await listen()
    }
    const count = pads().length
    pad(count).focus()
    fireEvent.click(pad(count))
    await listen()
    expect(pads()).toHaveLength(count - 1)
    expect(document.activeElement).toBe(pad(count - 1))
  })

  it('sends the round with the most room to its own drill', async () => {
    open()
    // Every click missed: timing is what is left to work on.
    await playAll({ clicks: [1, 2, 3, 4, 5, 6, 7, 8] })
    expect(wayOn()).toBe('Timing was your hardest round')
    const readings = screen.getAllByTestId(/^ear-reading-/u)
    expect(readings.map((el) => el.dataset.round)).toEqual([
      'tones',
      'clicks',
      'tune',
    ])
    // Not one click was caught, so there is no telling how far off is far.
    expect(readings[1].textContent).toContain('200 ms or more')
    expect(
      readings.map((el) => el.querySelector('[data-band]') !== null),
    ).toEqual([true, false, false])
    expect(readings[1].textContent).not.toContain('Most likely')
    expect(screen.getByTestId('ear-quiz-drill').getAttribute('href')).toBe(
      DRILL_ADDRESS.clicks,
    )
    expect(screen.getByTestId('ear-quiz-lab').getAttribute('href')).toBe(
      '/ear-lab',
    )
  })

  const clipboard = (writeText: (text: string) => Promise<void>): void => {
    vi.stubGlobal('navigator', {
      ...window.navigator,
      userAgent: 'test',
      clipboard: { writeText },
    })
  }

  it('copies a link with the ear in it, and offers no card where none can be drawn', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    clipboard(writeText)
    open()
    await playAll({ tune: [1, 2, 3, 4, 5, 6] })
    await wait(50)
    expect(screen.queryByTestId('ear-quiz-share')).toBeNull()
    fireEvent.click(screen.getByTestId('ear-quiz-copy'))
    // In the tap itself: Safari refuses a copy that comes later.
    expect(writeText).toHaveBeenCalledWith(
      expect.stringMatching(
        /\/ear-quiz\?ear=\d+c-\d+ms-2n&utm_source=ear-quiz/u,
      ),
    )
    await wait(50)
    expect(screen.getByRole('status').textContent).toMatch(/^Link copied\./u)
    expect(screen.queryByTestId('ear-quiz-link')).toBeNull()
  })

  it('shows the link itself where the browser will not copy it', async () => {
    clipboard(() => Promise.reject(new DOMException('no', 'NotAllowedError')))
    open()
    await playAll({ tune: [1, 2, 3, 4, 5, 6] })
    fireEvent.click(screen.getByTestId('ear-quiz-copy'))
    await wait(50)
    expect(screen.getByRole('status').textContent).toContain('Here it is:')
    expect(screen.getByTestId('ear-quiz-link').textContent).toMatch(
      /\/ear-quiz\?ear=\d+c-\d+ms-2n/u,
    )
  })

  it('opens one share sheet at a time, and says nothing of one that was closed', async () => {
    cards.drawn = true
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: () => 'blob:card',
        revokeObjectURL: () => undefined,
      }),
    )
    let close = (_sent: unknown): void => undefined
    cards.share.mockImplementation(() => new Promise((done) => (close = done)))
    open()
    await playAll()
    await wait(50)
    const share = screen.getByTestId('ear-quiz-share')
    const before = screen.getByRole('status').textContent
    fireEvent.click(share)
    await wait(0)
    fireEvent.click(share)
    await wait(0)
    expect(cards.share).toHaveBeenCalledOnce()

    close(null)
    await wait(0)
    expect(screen.getByRole('status').textContent).toBe(before)
    fireEvent.click(share)
    await wait(0)
    expect(cards.share).toHaveBeenCalledTimes(2)
    close({ text: 'Sent', tone: 'ok' })
    await wait(0)
    expect(screen.getByRole('status').textContent).toBe('Sent')
  })

  it('starts over with nothing heard', async () => {
    open()
    await playAll()
    fireEvent.click(screen.getByTestId('ear-quiz-again'))
    expect(heading()).toBe('Round 1 of 3')
    const lamps = document.querySelectorAll('[data-mark]')
    expect([...lamps].map((el) => el.getAttribute('data-mark'))).toEqual([
      'now',
      ...Array.from({ length: 11 }, () => 'ahead'),
    ])
  })
})

describe('a browser that cannot make a sound', () => {
  it('is told so where it tapped, and is not counted as a start', () => {
    sound.wake.mockImplementation(() => {
      throw new TypeError('AudioContext is not a constructor')
    })
    open()
    const line = screen.getByRole('status')
    expect(line.textContent).toContain('About 3\u00a0minutes')
    start()
    expect(heading()).toBe('How sharp is your ear?')
    expect(line.textContent).toBe(
      "This browser cannot make the quiz's sounds. Try another one.",
    )
    expect(names()).toEqual(['ear_quiz_view'])
  })
})

describe('coming back to a finished quiz', () => {
  const loadedBy = (type: string): void => {
    vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
      { type } as unknown as PerformanceEntry,
    ])
  }

  it('shows its result again after a reload, without counting it twice', async () => {
    open()
    await playAll({ clicks: [1, 2, 3, 4, 5, 6, 7, 8] })
    await wait(50)
    const before = document.querySelector('main')?.textContent
    cleanup()
    loadedBy('reload')
    open()
    await wait(50)
    expect(before).toContain('Timing was your hardest round')
    expect(document.querySelector('main')?.textContent).toBe(before)
    expect(names().filter((name) => name === 'ear_quiz_result')).toHaveLength(1)
  })

  it('has nothing to show once a new one was started', async () => {
    open()
    await playAll()
    fireEvent.click(screen.getByTestId('ear-quiz-again'))
    cleanup()
    loadedBy('reload')
    open()
    expect(heading()).toBe('How sharp is your ear?')
  })
})

describe('what the quiz counts', () => {
  it('sends each step once, and with the result its three numbers alone', async () => {
    open('?ear=9c-60ms-3n')
    await playAll({ tones: [3, 5], tune: [1, 2, 3, 4, 5, 6] })
    expect(names()).toEqual([
      'ear_quiz_view',
      'ear_quiz_challenge_view',
      'ear_quiz_start',
      'ear_quiz_tones_done',
      'ear_quiz_clicks_done',
      'ear_quiz_result',
    ])
    const numbers = counted().filter(({ metrics }) => metrics !== undefined)
    expect(numbers.map(({ event }) => event)).toEqual(['ear_quiz_result'])
    // The three the page shows and its link carries.
    const ear = /ear=(\d+)c-(\d+)ms-(\d)n/u.exec(await copied())
    const [cents, ms, notes] = (ear ?? []).slice(1).map(Number)
    expect(numbers[0].metrics).toEqual({ cents, ms, notes })
    expect([cents > 1, ms > 1, notes]).toEqual([true, true, 2])
  })

  /** The link the page puts on the clipboard. */
  async function copied(): Promise<string> {
    const writeText = vi.fn((_: string) => Promise.resolve())
    vi.stubGlobal('navigator', {
      ...window.navigator,
      userAgent: 'test',
      clipboard: { writeText },
    })
    fireEvent.click(screen.getByTestId('ear-quiz-copy'))
    await wait(0)
    return writeText.mock.calls[0][0]
  }

  it('counts a link that was copied and a card that went out, and no sheet that was closed', async () => {
    cards.drawn = true
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: () => 'blob:card',
        revokeObjectURL: () => undefined,
      }),
    )
    open()
    await playAll()
    await wait(50)
    wire.mockClear()
    cards.share.mockResolvedValueOnce(null)
    fireEvent.click(screen.getByTestId('ear-quiz-share'))
    await wait(0)
    expect(names()).toEqual([])
    cards.share.mockResolvedValueOnce({ text: 'Sent', tone: 'ok' })
    fireEvent.click(screen.getByTestId('ear-quiz-share'))
    await wait(0)
    expect(names()).toEqual(['ear_quiz_card_shared'])
    await copied()
    expect(names()).toEqual(['ear_quiz_card_shared', 'ear_quiz_link_copied'])
  })

  it('tells the two doors apart, and a second run from a first', async () => {
    open()
    await playAll()
    wire.mockClear()
    // The page stays where it is: only the count is looked at.
    const stay = (event: Event): void => event.preventDefault()
    window.addEventListener('click', stay)
    fireEvent.click(screen.getByTestId('ear-quiz-drill'))
    fireEvent.click(screen.getByTestId('ear-quiz-lab'))
    window.removeEventListener('click', stay)
    fireEvent.click(screen.getByTestId('ear-quiz-again'))
    expect(names()).toEqual([
      'ear_quiz_drill_click',
      'ear_quiz_lab_click',
      'ear_quiz_again',
      'ear_quiz_start',
    ])
  })
})

describe("the Ear Quiz from a friend's link", () => {
  it('shows their ear first, and ends in a match against it', async () => {
    open('?ear=9c-60ms-3n')
    expect(heading()).toBe('Can you beat this ear?')
    const theirs = screen.getByTestId('ear-quiz-challenge').textContent
    expect(theirs).toContain('Hears gaps down to 1/11 of a piano step')
    expect(theirs).toContain('About 60 ms')
    expect(theirs).toContain('3 notes')

    // Better at the clicks and the tune, and wrong about every gap.
    await playAll({ tones: Array.from({ length: 12 }, (_, i) => i + 1) })
    const match = screen.getByTestId('ear-quiz-match')
    expect(match.textContent).toBe('You win, 2 to 1.')
    // After the title in the page, which has the focus, so it is read next.
    const title = screen.getByRole('heading', { level: 1 })
    expect(title.compareDocumentPosition(match)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    // The round went to them, and the reading under it is still the player's.
    expect(screen.getByTestId('ear-reading-tones').textContent).toContain(
      'Their roundYou hear gaps wider than a piano step',
    )
    expect(screen.getByTestId('ear-reading-tones').textContent).toContain(
      'You 200 cents or more',
    )
    expect(screen.getByTestId('ear-reading-tune').textContent).toContain(
      'Your roundYou remember a tune as long as',
    )
    // The card is of the ear that was counted, and knows of theirs.
    const result = counted().find(({ event }) => event === 'ear_quiz_result')
    expect(cards.of).toEqual([result?.metrics, { cents: 9, ms: 60, notes: 3 }])
  })

  it('is an ordinary quiz when the link holds no ear', () => {
    open('?ear=9c-60ms')
    expect(heading()).toBe('How sharp is your ear?')
    expect(screen.queryByTestId('ear-quiz-challenge')).toBeNull()
  })
})

describe('the Ear Quiz in the pseudo-language', () => {
  /** The legal row's words, which every room shares (LegalLinks.tsx). */
  const LEGAL = ['Legal', 'Imprint', 'Privacy', 'Terms']
  /** What is left in English, the Grid's rods apart: their words are the Ear
   *  Lab's, and move to the language layer with that drill. */
  const left = (root: HTMLElement): string[] => {
    const copy = root.cloneNode(true) as HTMLElement
    copy
      .querySelectorAll('[data-instrument="grid-rods"]')
      .forEach((el) => el.remove())
    return plainEnglish(copy, { names: LEGAL })
  }

  it('leaves no words in English on any screen', async () => {
    setAppLocale('en-XA')
    const root = open('?ear=9c-60ms-3n')
    await wait(50)
    expect(left(root)).toEqual([])
    start()
    for (const right of [true, false, true]) {
      await listen()
      expect(left(root)).toEqual([])
      await answer(right)
      expect(left(root)).toEqual([])
    }
    await playRound(9)
    expect(left(root)).toEqual([])
    next()
    await playRound(8)
    next()
    await playRound(6, [1, 2, 3, 4, 5, 6])
    await wait(50)
    expect(screen.getByTestId('ear-quiz-match')).toBeTruthy()
    expect(left(root)).toEqual([])
  })

  it('draws the two instruments that are its own without a word of English', async () => {
    setAppLocale('en-XA')
    const root = open()
    const names: string[] = []
    const look = (): void => {
      const drawing = root.querySelector(
        '[data-instrument="pair-lens"], [data-instrument="tune-rows"]',
      )
      if (drawing === null) return
      names.push(drawing.getAttribute('data-instrument') ?? '')
      expect(plainEnglish(drawing)).toEqual([])
    }
    start()
    // They come after the page (quiz-stage.ts), and this clock would not wait.
    await vi.dynamicImportSettled()
    for (const questions of [12, 8, 6]) {
      for (let n = 0; n < questions; n++) {
        await wait(1_700)
        look()
        await listen()
        look()
        await answer(n % 2 === 0)
        look()
      }
      while (beat() === 'reveal') await wait(100)
      if (screen.queryByTestId('ear-quiz-next') !== null) next()
    }
    // Three looks at each question, and none at the clicks: the Grid's rods
    // are the Ear Lab's.
    expect(names.filter((name) => name === 'pair-lens')).toHaveLength(36)
    expect(names.filter((name) => name === 'tune-rows')).toHaveLength(18)
  })
})
