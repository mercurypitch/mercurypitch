// ============================================================
// HomeMuseumCard — Draggable panoramic white-marble room hall card for Home
// ============================================================
//
// Embedded compact Glassworks card mirroring BeatMuseum's 4K white-marble
// cloister: native touch drag on phones/tablets, inertial mouse drag and
// bounded wheel panning on desktop, parallax animated sky behind the arches,
// and direct tap-to-enter for every studio room.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { leaveFor } from '@/lib/page-leave'
import { flowOpen, openMuseumHall } from '@/stores/onboarding-store'
import { practiceScope, uiMode } from '@/stores/settings-store'
import { theme, themeSource } from '@/stores/theme-store'
import { setActiveTab } from '@/stores/ui-store'
import type { RoomTarget } from '../rooms'
import { isMuseumTabVisible } from '../rooms'
import { HOME_MUSEUM_CARD } from './home-museum-card.messages'
import styles from './HomeMuseumCard.module.css'
import type { AtmosphereChoice, MuseumBay, MuseumDockRoom, ResolvedAtmosphere, } from './museum-data'
import { CRYSTAL_ANCHORS, MUSEUM_BAYS, MUSEUM_DOCK_ROOMS, resolveAtmosphere, } from './museum-data'
import { MuseumSkyCanvas } from './MuseumSkyCanvas'

const ARCH_KAPPA = 0.55228
const DRAG_THRESHOLD_PX = 6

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

function SunGlyph(): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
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

function MoonGlyph(): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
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

function ExpandGlyph(): JSX.Element {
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
      <path d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5 9.2 6.8M2.5 13.5l4.3-4.3" />
    </svg>
  )
}

function ChevronGlyph(props: { dir: 'left' | 'right' }): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path
        d={
          props.dir === 'left'
            ? 'M10 3.5 5.5 8 10 12.5'
            : 'M6 3.5 10.5 8 6 12.5'
        }
      />
    </svg>
  )
}

export function HomeMuseumCard(): JSX.Element {
  const [atmoChoice, setAtmoChoice] = createSignal<AtmosphereChoice>('auto')
  const [hour, setHour] = createSignal(new Date().getHours())
  const [hoveredBay, setHoveredBay] = createSignal<MuseumBay | null>(null)
  const [centeredBay, setCenteredBay] = createSignal<MuseumBay>(MUSEUM_BAYS[4])
  const [scrollRatio, setScrollRatio] = createSignal(0.7)
  const [canScrollLeft, setCanScrollLeft] = createSignal(true)
  const [canScrollRight, setCanScrollRight] = createSignal(false)
  const [dragging, setDragging] = createSignal(false)
  const [inView, setInView] = createSignal(true)

  let cardRef: HTMLElement | undefined
  let scrollerRef: HTMLDivElement | undefined
  let inertiaRaf = 0
  let suppressClickUntil = 0

  const atmosphere = createMemo<ResolvedAtmosphere>(() =>
    resolveAtmosphere(atmoChoice(), theme(), themeSource(), hour()),
  )

  // Mount only the initial plate at first paint so Home does not download both
  // marble textures up front; once the opposite sky is requested, keep both
  // mounted for smooth opacity cross-fades.
  const [nightMounted, setNightMounted] = createSignal(
    untrack(atmosphere) === 'night',
  )
  const [dayMounted, setDayMounted] = createSignal(
    untrack(atmosphere) === 'day',
  )
  createEffect(() => {
    if (atmosphere() === 'night') setNightMounted(true)
    else setDayMounted(true)
  })

  const skyParallax = createMemo(() => ({
    x: (scrollRatio() - 0.5) * -1.45,
    y: 0,
  }))

  const visibleBays = createMemo<readonly MuseumBay[]>(() =>
    MUSEUM_BAYS.filter((bay) => {
      if (bay.target.kind === 'tab') {
        return isMuseumTabVisible(bay.target.tab, practiceScope(), uiMode())
      }
      return true
    }),
  )

  const activeBay = createMemo<MuseumBay>(() => {
    const bays = visibleBays()
    const hovered = hoveredBay()
    if (hovered !== null && bays.some((b) => b.key === hovered.key)) {
      return hovered
    }
    const centered = centeredBay()
    if (bays.some((b) => b.key === centered.key)) return centered
    return bays[0] ?? MUSEUM_BAYS[0]
  })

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

  const syncScrollState = (): void => {
    const el = scrollerRef
    if (el === undefined) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    const ratio = maxScroll > 0 ? el.scrollLeft / maxScroll : 0
    setScrollRatio(ratio)
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft < maxScroll - 4)

    // Map scroll ratio smoothly across the span of visible arches so every
    // bay from Ear Lab through Sing and Guitar becomes reachable on desktop,
    // tablet and phone alike.
    const bays = visibleBays()
    if (bays.length === 0) return
    const trackW = el.scrollWidth || 1
    const mid = (b: MuseumBay): number => (b.left + b.width / 2) / 100
    const from = mid(bays[0])
    const to = mid(bays[bays.length - 1])
    const centerPx = (from + (to - from) * ratio) * trackW
    let closest = bays[0]
    let minDist = Infinity
    for (const bay of bays) {
      const bayCenterPx = mid(bay) * trackW
      const dist = Math.abs(bayCenterPx - centerPx)
      if (dist < minDist) {
        minDist = dist
        closest = bay
      }
    }
    setCenteredBay(closest)
  }

  createEffect(() => {
    void visibleBays()
    syncScrollState()
  })

  const stopInertia = (): void => {
    if (inertiaRaf !== 0) {
      cancelAnimationFrame(inertiaRaf)
      inertiaRaf = 0
    }
  }

  const enterTarget = (target: RoomTarget): void => {
    if (target.kind === 'tab') {
      setActiveTab(target.tab)
      return
    }
    leaveFor(target.href)
  }

  const handleBayClick = (bay: MuseumBay): void => {
    if (performance.now() < suppressClickUntil) return
    enterTarget(bay.target)
  }

  const nudgeScroll = (deltaPx: number): void => {
    const el = scrollerRef
    if (el === undefined) return
    if (deltaPx < 0 && !canScrollLeft()) return
    if (deltaPx > 0 && !canScrollRight()) return
    stopInertia()
    el.scrollBy({
      left: deltaPx,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  /** The sky the switch turns the hall to. */
  const otherSky = (): ResolvedAtmosphere =>
    atmosphere() === 'night' ? 'day' : 'night'
  const handleToggleAtmosphere = (): void => {
    setAtmoChoice(otherSky())
  }

  onMount(() => {
    const el = scrollerRef
    if (el !== undefined) {
      // Land framed on Karaoke / Sing / Guitar while keeping Ear Lab & Piano
      // clearly visible to the left for inviting drag discovery.
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
      el.scrollLeft = Math.round(maxScroll * 0.78)
      syncScrollState()
    }

    const clock = window.setInterval(() => {
      setHour(new Date().getHours())
    }, 60_000)

    let observer: IntersectionObserver | undefined
    if (cardRef !== undefined && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1]
          if (entry !== undefined) setInView(entry.isIntersecting)
        },
        { rootMargin: '120px' },
      )
      observer.observe(cardRef)
    }

    const onResize = (): void => syncScrollState()
    window.addEventListener('resize', onResize)

    // Mouse pointer-drag with smooth release inertia; native touch scrolls directly.
    let activePointerId: number | null = null
    let startX = 0
    let startScrollLeft = 0
    let lastX = 0
    let lastTime = 0
    let velocity = 0
    let moved = false
    let stoppedGlide = false

    const handlePointerDown = (e: PointerEvent): void => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || el === undefined)
        return
      if (
        e.target instanceof Element &&
        e.target.closest('[data-no-drag]') !== null
      ) {
        return
      }
      stoppedGlide = inertiaRaf !== 0
      stopInertia()
      activePointerId = e.pointerId
      startX = e.clientX
      startScrollLeft = el.scrollLeft
      lastX = e.clientX
      lastTime = performance.now()
      velocity = 0
      moved = false
    }

    const finishDrag = (e: PointerEvent): void => {
      if (activePointerId !== e.pointerId) return
      activePointerId = null
      const wasGlideStop = stoppedGlide
      stoppedGlide = false
      if (!moved) {
        if (wasGlideStop) suppressClickUntil = performance.now() + 90
        return
      }
      setDragging(false)
      suppressClickUntil = performance.now() + 90
      if (performance.now() - lastTime > 80) velocity = 0
      if (
        el === undefined ||
        prefersReducedMotion() ||
        Math.abs(velocity) < 0.08
      ) {
        return
      }

      let v = velocity * 16 // px per 16ms frame
      let prev = performance.now()
      const glide = (now: number): void => {
        const dtFrames = Math.min(2.5, Math.max(0.25, (now - prev) / 16.67))
        prev = now
        const before = el.scrollLeft
        el.scrollLeft += v * dtFrames
        v *= Math.pow(0.92, dtFrames)
        syncScrollState()
        const hitEdge = Math.abs(el.scrollLeft - before) < 0.1
        if (Math.abs(v) < 0.25 || hitEdge) {
          inertiaRaf = 0
          return
        }
        inertiaRaf = requestAnimationFrame(glide)
      }
      inertiaRaf = requestAnimationFrame(glide)
    }

    const handlePointerMove = (e: PointerEvent): void => {
      if (activePointerId !== e.pointerId || el === undefined) return
      if (e.buttons === 0) {
        finishDrag(e)
        return
      }
      const dx = e.clientX - startX
      if (!moved && Math.abs(dx) < DRAG_THRESHOLD_PX) return
      if (!moved) {
        moved = true
        setDragging(true)
      }
      e.preventDefault()
      el.scrollLeft = startScrollLeft - dx
      const now = performance.now()
      const dt = Math.max(1, now - lastTime)
      const instV = (lastX - e.clientX) / dt // px per ms
      velocity = velocity * 0.45 + instV * 0.55
      lastX = e.clientX
      lastTime = now
      syncScrollState()
    }

    // Bounded horizontal wheel glide: pans the cloister horizontally while
    // travel remains in that direction, then releases cleanly back to page scroll.
    const handleWheel = (e: WheelEvent): void => {
      if (el === undefined || e.ctrlKey || e.metaKey || !e.cancelable) return
      const maxScroll = el.scrollWidth - el.clientWidth
      if (maxScroll <= 1) return
      // Let native trackpad horizontal swipes pass through directly.
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (e.deltaY === 0) return
      const goingRight = e.deltaY > 0
      const canPan = goingRight
        ? el.scrollLeft < maxScroll - 1
        : el.scrollLeft > 1
      if (!canPan) return
      stopInertia()
      e.preventDefault()
      el.scrollLeft += e.deltaY * 0.85
      syncScrollState()
    }

    el?.addEventListener('pointerdown', handlePointerDown)
    el?.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', finishDrag)
    window.addEventListener('pointercancel', finishDrag)

    onCleanup(() => {
      stopInertia()
      window.clearInterval(clock)
      observer?.disconnect()
      window.removeEventListener('resize', onResize)
      el?.removeEventListener('pointerdown', handlePointerDown)
      el?.removeEventListener('wheel', handleWheel)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', finishDrag)
      window.removeEventListener('pointercancel', finishDrag)
    })
  })

  return (
    <section
      ref={cardRef}
      class={styles.card}
      data-home-museum-card
      data-atmosphere={atmosphere()}
      aria-label={HOME_MUSEUM_CARD.card}
    >
      <div class={styles.viewportWrap}>
        {/* Layer 0: Parallax live animated Day / Starry Night sky */}
        <MuseumSkyCanvas
          atmosphere={atmosphere}
          parallax={skyParallax}
          paused={() => !inView() || flowOpen()}
          class={styles.skyCanvas}
        />

        {/* Layer 1: Horizontally draggable & touch-scrollable marble cloister */}
        <div
          ref={scrollerRef}
          class={styles.scroller}
          data-dragging={dragging() ? 'true' : 'false'}
          data-testid="home-museum-scroller"
          onScroll={syncScrollState}
        >
          <div class={styles.panorama}>
            <Show when={nightMounted()}>
              <img
                class={`${styles.cloisterPlate} ${styles.plateNight}`}
                src="/onboarding/museum/cloister-night.webp"
                srcset="/onboarding/museum/cloister-night.webp 1920w, /onboarding/museum/cloister-night-4k.webp 3840w"
                sizes="(max-width: 640px) 928px, 1184px"
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </Show>
            <Show when={dayMounted()}>
              <img
                class={`${styles.cloisterPlate} ${styles.plateDay}`}
                src="/onboarding/museum/cloister-day.webp"
                srcset="/onboarding/museum/cloister-day.webp 1920w, /onboarding/museum/cloister-day-4k.webp 3840w"
                sizes="(max-width: 640px) 928px, 1184px"
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </Show>

            {/* Balustrade ambient crystal sparkles */}
            <For each={CRYSTAL_ANCHORS}>
              {(anchor) => (
                <div
                  class={styles.crystalCluster}
                  style={{
                    left: `${anchor.x}%`,
                    top: `${anchor.y}%`,
                    '--crystal-scale': String(anchor.scale * 0.8),
                  }}
                  aria-hidden="true"
                >
                  <span class={styles.crystalAura} />
                </div>
              )}
            </For>

            {/* Direct-entry perspective-locked arched portals */}
            <div
              class={styles.baysLayer}
              role="group"
              aria-label={HOME_MUSEUM_CARD.arches}
            >
              <For each={visibleBays()}>
                {(bay) => {
                  const isFocused = (): boolean => activeBay().key === bay.key
                  return (
                    <button
                      type="button"
                      class={styles.bay}
                      data-home-museum-bay={bay.key}
                      data-active={isFocused() ? 'true' : 'false'}
                      aria-label={HOME_MUSEUM_CARD.enter({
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
                      }}
                      onPointerEnter={() => setHoveredBay(bay)}
                      onPointerLeave={() =>
                        setHoveredBay((cur) =>
                          cur?.key === bay.key ? null : cur,
                        )
                      }
                      onFocus={() => setHoveredBay(bay)}
                      onBlur={() =>
                        setHoveredBay((cur) =>
                          cur?.key === bay.key ? null : cur,
                        )
                      }
                      onClick={() => handleBayClick(bay)}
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
          </div>
        </div>

        {/* Soft horizontal edge vignettes signalling more cloister off-screen */}
        <div
          class={styles.edgeFadeLeft}
          data-visible={canScrollLeft() ? 'true' : 'false'}
          aria-hidden="true"
        />
        <div
          class={styles.edgeFadeRight}
          data-visible={canScrollRight() ? 'true' : 'false'}
          aria-hidden="true"
        />

        {/* Top-left crisp hall badge */}
        <div class={styles.topBadge} aria-hidden="true">
          <span class={styles.badgeDot} />
          {HOME_MUSEUM_CARD.badge}
        </div>

        {/* Top-right compact Day/Night switch + Full Hall expand */}
        <div class={styles.topActions} data-no-drag>
          <button
            type="button"
            class={styles.iconBtn}
            onClick={handleToggleAtmosphere}
            aria-label={HOME_MUSEUM_CARD.switchSky(otherSky())}
            title={HOME_MUSEUM_CARD.sky(otherSky())}
          >
            <Show when={atmosphere() === 'night'} fallback={<MoonGlyph />}>
              <SunGlyph />
            </Show>
          </button>
          <button
            type="button"
            class={styles.expandBtn}
            onClick={() => openMuseumHall()}
            aria-label={HOME_MUSEUM_CARD.openFullHall}
          >
            <ExpandGlyph />
            {HOME_MUSEUM_CARD.fullHall}
          </button>
        </div>

        {/* Desktop edge nudge buttons — stay mounted with aria-disabled so keyboard focus never drops at ends */}
        <button
          type="button"
          class={`${styles.nudgeBtn} ${styles.nudgeLeft}`}
          data-no-drag
          aria-label={HOME_MUSEUM_CARD.pan('left')}
          aria-disabled={canScrollLeft() ? 'false' : 'true'}
          onClick={() => nudgeScroll(-240)}
        >
          <ChevronGlyph dir="left" />
        </button>
        <button
          type="button"
          class={`${styles.nudgeBtn} ${styles.nudgeRight}`}
          data-no-drag
          aria-label={HOME_MUSEUM_CARD.pan('right')}
          aria-disabled={canScrollRight() ? 'false' : 'true'}
          onClick={() => nudgeScroll(240)}
        >
          <ChevronGlyph dir="right" />
        </button>
      </div>

      {/* Slim integrated footer bar: active room readout + extra surfaces */}
      <div class={styles.footer}>
        <button
          type="button"
          class={styles.activeReadout}
          style={{ '--active-accent': activeBay().accent }}
          onClick={() => enterTarget(activeBay().target)}
        >
          <span class={styles.activeDot} aria-hidden="true" />
          <span class={styles.activeName}>{activeBay().label}</span>
          <span class={styles.activeVenue}>{activeBay().venue}</span>
        </button>

        <div class={styles.footerRight}>
          <div
            class={styles.dockPills}
            role="group"
            aria-label={HOME_MUSEUM_CARD.moreRooms}
          >
            <For each={visibleDockRooms()}>
              {(room) => (
                <button
                  type="button"
                  class={styles.dockPill}
                  onClick={() => enterTarget(room.getTarget())}
                >
                  {room.label}
                </button>
              )}
            </For>
          </div>
          <div class={styles.progressTrack} aria-hidden="true">
            <span
              class={styles.progressThumb}
              style={{ '--scroll-ratio': scrollRatio().toFixed(3) }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
