// ============================================================
// BeatMuseum — Animated Glassworks White-Marble B3-B Onboarding
// ============================================================
//
// First screen of web onboarding: pairs a live procedural Day / Starry Night
// sky canvas behind pixel-locked transparent-sky white-marble B3-B cloister
// plates, six interactive arched studio portals, living crystal sparkles,
// live 240Hz WebGL2 Merc on the flat marble terrace, and adaptive Glassworks
// UI chrome.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, } from 'solid-js'
import { LEGAL_LINKS } from '@/components/legal-links.messages'
import { DESTINATION_GALLERY } from '@/features/home/destination-gallery.messages'
import { currentLesson } from '@/lib/current-lesson'
import { FIRST_VISIT_SPACE, publishFootSpace } from '@/lib/foot-space'
import { PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import type { MercState } from '@/lib/merc/constants'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { tabName } from '@/lib/tab-names'
import { isNarrow, isShortTouchLandscape } from '@/lib/use-viewport'
import { practiceScope, uiMode } from '@/stores/settings-store'
import { theme, themeSource } from '@/stores/theme-store'
import type { RoomTarget } from '../rooms'
import { isMuseumTabVisible } from '../rooms'
import styles from './BeatMuseum.module.css'
import { HOME_MUSEUM_CARD } from './home-museum-card.messages'
import type { AtmosphereChoice, MuseumBay, MuseumDockKey, MuseumDockRoom, MuseumSelectionKey, ResolvedAtmosphere, } from './museum-data'
import { CRYSTAL_ANCHORS, MUSEUM_BAYS, MUSEUM_DOCK_ROOMS, MUSEUM_PLATE_ASPECT, resolveAtmosphere, selectionDetail, } from './museum-data'
import { MUSEUM_HALL } from './museum-hall.messages'
import { MuseumMerc } from './MuseumMerc'
import { MuseumSkyCanvas } from './MuseumSkyCanvas'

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
  const [selected, setSelected] = createSignal<MuseumSelectionKey>('sing')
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
      if (target.kind === 'tab') {
        return isMuseumTabVisible(target.tab, practiceScope(), uiMode())
      }
      return true
    }),
  )

  // Pan the 16:9 cloister horizontally whenever the cover-fitted stage is wider
  // than the viewport (phones, portrait tablets, and 4:3 landscape tablets) so
  // every room bay from Ear Lab to Guitar slides cleanly into view.
  const stagePanX = createMemo(() => {
    const { w } = viewport()
    const stageW = stageSize().width
    const maxPan = Math.max(0, (stageW - w) / 2 - 12)
    if (maxPan <= 16) return 0
    const bay = activeBay()
    if (w <= 820) {
      const focusPct =
        bay === undefined ? 0.5 : (bay.left + bay.width / 2) / 100
      const desired = (0.5 - focusPct) * stageW
      return Math.max(-maxPan, Math.min(maxPan, desired))
    }
    // Landscape tablet / narrow desktop window: keep Merc and the left card
    // comfortably framed on left-side bays, and glide right to reveal Guitar/Sing.
    const focusPct = bay === undefined ? 0.5 : (bay.left + bay.width / 2) / 100
    const desired = (0.58 - focusPct) * stageW * 0.55
    return Math.max(-maxPan, Math.min(maxPan, desired))
  })
  const selectBay = (bay: MuseumBay): void => {
    setSelected(bay.key)
    setMercState(bay.mercHoverState)
    setMercPulse((n) => n + 1)
  }

  const selectDock = (room: MuseumDockRoom): void => {
    setSelected(room.key)
    setMercState('hop')
    setMercPulse((n) => n + 1)
  }

  let rootRef: HTMLDivElement | undefined
  let enterTimer: number | undefined

  const introDone = (): boolean => props.voiceIntroDone?.() ?? false
  const isReturningSing = (): boolean => selected() === 'sing' && introDone()
  const primaryLabel = (): string =>
    isReturningSing() ? MUSEUM_HALL.openSinging : enterWords(selected())
  /** Beside the room's name: the venue behind its arch, or for a room at the
   *  foot of the hall what it is. */
  const place = (): string =>
    activeBay()?.venue ?? MUSEUM_HALL.place(selected() as MuseumDockKey)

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
  // sits on FirstLight's frame above BeatMuseum) for Left/Right arrow browsing.
  const handleStageKeyDown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented) return
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    if (
      e.target instanceof Element &&
      e.target.closest('[role="alertdialog"], input, textarea, select') !== null
    ) {
      return
    }
    const idx = MUSEUM_BAYS.findIndex((b) => b.key === selected())
    const currentIdx = idx === -1 ? 0 : idx
    const delta = e.key === 'ArrowRight' ? 1 : -1
    const nextIdx =
      (currentIdx + delta + MUSEUM_BAYS.length) % MUSEUM_BAYS.length
    e.preventDefault()
    selectBay(MUSEUM_BAYS[nextIdx])
  }

  onMount(() => {
    const keyHost = rootRef?.closest('[data-onboarding-flow]') ?? rootRef
    if (keyHost === undefined || keyHost === null) return
    const listener = (ev: Event): void =>
      handleStageKeyDown(ev as KeyboardEvent)
    keyHost.addEventListener('keydown', listener)
    onCleanup(() => keyHost.removeEventListener('keydown', listener))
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
              {MUSEUM_HALL.kicker(selected())}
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
          class={styles.mobileRoomBar}
          role="group"
          aria-label={MUSEUM_HALL.jumpToRoom}
        >
          <For each={MUSEUM_BAYS}>
            {(bay) => (
              <button
                type="button"
                class={styles.mobileRoomChip}
                aria-pressed={selected() === bay.key}
                onClick={() => selectBay(bay)}
              >
                {bay.label}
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
      <div class={styles.stageViewport}>
        <div
          class={styles.stageBox}
          style={{
            width: `${stageSize().width}px`,
            height: `${stageSize().height}px`,
            '--fg-px': `${(stagePanX() - parallax().x * 6).toFixed(2)}px`,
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
            class={styles.baysLayer}
            role="group"
            aria-label={HOME_MUSEUM_CARD.arches}
          >
            <For each={MUSEUM_BAYS}>
              {(bay, index) => {
                const isSelected = (): boolean => selected() === bay.key
                return (
                  <button
                    type="button"
                    class={styles.bay}
                    data-museum-bay={bay.key}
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
                      '--bay-delay': `${210 + index() * 42}ms`,
                    }}
                    onClick={() => selectBay(bay)}
                    onDblClick={() => {
                      selectBay(bay)
                      handleEnterSelected(props.onContinue, props.onEnterRoom)
                    }}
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
  )
}
