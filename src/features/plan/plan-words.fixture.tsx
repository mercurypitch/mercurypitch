// ============================================================
// Everywhere the plan says something, for the tests of its words
// ============================================================
//
// The four questions with what Merc answers to each tap, the plan's screen
// over every answer, its section in Settings, the notices it raises, and a
// plan that was kept on a device before its words moved into messages.
// plan-english.test.tsx pins the English of each, and plan-pseudo.test.tsx
// turns the language with each of them open.
//
// An answer is picked here by its id, so a screen opens alike in every
// language. `setUp` and `clearAway` are for a file's own hooks: a fixture
// cannot register them for it.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { applyPersistedValue } from '@/lib/storage'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { setPracticeScope } from '@/stores/settings-store'
import type { VoiceprintStop } from './build-plan'
import { buildPlan, planStops } from './build-plan'
import { widenMenuFor } from './enter-stop'
import { HomePlanCard } from './HomePlanCard'
import { answeredAgo, fresh, SINGING_ONLY } from './plan-choices.fixture'
import { PLAN_RECORD_KEY } from './plan-keys'
import type { PlanLayerMode } from './plan-store'
import { hidePlanCard } from './plan-store'
import { PlanLayer } from './PlanLayer'
import { PlanScreen } from './PlanScreen'
import { PlanSettings } from './PlanSettings'
import type { PlanChoices, Q1Answer } from './questions'
import { q2Options, q3Options, q4Options } from './questions'

const nothing = (): void => undefined

/** Before each case: no plan, a whole menu, and a day in the week of KEPT. */
export function setUp(): void {
  vi.useFakeTimers({ now: new Date('2026-10-21T10:00:00.000Z') })
  // The funnel logs each event it is told about.
  vi.spyOn(console, 'info').mockImplementation(nothing)
  fresh()
  resetNotifications()
}

/** After each case, or between two screens of one. */
export function clearAway(): void {
  cleanup()
  fresh()
  resetNotifications()
}

/** What `selector` finds, which must be there. */
export function part(root: ParentNode, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing at ${selector}`)
  return found
}

// ── The four questions ─────────────────────────────────────────────────

/** Every first answer, and none. */
export const FIRST_ANSWERS: readonly (Q1Answer | null)[] = [
  'singing',
  'guitar',
  'piano',
  'ear',
  'everything',
  null,
]

/** The plan as a layer over the app. */
export function layer(mode: PlanLayerMode): HTMLElement {
  render(() => <PlanLayer mode={mode} onClose={nothing} />)
  return part(document, '[data-plan-layer]')
}

const option = (id: string): HTMLElement =>
  part(document, `[data-option="${id}"]`)

const pick = (...ids: string[]): void => {
  for (const id of ids) fireEvent.click(option(id))
}

/** On to the next screen, by the button under the answers. */
const goOn = (): void => {
  fireEvent.click(
    part(document, '[data-testid="plan-quiet"], [data-testid="plan-next"]'),
  )
}

/** A question, as whoever gave this first answer comes to it. */
function asked(first: Q1Answer | null, question: 1 | 2 | 3 | 4): HTMLElement {
  const root = layer('skipper')
  if (first !== null) pick(first)
  for (let n = 1; n < question; n++) goOn()
  return root
}

/** The same with these picked on it. */
function answering(
  first: Q1Answer | null,
  question: 1 | 2 | 3 | 4,
  ...ids: string[]
): HTMLElement {
  const root = asked(first, question)
  pick(...ids)
  return root
}

const type = (field: 'q3other' | 'q4app', value: string): void => {
  fireEvent.input(part(document, `[data-field="${field}"]`), {
    target: { value },
  })
}

/** What Merc says: the one line on the screen that is read out as it changes. */
const mercsLine = (): HTMLElement => part(document, 'p[aria-live="polite"]')

/**
 * Taps every answer of a question in turn and hands each to `see` with Merc's
 * line, which is his reply to it. The pick goes back off where a question
 * takes several, so each reply is to one answer alone.
 */
export function eachReply(
  first: Q1Answer | null,
  question: 1 | 2 | 3 | 4,
  see: (answer: HTMLElement, line: HTMLElement) => void,
): void {
  const root = asked(question === 1 ? null : first, question)
  const ids = [...root.querySelectorAll<HTMLElement>('[data-option]')].map(
    (answer) => answer.dataset.option ?? '',
  )
  for (const id of ids) {
    pick(id)
    see(option(id), mercsLine())
    if (question > 2) pick(id)
  }
}

// ── The plan, over every answer ────────────────────────────────────────

/** What First Light heard, with a reason that is First Light's to word. */
export const REASON = 'That is what I heard.'
export const HEARD: readonly VoiceprintStop[] = [
  { room: 'exercises', detail: 'Long Note', reason: REASON },
  { room: 'exercises', detail: 'Interval Trainer', reason: REASON },
  { room: 'exercises', detail: null, reason: REASON },
  { room: 'ascent', detail: 'Range week', reason: REASON },
  { room: 'karaoke', detail: null, reason: REASON },
]

/** Answers that between them make every card the plan has. */
export function everyPlan(): [PlanChoices, VoiceprintStop | null][] {
  const plans: [PlanChoices, VoiceprintStop | null][] = []
  const add = (
    given: Partial<PlanChoices>,
    heard: VoiceprintStop | null = null,
  ): void => {
    plans.push([{ q1: null, q2: null, q3: [], q4: [], ...given }, heard])
  }
  for (const q1 of FIRST_ANSWERS) {
    add({ q1 })
    for (const { id } of q3Options(q1)) add({ q1, q3: [id] })
    for (const { id } of q2Options(q1)) add({ q1, q2: id })
    for (const { id } of q4Options(q1)) add({ q1, q4: [id] })
  }
  // A card that waits behind another: the second hard part asks for it.
  add({ q1: 'singing', q3: ['time', 'what'] })
  add({ q1: 'guitar', q3: ['time', 'alone'] })
  add({ q1: 'piano', q3: ['time', 'alone'] })
  add({ q1: 'singing', q2: 'song', q3: ['shy'] })
  // A song first, and what would have been first after it.
  add({ q1: 'singing', q2: 'song', q3: ['setup'], q4: ['along'] })
  for (const heard of HEARD) {
    add({ q1: 'singing' }, heard)
    add({ q1: 'singing', q3: ['progress'] }, heard)
    add({ q1: 'singing', q2: 'song', q3: ['time'] }, heard)
  }
  add({ q1: 'singing', q2: 'song' }, HEARD[4])
  return plans
}

/** The plan's screen, as First Light and the layer draw it. */
export function planScreen(
  choices: PlanChoices,
  heard: VoiceprintStop | null = null,
): HTMLElement {
  const plan = buildPlan(choices, { voiceprint: heard })
  return render(() => (
    <PlanScreen
      plan={plan}
      credits={null}
      scopeOn={false}
      onScopeChange={nothing}
      onMercState={nothing}
      onShowMeAround={nothing}
      onOpenStop={nothing}
      onSeeEveryRoom={nothing}
      onEarQuiz={nothing}
      onNotNow={nothing}
    />
  )).container
}

/** The plan's own cards on a screen: the Ear Quiz's is none of its stops. */
export const cardsOn = (root: Element): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>('[data-kind][data-dest]'),
]

// ── A plan from before ─────────────────────────────────────────────────

/**
 * Answered plans as a browser kept them before the plan's words were
 * messages, character for character. What the microphone had heard is kept
 * with the drill's or the week's English name, and nothing else in words.
 */
export const KEPT = {
  'a drill to hold a note': `{"v":1,"status":"answered","choices":{"q1":"singing","q2":"audition","q3":["progress","tune"],"q4":["teacher"]},"at":"2026-10-20T10:00:00.000Z","via":"first-light","voiceprint":{"room":"exercises","detail":"Long Note"}}`,
  'a drill for the ear': `{"v":1,"status":"answered","choices":{"q1":"everything","q2":"song","q3":["tune"],"q4":["along","app"]},"at":"2026-10-20T10:00:00.000Z","via":"first-light","voiceprint":{"room":"exercises","detail":"Interval Trainer"},"syncedAt":"2026-10-20T10:00:01.000Z"}`,
  'a week of the Ascent': `{"v":1,"status":"answered","choices":{"q1":null,"q2":"fun","q3":["what","other"],"q4":["starting"]},"at":"2026-10-20T10:00:00.000Z","via":"first-light","voiceprint":{"room":"ascent","detail":"Range week"}}`,
  'no voice heard': `{"v":1,"status":"answered","choices":{"q1":"guitar","q2":"together","q3":["tempo","alone"],"q4":["video","along"]},"at":"2026-10-20T10:00:00.000Z","via":"layer"}`,
} as const

/** That plan on this device, as a page that opens finds it. */
export const keep = (kept: keyof typeof KEPT): void => {
  applyPersistedValue(PLAN_RECORD_KEY, KEPT[kept])
}

/** Home's card, over the plan this device has. */
export const homeCard = (): HTMLElement =>
  render(() => <HomePlanCard onHomeSession={nothing} />).container

// ── The screens, whole ─────────────────────────────────────────────────

const settings = (): HTMLElement => render(() => <PlanSettings />).container

/** Every screen, by what it shows. */
export const SCREENS = {
  'the first question': () => asked(null, 1),
  'the first question, to somebody who knew the app': () => layer('existing'),
  'the first question, with an answer': () => answering(null, 1, 'piano'),
  'the second question, to a singer': () => asked('singing', 2),
  'the second question, to a guitarist': () => asked('guitar', 2),
  'the second question, for the ear': () => asked('ear', 2),
  'the second question, with an answer': () =>
    answering('piano', 2, 'together'),
  'the third question, to a singer': () => asked('singing', 3),
  'the third question, to a guitarist': () => asked('guitar', 3),
  'the third question, for the ear': () => asked('ear', 3),
  'the third question, with two answers': () =>
    answering('guitar', 3, 'time', 'what'),
  'the third question, with a line to type': () =>
    answering('singing', 3, 'other'),
  'the third question, with a line typed': () => {
    const root = answering('singing', 3, 'other')
    type('q3other', 'My hands get tired')
    return root
  },
  'the third question, with a line as long as it may be': () => {
    const root = answering('singing', 3, 'other')
    type('q3other', 'a'.repeat(140))
    return root
  },
  'the fourth question, to a singer': () => asked('singing', 4),
  'the fourth question, to a guitarist': () => asked('guitar', 4),
  'the fourth question, for the ear': () => asked('ear', 4),
  'the fourth question, to somebody who wants everything': () =>
    asked('everything', 4),
  'the fourth question, with an app to name': () =>
    answering('piano', 4, 'app'),

  'the plan, just made': () => {
    const root = answering('guitar', 4, 'along')
    goOn()
    return root
  },
  'the plan, looked at again': () => {
    answeredAgo(1)
    return layer('review')
  },
  'the plan of somebody who skipped every question': () => {
    const root = asked(null, 4)
    goOn()
    return root
  },

  'Settings, with a plan': () => {
    answeredAgo(1)
    return settings()
  },
  'Settings, with a plan that is off Home': () => {
    answeredAgo(1)
    hidePlanCard()
    return settings()
  },
  'Settings, with no plan yet': settings,
} satisfies Record<string, () => HTMLElement>

export type Screen = keyof typeof SCREENS

// ── The notices ────────────────────────────────────────────────────────

/** Each notice the plan raises. */
export const NOTICES = {
  'the card was taken off Home': () => {
    answeredAgo(1)
    const card = homeCard()
    fireEvent.click(part(card, 'button[title]'))
  },
  'a stop needed the whole menu': () => {
    setPracticeScope('guitar')
    widenMenuFor(planStops(buildPlan(SINGING_ONLY))[0]!)
  },
} satisfies Record<string, () => void>

/** What the notices on the screen say, each with its button. */
export const raised = (): string[][] =>
  notifications().map((notice) =>
    notice.action === undefined
      ? [notice.message]
      : [notice.message, notice.action.label],
  )
