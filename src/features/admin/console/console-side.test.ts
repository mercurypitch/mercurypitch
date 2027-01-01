// How the Content Studio's side stands, by width, pointer and what was picked.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConsoleLayout, SideChoice, SideView } from './console-side'
import { createConsoleSide, foldedChoice, isFoldKey, isTyping, shownChoice, SIDE_CHOICE_KEY, sideView, } from './console-side'

interface Screen {
  width: number
  hover?: boolean
  /** A phone on its side. */
  lying?: boolean
}

/** Answers the side's own media queries for a made-up screen that can change. */
function stubScreen(first: Screen): (next: Screen) => void {
  let screen = first
  const lists: { query: string; told: (() => void)[] }[] = []
  const matches = (query: string): boolean =>
    query.split(', ').some((part) => {
      if (part.includes('orientation')) return screen.lying === true
      if (part === '(hover: none)') return screen.hover === false
      const max = /max-width: (\d+)px/.exec(part)
      if (max !== null) return screen.width <= Number(max[1])
      const min = /min-width: (\d+)px/.exec(part)
      if (min !== null) return screen.width >= Number(min[1])
      throw new Error(`unexpected query ${part}`)
    })
  vi.stubGlobal('matchMedia', (query: string) => {
    const list = { query, told: [] as (() => void)[] }
    lists.push(list)
    return {
      get matches() {
        return matches(query)
      },
      addEventListener: (_: string, tell: () => void) => list.told.push(tell),
      removeEventListener: () => {},
    }
  })
  return (next) => {
    screen = next
    for (const { told } of lists) for (const tell of told) tell()
  }
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.unstubAllGlobals())

describe('sideView', () => {
  it.each<[ConsoleLayout, SideChoice, boolean, SideView]>([
    ['pc', 'auto', true, 'names'],
    ['pc', 'auto', false, 'icons'],
    ['pc', 'names', false, 'names'],
    ['pc', 'icons', true, 'icons'],
    ['pc', 'hidden', true, 'hidden'],
    ['tablet', 'auto', false, 'captions'],
    ['tablet', 'names', false, 'captions'],
    ['tablet', 'icons', false, 'captions'],
    ['tablet', 'hidden', false, 'hidden'],
    ['phone', 'auto', false, 'sheet'],
    ['phone', 'hidden', false, 'sheet'],
  ])('on a %s with %s picked, names fitting %s: %s', (l, c, fit, view) => {
    expect(sideView(l, c, fit)).toBe(view)
  })
})

describe('the [ key', () => {
  it.each<[SideView, ConsoleLayout, SideChoice | null]>([
    ['names', 'pc', 'icons'],
    ['icons', 'pc', 'names'],
    ['hidden', 'pc', 'names'],
    ['captions', 'tablet', 'hidden'],
    ['hidden', 'tablet', 'auto'],
    ['sheet', 'phone', null],
  ])('turns %s on a %s into %s', (view, layout, next) => {
    expect(foldedChoice(view, layout)).toBe(next)
  })

  it('brings a hidden side back on a tablet without deciding for a PC', () => {
    expect(sideView('pc', shownChoice('tablet'), false)).toBe('icons')
    expect(sideView('tablet', shownChoice('tablet'), false)).toBe('captions')
  })

  it.each<[string, KeyboardEventInit, boolean]>([
    ['the bare key', { key: '[' }, true],
    ['AltGr on Linux', { key: '[', modifierAltGraph: true }, true],
    ['AltGr on Windows', { key: '[', ctrlKey: true, altKey: true }, true],
    ['Option on a Mac', { key: '[', altKey: true }, true],
    ['Ctrl+[', { key: '[', ctrlKey: true }, false],
    ['Cmd+[, which goes back', { key: '[', metaKey: true }, false],
    ['a key held down', { key: '[', repeat: true }, false],
    ['another key', { key: ']' }, false],
  ])('%s folds: %s', (_name, init, folds) => {
    expect(isFoldKey(new KeyboardEvent('keydown', init))).toBe(folds)
  })

  it('belongs to the words somebody is typing', () => {
    document.body.innerHTML =
      '<input id="a"><textarea id="b"></textarea><select id="c"></select>' +
      '<div contenteditable="true"><b id="d"></b></div>' +
      '<div contenteditable="false"><b id="e"></b></div><button id="f"></button>'
    const typing = (id: string): boolean =>
      isTyping(document.getElementById(id))

    expect(['a', 'b', 'c', 'd'].map(typing)).toEqual([true, true, true, true])
    expect(['e', 'f'].map(typing)).toEqual([false, false])
    expect(isTyping(null)).toBe(false)
  })
})

describe('createConsoleSide', () => {
  const open = () =>
    createRoot((dispose) => ({ dispose, side: createConsoleSide() }))

  it.each<[Screen, ConsoleLayout, SideView]>([
    [{ width: 1920 }, 'pc', 'names'],
    [{ width: 1440 }, 'pc', 'names'],
    [{ width: 1439 }, 'pc', 'icons'],
    [{ width: 1024 }, 'pc', 'icons'],
    [{ width: 1023 }, 'tablet', 'captions'],
    [{ width: 1366, hover: false }, 'tablet', 'captions'],
    [{ width: 768, hover: false }, 'tablet', 'captions'],
    [{ width: 767 }, 'phone', 'sheet'],
    [{ width: 390, hover: false }, 'phone', 'sheet'],
    [{ width: 844, hover: false, lying: true }, 'phone', 'sheet'],
  ])('%o is a %s and shows %s', (screen, layout, view) => {
    stubScreen(screen)
    const { side, dispose } = open()

    expect([side.layout(), side.view()]).toEqual([layout, view])
    dispose()
  })

  it.each<[SideChoice, SideView]>([
    ['names', 'names'],
    ['icons', 'icons'],
    ['hidden', 'hidden'],
  ])('remembers %s in this browser', (choice, view) => {
    stubScreen({ width: 1200 })
    const first = open()
    first.side.choose(choice)
    first.dispose()

    const second = open()
    expect(second.side.view()).toBe(view)
    second.dispose()
  })

  it('starts as if nothing was picked when the stored word is not one of its own', () => {
    stubScreen({ width: 1200 })
    localStorage.setItem(SIDE_CHOICE_KEY, 'sideways')
    const { side, dispose } = open()

    expect(side.view()).toBe('icons')
    dispose()
  })

  it('lies over the page only while it is hidden, and not after a turn', () => {
    const resize = stubScreen({ width: 1200 })
    const { side, dispose } = open()
    side.setOver('press')
    expect(side.over()).toBeNull()

    side.choose('hidden')
    side.setOver('press')
    expect(side.over()).toBe('press')

    resize({ width: 390, hover: false })
    expect([side.view(), side.over()]).toEqual(['sheet', null])
    resize({ width: 1200 })
    expect([side.view(), side.over()]).toEqual(['hidden', null])
    dispose()
  })
})
