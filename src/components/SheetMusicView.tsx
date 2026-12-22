// ============================================================
// SheetMusicView — Standard notation view for melodies
//
// Renders a melody with VexFlow and overlays an interactive layer:
//  - a playback cursor + current-note highlight driven by currentBeat()
//  - click a note to seek there (onSeek)
//  - click empty staff to place a note / right-click to delete (onMelodyChange)
// The overlay maps 1:1 to the rendered SVG (renderer draws at the measured
// width, no CSS scaling), so screen clicks are layout coordinates directly.
// ============================================================

import type { Component, JSX } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, Show } from 'solid-js'
import { Music } from '@/components/icons'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { keyDisplayName } from '@/lib/key-names'
import { midiToFreq, midiToNote, SCALE_DEFINITIONS } from '@/lib/scale-data'
import { ensureSheetMusicFonts } from '@/lib/sheet-music-fonts'
import type { CursorPos, SheetLayout, SheetSystemBox, } from '@/lib/sheet-music-renderer'
import { beatToCursor, midiToStaffY, noteBoxAt, renderSheetMusic, staffYToMidi, systemAtY, xToBeat, } from '@/lib/sheet-music-renderer'
import { setSheetInteractionMode, sheetInteractionMode, } from '@/stores/settings-store'
import type { MelodyItem, NoteName, ScaleDegree } from '@/types'
import { createSheetFollow } from './sheet-follow-controller'
import { SHEET_MUSIC } from './sheet-music.messages'
import styles from './SheetMusicView.module.css'

interface SheetMusicViewProps {
  melody: () => MelodyItem[]
  musicKey: () => string
  scaleType: () => string
  /** Name of the melody/song being shown, so the score says what it is
   *  rather than just its key — Split view otherwise reads as two
   *  unrelated pieces. */
  melodyName?: () => string | null
  beatsPerBar?: number
  /** playback position (beats); enables the cursor + highlight when provided */
  currentBeat?: () => number
  isPlaying?: () => boolean
  /** seek playback to a beat when a note is clicked */
  onSeek?: (beat: number) => void
  /**
   * A scrolling ancestor the staff sits in, which the follow may scroll too
   * so the cursor's system shows (the MIDI Melody panel's Notes body).
   */
  followScroller?: () => HTMLElement | undefined
  /**
   * Goes up by one with each jump of the transport (a seek, a loop, a
   * stop): the cursor's system is shown after each, playing or not.
   */
  jumps?: () => number
  /** scale degrees for pitch snapping when placing notes */
  scale?: () => ScaleDegree[]
  /** enables note entry/deletion when provided */
  onMelodyChange?: (melody: MelodyItem[]) => void
  /** length in beats of a newly placed note (default 1) */
  noteDuration?: () => number
  /** compact top toolbar area (e.g. a length picker) rendered above the staff */
  toolbar?: () => JSX.Element
  /** optional data-tour hook for the container */
  dataTour?: string
}

interface SheetRenderSnapshot {
  melody: MelodyItem[]
  key: string
  scaleType: string
  beatsPerBar: number | undefined
}

/** A scale the heading has words for. */
type NamedScale = Parameters<typeof SHEET_MUSIC.keyName>[0]

/**
 * Whether the heading has words for a scale: every scale of the app's own
 * (SCALE_DEFINITIONS) and the two a library melody can carry besides have a
 * case of `keyName`, which `sheet-music-view-english.test.tsx` holds. Any
 * other goes by its own name.
 */
const isNamedScale = (scaleType: string): scaleType is NamedScale =>
  scaleType === 'minor' ||
  scaleType === 'pentatonic' ||
  Object.hasOwn(SCALE_DEFINITIONS, scaleType)

function snapToScale(midi: number, scale: ScaleDegree[]): ScaleDegree | null {
  if (!scale.length) return null
  let best = scale[0]
  let bestD = Infinity
  for (const d of scale) {
    const dist = Math.abs(d.midi - midi)
    if (dist < bestD) {
      best = d
      bestD = dist
    }
  }
  return best
}

export const SheetMusicView: Component<SheetMusicViewProps> = (props) => {
  let scrollRef: HTMLDivElement | undefined
  let innerRef: HTMLDivElement | undefined
  let vexRef: HTMLDivElement | undefined
  let canDraw = false
  let latestRenderInput: SheetRenderSnapshot | undefined

  const [layout, setLayout] = createSignal<SheetLayout | null>(null)
  // Why there is no score: its font did not load, or what the engraver
  // threw, an error or anything else. The words are read where they show.
  const [renderError, setRenderError] = createSignal<
    'font' | 'score' | Error | null
  >(null)
  const errorWords = (): string => {
    const error = renderError()
    if (error === null) return ''
    if (error === 'font') return SHEET_MUSIC.fontFailed
    return error === 'score' ? SHEET_MUSIC.notDrawn : error.message
  }
  const [fontsReady, setFontsReady] = createSignal(false)
  const editable = (): boolean => typeof props.onMelodyChange === 'function'
  /** The key in words, its sign a real one: "B♭ natural minor". */
  const keyWords = (): string => {
    const key = keyDisplayName(props.musicKey())
    const scale = props.scaleType()
    return isNamedScale(scale)
      ? SHEET_MUSIC.keyName(scale, { key })
      : SHEET_MUSIC.ownScale({ key, scale: scale.replaceAll('-', ' ') })
  }
  // Scrub mode turns the editable score into a transport surface (click a
  // bar to jump, drag to scrub) without leaving the view. Only meaningful
  // when editing is available — read-only instances already seek.
  const scrubMode = (): boolean =>
    editable() && sheetInteractionMode() === 'scrub'
  /** What a click on the staff does now, or that the staff follows a song. */
  const hint = (): string => {
    if (editable()) {
      return scrubMode() ? SHEET_MUSIC.clickToScrub : SHEET_MUSIC.clickToAdd
    }
    return props.isPlaying?.() === true
      ? SHEET_MUSIC.following
      : SHEET_MUSIC.clickToSeek
  }

  const measureWidth = (): number => {
    const w = scrollRef?.clientWidth ?? 960
    return Math.max(360, Math.min(1400, w - 4))
  }

  const draw = (input: SheetRenderSnapshot): void => {
    if (!vexRef) return
    try {
      const l = renderSheetMusic({
        container: vexRef,
        melody: input.melody,
        key: input.key,
        scaleType: input.scaleType,
        beatsPerBar: input.beatsPerBar,
        width: measureWidth(),
      })
      setLayout(l)
      setRenderError(null)
    } catch (error) {
      vexRef.replaceChildren()
      setLayout(null)
      setRenderError(error instanceof Error ? error : 'score')
    }
  }

  // Redraw on any content change. createEffect runs once on mount.
  createEffect(() => {
    latestRenderInput = {
      melody: props.melody(),
      key: props.musicKey(),
      scaleType: props.scaleType(),
      beatsPerBar: props.beatsPerBar,
    }
    if (fontsReady()) draw(latestRenderInput)
  })

  // VexFlow registers its bundled fonts asynchronously. Wait before creating
  // SVG text so browsers that do not repaint private-use glyphs after a
  // FontFace load never expose hexadecimal missing-glyph boxes.
  onMount(() => {
    let disposed = false
    void ensureSheetMusicFonts()
      .then(() => {
        if (disposed) return
        canDraw = true
        setFontsReady(true)
      })
      .catch(() => {
        if (disposed) return
        setRenderError('font')
      })

    onCleanup(() => {
      disposed = true
    })
  })

  // Redraw on container resize (debounced via rAF).
  onMount(() => {
    if (!scrollRef) return
    let raf = 0
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (canDraw && latestRenderInput !== undefined) {
          draw(latestRenderInput)
        }
      })
    })
    ro.observe(scrollRef)
    onCleanup(() => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    })
  })

  // Playback cursor + current-note highlight.
  const [cursorX, setCursorX] = createSignal<number | null>(null)
  const [cursorTop, setCursorTop] = createSignal(0)
  const [cursorH, setCursorH] = createSignal(0)
  const [hl, setHl] = createSignal<{
    x: number
    y: number
    w: number
    h: number
  } | null>(null)

  createEffect(() => {
    const l = layout()
    const beatFn = props.currentBeat
    if (!l || !beatFn) {
      setCursorX(null)
      setHl(null)
      return
    }
    const beat = beatFn()
    const pos = beatToCursor(l, beat)
    if (!pos) {
      setCursorX(null)
      setHl(null)
      return
    }
    setCursorX(pos.x)
    setCursorTop(pos.top)
    setCursorH(pos.bottom - pos.top)

    // Highlight the note currently sounding.
    const active = l.notes.find(
      (n) => !n.isRest && beat >= n.startBeat && beat < n.endBeat,
    )
    const sys = active ? l.systems[active.systemIndex] : undefined
    if (active && sys) {
      setHl({
        x: active.x - Math.max(8, active.width / 2) - 2,
        y: sys.top,
        w: Math.max(16, active.width) + 4,
        h: sys.bottom - sys.top,
      })
    } else {
      setHl(null)
    }
  })

  // Keep the cursor's system in view (sheet-follow-controller.ts).
  const follow = createSheetFollow({
    scroller: () => scrollRef,
    content: () => innerRef,
    outer: () => props.followScroller?.(),
    cursor: (): CursorPos | null => {
      const l = layout()
      const beatFn = props.currentBeat
      return l && beatFn ? beatToCursor(l, beatFn()) : null
    },
    playing: () => props.isPlaying?.() === true,
    jumps: () => props.jumps?.() ?? 0,
  })

  const localCoords = (e: MouseEvent): { px: number; py: number } | null => {
    if (!innerRef) return null
    const r = innerRef.getBoundingClientRect()
    return { px: e.clientX - r.left, py: e.clientY - r.top }
  }

  const nextId = (): number => {
    let max = 0
    for (const m of props.melody())
      if (typeof m.id === 'number' && m.id > max) max = m.id
    return max + 1
  }

  // Pitch tolerance for treating a click as "on a note" (≈ one staff space).
  const NOTE_Y_TOL = 12

  /** Where a click at (px, py) would land a new note: the containing system,
   *  the duration-snapped start beat, and the scale-snapped pitch. One
   *  routine feeds both the hover ghost and the actual placement, so the
   *  preview can never lie about what a click will do. */
  const placementAt = (
    px: number,
    py: number,
  ): {
    sys: SheetSystemBox
    startBeat: number
    dur: number
    note: MelodyItem['note']
  } | null => {
    const l = layout()
    if (!l) return null
    const sys = systemAtY(l, py)
    if (!sys) return null
    const beat = xToBeat(l, sys, px)
    const dur = props.noteDuration?.() ?? 1
    const snapUnit = dur >= 1 ? 1 : 0.5
    const startBeat = Math.max(0, Math.round(beat / snapUnit) * snapUnit)

    const rawMidi = staffYToMidi(sys, py)
    const scale = props.scale?.() ?? []
    const snapped = snapToScale(rawMidi, scale)
    let note: MelodyItem['note']
    if (snapped) {
      note = {
        midi: snapped.midi,
        name: snapped.name as NoteName,
        octave: snapped.octave,
        freq: snapped.freq,
      }
    } else {
      const { name, octave } = midiToNote(rawMidi)
      note = { midi: rawMidi, name, octave, freq: midiToFreq(rawMidi) }
    }
    return { sys, startBeat, dur, note }
  }

  // Hover ghost: a dashed preview of the note a click would place — its
  // pitch position, snapped beat column, duration glyph, and name.
  const [ghost, setGhost] = createSignal<{
    x: number
    y: number
    dur: number
    label: string
  } | null>(null)

  /** Seek to whatever sits under (px, py): a note's start, else the nearest
   *  beat in the bar. Shared by read-only clicks and scrub mode. */
  const seekAt = (px: number, py: number): void => {
    const l = layout()
    if (!l || !props.onSeek) return
    const hit = noteBoxAt(l, px, py)
    if (hit) {
      follow.seeked()
      props.onSeek(hit.startBeat)
      return
    }
    const sys = systemAtY(l, py)
    if (!sys) return
    const beat = Math.round(xToBeat(l, sys, px))
    follow.seeked()
    props.onSeek(Math.max(0, Math.min(beat, l.totalBeats)))
  }

  // Drag-to-scrub (scrub mode): press anywhere on the staff and drag.
  let scrubbing = false

  const handleDown = (e: MouseEvent): void => {
    if (!scrubMode()) return
    const c = localCoords(e)
    if (!c) return
    scrubbing = true
    seekAt(c.px, c.py)
  }

  const endScrub = (): void => {
    scrubbing = false
  }

  const handleMove = (e: MouseEvent): void => {
    if (!editable()) return
    const l = layout()
    const c = localCoords(e)
    if (!l || !c) {
      setGhost(null)
      return
    }
    if (scrubMode()) {
      setGhost(null)
      if (scrubbing) seekAt(c.px, c.py)
      return
    }
    // Over an existing notehead a click seeks instead of placing.
    if (noteBoxAt(l, c.px, c.py, NOTE_Y_TOL)) {
      setGhost(null)
      return
    }
    const p = placementAt(c.px, c.py)
    if (!p) {
      setGhost(null)
      return
    }
    const pos = beatToCursor(l, p.startBeat)
    setGhost({
      x: pos?.x ?? c.px,
      y: midiToStaffY(p.sys, p.note.midi),
      dur: p.dur,
      label: `${p.note.name}${p.note.octave}`,
    })
  }

  const handleClick = (e: MouseEvent): void => {
    const l = layout()
    const c = localCoords(e)
    if (!l || !c) return

    if (!editable() || scrubMode()) {
      // Read-only and scrub mode: a click in a note's column seeks to that
      // note; anywhere else in a bar jumps to the nearest beat.
      seekAt(c.px, c.py)
      return
    }

    // Editing: a click landing on a notehead seeks; empty staff places a note.
    const onNote = noteBoxAt(l, c.px, c.py, NOTE_Y_TOL)
    if (onNote && props.onSeek) {
      follow.seeked()
      props.onSeek(onNote.startBeat)
      return
    }

    // Otherwise place a note at the clicked staff position — exactly what
    // the hover ghost previewed (same placementAt routine).
    const p = placementAt(c.px, c.py)
    if (!p) return
    const item: MelodyItem = {
      id: nextId(),
      note: p.note,
      duration: p.dur,
      startBeat: p.startBeat,
    }
    props.onMelodyChange?.([...props.melody(), item])
  }

  const handleContextMenu = (e: MouseEvent): void => {
    if (!editable() || scrubMode()) return
    const l = layout()
    const c = localCoords(e)
    if (!l || !c) return
    const hit = noteBoxAt(l, c.px, c.py, NOTE_Y_TOL)
    if (hit && hit.melodyId !== null) {
      e.preventDefault()
      props.onMelodyChange?.(
        props.melody().filter((m) => m.id !== hit.melodyId),
      )
    }
  }

  onCleanup(() => {
    if (vexRef) vexRef.innerHTML = ''
  })

  return (
    <section class={styles.frame} data-tour={props.dataTour}>
      <header class={styles.header}>
        <div class={styles.scoreIdentity}>
          <span class={styles.scoreIcon} aria-hidden="true">
            <Music />
          </span>
          <span>
            <span class={styles.kicker}>
              {withSlots(SHEET_MUSIC.kicker(slots('key')), { key: keyWords })}
            </span>
            <strong
              class={styles.scoreTitle}
              classList={{
                [styles.scoreTitleName]: (props.melodyName?.() ?? '') !== '',
              }}
              title={props.melodyName?.() ?? undefined}
              data-testid="sheet-melody-name"
            >
              {props.melodyName?.() ?? keyWords()}
            </strong>
          </span>
        </div>
        <div class={styles.headerTools}>
          <span class={styles.modeHint}>{hint()}</span>
          <Show when={editable()}>
            <div
              class={styles.modeToggle}
              role="tablist"
              aria-label={SHEET_MUSIC.pointerMode}
            >
              <button
                type="button"
                role="tab"
                class={styles.modeTab}
                classList={{ [styles.modeTabActive]: !scrubMode() }}
                aria-selected={!scrubMode()}
                data-testid="sheet-mode-edit"
                title={SHEET_MUSIC.editTip}
                onClick={() => setSheetInteractionMode('edit')}
              >
                {SHEET_MUSIC.edit}
              </button>
              <button
                type="button"
                role="tab"
                class={styles.modeTab}
                classList={{ [styles.modeTabActive]: scrubMode() }}
                aria-selected={scrubMode()}
                data-testid="sheet-mode-scrub"
                title={SHEET_MUSIC.scrubTip}
                onClick={() => setSheetInteractionMode('scrub')}
              >
                {SHEET_MUSIC.scrub}
              </button>
            </div>
          </Show>
        </div>
      </header>

      {props.toolbar?.()}

      <div ref={scrollRef} class={styles.sheetScroll}>
        <Show
          when={props.melody().length > 0}
          fallback={
            <div class={styles.emptyState} role="status">
              <span class={styles.emptyMark} aria-hidden="true">
                <Music />
              </span>
              <strong>{SHEET_MUSIC.empty}</strong>
              <span>{SHEET_MUSIC.emptyHow}</span>
            </div>
          }
        >
          <div
            ref={innerRef}
            class={styles.sheetInner}
            style={{
              width: `${layout()?.width ?? measureWidth()}px`,
              height: `${layout()?.height ?? 200}px`,
            }}
          >
            <div ref={vexRef} class={styles.vexHost} />

            {hl() && (
              <div
                class={styles.noteHighlight}
                style={{
                  left: `${hl()!.x}px`,
                  top: `${hl()!.y}px`,
                  width: `${hl()!.w}px`,
                  height: `${hl()!.h}px`,
                }}
              />
            )}

            {cursorX() !== null && (
              <div
                class={styles.playCursor}
                data-testid="sheet-play-cursor"
                classList={{ [styles.playCursorActive]: props.isPlaying?.() }}
                style={{
                  left: `${cursorX()!}px`,
                  top: `${cursorTop()}px`,
                  height: `${cursorH()}px`,
                }}
              />
            )}

            <Show when={ghost()}>
              {(g) => (
                <>
                  <svg
                    class={styles.ghostNote}
                    data-testid="sheet-ghost-note"
                    viewBox="0 0 26 46"
                    width="26"
                    height="46"
                    style={{
                      left: `${g().x - 9}px`,
                      top: `${g().y - 38}px`,
                    }}
                    aria-hidden="true"
                  >
                    {/* Notehead — hollow for half/whole, tinted for shorter */}
                    <ellipse
                      cx="9"
                      cy="38"
                      rx="6.3"
                      ry="4.5"
                      transform="rotate(-15 9 38)"
                      fill={g().dur >= 2 ? 'none' : 'currentColor'}
                      fill-opacity={g().dur >= 2 ? undefined : 0.4}
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-dasharray="3 2"
                    />
                    {/* Stem (whole notes have none) */}
                    <Show when={g().dur < 4}>
                      <line
                        x1="15.1"
                        y1="37"
                        x2="15.1"
                        y2="7"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-dasharray="3 2"
                      />
                    </Show>
                    {/* Flags: one for eighth, two for sixteenth */}
                    <Show when={g().dur <= 0.5}>
                      <path
                        d="M15.1 7 C 21 11 22 17 17.5 23"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-dasharray="3 2"
                      />
                    </Show>
                    <Show when={g().dur <= 0.25}>
                      <path
                        d="M15.1 14 C 21 18 22 24 17.5 30"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-dasharray="3 2"
                      />
                    </Show>
                    {/* Dot for dotted half (3 beats) */}
                    <Show when={g().dur === 3}>
                      <circle cx="20.5" cy="37" r="1.8" fill="currentColor" />
                    </Show>
                  </svg>
                  <span
                    class={styles.ghostLabel}
                    style={{
                      left: `${g().x + 14}px`,
                      top: `${g().y - 32}px`,
                    }}
                  >
                    {g().label}
                  </span>
                </>
              )}
            </Show>

            <div
              class={styles.clickLayer}
              classList={{
                [styles.clickLayerEdit]: editable() && !scrubMode(),
                [styles.clickLayerScrub]: scrubMode(),
              }}
              data-testid="sheet-click-layer"
              onClick={handleClick}
              onContextMenu={handleContextMenu}
              onMouseDown={handleDown}
              onMouseUp={endScrub}
              onMouseMove={handleMove}
              onMouseLeave={() => {
                setGhost(null)
                endScrub()
              }}
            />
            <Show when={!fontsReady() && renderError() === null}>
              <div
                class={`${styles.emptyState} ${styles.errorState}`}
                role="status"
              >
                <span class={styles.emptyMark} aria-hidden="true">
                  <Music />
                </span>
                <strong>{SHEET_MUSIC.preparing}</strong>
                <span>{SHEET_MUSIC.preparingFont}</span>
              </div>
            </Show>
            <Show when={errorWords()}>
              {(message) => (
                <div
                  class={`${styles.emptyState} ${styles.errorState}`}
                  role="alert"
                >
                  <span class={styles.emptyMark} aria-hidden="true">
                    <Music />
                  </span>
                  <strong>{SHEET_MUSIC.unavailable}</strong>
                  <span>{message()}</span>
                </div>
              )}
            </Show>
          </div>
        </Show>
      </div>
    </section>
  )
}
