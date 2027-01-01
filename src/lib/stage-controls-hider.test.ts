// ============================================================
// Stage controls hider — unit tests for timing, holds, taps, and TV keys
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ASSISTIVE_KEY_ECHO_MS, ASSISTIVE_POINTER_ECHO_MS, CONTROLS_HIDE_DELAY_MS, CONTROLS_HIDE_TV_DELAY_MS, CONTROLS_STAY_ATTR, createStageControlsHider, isAssistiveClick, isAssistivePointer, POINTER_WAKE_MOVE_PX, } from './stage-controls-hider'

function pointerEvent(
  type: string,
  init: Partial<{
    pointerId: number
    pointerType: string
    button: number
    clientX: number
    clientY: number
    width: number
    height: number
    pressure: number
  }> = {},
): Event {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperties(event, {
    pointerId: { value: init.pointerId ?? 1 },
    pointerType: { value: init.pointerType ?? 'touch' },
    button: { value: init.button ?? 0 },
    clientX: { value: init.clientX ?? 0 },
    clientY: { value: init.clientY ?? 0 },
    width: { value: init.width },
    height: { value: init.height },
    pressure: { value: init.pressure },
  })
  return event
}

const WINDOWS =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36 Edg/148.0.0.0'

/** Run `setup` inside a Solid root, returning its value after effects flush. */
function inRoot<T>(setup: () => T): { value: T; dispose: () => void } {
  let dispose!: () => void
  let value!: T
  createRoot((d) => {
    dispose = d
    value = setup()
  })
  return { value, dispose }
}

describe('createStageControlsHider', () => {
  const disposers: Array<() => void> = []

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    while (disposers.length > 0) disposers.pop()?.()
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('hides after 4 s while playing and stays shown while paused', () => {
    const [playing, setPlaying] = createSignal(false)
    const { value: hider, dispose } = inRoot(() =>
      createStageControlsHider({ playing }),
    )
    disposers.push(dispose)

    expect(hider.hidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(hider.hidden()).toBe(false)

    setPlaying(true)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS - 1)
    expect(hider.hidden()).toBe(false)

    vi.advanceTimersByTime(1)
    expect(hider.hidden()).toBe(true)

    // Pausing wakes controls immediately and holds them up.
    setPlaying(false)
    expect(hider.hidden()).toBe(false)
    vi.advanceTimersByTime(10_000)
    expect(hider.hidden()).toBe(false)
  })

  it('waits 5 s on a TV before hiding', () => {
    const { value: hider, dispose } = inRoot(() =>
      createStageControlsHider({
        playing: () => true,
        tv: () => true,
      }),
    )
    disposers.push(dispose)

    expect(hider.delayMs()).toBe(CONTROLS_HIDE_TV_DELAY_MS)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(false)

    vi.advanceTimersByTime(
      CONTROLS_HIDE_TV_DELAY_MS - CONTROLS_HIDE_DELAY_MS - 1,
    )
    expect(hider.hidden()).toBe(false)

    vi.advanceTimersByTime(1)
    expect(hider.hidden()).toBe(true)
  })

  it('holds controls shown while disabled, sheet open, loading, error or notice, or a named hold', () => {
    const [enabled, setEnabled] = createSignal(true)
    const [sheetOpen, setSheetOpen] = createSignal(false)
    const [loading, setLoading] = createSignal(false)
    const [errorOrNotice, setErrorOrNotice] = createSignal(false)

    const { value: hider, dispose } = inRoot(() =>
      createStageControlsHider({
        enabled,
        playing: () => true,
        sheetOpen,
        loading,
        errorOrNotice,
      }),
    )
    disposers.push(dispose)

    const cases: Array<[string, (on: boolean) => void]> = [
      ['setting off', (on) => setEnabled(!on)],
      ['sheet open', setSheetOpen],
      ['loading', setLoading],
      ['error or notice', setErrorOrNotice],
      ['finger hold', (on) => hider.hold('finger', on)],
    ]

    for (const [label, setHold] of cases) {
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
      expect(hider.hidden(), `should hide before ${label}`).toBe(true)

      setHold(true)
      expect(hider.hidden(), `should wake on ${label}`).toBe(false)
      vi.advanceTimersByTime(10_000)
      expect(hider.hidden(), `should stay shown during ${label}`).toBe(false)

      setHold(false)
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS - 1)
      expect(hider.hidden(), `should wait full 4 s after ${label}`).toBe(false)
      vi.advanceTimersByTime(1)
      expect(hider.hidden(), `should hide again after ${label}`).toBe(true)
    }
  })

  it('restarts the idle countdown when wake() is called', () => {
    const { value: hider, dispose } = inRoot(() =>
      createStageControlsHider({ playing: () => true }),
    )
    disposers.push(dispose)

    vi.advanceTimersByTime(3000)
    expect(hider.hidden()).toBe(false)

    hider.wake()
    vi.advanceTimersByTime(3000)
    expect(hider.hidden()).toBe(false)

    vi.advanceTimersByTime(1000)
    expect(hider.hidden()).toBe(true)

    hider.wake()
    expect(hider.hidden()).toBe(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)
  })

  it('stops timers cleanly when disposed', () => {
    const { value: hider, dispose } = inRoot(() =>
      createStageControlsHider({ playing: () => true }),
    )
    dispose()
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(hider.hidden()).toBe(false)
  })
})

describe('bindStage interaction rules', () => {
  const disposers: Array<() => void> = []

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    while (disposers.length > 0) disposers.pop()?.()
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('holds while a finger is down and eats clicks on non-stay elements when waking', () => {
    const stage = document.createElement('div')
    const line = document.createElement('button')
    line.textContent = 'First lyric line'
    const onLineClick = vi.fn()
    line.addEventListener('click', onLineClick)
    stage.appendChild(line)
    document.body.appendChild(stage)

    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({ playing: () => true })
      const unbind = h.bindStage(stage)
      disposers.push(unbind)
      return h
    })
    disposers.push(dispose)

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    // Finger lands on a lyric line while hidden.
    line.dispatchEvent(pointerEvent('pointerdown', { pointerId: 7 }))
    expect(hider.hidden()).toBe(false)
    expect(hider.hasHold('finger')).toBe(true)

    // Holding the finger down past 4 s keeps controls visible.
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(hider.hidden()).toBe(false)

    // Lifting finger releases the hold, and the resulting click is eaten.
    window.dispatchEvent(pointerEvent('pointerup', { pointerId: 7 }))
    expect(hider.hasHold('finger')).toBe(false)
    line.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    )
    expect(onLineClick).not.toHaveBeenCalled()

    // A second tap while controls are visible reaches the lyric line normally.
    line.dispatchEvent(pointerEvent('pointerdown', { pointerId: 8 }))
    window.dispatchEvent(pointerEvent('pointerup', { pointerId: 8 }))
    line.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    )
    expect(onLineClick).toHaveBeenCalledTimes(1)
  })

  it('lets visible stay controls fire immediately even while hidden', () => {
    const stage = document.createElement('div')
    const nextBtn = document.createElement('button')
    nextBtn.setAttribute(CONTROLS_STAY_ATTR, '')
    const icon = document.createElement('span')
    nextBtn.appendChild(icon)
    const onNext = vi.fn()
    nextBtn.addEventListener('click', onNext)
    stage.appendChild(nextBtn)
    document.body.appendChild(stage)

    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({ playing: () => true })
      disposers.push(h.bindStage(stage))
      return h
    })
    disposers.push(dispose)

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    // Tapping an inner icon inside a stay button wakes AND fires click at once.
    icon.dispatchEvent(pointerEvent('pointerdown', { pointerId: 2 }))
    window.dispatchEvent(pointerEvent('pointerup', { pointerId: 2 }))
    icon.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    )

    expect(hider.hidden()).toBe(false)
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['mouse', 1],
    ['touch', 0],
    ['pen', 0],
  ])(
    'a control that stays for a mouse gets the click of a %s %i times',
    (pointerType, times) => {
      const stage = document.createElement('div')
      const play = document.createElement('button')
      play.setAttribute(CONTROLS_STAY_ATTR, 'mouse')
      const onPlay = vi.fn()
      play.addEventListener('click', onPlay)
      stage.appendChild(play)
      document.body.appendChild(stage)

      const { value: hider, dispose } = inRoot(() => {
        const h = createStageControlsHider({ playing: () => true })
        disposers.push(h.bindStage(stage))
        return h
      })
      disposers.push(dispose)
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)

      play.dispatchEvent(pointerEvent('pointerdown', { pointerType }))
      window.dispatchEvent(pointerEvent('pointerup', { pointerType }))
      play.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      )

      expect(hider.hidden()).toBe(false)
      expect(onPlay).toHaveBeenCalledTimes(times)
    },
  )

  it.each([
    ["a screen reader's press", 0, 1],
    ["a mouse's", 0.5, 0],
  ])(
    'in Chrome on a computer %s on a control that is away reaches it or not',
    (_, pressure, times) => {
      const agent = vi
        .spyOn(navigator, 'userAgent', 'get')
        .mockReturnValue(WINDOWS)
      disposers.push(() => agent.mockRestore())
      const { goes, hider } = stageOf(false)
      const onNext = vi.fn()
      goes.addEventListener('click', onNext)
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
      expect(hider.hidden()).toBe(true)

      const press = { pointerType: 'mouse', width: 1, height: 1, pressure }
      goes.dispatchEvent(pointerEvent('pointerdown', press))
      window.dispatchEvent(pointerEvent('pointerup', press))
      goes.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }),
      )

      expect(onNext).toHaveBeenCalledTimes(times)
      expect(hider.hidden()).toBe(false)
    },
  )

  it('on a TV, the first arrow or Enter wakes without moving focus, while Space and MediaPlayPause pass through', () => {
    const stage = document.createElement('div')
    const playBtn = document.createElement('button')
    playBtn.setAttribute(CONTROLS_STAY_ATTR, '')
    stage.appendChild(playBtn)
    document.body.appendChild(stage)
    playBtn.focus()

    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({
        playing: () => true,
        tv: () => true,
      })
      disposers.push(h.bindStage(stage))
      return h
    })
    disposers.push(dispose)

    const windowDown = vi.fn()
    window.addEventListener('keydown', windowDown)

    // Hide after 5 s on TV.
    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    // First ArrowDown while hidden: swallowed, controls wake, focus untouched.
    const arrow = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    })
    playBtn.dispatchEvent(arrow)
    expect(arrow.defaultPrevented).toBe(true)
    expect(windowDown).not.toHaveBeenCalled()
    expect(hider.hidden()).toBe(false)
    expect(document.activeElement).toBe(playBtn)

    // Hide again; Enter (TV OK) only wakes and keeps focus.
    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
    expect(hider.hidden()).toBe(true)
    const ok = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    })
    playBtn.dispatchEvent(ok)
    expect(ok.defaultPrevented).toBe(true)
    expect(windowDown).not.toHaveBeenCalled()
    expect(hider.hidden()).toBe(false)
    expect(document.activeElement).toBe(playBtn)

    // Hide again; Space passes through immediately and wakes controls.
    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
    expect(hider.hidden()).toBe(true)
    const space = new KeyboardEvent('keydown', {
      key: ' ',
      code: 'Space',
      bubbles: true,
      cancelable: true,
    })
    playBtn.dispatchEvent(space)
    expect(space.defaultPrevented).toBe(false)
    expect(windowDown).toHaveBeenCalledTimes(1)
    expect(hider.hidden()).toBe(false)

    // Hide again; MediaPlayPause passes through immediately and wakes controls.
    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)
    expect(hider.hidden()).toBe(true)
    const media = new KeyboardEvent('keydown', {
      key: 'MediaPlayPause',
      bubbles: true,
      cancelable: true,
    })
    playBtn.dispatchEvent(media)
    expect(media.defaultPrevented).toBe(false)
    expect(windowDown).toHaveBeenCalledTimes(2)
    expect(hider.hidden()).toBe(false)

    window.removeEventListener('keydown', windowDown)
  })

  /** A stage with a control that stays and one that goes, and its hider. */
  function stageOf(tv: boolean): {
    stage: HTMLElement
    stays: HTMLButtonElement
    goes: HTMLButtonElement
    hider: ReturnType<typeof createStageControlsHider>
  } {
    const stage = document.createElement('div')
    const stays = document.createElement('button')
    stays.setAttribute(CONTROLS_STAY_ATTR, '')
    const goes = document.createElement('button')
    stage.append(stays, goes)
    document.body.appendChild(stage)
    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({
        playing: () => true,
        tv: () => tv,
      })
      disposers.push(h.bindStage(stage))
      return h
    })
    disposers.push(dispose)
    return { stage, stays, goes, hider }
  }

  function press(
    target: EventTarget,
    key: string,
    init: KeyboardEventInit = {},
  ): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    })
    target.dispatchEvent(event)
    return event
  }

  it('on a TV, a held arrow that woke the controls moves nothing until it is let go', () => {
    const { stays, hider } = stageOf(true)
    stays.focus()
    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS)

    expect(press(stays, 'ArrowRight').defaultPrevented).toBe(true)
    expect(hider.hidden()).toBe(false)
    expect(press(stays, 'ArrowRight', { repeat: true }).defaultPrevented).toBe(
      true,
    )

    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight' }))
    expect(press(stays, 'ArrowRight').defaultPrevented).toBe(false)
  })

  it('on a computer, keys wake the controls and do their work', () => {
    const { stage, stays, hider } = stageOf(false)
    stays.focus()

    for (const key of ['ArrowRight', 'Enter', 'Home', 'm']) {
      vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
      expect(hider.hidden()).toBe(true)
      expect(press(stays, key).defaultPrevented).toBe(false)
      expect(hider.hidden()).toBe(false)
    }

    // A chord's first key and the volume ask for nothing.
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    press(stage, 'Control')
    press(stage, 'AudioVolumeUp')
    expect(hider.hidden()).toBe(true)
  })

  it('on a computer, Enter on a control nobody can see only brings it back', () => {
    const { goes, hider } = stageOf(false)
    goes.focus()
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    expect(press(goes, 'Enter').defaultPrevented).toBe(true)
    expect(hider.hidden()).toBe(false)
    expect(press(goes, 'Enter').defaultPrevented).toBe(false)
  })

  it('a scroll that wakes the controls leaves the next click alone', () => {
    const { goes, hider } = stageOf(false)
    const onClick = vi.fn()
    goes.addEventListener('click', onClick)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)

    goes.dispatchEvent(pointerEvent('pointerdown'))
    window.dispatchEvent(pointerEvent('pointercancel'))
    expect(hider.hidden()).toBe(false)
    goes.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('shows the controls on the way back to the page', () => {
    const { hider } = stageOf(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(hider.hidden()).toBe(false)
  })

  it("lets TalkBack's tap on a hidden control through, and stays shown after it", () => {
    const agent = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue('Mozilla/5.0 (Linux; Android 15; Pixel 9)')
    const { goes, hider } = stageOf(false)
    const onClick = vi.fn()
    goes.addEventListener('click', onClick)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    const tap = pointerEvent('pointerdown', {
      pointerType: 'mouse',
      width: 1,
      height: 1,
      pressure: 0,
    })
    goes.dispatchEvent(tap)
    window.dispatchEvent(pointerEvent('pointerup'))
    goes.click()
    agent.mockRestore()

    expect(onClick).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 3)
    expect(hider.hidden()).toBe(false)
  })

  it("lets VoiceOver's tap on a hidden control through: a press of no size", () => {
    const { goes, hider } = stageOf(false)
    const onClick = vi.fn()
    goes.addEventListener('click', onClick)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    const tap = pointerEvent('pointerdown', {
      width: 0,
      height: 0,
      pressure: 0,
    })
    goes.dispatchEvent(tap)
    window.dispatchEvent(pointerEvent('pointerup'))
    goes.click()

    expect(onClick).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 3)
    expect(hider.hidden()).toBe(false)
  })

  it('swallows no later click when the window goes in the middle of a touch', () => {
    const { goes, hider } = stageOf(false)
    const onClick = vi.fn()
    goes.addEventListener('click', onClick)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    goes.dispatchEvent(pointerEvent('pointerdown'))
    window.dispatchEvent(new Event('blur'))

    goes.click()

    expect([onClick.mock.calls.length, hider.hidden()]).toEqual([1, false])
  })

  it("notices TalkBack by the press that starts the song, and lets go at a finger's touch", () => {
    const agent = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue('Mozilla/5.0 (Linux; Android 15; Pixel 9)')
    const page = document.createElement('div')
    document.body.append(page)
    const [playing, setPlaying] = createSignal(false)
    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({ playing })
      disposers.push(h.bindStage(page, { active: playing }))
      return h
    })
    disposers.push(dispose)

    const press = pointerEvent('pointerdown', {
      pointerType: 'mouse',
      width: 1,
      height: 1,
      pressure: 0,
    })
    page.dispatchEvent(press)
    window.dispatchEvent(pointerEvent('pointerup'))
    agent.mockRestore()
    setPlaying(true)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 3)
    expect(hider.hidden()).toBe(false)

    page.dispatchEvent(pointerEvent('pointerdown'))
    window.dispatchEvent(pointerEvent('pointerup'))
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)
  })

  it('wakes on mouse movement beyond the threshold and ignores sub-threshold jitter', () => {
    const stage = document.createElement('div')
    document.body.appendChild(stage)

    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({ playing: () => true })
      disposers.push(h.bindStage(stage))
      return h
    })
    disposers.push(dispose)

    // Establish initial mouse position.
    stage.dispatchEvent(
      pointerEvent('pointermove', {
        pointerType: 'mouse',
        clientX: 100,
        clientY: 100,
      }),
    )

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    // Tiny jitter does not wake.
    stage.dispatchEvent(
      pointerEvent('pointermove', {
        pointerType: 'mouse',
        clientX: 102,
        clientY: 102,
      }),
    )
    expect(hider.hidden()).toBe(true)

    // Deliberate move wakes.
    stage.dispatchEvent(
      pointerEvent('pointermove', {
        pointerType: 'mouse',
        clientX: 100 + POINTER_WAKE_MOVE_PX,
        clientY: 100,
      }),
    )
    expect(hider.hidden()).toBe(false)
  })

  it('wakes when keyboard focus moves into a stage control while hidden', () => {
    const stage = document.createElement('div')
    const btn = document.createElement('button')
    stage.appendChild(btn)
    document.body.appendChild(stage)

    const { value: hider, dispose } = inRoot(() => {
      const h = createStageControlsHider({ playing: () => true })
      disposers.push(h.bindStage(stage))
      return h
    })
    disposers.push(dispose)

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(hider.hidden()).toBe(true)

    btn.focus()
    expect(hider.hidden()).toBe(false)
  })

  it('removes every window listener when unbound', () => {
    const on = vi.spyOn(window, 'addEventListener')
    const off = vi.spyOn(window, 'removeEventListener')
    const { dispose } = inRoot(() => {
      const stage = document.createElement('div')
      document.body.appendChild(stage)
      const hider = createStageControlsHider({ playing: () => true })
      const unbind = hider.bindStage(stage)
      unbind()
    })
    dispose()
    const added = on.mock.calls.map(([type, fn]) => [type, fn])
    const removed = off.mock.calls.map(([type, fn]) => [type, fn])
    on.mockRestore()
    off.mockRestore()
    expect(added.length).toBeGreaterThan(0)
    expect(removed).toEqual(expect.arrayContaining(added))
  })
})

describe('isAssistiveClick', () => {
  it('recognises trusted zero-detail clicks without recent pointer or key echoes', () => {
    expect(
      isAssistiveClick(
        { isTrusted: true, detail: 0, timeStamp: 5000 },
        {
          lastPointerAt: Number.NEGATIVE_INFINITY,
          lastKeyAt: Number.NEGATIVE_INFINITY,
        },
      ),
    ).toBe(true)

    // Untrusted synthetic clicks (unit tests) are ignored.
    expect(
      isAssistiveClick(
        { isTrusted: false, detail: 0, timeStamp: 5000 },
        {
          lastPointerAt: Number.NEGATIVE_INFINITY,
          lastKeyAt: Number.NEGATIVE_INFINITY,
        },
      ),
    ).toBe(false)

    // Pointer clicks and echoes are ignored.
    expect(
      isAssistiveClick(
        { isTrusted: true, detail: 1, timeStamp: 5000 },
        {
          lastPointerAt: Number.NEGATIVE_INFINITY,
          lastKeyAt: Number.NEGATIVE_INFINITY,
        },
      ),
    ).toBe(false)
    expect(
      isAssistiveClick(
        { isTrusted: true, detail: 0, timeStamp: 5000 },
        {
          lastPointerAt: 5000 - ASSISTIVE_POINTER_ECHO_MS + 10,
          lastKeyAt: Number.NEGATIVE_INFINITY,
        },
      ),
    ).toBe(false)

    // Keyboard Enter/Space echoes are ignored.
    expect(
      isAssistiveClick(
        { isTrusted: true, detail: 0, timeStamp: 5000 },
        {
          lastPointerAt: Number.NEGATIVE_INFINITY,
          lastKeyAt: 5000 - ASSISTIVE_KEY_ECHO_MS + 10,
        },
      ),
    ).toBe(false)
  })
})

describe('isAssistivePointer', () => {
  const TALKBACK = { pointerType: 'mouse', width: 1, height: 1, pressure: 0 }
  const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9)'

  it("knows a screen reader's press in Chrome and Edge on a computer, and a mouse's there", () => {
    expect(isAssistivePointer(TALKBACK, WINDOWS)).toBe(true)
    expect(isAssistivePointer({ ...TALKBACK, pressure: 0.5 }, WINDOWS)).toBe(
      false,
    )
  })

  it("tells TalkBack's double tap from a finger, a mouse, and Safari's mouse", () => {
    expect(isAssistivePointer(TALKBACK, ANDROID)).toBe(true)
    expect(isAssistivePointer({ ...TALKBACK, pressure: 0.5 }, ANDROID)).toBe(
      false,
    )
    expect(
      isAssistivePointer(
        { pointerType: 'touch', width: 24, height: 24, pressure: 1 },
        ANDROID,
      ),
    ).toBe(false)
    expect(
      isAssistivePointer(
        TALKBACK,
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15',
      ),
    ).toBe(false)
  })
})
