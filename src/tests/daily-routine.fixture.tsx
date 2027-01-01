// ============================================================
// The daily routine: its panel, and its ribbon over a drill
// ============================================================
//
// The panel of the side bar without a routine, with one in hand and with one
// behind it, and the ribbon a drill of the routine carries, from the middle
// of a session to its end. The English pins and the pseudo-language walk read
// the same screens.
//
// A routine is loaded the way a shared link loads one, and is ticked off with
// the store's own steps. The day is a Wednesday in October, and the clocks
// stand still: the ribbon counts down, and the panel waits a second after a
// link is copied.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { Accessor } from 'solid-js'
import { createSignal } from 'solid-js'
import { vi } from 'vitest'
import { resetAutoContinueDismissals } from '@/features/routines/auto-continue'
import { DailyRoutinePanel } from '@/features/routines/DailyRoutinePanel'
import { RoutineRibbon } from '@/features/routines/RoutineRibbon'
import type { RoutineSegment } from '@/features/routines/types'
import { autoAdvanceRoutineSegment, loadSharedRoutine, setRoutinePrefs, useDailyRoutine, } from '@/features/routines/use-daily-routine'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import * as ShareCodec from '@/lib/share-codec'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { setPendingDrill } from '@/stores/ui-store'

/** What stands on these screens as somebody wrote it: the name of a routine
 *  that came by a link. */
export const NAMES = {
  routine: 'Scales with Marta',
}

const STILL = [
  'Date',
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
] as const

/** The day these screens stand on, with no clock running. */
const today = (): void => {
  vi.useFakeTimers({ toFake: [...STILL], now: new Date(2026, 9, 14, 9, 5) })
}

/** Puts back what a screen left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  useDailyRoutine().reset()
  setRoutinePrefs({ length: 'standard', focus: 'auto', autoContinue: true })
  resetAutoContinueDismissals()
  resetNotifications()
  setPendingDrill(null)
  vi.useRealTimers()
  localStorage.clear()
  vi.restoreAllMocks()
}

const part = (of: Element, selector: string): HTMLElement => {
  const found = of.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing is drawn as ${selector}`)
  return found
}

const segment = (
  type: RoutineSegment['type'],
  minutes: number,
  config: RoutineSegment['config'] = {},
  reps?: number,
): RoutineSegment => ({ type, durationSec: minutes * 60, config, reps })

const drill = (
  exercise: ExerciseType,
  minutes = 3,
  reps?: number,
): RoutineSegment => segment('exercise', minutes, { exercise }, reps)

/** A segment of each kind, the drill with its exercise. */
const ONE_OF_EACH = [
  segment('warmup', 1, { pattern: 'sirens' }),
  drill('long-note'),
  segment('challenge-prep', 2),
  segment('cooldown', 2, { mode: 'humming' }),
]

/** Loads a routine with the first `done` of its segments behind it. */
const routineOf = (
  segments: RoutineSegment[],
  done = 0,
  name = NAMES.routine,
): void => {
  today()
  loadSharedRoutine({ id: 'shared', name, description: '', segments })
  const routine = useDailyRoutine()
  for (let i = 0; i < done; i++) routine.completeSegment()
}

// ── The panel ──────────────────────────────────────────────────────────

const closed = (): Element => render(() => <DailyRoutinePanel />).container

/** The panel with its body open. */
const open = (): Element => {
  const panel = closed()
  fireEvent.click(part(panel, '[role="button"]'))
  return panel
}

const openWith = (segments: RoutineSegment[], done = 0): Element => {
  routineOf(segments, done)
  return open()
}

/** The row of a drill, in hand in a session of its own. */
export const rowOf = (exercise: ExerciseType): Element =>
  openWith([drill(exercise)])

/** The row of a warm-up that runs the pattern `pattern`. */
export const patternRowOf = (pattern: string): Element =>
  openWith([segment('warmup', 1, { pattern })])

/** The panel over a routine that goes by `name`. */
export const named = (name: string): Element => {
  routineOf([drill('siren')], 0, name)
  return open()
}

/** The one button of `of` that says `words`. */
const pressed = (of: Element, words: string): void => {
  const button = [...of.querySelectorAll('button')].find(
    (each) => each.textContent?.trim() === words,
  )
  if (button === undefined) throw new Error(`no button says ${words}`)
  fireEvent.click(button)
}

/** The panel with its link pressed, and what came of it. */
const shared = async (copied: Promise<boolean>): Promise<Element> => {
  const panel = openWith([drill('siren')])
  vi.spyOn(ShareCodec, 'copyShareUrl').mockReturnValue(copied)
  pressed(panel, 'Share')
  await copied
  await Promise.resolve()
  return panel
}

/** The panel with its link pressed, and no answer yet. */
const sharing = (): Element => {
  const panel = openWith([drill('siren')])
  vi.spyOn(ShareCodec, 'copyShareUrl').mockReturnValue(
    new Promise<boolean>(() => undefined),
  )
  pressed(panel, 'Share')
  return panel
}

const question = (): Element => {
  const panel = openWith(ONE_OF_EACH, 1)
  fireEvent.click(part(panel, '[title="Mark complete without singing"]'))
  return part(document.body, '[role="alertdialog"]')
}

// ── The ribbon ─────────────────────────────────────────────────────────

interface Drill {
  root: Element
  /** The run ends with its result up, and counts toward the routine. */
  finishes: () => void
  /** The next run of the same drill starts. */
  startsAgain: () => void
}

/** A drill of the routine in hand, with its ribbon over it. */
const drillOf = (exercise: ExerciseType): Drill => {
  const [over, setOver] = createSignal(false)
  const running: Accessor<boolean> = () => !over()
  const { container } = render(() => (
    <RoutineRibbon
      type={exercise}
      isRunning={running}
      isComplete={over}
      onRunAgain={() => setOver(false)}
    />
  ))
  return {
    root: container,
    finishes: () => {
      autoAdvanceRoutineSegment(exercise)
      setOver(true)
    },
    startsAgain: () => setOver(false),
  }
}

const SCALES_LAST = [
  segment('warmup', 1, { pattern: 'sirens' }),
  drill('long-note', 3, 3),
  drill('scale-runner'),
  segment('challenge-prep', 2),
]

/** The Long Note of that session, its second segment. */
const longNote = (): Drill => {
  routineOf(SCALES_LAST, 1)
  return drillOf('long-note')
}

/** The same, with `runs` of its three behind it. */
const afterRuns = (runs: number): Drill => {
  const note = longNote()
  for (let run = 0; run < runs; run++) note.finishes()
  return note
}

/** The ribbon once its countdown was stopped twice. */
const stoppedTwice = (runs: number): Element => {
  const note = afterRuns(runs)
  fireEvent.click(part(note.root, '[data-testid="routine-stay"]'))
  // The next run starts and ends: the count begins again, and is stopped.
  note.startsAgain()
  note.finishes()
  fireEvent.click(part(note.root, '[data-testid="routine-stay"]'))
  return note.root
}

/** Every screen, by what it shows. */
export const SCREENS = {
  'the panel, closed': closed,
  'the panel, closed over a session': () => {
    routineOf(ONE_OF_EACH, 1)
    return closed()
  },
  'the panel, closed over a session that is done': () => {
    routineOf(ONE_OF_EACH, 4)
    return closed()
  },
  'the panel without a routine': open,
  'the panel with the routine it made': () => {
    today()
    const panel = open()
    pressed(panel, "Generate Today's Routine")
    return panel
  },
  'the panel with a warm-up in hand': () => openWith(ONE_OF_EACH),
  'the panel with a drill in hand': () => openWith(ONE_OF_EACH, 1),
  'the panel with a challenge in hand': () => openWith(ONE_OF_EACH, 2),
  'the panel with a cool-down in hand': () => openWith(ONE_OF_EACH, 3),
  'the panel with drills of several runs': () =>
    openWith([drill('long-note', 3, 3), drill('scale-runner', 2, 2)]),
  'the panel with its session done': () => openWith(ONE_OF_EACH, 4),
  'the panel while it makes a link': sharing,
  'the panel with its link copied': () => shared(Promise.resolve(true)),
  'the question before a tick by hand': question,

  'the ribbon in the middle of a session': () => longNote().root,
  'the ribbon over the routine the app made': () => {
    routineOf(SCALES_LAST, 1, "Today's Session")
    return drillOf('long-note').root
  },
  'the ribbon over a drill of several runs': () => {
    const note = longNote()
    note.finishes()
    note.startsAgain()
    return note.root
  },
  'the ribbon between two runs': () => afterRuns(1).root,
  'the ribbon with the next drill to go to': () => afterRuns(3).root,
  'the ribbon that offers to stop counting to a run': () => stoppedTwice(1),
  'the ribbon that offers to stop counting to a drill': () => stoppedTwice(2),
  'the ribbon at the end of a session': () => {
    routineOf([drill('siren')])
    const siren = drillOf('siren')
    siren.finishes()
    return siren.root
  },
  'the ribbon beside a segment that names no drill': () => {
    routineOf([drill('siren'), segment('exercise', 2)])
    return drillOf('siren').root
  },
} satisfies Record<string, () => Element | Promise<Element>>

export type Screen = keyof typeof SCREENS

/** Each notice the panel raises: opens the screen, and gives back what
 *  brings it up. */
export const NOTICES = {
  'the link was not copied': () => {
    let answer: (copied: boolean) => void = () => undefined
    const copied = new Promise<boolean>((resolve) => {
      answer = resolve
    })
    const panel = openWith([drill('siren')])
    vi.spyOn(ShareCodec, 'copyShareUrl').mockReturnValue(copied)
    pressed(panel, 'Share')
    return async () => {
      answer(false)
      await copied
      await Promise.resolve()
    }
  },
} satisfies Record<string, () => () => Promise<void>>

/** What the notices on the screen say. */
export const raised = (): string[] =>
  notifications().map((notice) => notice.message)
