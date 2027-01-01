// ============================================================
// Sing It in Time, from its brief to the card of a run
// ============================================================
//
// The real drill in the real frame, its controller, its judge and its player,
// with the singer of in-time-singer.fixture.ts at the microphone. The tunes
// are the same every time. The English pins and the pseudo-language walk read
// the same screens.
//
// A test that uses this mocks Merc's gate and the analytics, the base exercise
// for the one in-time-singer.fixture.ts has in its place, the filing of a
// result, and the level it moves for `levelAfter`.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { clearExerciseLaunchOverride } from '@/lib/domain/exercise-launch'
import { setVocalRangePreset } from '@/stores/settings-store'
import type { Singer } from './in-time-singer.fixture'
import { sings } from './in-time-singer.fixture'
import SingInTimeExercise from './SingInTimeExercise'
import { seeded } from './take-frames.fixture'

const nothing = (): void => undefined

/** What the app hands the drill: no sound, so the page's clock keeps time. */
const given = {
  audioEngine: {
    init: async () => await Promise.resolve(),
    resume: async () => await Promise.resolve(),
    getAudioContext: () => null,
    getVolume: () => 1,
    getMetronomeVolume: () => 1,
  } as never,
  practiceEngine: {} as never,
  onBack: nothing,
}

let moved: number | null = null

/** The level a run takes the singer to, or null when it stays as it was. */
export const levelAfter = (): number | null => moved

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
  sings(() => null)
  moved = null
  clearExerciseLaunchOverride()
  localStorage.clear()
  setVocalRangePreset('tenor')
}

const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

/** The drill as it opens, on a clock the test moves. */
export function open(): HTMLElement {
  vi.useFakeTimers()
  // Twenty-five frames a second are enough to read a cursor by.
  vi.stubGlobal('requestAnimationFrame', (draw: () => void) =>
    setTimeout(draw, 40),
  )
  vi.stubGlobal('cancelAnimationFrame', clearTimeout)
  vi.spyOn(Math, 'random').mockImplementation(seeded(12))
  return find(
    render(() => <SingInTimeExercise {...given} />).container,
    '.exercise-runner',
  )
}

/** The setup's controls, in their order: Hear do, the names, the click. */
type Control = 0 | 1 | 2
const press = (shell: HTMLElement, control: Control): HTMLElement => {
  const all = shell.querySelectorAll('.exercise-idle-setup button')
  const button = all[control]
  if (button === undefined) throw new Error(`no control ${control}`)
  fireEvent.click(button)
  return shell
}

/** Starts a run and goes on for so many milliseconds. At this tempo a beat is
 *  a second: do for two, the count for four, and then the two bars. */
const begun = async (
  ms: number,
  shell: HTMLElement = open(),
): Promise<HTMLElement> => {
  fireEvent.click(find(shell, '.exercise-idle-start'))
  await vi.advanceTimersByTimeAsync(ms)
  return shell
}

/** Goes on until there is one of these. */
const until = async (shell: HTMLElement, selector: string): Promise<void> => {
  for (let ms = 0; shell.querySelector(selector) === null; ms += 200) {
    if (ms > 90_000) throw new Error(`never came to ${selector}`)
    await vi.advanceTimersByTimeAsync(200)
  }
}

/** Merc's line on the first tune, once it was heard. */
const reviewed = async (singer: Singer): Promise<HTMLElement> => {
  sings(singer)
  const shell = await begun(0)
  await until(shell, '[data-phase="review"]')
  return shell
}

/** What Merc says, and nothing of the sheet under him. */
const said = (shell: HTMLElement): HTMLElement =>
  find(shell, '[data-testid="exercise-stage-coach"]')

/** A run sung to its end. */
const over = async (singer: Singer): Promise<HTMLElement> => {
  sings(singer)
  const shell = await begun(0)
  await until(shell, '.exercise-result-summary')
  return shell
}

const inTune: Singer = () => 0

export const SCREENS = {
  'before a run': open,
  'before a run, with the names off and the click on': () =>
    find(press(press(open(), 1), 2), '.exercise-idle-setup'),
  'do, before a run': async () => {
    const shell = press(open(), 0)
    await vi.advanceTimersByTimeAsync(100)
    return said(shell)
  },
  'the example': async () => {
    const shell = open()
    fireEvent.click(find(shell, '.exercise-demo-btn'))
    await vi.advanceTimersByTimeAsync(100)
    return said(shell)
  },
  'a run, as do sounds': async () => await begun(100),
  'a run, in the count-in': async () =>
    find(await begun(4300), '.exercise-runner > :last-child'),
  'a run, at the last count': async () => said(await begun(5300)),
  'a run, on its first note': async () =>
    find(await begun(6300), '.exercise-runner > :last-child'),
  'a run, on a note, named': async () => said(await begun(8300)),
  'a run, on a note, with the names off and the click on': async () => {
    const shell = press(press(open(), 1), 2)
    return await begun(8300, shell)
  },
  'a tune nobody sang': async () => said(await reviewed(() => null)),
  'a tune sung in tune': async () =>
    find(await reviewed(inTune), '.exercise-runner > :last-child'),
  'what Merc says of it': async () => said(await reviewed(inTune)),
  'a tune with a note sung flat': async () =>
    said(await reviewed((note) => (note === 2 ? -80 : 0))),
  'a tune with a note not sung': async () =>
    said(await reviewed((note) => (note === 2 ? null : 0))),
  'a run sung in tune': async () => {
    moved = 6
    return await over(inTune)
  },
  'a run with a note sung sharp': async () =>
    said(await over((note, tune) => (note === 3 && tune === 1 ? 90 : 0))),
  'a run nobody sang in': async () => said(await over(() => null)),
  'a run that was stopped': async () => {
    sings(inTune)
    const shell = await begun(9300)
    fireEvent.click(find(shell, '.exercise-btn-stop'))
    return shell
  },
  'a tune of a run, again': async () => {
    const shell = await over(inTune)
    fireEvent.click(find(shell, '[data-testid="note-by-note"] button'))
    await vi.advanceTimersByTimeAsync(100)
    return said(shell)
  },
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
