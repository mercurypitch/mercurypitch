// ============================================================
// NoticePill: one notice at a time, merged unlocks, tap and swipe
// ============================================================
//
// The native shell's pill, and a room's on the web: there it sits under the
// room's bar, and under the native shell's pill a room's bar is nothing to it.

import { render } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setTabCoveredByShell } from '@/stores/native-shell-store'
import type { UnlockItem } from '@/stores/notifications-store'
import { notifications, onUnlockShown, presentNoticesInPill, resetNotifications, setNotificationPresenter, showActionNotification, showNotification, } from '@/stores/notifications-store'
import { NoticePill } from './NoticePill'

const STEADY: UnlockItem = { kind: 'badge', name: 'Steady Hold', icon: 'leaf' }
const ECHO: UnlockItem = { kind: 'badge', name: 'Echo Ace', icon: 'star' }

function grant(item: UnlockItem): void {
  showNotification(`Badge unlocked: ${item.name}`, 'success', { unlock: item })
}

let unmount: (() => void) | null = null
let shown = 0
let stop: () => void = () => undefined

function mount(): HTMLElement {
  const rendered = render(() => <NoticePill />)
  unmount = rendered.unmount
  return rendered.container
}

const pill = (): HTMLElement | null =>
  document.querySelector('[data-testid="notice-pill"]')
const body = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-testid="notice-pill-body"]')!

function pointer(type: string, clientY: number): PointerEvent {
  const event = new Event(type, { bubbles: true }) as PointerEvent
  Object.defineProperty(event, 'clientY', { value: clientY })
  Object.defineProperty(event, 'pointerId', { value: 1 })
  return event
}

beforeEach(() => {
  vi.useFakeTimers()
  resetNotifications()
  setNotificationPresenter('pill')
  shown = 0
  stop = onUnlockShown(() => (shown += 1))
})

afterEach(() => {
  unmount?.()
  unmount = null
  stop()
  resetNotifications()
  vi.clearAllTimers()
  vi.useRealTimers()
})

describe('NoticePill', () => {
  it('draws nothing while there is no notice, and keeps its status region', () => {
    const container = mount()
    expect(pill()).toBeNull()
    expect(container.querySelector('[role="status"]')).not.toBeNull()
  })

  it('shows one notice at a time, the next when it goes', () => {
    mount()
    showNotification('Saved to your library', 'success')
    showNotification('You are offline', 'warning')
    expect(pill()?.textContent).toBe('Saved to your library')

    body().click()
    vi.advanceTimersByTime(200)
    expect(pill()?.textContent).toBe('You are offline')
    expect(pill()?.getAttribute('data-notice-type')).toBe('warning')
  })

  it('merges unlocks from the same moment, names on a second line', () => {
    mount()
    grant(STEADY)
    grant(ECHO)
    expect(
      document.querySelectorAll('[data-testid="notice-pill"]'),
    ).toHaveLength(1)
    expect(pill()?.getAttribute('data-unlock')).toBe('on')
    const names = document.querySelector('[data-testid="notice-pill-names"]')
    expect(names?.textContent).toBe('Steady Hold, Echo Ace')
    expect(body().textContent).toBe('2 new badgesSteady Hold, Echo Ace')
    // The first unlock's medallion leads the pill.
    expect(pill()?.querySelector('img')?.getAttribute('src')).toBe(
      '/badges/leaf.webp',
    )
    // One tap you can feel for the pill, not one per unlock merged into it.
    expect(shown).toBe(1)
  })

  it('names a single unlock and gives it no second line', () => {
    mount()
    grant(STEADY)
    expect(body().textContent).toBe('New badge: Steady Hold')
    expect(
      document.querySelector('[data-testid="notice-pill-names"]'),
    ).toBeNull()
  })

  it('is dismissed by a tap', () => {
    mount()
    showNotification('Saved', 'success')
    body().click()
    expect(notifications()).toHaveLength(0)
    expect(pill()?.classList.contains('is-leaving')).toBe(true)
    vi.advanceTimersByTime(200)
    expect(pill()).toBeNull()
  })

  it('is dismissed by a swipe up, and a short drag springs back', () => {
    mount()
    showNotification('Saved', 'success')

    body().dispatchEvent(pointer('pointerdown', 100))
    body().dispatchEvent(pointer('pointermove', 90))
    body().dispatchEvent(pointer('pointerup', 90))
    expect(notifications()).toHaveLength(1)

    body().dispatchEvent(pointer('pointerdown', 100))
    body().dispatchEvent(pointer('pointermove', 60))
    body().dispatchEvent(pointer('pointerup', 60))
    expect(notifications()).toHaveLength(0)
  })

  it('a short drag sends no click to what stood behind the words', () => {
    mount()
    showNotification('Saved', 'success')
    const lift = (): boolean => {
      const end = new Event('touchend', { bubbles: true, cancelable: true })
      body().dispatchEvent(end)
      return end.defaultPrevented
    }

    body().dispatchEvent(pointer('pointerdown', 100))
    body().dispatchEvent(pointer('pointermove', 88))
    expect(lift()).toBe(true)
    body().dispatchEvent(pointer('pointerup', 88))

    // A tap is still one.
    body().dispatchEvent(pointer('pointerdown', 100))
    body().dispatchEvent(pointer('pointermove', 97))
    expect(lift()).toBe(false)
  })

  it('a swipe does not also count as a tap on the next notice', () => {
    mount()
    showNotification('One', 'info')
    showNotification('Two', 'info')
    body().dispatchEvent(pointer('pointerdown', 100))
    body().dispatchEvent(pointer('pointermove', 50))
    body().dispatchEvent(pointer('pointerup', 50))
    // The click a browser sends after the drag lands on the pill's body.
    body().click()
    vi.advanceTimersByTime(200)
    expect(notifications().map((n) => n.message)).toEqual(['Two'])
  })

  it('keeps an action as a 44 px button that acts and dismisses', () => {
    mount()
    const onClick = vi.fn()
    showActionNotification('New to Piano?', 'info', {
      label: 'Start tour',
      onClick,
    })
    const action = document.querySelector<HTMLButtonElement>(
      '[data-testid="notice-pill-action"]',
    )!
    expect(action.textContent).toBe('Start tour')
    expect(action.classList.contains('mp-notice-pill__action')).toBe(true)
    action.click()
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(notifications()).toHaveLength(0)
  })

  it('makes an error an alert, and anything else part of the status region', () => {
    mount()
    showNotification('Could not save', 'error')
    expect(pill()?.getAttribute('role')).toBe('alert')
    body().click()
    vi.advanceTimersByTime(200)
    showNotification('Saved', 'success')
    expect(pill()?.getAttribute('role')).toBeNull()
    expect(pill()?.closest('[role="status"]')).not.toBeNull()
  })
})

describe("NoticePill's place", () => {
  /** A room's bar on the web, 56 px tall under no notch. */
  let bar: HTMLElement
  let release: () => void = () => undefined

  beforeEach(() => {
    bar = document.createElement('div')
    document.body.appendChild(bar)
    // jsdom lays nothing out: the window's safe area, and the bar, are told.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        const box = (top: number, bottom: number) =>
          ({ top, bottom, left: 0, right: 390, width: 390 }) as DOMRect
        if (this === bar) return box(0, 56)
        if (this.classList.contains('mp-notice-safe')) return box(0, 844)
        return { top: 0, bottom: 0, left: 0, right: 0 } as DOMRect
      },
    )
  })

  afterEach(() => {
    release()
    release = () => undefined
    bar.remove()
    vi.restoreAllMocks()
  })

  /** Where the pill was put, once it has measured the screen. */
  function placedTop(): string | undefined {
    vi.advanceTimersByTime(300)
    return pill()?.style.top
  }

  it("sits under a room's bar while the room holds it", () => {
    setNotificationPresenter('toast')
    release = presentNoticesInPill(() => bar)
    mount()
    showNotification('Saved', 'success')

    expect(placedTop()).toBe('62px')
  })

  it('keeps clear of words a screen asks it to, as it does of a control', () => {
    // The alley's welcome on a first launch: its headline and subline from
    // the top of the screen down to 231 px, under no control a tap reaches.
    const welcome = document.createElement('div')
    welcome.setAttribute('data-no-pill', '')
    document.body.appendChild(welcome)
    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(
      function (this: Element) {
        if (this === welcome)
          return {
            top: 0,
            bottom: 231,
            left: 16,
            right: 316,
            width: 300,
            height: 231,
          } as DOMRect
        if (this.classList.contains('mp-notice-safe'))
          return {
            top: 0,
            bottom: 844,
            left: 0,
            right: 390,
            width: 390,
          } as DOMRect
        return { top: 0, bottom: 0, left: 0, right: 0 } as DOMRect
      },
    )
    mount()
    showNotification("You're offline.", 'warning')

    // Under its words, the clearance below them.
    expect(placedTop()).toBe('239px')
    welcome.remove()
  })

  it('pays no mind to those words while the shell has drawn a screen over them', () => {
    // The alley stays mounted under More or a pushed screen: its welcome is
    // out of sight there, and a notice sits under the status bar.
    const welcome = document.createElement('div')
    welcome.setAttribute('data-no-pill', '')
    document.body.appendChild(welcome)
    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(
      function (this: Element) {
        if (this === welcome)
          return {
            top: 0,
            bottom: 231,
            left: 16,
            right: 316,
            width: 300,
            height: 231,
          } as DOMRect
        if (this.classList.contains('mp-notice-safe'))
          return {
            top: 0,
            bottom: 844,
            left: 0,
            right: 390,
            width: 390,
          } as DOMRect
        return { top: 0, bottom: 0, left: 0, right: 0 } as DOMRect
      },
    )
    setTabCoveredByShell(true)
    try {
      mount()
      showNotification("You're offline.", 'warning')

      expect(placedTop()).toBe('6px')
    } finally {
      setTabCoveredByShell(false)
      welcome.remove()
    }
  })

  /**
   * Settings on a phone: Back in the header under a 47 px notch, then a list
   * of rows from edge to edge. The pill is as tall as `heightAt` says it is
   * at the width it was given, as a wrapping notice is.
   */
  function onSettings(heightAt: (width: number) => number): {
    remove: () => void
  } {
    const boxes = new Map<Element, DOMRect>()
    const button = (
      left: number,
      top: number,
      width: number,
      height: number,
    ) => {
      const el = document.createElement('button')
      document.body.appendChild(el)
      boxes.set(el, {
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
      } as DOMRect)
      return el
    }
    const drawn = [
      button(12, 51, 44, 44),
      ...Array.from({ length: 12 }, (_, row) =>
        button(16, 111 + row * 60, 358, 56),
      ),
    ]
    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(
      function (this: Element) {
        if (this.classList.contains('mp-notice-safe'))
          return {
            top: 47,
            bottom: 810,
            left: 0,
            right: 390,
            width: 390,
          } as DOMRect
        return (
          boxes.get(this) ??
          ({ top: 0, bottom: 0, left: 0, right: 0 } as DOMRect)
        )
      },
    )
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        const width = Number.parseFloat(this.style.width)
        return heightAt(Number.isNaN(width) ? 366 : width)
      },
    )
    vi.stubGlobal('innerWidth', 390)
    vi.stubGlobal('innerHeight', 844)
    return {
      remove: () => {
        for (const el of drawn) el.remove()
        vi.unstubAllGlobals()
      },
    }
  }

  function raiseReady(): void {
    showActionNotification('Harbor Lights is ready to sing.', 'success', {
      label: 'Open',
      onClick: () => undefined,
    })
  }

  it('sits beside Back with its button, never over it', () => {
    // Its button fits beside the words from 300 px, and takes a line of its
    // own under that: between Back and Back's own width at the other side.
    const screen = onSettings((width) => (width >= 300 ? 54 : 98))
    try {
      mount()
      raiseReady()

      expect(placedTop()).toBe('53px')
      expect(pill()?.style.left).toBe('64px')
      expect(pill()?.style.width).toBe('314px')
      // On nothing a tap could reach, so it keeps its taps and its swipe.
      expect(pill()?.classList.contains('mp-notice-pill--over')).toBe(false)
    } finally {
      screen.remove()
    }
  })

  it('lets a tap on its words through to the row it is on, and keeps its button', () => {
    const sheet = document.createElement('style')
    sheet.textContent = readFileSync(
      resolve('src/components/notice-pill/notice-pill.css'),
      'utf8',
    )
    document.head.appendChild(sheet)
    const screen = onSettings(() => 98)
    try {
      mount()
      raiseReady()

      expect(placedTop()).toBe('53px')
      expect(pill()?.style.left).toBe('64px')
      expect(pill()?.classList.contains('mp-notice-pill--over')).toBe(true)
      const taps = (testId: string) =>
        window.getComputedStyle(
          document.querySelector(`[data-testid="${testId}"]`)!,
        ).pointerEvents
      expect(taps('notice-pill')).toBe('none')
      expect(taps('notice-pill-body')).toBe('none')
      expect(taps('notice-pill-action')).toBe('auto')

      // Pressed, it is on its way out, and a second tap does nothing twice.
      document
        .querySelector<HTMLElement>('[data-testid="notice-pill-action"]')!
        .click()
      expect(pill()?.classList.contains('is-leaving')).toBe(true)
      expect(taps('notice-pill-action')).toBe('none')
    } finally {
      screen.remove()
      sheet.remove()
    }
  })

  it("sits under the status bar under the native shell's pill, a room or not", () => {
    release = presentNoticesInPill(() => bar)
    mount()
    showNotification('Saved', 'success')

    expect(placedTop()).toBe('6px')
  })
})
