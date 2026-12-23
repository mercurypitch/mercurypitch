// ============================================================
// Space-bar transport toggle tests — capture ownership + typing guard
// ============================================================

import { afterEach, describe, expect, it, vi } from 'vitest'
import { installSpacePlaybackToggle, isInsideOverlay, isTypingTarget, } from '@/lib/space-playback'

function pressSpace(
  target: HTMLElement,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    code: 'Space',
    key: ' ',
    bubbles: true,
    cancelable: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

describe('isTypingTarget', () => {
  it('keeps Space for text-entry and native selection surfaces', () => {
    const text = document.createElement('input')
    text.type = 'text'
    const search = document.createElement('input')
    search.type = 'search'
    const area = document.createElement('textarea')
    const select = document.createElement('select')
    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    const radio = document.createElement('input')
    radio.type = 'radio'
    const editable = document.createElement('div')
    Object.defineProperty(editable, 'isContentEditable', { value: true })
    for (const el of [text, search, area, select, checkbox, radio, editable]) {
      expect(isTypingTarget(el)).toBe(true)
    }
  })

  it('gives Space to the transport for non-text controls', () => {
    const button = document.createElement('button')
    const range = document.createElement('input')
    range.type = 'range'
    const div = document.createElement('div')
    for (const el of [button, range, div]) {
      expect(isTypingTarget(el)).toBe(false)
    }
    expect(isTypingTarget(null)).toBe(false)
  })
})

describe('isInsideOverlay', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('finds a control in a dialog, a menu or a listbox', () => {
    for (const role of ['dialog', 'alertdialog', 'menu', 'listbox']) {
      const overlay = document.createElement('div')
      overlay.setAttribute('role', role)
      const control = document.createElement('button')
      overlay.append(control)
      document.body.append(overlay)

      expect(isInsideOverlay(control)).toBe(true)
      expect(isInsideOverlay(overlay)).toBe(true)
    }
  })

  it("counts only what is over the transport's own full-screen stage", () => {
    const stage = document.createElement('div')
    stage.setAttribute('role', 'dialog')
    stage.id = 'stage'
    const play = document.createElement('button')
    const sheet = document.createElement('div')
    sheet.setAttribute('role', 'dialog')
    const close = document.createElement('button')
    sheet.append(close)
    stage.append(play, sheet)
    document.body.append(stage)

    expect(isInsideOverlay(play)).toBe(true)
    expect(isInsideOverlay(play, '#stage')).toBe(false)
    expect(isInsideOverlay(stage, '#stage')).toBe(false)
    expect(isInsideOverlay(close, '#stage')).toBe(true)
  })

  it('leaves the page, and a target that is not an element, to the page', () => {
    const group = document.createElement('div')
    group.setAttribute('role', 'group')
    const button = document.createElement('button')
    group.append(button)
    document.body.append(group)

    expect(isInsideOverlay(button)).toBe(false)
    expect(isInsideOverlay(document.body)).toBe(false)
    expect(isInsideOverlay(window)).toBe(false)
    expect(isInsideOverlay(null)).toBe(false)
  })
})

describe('installSpacePlaybackToggle', () => {
  let uninstall: (() => void) | null = null

  afterEach(() => {
    uninstall?.()
    uninstall = null
    document.body.innerHTML = ''
  })

  it('toggles on Space from a focused button and suppresses its activation', () => {
    const toggle = vi.fn()
    uninstall = installSpacePlaybackToggle({ toggle })
    const button = document.createElement('button')
    document.body.append(button)
    const event = pressSpace(button)
    expect(toggle).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })

  it('ignores typing targets, repeats and modifier chords', () => {
    const toggle = vi.fn()
    uninstall = installSpacePlaybackToggle({ toggle })
    const input = document.createElement('input')
    input.type = 'text'
    document.body.append(input)
    expect(pressSpace(input).defaultPrevented).toBe(false)
    pressSpace(document.body, { repeat: true })
    pressSpace(document.body, { ctrlKey: true })
    pressSpace(document.body, { metaKey: true })
    expect(toggle).not.toHaveBeenCalled()
  })

  it('preserves native Space activation for checkbox and radio inputs', () => {
    const toggle = vi.fn()
    uninstall = installSpacePlaybackToggle({ toggle })
    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    const radio = document.createElement('input')
    radio.type = 'radio'
    document.body.append(checkbox, radio)

    expect(pressSpace(checkbox).defaultPrevented).toBe(false)
    expect(pressSpace(radio).defaultPrevented).toBe(false)
    expect(toggle).not.toHaveBeenCalled()
  })

  it('swallows Space without toggling while the gate is closed', () => {
    const toggle = vi.fn()
    uninstall = installSpacePlaybackToggle({ toggle, enabled: () => false })
    const event = pressSpace(document.body)
    expect(event.defaultPrevented).toBe(true)
    expect(toggle).not.toHaveBeenCalled()
  })

  it('yields Space untouched while another surface owns the key', () => {
    const toggle = vi.fn()
    uninstall = installSpacePlaybackToggle({
      toggle,
      ownsSpace: () => false,
    })
    const button = document.createElement('button')
    document.body.append(button)
    const event = pressSpace(button)

    expect(event.defaultPrevented).toBe(false)
    expect(toggle).not.toHaveBeenCalled()
  })

  it('runs in the capture phase so bubble-phase widgets cannot steal the key', () => {
    const toggle = vi.fn()
    uninstall = installSpacePlaybackToggle({ toggle })
    const widget = document.createElement('div')
    document.body.append(widget)
    widget.addEventListener('keydown', (event) => event.stopPropagation())
    pressSpace(widget)
    expect(toggle).toHaveBeenCalledTimes(1)
  })

  it('stops listening after uninstall', () => {
    const toggle = vi.fn()
    const remove = installSpacePlaybackToggle({ toggle })
    remove()
    pressSpace(document.body)
    expect(toggle).not.toHaveBeenCalled()
  })
})
