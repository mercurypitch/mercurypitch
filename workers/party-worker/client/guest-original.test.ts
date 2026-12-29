// ============================================================
// Party guest vocals slider — smooth touch drag without DOM teardown
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicState } from '../src/protocol'
import { onSlide, onSlideEnd, onSlideStart, originalButton, originalSlider, resetOriginalState, showLevel, } from './guest-original'
import { phone } from './guest-state'

function makeParty(level: number, on = true): PublicState {
  return {
    code: 'ABCD2345',
    status: 'open',
    tvOnline: true,
    guests: [{ id: 'g1', name: 'Host', isHost: true, online: true }],
    current: null,
    queue: [],
    history: [],
    original: { here: true, on, level },
  } as unknown as PublicState
}

describe('guest-original slider and button', () => {
  let input: { value: string }
  let label: { textContent: string }
  let sent: ClientMessage[]

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(10_000)
    input = { value: '50' }
    label = { textContent: 'Vocals' }
    sent = []
    phone.guestId = 'g1'
    phone.party = makeParty(50, true)
    phone.send = (msg) => {
      sent.push(msg)
      return true
    }
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
    })
    vi.stubGlobal('document', {
      getElementById: (id: string) =>
        id === 'original-level'
          ? input
          : id === 'original-label'
            ? label
            : null,
    })
    resetOriginalState()
  })

  afterEach(() => {
    resetOriginalState()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    phone.party = null
    phone.guestId = null
  })

  it('keeps originalButton markup invariant across level changes so #original-level survives room broadcasts', () => {
    const at20 = originalButton(makeParty(20, true))
    const at80 = originalButton(makeParty(80, true))
    expect(at20).toBe(at80)
    expect(at20).toContain('id="original-label"')
    expect(originalSlider(makeParty(20, true))).toBe(
      originalSlider(makeParty(80, true)),
    )
  })

  it('updates #original-label and slider value from room state when idle', () => {
    phone.party = makeParty(35, true)
    showLevel()
    expect(input.value).toBe('35')
    expect(label.textContent).toBe('Vocals 35%')

    phone.party = makeParty(35, false)
    vi.stubGlobal('document', {
      getElementById: (id: string) => (id === 'original-label' ? label : null),
    })
    showLevel()
    expect(label.textContent).toBe('Vocals')
  })

  it('protects continuous dragging across >1s against stale room echoes and flushes immediately on release', () => {
    showLevel()
    onSlideStart({ target: input, type: 'pointerdown' } as unknown as Event)

    // First drag move sends immediately and updates label live.
    input.value = '60'
    onSlide({ target: input, type: 'input' } as unknown as Event)
    expect(sent).toEqual([{ t: 'original', level: 60 }])
    expect(label.textContent).toBe('Vocals 60%')

    // Drag continues well past OWN_MS (1000 ms) while stale room state arrives.
    vi.advanceTimersByTime(1500)
    input.value = '85'
    onSlide({ target: input, type: 'input' } as unknown as Event)
    phone.party = makeParty(60, true)
    showLevel()
    expect(input.value).toBe('85')
    expect(label.textContent).toBe('Vocals 85%')

    // Another move within the 250 ms throttle window is flushed immediately on release.
    vi.advanceTimersByTime(80)
    input.value = '95'
    onSlide({ target: input, type: 'input' } as unknown as Event)
    expect(sent).toEqual([
      { t: 'original', level: 60 },
      { t: 'original', level: 85 },
    ])

    onSlideEnd({ target: input, type: 'pointerup' } as unknown as Event)
    expect(sent).toEqual([
      { t: 'original', level: 60 },
      { t: 'original', level: 85 },
      { t: 'original', level: 95 },
    ])
  })
})
