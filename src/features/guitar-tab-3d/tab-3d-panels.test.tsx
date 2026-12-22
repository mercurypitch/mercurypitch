// ============================================================
// No panel over the 3D tab lies over another
// ============================================================
//
// The bar, the practice loop's panel, the score card, the input monitor and
// the dial were each pinned to the view at an offset of their own, while the
// bar's height is its content's. On a desktop the loop's panel lay over Play
// and most of the rail, the button that closes it among them; on a phone the
// percent of a finished run stood behind the bar. They stand in one grid now
// (guitar-practice.css), and a panel without a place in it would lie over
// another again. So every panel is drawn here, in both docks, and looked up
// in the stylesheet, which is read as text: jsdom lays nothing out.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readableCanvas } from '@/components/falling-notes-canvas.fixture'
import { GuitarTab3DView } from './GuitarTab3DView'
import { controlsAt } from './tab-3d.fixture'

const css = readFileSync(
  resolve(process.cwd(), 'src/styles/guitar-practice.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//gu, '')

/** What the stylesheet says of `selector` by itself, outside its queries. */
function declared(selector: string): string {
  const said: string[] = []
  let depth = 0
  let start = 0
  let head = ''
  for (let at = 0; at < css.length; at += 1) {
    if (css[at] === '{') {
      if (depth === 0) {
        head = css.slice(start, at).trim()
        start = at + 1
      }
      depth += 1
    } else if (css[at] === '}') {
      depth -= 1
      if (depth > 0) continue
      const heads = head.split(',').map((one) => one.trim())
      if (heads.includes(selector)) said.push(css.slice(start, at))
      start = at + 1
    }
  }
  return said.join('')
}

/** One panel, by the last of its classes, and what the stylesheet says of
 *  all of them together. */
function panelsDrawn(): Array<{ name: string; said: string; box: Element }> {
  const grid = document.querySelector('.gp-tab3d-overlays > .gp-tab3d-grid')
  return [...(grid?.children ?? [])].map((box) => ({
    name: [...box.classList].at(-1) ?? '',
    said: [...box.classList].map((one) => declared(`.${one}`)).join(''),
    box,
  }))
}

/** The row of the grid a panel begins in. */
const rowOf = (said: string): number =>
  Number(/\sgrid-area: (\d) \//u.exec(said)?.[1])

/** The view with every panel up: a run has ended, the loop's panel is open. */
function everything(dock: 'top' | 'bottom'): void {
  localStorage.setItem('gp-tab3d-hud-dock', dock)
  render(() => (
    <GuitarTab3DView
      fallingNotes={() => []}
      playheadBeat={() => 0}
      visibleBeatWindow={() => 8}
      showNoteLabels={() => true}
      showFretboard={() => true}
      isActive={() => true}
      controls={controlsAt({
        gameState: () => 'finished',
        showInputMonitor: () => true,
        showGizmo: () => true,
      })}
    />
  ))
  fireEvent.click(screen.getByTitle('Loop'))
}

beforeEach(() => {
  localStorage.clear()
  readableCanvas()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the panels over the 3D tab', () => {
  it('stand in rows, from a bar at the top down', () => {
    everything('top')

    expect(
      Object.fromEntries(
        panelsDrawn().map(({ name, said }) => [name, rowOf(said)]),
      ),
    ).toEqual({
      'gp-hud-bar--top': 1,
      'gp-hud-loop--top': 2,
      'gp-tab3d-score': 3,
      'gp-tab3d-monitor': 3,
      'gp-tab3d-gizmo': 3,
    })
  })

  it('stand in rows, down to a rail at the bottom', () => {
    everything('bottom')

    expect(
      Object.fromEntries(
        panelsDrawn().map(({ name, said }) => [name, rowOf(said)]),
      ),
    ).toEqual({
      'gp-hud-status': 1,
      'gp-tab3d-score': 3,
      'gp-tab3d-monitor': 3,
      'gp-tab3d-gizmo': 3,
      'gp-hud-loop--bottom': 4,
      'gp-hud-rail': 5,
    })
  })

  it.each(['top', 'bottom'] as const)(
    'are never pinned to the view past the grid, with the bar at the %s',
    (dock) => {
      everything(dock)

      for (const { name, said, box } of panelsDrawn()) {
        expect(said, name).not.toMatch(/\sposition: (absolute|fixed);/u)
        expect(box.getAttribute('style') ?? '', name).not.toMatch(
          /position|bottom|right/u,
        )
      }
    },
  )

  it('leave the tab between them to the hand that turns the camera', () => {
    everything('bottom')

    expect(declared('.gp-tab3d-overlays')).toMatch(/\spointer-events: none;/u)
    // What has buttons takes its own presses back.
    const pressed = panelsDrawn().filter(({ box }) =>
      box.querySelector('button'),
    )
    expect(pressed.map(({ name }) => name).sort()).toEqual([
      'gp-hud-loop--bottom',
      'gp-hud-rail',
      'gp-tab3d-gizmo',
      'gp-tab3d-score',
    ])
    for (const { name, said } of pressed)
      expect(said, name).toMatch(/\spointer-events: auto;/u)
  })

  it('keep a figure of the status on one line, beside its label', () => {
    // "+2 st" broke in two on a phone, and "YOU D4" ran past the box.
    expect(declared('.gp-hud-stat')).toMatch(/\swhite-space: nowrap;/u)
    expect(declared('.gp-hud-stats')).toMatch(/\sflex-wrap: wrap;/u)
  })
})
