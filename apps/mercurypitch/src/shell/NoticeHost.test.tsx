// ============================================================
// NoticeHost: a message is a line in the slot of the screen on top
// ============================================================

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NoticeSlot } from '@/components/notice-pill/NoticeSlot'
import { onUnlockShown, resetNotifications, setNotificationPresenter, showActionNotification, showNotification, } from '@/stores/notifications-store'
import { NoticeHost } from './NoticeHost'

// The slots are the app's: on the website each of them is nothing.
const build = vi.hoisted(() => ({ native: true }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

const find = (id: string): HTMLElement | null =>
  document.querySelector(`[data-testid="${id}"]`)
const line = (): HTMLElement | null => find('notice-line')
const pill = (): HTMLElement | null => find('notice-pill')
const slotOf = (level: string): HTMLElement =>
  document.querySelector<HTMLElement>(`[data-notice-slot="${level}"]`)!
const taken = (level: string): string =>
  document.documentElement.style.getPropertyValue(`--notice-${level}`)

const mount = (screens: () => JSX.Element): void => {
  render(() => (
    <>
      {screens()}
      <NoticeHost />
    </>
  ))
}

/** What lies at every point of the screen; `undefined`: no hit-testing. */
let onTop: ((x: number, y: number) => Element | null) | undefined

beforeEach(() => {
  vi.useFakeTimers()
  resetNotifications()
  setNotificationPresenter('pill')
  onTop = undefined
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(30)
  Object.defineProperty(document, 'elementFromPoint', {
    configurable: true,
    get: () => onTop,
  })
})

afterEach(() => {
  cleanup()
  resetNotifications()
  setNotificationPresenter('toast')
  Reflect.deleteProperty(document, 'elementFromPoint')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.clearAllTimers()
  vi.useRealTimers()
})

it('has no slot on the website', () => {
  build.native = false
  mount(() => <NoticeSlot level="tab" />)
  build.native = true
  expect(document.querySelector('[data-notice-slot]')).toBeNull()
})

describe('where a message is drawn', () => {
  it('in the slot of the page, which is told what it takes', () => {
    mount(() => <NoticeSlot level="tab" />)
    expect(slotOf('tab').getAttribute('role')).toBe('status')
    expect(slotOf('tab').childElementCount).toBe(0)
    showNotification('Name saved', 'success')
    expect(slotOf('tab').contains(line())).toBe(true)
    expect(line()!.textContent).toBe('Name saved')
    expect(taken('tab')).toBe('30px')
    expect(pill()).toBeNull()
  })

  it('on the screen pushed over it, and back on the page once it goes', () => {
    const [pushed, setPushed] = createSignal(true)
    mount(() => (
      <>
        <NoticeSlot level="tab" />
        <Show when={pushed()}>
          <NoticeSlot level="pushed" />
        </Show>
      </>
    ))
    showNotification('Name saved', 'success')
    expect(slotOf('pushed').contains(line())).toBe(true)
    expect([taken('tab'), taken('pushed')]).toEqual(['', '30px'])
    setPushed(false)
    expect(slotOf('tab').contains(line())).toBe(true)
    expect([taken('tab'), taken('pushed')]).toEqual(['30px', ''])
  })

  it('not in a slot that is closed', () => {
    const [scrolled, setScrolled] = createSignal(false)
    mount(() => (
      <>
        <NoticeSlot level="tab" class="under-title" open={!scrolled()} />
        <NoticeSlot level="tab" class="top" open={scrolled()} />
      </>
    ))
    showNotification('Name saved', 'success')
    expect(line()!.closest('.under-title')).not.toBeNull()
    setScrolled(true)
    expect(line()!.closest('.top')).not.toBeNull()
  })

  it('as the pill, where no screen has a slot', () => {
    mount(() => <></>)
    showNotification('Name saved', 'success')
    expect(line()).toBeNull()
    expect(pill()!.textContent).toBe('Name saved')
  })

  it('as the pill, where a dialog lies over the line, and the next is a line again', () => {
    const dialog = document.createElement('div')
    onTop = () => dialog
    mount(() => <NoticeSlot level="tab" />)
    showNotification('Name saved', 'success')
    vi.advanceTimersByTime(150)
    expect(line()).not.toBeNull()
    vi.advanceTimersByTime(150)
    expect(line()).toBeNull()
    expect(pill()!.textContent).toBe('Name saved')
    expect(taken('tab')).toBe('')
    onTop = () => find('notice-line-body')
    showNotification('Address copied', 'success')
    fireEvent.click(find('notice-pill-body')!)
    expect(line()!.textContent).toBe('Address copied')
    vi.advanceTimersByTime(600)
    expect(line()).not.toBeNull()
  })
})

describe('how it leaves', () => {
  it('by itself, and its room closes once it has faded', () => {
    mount(() => <NoticeSlot level="tab" />)
    showNotification('Name saved', 'success', { durationMs: 2000 })
    vi.advanceTimersByTime(2000)
    expect(line()!.classList.contains('is-leaving')).toBe(true)
    expect(taken('tab')).toBe('30px')
    vi.advanceTimersByTime(180)
    expect(line()).toBeNull()
    expect(slotOf('tab').childElementCount).toBe(0)
    expect(taken('tab')).toBe('')
  })

  it('by a tap on its words', () => {
    mount(() => <NoticeSlot level="tab" />)
    showNotification('Name saved', 'success')
    fireEvent.click(find('notice-line-body')!)
    vi.advanceTimersByTime(180)
    expect(line()).toBeNull()
  })

  it('by its button, which does what it says first', () => {
    const open = vi.fn()
    mount(() => <NoticeSlot level="tab" />)
    showActionNotification('The microphone is off', 'warning', {
      label: 'Open mic settings',
      onClick: open,
    })
    const button = find('notice-line-action')!
    expect(button.textContent).toBe('Open mic settings')
    fireEvent.click(button)
    vi.advanceTimersByTime(180)
    expect(open).toHaveBeenCalledTimes(1)
    expect(line()).toBeNull()
  })
})

describe('what it says', () => {
  it('two badges of one moment in one line, with their names, felt once', () => {
    const felt = vi.fn()
    const stop = onUnlockShown(felt)
    mount(() => <NoticeSlot level="tab" />)
    for (const [name, icon] of [
      ['First Victory', 'rocket'],
      ['High & Mighty', 'mic'],
    ])
      showNotification(`Badge unlocked: ${name}`, 'success', {
        unlock: { kind: 'badge', name, icon },
      })
    expect(line()!.textContent).toBe('2 new badgesFirst Victory, High & Mighty')
    expect(line()!.querySelector('img')!.getAttribute('src')).toContain(
      '/badges/',
    )
    expect(felt).toHaveBeenCalledTimes(1)
    stop()
  })

  it('an error is an alert', () => {
    mount(() => <NoticeSlot level="tab" />)
    showNotification('Could not save', 'error')
    expect(line()!.getAttribute('role')).toBe('alert')
  })
})
