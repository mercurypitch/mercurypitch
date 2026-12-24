// ============================================================
// The last beat's doors: what each says, and which builds have it
// ============================================================
//
// The view on its own, in a native build with Cloud and the premium rooms,
// as the store build is, and with each taken away. The flow that comes to it
// and the landings behind its doors are the offer suite's and the layer's.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { warmUpMinutes } from '@/features/warm-up/estimate'
import { warmUpDay } from '@/features/warm-up/warm-up-store'
import { exerciseLevel } from '@/stores/exercise-level'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { NextView } from './NextView'
import { ONBOARDING_COPY } from './onboarding-copy'

const build = vi.hoisted(() => ({ cloud: true, rooms: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
  get PREMIUM_EXERCISES() {
    return build.rooms
  },
}))

let view: RenderedShell | null = null
const went = vi.fn()

function show(): RenderedShell {
  view = renderShell(() => (
    <NextView line={ONBOARDING_COPY.nextSays} onGo={went} merc={<i />} />
  ))
  return view
}

beforeEach(() => {
  build.cloud = true
  build.rooms = true
  went.mockClear()
  localStorage.clear()
})

afterEach(() => {
  view?.unmount()
  view = null
})

/** Each door as it reads: its name, then its line. */
const doors = (): string[][] =>
  [...(view?.container.querySelectorAll('[data-door]') ?? [])].map((door) => [
    door.querySelector('strong')?.textContent ?? '',
    door.querySelector('strong')?.nextElementSibling?.textContent ?? '',
  ])

describe('the last beat', () => {
  it('has three doors: warm up with its minutes, ears, and a song of their own', () => {
    show()

    const minutes = warmUpMinutes(warmUpDay().plan, exerciseLevel())
    expect(minutes).toBeGreaterThan(0)
    expect(doors()).toEqual([
      [
        'Warm up',
        `Breath, tone and a steady note, in about ${minutes}\u00a0min.`,
      ],
      ['Train your ear', 'Hear pitch and timing better, and sing them better.'],
      [
        'Sing karaoke',
        'Songs you own, the voice taken out, with the words and your pitch on screen.',
      ],
    ])
  })

  it("says what the room does with the app's songs in a build without Cloud", () => {
    build.cloud = false
    show()

    expect(doors().at(-1)).toEqual([
      'Sing karaoke',
      'Follow the words, and see your pitch as you sing.',
    ])
  })

  it('has no Warm-up door in a build without its rooms', () => {
    build.rooms = false
    show()

    expect(doors().map(([name]) => name)).toEqual([
      'Train your ear',
      'Sing karaoke',
    ])
  })

  it('goes through the door tapped, and to the alley from See all the rooms', () => {
    const { container } = show()
    for (const id of [
      'onboarding-door-warm-up',
      'onboarding-door-ear-lab',
      'onboarding-door-karaoke',
      'onboarding-all-rooms',
    ]) {
      container.querySelector<HTMLElement>(`[data-testid="${id}"]`)?.click()
    }

    expect(went.mock.calls).toEqual([
      ['warm-up'],
      ['ear-lab'],
      ['karaoke'],
      ['alley'],
    ])
  })

  it('reads as a heading and a list of three, his bubble left to the live region', () => {
    const { container } = show()

    expect(container.querySelector('h2')?.textContent).toBe(
      ONBOARDING_COPY.nextTitle,
    )
    expect(container.querySelectorAll('ul > li > button')).toHaveLength(3)
    expect(
      container
        .querySelector('[data-testid="onboarding-line"]')
        ?.getAttribute('aria-hidden'),
    ).toBe('true')
  })
})
