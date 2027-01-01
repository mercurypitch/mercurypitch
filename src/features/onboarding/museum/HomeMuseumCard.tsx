// ============================================================
// HomeMuseumCard — the Room Hall on Home, door by door
// ============================================================
//
// The marble hall in a card, seen as one walks along it: one door stands whole
// in the middle with its name under it, its light on and its glass open. A
// swipe, the wheel, an arrow key or a press on the door beside it brings the
// next one there, with a short note, and a press on the one in the middle
// opens the room.
//
// hall-swing.ts hears the hand, hall-card-view.ts says what stands where, and
// marble-hall.ts paints. This puts them together, for as long as Home shows.

import type { JSX } from 'solid-js'
import { batch, createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { deviceTier } from '@/lib/device-tier'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { leaveFor, LEAVING_MS, onShownAgain } from '@/lib/page-leave'
import { flowOpen, openMuseumHall } from '@/stores/onboarding-store'
import { theme, themeSource } from '@/stores/theme-store'
import { setActiveTab } from '@/stores/ui-store'
import type { RoomTarget } from '../rooms'
import { letDoorsSound, wakeDoorSounds } from './door-sounds'
import { DoorSoundsSwitch } from './DoorSoundsSwitch'
import type { HallCardView } from './hall-card-view'
import { HALL_CRYSTALS, rimOf, seeHall, smooth } from './hall-card-view'
import { cameraAt, frameHall, HALL_DOORS, onCard, stopAt, strideAt, } from './hall-view'
import { HOME_MUSEUM_CARD } from './home-museum-card.messages'
import styles from './HomeMuseumCard.module.css'
import type { MarbleHall } from './marble-hall'
import { createMarbleHall } from './marble-hall'
import type { AtmosphereChoice, MuseumBay, MuseumDockRoom, ResolvedAtmosphere, } from './museum-data'
import { MUSEUM_BAYS, MUSEUM_DOCK_ROOMS, resolveAtmosphere, } from './museum-data'
import { MUSEUM_ROOMS } from './museum-rooms.messages'
import { MuseumSkyCanvas } from './MuseumSkyCanvas'
import { hasRoom, useRoomHall } from './useRoomHall'

/** The way into a room, seconds. A tab opens after the first half, ms. */
const WALK_IN = 0.46
const TAB_OPENS_AFTER = 240
/** How fast day turns into night, and how long the sky waits for the stone to
 *  be loaded, so that they turn together, ms. */
const TURNING = 5.4
const STONE_IS_LATE = 4_000
/** The pictures are loaded when the card is this near to the window, px. */
const NEAR = 600
/** A card this wide has room for the arrows beside the three rooms, px. */
const ARROWS_FROM = 740
/** With less motion a door is there without a way, out of a short fade, ms. */
const FADE = 200

const NO_PARALLAX = { x: 0, y: 0 }

/** As sharp as a phone is. A desk sees the doors from further away. */
const sharpest = (width: number): number =>
  deviceTier() === 'low' ? 1 : width < 640 ? 3 : 2

/** Says whether an element is this near to what one sees of the page. */
function watchNearness(
  element: HTMLElement,
  margin: number,
  tell: (near: boolean) => void,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    tell(true)
    return () => undefined
  }
  const observer = new IntersectionObserver(
    (entries) => tell(entries[entries.length - 1].isIntersecting),
    // Around the app's own scroller: around the window, no margin counts.
    {
      root: element.closest('.main-content'),
      rootMargin: `${margin}px 0px`,
    },
  )
  observer.observe(element)
  return () => observer.disconnect()
}

interface GlyphProps {
  readonly d: string
  readonly size: number
  readonly children?: JSX.Element
}

function Glyph(props: GlyphProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      width={props.size}
      height={props.size}
      fill="none"
      stroke="currentColor"
      stroke-width="1.9"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {props.children}
      <path d={props.d} />
    </svg>
  )
}

const ARCH = 'M4 20V11a8 8 0 0 1 16 0v9M9 20v-8a3 3 0 0 1 6 0v8M3 20h18'
const EXPAND = 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'
const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z'
const RAYS =
  'M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8'

export function HomeMuseumCard(): JSX.Element {
  let stageRef: HTMLDivElement | undefined
  let marbleRef: HTMLDivElement | undefined
  let namesRef: HTMLDivElement | undefined
  let glintRef: HTMLSpanElement | undefined

  const [frame, setFrame] = createSignal(frameHall(0, 0))
  /** A room is opening: the card takes no other press, and walks into it. */
  const [opening, setOpening] = createSignal(false)

  const hall = useRoomHall({
    still: prefersReducedMotion,
    stride: (place, stops) => strideAt(frame(), stops, place),
    onFrame: (seconds) => drawFrame(seconds),
    onStay: (stop) => greet(stop),
    shut: opening,
  })
  const { rooms, chosen, door, swing } = hall
  const bay = (): MuseumBay => MUSEUM_BAYS[door()]
  const dockRooms = createMemo<readonly MuseumDockRoom[]>(() =>
    MUSEUM_DOCK_ROOMS.filter(
      (room) =>
        !(room.key === 'lessons' && IS_NATIVE_BUILD) &&
        hasRoom(room.getTarget()),
    ),
  )

  // ── What one sees ──
  const [at, setAt] = createSignal(swing.at())
  const [zoom, setZoom] = createSignal(0)
  const [widths, setWidths] = createSignal<readonly number[]>([])
  const view = createMemo<HallCardView>(() =>
    seeHall({
      frame: frame(),
      rooms: rooms(),
      at: at(),
      zoom: zoom(),
      widths: widths(),
    }),
  )
  const [moving, setMoving] = createSignal(false)
  const [inView, setInView] = createSignal(true)
  const [drawn, setDrawn] = createSignal(false)

  // ── Day and night ──
  const [choice, setChoice] = createSignal<AtmosphereChoice>('auto')
  const [hour, setHour] = createSignal(new Date().getHours())
  const wanted = createMemo<ResolvedAtmosphere>(() =>
    resolveAtmosphere(choice(), theme(), themeSource(), hour()),
  )
  const [sky, setSky] = createSignal(untrack(wanted))
  const otherSky = (): ResolvedAtmosphere =>
    wanted() === 'night' ? 'day' : 'night'
  let marble: MarbleHall | undefined
  let late: number | undefined
  // The sky turns with the stone, as soon as that is loaded.
  const turn = (): void => {
    const next = wanted()
    window.clearTimeout(late)
    if (marble === undefined || marble.has(next)) setSky(next)
    else late = window.setTimeout(() => setSky(next), STONE_IS_LATE)
  }
  createEffect(() => {
    marble?.want(wanted())
    turn()
  })
  createEffect(() => {
    void sky()
    swing.wake()
  })

  // ── One frame ──
  let day = untrack(sky) === 'day' ? 1 : 0
  let walked = 0

  function drawFrame(seconds: number): boolean {
    const still = prefersReducedMotion()
    const noon = sky() === 'day' ? 1 : 0
    day += (noon - day) * (1 - Math.exp(-seconds * TURNING))
    if (still || Math.abs(noon - day) < 0.004) day = noon
    const inside = opening() && !still ? 1 : 0
    const step = seconds / WALK_IN
    walked =
      inside > walked
        ? Math.min(inside, walked + step)
        : Math.max(inside, walked - step)
    batch(() => {
      setAt(swing.at())
      setZoom(smooth(walked))
      setMoving(swing.moving() || swing.pulled())
    })
    marble?.draw({ ...view(), day })
    return day !== noon || walked !== inside
  }

  /** A spark where the arch of the door is highest. */
  function greet(stop: number): void {
    if (glintRef === undefined || typeof glintRef.animate !== 'function') return
    if (prefersReducedMotion()) {
      stageRef?.animate([{ opacity: 0.4 }, { opacity: 1 }], FADE)
      return
    }
    const painted = HALL_DOORS[rooms()[stop]]
    const box = onCard(frame(), cameraAt(frame(), rooms()[stop]), painted)
    glintRef.style.left = `${box.left + painted.crown * (box.right - box.left)}px`
    glintRef.style.top = `${box.top}px`
    glintRef.animate(
      [
        { opacity: 0, transform: 'scale(0.5)' },
        { opacity: 1, transform: 'scale(1)', offset: 0.22 },
        { opacity: 0, transform: 'scale(1.25)' },
      ],
      { duration: 460, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    )
  }

  // ── Into a room ──
  let opens: number | undefined
  let forget = (): void => undefined
  const comeBack = (): void => {
    window.clearTimeout(opens)
    forget()
    setOpening(false)
    swing.wake()
  }
  const open = (stop: number): void => {
    const { target } = MUSEUM_BAYS[rooms()[stop]]
    swing.go(stop, { quick: true, silent: true })
    setOpening(true)
    if (target.kind === 'page') {
      // The card stays as it is while the page goes: Back may bring it so, and
      // a page that never comes leaves it standing (page-leave.ts).
      forget = onShownAgain(comeBack)
      opens = window.setTimeout(comeBack, LEAVING_MS)
      leaveFor(target.href)
      return
    }
    const { tab } = target
    if (prefersReducedMotion()) setActiveTab(tab)
    else opens = window.setTimeout(() => setActiveTab(tab), TAB_OPENS_AFTER)
  }
  const openDockRoom = (target: RoomTarget): void => {
    if (target.kind === 'tab') setActiveTab(target.tab)
    else leaveFor(target.href)
  }

  // ── The hand ──
  const doorUnder = (event: MouseEvent): number => {
    const box = stageRef?.getBoundingClientRect()
    if (box === undefined) return -1
    const x = event.clientX - box.left
    return stopAt(frame(), view().camera, rooms(), x, event.clientY - box.top)
  }
  const focusName = (stop: number): void => {
    namesRef
      ?.querySelector<HTMLElement>(`[data-stop="${stop}"]`)
      ?.focus({ preventScroll: true })
  }

  const handleClick = (event: MouseEvent): void => {
    if (opening()) return
    const name =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-stop]')
        : null
    const stop = name === null ? doorUnder(event) : Number(name.dataset.stop)
    if (stop < 0) return
    // A key or a reader names the room it means, wherever its door stands.
    if (event.detail === 0 || stop === swing.goal()) {
      open(stop)
      return
    }
    swing.go(stop, { speed: 0 })
    focusName(stop)
  }

  /** The arrows beside the three rooms are no part of the hall itself. */
  const nudge = (stop: number): void => {
    if (opening()) return
    wakeDoorSounds()
    swing.go(stop, { speed: 0 })
  }

  const [overDoor, setOverDoor] = createSignal(false)
  const handleHover = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse') setOverDoor(doorUnder(event) >= 0)
  }

  // Whatever moves the hall, the focus goes along with it, if it is on a name:
  // Enter opens the door in the middle, and not the one that was.
  createEffect(
    on(chosen, (stop) => {
      if (namesRef?.contains(document.activeElement) === true) focusName(stop)
    }),
  )

  /** A reader goes from name to name by itself, and the hall goes along. */
  const handleFocusIn = (event: FocusEvent): void => {
    if (!(event.target instanceof HTMLElement)) return
    const stop = Number(event.target.dataset.stop)
    if (stop !== swing.goal()) swing.go(stop, { quick: true, speed: 0 })
    hall.hush()
  }

  // ── The card's size ──
  const measureNames = (): void => {
    const names = namesRef?.querySelectorAll<HTMLElement>('[data-room-name]')
    setWidths([...(names ?? [])].map((name) => name.offsetWidth))
  }
  createEffect(() => {
    // Their words change with the language, and a name may come or go.
    void rooms().map((room) => MUSEUM_BAYS[room].label)
    measureNames()
  })

  onMount(() => {
    const stage = stageRef
    const host = marbleRef
    if (stage === undefined || host === undefined) return

    const fit = (): void => {
      const { clientWidth: width, clientHeight: height } = stage
      if (width === 0) return
      if (width === frame().width && height === frame().height) return
      setFrame(frameHall(width, height))
      marble?.size(width, height, frame().door)
      measureNames()
      drawFrame(0)
    }
    fit()
    if (typeof ResizeObserver !== 'undefined') {
      const sizes = new ResizeObserver(fit)
      sizes.observe(stage)
      onCleanup(() => sizes.disconnect())
    }
    if ('fonts' in document) {
      const handleFonts = (): void => {
        measureNames()
        swing.wake()
      }
      document.fonts.addEventListener('loadingdone', handleFonts)
      onCleanup(() =>
        document.fonts.removeEventListener('loadingdone', handleFonts),
      )
    }

    onCleanup(
      // eslint-disable-next-line solid/reactivity -- the observer calls it, reading the card as it is then
      watchNearness(stage, NEAR, (near) => {
        if (!near || marble !== undefined) return
        marble = createMarbleHall({
          host,
          sharpest,
          onReady() {
            setDrawn(true)
            turn()
            swing.wake()
          },
          onLost: () => setDrawn(false),
        })
        marble.size(frame().width, frame().height, frame().door)
        marble.want(wanted())
      }),
    )
    onCleanup(watchNearness(stage, 0, setInView))

    onCleanup(swing.attach(stage))
    onCleanup(letDoorsSound(stage))

    const clock = window.setInterval(
      () => setHour(new Date().getHours()),
      60_000,
    )
    onCleanup(() => window.clearInterval(clock))
  })

  onCleanup(() => {
    window.clearTimeout(late)
    window.clearTimeout(opens)
    forget()
    marble?.free()
  })

  return (
    <section
      class={styles.card}
      data-home-museum-card
      data-atmosphere={sky()}
      data-room={bay().key}
      data-wide={frame().wide ? 'true' : 'false'}
      data-drawn={drawn() ? 'true' : 'false'}
      data-opening={opening() ? 'true' : 'false'}
      data-by-key={hall.byKey() ? 'true' : 'false'}
      style={{
        '--accent': bay().accent,
        '--light': HALL_DOORS[door()].light.join(', '),
        '--base': `${frame().middle + frame().door / 2}px`,
      }}
      aria-label={HOME_MUSEUM_CARD.card}
    >
      <div
        ref={stageRef}
        class={styles.stage}
        data-testid="room-hall-stage"
        data-moving={moving() ? 'true' : 'false'}
        data-held={hall.held() ? 'true' : 'false'}
        data-over-door={overDoor() ? 'true' : 'false'}
        onClick={handleClick}
        // A press doesn't focus a name by itself: that would bring its door
        // over before the click says what was meant.
        onMouseDown={(event) => event.preventDefault()}
        onPointerMove={handleHover}
      >
        <div
          class={styles.sky}
          style={{ transform: `translate3d(${view().sky.toFixed(2)}px, 0, 0)` }}
          aria-hidden="true"
        >
          <MuseumSkyCanvas
            atmosphere={sky}
            parallax={() => NO_PARALLAX}
            skyWidth={() => frame().width}
            paused={() => !inView() || flowOpen() || moving()}
            class={styles.skyCanvas}
          />
        </div>
        <div
          ref={marbleRef}
          class={styles.marble}
          data-testid="room-hall-stone"
          aria-hidden="true"
        />

        <div class={styles.crystals} aria-hidden="true">
          <For each={HALL_CRYSTALS}>
            {(_, index) => {
              const seen = (): HallCardView['crystals'][number] =>
                view().crystals[index()]
              return (
                <span
                  class={styles.crystal}
                  style={{
                    display: seen().near ? undefined : 'none',
                    transform: `translate3d(${seen().x.toFixed(1)}px, ${seen().y.toFixed(1)}px, 0) scale(${seen().scale.toFixed(3)})`,
                  }}
                >
                  <span class={styles.crystalAura} />
                </span>
              )
            }}
          </For>
        </div>

        <svg class={styles.rims} aria-hidden="true">
          <For each={rooms()}>
            {(room, stop) => {
              const seen = (): HallCardView['rims'][number] =>
                view().rims[stop()]
              const path = createMemo(() =>
                rimOf(HALL_DOORS[room], frame().door),
              )
              return (
                <g
                  data-rim={MUSEUM_BAYS[room].key}
                  transform={`translate(${seen().x.toFixed(2)} ${seen().y.toFixed(2)}) scale(${seen().scale.toFixed(4)})`}
                  style={{
                    display: seen().open > 0.01 ? undefined : 'none',
                    opacity: seen().opacity.toFixed(3),
                    'stroke-dashoffset': (1.002 - seen().open).toFixed(4),
                    '--accent': MUSEUM_BAYS[room].accent,
                  }}
                >
                  <path class={styles.halo} d={path().left} pathLength={1} />
                  <path class={styles.halo} d={path().right} pathLength={1} />
                  <path class={styles.line} d={path().left} pathLength={1} />
                  <path class={styles.line} d={path().right} pathLength={1} />
                </g>
              )
            }}
          </For>
        </svg>
        <span ref={glintRef} class={styles.glint} aria-hidden="true" />

        <div class={styles.edges} aria-hidden="true" />
        <div class={styles.floor} aria-hidden="true" />

        <div
          ref={namesRef}
          class={styles.names}
          role="group"
          aria-label={HOME_MUSEUM_CARD.arches}
          onKeyDown={(event) => void swing.key(event)}
          onFocusIn={handleFocusIn}
        >
          <For each={rooms()}>
            {(room, stop) => {
              const seen = (): HallCardView['names'][number] =>
                view().names[stop()]
              return (
                <button
                  type="button"
                  class={styles.name}
                  data-stop={stop()}
                  data-room={MUSEUM_BAYS[room].key}
                  tabIndex={stop() === chosen() ? 0 : -1}
                  aria-current={stop() === chosen() ? 'true' : undefined}
                  aria-label={hall.nth(stop())}
                  style={{
                    // Never hidden: a key and a reader still get to it.
                    opacity: seen().opacity.toFixed(3),
                    'pointer-events': seen().pressable ? undefined : 'none',
                    transform: `translate3d(${seen().x.toFixed(2)}px, ${seen().y.toFixed(2)}px, 0) translateX(-50%) scale(${seen().scale.toFixed(4)})`,
                  }}
                >
                  <span class={styles.nameRoom} data-room-name>
                    {MUSEUM_BAYS[room].label}
                  </span>
                  <span
                    class={styles.nameLine}
                    style={{ opacity: seen().line.toFixed(3) }}
                  >
                    {MUSEUM_ROOMS.kicker(MUSEUM_BAYS[room].key)}
                  </span>
                </button>
              )
            }}
          </For>
        </div>

        <div class={styles.dots} aria-hidden="true">
          <For each={rooms()}>{() => <span class={styles.dot} />}</For>
          <span
            class={styles.light}
            style={{
              transform: `translate3d(${view().dot.toFixed(2)}px, 0, 0)`,
            }}
          />
        </div>

        <div class={styles.inside} aria-hidden="true">
          <span class={styles.insideName}>{bay().label}</span>
        </div>
      </div>

      <Show when={frame().width >= ARROWS_FROM}>
        <For each={['left', 'right'] as const}>
          {(side) => {
            const to = (): number => chosen() + (side === 'left' ? -1 : 1)
            return (
              <button
                type="button"
                class={`${styles.nudge} ${side === 'left' ? styles.nudgeLeft : styles.nudgeRight}`}
                // The names take the arrow keys.
                tabIndex={-1}
                aria-label={HOME_MUSEUM_CARD.beside(side)}
                disabled={to() < 0 || to() >= rooms().length}
                onClick={() => nudge(to())}
              >
                <Glyph
                  d={
                    side === 'left'
                      ? 'M14.5 5.5 8 12l6.5 6.5'
                      : 'M9.5 5.5 16 12l-6.5 6.5'
                  }
                  size={18}
                />
              </button>
            )
          }}
        </For>
      </Show>

      <div class={styles.top}>
        <span class={styles.badge} aria-hidden="true">
          <Glyph d={ARCH} size={15} />
          {HOME_MUSEUM_CARD.badge}
        </span>
        <button
          type="button"
          class={styles.round}
          onPointerEnter={() => marble?.want(otherSky())}
          onFocus={() => marble?.want(otherSky())}
          onClick={() => setChoice(otherSky())}
          aria-label={HOME_MUSEUM_CARD.switchSky(otherSky())}
          title={HOME_MUSEUM_CARD.sky(otherSky())}
        >
          <Show
            when={otherSky() === 'day'}
            fallback={<Glyph d={MOON} size={16} />}
          >
            <Glyph d={RAYS} size={16}>
              <circle cx="12" cy="12" r="4.2" />
            </Glyph>
          </Show>
        </button>
        <button
          type="button"
          class={styles.pill}
          onClick={() => openMuseumHall()}
          aria-label={HOME_MUSEUM_CARD.openFullHall}
        >
          <Glyph d={EXPAND} size={15} />
          {HOME_MUSEUM_CARD.fullHall}
        </button>
      </div>

      <div class={styles.foot}>
        <div
          class={styles.dock}
          role="group"
          aria-label={HOME_MUSEUM_CARD.moreRooms}
        >
          <For each={dockRooms()}>
            {(room) => (
              <button
                type="button"
                class={styles.dockRoom}
                onClick={() => openDockRoom(room.getTarget())}
              >
                <span class={styles.dockName}>{room.label}</span>
              </button>
            )}
          </For>
        </div>
        <DoorSoundsSwitch note={HALL_DOORS[door()].note} />
      </div>

      <p class={styles.spoken} aria-live="polite">
        {hall.spoken()}
      </p>
    </section>
  )
}
