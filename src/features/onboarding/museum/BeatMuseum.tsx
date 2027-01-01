// ============================================================
// BeatMuseum — Animated Glassworks White-Marble B3-B Onboarding
// ============================================================
//
// First screen of web onboarding: pairs a live procedural Day / Starry Night
// sky canvas behind pixel-locked transparent-sky white-marble B3-B cloister
// plates, six interactive arched studio portals, living crystal sparkles,
// live 240Hz WebGL2 Merc on the flat marble terrace, and adaptive Glassworks
// UI chrome.
//
// The hall goes from door to door by the hand of Home's card (useRoomHall.ts),
// and where a window is too narrow for all six it is pushed along with it.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { LEGAL_LINKS } from '@/components/legal-links.messages'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { DESTINATION_GALLERY } from '@/features/home/destination-gallery.messages'
import { currentLesson } from '@/lib/current-lesson'
import { FIRST_VISIT_SPACE, publishFootSpace } from '@/lib/foot-space'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import type { MercState } from '@/lib/merc/constants'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { tabName } from '@/lib/tab-names'
import { isNarrow, isShortTouchLandscape } from '@/lib/use-viewport'
import { theme, themeSource } from '@/stores/theme-store'
import type { RoomTarget } from '../rooms'
import styles from './BeatMuseum.module.css'
import { letDoorsSound, wakeDoorSounds } from './door-sounds'
import { DoorSoundsSwitch } from './DoorSoundsSwitch'
import { between, HALL_DOORS } from './hall-view'
import { HOME_MUSEUM_CARD } from './home-museum-card.messages'
import type { AtmosphereChoice, MuseumBay, MuseumDockKey, MuseumDockRoom, MuseumSelectionKey, ResolvedAtmosphere, } from './museum-data'
import { CRYSTAL_ANCHORS, MUSEUM_BAYS, MUSEUM_DOCK_ROOMS, MUSEUM_PLATE_ASPECT, resolveAtmosphere, selectionDetail, } from './museum-data'
import { MUSEUM_HALL } from './museum-hall.messages'
import { MUSEUM_ROOMS } from './museum-rooms.messages'
import { MuseumMerc } from './MuseumMerc'
import { MuseumSkyCanvas } from './MuseumSkyCanvas'
import { hasRoom, useRoomHall } from './useRoomHall'

export interface BeatMuseumProps {
  /** True once this visitor has already completed onboarding or saved a voiceprint. */
  voiceIntroDone?: () => boolean
  /** Advance into Beat 2 (the guided voice check + voiceprint flow). */
  onContinue: () => void
  /** Open a chosen room directly and skip the survey on first run. */
  onEnterRoom: (target: RoomTarget) => void
  /** Returning singer's secondary action on Sing: open Voice Mirror for a fresh take. */
  onAnotherVoiceprint?: () => void
  /** Trigger the top-right skip/home action (with confirmation on first run). */
  onSkip: () => void
}

/** A finger goes at least this far from one door to the next, px. Where the
 *  stage has little way to go, its doors are close together. */
const LEAST_STRIDE = 60

const isDockRoom = (key: MuseumSelectionKey): key is MuseumDockKey =>
  MUSEUM_DOCK_ROOMS.some((room) => room.key === key)

// Cubic Bezier kappa for a true semicircular/elliptical arch in perspective.
const ARCH_KAPPA = 0.55228

function archPath(bay: MuseumBay): string {
  const cx = bay.archCrownX
  const sl = bay.archSpringLeftY
  const sr = bay.archSpringRightY
  const bl = bay.archBottomLeftY
  const lCp1Y = (sl * (1 - ARCH_KAPPA)).toFixed(2)
  const lCp2X = (cx * (1 - ARCH_KAPPA)).toFixed(2)
  const rCp1X = (cx + (100 - cx) * ARCH_KAPPA).toFixed(2)
  const rCp2Y = (sr * (1 - ARCH_KAPPA)).toFixed(2)
  return `M 0,${bl.toFixed(1)} L 0,${sl.toFixed(1)} C 0,${lCp1Y} ${lCp2X},0 ${cx.toFixed(1)},0 C ${rCp1X},0 100,${rCp2Y} 100,${sr.toFixed(1)} L 100,100 Z`
}

/** What the button of a room's card says. The three rooms for an instrument
 *  open in the words of Home's gallery. */
function enterWords(key: MuseumSelectionKey): string {
  if (key === 'piano') return DESTINATION_GALLERY.action('pianoNight')
  if (key === 'drums') return DESTINATION_GALLERY.action('drumNight')
  if (key === 'guitar') return DESTINATION_GALLERY.action('guitarNight')
  if (key === 'lessons') {
    const next = currentLesson()
    return next === null
      ? MUSEUM_HALL.openLessons
      : MUSEUM_HALL.startLesson({ n: next.n })
  }
  return MUSEUM_HALL.enter(key)
}

function SunIcon(): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
    </svg>
  )
}

function MoonIcon(): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M13.2 10.2A5.5 5.5 0 0 1 5.8 2.8a5.6 5.6 0 1 0 7.4 7.4Z" />
    </svg>
  )
}

export function BeatMuseum(props: BeatMuseumProps): JSX.Element {
  const [atmoChoice, setAtmoChoice] = createSignal<AtmosphereChoice>('auto')
  const [hour, setHour] = createSignal(new Date().getHours())
  const [viewport, setViewport] = createSignal({
    w: typeof window === 'undefined' ? 1440 : window.innerWidth,
    h: typeof window === 'undefined' ? 900 : window.innerHeight,
  })
  const [parallax, setParallax] = createSignal({ x: 0, y: 0 })
  const [mercState, setMercState] = createSignal<MercState>('idle')
  const [mercPulse, setMercPulse] = createSignal(0)
  const [entering, setEntering] = createSignal(false)
  const introDone = (): boolean => props.voiceIntroDone?.() ?? false

  // The hall, and where it stands. A window that shows all six doors at once
  // has nothing to push along, and the next door is simply the chosen one.
  const [at, setAt] = createSignal(0)
  const hall = useRoomHall({
    still: () => prefersReducedMotion() || !moves(),
    pulls: () => moves(),
    stride: (place) =>
      Math.max(
        LEAST_STRIDE,
        Math.abs(between(pans(), place + 1) - between(pans(), place)),
      ),
    onFrame() {
      setAt(hall.swing.at())
      return false
    },
    shut: entering,
    // A first visit begins at the room to sing in.
    keeps: (bay) => bay.key === 'sing' && !introDone(),
  })
  const { rooms, chosen, door, swing } = hall
  setAt(swing.at())
  const [selected, setSelected] = createSignal<MuseumSelectionKey>(
    MUSEUM_BAYS[untrack(door)].key,
  )

  // Refresh local hour once a minute so Auto mode tracks dusk and dawn live.
  onMount(() => {
    const onResize = (): void => {
      setViewport({ w: window.innerWidth, h: window.innerHeight })
    }
    window.addEventListener('resize', onResize)
    const clock = window.setInterval(() => {
      setHour(new Date().getHours())
    }, 60_000)
    onCleanup(() => {
      window.removeEventListener('resize', onResize)
      window.clearInterval(clock)
    })
  })

  const atmosphere = createMemo<ResolvedAtmosphere>(() =>
    resolveAtmosphere(atmoChoice(), theme(), themeSource(), hour()),
  )

  // On narrow/portrait viewports, lift the stage slightly so the active doorway
  // sill sits cleanly above the room selector bar without overlapping it.
  const stageLiftY = createMemo(() => {
    const { w, h } = viewport()
    if (h <= 520) return 0
    if (w <= 540) return -32
    if (w <= 820) return -40
    return 0
  })

  // Exact cover-fit geometry of the 1344x756 architectural cloister plate.
  // Overscaled by parallax pad + 2x vertical lift so lifting never reveals an edge.
  const stageSize = createMemo(() => {
    const { w, h } = viewport()
    const pad = 24
    const liftPad = Math.abs(stageLiftY()) * 2
    const targetW = w + pad
    const targetH = h + pad + liftPad
    if (targetW / targetH > MUSEUM_PLATE_ASPECT) {
      return { width: targetW, height: targetW / MUSEUM_PLATE_ASPECT }
    }
    return { width: targetH * MUSEUM_PLATE_ASPECT, height: targetH }
  })

  const activeDetail = createMemo(() => selectionDetail(selected()))

  const activeBay = createMemo<MuseumBay | undefined>(() =>
    MUSEUM_BAYS.find((b) => b.key === selected()),
  )

  const visibleDockRooms = createMemo<readonly MuseumDockRoom[]>(() =>
    MUSEUM_DOCK_ROOMS.filter((room) => {
      if (room.key === 'lessons' && IS_NATIVE_BUILD) return false
      const target = room.getTarget()
      return hasRoom(target)
    }),
  )

  // Pan the 16:9 cloister horizontally whenever the cover-fitted stage is wider
  // than the viewport (phones, portrait tablets, and 4:3 landscape tablets) so
  // every room bay from Ear Lab to Guitar slides cleanly into view. One pan for
  // each door, in px, and the hall goes from one to the next.
  const pans = createMemo<readonly number[]>(() => {
    const { w } = viewport()
    const stageW = stageSize().width
    const maxPan = Math.max(0, (stageW - w) / 2 - 12)
    return rooms().map((room) => {
      if (maxPan <= 16) return 0
      const bay = MUSEUM_BAYS[room]
      const focusPct = (bay.left + bay.width / 2) / 100
      // A phone has the door in its middle. On a landscape tablet or a narrow
      // desktop window Merc and the left card stay comfortably framed on
      // left-side bays, and the stage glides right to reveal Guitar/Sing.
      const desired =
        w <= 820 ? (0.5 - focusPct) * stageW : (0.58 - focusPct) * stageW * 0.55
      return Math.max(-maxPan, Math.min(maxPan, desired))
    })
  })
  const moves = (): boolean => pans().some((pan) => pan !== 0)
  const stagePanX = createMemo(() => {
    const edge = Math.max(0, (stageSize().width - viewport().w) / 2)
    return Math.max(-edge, Math.min(edge, between(pans(), at())))
  })

  let rootRef: HTMLDivElement | undefined
  let stageRef: HTMLDivElement | undefined
  let roomBarRef: HTMLDivElement | undefined
  let baysRef: HTMLDivElement | undefined
  let enterTimer: number | undefined

  const showBay = (bay: MuseumBay): void => {
    setSelected(bay.key)
    setMercState(bay.mercHoverState)
    setMercPulse((n) => n + 1)
  }
  createEffect(on(door, (next) => showBay(MUSEUM_BAYS[next]), { defer: true }))

  // On the narrowest phones the row of chips is wider than the window. The
  // chosen one comes to its middle with its door.
  createEffect(
    on(door, () => {
      const chip = roomBarRef?.children[chosen()]
      if (roomBarRef === undefined || chip === undefined) return
      const bar = roomBarRef.getBoundingClientRect()
      const box = chip.getBoundingClientRect()
      roomBarRef.scrollLeft +=
        box.left + box.width / 2 - (bar.left + bar.width / 2)
    }),
  )

  /** Goes to a door. From a room at the foot of the hall, back to the one it
   *  still stands at. */
  const selectBay = (stop: number): void => {
    const stands = stop === chosen()
    swing.go(stop)
    if (stands) showBay(MUSEUM_BAYS[rooms()[stop]])
  }

  const selectDock = (room: MuseumDockRoom): void => {
    setSelected(room.key)
    setMercState('hop')
    setMercPulse((n) => n + 1)
  }

  const isReturningSing = (): boolean => selected() === 'sing' && introDone()
  const primaryLabel = (): string =>
    isReturningSing() ? MUSEUM_HALL.openSinging : enterWords(selected())
  /** Over the room's name what one comes for, and beside it the venue behind
   *  its arch, or for a room at the foot of the hall what it is. */
  const kicker = (): string => {
    const key = selected()
    return isDockRoom(key) ? MUSEUM_HALL.kicker(key) : MUSEUM_ROOMS.kicker(key)
  }
  const place = (): string => {
    const key = selected()
    return isDockRoom(key) ? MUSEUM_HALL.place(key) : (activeBay()?.venue ?? '')
  }

  const handleEnterSelected = (
    onContinue: () => void,
    onEnterRoom: (target: RoomTarget) => void,
  ): void => {
    if (entering()) return
    const key = selected()
    const target = activeDetail().target
    // First-time singers clicking Sing's single primary button enter Beat 2
    // (First Light voice check) so they do not skip vocal onboarding.
    const launchVoiceIntro = key === 'sing' && !introDone()
    setEntering(true)
    setMercState('celebrate')
    setMercPulse((n) => n + 1)
    // Short celebratory beat so Merc's sparkle burst lands before navigating.
    enterTimer = window.setTimeout(() => {
      enterTimer = undefined
      if (launchVoiceIntro) onContinue()
      else onEnterRoom(target)
      setEntering(false)
    }, 240)
  }

  const focusArch = (stop: number): void => {
    const arches = baysRef?.querySelectorAll<HTMLElement>('[data-museum-bay]')
    arches?.[stop]?.focus({ preventScroll: true })
  }

  /** The door one stands at opens with a press, as on Home. A finger's press on
   *  a hall that is still on its way only holds it (hall-swing.ts). */
  const pressBay = (stop: number): void => {
    if (stop === swing.goal() && activeBay() !== undefined) {
      handleEnterSelected(props.onContinue, props.onEnterRoom)
      return
    }
    selectBay(stop)
    focusArch(stop)
  }

  // The arches are one stop for the keyboard, and its focus goes along with
  // the hall if it is there, as on Home.
  createEffect(
    on(chosen, (stop) => {
      if (baysRef?.contains(document.activeElement) === true) focusArch(stop)
    }),
  )

  /** A reader goes to an arch by itself, which may be out of sight. */
  const followFocus = (stop: number): void => {
    if (moves() && stop !== swing.goal()) {
      swing.go(stop, { quick: true, speed: 0 })
    }
    hall.hush()
  }

  onCleanup(() => {
    if (enterTimer !== undefined) {
      window.clearTimeout(enterTimer)
      enterTimer = undefined
    }
  })

  const handleAnotherVoiceprint = (): void => {
    if (props.onAnotherVoiceprint !== undefined) props.onAnotherVoiceprint()
    else props.onContinue()
  }

  const handlePointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') return
    const { w, h } = viewport()
    if (w <= 0 || h <= 0) return
    const nx = (e.clientX / w - 0.5) * 2
    const ny = (e.clientY / h - 0.5) * 2
    setParallax({ x: nx, y: ny })
  }

  const handlePointerLeave = (): void => {
    setParallax({ x: 0, y: 0 })
  }

  // Native keydown handler attached to the enclosing onboarding dialog (required
  // inside FirstLight's keyboard-isolated trap, and reachable when initial focus
  // sits on FirstLight's frame above BeatMuseum) for browsing door by door with
  // Left, Right, Home and End.
  const handleStageKeyDown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented) return
    if (
      e.target instanceof Element &&
      e.target.closest('[role="alertdialog"], input, textarea, select') !== null
    ) {
      return
    }
    wakeDoorSounds()
    const stop = swing.key(e)
    // No door further on, but from a room at the foot back to this one.
    const heard = e.defaultPrevented && stop === null
    if (heard && activeBay() === undefined) selectBay(chosen())
  }

  onMount(() => {
    const keyHost = rootRef?.closest('[data-onboarding-flow]') ?? rootRef
    if (keyHost === undefined || keyHost === null) return
    const listener = (ev: Event): void =>
      handleStageKeyDown(ev as KeyboardEvent)
    keyHost.addEventListener('keydown', listener)
    onCleanup(() => keyHost.removeEventListener('keydown', listener))
  })

  onMount(() => {
    if (stageRef === undefined || roomBarRef === undefined) return
    onCleanup(swing.attach(stageRef))
    onCleanup(letDoorsSound(stageRef))
    onCleanup(letDoorsSound(roomBarRef))
  })

  // Sync a subtle accent glow tint on body/stage if needed (no side effects outside DOM).
  createEffect(() => {
    void atmosphere()
  })

  return (
    <div
      ref={rootRef}
      class={styles.root}
      data-beat="sky"
      data-museum-onboarding
      data-atmosphere={atmosphere()}
      data-by-key={hall.byKey() ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Layer 0: Live animated starry night / sunlit Glassworks daylight sky */}
      <MuseumSkyCanvas
        atmosphere={atmosphere}
        parallax={parallax}
        class={styles.skyCanvas}
      />

      {/* Atmospheric contrast scrim for upper-left typography */}
      <div class={styles.scrim} aria-hidden="true" />

      {/* Layer 2 (first in Tab order): Brand Lockup, Headline & Active Room CTA */}
      <div class={styles.header}>
        <div class={styles.lockup}>
          <img
            class={styles.lockupIcon}
            src="/brand-mark.svg"
            alt=""
            aria-hidden="true"
          />
          <span class={styles.lockupName}>
            Mercury<span class={styles.lockupAccent}>Pitch</span>
          </span>
        </div>
        <h1 class={styles.title}>
          {MUSEUM_HALL.pickARoom}
          <br />
          {MUSEUM_HALL.makeASound}
        </h1>
      </div>

      {/* Bottom UI Stack: display:contents on desktop, non-overlapping flex column on mobile */}
      <div
        class={styles.bottomStack}
        ref={(el) => {
          // The notices stand on it while it spans the foot, upright: they lay
          // over the card's button. On its side it is a column beside them, and
          // on a wide screen it has no box: they stand in the top corner there.
          if (IS_NATIVE_BUILD) return
          publishFootSpace(
            el,
            FIRST_VISIT_SPACE,
            'self',
            () => isNarrow() && !isShortTouchLandscape(),
          )
        }}
      >
        {/* Floating Glassworks Room Card (first focusable CTA in DOM order) */}
        <div
          class={styles.roomCard}
          style={{ '--card-accent': activeDetail().accent }}
        >
          <div class={styles.cardBody}>
            <div class={styles.cardKicker}>
              <span class={styles.cardDot} aria-hidden="true" />
              {kicker()}
            </div>
            <h2 class={styles.cardTitle}>
              {activeDetail().label} · {place()}
            </h2>
            <p class={styles.cardLine}>{MUSEUM_HALL.line(selected())}</p>
            <div class={styles.cardActions}>
              <button
                type="button"
                class={styles.enterBtn}
                onPointerEnter={() => {
                  if (selected() === 'sing' && !introDone())
                    setMercState('listen')
                }}
                onPointerLeave={() => {
                  if (selected() === 'sing' && !introDone())
                    setMercState('idle')
                }}
                onClick={() =>
                  handleEnterSelected(props.onContinue, props.onEnterRoom)
                }
              >
                {primaryLabel()}
              </button>
              <Show when={isReturningSing()}>
                <button
                  type="button"
                  class={styles.voiceCheckBtn}
                  onPointerEnter={() => setMercState('listen')}
                  onPointerLeave={() => setMercState('idle')}
                  onClick={handleAnotherVoiceprint}
                >
                  {MUSEUM_HALL.newVoiceprint}
                </button>
              </Show>
            </div>
          </div>
        </div>

        {/* Mobile quick-pan pill bar so all 6 rooms are 1 tap away on phones */}
        <div
          ref={roomBarRef}
          class={styles.mobileRoomBar}
          role="group"
          aria-label={MUSEUM_HALL.jumpToRoom}
        >
          <For each={rooms()}>
            {(room, stop) => (
              <button
                type="button"
                class={styles.mobileRoomChip}
                aria-pressed={selected() === MUSEUM_BAYS[room].key}
                onClick={() => selectBay(stop())}
              >
                {MUSEUM_BAYS[room].label}
              </button>
            )}
          </For>
        </div>

        {/* Bottom "Also open" Dock + Legal Links */}
        <div class={styles.dock}>
          <div
            class={styles.dockGroup}
            role="group"
            aria-label={MUSEUM_HALL.moreRooms}
          >
            <span class={styles.dockLabel}>{MUSEUM_HALL.alsoOpen}</span>
            <For each={visibleDockRooms()}>
              {(room) => (
                <button
                  type="button"
                  class={styles.dockBtn}
                  aria-pressed={selected() === room.key}
                  onClick={() => selectDock(room)}
                >
                  {room.label}
                </button>
              )}
            </For>
          </div>

          <div class={styles.dockRight}>
            <a
              class={styles.legalLink}
              href={TERMS_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {LEGAL_LINKS.terms}
            </a>
            <a
              class={styles.legalLink}
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {LEGAL_LINKS.privacy}
            </a>
          </div>
        </div>
      </div>

      {/* Layer 1: Cover-fitted, pixel-locked white-marble architecture stage */}
      <div
        ref={stageRef}
        class={styles.stageViewport}
        data-moves={moves() ? 'true' : 'false'}
        data-held={hall.held() ? 'true' : 'false'}
        data-testid="museum-stage"
      >
        <div
          class={styles.stagePan}
          style={{
            transform: `translate3d(${stagePanX().toFixed(2)}px, 0, 0)`,
          }}
        >
          <div
            class={styles.stageBox}
            style={{
              width: `${stageSize().width}px`,
              height: `${stageSize().height}px`,
              '--fg-px': `${(-parallax().x * 6).toFixed(2)}px`,
              '--fg-py': `${(stageLiftY() - parallax().y * 3.5).toFixed(2)}px`,
            }}
          >
            {/* Pixel-locked 4K Night & Day white Carrara marble cutouts (crossfade) */}
            <img
              class={`${styles.cloisterPlate} ${styles.plateNight}`}
              src="/onboarding/museum/cloister-night.webp"
              srcset="/onboarding/museum/cloister-night.webp 1920w, /onboarding/museum/cloister-night-4k.webp 3840w"
              sizes="(min-width: 1025px) 2400px, (max-aspect-ratio: 16/9) 178vh, 100vw"
              alt=""
              decoding="async"
              draggable={false}
            />
            <img
              class={`${styles.cloisterPlate} ${styles.plateDay}`}
              src="/onboarding/museum/cloister-day.webp"
              srcset="/onboarding/museum/cloister-day.webp 1920w, /onboarding/museum/cloister-day-4k.webp 3840w"
              sizes="(min-width: 1025px) 2400px, (max-aspect-ratio: 16/9) 178vh, 100vw"
              alt=""
              decoding="async"
              draggable={false}
            />

            {/* Living ambient crystal sparkles on the left marble balustrade */}
            <For each={CRYSTAL_ANCHORS}>
              {(anchor) => (
                <div
                  class={styles.crystalCluster}
                  style={{
                    left: `${anchor.x}%`,
                    top: `${anchor.y}%`,
                    '--crystal-scale': String(anchor.scale),
                  }}
                  aria-hidden="true"
                >
                  <span class={styles.crystalAura} />
                  <span class={styles.crystalSpark} />
                  <span class={styles.crystalSpark} />
                  <span class={styles.crystalSpark} />
                </div>
              )}
            </For>

            {/* Six Construction-A arched studio bays */}
            <div
              ref={baysRef}
              class={styles.baysLayer}
              role="group"
              aria-label={HOME_MUSEUM_CARD.arches}
              // A press focuses no arch: that would bring it over before the
              // click says what was meant.
              onMouseDown={(event) => event.preventDefault()}
            >
              <For each={rooms()}>
                {(room, stop) => {
                  const bay = MUSEUM_BAYS[room]
                  const isSelected = (): boolean => selected() === bay.key
                  return (
                    <button
                      type="button"
                      class={styles.bay}
                      data-museum-bay={bay.key}
                      tabIndex={stop() === chosen() ? 0 : -1}
                      aria-pressed={isSelected()}
                      aria-label={MUSEUM_HALL.arch({
                        room: bay.label,
                        venue: bay.venue,
                      })}
                      style={{
                        left: `${bay.left}%`,
                        top: `${bay.top}%`,
                        width: `${bay.width}%`,
                        height: `${bay.height}%`,
                        '--bay-accent': bay.accent,
                        '--spill-rgb': bay.spillRgb,
                        '--bay-delay': `${210 + room * 42}ms`,
                      }}
                      onFocus={() => followFocus(stop())}
                      onClick={() => pressBay(stop())}
                    >
                      <span class={styles.bayWarmth} aria-hidden="true" />
                      <span class={styles.baySpill} aria-hidden="true" />
                      <svg
                        class={styles.bayRim}
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path
                          class={styles.bayRimHalo}
                          d={archPath(bay)}
                          vector-effect="non-scaling-stroke"
                        />
                        <path
                          class={styles.bayRimLine}
                          d={archPath(bay)}
                          vector-effect="non-scaling-stroke"
                        />
                        <path
                          class={styles.bayRimGleam}
                          d={archPath(bay)}
                          pathLength={100}
                          vector-effect="non-scaling-stroke"
                        />
                      </svg>
                      <span class={styles.bayTag}>{bay.label}</span>
                    </button>
                  )
                }}
              </For>
            </div>

            {/* Live 240Hz WebGL2 Merc standing on the flat foreground marble floor */}
            <MuseumMerc
              targetState={mercState}
              pulseKey={mercPulse}
              accent={() => activeDetail().accent}
              atmosphere={atmosphere}
              gazeBias={() => activeBay()?.gazeBias ?? 0.45}
            />
          </div>
        </div>
      </div>

      {/* Top-Right Atmosphere Switch (Auto / Day / Night) + Skip (last in Tab order) */}
      <div class={styles.topControls}>
        <div
          class={styles.atmoSwitch}
          role="group"
          aria-label={MUSEUM_HALL.sky}
          data-testid="museum-atmosphere-switch"
        >
          <button
            type="button"
            class={styles.atmoBtn}
            aria-pressed={atmoChoice() === 'auto'}
            onClick={() => setAtmoChoice('auto')}
          >
            {MUSEUM_HALL.skyAuto}
          </button>
          <button
            type="button"
            class={styles.atmoBtn}
            aria-pressed={atmoChoice() === 'day'}
            onClick={() => setAtmoChoice('day')}
          >
            <SunIcon />
            {MUSEUM_HALL.skyDay}
          </button>
          <button
            type="button"
            class={styles.atmoBtn}
            aria-pressed={atmoChoice() === 'night'}
            onClick={() => setAtmoChoice('night')}
          >
            <MoonIcon />
            {MUSEUM_HALL.skyNight}
          </button>
        </div>

        <div class={styles.topRow}>
          <DoorSoundsSwitch note={HALL_DOORS[door()].note} />
          <button
            type="button"
            class={styles.skipBtn}
            aria-label={MUSEUM_HALL.skipIntro}
            onClick={() => props.onSkip()}
          >
            {introDone() ? tabName('home') : MUSEUM_HALL.skipToHome}
          </button>
        </div>
      </div>

      <p class={styles.spoken} aria-live="polite">
        {hall.spoken()}
      </p>
    </div>
  )
}
