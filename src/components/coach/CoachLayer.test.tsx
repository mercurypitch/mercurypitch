// The coach layer as a singer meets it: where focus and the keys go, what
// Skip and the ring do, the note it plays only when asked, and the hand-over
// once a tour is done. The runner is the real one, with a fake bus and a
// spied tracker, so these read through to the tour events.

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import type { Mock } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CoachEventName } from '@/lib/coach-events'
import type { CoachHandoff, CoachStep, CoachTour } from '@/lib/coach-types'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { CoachLayer, TRACK_MS } from './CoachLayer'
import { HOLD_TONE_HZ, HOLD_TONE_SEC, TONE_HEAR_LINE, TONE_PLAYING_LINE, } from './hold-tone'
import type { CoachRunnerDeps } from './runner'
import { CELEBRATE_MS, createCoachRunner } from './runner'

const { playHoldTone } = vi.hoisted(() => ({
  playHoldTone: vi.fn(() => ({ stop: vi.fn() })),
}))
vi.mock('@/lib/demo-audio', () => ({ playHoldTone }))

// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

function fakeBus(): {
  on: NonNullable<CoachRunnerDeps['on']>
  send: (name: CoachEventName) => void
} {
  const listeners = new Set<{ name: CoachEventName; fn: () => void }>()
  return {
    on(name, fn) {
      const entry = { name, fn }
      listeners.add(entry)
      return () => {
        listeners.delete(entry)
      }
    },
    send(name) {
      for (const entry of [...listeners]) if (entry.name === name) entry.fn()
    },
  }
}

const STEPS: readonly CoachStep[] = [
  {
    id: 'mic',
    kind: 'show',
    title: 'Tap to start',
    body: 'Tap here and Merc starts listening.',
    target: '[data-tour="coach-test.mic"]',
    merc: 'point',
  },
  {
    id: 'note',
    kind: 'do',
    title: 'Sing any note',
    body: 'Hold one note, any note.',
    merc: 'listen',
    waitFor: 'pitch-detected',
    sound: 'hold-tone',
  },
  {
    id: 'takes',
    kind: 'watch',
    title: 'Your takes land here',
    body: 'Every take you keep lands here.',
    merc: 'idle',
    lesson: { href: '/learn/01', title: 'Lesson 1, What is a note?' },
  },
]
const TOUR: CoachTour = { key: 'sing', steps: STEPS }

let bus: ReturnType<typeof fakeBus>
let track: Mock<NonNullable<CoachRunnerDeps['track']>>
let onClose: Mock<() => void>

beforeEach(() => {
  bus = fakeBus()
  track = vi.fn<NonNullable<CoachRunnerDeps['track']>>()
  onClose = vi.fn<() => void>()
  playHoldTone.mockClear()
  Object.defineProperty(window, 'innerHeight', {
    value: 844,
    configurable: true,
  })
  Object.defineProperty(window, 'innerWidth', {
    value: 1440,
    configurable: true,
  })
  vi.stubGlobal(
    'AudioContext',
    class {
      resume = vi.fn(async () => undefined)
      close = vi.fn(async () => undefined)
    },
  )
})

afterEach(() => {
  cleanup()
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function mount(
  opts: {
    tour?: CoachTour
    phone?: boolean
    handoff?: () => CoachHandoff | null
  } = {},
) {
  const runner = createCoachRunner(opts.tour ?? TOUR, {
    on: bus.on,
    track,
    phone: opts.phone,
  })
  render(() => (
    <CoachLayer
      runner={runner}
      phone={opts.phone === true}
      handoff={opts.handoff}
      onClose={onClose}
    />
  ))
  return runner
}

const bubble = (): HTMLElement => screen.getByTestId('coach-bubble')
const key = (name: string): void => {
  fireEvent.keyDown(bubble(), { key: name })
}

/** A target on the page, laid out at `rect` (jsdom lays nothing out). */
function addTarget(
  rect: Partial<DOMRect> = { top: 300, left: 200, width: 120, height: 48 },
): HTMLElement {
  const el = document.createElement('button')
  el.setAttribute('data-tour', 'coach-test.mic')
  const full = {
    top: 0,
    left: 0,
    width: 0,
    height: 0,
    ...rect,
  }
  el.getBoundingClientRect = () =>
    ({
      ...full,
      x: full.left,
      y: full.top,
      right: full.left + full.width,
      bottom: full.top + full.height,
      toJSON: () => full,
    }) as DOMRect
  document.body.append(el)
  return el
}

describe('CoachLayer', () => {
  it('moves focus to the bubble and announces it', async () => {
    mount()
    await Promise.resolve()

    expect(document.activeElement).toBe(bubble())
    expect(bubble()).toHaveAccessibleName('Tap to start')
    const live = screen.getByText('Tap to start').closest('[aria-live]')
    expect(live?.getAttribute('aria-live')).toBe('polite')
    expect(live).toHaveTextContent('Tap here and Merc starts listening.')
    expect(screen.getByText('1 of 3')).toBeInTheDocument()
  })

  it('ends the tour on Escape', () => {
    const runner = mount()
    key('Escape')

    expect(runner.ended()).toBe('exit')
    expect(track).toHaveBeenLastCalledWith('tour_exit', 'sing', {
      step: 1,
      of: 3,
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('ends the tour from its close button', () => {
    const runner = mount()
    fireEvent.click(screen.getByRole('button', { name: 'End tour' }))

    expect(runner.ended()).toBe('exit')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('steps with Enter and the arrows', () => {
    const runner = mount()
    key('Enter')
    expect(runner.snapshot()?.step.id).toBe('note')
    key('ArrowLeft')
    expect(runner.snapshot()?.step.id).toBe('mic')
    key('ArrowRight')
    expect(runner.snapshot()?.step.id).toBe('note')
    // A do step waits for the singer: the keys do not rush it.
    key('ArrowRight')
    key('Enter')
    expect(runner.snapshot()?.step.id).toBe('note')
  })

  it('keeps its keys from the app on the window', () => {
    mount()
    const heard = vi.fn()
    window.addEventListener('keydown', heard)
    key(' ')
    key('m')
    key('Escape')
    window.removeEventListener('keydown', heard)

    expect(heard).not.toHaveBeenCalled()
  })

  it('tabs from its last button to the ringed target, and back again with Shift+Tab', () => {
    const target = addTarget()
    mount()
    const next = screen.getByRole('button', { name: 'Next' })
    next.focus()

    const tab = fireEvent.keyDown(next, { key: 'Tab' })
    expect(tab).toBe(false) // the browser's own move is replaced
    expect(document.activeElement).toBe(target)

    const back = fireEvent.keyDown(target, { key: 'Tab', shiftKey: true })
    expect(back).toBe(false)
    expect(document.activeElement).toBe(next)
  })

  it('tabs into a ringed target that is not a control itself, at its first control', () => {
    const group = document.createElement('div')
    group.setAttribute('data-tour', 'coach-test.mic')
    const first = document.createElement('button')
    first.textContent = 'Home'
    group.append(first, document.createElement('button'))
    group.getBoundingClientRect = () =>
      ({
        top: 12,
        left: 292,
        width: 172,
        height: 50,
        x: 292,
        y: 12,
        right: 464,
        bottom: 62,
        toJSON: () => ({}),
      }) as DOMRect
    document.body.append(group)
    mount()
    const next = screen.getByRole('button', { name: 'Next' })
    next.focus()

    fireEvent.keyDown(next, { key: 'Tab' })
    expect(document.activeElement).toBe(first)

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(next)
  })

  it('leaves Tab to the browser on a step with nothing ringed, and from any other button', () => {
    const target = addTarget()
    mount()
    const end = screen.getByRole('button', { name: 'End tour' })
    end.focus()
    // Not the last button: the browser moves on through the bubble.
    expect(fireEvent.keyDown(end, { key: 'Tab' })).toBe(true)
    expect(document.activeElement).toBe(end)
    // Shift+Tab from anything but the target is the browser's too.
    expect(
      fireEvent.keyDown(document.body, { key: 'Tab', shiftKey: true }),
    ).toBe(true)
    cleanup()
    target.remove()

    mount()
    const next = screen.getByRole('button', { name: 'Next' })
    next.focus()
    expect(fireEvent.keyDown(next, { key: 'Tab' })).toBe(true)
    expect(document.activeElement).toBe(next)
  })

  it('leaves Enter on a button to the button', () => {
    const runner = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))
    expect(runner.snapshot()?.step.id).toBe('takes')
    fireEvent.keyDown(screen.getByRole('button', { name: 'Back' }), {
      key: 'Enter',
    })

    // Enter on Back is Back's own press, which the browser turns into a
    // click; the bubble does not also move on (past the last step, here).
    expect(runner.snapshot()?.step.id).toBe('takes')
    expect(runner.ended()).toBeNull()
  })

  it('lets Skip move on when no note can come', () => {
    const runner = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))

    expect(runner.snapshot()?.step.id).toBe('takes')
  })

  it('celebrates the note, then moves on by itself', () => {
    vi.useFakeTimers()
    const runner = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    bus.send('pitch-detected')

    expect(screen.getByRole('button', { name: 'Next' })).toBeVisible()
    vi.advanceTimersByTime(CELEBRATE_MS)
    expect(runner.snapshot()?.step.id).toBe('takes')
  })

  it('offers Next, not Skip, when Back returns to a step the singer did', () => {
    vi.useFakeTimers()
    const runner = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    bus.send('pitch-detected')
    vi.advanceTimersByTime(CELEBRATE_MS)
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))

    expect(runner.snapshot()?.step.id).toBe('note')
    expect(screen.queryByRole('button', { name: 'Skip this step' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(runner.snapshot()?.step.id).toBe('takes')
  })

  it('rings the target and stands the bubble beside it', () => {
    addTarget({ top: 300, left: 200, width: 120, height: 48 })
    mount()
    const ring = screen.getByTestId('coach-ring')

    expect(ring.style.top).toBe('300px')
    expect(ring.style.left).toBe('200px')
    expect(ring.style.width).toBe('120px')
    expect(ring.style.height).toBe('48px')
    expect(bubble().dataset.place).toBe('near')
    // Below the target: its foot plus the gap.
    expect(bubble().style.top).toBe('360px')
  })

  it('stands in a corner, with no ring or dim, for a target taller than most of the screen', () => {
    addTarget({ top: 0, left: 0, width: 390, height: 2000 })
    mount()

    // No ring, so no dim either: the dim is the ring's shadow.
    expect(screen.queryByTestId('coach-ring')).toBeNull()
    expect(bubble().dataset.place).toBe('corner')
    expect(bubble().dataset.corner).toBe('bottom-right')
  })

  it('keeps a tall target clear from the corner its step names, show and do alike', () => {
    // Sing's line on a wide screen: the canvas is most of the window.
    addTarget({ top: 189, left: 309, width: 896, height: 702 })
    const tall = '[data-tour="coach-test.mic"]'
    const tour: CoachTour = {
      key: 'sing',
      steps: [
        {
          id: 'sing',
          kind: 'do',
          waitFor: 'pitch-detected',
          target: tall,
          corner: 'top-right',
          merc: 'listen',
          title: 'Sing any note',
          body: 'Hold one note, any note.',
        },
        {
          id: 'line',
          kind: 'show',
          target: tall,
          corner: 'top-right',
          merc: 'point',
          title: 'That line is your voice',
          body: 'Higher notes climb, lower notes sink.',
        },
      ],
    }
    mount({ tour })
    expect(screen.queryByTestId('coach-ring')).toBeNull()
    expect(bubble().dataset.place).toBe('corner')
    expect(bubble().dataset.corner).toBe('top-right')

    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))
    expect(screen.getByText('That line is your voice')).toBeTruthy()
    expect(screen.queryByTestId('coach-ring')).toBeNull()
    expect(bubble().dataset.place).toBe('corner')
    expect(bubble().dataset.corner).toBe('top-right')
  })

  it('centres the bubble when the target is missing, and rings it once it comes', () => {
    vi.useFakeTimers()
    mount()
    expect(screen.queryByTestId('coach-ring')).toBeNull()
    expect(bubble().dataset.place).toBe('centre')

    addTarget()
    vi.advanceTimersByTime(TRACK_MS)

    expect(screen.getByTestId('coach-ring').style.top).toBe('300px')
    expect(bubble().dataset.place).toBe('near')
  })

  it('does not ring a target under a page made inert', () => {
    const target = addTarget()
    const page = document.createElement('div')
    page.setAttribute('inert', '')
    page.append(target)
    document.body.append(page)
    mount()

    expect(screen.queryByTestId('coach-ring')).toBeNull()
  })

  it('stands aside for a do step with nothing to ring', () => {
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(bubble().dataset.place).toBe('corner')
    cleanup()

    mount({ phone: true })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(bubble().dataset.place).toBe('dock-top')
  })

  it('says its unseen line while its target is not on screen, and names the target once it is', () => {
    vi.useFakeTimers()
    const tour: CoachTour = {
      key: 'karaoke-night',
      steps: [
        {
          id: 'own-song',
          kind: 'show',
          target: '[data-tour="coach-test.mic"]',
          merc: 'point',
          title: 'Bring your own song',
          body: 'Tap Back to add any song.',
          unseen: 'Add any song.',
        },
      ],
    }
    mount({ tour, phone: true })
    expect(screen.getByText('Add any song.')).toBeTruthy()
    expect(screen.queryByText('Tap Back to add any song.')).toBeNull()

    addTarget({ top: 10, left: 10, width: 44, height: 44 })
    vi.advanceTimersByTime(TRACK_MS)

    expect(screen.getByTestId('coach-ring')).toBeTruthy()
    expect(screen.getByText('Tap Back to add any song.')).toBeTruthy()
    expect(screen.queryByText('Add any song.')).toBeNull()
  })

  it.each([
    ['smoothly', false, 'smooth'],
    ['at once where motion is reduced', true, 'instant'],
  ] as const)(
    'turns to its stand-in once its target has gone, and scrolls it into view %s',
    (_how, reduce, behavior) => {
      vi.useFakeTimers()
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: reduce && query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }))
      const tour: CoachTour = {
        key: 'karaoke-night',
        steps: [
          {
            id: 'own-song',
            kind: 'show',
            target: '[data-tour="coach-test.mic"]',
            unseenTarget: '[data-tour="coach-test.own"]',
            phoneCentred: true,
            merc: 'point',
            title: 'Bring your own song',
            body: 'Tap Back to add any song.',
            unseen: 'Add any song.',
          },
        ],
      }
      // Karaoke Night's phone: the stage's Back on screen, and Add a song
      // under the stage, 307 px above the window.
      const back = addTarget({ top: 2, left: 2, width: 60, height: 60 })
      const own = document.createElement('div')
      own.setAttribute('data-tour', 'coach-test.own')
      let ownTop = -307
      own.getBoundingClientRect = () =>
        new DOMRect(14, ownTop, 361, 203) as DOMRect
      const scroll = vi.fn(() => {
        ownTop = 320
      })
      own.scrollIntoView = scroll
      document.body.append(own)
      mount({ tour, phone: true })
      expect(bubble().dataset.place).toBe('centre')
      expect(screen.getByText('Tap Back to add any song.')).toBeTruthy()

      // The singer taps Back: the stage goes, and Back with it.
      back.remove()
      vi.advanceTimersByTime(TRACK_MS)

      expect(scroll).toHaveBeenCalledExactlyOnceWith({
        block: 'center',
        behavior,
      })
      expect(screen.getByTestId('coach-ring').style.top).toBe('320px')
      expect(screen.getByText('Add any song.')).toBeTruthy()
      // Docked off it, as any ringed stop: centred is for the stage's Back.
      expect(bubble().dataset.place).toBe('dock-bottom')
      vi.advanceTimersByTime(TRACK_MS * 3)
      expect(scroll).toHaveBeenCalledOnce()
    },
  )

  // Karaoke Night on a tablet held upright: the first stop's button began 10 px
  // above the foot of the window, and the last one's ended 11 px under it, with
  // the voice button over what was left.
  it.each([
    ['scrolls to a target cut off at the foot', 772, 1],
    ['scrolls to one cut off at the top', -11, 1],
    ['leaves one be that ends at the foot', 761, 0],
    ['leaves one be that a rounding takes past it', 761.6, 0],
  ])('%s', (_what, top, times) => {
    vi.stubGlobal('innerHeight', 800)
    const target = addTarget({ top, left: 20, width: 240, height: 39 })
    const scroll = vi.fn()
    target.scrollIntoView = scroll

    mount()

    expect(scroll).toHaveBeenCalledTimes(times)
  })

  it('stands centred on a phone when the step asks, ringed or not', () => {
    const tour: CoachTour = {
      key: 'karaoke-night',
      steps: [
        {
          id: 'own-song',
          kind: 'show',
          target: '[data-tour="coach-test.mic"]',
          phoneCentred: true,
          merc: 'point',
          title: 'Bring your own song',
          body: 'Tap Back to add any song.',
        },
      ],
    }
    mount({ tour, phone: true })
    expect(bubble().dataset.place).toBe('centre')
    cleanup()

    // Ringed at the top, where a docked sheet would go below it, over the
    // stage's transport.
    addTarget({ top: 10, left: 10, width: 44, height: 44 })
    mount({ tour, phone: true })
    expect(screen.getByTestId('coach-ring')).toBeTruthy()
    expect(bubble().dataset.place).toBe('centre')
  })

  it('docks above the tab bar on a phone, and at the top when it would cover the target', () => {
    mount({ phone: true })
    expect(bubble().dataset.place).toBe('dock-bottom')
    cleanup()

    addTarget({ top: 780, left: 20, width: 60, height: 44 })
    mount({ phone: true })
    expect(bubble().dataset.place).toBe('dock-top')
  })

  it('plays the note when asked, and only then', () => {
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(playHoldTone).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Play the note' }))

    expect(playHoldTone).toHaveBeenCalledOnce()
    expect(playHoldTone).toHaveBeenCalledWith(
      expect.anything(),
      HOLD_TONE_HZ,
      HOLD_TONE_SEC,
    )
  })

  it('shows the note playing for as long as it lasts, with Merc singing, then says how to hear it', () => {
    vi.useFakeTimers()
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(bubble().dataset.pose).toBe('listen')
    expect(screen.queryByTestId('coach-tone-line')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Play the note' }))

    const playing = screen.getByRole('button', { name: 'Playing A3' })
    expect(playing).toHaveAttribute('data-playing')
    expect(screen.getByTestId('coach-tone-mark')).toBeInTheDocument()
    expect(bubble().dataset.pose).toBe('sing')
    const line = screen.getByTestId('coach-tone-line')
    expect(line).toHaveTextContent(TONE_PLAYING_LINE)
    expect(line.closest('[aria-live]')?.getAttribute('aria-live')).toBe(
      'polite',
    )

    vi.advanceTimersByTime(HOLD_TONE_SEC * 1000 - 1)
    expect(playing).toHaveAttribute('data-playing')
    expect(bubble().dataset.pose).toBe('sing')

    vi.advanceTimersByTime(1)
    const rested = screen.getByRole('button', { name: 'Play the note' })
    expect(rested).not.toHaveAttribute('data-playing')
    expect(screen.queryByTestId('coach-tone-mark')).toBeNull()
    expect(bubble().dataset.pose).toBe('listen')
    expect(screen.getByTestId('coach-tone-line')).toHaveTextContent(
      TONE_HEAR_LINE,
    )
  })

  it('plays the note again from the start on a second tap', () => {
    vi.useFakeTimers()
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Play the note' }))
    const first = playHoldTone.mock.results[0]?.value as { stop: Mock }
    const firstMark = screen.getByTestId('coach-tone-mark')

    vi.advanceTimersByTime(1000)
    fireEvent.click(screen.getByRole('button', { name: 'Playing A3' }))

    expect(first.stop).toHaveBeenCalled()
    expect(playHoldTone).toHaveBeenCalledTimes(2)
    // the mark starts again with it
    expect(screen.getByTestId('coach-tone-mark')).not.toBe(firstMark)
    vi.advanceTimersByTime(HOLD_TONE_SEC * 1000 - 1)
    expect(bubble().dataset.pose).toBe('sing')
    vi.advanceTimersByTime(1)
    expect(bubble().dataset.pose).toBe('listen')
  })

  it('stops the note when the step goes, and Merc and the button go back to rest', () => {
    vi.useFakeTimers()
    const runner = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Play the note' }))
    const played = playHoldTone.mock.results[0]?.value as { stop: Mock }

    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))

    expect(runner.snapshot()?.step.id).toBe('takes')
    expect(played.stop).toHaveBeenCalled()
    expect(bubble().dataset.pose).toBe('idle')
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(
      screen.getByRole('button', { name: 'Play the note' }),
    ).not.toHaveAttribute('data-playing')
    expect(screen.queryByTestId('coach-tone-line')).toBeNull()
    expect(bubble().dataset.pose).toBe('listen')
  })

  it('stops the note when the tour ends', () => {
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Play the note' }))
    const played = playHoldTone.mock.results[0]?.value as { stop: Mock }

    fireEvent.click(screen.getByRole('button', { name: 'End tour' }))

    expect(played.stop).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('opens the lesson of a watch step in a new tab', () => {
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))
    const link = screen.getByRole('link', { name: 'Lesson 1, What is a note?' })

    expect(link.getAttribute('href')).toBe('/learn/01')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(screen.getByRole('button', { name: 'Done' })).toBeVisible()
  })

  it('shows a step’s aside under its body', () => {
    mount({
      tour: {
        key: 'karaoke-night',
        steps: [
          {
            id: 'own',
            kind: 'show',
            title: 'Bring your own song',
            body: 'Add any song.',
            merc: 'point',
            aside: () => ({
              title: '5 free songs',
              sub: 'with a free account',
            }),
          },
        ],
      },
    })

    expect(screen.getByTestId('coach-aside')).toHaveTextContent(
      '5 free songs with a free account',
    )
    expect(screen.queryByTestId('reference-price')).toBeNull()
  })

  it('shows the dated price with a price in the aside', () => {
    mount({
      tour: {
        key: 'karaoke-night',
        steps: [
          {
            id: 'own',
            kind: 'show',
            title: 'Bring your own song',
            body: 'Add any song.',
            merc: 'point',
            aside: () => ({
              title: 'Credits from €5.00',
              sub: 'One credit splits a song.',
              reference: 'Price on 10 September 2026: €4.50',
            }),
          },
        ],
      },
    })

    const aside = screen.getByTestId('coach-aside')
    expect(within(aside).getByTestId('reference-price')).toHaveTextContent(
      'Price on 10 September 2026: €4.50',
    )
  })

  it('says how to let Merc hear once the mic fails, and keeps Skip and End tour', () => {
    mount({
      tour: {
        key: 'sing',
        steps: [
          {
            id: 'mic',
            kind: 'do',
            title: 'Start the mic',
            body: 'Tap the mic and Merc starts listening.',
            merc: 'point',
            waitFor: 'mic-on',
            failure: {
              event: 'mic-failed',
              aside: { title: 'No mic yet.', sub: 'Allow it, then tap again.' },
            },
          },
        ],
      },
    })
    expect(screen.queryByTestId('coach-failure')).toBeNull()

    bus.send('mic-failed')

    const line = screen.getByTestId('coach-failure')
    expect(line).toHaveTextContent('No mic yet. Allow it, then tap again.')
    // Read out as it comes, with the step's own words.
    expect(line.closest('[aria-live]')?.getAttribute('aria-live')).toBe(
      'polite',
    )
    expect(screen.getByRole('button', { name: 'Skip this step' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'End tour' })).toBeVisible()
  })

  it('offers Next on a do step that is already done as it shows', () => {
    const runner = mount({
      tour: {
        key: 'sing',
        steps: [
          {
            id: 'mic',
            kind: 'do',
            title: 'Start the mic',
            body: 'Tap the mic and Merc starts listening.',
            merc: 'point',
            waitFor: 'mic-on',
            doneAlready: () => true,
          },
          STEPS[2] as CoachStep,
        ],
      },
    })

    expect(screen.queryByRole('button', { name: 'Skip this step' })).toBeNull()
    key('Enter')
    expect(runner.snapshot()?.step.id).toBe('takes')
  })

  it('draws nothing during a quiet wait, and counts it nowhere', async () => {
    addTarget()
    const runner = mount({
      tour: {
        key: 'karaoke-night',
        steps: [
          {
            id: 'mic',
            kind: 'do',
            title: 'Sing along',
            body: 'Tap the mic and sing along.',
            merc: 'listen',
            waitFor: 'pitch-detected',
          },
          {
            id: 'score',
            kind: 'do',
            quiet: true,
            title: 'Sing to the end',
            body: 'Your score shows when the song ends.',
            merc: 'listen',
            waitFor: 'score-closed',
          },
          {
            id: 'own',
            kind: 'show',
            title: 'Bring your own song',
            body: 'Add any song.',
            target: '[data-tour="coach-test.mic"]',
            merc: 'point',
          },
        ],
      },
    })
    expect(bubble()).toHaveTextContent('1 of 2')
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))

    expect(runner.snapshot()?.step.id).toBe('score')
    expect(screen.queryByTestId('coach-bubble')).toBeNull()
    expect(screen.queryByTestId('coach-ring')).toBeNull()
    expect(screen.queryByText('Sing to the end')).toBeNull()
    expect(document.querySelectorAll('[inert]')).toHaveLength(0)

    bus.send('score-closed')
    await Promise.resolve()
    expect(bubble()).toHaveTextContent('2 of 2')
    expect(screen.getByTestId('coach-ring')).toBeVisible()
    expect(document.activeElement).toBe(bubble())
    expect(screen.getByRole('button', { name: 'Done' })).toBeVisible()
  })

  it('offers the next stop on the plan when the tour ends', () => {
    const go = vi.fn()
    mount({
      handoff: () => ({
        title: 'Next on your plan',
        body: 'Karaoke: Sing one song',
        go,
      }),
    })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))

    expect(track).toHaveBeenLastCalledWith('tour_done', 'sing', {
      step: 3,
      of: 3,
    })
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByText('Next on your plan')).toBeVisible()
    expect(screen.getByText('Karaoke: Sing one song')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(go).toHaveBeenCalledOnce()
  })

  it('closes on Later without going anywhere', () => {
    const go = vi.fn()
    mount({ handoff: () => ({ title: 'Next', body: 'Jam', go }) })
    key('Enter')
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    fireEvent.click(screen.getByRole('button', { name: 'Later' }))

    expect(onClose).toHaveBeenCalledOnce()
    expect(go).not.toHaveBeenCalled()
  })

  it('closes at the end when there is nothing to hand over to', () => {
    mount({ handoff: () => null })
    key('Enter')
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Done' }))

    expect(onClose).toHaveBeenCalledOnce()
  })
})
