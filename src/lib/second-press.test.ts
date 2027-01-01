// A quick second press is dropped only where the button pressed before it no longer stands.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ignoreSecondPress, pressedButton } from '@/lib/second-press'

let dialog: HTMLElement
/** What stands at a point, which jsdom has no idea of. */
let under: Element | null
const pressed = vi.fn()

function button(name: string, onPress?: () => void): HTMLButtonElement {
  const element = document.createElement('button')
  element.innerHTML = `<span>${name}</span>`
  element.addEventListener('click', () => {
    pressed(element.textContent)
    onPress?.()
  })
  return element
}

/** A press as a mouse or a finger makes it: with a place and a time. */
function press(element: Element, at: number, x = 200, y = 300, detail = 1) {
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    detail,
  })
  Object.defineProperty(event, 'timeStamp', { value: at })
  under = element
  element.dispatchEvent(event)
  return event
}

/** Prepare goes with its press, and Cancel comes up in its place. */
function start(x = 200, y = 300, detail = 1) {
  const cancel = button('Cancel')
  const prepare = button('Prepare', () => prepare.replaceWith(cancel))
  dialog.append(prepare)
  press(prepare.firstElementChild!, 1000, x, y, detail)
  under = cancel
  return cancel
}

beforeEach(() => {
  pressed.mockClear()
  under = null
  document.elementFromPoint = () => under
  dialog = document.createElement('div')
  document.body.append(dialog)
  ignoreSecondPress(dialog, undefined)
})
afterEach(() => {
  document.body.replaceChildren()
  Reflect.deleteProperty(document, 'elementFromPoint')
})

describe('the second of two quick presses', () => {
  it('does nothing on what took the place of the button pressed first', () => {
    const second = press(start(), 1200, 210, 296)
    expect(second.defaultPrevented).toBe(true)
    expect(pressed.mock.calls).toEqual([['Prepare']])
  })

  it('does nothing on the ground beside the dialog, which would close it', () => {
    start()
    const close = vi.fn()
    dialog.addEventListener('click', close)
    press(dialog, 1200)
    expect(close).not.toHaveBeenCalled()
  })

  it('does nothing where the pressed button has moved away', () => {
    const local = button('Local')
    const file = button('Paper Moon Harbour.wav')
    dialog.append(file, local)
    press(local, 1000)
    press(file, 1200)
    expect(pressed.mock.calls).toEqual([['Local']])
  })

  it('does nothing on a button that has become another', () => {
    const access = button('Use Cloud', () => (access.textContent = 'Sign in'))
    dialog.append(access)
    press(access, 1000)
    press(access, 1300)
    expect(pressed.mock.calls).toEqual([['Use Cloud']])
  })

  it('does nothing when it was the first that opened the dialog', () => {
    const add = button('Add music')
    document.body.prepend(add)
    const close = vi.fn()
    dialog.addEventListener('click', close)
    const opening = press(add, 1000)
    ignoreSecondPress(dialog, opening)
    press(dialog, 1200)
    expect(close).not.toHaveBeenCalled()
    press(dialog, 1700)
    expect(close).toHaveBeenCalledOnce()
  })
})

describe('a press that is meant', () => {
  it.each([
    ['a moment later', 1700, 200],
    ['somewhere else', 1100, 340],
  ])('counts %s', (_where, at, x) => {
    press(start(), at, x)
    expect(pressed.mock.calls).toEqual([['Prepare'], ['Cancel']])
  })

  it('counts at the latest 0.6 s after the first, however often it was tried before', () => {
    const cancel = start()
    press(cancel, 1400)
    expect(pressed).toHaveBeenCalledTimes(1)
    press(cancel, 1800)
    expect(pressed).toHaveBeenLastCalledWith('Cancel')
  })

  it('counts sooner in a dialog that asks for a shorter time', () => {
    dialog = document.createElement('div')
    document.body.append(dialog)
    ignoreSecondPress(dialog, undefined, 400)
    const cancel = start()
    press(cancel, 1350)
    expect(pressed.mock.calls).toEqual([['Prepare']])
    press(cancel, 1450)
    expect(pressed.mock.calls).toEqual([['Prepare'], ['Cancel']])
  })

  it('counts from the keyboard, which has no place', () => {
    press(start(0, 0, 0), 1100, 0, 0, 0)
    expect(pressed.mock.calls).toEqual([['Prepare'], ['Cancel']])
  })

  it('counts on a button that is still there, however quick', () => {
    const local = button('Local')
    dialog.append(local)
    press(local, 1000)
    press(local, 1100)
    expect(pressed).toHaveBeenCalledTimes(2)
  })

  it('counts after a near miss, whatever changed there since', () => {
    const cancel = start()
    const number = document.createElement('p')
    dialog.append(number)
    press(number, 1700)
    number.textContent = '35%'
    press(cancel, 1900)
    expect(pressed).toHaveBeenLastCalledWith('Cancel')
  })
})

it('names the button, whichever part of it was hit', () => {
  const add = button('Add music')
  document.body.append(add)
  expect(pressedButton(press(add.firstElementChild!, 1000))).toBe(add)
  expect(pressedButton(press(dialog, 1000))).toBeNull()
  expect(pressedButton(undefined)).toBeNull()
})
