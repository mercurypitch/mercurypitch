// ============================================================
// The host's choices for the song on the TV: what each tap tells the party
// ============================================================

import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicState, } from '../../../../../workers/party-worker/src/protocol'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { item, state } from './party.test-fixtures'
import { setLine } from './party-state'
import { PartyTvControls } from './PartyTvControls'

let view: RenderedShell | null = null
let told: ClientMessage[] = []
const song = item('a')

const at = <T extends HTMLElement>(id: string): T | null =>
  document.querySelector<T>(`[data-testid="${id}"]`)
const choices = (): HTMLElement[] => [
  ...(at('party-layout')?.querySelectorAll<HTMLElement>('[role="radio"]') ??
    []),
]
const chosen = (): string | null | undefined =>
  choices().find((each) => each.getAttribute('aria-checked') === 'true')
    ?.textContent

/** The controls, with the room's next word in hand. */
function show(over: Partial<PublicState>): (next: typeof over) => void {
  const [now, setNow] = createSignal(state({ current: song, ...over }))
  view = renderShell(() => <PartyTvControls party={now()} song={song} />)
  return (next) => setNow(state({ current: song, ...next }))
}

function theSlider(): HTMLInputElement {
  const slider = at<HTMLInputElement>('party-original-level')
  if (slider === null) throw new Error('no slider')
  return slider
}

function drag(level: number): void {
  const slider = theSlider()
  slider.value = String(level)
  slider.dispatchEvent(new InputEvent('input', { bubbles: true }))
}
const place = (): string | undefined =>
  at<HTMLInputElement>('party-original-level')?.value

beforeEach(() => {
  vi.useFakeTimers()
  told = []
  setLine((message) => {
    told.push(message)
    return true
  })
})

afterEach(() => {
  view?.unmount()
  view = null
  setLine(null)
  vi.useRealTimers()
})

describe('what the TV gives its room to', () => {
  it('is set for this song, and for every song with a second tap', () => {
    const says = show({})
    expect(chosen()).toBe('Both')
    expect(at('party-layout-keep')).toBeNull()

    choices()[1]?.click()
    expect(told).toEqual([
      { t: 'layout', layout: 'big-lyrics', scope: 'song', itemId: 'a' },
    ])

    says({ layout: { party: 'both', song: 'big-lyrics' } })
    expect(chosen()).toBe('Big lyrics')
    at('party-layout-keep')?.click()
    expect(told.at(-1)).toEqual({
      t: 'layout',
      layout: 'big-lyrics',
      scope: 'party',
    })

    says({ layout: { party: 'big-lyrics' } })
    expect(chosen()).toBe('Big lyrics')
    expect(at('party-layout-keep')).toBeNull()
  })
})

describe('the original singer', () => {
  it('is offered once the TV has that voice, and switched on and off', () => {
    const says = show({ original: { on: false, level: 50, here: false } })
    expect(at('party-original')).toBeNull()

    says({ original: { on: false, level: 50, here: true } })
    expect(at('party-original-level')).toBeNull()
    at('party-original-switch')?.click()
    expect(told).toEqual([{ t: 'original', on: true }])

    says({ original: { on: true, level: 50, here: true } })
    expect(at('party-original-switch')?.getAttribute('aria-checked')).toBe(
      'true',
    )
    at('party-original-switch')?.click()
    expect(told.at(-1)).toEqual({ t: 'original', on: false })
  })

  it('sends a drag a few times a second, and its last place always', () => {
    show({ original: { on: true, level: 50, here: true } })
    drag(60)
    drag(70)
    drag(80)
    expect(told).toEqual([])
    vi.advanceTimersByTime(250)
    expect(told).toEqual([{ t: 'original', level: 80 }])
    drag(70)
    drag(60)
    vi.advanceTimersByTime(250)
    expect(told.at(-1)).toEqual({ t: 'original', level: 60 })
    vi.advanceTimersByTime(1000)
    expect(told).toHaveLength(2)
  })

  it('stays under the finger while the room still says an earlier place', () => {
    const says = show({ original: { on: true, level: 50, here: true } })
    drag(60)
    drag(80)
    says({ original: { on: true, level: 60, here: true } })
    expect(place()).toBe('80')

    vi.advanceTimersByTime(2000)
    says({ original: { on: true, level: 30, here: true } })
    expect(place()).toBe('30')
  })

  it('sends the last place of a drag when the screen is left at once', () => {
    show({ original: { on: true, level: 50, here: true } })
    drag(60)
    drag(90)
    view?.unmount()
    view = null
    expect(told.at(-1)).toEqual({ t: 'original', level: 90 })
    vi.advanceTimersByTime(3000)
    expect(told).toHaveLength(1)
  })

  it('goes with its song in mid-drag, and its last place still counts', () => {
    const says = show({ original: { on: true, level: 50, here: true } })
    drag(80)
    says({ original: { on: true, level: 50, here: false } })
    expect(at('party-original')).toBeNull()
    expect(told).toEqual([{ t: 'original', level: 80 }])

    says({ original: { on: true, level: 80, here: true } })
    expect(place()).toBe('80')
  })

  it('goes back, and tells the room nothing, when the finger scrolls the page', () => {
    show({ original: { on: true, level: 50, here: true } })
    const slider = theSlider()
    slider.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    drag(30)
    slider.dispatchEvent(new Event('pointercancel', { bubbles: true }))
    expect(place()).toBe('50')
    vi.advanceTimersByTime(3000)
    expect(told).toEqual([])
  })
})
