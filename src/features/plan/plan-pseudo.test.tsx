// ============================================================
// The plan, in the pseudo-language
// ============================================================
//
// Every screen of plan-words.fixture.tsx, opened in English and turned with it
// up: each line of it comes through the language layer, but the names. So does
// what Merc answers to each tap, every card the answers can make, and a plan
// kept from before. What the language does not touch stays: the answers and
// the cards on the screen, a typed line, and what the plan keeps and counts,
// which is ids. The walk is held to every message of the plan's modules.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GUIDE_FUNNEL_STORAGE_KEY } from '@/lib/guide-funnel'
import { registerCatalog, select } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { PLAN_SKIP_ASK } from './BeatPlan'
import type * as FlyChipsModule from './fly-chips'
import { PLAN_ANSWERS } from './plan-answers.messages'
import { planHandoff } from './plan-handoff'
import { PLAN_RECORD_KEY } from './plan-keys'
import type { Screen } from './plan-words.fixture'
import { clearAway, eachReply, everyPlan, FIRST_ANSWERS, homeCard, keep, KEPT, layer, NOTICES, part, planScreen, raised, REASON, SCREENS, setUp, } from './plan-words.fixture'

const mocks = vi.hoisted(() => ({
  flyChips: vi.fn<typeof FlyChipsModule.flyChips>(async () => {}),
}))

vi.mock('@/stores/promo-store', () => ({
  offeredPromo: () => null,
  loadFeaturedPromo: async () => {},
}))
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))
vi.mock('./fly-chips', async (importOriginal) => ({
  ...(await importOriginal<typeof FlyChipsModule>()),
  flyChips: mocks.flyChips,
}))
vi.mock('./plan-answers.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:plan-answers',
    'PLAN_ANSWERS',
    original,
  ),
)
vi.mock('./plan-cards.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:plan-cards',
    'PLAN_CARDS',
    original,
  ),
)
vi.mock('./plan-elsewhere.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:plan-elsewhere',
    'PLAN_ELSEWHERE',
    original,
  ),
)
vi.mock('./plan-screens.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:plan-screens',
    'PLAN_SCREENS',
    original,
  ),
)

/** What is the same in every language: three stages and two lessons by their
 *  names. What the microphone heard is First Light's to word. */
const NAMED = [
  'Karaoke Night',
  'Guitar Night',
  'Piano Night',
  'What is a note?',
  'Twelve notes',
  REASON,
]

const EVERY = Object.keys(SCREENS) as Screen[]
const EVERY_NOTICE = Object.keys(NOTICES) as (keyof typeof NOTICES)[]
const EVERY_KEPT = Object.keys(KEPT) as (keyof typeof KEPT)[]
const QUESTIONS = [1, 2, 3, 4] as const

/** What does not follow as the language turns under `root`. */
function leftIn(root: Element): string[] {
  const [before, after, plain] = turned(root, NAMED)
  return before === after ? plain : [`${before} lines became ${after}`]
}

const isLeft = (said: string | undefined): boolean =>
  said === undefined || holdsPlain(said, NAMED)

/** What the end of a tour offers: the plan's next stop. */
const afterATour = (): ReturnType<typeof planHandoff> =>
  planHandoff('sing', { scope: 'all', mode: 'advanced' })

/** What this device keeps of a plan, and what it tells the funnel. */
const keptAndTold = (): (string | null)[] =>
  [PLAN_RECORD_KEY, GUIDE_FUNNEL_STORAGE_KEY].map((key) =>
    localStorage.getItem(key),
  )

beforeEach(() => {
  setAppLocale('en')
  setUp()
})
afterEach(() => {
  clearAway()
  mocks.flyChips.mockClear()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('the plan, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', (name) => {
    expect(leftIn(SCREENS[name]())).toEqual([])
  })

  it.each(QUESTIONS)('turns each answer of question %i and its reply', (n) => {
    const left: string[] = []
    let taps = 0
    for (const first of FIRST_ANSWERS) {
      eachReply(first, n, (answer, line) => {
        const english = line.textContent
        left.push(...leftIn(answer), ...leftIn(line))
        setAppLocale('en')
        if (line.textContent !== english) left.push(`${english}, and back`)
        taps += 1
      })
      clearAway()
    }
    expect(left).toEqual([])
    expect(taps).toBeGreaterThanOrEqual(5 * FIRST_ANSWERS.length)
  })

  it('turns every card the answers make, and its headline', () => {
    const left = everyPlan().flatMap(([choices, heard]) => {
      setAppLocale('en')
      const found = leftIn(planScreen(choices, heard))
      clearAway()
      return found
    })
    expect(left).toEqual([])
  })

  it.each(EVERY_KEPT)('turns a plan kept from before, with %s', (kept) => {
    keep(kept)
    const next = afterATour()
    expect([homeCard(), layer('review')].flatMap(leftIn)).toEqual([])
    expect([next?.title, next?.body].filter(isLeft)).toEqual([])
    expect(localStorage.getItem(PLAN_RECORD_KEY)).toBe(KEPT[kept])
  })

  // First Light words this reason. Here it is a line of the plan's own, read
  // from its message as First Light's will be.
  it.each([
    ['its own card', 'start', []],
    ["the card after a habit's", 'play', ['time']],
  ] as const)('reads what was heard as it draws %s', (_, kind, q3) => {
    const heard = {
      room: 'exercises',
      detail: 'Long Note',
      get reason() {
        return PLAN_ANSWERS.shyReply
      },
    } as const
    const root = planScreen(
      { q1: 'singing', q2: 'audition', q3: [...q3], q4: [] },
      heard,
    )
    expect(part(root, `[data-kind="${kind}"]`).textContent).toContain(
      heard.reason,
    )
    expect(leftIn(root)).toEqual([])
  })

  it.each(EVERY_NOTICE)('turns the notice that %s', (name) => {
    setAppLocale('en-XA')
    NOTICES[name]()
    expect(raised()).toHaveLength(1)
    expect(raised().flat().filter(isLeft)).toEqual([])
  })

  it('turns what is asked before it is skipped', () => {
    setAppLocale('en-XA')
    expect([PLAN_SKIP_ASK.title, PLAN_SKIP_ASK.body].filter(isLeft)).toEqual([])
  })

  it('has no message that none of these shows', () => {
    forgetAsked()
    const see = (show: () => unknown): void => {
      show()
      clearAway()
    }
    EVERY.forEach((name) => see(SCREENS[name]))
    for (const first of FIRST_ANSWERS) {
      for (const n of QUESTIONS) see(() => eachReply(first, n, () => {}))
    }
    for (const [choices, heard] of everyPlan()) {
      see(() => planScreen(choices, heard))
    }
    EVERY_NOTICE.forEach((name) => see(NOTICES[name]))
    see(() => {
      keep('no voice heard')
      const next = afterATour()
      return [next?.title, next?.body, PLAN_SKIP_ASK.title, PLAN_SKIP_ASK.body]
    })
    const left = [
      'i18n:plan-answers',
      'i18n:plan-cards',
      'i18n:plan-elsewhere',
      'i18n:plan-screens',
    ].flatMap((id) => neverAsked(id).map((key) => `${id} ${key}`))
    expect(left).toEqual([])
  })
})

describe('what the language leaves as it is', () => {
  it.each([
    ['the second question, with an answer', '[data-option]', 5],
    ['the third question, with a line typed', '[data-option], input', 8],
    ['the plan, looked at again', '[data-kind], [data-chip]', 6],
  ] as const)('keeps what stands on %s', (name, what, count) => {
    const root = SCREENS[name]()
    const before = [...root.querySelectorAll(what)]
    const focused = document.activeElement
    setAppLocale('en-XA')
    const after = [...root.querySelectorAll(what)]
    expect(after).toHaveLength(count)
    expect(after.filter((element) => !before.includes(element))).toEqual([])
    expect(document.activeElement).toBe(focused)
  })

  it('keeps a typed line, and counts the letters left in it', () => {
    const root = SCREENS['the third question, with a line typed']()
    const field = part(root, 'input') as HTMLInputElement
    const count = (): string =>
      (part(root, 'small').textContent ?? '').replace(/\D/gu, '')
    const left = count()
    setAppLocale('en-XA')
    expect([field.value, count()]).toEqual(['My hands get tired', left])
  })

  it('keeps and counts the same answers in every language', () => {
    const answered = (): (string | null)[] => {
      SCREENS['the plan, just made']()
      const both = keptAndTold()
      clearAway()
      return both
    }
    const english = answered()
    setAppLocale('en-XA')
    expect(answered()).toEqual(english)
    expect(english[0]).toContain(
      '"q1":"guitar","q2":null,"q3":[],"q4":["along"]',
    )
    expect(english[1]).toContain('plan_')
  })

  it('flies an answer into its card by its words in that language', () => {
    setAppLocale('en-XA')
    SCREENS['the plan, just made']()
    const [chips, pills] = mocks.flyChips.mock.lastCall ?? [[], new Map()]
    const tapped = [...pills.keys()]
    expect(tapped).toHaveLength(1)
    expect(tapped.filter(isLeft)).toEqual([])
    expect(
      chips
        .map((chip) => chip.dataset.chip ?? '')
        .filter((label) => pills.has(label)),
    ).toEqual(tapped)
  })
})

describe('a language that says it in another order', () => {
  it('has the goal where its headline puts it', () => {
    registerCatalog('i18n:plan-cards.de', {
      headline: select({ singing: 'Jetzt {goal} singen' }),
    })
    setAppLocale('de')
    const heading = part(
      planScreen({ q1: 'singing', q2: 'audition', q3: [], q4: [] }),
      'h1',
    )
    expect([...heading.childNodes].map((node) => node.textContent)).toEqual([
      'Jetzt ',
      'for the audition',
      ' singen',
    ])
  })
})
