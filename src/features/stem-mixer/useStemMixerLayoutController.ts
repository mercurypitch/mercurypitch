// ============================================================
// StemMixer Layout Controller — workspace layout, drag/reorder, resize
// ============================================================

import type { Accessor, Setter } from 'solid-js'
import { createEffect, createMemo, createSignal, on } from 'solid-js'
import type { MixerViewControlsProps } from '@/components/stem-mixer/MixerViewControls'

// ── Types ──────────────────────────────────────────────────────

export interface WorkspacePanel {
  id: 'overview' | 'live' | 'pitch' | 'midi' | 'controls' | 'lyrics'
  label: string
  order: number
  height: number | null
}

export type WorkspaceLayout =
  | 'auto-1col'
  | 'auto-2col'
  | 'fixed-2col'
  | 'performance'

interface CanvasView {
  syncCanvasSizes: () => void
  drawWaveformOverview: () => void
  drawLiveWaveform: () => void
  drawPitchCanvas: () => void
  drawMidiCanvas: () => void
  /** Redraws every canvas on the next frame, once the new layout has laid out. */
  queueCanvasRedraw: () => void
}

export interface StemMixerLayoutDeps {
  getWorkspaceRef: () => HTMLDivElement | undefined
  canvas: CanvasView
  /** Store workspace prefs under a different key — the standalone karaoke
   *  page keeps its own layout so it never fights the studio's. */
  prefsKey?: string
  /** Layout to open with when this prefs store has nothing saved yet
   *  (default 'fixed-2col'). */
  defaultLayout?: WorkspaceLayout
  /** True while the mixer's tour runs: its stops are in the fixed two columns,
   *  so they are on screen until it ends, and the singer's own layout, which
   *  is never touched, is back after it. */
  tourRunning?: () => boolean
  /** How many stems the waveforms draw, one lane each: the two columns give
   *  them their height by it. */
  laneCount?: () => number
  /** Whether the MIDI melody stands under the pitch chart. */
  midiShown?: () => boolean
}

export interface StemMixerLayoutController {
  // Signals
  /** The layout on screen: the singer's, or the tour's while it runs. */
  workspaceLayout: Accessor<WorkspaceLayout>
  setWorkspaceLayout: Setter<WorkspaceLayout>
  sidebarHidden: Accessor<boolean>
  setSidebarHidden: Setter<boolean>
  panels: Accessor<WorkspacePanel[]>
  /**
   * The layout switch and the sidebar toggle, read live: the mixer header
   * draws them, and the rail's More offers the same while focus mode hides
   * the header.
   */
  viewControls: MixerViewControlsProps

  // Helpers
  getPanel: (id: string) => WorkspacePanel
  panelStyle: (id: string) => { order: number; height?: string }
  /** A fixed-2col panel's height, or null for one that fills its column. */
  fixedPanelHeight: (id: FixedPanelId) => number | null
  reorderPanels: (fromId: string, toOrder: number) => void

  // Drag-to-reorder
  handlePanelDragStart: (
    panelId: string,
    panelOrder: number,
    e: PointerEvent,
  ) => void
  handlePanelDragMove: (e: PointerEvent) => void
  handlePanelDragEnd: (e: PointerEvent) => void

  // Resize (grid layout)
  handleResizeStart: (panelId: string, e: PointerEvent) => void
  handleResizeMove: (e: PointerEvent) => void
  handleResizeEnd: (e: PointerEvent) => void

  // Resize (fixed-2col)
  handleFixedResizeStart: (panelId: string, e: PointerEvent) => void
  handleFixedResizeMove: (e: PointerEvent) => void
  handleFixedResizeEnd: (e: PointerEvent) => void
  /** A pinch on a fixed-2col canvas, up or down by this much. */
  pinchFixedPanel: (panelId: string, deltaY: number) => void

  // Document-level event wiring (for onMount)
  docResizeMove: (e: PointerEvent) => void
  docResizeEnd: (e: PointerEvent) => void
}

// ── Constants ──────────────────────────────────────────────────

const WORKSPACE_STORE_KEY = 'pitchperfect_workspace_prefs'

const defaultPanels: WorkspacePanel[] = [
  { id: 'overview', label: 'Waveform Overview', order: 0, height: 180 },
  { id: 'live', label: 'Live Waveform', order: 1, height: 180 },
  { id: 'pitch', label: 'Vocal Pitch', order: 2, height: 450 },
  { id: 'midi', label: 'MIDI Melody', order: 3, height: 200 },
  { id: 'controls', label: 'Stem Controls', order: 4, height: null },
  { id: 'lyrics', label: 'Lyrics', order: 5, height: null },
]

// ── The fixed two columns' heights ─────────────────────────────

export type FixedPanelId = 'overview' | 'live' | 'pitch' | 'midi'
type DraggedHeights = Partial<Record<FixedPanelId, number>>

interface SavedPrefs {
  layout?: WorkspaceLayout
  sidebarHidden?: boolean
  dragged?: unknown
  heights?: unknown
}

/** Up to 0.9.37 every mixer saved all four heights, dragged or not. One of
 *  these was where a panel started (the chart at 260 until June 2026), so it
 *  is no choice of the singer's. */
const STARTED_AT: Record<FixedPanelId, readonly number[]> = {
  overview: [180],
  live: [180],
  pitch: [260, 450],
  midi: [200],
}
/** And no panel was drawn lower than this, whatever was saved for it. */
const DRAWN_AT_LEAST = 120

const MIDI_HEIGHT = 200
/** A waveform panel is its heading and a lane for each stem. */
const WAVE_HEADING = 26
const WAVE_LANE = 40
/** Two lanes' room for a song of one stem; past this, lanes get thinner. */
const WAVE_MIN = WAVE_HEADING + 2 * WAVE_LANE
const WAVE_MAX = 180

/** How low each can be dragged. The stylesheet holds the same floors
 *  (StemMixerFixedWorkspace.css). */
const DRAG_FLOOR: Record<FixedPanelId, number> = {
  overview: 72,
  live: 72,
  pitch: 120,
  midi: 120,
}
/** And how low the chart gets while it fills its column. */
const FILL_FLOOR = 180

const isFixedPanel = (id: string): id is FixedPanelId =>
  Object.hasOwn(STARTED_AT, id)

/** The heights a singer has dragged, out of what is saved: `dragged`, or the
 *  `heights` of a mixer that has not saved since 0.9.37. */
function draggedHeights(prefs: SavedPrefs | null): DraggedHeights {
  const before = prefs?.dragged === undefined
  const saved = before ? prefs?.heights : prefs.dragged
  const dragged: DraggedHeights = {}
  if (typeof saved !== 'object' || saved === null) return dragged
  for (const [id, height] of Object.entries(saved)) {
    if (!isFixedPanel(id) || typeof height !== 'number') continue
    if (!before) dragged[id] = height
    else if (!STARTED_AT[id].includes(height))
      dragged[id] = Math.max(DRAWN_AT_LEAST, height)
  }
  return dragged
}

/** How tall the waveforms stand for this many stems. */
export function waveformHeight(lanes: number): number {
  return Math.min(
    WAVE_MAX,
    Math.max(WAVE_MIN, WAVE_HEADING + lanes * WAVE_LANE),
  )
}

// ── Controller ─────────────────────────────────────────────────

export const useStemMixerLayoutController = (
  deps: StemMixerLayoutDeps,
): StemMixerLayoutController => {
  // ── Persistent prefs ──────────────────────────────────────────
  const prefsKey = deps.prefsKey ?? WORKSPACE_STORE_KEY
  const savedPrefs = ((): SavedPrefs | null => {
    try {
      const raw = localStorage.getItem(prefsKey)
      if (raw !== null) return JSON.parse(raw) as SavedPrefs | null
    } catch {
      /* localStorage not available */
    }
    return null
  })()

  // ── Signals ───────────────────────────────────────────────────
  // The singer's own layout, the one that is saved.
  const [ownLayout, setWorkspaceLayout] = createSignal<WorkspaceLayout>(
    savedPrefs?.layout ?? deps.defaultLayout ?? 'fixed-2col',
  )
  const [sidebarHidden, setSidebarHidden] = createSignal<boolean>(
    savedPrefs?.sidebarHidden ?? false,
  )
  const [dragged, setDragged] = createSignal<DraggedHeights>(
    draggedHeights(savedPrefs),
  )
  const [panels, setPanels] = createSignal<WorkspacePanel[]>(defaultPanels)

  const workspaceLayout = createMemo<WorkspaceLayout>(() =>
    deps.tourRunning?.() === true ? 'fixed-2col' : ownLayout(),
  )
  createEffect(
    on(workspaceLayout, () => deps.canvas.queueCanvasRedraw(), { defer: true }),
  )

  // Persist workspace prefs whenever they change
  createEffect(() => {
    const layout = ownLayout()
    const hidden = sidebarHidden()
    const heights = dragged()
    try {
      localStorage.setItem(
        prefsKey,
        JSON.stringify({ layout, sidebarHidden: hidden, dragged: heights }),
      )
    } catch {
      /* storage full */
    }
  })

  // ── Helpers ───────────────────────────────────────────────────
  const getPanel = (id: string) => panels().find((p) => p.id === id)!

  const panelStyle = (id: string) => {
    const p = getPanel(id)
    return {
      order: p.order,
      ...(p.height !== null ? { height: `${p.height}px` } : {}),
    }
  }

  const midiShown = (): boolean => deps.midiShown?.() === true

  // The two waveforms stand side by side, so they are one row: while a singer
  // has dragged one of them, the other goes with it. Dragged both, each keeps
  // its own. The pitch chart fills what is left, as the lyrics beside it do,
  // unless a singer has pulled it up. Over the MIDI melody it always does:
  // two heights would leave a gap under the melody, or no room for its edge.
  const fixedPanelHeight = (id: FixedPanelId): number | null => {
    const own = dragged()
    if (id === 'pitch') return midiShown() ? null : (own.pitch ?? null)
    if (id === 'midi') return own.midi ?? MIDI_HEIGHT
    const beside = id === 'overview' ? own.live : own.overview
    return own[id] ?? beside ?? waveformHeight(deps.laneCount?.() ?? 0)
  }

  const dragFixedPanel = (id: FixedPanelId, height: number): void => {
    setDragged((prev) => ({
      ...prev,
      [id]: Math.max(DRAG_FLOOR[id], height),
    }))
  }

  /** As tall as it is drawn: one that fills its column has no height set. */
  const drawnHeight = (id: FixedPanelId): number => {
    const drawn = document
      .querySelector(`[data-fixed-panel="${id}"]`)
      ?.getBoundingClientRect().height
    return drawn !== undefined && drawn > 0
      ? drawn
      : (fixedPanelHeight(id) ?? DRAG_FLOOR[id])
  }

  /** Whose height a pull on this panel's lower edge sets, and which way. The
   *  chart's is the upper edge of the melody under it, which loses what the
   *  chart gains. */
  const sizedBy = (id: FixedPanelId): { id: FixedPanelId; way: 1 | -1 } =>
    id === 'pitch' && midiShown() ? { id: 'midi', way: -1 } : { id, way: 1 }

  /** A chart pulled to the end of its column fills it again. With a height it
   *  would stop short of the lyrics beside it on a taller window. */
  const fillFromTheEnd = (): void => {
    const chart = document.querySelector('[data-fixed-panel="pitch"]')
    const column = chart?.parentElement
    if (!chart || !column) return
    const { bottom, height } = chart.getBoundingClientRect()
    if (height < FILL_FLOOR) return
    if (bottom < column.getBoundingClientRect().bottom - 1) return
    setDragged((prev) => ({ ...prev, pitch: undefined }))
  }

  const pinchFixedPanel = (panelId: string, deltaY: number): void => {
    if (workspaceLayout() !== 'fixed-2col' || !isFixedPanel(panelId)) return
    const { id, way } = sizedBy(panelId)
    dragFixedPanel(id, drawnHeight(id) + way * deltaY)
    if (id === 'pitch' && deltaY > 0) fillFromTheEnd()
  }

  const reorderPanels = (fromId: string, toOrder: number) => {
    setPanels((prev) => {
      const next = prev.map((p) => ({ ...p }))
      const fromIdx = next.findIndex((p) => p.id === fromId)
      if (fromIdx === -1) return prev
      const [moved] = next.splice(fromIdx, 1)
      next.splice(toOrder, 0, moved)
      return next.map((p, i) => ({ ...p, order: i }))
    })
  }

  const redrawCanvases = () => {
    requestAnimationFrame(() => {
      deps.canvas.syncCanvasSizes()
      deps.canvas.drawWaveformOverview()
      deps.canvas.drawLiveWaveform()
      deps.canvas.drawPitchCanvas()
      deps.canvas.drawMidiCanvas()
    })
  }

  const redrawCanvasesDeferred = () => {
    deps.canvas.syncCanvasSizes()
    deps.canvas.drawWaveformOverview()
    deps.canvas.drawLiveWaveform()
    deps.canvas.drawPitchCanvas()
    deps.canvas.drawMidiCanvas()
    setTimeout(() => {
      deps.canvas.syncCanvasSizes()
      deps.canvas.drawWaveformOverview()
      deps.canvas.drawLiveWaveform()
      deps.canvas.drawPitchCanvas()
      deps.canvas.drawMidiCanvas()
    }, 50)
  }

  // ── Drag state (not signals — no reactivity needed) ───────────
  let dragPanelId: string | null = null
  let dragStartOrder = -1
  let dragTargetOrder = -1

  // ── Resize drag state ─────────────────────────────────────────
  let resizePanelId: string | null = null
  let resizeStartY = 0
  let resizeStartHeight = 0

  // Fixed-2col resize state
  let fixedResizePanelId: FixedPanelId | null = null
  let fixedResizeWay: 1 | -1 = 1
  let fixedResizeStartY = 0
  let fixedResizeStartHeight = 0
  let fixedResizeMoved = false

  // ── Drag-to-reorder ──────────────────────────────────────────
  const handlePanelDragStart = (
    panelId: string,
    panelOrder: number,
    e: PointerEvent,
  ) => {
    if (!(e.target instanceof HTMLElement)) return
    // A captured pointer's click goes to the heading. The control under it
    // would never hear of the press.
    if (e.target.closest('button, select, input, label, a') !== null) return
    const header = e.target.closest('.sm-panel-header') as HTMLElement | null
    if (!header) return
    e.preventDefault()
    header.setPointerCapture(e.pointerId)
    dragPanelId = panelId
    dragStartOrder = panelOrder
    dragTargetOrder = panelOrder
  }

  const handlePanelDragMove = (e: PointerEvent) => {
    if (dragPanelId === null) return
    e.preventDefault()
    const el = document.elementFromPoint(
      e.clientX,
      e.clientY,
    ) as HTMLElement | null
    if (el === null) return
    const panel = el.closest('.sm-workspace-panel') as HTMLElement | null
    if (panel === null) return
    const targetId = panel.dataset.panelId
    if (targetId === undefined || targetId === dragPanelId) return
    const targetOrder = panels().find((p) => p.id === targetId)?.order
    if (targetOrder !== undefined && targetOrder !== dragTargetOrder) {
      dragTargetOrder = targetOrder
    }
  }

  const handlePanelDragEnd = (e: PointerEvent) => {
    if (dragPanelId === null) return
    e.preventDefault()
    if (dragTargetOrder !== dragStartOrder) {
      reorderPanels(dragPanelId, dragTargetOrder)
      redrawCanvases()
    }
    dragPanelId = null
    dragStartOrder = -1
    dragTargetOrder = -1
  }

  // ── Resize handlers (grid layout) ─────────────────────────────
  const handleResizeStart = (panelId: string, e: PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const panel = panels().find((p) => p.id === panelId)
    if (!panel) return
    const panelEl = document.querySelector(
      `[data-panel-id="${panelId}"]`,
    ) as HTMLElement | null
    resizePanelId = panelId
    resizeStartY = e.clientY
    resizeStartHeight =
      panel.height ?? panelEl?.getBoundingClientRect().height ?? 200
    const canvasEl = panelEl?.querySelector('canvas') as HTMLElement | null
    if (canvasEl) canvasEl.style.pointerEvents = 'none'
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handleResizeMove = (e: PointerEvent) => {
    if (resizePanelId === null) return
    e.preventDefault()
    const wref = deps.getWorkspaceRef()
    if (!wref) return
    const delta = e.clientY - resizeStartY
    const maxH = wref.clientHeight - 60
    const newHeight = Math.max(40, Math.min(maxH, resizeStartHeight + delta))
    setPanels((prev) =>
      prev.map((p) =>
        p.id === resizePanelId ? { ...p, height: newHeight } : p,
      ),
    )
    redrawCanvasesDeferred()
  }

  const handleResizeEnd = (_e: PointerEvent) => {
    if (resizePanelId === null) return
    const panelEl = document.querySelector(`[data-panel-id="${resizePanelId}"]`)
    const canvasEl = panelEl?.querySelector('canvas') as HTMLElement | null
    if (canvasEl) canvasEl.style.pointerEvents = ''
    resizePanelId = null
    redrawCanvases()
  }

  // ── Resize handlers (fixed-2col) ──────────────────────────────
  const handleFixedResizeStart = (panelId: string, e: PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isFixedPanel(panelId)) return
    const { id, way } = sizedBy(panelId)
    const panelEl = document.querySelector(
      `[data-fixed-panel="${id}"]`,
    ) as HTMLElement | null
    fixedResizePanelId = id
    fixedResizeWay = way
    fixedResizeStartY = e.clientY
    fixedResizeStartHeight = drawnHeight(id)
    fixedResizeMoved = false
    const canvasEl = panelEl?.querySelector('canvas') as HTMLElement | null
    if (canvasEl) canvasEl.style.pointerEvents = 'none'
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handleFixedResizeMove = (e: PointerEvent) => {
    if (fixedResizePanelId === null) return
    e.preventDefault()
    fixedResizeMoved = true
    dragFixedPanel(
      fixedResizePanelId,
      fixedResizeStartHeight + fixedResizeWay * (e.clientY - fixedResizeStartY),
    )
    redrawCanvasesDeferred()
  }

  const handleFixedResizeEnd = (_e: PointerEvent) => {
    if (fixedResizePanelId === null) return
    const panelEl = document.querySelector(
      `[data-fixed-panel="${fixedResizePanelId}"]`,
    )
    const canvasEl = panelEl?.querySelector('canvas') as HTMLElement | null
    if (canvasEl) canvasEl.style.pointerEvents = ''
    // Pulled further than its column has room for: as tall as it got, not a
    // height that would show on the next taller window.
    if (fixedResizeMoved) {
      dragFixedPanel(fixedResizePanelId, drawnHeight(fixedResizePanelId))
      if (fixedResizePanelId === 'pitch') fillFromTheEnd()
    }
    fixedResizePanelId = null
    redrawCanvases()
  }

  // ── Document-level resize event combiners ────────────────────
  const docResizeMove = (e: PointerEvent) => {
    handleResizeMove(e)
    handleFixedResizeMove(e)
  }
  const docResizeEnd = (e: PointerEvent) => {
    handleResizeEnd(e)
    handleFixedResizeEnd(e)
  }

  // ── View controls (header, and More in focus mode) ────────────
  const viewControls: MixerViewControlsProps = {
    get layout() {
      return workspaceLayout()
    },
    onLayoutChange: (next) => setWorkspaceLayout(next),
    get sidebarHidden() {
      return sidebarHidden()
    },
    onToggleSidebar: () => setSidebarHidden((was) => !was),
  }

  return {
    workspaceLayout,
    setWorkspaceLayout,
    sidebarHidden,
    setSidebarHidden,
    panels,
    viewControls,
    getPanel,
    panelStyle,
    fixedPanelHeight,
    reorderPanels,
    handlePanelDragStart,
    handlePanelDragMove,
    handlePanelDragEnd,
    handleResizeStart,
    handleResizeMove,
    handleResizeEnd,
    handleFixedResizeStart,
    handleFixedResizeMove,
    handleFixedResizeEnd,
    pinchFixedPanel,
    docResizeMove,
    docResizeEnd,
  }
}
