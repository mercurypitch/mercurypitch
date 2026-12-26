import type { Accessor } from 'solid-js'
import { createEffect, onCleanup } from 'solid-js'
import './drag-gesture.css'
import { isTvDevice } from '@/lib/device-tier'

export type DragGestureEndReason =
  | 'pointerup'
  | 'pointercancel'
  | 'lostpointercapture'

export interface DragSliderOptions {
  getAriaLabel: () => string
  getValue: () => number
  getMin: () => number
  getMax: () => number
  getStep: () => number
  onChange: (value: number) => void
  getPageStep?: () => number
  getValueText?: () => string | undefined
  getValueFromPointer?: (event: PointerEvent) => number
  onPointerValue?: (value: number) => void
  isDisabled?: () => boolean
  orientation?: 'horizontal' | 'vertical'
}

export interface DragGestureOptions {
  canStart?: (event: PointerEvent) => boolean
  onStart?: (event: PointerEvent) => void
  onMove?: (event: PointerEvent) => void
  onEnd?: (event: PointerEvent, reason: DragGestureEndReason) => void
  /**
   * Delays capture until the pointer travels this many pixels. Useful when a
   * surface contains clickable children and only movement should become drag.
   */
  activationDistance?: number
  /**
   * Defaults to `none`, which is required for custom touch drags. Use `pan-x`
   * or `pan-y` only when the surface intentionally keeps native panning.
   */
  touchAction?: string | null
  preventDefault?: boolean
  stopPropagation?: boolean
  slider?: DragSliderOptions
}

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value))

/** The two arrows that point across a slider, not along it. */
const acrossSlider = (slider: DragSliderOptions, key: string): boolean =>
  slider.orientation === 'vertical'
    ? key === 'ArrowLeft' || key === 'ArrowRight'
    : key === 'ArrowUp' || key === 'ArrowDown'

/**
 * Shared pointer-drag lifecycle for Solid elements.
 *
 * The binding owns pointer capture, guarded release, pointer cancellation,
 * lost-capture recovery, and touch-action. Slider consumers can also opt into
 * the shared keyboard and ARIA contract without changing their visual skin.
 */
export function dragGesture(
  element: HTMLElement,
  optionsAccessor: Accessor<DragGestureOptions>,
): void {
  let activePointerId: number | null = null
  let pendingPointerId: number | null = null
  let pendingStartEvent: PointerEvent | null = null
  const initialTouchAction = element.style.touchAction
  element.dataset.dragGesture = ''

  const sliderIsDisabled = (slider: DragSliderOptions): boolean =>
    slider.isDisabled?.() ?? false

  const commitSliderValue = (
    slider: DragSliderOptions,
    value: number,
  ): void => {
    if (sliderIsDisabled(slider)) return
    slider.onChange(clamp(value, slider.getMin(), slider.getMax()))
  }

  createEffect(() => {
    const options = optionsAccessor()
    element.style.touchAction =
      options.touchAction === null
        ? initialTouchAction
        : (options.touchAction ?? 'none')

    const slider = options.slider
    if (slider === undefined) return

    const disabled = sliderIsDisabled(slider)
    element.dataset.dragSlider = ''
    element.setAttribute('role', 'slider')
    element.setAttribute('aria-label', slider.getAriaLabel())
    element.setAttribute('aria-valuemin', String(slider.getMin()))
    element.setAttribute('aria-valuemax', String(slider.getMax()))
    element.setAttribute('aria-valuenow', String(slider.getValue()))
    element.setAttribute('aria-orientation', slider.orientation ?? 'horizontal')
    element.setAttribute('aria-disabled', String(disabled))
    element.tabIndex = disabled ? -1 : 0

    const valueText = slider.getValueText?.()
    if (valueText === undefined) element.removeAttribute('aria-valuetext')
    else element.setAttribute('aria-valuetext', valueText)
  })

  const activatePointer = (
    startEvent: PointerEvent,
    activationEvent: PointerEvent,
  ): void => {
    const options = optionsAccessor()
    if (options.preventDefault !== false) activationEvent.preventDefault()
    if (options.stopPropagation === true) activationEvent.stopPropagation()

    try {
      element.setPointerCapture(activationEvent.pointerId)
    } catch {
      return
    }

    activePointerId = activationEvent.pointerId
    // pointerdown's preventDefault suppresses the browser's native focus, so
    // restore the native-range contract for sliders: click focuses, then the
    // keyboard adjusts. Non-focusable surfaces make this a no-op.
    if (options.slider !== undefined) element.focus({ preventScroll: true })
    options.onStart?.(startEvent)
  }

  const onPointerDown = (event: PointerEvent): void => {
    if (activePointerId !== null) {
      // A second finger while the first is dragging is ignored -- and the
      // first is dragging for exactly as long as the element holds its
      // capture. A drag whose ending never arrived (a system gesture taking
      // the touch, a dialog opening under the finger: browsers do not
      // always send the cancel they owe) left this id set for good, and
      // every later press returned here. Taps still worked, because a click
      // needs none of this; the surface simply could not be dragged again
      // until it was rebuilt. So a press that finds the old pointer gone
      // ends that drag on its behalf, and carries on as the new one.
      if (element.hasPointerCapture?.(activePointerId) !== false) return
      activePointerId = null
      optionsAccessor().onEnd?.(event, 'lostpointercapture')
    }
    // A stale pending press can linger: before activation there is no pointer
    // capture, so a sub-threshold press released outside the element never
    // delivers pointerup here. A fresh press supersedes it.
    if (pendingPointerId !== null) {
      pendingPointerId = null
      pendingStartEvent = null
    }

    const options = optionsAccessor()
    if (options.slider !== undefined && sliderIsDisabled(options.slider)) return
    if (options.canStart?.(event) === false) return

    if ((options.activationDistance ?? 0) > 0) {
      pendingPointerId = event.pointerId
      pendingStartEvent = event
      return
    }

    activatePointer(event, event)
  }

  const onPointerMove = (event: PointerEvent): void => {
    if (pendingPointerId === event.pointerId && pendingStartEvent !== null) {
      // No buttons means the press ended outside the element (we never saw
      // its pointerup because pending gestures hold no capture). Clear the
      // stale press instead of activating a drag from a hover: capturing a
      // hovering pointer silently no-ops, and the surface would otherwise
      // start "dragging" with nothing pressed.
      if (event.buttons === 0) {
        pendingPointerId = null
        pendingStartEvent = null
        return
      }
      const distance = Math.hypot(
        event.clientX - pendingStartEvent.clientX,
        event.clientY - pendingStartEvent.clientY,
      )
      if (distance < (optionsAccessor().activationDistance ?? 0)) return

      const startEvent = pendingStartEvent
      pendingPointerId = null
      pendingStartEvent = null
      activatePointer(startEvent, event)
    }

    if (activePointerId !== event.pointerId) return

    const options = optionsAccessor()
    options.onMove?.(event)

    const slider = options.slider
    if (slider?.getValueFromPointer === undefined) return
    const value = clamp(
      slider.getValueFromPointer(event),
      slider.getMin(),
      slider.getMax(),
    )
    const publishPointerValue = slider.onPointerValue ?? slider.onChange
    publishPointerValue(value)
  }

  const finishPointer = (
    event: PointerEvent,
    reason: DragGestureEndReason,
  ): void => {
    if (pendingPointerId === event.pointerId) {
      pendingPointerId = null
      pendingStartEvent = null
      return
    }
    if (activePointerId !== event.pointerId) return
    activePointerId = null

    if (
      reason !== 'lostpointercapture' &&
      element.hasPointerCapture?.(event.pointerId)
    ) {
      element.releasePointerCapture(event.pointerId)
    }

    optionsAccessor().onEnd?.(event, reason)
  }

  const onPointerUp = (event: PointerEvent): void =>
    finishPointer(event, 'pointerup')
  const onPointerCancel = (event: PointerEvent): void =>
    finishPointer(event, 'pointercancel')
  const onLostPointerCapture = (event: PointerEvent): void =>
    finishPointer(event, 'lostpointercapture')

  const onKeyDown = (event: KeyboardEvent): void => {
    const slider = optionsAccessor().slider
    if (slider === undefined || sliderIsDisabled(slider)) return
    // On a television the arrows are the remote's only way on. A slider that
    // kept all four held the focus for good.
    if (isTvDevice() && acrossSlider(slider, event.key)) return

    const step = Math.max(Number.EPSILON, slider.getStep())
    const pageStep = slider.getPageStep?.() ?? step * 10
    const current = slider.getValue()
    let next: number | undefined

    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        next = current - step
        break
      case 'ArrowRight':
      case 'ArrowUp':
        next = current + step
        break
      case 'PageDown':
        next = current - pageStep
        break
      case 'PageUp':
        next = current + pageStep
        break
      case 'Home':
        next = slider.getMin()
        break
      case 'End':
        next = slider.getMax()
        break
      default:
        return
    }

    event.preventDefault()
    commitSliderValue(slider, next)
  }

  element.addEventListener('pointerdown', onPointerDown)
  element.addEventListener('pointermove', onPointerMove)
  element.addEventListener('pointerup', onPointerUp)
  element.addEventListener('pointercancel', onPointerCancel)
  element.addEventListener('lostpointercapture', onLostPointerCapture)
  element.addEventListener('keydown', onKeyDown)

  onCleanup(() => {
    pendingPointerId = null
    pendingStartEvent = null
    const pointerId = activePointerId
    activePointerId = null
    if (pointerId !== null && element.hasPointerCapture?.(pointerId)) {
      element.releasePointerCapture(pointerId)
    }

    element.removeEventListener('pointerdown', onPointerDown)
    element.removeEventListener('pointermove', onPointerMove)
    element.removeEventListener('pointerup', onPointerUp)
    element.removeEventListener('pointercancel', onPointerCancel)
    element.removeEventListener('lostpointercapture', onLostPointerCapture)
    element.removeEventListener('keydown', onKeyDown)
  })
}
