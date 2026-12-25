// How the Add music dialog moves: it opens out of the button that was pressed,
// folds back into it, and grows or shrinks to what it holds. One curve, and
// each movement answers a press and then rests.
import { deviceTier } from '@/lib/device-tier'
import styles from './NightMusicImport.module.css'

/** --import-ease in the stylesheet. */
const CURVE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const OPEN_MS = 340
const FOLD_MS = 220
const GROW_MS = 320
/** The empty shape has the button's colour only while it has its size: the
 *  dialog's by the time it has grown, and the button's again once it is home. */
const TINT_MS = 45
const TINT_BACK = { delay: 70, duration: 60 }
/** Where the stylesheet makes it a sheet at the bottom of a phone. */
const SHEET = '(max-width: 36rem)'

/** Nothing moves for a visitor who asked for that, on a device with nothing to
 *  spare, or in a browser that cannot. */
function still(): boolean {
  return (
    typeof Element.prototype.animate !== 'function' ||
    deviceTier() === 'low' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

const isSheet = (): boolean => window.matchMedia(SHEET).matches

const isDrawn = (element: Element): boolean => {
  const { width, height } = element.getBoundingClientRect()
  return width > 0 && height > 0
}

/** The button the dialog comes out of: the one pressed for it, or else (a file
 *  was dropped, or the menu it was in has closed) the room's own Add music. */
export function homeOf(pressed: Element | null): Element | null {
  if (pressed !== null && isDrawn(pressed)) return pressed
  return (
    [...document.querySelectorAll('[data-add-music]')].find(isDrawn) ?? null
  )
}

/** An element's place and corners, as a frame the empty shape takes. */
function frameOf(element: Element): Keyframe {
  const { left, top, width, height } = element.getBoundingClientRect()
  const { borderRadius } = window.getComputedStyle(element)
  return {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    // A pill's 999px would keep the whole way round.
    borderRadius: `${Math.min(parseFloat(borderRadius), height / 2)}px`,
  }
}

/** With no button in sight it comes and goes where it stands, a little smaller. */
function smaller(panel: Element): Keyframe {
  const { left, top, width, height } = panel.getBoundingClientRect()
  return {
    ...frameOf(panel),
    left: `${left + width * 0.04}px`,
    top: `${top + height * 0.04}px`,
    width: `${width * 0.92}px`,
    height: `${height * 0.92}px`,
  }
}

const away = (panel: Element, home: Element | null): Keyframe =>
  home !== null && isDrawn(home) ? frameOf(home) : smaller(panel)

/** The button's own ground, or the dialog's where it has none in sight. */
const tintOf = (panel: Element, home: Element | null): Keyframe => ({
  backgroundColor: window.getComputedStyle(
    home !== null && isDrawn(home) ? home : panel,
  ).backgroundColor,
})

function emptyShape(): HTMLElement {
  const shape = document.createElement('div')
  shape.className = styles.skin
  shape.setAttribute('aria-hidden', 'true')
  return shape
}

/** Open the dialog, already in place, out of the button. Only its empty shape
 *  travels, so nothing in it is stretched and a press on it counts at once. */
export function unfold(panel: HTMLElement, home: Element | null): void {
  if (still()) return
  if (isSheet()) {
    panel.animate(
      [{ transform: 'translateY(calc(100% + 1rem))' }, { transform: 'none' }],
      { duration: OPEN_MS, easing: CURVE },
    )
    return
  }
  const shape = emptyShape()
  panel.before(shape)
  const travel = shape.animate([away(panel, home), frameOf(panel)], {
    duration: OPEN_MS,
    easing: CURVE,
  })
  travel.onfinish = travel.oncancel = () => shape.remove()
  shape.animate([tintOf(panel, home), tintOf(panel, null)], TINT_MS)
  panel.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }],
    {
      duration: OPEN_MS,
    },
  )
}

/** Fold it back. The dialog itself is gone at once, for the keyboard and for a
 *  screen reader; its empty shape goes home on a copy of the scrim. */
export function fold(panel: HTMLElement, home: Element | null): void {
  const scrim = panel.parentElement
  if (still() || scrim === null || !panel.isConnected) return
  const copy = scrim.cloneNode(false) as HTMLElement
  copy.setAttribute('aria-hidden', 'true')
  copy.style.animation = 'none'
  copy.style.pointerEvents = 'none'
  const shape = emptyShape()
  // Closed while it still opens, it turns round where it is.
  const place = frameOf(scrim.querySelector(`.${styles.skin}`) ?? panel)
  copy.append(shape)
  document.body.append(copy)
  shape.animate(
    [
      place,
      isSheet()
        ? { ...place, top: `${window.innerHeight}px` }
        : away(panel, home),
    ],
    { duration: FOLD_MS, easing: CURVE, fill: 'forwards' },
  )
  if (!isSheet())
    shape.animate([tintOf(panel, null), tintOf(panel, home)], {
      ...TINT_BACK,
      fill: 'forwards',
    })
  const fade = copy.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }],
    { duration: FOLD_MS, fill: 'forwards' },
  )
  fade.onfinish = fade.oncancel = () => copy.remove()
}

/** Grow or shrink with what the dialog holds, in one movement. Returns the stop. */
export function growWithContent(panel: HTMLElement): () => void {
  if (still()) return () => undefined
  let rest = panel.offsetHeight
  let moving: Animation | undefined
  const settle = (): void => {
    moving = undefined
    delete panel.dataset.growing
  }
  const follow = (): void => {
    // In mid-movement the height on screen is the one to go on from.
    const from = moving === undefined ? rest : panel.offsetHeight
    if (moving !== undefined) {
      moving.oncancel = null
      moving.cancel()
      settle()
    }
    rest = panel.offsetHeight
    if (Math.abs(rest - from) < 2) return
    panel.dataset.growing = ''
    moving = panel.animate([{ height: `${from}px` }, { height: `${rest}px` }], {
      duration: GROW_MS,
      easing: CURVE,
    })
    moving.onfinish = moving.oncancel = settle
  }
  // Its callback runs before the page is drawn, so the new height is never
  // seen before the movement towards it has begun.
  const watch = new MutationObserver(follow)
  watch.observe(panel, { childList: true, subtree: true, characterData: true })
  // What changes its height by itself: the window, a late line, a font.
  const drawn = new ResizeObserver(() => {
    if (moving === undefined) rest = panel.offsetHeight
  })
  drawn.observe(panel)
  return () => {
    watch.disconnect()
    drawn.disconnect()
  }
}
