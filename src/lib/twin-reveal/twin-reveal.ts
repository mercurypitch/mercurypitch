// ============================================================
// Twin reveal — the card that turns until it shows the voice twin
// ============================================================
//
// One reveal for the website and the phone app, without a framework: make it
// while the singer is still busy, mount it when their result is due, let go
// of it when the view closes.
//
//   const reveal = createTwinReveal({ card, materials, ... })  // prints now
//   reveal.mount({ host, pool, ring, needs, onLayout, onDone })  // plays
//   reveal.dispose()
//
// Printing takes long enough to be seen (five sheets of 1024 by 1600), so it
// runs in slices between frames, before the first frame is due. What the
// device cannot do is left out in the order of frame-ladder.ts; where there
// is no live drawing at all (no WebGL 2, one drawn by the CPU, a lost
// context) the end picture stands there at once, and with motion switched
// off so does the live card's.
//
// Nobody waits for it: whatever goes wrong in here, `onDone(true)` comes, and
// with it the words and the button that lead on.

import { meetingHeight } from './card-edge'
import type { RevealCard, Sheet } from './card-print'
import { blankSheet, packMask, printRangeSide, printTwinSide, shred, shredSide, } from './card-print'
import type { CardRenderer } from './card-renderer'
import { createCardRenderer } from './card-renderer'
import type { PaintSheet } from './flat-card'
import { placeFlatCard, printFlatCard, printFloor } from './flat-card'
import { createFrameLadder } from './frame-ladder'
import type { RevealLook } from './reveal-clock'
import { clamp, lookAt, mix, REVEAL_DONE, REVEAL_END, REVEAL_LAND, SKIP_SECONDS, skipFrom, skipLook, } from './reveal-clock'
import type { StageLayout, StageNeeds } from './reveal-frame'
import { cardFrame, poolOpacity, poolScale, ringAt, stageLayout, } from './reveal-frame'

/** What came out of the preparation: the moving card, its end picture, or neither. */
export type RevealKind = 'live' | 'flat' | 'none'

export interface TwinRevealOptions {
  readonly card: RevealCard
  /**
   * Loads what the print needs (the card's font, the twin's picture) and
   * answers with the painter. It settles whatever happens to either.
   */
  readonly materials: () => Promise<PaintSheet>
  /** Whether a renderer's name is that of one drawn by the CPU. */
  readonly isSoftware: (renderer: unknown) => boolean
  /** Motion is switched off. */
  readonly still: boolean
  /** Where on the frame ladder this device starts. */
  readonly startStep?: number
  /** Takes a WebGL drawn by the CPU. For pictures in a test, never on a page. */
  readonly software?: boolean
}

export interface RevealStage {
  /** Fills the stage: holds the card and takes the touches. */
  readonly host: HTMLElement
  /** The pool of light (900 px wide) and the ring (600 px), both at 0, 0. */
  readonly pool: HTMLElement
  readonly ring: HTMLElement
  /** Seen before: it opens on its end. */
  readonly seen?: boolean
  /** What the card has to leave free, asked at every new measure. */
  readonly needs: () => StageNeeds
  /** New measures: put the words and the buttons where they belong. */
  readonly onLayout: (layout: StageLayout) => void
  /** The turning card stands still on the twin: a tap in the hand, a sound. */
  readonly onLand?: () => void
  /** True as the card comes to rest, false as it starts again. */
  readonly onDone: (done: boolean) => void
  /** Whether there is a sequence to play here: once known, and as it changes. */
  readonly onCanPlay: (can: boolean) => void
}

export interface TwinReveal {
  /** Settles once the card can be drawn, and never rejects. */
  readonly ready: Promise<RevealKind>
  /** Takes the stage and plays as soon as the card is ready. */
  readonly mount: (stage: RevealStage) => void
  /** From the start, or the end picture at once where nothing can move. */
  readonly play: () => void
  /** Brings the card to its end, the short way round. One that is still on
   *  its way opens there. */
  readonly skip: () => void
  /** Holds one moment, in seconds. */
  readonly seek: (t: number) => void
  readonly setStill: (still: boolean) => void
  /** Measures the stage again: its needs changed. */
  readonly relayout: () => void
  readonly dispose: () => void
}

/** The driver gets this long for the program. */
const LINK_WAIT_MS = 10_000
/** With no sign of an end after this long on screen, the end is shown. */
const WATCH_MS = 16_000
/** More device pixels than this cost memory and show nothing. */
const MOST_PIXELS = 8_500_000
const LONGEST_FRAME = 0.05
/** In degrees a second. A card let go of keeps no more speed than this, and
 *  swings on to the next side at most. Whirling round and round, it made a
 *  tablet's screen flash more often than WCAG 2.3.1 allows. */
const MOST_SWING = 640

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })

export function createTwinReveal(options: TwinRevealOptions): TwinReveal {
  const { card } = options
  const ladder = createFrameLadder(options.startStep)
  let still = options.still
  let gone = false
  let kind: RevealKind | null = null
  let stage: RevealStage | null = null
  let layout: StageLayout | null = null
  let paint: PaintSheet | null = null
  let renderer: CardRenderer | null = null
  let canvas: HTMLCanvasElement | null = null
  let flat: { holder: HTMLElement; face: Sheet; floor: Sheet | null } | null =
    null
  // The ladder's last word: this device gets the end picture only.
  let tooSlow = false
  // Somebody tapped before there was a card.
  let hurried = false

  // ── Preparing ─────────────────────────────────────────────

  /** Lets the page have its turn between two slices of work. */
  const breath = (): Promise<void> => {
    const idle = (window as Partial<Pick<Window, 'requestIdleCallback'>>)
      .requestIdleCallback
    // Somebody is waiting: no longer than a turn of the event loop.
    if (stage !== null || typeof idle !== 'function') return wait(0)
    return new Promise((resolve) => {
      idle.call(window, () => resolve(), { timeout: 200 })
    })
  }

  const openRenderer = (): void => {
    const made = document.createElement('canvas')
    try {
      renderer = createCardRenderer(made, {
        isSoftware: options.isSoftware,
        software: options.software,
        onLost: lostContext,
        meet: meetingHeight(card.range, card.band),
      })
      canvas = renderer === null ? null : made
    } catch {
      renderer = null
    }
  }

  const dropRenderer = (): void => {
    renderer?.dispose()
    renderer = null
    canvas?.remove()
    canvas = null
  }

  const startRenderer = (): void => {
    try {
      renderer?.start()
    } catch {
      // No shader to be had: the flat picture, as without a context.
      dropRenderer()
    }
  }

  /** Prints and sends the five sheets, a slice at a time. */
  const printLive = async (painter: PaintSheet): Promise<boolean> => {
    const slices: (() => void)[] = []
    for (const [print, ink, mask] of [
      [printTwinSide, 'tA', 'mA'],
      [printRangeSide, 'tB', 'mB'],
    ] as const) {
      let side: ReturnType<typeof printTwinSide> | null = null
      let packed: Sheet | null = null
      slices.push(
        () => {
          side = print(card)
        },
        () => {
          if (side !== null) renderer?.upload(ink, side.ink.canvas)
        },
        () => {
          if (side === null) return
          packed = packMask(side)
          shredSide(side)
        },
        () => {
          if (packed === null) return
          renderer?.upload(mask, packed.canvas)
          shred(packed)
        },
      )
    }
    slices.push(() => {
      const sheet = blankSheet()
      painter(sheet.ctx, sheet.canvas.width, sheet.canvas.height)
      renderer?.upload('tP', sheet.canvas)
      shred(sheet)
    })
    for (const slice of slices) {
      await breath()
      if (gone || renderer === null) return false
      slice()
    }
    const late = performance.now() + LINK_WAIT_MS
    while (renderer?.linked() === false) {
      if (performance.now() > late) return false
      await wait(30)
      if (gone) return false
    }
    if (renderer === null) return false
    // The first draw makes the driver finish what it put off; do it unseen.
    // At one second it shows its edge, which glows.
    renderer.resize(64, 104, 1)
    const unseen = stageLayout(64, 104)
    for (const t of [0, 1, 2.6, REVEAL_END]) {
      renderer.draw({ ...cardFrame(lookAt(t), unseen), mirror: 1 })
    }
    return true
  }

  const printFlat = (): boolean => {
    if (paint === null) return false
    try {
      const face = printFlatCard(card, paint)
      const holder = document.createElement('div')
      holder.append(face.canvas)
      flat = { holder, face, floor: null }
      return true
    } catch {
      return false
    }
  }

  const prepare = async (): Promise<RevealKind> => {
    const coming = options.materials()
    // Awaited below; until then a failure is nobody's news.
    coming.catch(() => undefined)
    for (const step of [openRenderer, startRenderer]) {
      await breath()
      if (gone) return 'none'
      step()
    }
    const painter = await coming
    if (gone) return 'none'
    paint = painter
    try {
      if (renderer !== null && (await printLive(painter))) return 'live'
    } catch {
      // No 2D canvas, no memory for one, or a program that will not link.
    }
    dropRenderer()
    if (gone) return 'none'
    await breath()
    return !gone && printFlat() ? 'flat' : 'none'
  }

  // ── The clock ─────────────────────────────────────────────

  let t = 0
  let playing = false
  let skipping: { from: RevealLook; k: number } | null = null
  let landed = false
  let done = false
  /** The timer that shows the end when nothing else does. */
  let watch = 0
  let playable: boolean | null = null

  // The hand on the resting card: dragged to `yaw`, springing to `to`.
  const hand = { yaw: 0, pitch: 0, speed: 0, to: null as number | null }
  const hover = { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0 }
  let press: {
    id: number
    x: number
    y: number
    yaw: number
    moved: number
    at: number
  } | null = null

  const look = (): RevealLook =>
    skipping === null ? lookAt(t) : skipLook(skipping.from, skipping.k)

  const hovering = (): boolean =>
    Math.abs(hover.toX - hover.x) +
      Math.abs(hover.toY - hover.y) +
      Math.abs(hover.vx) +
      Math.abs(hover.vy) >
    0.002

  const moving = (): boolean =>
    playing ||
    skipping !== null ||
    press !== null ||
    hand.to !== null ||
    hovering()

  const setDone = (now: boolean): void => {
    if (done === now) return
    done = now
    if (now) window.clearTimeout(watch)
    stage?.onDone(now)
  }

  const land = (): void => {
    if (landed) return
    landed = true
    stage?.onLand?.()
  }

  const canPlay = (): boolean => kind === 'live' && !still && !tooSlow

  const tellPlayable = (): void => {
    const now = canPlay()
    if (stage === null || kind === null || now === playable) return
    playable = now
    stage.onCanPlay(now)
  }

  // ── Drawing ───────────────────────────────────────────────

  /** A card at rest is drawn once, so it is drawn as sharp as it gets. */
  const sharpen = (): void => {
    if (renderer === null || layout === null) return
    const { width, height } = layout
    const wanted = moving() && !tooSlow ? ladder.step().density : 2
    const density = Math.min(
      wanted,
      window.devicePixelRatio > 0 ? window.devicePixelRatio : 1,
      Math.sqrt(MOST_PIXELS / (width * height)),
    )
    renderer.resize(width, height, density)
  }

  const draw = (): void => {
    if (stage === null || layout === null) return
    const now = look()
    const frame = cardFrame(
      now,
      layout,
      {
        yaw: hand.yaw,
        pitch: hand.pitch,
        hoverX: hover.x,
        hoverY: hover.y,
      },
      still,
    )
    // Not before the card is ready: the first draw waits for the driver.
    if (renderer !== null && kind === 'live') {
      sharpen()
      renderer.draw(
        ladder.step().mirror || !moving() ? frame : { ...frame, mirror: 0 },
      )
    }
    const { pool, ring } = stage
    const at = `translate(${frame.x}px,${frame.y}px)`
    pool.style.transform = `${at} scale(${poolScale(frame.height, layout.wide)})`
    const lit = mix(poolOpacity(t), 1, skipping?.k ?? 0)
    pool.style.opacity = lit.toFixed(3)
    const light =
      skipping !== null || !canPlay()
        ? { scale: 1, opacity: 0 }
        : ringAt(t, frame.height)
    ring.style.transform = `${at} scale(${light.scale.toFixed(3)})`
    ring.style.opacity = light.opacity.toFixed(3)
  }

  // ── The loop ──────────────────────────────────────────────

  let frameId = 0
  let last = 0

  const wake = (): void => {
    if (frameId !== 0 || gone || stage === null) return
    last = 0
    frameId = window.requestAnimationFrame(tick)
  }

  const finish = (): void => {
    t = REVEAL_END
    playing = false
    skipping = null
    draw()
    setDone(true)
  }

  const advanceTurn = (dt: number): void => {
    if (skipping !== null) {
      skipping.k += dt / SKIP_SECONDS
      if (skipping.k >= 1) {
        land()
        finish()
      }
    } else if (playing) {
      t = Math.min(REVEAL_END, t + dt)
      if (t >= REVEAL_LAND) land()
      if (t >= REVEAL_DONE) setDone(true)
      if (t >= REVEAL_END) playing = false
    }
  }

  /** The card, let go of, swings on to the side it turns to. */
  const advanceHand = (dt: number): void => {
    if (press !== null || hand.to === null) return
    if (still) {
      hand.yaw = hand.to
      hand.speed = 0
    } else {
      hand.speed += ((hand.to - hand.yaw) * 90 - hand.speed * 17) * dt
      hand.yaw += hand.speed * dt
    }
    hand.pitch *= 1 - Math.min(1, dt * 9)
    if (Math.abs(hand.to - hand.yaw) < 0.05 && Math.abs(hand.speed) < 0.5) {
      hand.yaw = hand.to
      hand.to = null
      hand.pitch = 0
    }
  }

  const advanceHover = (dt: number): void => {
    if (!hovering()) return
    hover.vx += ((hover.toX - hover.x) * 34 - hover.vx * 8.4) * dt
    hover.vy += ((hover.toY - hover.y) * 34 - hover.vy * 8.4) * dt
    hover.x += hover.vx * dt
    hover.y += hover.vy * dt
  }

  const advance = (dt: number): void => {
    advanceTurn(dt)
    advanceHand(dt)
    advanceHover(dt)
  }

  function tick(now: number): void {
    frameId = 0
    if (gone) return
    const ms = last === 0 ? 0 : now - last
    last = now
    if (ms > 0) {
      const verdict = ladder.feed(ms)
      if (verdict === 'flat') {
        tooSlow = true
        tellPlayable()
        if (playing || skipping !== null) finish()
      }
    }
    advance(Math.min(LONGEST_FRAME, ms / 1000))
    draw()
    if (moving()) frameId = window.requestAnimationFrame(tick)
  }

  // ── Playing, skipping, turning by hand ────────────────────

  const atRest = (): void => {
    Object.assign(hand, { yaw: 0, pitch: 0, speed: 0, to: null })
    Object.assign(hover, { x: 0, y: 0, vx: 0, vy: 0, toX: 0, toY: 0 })
    press = null
  }

  const play = (): void => {
    if (gone || kind === null || stage === null) return
    atRest()
    skipping = null
    if (!canPlay()) {
      finish()
      return
    }
    t = 0
    playing = true
    landed = false
    setDone(false)
    armWatch()
    draw()
    wake()
  }

  const skip = (): void => {
    if (kind === null) hurried = true
    if (!playing || skipping !== null || t >= REVEAL_END - 0.15) return
    skipping = { from: skipFrom(t), k: 0 }
    playing = false
    wake()
  }

  const onDown = (e: PointerEvent): void => {
    if (!done) {
      skip()
      return
    }
    if (kind !== 'live' || press !== null || e.button > 0) return
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: hand.yaw,
      moved: 0,
      at: e.timeStamp,
    }
    hand.speed = 0
    try {
      stage?.host.setPointerCapture(e.pointerId)
    } catch {
      // The pointer is already gone.
    }
  }

  const onMove = (e: PointerEvent): void => {
    if (press !== null && e.pointerId === press.id) {
      const dx = e.clientX - press.x
      const dy = e.clientY - press.y
      const yaw = press.yaw + dx * 0.62
      const dt = Math.max(0.008, (e.timeStamp - press.at) / 1000)
      hand.speed = 0.6 * hand.speed + (0.4 * (yaw - hand.yaw)) / dt
      hand.yaw = yaw
      hand.pitch = clamp(dy * 0.08, -14, 14)
      press.at = e.timeStamp
      press.moved = Math.max(press.moved, Math.hypot(dx, dy))
      wake()
      return
    }
    const mouse = e.pointerType === 'mouse'
    if (!mouse || !done || still || kind !== 'live') return
    if (stage === null || layout === null) return
    const box = stage.host.getBoundingClientRect()
    const reach = layout.rest.height * 0.5
    hover.toX = clamp((e.clientX - box.left - layout.rest.x) / reach, -1, 1)
    hover.toY = clamp((e.clientY - box.top - layout.rest.y) / reach, -1, 1)
    wake()
  }

  const onUp = (e: PointerEvent): void => {
    if (press === null || e.pointerId !== press.id) return
    hand.speed = clamp(hand.speed, -MOST_SWING, MOST_SWING)
    const here = hand.yaw / 180
    const swung = Math.round(here + (hand.speed * 0.28) / 180)
    // A tap turns it over; a drag lets it swing on to the nearer side, and never
    // past the next one.
    const sides =
      press.moved < 6
        ? Math.round(here) + 1
        : clamp(swung, Math.floor(here), Math.ceil(here))
    hand.to = sides * 180
    press = null
    wake()
  }

  const onLeave = (): void => {
    hover.toX = 0
    hover.toY = 0
    wake()
  }

  // ── The stage ─────────────────────────────────────────────

  let sizes: ResizeObserver | null = null

  const relayout = (): void => {
    if (gone || stage === null) return
    const { clientWidth, clientHeight } = stage.host
    // Not laid out (or hidden): the last good measures stay.
    if (clientWidth <= 0 || clientHeight <= 0) return
    layout = stageLayout(clientWidth, clientHeight, stage.needs())
    stage.onLayout(layout)
    if (flat !== null) {
      if (layout.wide && flat.floor === null) {
        flat.floor = printFloor(flat.face.canvas)
        flat.holder.append(flat.floor.canvas)
      }
      placeFlatCard(
        stage.host,
        flat.holder,
        flat.face.canvas,
        flat.floor?.canvas ?? null,
        layout,
      )
    }
    draw()
  }

  /** Puts what there is to see on the stage, and starts. */
  const begin = (): void => {
    if (gone || stage === null || kind === null) return
    const picture = canvas ?? flat?.holder
    if (picture != null) stage.host.append(picture)
    relayout()
    tellPlayable()
    // Nor does it start on somebody who already has the end before them.
    if (stage.seen === true || hurried || done) finish()
    else play()
  }

  function armWatch(): void {
    window.clearTimeout(watch)
    watch = window.setTimeout(() => {
      if (gone || done) return
      if (document.visibilityState === 'hidden') armWatch()
      else finish()
    }, WATCH_MS)
  }

  /** Back from another tab, where no frame was drawn: the watch starts anew. */
  const onShown = (): void => {
    if (!done && document.visibilityState !== 'hidden') armWatch()
  }

  const mount = (next: RevealStage): void => {
    if (gone || stage !== null) return
    stage = next
    const { host } = next
    host.addEventListener('pointerdown', onDown)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerup', onUp)
    host.addEventListener('pointercancel', onUp)
    host.addEventListener('pointerleave', onLeave)
    if (typeof ResizeObserver === 'function') {
      sizes = new ResizeObserver(relayout)
      sizes.observe(host)
    }
    document.addEventListener('visibilitychange', onShown)
    relayout()
    armWatch()
    if (kind !== null) begin()
  }

  // A context that is gone stays gone: the end picture takes its place.
  function lostContext(): void {
    if (gone || kind !== 'live') {
      dropRenderer()
      return
    }
    dropRenderer()
    kind = printFlat() ? 'flat' : 'none'
    begin()
  }

  const dispose = (): void => {
    if (gone) return
    gone = true
    window.cancelAnimationFrame(frameId)
    window.clearTimeout(watch)
    document.removeEventListener('visibilitychange', onShown)
    sizes?.disconnect()
    if (stage !== null) {
      const { host } = stage
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerup', onUp)
      host.removeEventListener('pointercancel', onUp)
      host.removeEventListener('pointerleave', onLeave)
    }
    dropRenderer()
    if (flat !== null) {
      flat.holder.remove()
      shred(flat.face, ...(flat.floor === null ? [] : [flat.floor]))
      flat = null
    }
    paint = null
    stage = null
  }

  const ready = prepare()
    .catch((): RevealKind => 'none')
    .then((made) => {
      // A context lost at the very end has already settled it.
      kind = made === 'live' && renderer === null ? 'none' : made
      if (kind === 'none' && !gone) dropRenderer()
      begin()
      return kind
    })

  return {
    ready,
    mount,
    play,
    skip,
    seek(at) {
      playing = false
      skipping = null
      t = clamp(at, 0, REVEAL_END)
      draw()
      setDone(t >= REVEAL_DONE)
    },
    setStill(next) {
      still = next
      tellPlayable()
      if (next && (playing || skipping !== null)) finish()
      else draw()
    },
    relayout,
    dispose,
  }
}
