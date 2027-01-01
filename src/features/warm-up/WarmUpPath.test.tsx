// ============================================================
// WarmUpPath: each state's words and buttons, the timing, the live region
// ============================================================
//
// DESIGN-warm-up.md §12, 13c's component tests, against the real store
// (warm-up-store.ts) on a cleared storage and a fixed day: the first
// visit, the way into a stop, the way back with its card and countdown
// (pw-next), Skip and Again, the end and the same day again, the free run
// used, leaving, the routine's unlocks, and a new day on the way back.
// Merc's canvas is stood in for: the renderer is his own suite's business.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HOP_MS } from '@/components/room-kit/merc-moves'
import { AUTO_CONTINUE_SECONDS } from '@/lib/auto-continue'
import { EXERCISE_FIRST_NOTE_STAGE, EXERCISE_LIP_ROLL_BAY, EXERCISE_NG_SLIDES_BRIDGE, } from '@/lib/domain/exercise-contracts'
import { haptics } from '@/lib/haptics'
import { registerShellApi } from '@/stores/native-shell-store'
import type { UnlockItem } from '@/stores/notifications-store'
import { onUnlockShown, resetNotifications, setNotificationPresenter, showNotification, } from '@/stores/notifications-store'
import { HOP_DRIFT_MS, hopDriftKeyframes } from './hop-drift'
import { askPathLanding, resetPathLandingForTests } from './path-landing'
import type { PathMode } from './path-layout'
import { columnX, columnY, mercFeet, pathFrame, segmentD, stopPlaces, } from './path-layout'
import { ACTIONS_MS, BETWEEN_HOP_ACROSS_EASE, DRAW_IN_MS, END_HOP_ACROSS_EASE, END_SONG_MS, END_STEP_MS, HOP_AT_MS, HOP_EASE, LIGHT_MS, PACK_AFTER_HOP_MS, PACK_MS, } from './path-motion'
import { pinnedSource } from './path-source'
import { freshDay } from './routine'
import type { WarmUpRoomId } from './warm-up-plan'
import { isRoomStop, OWNER_ROUTINE } from './warm-up-plan'
import { enterStop, leavePath, openStop, resetWarmUpForTests, routineStopFor, routineUnlocks, skipNextStop, warmUpDay, warmUpLastMove, } from './warm-up-store'
import { PULSE_MS, WarmUpPath } from './WarmUpPath'

vi.mock('@/lib/haptics', () => ({
  haptics: { tapLight: vi.fn(), tapMedium: vi.fn(), success: vi.fn() },
}))

vi.mock('@/components/room-kit/MercView', () => ({
  MERC_FEET: 0.81,
  // His view with the canvas his stage draws in (hop-drift.ts slides it).
  MercView: () => {
    const merc = document.createElement('div')
    merc.dataset.testid = 'warm-up-merc'
    merc.append(document.createElement('canvas'))
    return merc
  },
}))

/** The owner's routine's rooms, in its order: Lip roll up to First note. */
const ROOMS: readonly WarmUpRoomId[] = OWNER_ROUTINE.stops
  .filter(isRoomStop)
  .map((stop) => stop.id)
const LINES = [
  '86% lit',
  '92% lit',
  '12.6 s',
  '8 of 9 on pitch',
  '2 of 2 on the note',
]
/** Its rooms, and every stop with the song on top. */
const COUNT = ROOMS.length
const STOPS = COUNT + 1
/** Each stop's index on the path, bottom first. */
const EVERY_STOP = Array.from({ length: STOPS }, (_, i) => i)
/** Each room's index on the path, bottom first. */
const EVERY_ROOM = Array.from({ length: COUNT }, (_, i) => i)

/** A stop sung in its room: opened, then finished with its line. */
function sing(index: number): void {
  const id = ROOMS[index]!
  expect(enterStop(index)).toBe(true)
  routineStopFor(id)!.finish({ id, line: LINES[index]!, settledNote: null })
}

interface Mounted {
  onOpenRoom: ReturnType<typeof vi.fn>
  onPreload: ReturnType<typeof vi.fn>
  onDone: ReturnType<typeof vi.fn>
  onSong: ReturnType<typeof vi.fn>
  onPremium: ReturnType<typeof vi.fn>
  /** Take the path off screen, as the shell does for Back or a room. */
  leave: () => void
}

function mount(source?: Parameters<typeof WarmUpPath>[0]['source']): Mounted {
  const [shown, setShown] = createSignal(true)
  const handlers = {
    onOpenRoom: vi.fn(),
    onPreload: vi.fn(),
    onDone: vi.fn(),
    onSong: vi.fn(),
    onPremium: vi.fn(),
  }
  render(() => (
    <Show when={shown()}>
      <WarmUpPath source={source} {...handlers} />
    </Show>
  ))
  return { ...handlers, leave: () => setShown(false) }
}

const text = (id: string): string | null =>
  screen.queryByTestId(id)?.textContent ?? null
/** Which of the path's two zones, the top or the buttons', holds a test id. */
const zoneOf = (id: string): string | undefined =>
  screen
    .getByTestId(id)
    .closest<HTMLElement>(
      '[data-testid="warm-up-top"], [data-testid="warm-up-bottom"]',
    )?.dataset.testid
const said = (): string | null =>
  document.querySelector('[role="status"][aria-live="polite"]')?.textContent ??
  null
/**
 * A stop's two sprite layers in order, the one in front marked "*": a
 * change of orb brings the other layer, with the new sprite, to the front,
 * and the CSS crossfades the two.
 */
const sprites = (index: number): string[] =>
  [
    ...screen
      .getByTestId(`warm-up-stop-${index}`)
      .querySelectorAll<HTMLImageElement>('img[data-sprite]'),
  ].map(
    (img) => `${img.dataset.sprite}${img.dataset.front === 'true' ? '*' : ''}`,
  )

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 9, 19, 9, 0))
  localStorage.clear()
  resetWarmUpForTests()
  resetPathLandingForTests()
  resetNotifications()
  setNotificationPresenter('pill')
})

afterEach(() => {
  cleanup()
  resetWarmUpForTests()
  resetNotifications()
  vi.useRealTimers()
})

describe('the first visit', () => {
  it('says the minutes and offers Start, the level pill beside the title', () => {
    mount()
    expect(screen.getByTestId('warm-up-path').dataset.state).toBe('start')
    expect(text('warm-up-chip')).toBe('4 min')
    expect(text('warm-up-start')).toBe('Start warm-up')
    expect(screen.queryByTestId('warm-up-level')).not.toBeNull()
  })

  it('reads the path as an ordered list, bottom stop first', () => {
    mount()
    const list = screen.getByRole('list', { name: 'Warm-up stops' })
    expect(list.tagName).toBe('OL')
    expect(
      [...list.querySelectorAll('li')].map((li) =>
        li.getAttribute('aria-label'),
      ),
    ).toEqual([
      'Lip roll, next',
      'Ng slides, waiting',
      'Long note, waiting',
      'Echo, waiting',
      'First note, waiting',
      'Your song, waiting',
    ])
  })

  it("draws First note's short name on the path and in Next, and says the whole one", () => {
    const unregister = registerShellApi({
      pushSettings: () => undefined,
      exerciseName: () => 'Première note',
    })
    try {
      for (const index of EVERY_ROOM.slice(0, -1)) sing(index)
      // Back from Echo: its card, and Skip and Next under it.
      const back = mount()
      vi.advanceTimersByTime(PACK_MS * 10)
      const stop = screen.getByTestId(`warm-up-stop-${COUNT - 1}`)
      expect(stop.textContent).toBe('First note')
      expect(stop.getAttribute('aria-label')).toBe('Première note, next')
      expect(text('warm-up-next')).toBe('Next: First note')
      expect(
        screen.getByTestId('warm-up-skip').getAttribute('aria-label'),
      ).toBe('Skip Première note')

      // Later the same day: Next alone.
      back.leave()
      leavePath()
      mount()
      expect(screen.queryByTestId('warm-up-skip')).toBeNull()
      expect(text('warm-up-next')).toBe('Next: First note')
    } finally {
      unregister()
    }
  })

  it('Start loads Lip roll at the tap and opens it after the ring pulses', () => {
    const path = mount()
    fireEvent.click(screen.getByTestId('warm-up-start'))
    expect(path.onPreload).toHaveBeenCalledWith(EXERCISE_LIP_ROLL_BAY)
    expect(path.onOpenRoom).not.toHaveBeenCalled()
    expect(openStop()).toBeNull()
    vi.advanceTimersByTime(PULSE_MS)
    expect(path.onOpenRoom).toHaveBeenCalledWith(EXERCISE_LIP_ROLL_BAY)
    expect(openStop()).toBe(0)
  })

  it('a second tap during the pulse opens nothing more', () => {
    const path = mount()
    fireEvent.click(screen.getByTestId('warm-up-start'))
    fireEvent.click(screen.getByTestId('warm-up-start'))
    vi.advanceTimersByTime(PULSE_MS)
    expect(path.onOpenRoom).toHaveBeenCalledTimes(1)
  })
})

describe("the day's first open (§5.2, §10)", () => {
  /** The column while it draws in, or null once it is the settled path. */
  const drawing = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('[data-draw="in"]')
  /** When each stop starts to fade in, ms, bottom stop first. */
  const startsAt = (): number[] =>
    EVERY_STOP.map((i) =>
      Number.parseFloat(
        screen
          .getByTestId(`warm-up-stop-${i}`)
          .style.getPropertyValue('--draw-at'),
      ),
    )

  it('draws the path in from the bottom stop up, then settles', () => {
    mount()
    expect(drawing()).not.toBeNull()
    const at = startsAt()
    expect(at[0]).toBe(0)
    for (let i = 1; i < at.length; i += 1) {
      expect(at[i]).toBeGreaterThan(at[i - 1]!)
    }
    vi.advanceTimersByTime(DRAW_IN_MS)
    expect(drawing()).toBeNull()
  })

  it('a later open the same day arrives settled', () => {
    const first = mount()
    first.leave()
    mount()
    expect(drawing()).toBeNull()
  })

  it('reduced motion draws nothing in, and the open still counts for the day', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    try {
      const first = mount()
      expect(drawing()).toBeNull()
      first.leave()
    } finally {
      vi.unstubAllGlobals()
    }
    mount()
    expect(drawing()).toBeNull()
  })

  it('a return from a stop is its card, not a draw-in', () => {
    sing(0)
    const back = mount()
    expect(drawing()).toBeNull()
    back.leave()
    // The day's first open is still to come.
    leavePath()
    mount()
    expect(drawing()).not.toBeNull()
  })
})

describe("the onboarding's landing (S7b beat 10)", () => {
  const drawing = (): HTMLElement | null =>
    document.querySelector<HTMLElement>('[data-draw="in"]')

  it('draws in even on a later open that day, and Merc hops beside the first stop as it is in', () => {
    const first = mount()
    first.leave()
    askPathLanding()

    mount()
    const track = screen.getByTestId('warm-up-merc-track')
    const onFloor = track.style.transform
    expect(drawing()).not.toBeNull()
    expect(track.style.transition).toBe('none')
    vi.advanceTimersByTime(DRAW_IN_MS)

    expect(drawing()).toBeNull()
    expect(track.style.transition).toContain(`${HOP_MS}ms ${HOP_EASE}`)
    expect(track.style.transform).not.toBe(onFloor)
    vi.advanceTimersByTime(HOP_MS)
    expect(track.style.transition).toBe('none')
  })

  it('is taken by the one open it lands on: the next is the path as it always is', () => {
    askPathLanding()
    const landed = mount()
    landed.leave()

    mount()
    const track = screen.getByTestId('warm-up-merc-track')
    const onFloor = track.style.transform
    vi.advanceTimersByTime(DRAW_IN_MS + HOP_MS)

    expect(drawing()).toBeNull()
    expect(track.style.transform).toBe(onFloor)
  })
})

describe('the path and the icons', () => {
  it.each(['start', 'end'])(
    "has every stop's own ground over the path, as wide as its rim, and its icon over that: %s",
    (state) => {
      if (state === 'end') for (let i = 0; i < COUNT - 1; i += 1) sing(i)
      mount()
      const trail = screen.getByTestId('warm-up-trail')
      const discs = screen.getAllByTestId('warm-up-disc')
      expect(discs).toHaveLength(
        screen.getAllByTestId(/^warm-up-stop-\d+$/u).length,
      )
      for (const disc of discs) {
        // Later in the document is drawn over what comes before it.
        expect(
          trail.compareDocumentPosition(disc) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).not.toBe(0)
        const icon = disc.parentElement?.querySelector('svg')
        expect(
          disc.compareDocumentPosition(icon!) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).not.toBe(0)
        expect(Number.parseFloat(disc.style.width)).toBeGreaterThanOrEqual(
          Number.parseFloat(icon!.parentElement!.style.width),
        )
      }
    },
  )
})

describe('back from a stop', () => {
  beforeEach(() => {
    sing(0)
  })

  it('the stop lights with a tick', () => {
    mount()
    expect(haptics.tapLight).not.toHaveBeenCalled()
    vi.advanceTimersByTime(LIGHT_MS)
    expect(haptics.tapLight).toHaveBeenCalledTimes(1)
    expect(haptics.success).not.toHaveBeenCalled()
  })

  it('its result is on the card alone: not under its name as well', () => {
    mount()
    const stop = screen.getByTestId('warm-up-stop-0')
    vi.advanceTimersByTime(HOP_AT_MS)
    expect(screen.getByTestId('warm-up-path').textContent).toContain(
      'Lip roll: 86% lit',
    )
    expect(stop.textContent).toBe('Lip roll')
    // Somebody who hears the path still hears it there.
    expect(stop.getAttribute('aria-label')).toContain('86% lit')
  })

  it('Merc hops beside the next stop at the between pace, then stands', () => {
    mount()
    const track = screen.getByTestId('warm-up-merc-track')
    expect(track.style.transition).toBe('none')
    vi.advanceTimersByTime(HOP_AT_MS)
    expect(track.style.transition).toContain(`${HOP_MS}ms`)
    expect(track.style.transition).toContain(BETWEEN_HOP_ACROSS_EASE)
    vi.advanceTimersByTime(HOP_MS)
    expect(track.style.transition).toBe('none')
  })

  it("Merc's canvas slides against his hop's own drift, from the hop", () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation)
    HTMLCanvasElement.prototype.animate = animate
    try {
      mount()
      vi.advanceTimersByTime(HOP_AT_MS - 1)
      expect(animate).not.toHaveBeenCalled()
      vi.advanceTimersByTime(1)
      expect(animate).toHaveBeenCalledTimes(1)
      expect(animate).toHaveBeenCalledWith(hopDriftKeyframes(), {
        duration: HOP_DRIFT_MS,
        easing: 'linear',
      })
      const canvas = animate.mock.contexts[0] as HTMLCanvasElement
      expect(canvas.parentElement?.dataset.testid).toBe('warm-up-merc')
    } finally {
      delete (HTMLCanvasElement.prototype as Partial<HTMLCanvasElement>).animate
    }
  })

  it('the finished stop crossfades from next to done', () => {
    mount()
    expect(sprites(0)).toEqual(['next*', 'next'])
    vi.advanceTimersByTime(LIGHT_MS)
    expect(sprites(0)).toEqual(['next', 'done*'])
    // The next stop was next already: nothing to fade.
    expect(sprites(1)).toEqual(['next*', 'next'])
  })

  it('raises the card at 0.3 s and says it once, politely', () => {
    mount()
    expect(screen.queryByTestId('warm-up-card')).toBeNull()
    vi.advanceTimersByTime(HOP_AT_MS)
    expect(text('warm-up-card')).toContain('Lip roll: 86% lit')
    expect(said()).toBe('Lip roll: 86% lit')
  })

  it('shows Again, Skip and Next at 2.5 s, then opens Ng slides after five seconds', () => {
    const path = mount()
    vi.advanceTimersByTime(ACTIONS_MS - 1)
    expect(screen.queryByTestId('warm-up-next')).toBeNull()
    vi.advanceTimersByTime(1)
    expect(text('warm-up-again')).toBe('Again')
    expect(screen.getByTestId('warm-up-skip').getAttribute('aria-label')).toBe(
      'Skip Ng slides',
    )
    expect(text('warm-up-next')).toBe('Next: Ng slides')
    expect(screen.queryByTestId('warm-up-countdown')).not.toBeNull()
    expect(said()).toBe(
      'Next: Ng slides in 5 seconds. Choose Stay here to wait.',
    )
    vi.advanceTimersByTime(AUTO_CONTINUE_SECONDS * 1000 + PULSE_MS)
    expect(path.onOpenRoom).toHaveBeenCalledWith(EXERCISE_NG_SLIDES_BRIDGE)
    expect(openStop()).toBe(1)
  })

  it('Stay here stops the countdown, and Next still opens on a tap', () => {
    const path = mount()
    vi.advanceTimersByTime(ACTIONS_MS)
    fireEvent.click(screen.getByTestId('warm-up-stay'))
    expect(screen.queryByTestId('warm-up-countdown')).toBeNull()
    vi.advanceTimersByTime(30_000)
    expect(path.onOpenRoom).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('warm-up-next'))
    vi.advanceTimersByTime(PULSE_MS)
    expect(path.onOpenRoom).toHaveBeenCalledWith(EXERCISE_NG_SLIDES_BRIDGE)
  })

  it('a tap anywhere else on the path stops the countdown', () => {
    const path = mount()
    vi.advanceTimersByTime(ACTIONS_MS)
    fireEvent.pointerDown(screen.getByTestId('warm-up-card'))
    expect(screen.queryByTestId('warm-up-countdown')).toBeNull()
    vi.advanceTimersByTime(30_000)
    expect(path.onOpenRoom).not.toHaveBeenCalled()
  })

  it('Skip skips Ng slides: its card says so, Next: Long note', () => {
    mount()
    vi.advanceTimersByTime(ACTIONS_MS)
    fireEvent.click(screen.getByTestId('warm-up-skip'))
    vi.advanceTimersByTime(HOP_AT_MS)
    expect(text('warm-up-card')).toBe('Ng slides skipped')
    expect(screen.queryByTestId('warm-up-again')).toBeNull()
    expect(text('warm-up-stop-1')).toBe('Ng slides')
    vi.advanceTimersByTime(ACTIONS_MS)
    expect(text('warm-up-next')).toBe('Next: Long note')
  })

  it('Again opens Lip roll once more', () => {
    const path = mount()
    vi.advanceTimersByTime(ACTIONS_MS)
    fireEvent.click(screen.getByTestId('warm-up-again'))
    vi.advanceTimersByTime(PULSE_MS)
    expect(path.onOpenRoom).toHaveBeenCalledWith(EXERCISE_LIP_ROLL_BAY)
    expect(openStop()).toBe(0)
  })
})

describe('coming back the same day', () => {
  it('"1 of 5 today", the result under its name, and Next: Long note', () => {
    sing(0)
    skipNextStop()
    leavePath()
    mount()
    expect(text('warm-up-chip')).toBe(`1 of ${COUNT} today`)
    expect(text('warm-up-stop-0')).toContain('86% lit')
    expect(text('warm-up-stop-1')).toContain('Skipped')
    expect(text('warm-up-next')).toBe('Next: Long note')
    expect(screen.queryByTestId('warm-up-card')).toBeNull()
  })
})

describe('the end', () => {
  beforeEach(() => {
    for (const i of EVERY_ROOM) sing(i)
  })

  it('"Warmed up", "5 of 5 today", every result under its stop', () => {
    mount()
    expect(text('warm-up-title')).toBe('Warmed up')
    expect(screen.queryByTestId('warm-up-week')).toBeNull()
    expect(screen.getByText(`${COUNT} of ${COUNT} today`)).not.toBeNull()
    for (const [i, line] of LINES.entries()) {
      expect(text(`warm-up-stop-${i}`)).toContain(line)
    }
    expect(screen.queryByTestId('warm-up-level')).toBeNull()
  })

  it('each stop brightens by a crossfade of its sprites, bottom up, the song last', () => {
    mount()
    expect(sprites(0)).toEqual(['done*', 'done'])
    expect(sprites(COUNT)).toEqual(['waiting*', 'waiting'])
    vi.advanceTimersByTime(END_STEP_MS)
    expect(sprites(0)).toEqual(['done', 'lit*'])
    expect(sprites(1)).toEqual(['done*', 'done'])
    vi.advanceTimersByTime((COUNT - 1) * END_STEP_MS + END_SONG_MS)
    expect(EVERY_ROOM.slice(1).map((i) => sprites(i))).toEqual(
      Array(COUNT - 1).fill(['done', 'lit*']),
    )
    expect(sprites(COUNT)).toEqual(['waiting', 'lit*'])
  })

  describe('the pack (§3: closer under the titles)', () => {
    // jsdom lays nothing out: the path keeps its 390 x 844 phone frame.
    const frame = pathFrame(
      { width: 390, height: 844, top: 56, bottom: 0 },
      STOPS,
      'end',
    )
    const at = (mode: PathMode, i: number): { x: number; y: number } => {
      const place = stopPlaces(STOPS, mode)[i]!
      return { x: columnX(place.x, frame), y: columnY(place.y, frame) }
    }
    const stop = (i: number): HTMLElement =>
      screen.getByTestId(`warm-up-stop-${i}`)
    const yOf = (i: number): number =>
      Number(
        /translate\([^,]+,\s*([-\d.e]+)px\)/u.exec(
          stop(i).style.transform,
        )?.[1],
      )
    const segment = (i: number): SVGGElement =>
      screen.getByTestId('warm-up-trail').querySelectorAll('g')[i]!
    const SONG_AT = COUNT * END_STEP_MS + END_SONG_MS

    it('the stops brighten where they stood, then pack while Merc hops, the path with them', () => {
      mount()
      for (const i of EVERY_STOP) {
        expect(yOf(i)).toBeCloseTo(at('rest', i).y, 3)
      }
      expect(stop(3).style.transition).toBe('')
      expect(segment(2).style.transform).toBe('translate(0px, 0px) scale(1, 1)')
      vi.advanceTimersByTime(SONG_AT + PACK_AFTER_HOP_MS)
      // Packing: each stop moves to its end place by a transition, and each
      // segment, still drawn between the rest places, is carried with them.
      for (const i of EVERY_STOP) {
        expect(yOf(i)).toBeCloseTo(at('end', i).y, 3)
      }
      expect(stop(3).style.transition).toContain(`${PACK_MS}ms`)
      expect(segment(2).style.transition).toContain(`${PACK_MS}ms`)
      expect(segment(2).querySelector('path')?.getAttribute('d')).toBe(
        segmentD(at('rest', 2), at('rest', 3)),
      )
      const move =
        /translate\(0px, ([-\d.e]+)px\) scale\(1, ([-\d.e]+)\)/u.exec(
          segment(2).style.transform,
        )
      const [shift, scale] = [Number(move?.[1]), Number(move?.[2])]
      // The rest segment's ends land on the packed stops' centres.
      expect(shift + scale * at('rest', 2).y).toBeCloseTo(at('end', 2).y, 3)
      expect(shift + scale * at('rest', 3).y).toBeCloseTo(at('end', 3).y, 3)
      vi.advanceTimersByTime(PACK_MS)
      // Packed: drawn between the end's places, nothing moving.
      expect(stop(3).style.transition).toBe('')
      expect(segment(2).style.transform).toBe('translate(0px, 0px) scale(1, 1)')
      expect(segment(2).querySelector('path')?.getAttribute('d')).toBe(
        segmentD(at('end', 2), at('end', 3)),
      )
    })

    it("Merc's hop onto the song goes across first, out from under its name", () => {
      mount()
      const track = screen.getByTestId('warm-up-merc-track')
      const across = (): number =>
        Number(/translateX\(([-\d.e]+)px\)/u.exec(track.style.transform)?.[1])
      const beside = across()
      expect(track.style.transition).toBe('none')
      // The names alternate sides, so which way the song lies from beside
      // the last room turns on how many rooms the routine has.
      const places = stopPlaces(STOPS, 'end')
      const way = Math.sign(
        mercFeet(places, { at: 'on', index: COUNT }).x -
          mercFeet(places, { at: 'beside', index: COUNT - 1 }).x,
      )
      expect(way).not.toBe(0)
      vi.advanceTimersByTime(SONG_AT)
      // On its way to the song's x, at the across pace (path-motion.ts).
      expect(Math.sign(across() - beside)).toBe(way)
      expect(track.style.transition).toContain(`${HOP_MS}ms`)
      expect(track.style.transition).toContain(END_HOP_ACROSS_EASE)
      vi.advanceTimersByTime(HOP_MS)
      expect(track.style.transition).toBe('none')
    })

    it('reduced motion: packed from the first frame, and nothing moves', () => {
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query.includes('reduce'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }))
      try {
        mount()
        for (const i of EVERY_STOP) {
          expect(yOf(i)).toBeCloseTo(at('end', i).y, 3)
        }
        for (let t = 0; t < SONG_AT + PACK_MS + HOP_MS; t += 50) {
          vi.advanceTimersByTime(50)
          expect(stop(3).style.transition).toBe('')
          expect(segment(2).style.transform).toBe(
            'translate(0px, 0px) scale(1, 1)',
          )
        }
      } finally {
        vi.unstubAllGlobals()
      }
    })
  })

  it('the song lights with its burst, and Merc lands on it with a success', () => {
    mount()
    expect(screen.queryByTestId('warm-up-burst')).toBeNull()
    vi.advanceTimersByTime(COUNT * END_STEP_MS + END_SONG_MS)
    expect(screen.queryByTestId('warm-up-burst')).not.toBeNull()
    expect(haptics.success).not.toHaveBeenCalled()
    vi.advanceTimersByTime(HOP_MS)
    expect(haptics.success).toHaveBeenCalledTimes(1)
  })

  it('Done leaves; Sing a song and the song stop open the song list', () => {
    const path = mount()
    fireEvent.click(screen.getByTestId('warm-up-done'))
    expect(path.onDone).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByTestId('warm-up-sing'))
    fireEvent.click(screen.getByTestId('warm-up-song-stop'))
    expect(path.onSong).toHaveBeenCalledTimes(2)
  })

  it('opened again that day: "Warmed up today", and Warm up again starts over', () => {
    leavePath()
    mount()
    expect(text('warm-up-chip')).toBe('Warmed up today')
    // Drawn settled: no burst on the song.
    expect(screen.queryByTestId('warm-up-burst')).toBeNull()
    // This week's dots under the chip: Monday 19 Oct, today, filled.
    expect(zoneOf('warm-up-week')).toBe('warm-up-top')
    expect(screen.getByTestId('warm-up-week').getAttribute('aria-label')).toBe(
      'Warmed up this week: today',
    )
    fireEvent.click(screen.getByTestId('warm-up-again-run'))
    expect(text('warm-up-start')).toBe('Start warm-up')
    expect(warmUpDay().warmedUp).toBe(true)
  })
})

describe('the free run used (N3)', () => {
  it('offers Warm up with Premium, with a padlock', () => {
    const path = mount(
      pinnedSource({
        day: freshDay(OWNER_ROUTINE, '2026-10-19', 0),
        last: null,
        canStart: false,
      }),
    )
    expect(text('warm-up-premium')).toBe('Warm up with Premium')
    expect(
      screen.getByTestId('warm-up-premium').querySelector('svg'),
    ).not.toBeNull()
    expect(screen.queryByTestId('warm-up-start')).toBeNull()
    fireEvent.click(screen.getByTestId('warm-up-premium'))
    expect(path.onPremium).toHaveBeenCalledTimes(1)
  })
})

describe('leaving the path, and what the routine unlocked', () => {
  const STEADY: UnlockItem = {
    kind: 'badge',
    name: 'Steady Hold',
    icon: 'leaf',
  }
  const grant = (item: UnlockItem): void => {
    showNotification(`Unlocked: ${item.name}`, 'success', { unlock: item })
  }

  it('says a badge earned in a stop, with the tap you feel', () => {
    let felt = 0
    const stop = onUnlockShown(() => (felt += 1))
    expect(enterStop(0)).toBe(true)
    grant(STEADY)
    routineStopFor(EXERCISE_LIP_ROLL_BAY)!.finish({
      id: EXERCISE_LIP_ROLL_BAY,
      line: '86% lit',
      settledNote: null,
    })
    mount()
    expect(text('warm-up-unlock-chip')).toBe('New badge: Steady Hold')
    expect(felt).toBe(1)
    stop()
  })

  it('says it at the top between stops, where no chip is', () => {
    sing(0)
    mount()
    grant(STEADY)
    expect(zoneOf('warm-up-unlock-chip')).toBe('warm-up-top')
  })

  // Sideways the path's stops are over the buttons, and the left of the top
  // is free in every state.
  it.each([
    ['over the buttons', new DOMRect(0, 0, 390, 844), 'warm-up-bottom'],
    ['beside the path, sideways', new DOMRect(0, 0, 844, 390), 'warm-up-top'],
  ])('says it at the end %s', (_where, screenBox, zone) => {
    const measured = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(screenBox)
    for (const i of EVERY_ROOM.slice(0, -1)) sing(i)
    expect(enterStop(COUNT - 1)).toBe(true)
    grant(STEADY)
    routineStopFor(EXERCISE_FIRST_NOTE_STAGE)!.finish({
      id: EXERCISE_FIRST_NOTE_STAGE,
      line: LINES[COUNT - 1]!,
      settledNote: null,
    })
    mount()
    expect(text('warm-up-title')).toBe('Warmed up')
    expect(zoneOf('warm-up-unlock-chip')).toBe(zone)
    measured.mockRestore()
  })

  it('Back lets go of the card and the unlocks', () => {
    sing(0)
    const path = mount()
    grant(STEADY)
    expect(routineUnlocks()).toEqual([STEADY])
    path.leave()
    expect(warmUpLastMove()).toBeNull()
    expect(routineUnlocks()).toEqual([])
  })

  it("going into a stop's room keeps the unlocks for the way back", () => {
    sing(0)
    const path = mount()
    grant(STEADY)
    vi.advanceTimersByTime(ACTIONS_MS)
    fireEvent.click(screen.getByTestId('warm-up-next'))
    vi.advanceTimersByTime(PULSE_MS)
    path.leave()
    expect(openStop()).toBe(1)
    expect(routineUnlocks()).toEqual([STEADY])
  })
})

describe('a new day', () => {
  it('starts when the app comes back after midnight', () => {
    sing(0)
    leavePath()
    mount()
    expect(text('warm-up-chip')).toBe(`1 of ${COUNT} today`)
    vi.setSystemTime(new Date(2026, 9, 20, 7, 0))
    document.dispatchEvent(new Event('visibilitychange'))
    expect(text('warm-up-chip')).toBe('4 min')
    expect(text('warm-up-start')).toBe('Start warm-up')
  })
})
