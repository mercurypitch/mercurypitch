// ============================================================
// The mixer's layout: the tour's, the singer's, and the two columns' heights
// ============================================================
//
// The mixer's tour points at the fixed two columns and used to switch to them
// for good: whoever took the tour had that layout from then on. And the
// controller saved every panel's height, dragged or not, so what a singer had
// set could not be told from what the mixer started with.

import { createRoot, createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { StemMixerLayoutController, StemMixerLayoutDeps, } from './useStemMixerLayoutController'
import { useStemMixerLayoutController, waveformHeight, } from './useStemMixerLayoutController'

const KEY = 'test_workspace_prefs'

const canvasWith = (
  queueCanvasRedraw: () => void,
): StemMixerLayoutDeps['canvas'] => ({
  syncCanvasSizes: () => undefined,
  drawWaveformOverview: () => undefined,
  drawLiveWaveform: () => undefined,
  drawPitchCanvas: () => undefined,
  drawMidiCanvas: () => undefined,
  queueCanvasRedraw,
})

let disposeLast: (() => void) | undefined

/** A mixer's controller, as a mount makes it; the one before it is gone. */
function mount(
  deps: Partial<StemMixerLayoutDeps> = {},
): StemMixerLayoutController {
  disposeLast?.()
  return createRoot((dispose) => {
    disposeLast = dispose
    return useStemMixerLayoutController({
      getWorkspaceRef: () => undefined,
      prefsKey: KEY,
      canvas: canvasWith(() => undefined),
      ...deps,
    })
  })
}

const saved = (): { layout?: string; dragged?: Record<string, number> } =>
  JSON.parse(localStorage.getItem(KEY) ?? '{}') as ReturnType<typeof saved>
const save = (prefs: unknown): void =>
  localStorage.setItem(KEY, JSON.stringify(prefs))

/** What a mixer up to 0.9.37 saved for a singer who had dragged nothing. */
const NOTHING_DRAGGED = { overview: 180, live: 180, pitch: 450, midi: 200 }

afterEach(() => {
  disposeLast?.()
  disposeLast = undefined
  document.body.replaceChildren()
  localStorage.clear()
})

describe("the tour's layout", () => {
  it('is on screen while the tour runs, and the singer gets theirs back', () => {
    save({ layout: 'performance' })
    const [running, setRunning] = createSignal(false)
    const queueCanvasRedraw = vi.fn()
    const layout = mount({
      tourRunning: running,
      canvas: canvasWith(queueCanvasRedraw),
    })

    setRunning(true)
    expect(layout.workspaceLayout()).toBe('fixed-2col')
    expect(layout.viewControls.layout).toBe('fixed-2col')
    // Never written: a mixer mounted again under the tour, or a page closed
    // in the middle of it, still finds the singer's own.
    expect(saved().layout).toBe('performance')
    expect(queueCanvasRedraw).toHaveBeenCalledTimes(1)

    setRunning(false)
    expect(layout.workspaceLayout()).toBe('performance')
    expect(saved().layout).toBe('performance')
    expect(queueCanvasRedraw).toHaveBeenCalledTimes(2)
  })

  it('is no change for a singer who has the two columns already', () => {
    save({ layout: 'fixed-2col' })
    const [running, setRunning] = createSignal(true)
    const layout = mount({ tourRunning: running })

    setRunning(false)

    expect(layout.workspaceLayout()).toBe('fixed-2col')
  })

  it('leaves a layout the singer picks saved as theirs, and redraws for it', () => {
    const queueCanvasRedraw = vi.fn()
    const layout = mount({
      defaultLayout: 'performance',
      canvas: canvasWith(queueCanvasRedraw),
    })
    expect(queueCanvasRedraw).not.toHaveBeenCalled()

    layout.viewControls.onLayoutChange('auto-1col')

    expect(layout.workspaceLayout()).toBe('auto-1col')
    expect(saved().layout).toBe('auto-1col')
    expect(queueCanvasRedraw).toHaveBeenCalledTimes(1)
  })
})

describe('the two columns', () => {
  const both = (layout: StemMixerLayoutController) => [
    layout.fixedPanelHeight('overview'),
    layout.fixedPanelHeight('live'),
  ]

  it('give the waveforms one height, and the pitch chart the rest', () => {
    const layout = mount({ laneCount: () => 2 })

    expect(both(layout)).toEqual([106, 106])
    expect(layout.fixedPanelHeight('pitch')).toBeNull()
  })

  it.each([
    [0, 106],
    [1, 106],
    [2, 106],
    [3, 146],
    [4, 180],
    [7, 180],
  ])('make %i lanes %i px tall', (lanes, height) => {
    expect(waveformHeight(lanes)).toBe(height)
  })

  // The chart started at 260 until June 2026.
  it.each([450, 260])(
    'take what a mixer saved for panels nobody had dragged as no choice, a chart at %i',
    (pitch) => {
      save({ layout: 'fixed-2col', heights: { ...NOTHING_DRAGGED, pitch } })
      const layout = mount({ laneCount: () => 2 })

      expect(both(layout)).toEqual([106, 106])
      expect(layout.fixedPanelHeight('pitch')).toBeNull()
      expect(saved().dragged).toEqual({})
    },
  )

  it('keep a height dragged since then, though a panel once started there', () => {
    save({ dragged: { overview: 180, pitch: 450 } })
    const layout = mount({ laneCount: () => 2 })

    expect(both(layout)).toEqual([180, 180])
    expect(layout.fixedPanelHeight('pitch')).toBe(450)
  })

  it('keep a waveform pulled to its lowest as tall as it was drawn then', () => {
    save({ heights: { ...NOTHING_DRAGGED, live: 40 } })

    expect(both(mount({ laneCount: () => 2 }))).toEqual([120, 120])
  })

  it('keep a height the singer has dragged, the waveform beside it with it', () => {
    save({ heights: { ...NOTHING_DRAGGED, overview: 240, pitch: 320 } })
    const layout = mount({ laneCount: () => 2 })

    expect(both(layout)).toEqual([240, 240])
    expect(layout.fixedPanelHeight('pitch')).toBe(320)
    expect(saved().dragged).toEqual({ overview: 240, pitch: 320 })
  })

  it('keep two different heights for a singer who has dragged both', () => {
    save({ heights: { ...NOTHING_DRAGGED, overview: 240, live: 130 } })

    expect(both(mount())).toEqual([240, 130])
  })

  it.each([null, 'tall', { overview: 'tall', pitch: null, other: 90 }])(
    'start as new from saved heights that are none: %j',
    (heights) => {
      save({ heights })
      const layout = mount()

      expect(both(layout)).toEqual([106, 106])
      expect(layout.fixedPanelHeight('pitch')).toBeNull()
    },
  )

  /** A panel as the page draws it, this tall. */
  function drawn(id: string, height: number): HTMLElement {
    const panel = document.createElement('div')
    panel.dataset.fixedPanel = id
    panel.getBoundingClientRect = () => DOMRect.fromRect({ width: 400, height })
    document.body.append(panel)
    return panel
  }

  function pointer(target: HTMLElement, clientY: number): PointerEvent {
    target.setPointerCapture = () => undefined
    const event = new MouseEvent('pointerdown', { clientY })
    Object.defineProperty(event, 'target', { value: target })
    return event as unknown as PointerEvent
  }

  it('drag the pitch chart from where it stands, which no height had set', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    const chart = drawn('pitch', 300)

    layout.handleFixedResizeStart('pitch', pointer(chart, 500))
    layout.handleFixedResizeMove(pointer(chart, 460))

    expect(layout.fixedPanelHeight('pitch')).toBe(260)
    expect(saved().dragged).toEqual({ pitch: 260 })
  })

  it('save a waveform pulled past the end of its column as tall as it got', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    const overview = drawn('overview', 106)

    layout.handleFixedResizeStart('overview', pointer(overview, 200))
    layout.handleFixedResizeMove(pointer(overview, 700))
    overview.getBoundingClientRect = () =>
      DOMRect.fromRect({ width: 400, height: 259 })
    layout.handleFixedResizeEnd(pointer(overview, 700))

    expect(both(layout)).toEqual([259, 259])
    expect(saved().dragged).toEqual({ overview: 259 })
  })

  /** The right column as the page draws it, with these panels under each
   *  other from its top. */
  function column(height: number, panels: Record<string, number>): void {
    const box = document.createElement('div')
    box.getBoundingClientRect = () => DOMRect.fromRect({ width: 400, height })
    let y = 0
    for (const [id, tall] of Object.entries(panels)) {
      const panel = drawn(id, tall)
      const top = y
      panel.getBoundingClientRect = () =>
        DOMRect.fromRect({ y: top, width: 400, height: tall })
      y += tall
      box.append(panel)
    }
    document.body.replaceChildren(box)
  }
  const edgeOf = (id: string): HTMLElement =>
    document.querySelector<HTMLElement>(`[data-fixed-panel="${id}"]`)!

  it('have the chart fill its column again once it is pulled to the end of it', () => {
    save({ dragged: { live: 130, pitch: 260 } })
    const layout = mount({ defaultLayout: 'fixed-2col' })
    column(500, { live: 130, pitch: 260 })

    layout.handleFixedResizeStart('pitch', pointer(edgeOf('pitch'), 390))
    layout.handleFixedResizeMove(pointer(edgeOf('pitch'), 700))
    column(500, { live: 130, pitch: 370 })
    layout.handleFixedResizeEnd(pointer(edgeOf('pitch'), 700))

    expect(layout.fixedPanelHeight('pitch')).toBeNull()
    expect(saved().dragged).toEqual({ live: 130 })
  })

  it('leave the chart the height it is let go at short of the end', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    column(500, { live: 130, pitch: 370 })

    layout.handleFixedResizeStart('pitch', pointer(edgeOf('pitch'), 500))
    layout.handleFixedResizeMove(pointer(edgeOf('pitch'), 430))
    column(500, { live: 130, pitch: 300 })
    layout.handleFixedResizeEnd(pointer(edgeOf('pitch'), 430))

    expect(saved().dragged).toEqual({ pitch: 300 })
  })

  /** With the MIDI melody open under the chart. */
  const OVER_THE_MELODY = {
    defaultLayout: 'fixed-2col',
    midiShown: () => true,
  } as const

  it('have the chart pulled over the melody fill what the melody leaves', () => {
    const layout = mount(OVER_THE_MELODY)
    column(600, { live: 130, pitch: 270, midi: 200 })

    layout.handleFixedResizeStart('pitch', pointer(edgeOf('pitch'), 400))
    layout.handleFixedResizeMove(pointer(edgeOf('pitch'), 450))
    expect(layout.fixedPanelHeight('midi')).toBe(150)
    layout.handleFixedResizeMove(pointer(edgeOf('pitch'), 600))
    column(600, { live: 130, pitch: 350, midi: 120 })
    layout.handleFixedResizeEnd(pointer(edgeOf('pitch'), 600))

    expect(layout.fixedPanelHeight('pitch')).toBeNull()
    expect(saved().dragged).toEqual({ midi: 120 })
  })

  it("pull the melody's own edge against the chart above it", () => {
    // As a mixer up to 0.9.38 left them: the chart over the melody.
    save({ dragged: { pitch: 350 } })
    const layout = mount(OVER_THE_MELODY)
    column(600, { live: 130, pitch: 350, midi: 120 })

    layout.handleFixedResizeStart('midi', pointer(edgeOf('midi'), 600))
    layout.handleFixedResizeMove(pointer(edgeOf('midi'), 640))

    expect(layout.fixedPanelHeight('midi')).toBe(160)
    expect(layout.fixedPanelHeight('pitch')).toBeNull()
  })

  it('take a pinch to the end of the column as a pull to it', () => {
    save({ dragged: { live: 130, pitch: 350 } })
    const layout = mount({ defaultLayout: 'fixed-2col' })
    column(500, { live: 130, pitch: 370 })

    layout.pinchFixedPanel('pitch', 12)

    expect(layout.fixedPanelHeight('pitch')).toBeNull()
    expect(saved().dragged).toEqual({ live: 130 })
  })

  it('let a pinch leave the end of the column, however slow', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    column(500, { live: 130, pitch: 370 })

    layout.pinchFixedPanel('pitch', -0.4)

    expect(layout.fixedPanelHeight('pitch')).toBe(369.6)
  })

  it('give a pinch on the chart what the melody under it loses', () => {
    const layout = mount(OVER_THE_MELODY)
    column(600, { live: 130, pitch: 270, midi: 200 })

    layout.pinchFixedPanel('pitch', 12)

    expect(layout.fixedPanelHeight('midi')).toBe(188)
    expect(saved().dragged).toEqual({ midi: 188 })
  })

  it('have a chart too low to fill its column keep the height it has', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    // A window this low has the column scroll, and a chart that fills it
    // would stand 180 tall.
    column(260, { live: 130, pitch: 180 })

    layout.handleFixedResizeStart('pitch', pointer(edgeOf('pitch'), 310))
    layout.handleFixedResizeMove(pointer(edgeOf('pitch'), 280))
    column(260, { live: 130, pitch: 150 })
    layout.handleFixedResizeEnd(pointer(edgeOf('pitch'), 280))

    expect(layout.fixedPanelHeight('pitch')).toBe(150)
  })

  it('have the chart its singer pulled up again once the melody is closed', () => {
    save({ dragged: { pitch: 300 } })
    const [midiShown, setMidiShown] = createSignal(true)
    const layout = mount({ defaultLayout: 'fixed-2col', midiShown })
    expect(layout.fixedPanelHeight('pitch')).toBeNull()

    setMidiShown(false)

    expect(layout.fixedPanelHeight('pitch')).toBe(300)
  })

  it('take a press on the edge that moves nothing as no choice', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    const overview = drawn('overview', 106)

    layout.handleFixedResizeStart('overview', pointer(overview, 200))
    layout.handleFixedResizeEnd(pointer(overview, 200))

    expect(saved().dragged).toEqual({})
  })

  it('stop a drag, and a pinch, at the height the page stops at', () => {
    const layout = mount({ defaultLayout: 'fixed-2col' })
    const overview = drawn('overview', 106)

    layout.handleFixedResizeStart('overview', pointer(overview, 200))
    layout.handleFixedResizeMove(pointer(overview, 20))
    expect(layout.fixedPanelHeight('overview')).toBe(72)

    drawn('pitch', 130)
    layout.pinchFixedPanel('pitch', -60)
    expect(layout.fixedPanelHeight('pitch')).toBe(120)
  })

  it('take no pinch in another layout, or on a canvas that is no panel', () => {
    const layout = mount({ defaultLayout: 'performance' })
    layout.pinchFixedPanel('overview', 40)
    layout.setWorkspaceLayout('fixed-2col')
    layout.pinchFixedPanel('mapperOverview', 40)

    expect(saved().dragged).toEqual({})
  })
})

describe('a press on the heading of a panel in the auto layouts', () => {
  /** Presses there, and says whether the drag took the pointer. */
  function dragTakes(selector: string): boolean {
    const layout = mount({ defaultLayout: 'auto-2col' })
    document.body.innerHTML =
      '<div class="sm-panel-header"><svg><path /></svg><b>Lyrics</b>' +
      '<button>A+ <i>larger</i><svg><path /></svg></button>' +
      '<select></select><a href="#lyrics">Lyrics</a></div>'
    const heading = document.querySelector<HTMLElement>('.sm-panel-header')!
    const capture = vi.fn()
    heading.setPointerCapture = capture
    heading.addEventListener('pointerdown', (event) =>
      layout.handlePanelDragStart('lyrics', 3, event),
    )

    const press = new MouseEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
    })
    document.querySelector(selector)!.dispatchEvent(press)

    expect(press.defaultPrevented).toBe(capture.mock.calls.length === 1)
    return capture.mock.calls.length === 1
  }

  // The grip is an icon, and an SVG is no HTMLElement.
  it.each([
    '.sm-panel-header',
    'b',
    '.sm-panel-header > svg',
    '.sm-panel-header > svg > path',
  ])('starts a drag from %s', (selector) => {
    expect(dragTakes(selector)).toBe(true)
  })

  it.each(['button', 'button > i', 'button path', 'select', 'a'])(
    'leaves a press on %s to that control',
    (selector) => {
      expect(dragTakes(selector)).toBe(false)
    },
  )
})

describe('a panel dragged by its heading in the auto layouts', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'elementFromPoint')
  })

  /** Drags the overview over these panels, `outside` being none of them, and
   *  says in which order all stand after it, and after a pointer that is only
   *  passing by has been over the lyrics. */
  function orderAfter(over: string[], end: 'pointerup' | 'pointercancel') {
    const layout = mount({ defaultLayout: 'auto-2col' })
    document.body.innerHTML = layout
      .panels()
      .map(
        ({ id }) =>
          `<div class="sm-workspace-panel" data-panel-id="${id}">` +
          `<div class="sm-panel-header">${id}</div></div>`,
      )
      .join('')
    const panel = (id: string): HTMLElement =>
      document.querySelector<HTMLElement>(`[data-panel-id="${id}"]`)!
    const heading = panel('overview').querySelector<HTMLElement>('div')!
    heading.setPointerCapture = () => undefined
    let under: Element = heading
    document.elementFromPoint = () => under
    const order = layout.getPanel('overview').order
    heading.addEventListener('pointerdown', (event) =>
      layout.handlePanelDragStart('overview', order, event),
    )
    heading.addEventListener('pointermove', layout.handlePanelDragMove)
    heading.addEventListener('pointerup', layout.handlePanelDragEnd)
    heading.addEventListener('pointercancel', layout.handlePanelDragEnd)
    const send = (type: string): boolean =>
      heading.dispatchEvent(new MouseEvent(type, { bubbles: true }))

    send('pointerdown')
    for (const id of over) {
      under = id === 'outside' ? document.body : panel(id)
      send('pointermove')
    }
    send(end)
    under = panel('lyrics')
    send('pointermove')
    send('pointerup')
    return layout.panels().map(({ id }) => id)
  }

  const AS_IT_WAS = ['overview', 'live', 'pitch', 'midi', 'controls', 'lyrics']

  it('goes where it is let go', () => {
    expect(orderAfter(['live', 'pitch'], 'pointerup')).toEqual([
      'live',
      'pitch',
      'overview',
      'midi',
      'controls',
      'lyrics',
    ])
  })

  it.each([
    { over: [], name: 'is pressed and not dragged' },
    { over: ['live', 'overview'], name: 'is brought back to its own place' },
    { over: ['pitch', 'outside'], name: 'is let go outside every panel' },
  ])('stays when it $name', ({ over }) => {
    expect(orderAfter(over, 'pointerup')).toEqual(AS_IT_WAS)
  })

  it('stays when the browser takes the drag away', () => {
    expect(orderAfter(['live'], 'pointercancel')).toEqual(AS_IT_WAS)
  })
})
