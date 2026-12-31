// ============================================================
// What the page says when it is opened from a link or a checkout
// ============================================================
//
// Each case raises its notice the way the page does, from the address the
// router read, and hands back what stands on the screen after it. The English
// pins and the pseudo-language walk raise the same ones.
//
// One notice has no case: `exerciseInvalid`. The decoder refuses an exercise
// without an id before the handler can (share-codec.ts).
//
// A test that uses this mocks the two billing modules: `credits` is what they
// answer.

import { vi } from 'vitest'
import { encodeExerciseForShare, encodeMelodyForShare, encodeRoutineForShare, } from '@/lib/share-codec'
import { melodyStore } from '@/stores/melody-store'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import type { MelodyItem } from '@/types'
import { handleBillingReturn } from './billing-return'
import type { SharedLinkDoors } from './shared-links'
import { copyMelodyLink, createSharedLinks } from './shared-links'

/** How many credits the checkout said to wait for, and whether they came. */
export const credits: { expected: number | null; arrive: boolean } = {
  expected: 100,
  arrive: true,
}

/** A name somebody gave what they shared. */
export const NAME = 'Late set'

const NOTE = {
  id: 1,
  note: { midi: 60, name: 'C', octave: 4, freq: 261.6 },
  startBeat: 0,
  duration: 1,
} as unknown as MelodyItem

const melody = (name?: string, items = [NOTE]): string =>
  encodeMelodyForShare(items, 100, 'C', 'major', 1, name)
const exercise = (name?: string): string =>
  encodeExerciseForShare('long-note', undefined, undefined, undefined, name)
const routine = (name: string, segments = 1): string =>
  encodeRoutineForShare({
    id: 'r1',
    name,
    description: '',
    segments: Array.from({ length: segments }, () => ({
      type: 'exercise',
      durationSec: 60,
      config: {},
    })),
  })

const doors = (replaced = false): SharedLinkDoors => ({
  openCompose: (then) => then(),
  openExercises: (then) => then(),
  startExercise: () => undefined,
  startRoutine: () => replaced,
})

/** What the server holds under a short link, or nothing any more. */
const holds = (payload: string | null): void => {
  vi.stubGlobal('fetch', async () =>
    Promise.resolve(
      payload === null
        ? new Response('', { status: 404 })
        : new Response(JSON.stringify({ payload })),
    ),
  )
}

const said = (): string[] => notifications().map((notice) => notice.message)

/** Raises something and says what the page shows once it is still. */
const after = async (happen: () => void): Promise<string[]> => {
  resetNotifications()
  happen()
  await vi.waitFor(() => {
    if (said().length === 0) throw new Error('nothing was said')
  })
  // A notice that takes the place of the first comes a turn later.
  await new Promise((resolve) => setTimeout(resolve, 0))
  return said()
}

export const HAPPENED = {
  'a donation that went through': () =>
    after(() => handleBillingReturn('success', 'donation')),
  'a donation called off': () =>
    after(() => handleBillingReturn('cancel', 'donation')),
  'a payment whose credits nobody counted': () => {
    credits.expected = null
    return after(() => handleBillingReturn('success'))
  },
  'a payment whose credits came': () => {
    Object.assign(credits, { expected: 100, arrive: true })
    return after(() => handleBillingReturn('success'))
  },
  'a payment whose credits are late': () => {
    Object.assign(credits, { expected: 100, arrive: false })
    return after(() => handleBillingReturn('success'))
  },
  'a checkout called off': () => after(() => handleBillingReturn('cancel')),
  'a melody from a link': () =>
    after(() => createSharedLinks(doors()).handleShareMelody(melody(NAME))),
  'a melody of no notes': () =>
    after(() => createSharedLinks(doors()).handleShareMelody(melody(NAME, []))),
  'an exercise from a link': () =>
    after(() => createSharedLinks(doors()).handleShareExercise(exercise(NAME))),
  'a routine from a link': () =>
    after(() => createSharedLinks(doors()).handleShareRoutine(routine(NAME))),
  'a routine over one under way': () =>
    after(() =>
      createSharedLinks(doors(true)).handleShareRoutine(routine(NAME)),
    ),
  'a routine of no steps': () =>
    after(() =>
      createSharedLinks(doors()).handleShareRoutine(routine(NAME, 0)),
    ),
  'a link of an old version': () =>
    after(() => createSharedLinks(doors()).handleShareFallback('melody', 'x')),
  'a short link that ran out': () => {
    holds(null)
    return after(() => createSharedLinks(doors()).handleShareShort('x'))
  },
  'a short link to something broken': () => {
    holds('%%%')
    return after(() => createSharedLinks(doors()).handleShareShort('x'))
  },
  'a short link to a melody': () => {
    holds(melody(NAME))
    return after(() => createSharedLinks(doors()).handleShareShort('x'))
  },
  'a link asked for with no melody open': () => {
    vi.spyOn(melodyStore, 'items').mockReturnValue([])
    return after(copyMelodyLink)
  },
  'a link copied': () => {
    holds(null)
    vi.spyOn(melodyStore, 'items').mockReturnValue([NOTE])
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: async () => Promise.resolve() },
    })
    return after(copyMelodyLink)
  },
  'a link that would not copy': () => {
    holds(null)
    vi.spyOn(melodyStore, 'items').mockReturnValue([NOTE])
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: async () => Promise.reject(new Error('no')) },
    })
    Object.assign(document, {
      execCommand: () => {
        throw new Error('no')
      },
    })
    return after(copyMelodyLink)
  },
} satisfies Record<string, () => Promise<string[]>>

export type Happened = keyof typeof HAPPENED
