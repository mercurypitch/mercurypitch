// ============================================================
// PremiumBackgroundPicker — compact accessible stage gallery
// ============================================================
//
// Locked cards intentionally render an atmospheric placeholder and never ask
// the protected image endpoint for bytes. Unlocked previews are decoded into
// short-lived object URLs and revoked with the popover lifecycle.

import type { Accessor, Component } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, } from 'solid-js'
import { Portal } from 'solid-js/web'
import { CheckSmall, Lock, StageCurtains, X } from '@/components/icons'
import type { BackgroundSurface } from '@/lib/backgrounds/background-catalog'
import { BackgroundRequestError, loadProtectedBackgroundObjectUrl, } from '@/lib/backgrounds/background-runtime'
import type { BackgroundSurfaceController, RuntimeBackgroundOption, } from '@/lib/backgrounds/background-surface'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { useScrollLock } from '@/lib/use-scroll-lock'
import { isNarrow } from '@/lib/use-viewport'
import styles from './PremiumBackgroundPicker.module.css'
import type { PicturedRoom } from './room-pictures.messages'
import { ROOM_PICTURES, ROOM_PICTURES_ENGLISH } from './room-pictures.messages'

interface PremiumBackgroundPickerProps {
  controller: BackgroundSurfaceController
  label?: string
  class?: string
  /** The host's own button look, on top of the trigger's. */
  triggerClass?: string
  iconOnly?: boolean
  /** Render only the reusable gallery body inside an owning drawer/panel. */
  embedded?: boolean
  selectedId?: Accessor<RuntimeBackgroundOption['id']>
  onSelect?: (option: RuntimeBackgroundOption) => boolean | Promise<boolean>
  busy?: Accessor<boolean>
  error?: Accessor<string | null>
  /** Notifies the host when the picker drawer or popover opens or closes. */
  onOpenChange?: (open: boolean) => void
}

interface BackgroundArtworkProps {
  option: RuntimeBackgroundOption
  controller: BackgroundSurfaceController
}

/**
 * What each surface's picker is called. A phone draws five of them, inside
 * a sheet of its own and by `dialog` alone, so those five names are
 * messages (room-pictures.messages.ts); the rest is the website's, which
 * calls its Piano and Guitar stages Piano Night and Guitar Night.
 */
const PICKER_COPY = {
  karaoke: {
    trigger: 'Choose karaoke stage background',
    get dialog(): string {
      return ROOM_PICTURES.choose('karaoke')
    },
    heading: 'Choose your stage',
    description: 'Included stages and supporter editions, ready when you sing.',
  },
  jam: {
    trigger: 'Choose jam room background',
    dialog: 'Choose your jam room',
    heading: 'Choose your room',
    description: 'Included rooms and supporter editions for your jam session.',
  },
  piano: {
    trigger: 'Choose Piano Night room background',
    get dialog(): string {
      return IS_NATIVE_BUILD
        ? ROOM_PICTURES.choose('piano')
        : 'Choose your Piano Night room'
    },
    heading: 'Choose your room',
    description: 'Included rooms and supporter editions for Piano Night.',
  },
  guitar: {
    trigger: 'Choose Guitar Night room background',
    get dialog(): string {
      return IS_NATIVE_BUILD
        ? ROOM_PICTURES.choose('guitar')
        : 'Choose your Guitar Night room'
    },
    heading: 'Choose your room',
    description: 'Included rooms and supporter editions for Guitar Night.',
  },
  ear: {
    trigger: 'Choose Ear Lab room background',
    get dialog(): string {
      return ROOM_PICTURES.choose('ear')
    },
    heading: 'Choose your room',
    description:
      'The room is visual only. It never changes a sound or a reading.',
  },
  drum: {
    trigger: 'Choose Drum Night room background',
    dialog: 'Choose your Drum Night room',
    heading: 'Choose your room',
    description: 'Included rooms and supporter editions for Drum Night.',
  },
  sing: {
    trigger: 'Choose Sing room background',
    get dialog(): string {
      return ROOM_PICTURES.choose('sing')
    },
    heading: 'Choose your room',
    description: 'Included rooms and supporter editions for Sing.',
  },
} as const satisfies Record<
  BackgroundSurface,
  {
    trigger: string
    dialog: string
    heading: string
    description: string
  }
>

const hasLine = (id: string): id is PicturedRoom =>
  Object.hasOwn(ROOM_PICTURES_ENGLISH.line.cases, id)

/**
 * The line under a room's name: a message for the rooms a phone lists, the
 * catalog's own for the website's, and the server's for a room it sells
 * (the Broadway Theater is both: a phone packs it, the website's server has
 * its own words for it).
 */
const lineOf = (option: RuntimeBackgroundOption): string =>
  option.premiumAsset === null && hasLine(option.id)
    ? ROOM_PICTURES.line(option.id)
    : option.description

/** Holds the counted body-scroll lock for exactly as long as it is mounted —
 *  `useScrollLock` locks for a component's lifetime, so the conditional lock
 *  the phone drawer needs is expressed by mounting this under a <Show>. */
const DrawerScrollLock: Component = () => {
  useScrollLock()
  return null
}

function invalidatesAccess(error: unknown): error is BackgroundRequestError {
  return (
    error instanceof BackgroundRequestError &&
    [401, 403, 404, 410].includes(error.status)
  )
}

function BackgroundArtwork(props: BackgroundArtworkProps) {
  const [ownUrl, setOwnUrl] = createSignal<string | null>(null)
  const [failed, setFailed] = createSignal(false)
  /**
   * Whether this card is close enough to the fold to be worth its bytes.
   *
   * The panel scrolls — 760px tall over a two-column grid — so most cards are
   * below it when it opens, and each one costs a PROTECTED request for a
   * full-size plate against a 120-a-minute budget. Piano Night spent
   * seventeen of them to paint the four you could actually see.
   *
   * Without IntersectionObserver every card is "visible", which is the old
   * behaviour: correct, just eager.
   */
  const [visible, setVisible] = createSignal(
    typeof IntersectionObserver === 'undefined',
  )
  let artwork: HTMLSpanElement | undefined

  onMount(() => {
    if (visible()) return
    if (artwork === undefined) {
      setVisible(true)
      return
    }
    // Generous margin: the art should already be there by the time a card is
    // scrolled to, not start loading once it arrives.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: '300px' },
    )
    observer.observe(artwork)
    onCleanup(() => observer.disconnect())
  })

  /**
   * The surface already holds a decoded URL for the room it is showing, so the
   * matching thumbnail can display that rather than fetch a second copy.
   *
   * This has to be a memo, not a read inside the effect below. Reading
   * `resolved()` there subscribed EVERY thumbnail to the current selection, so
   * one click tore down and re-fetched the full-size art for all of them:
   * seventeen protected requests per change on Piano Night, against a
   * `background-read` budget of 120 a minute, which is how the picker started
   * answering 429 and stuttering (2026-09-09).
   */
  const sharedUrl = createMemo(() => {
    const option = props.option
    const asset = option.premiumAsset
    if (option.publicUrl !== null || asset === null) return null
    const resolved = props.controller.resolved()
    return resolved.id === option.id &&
      resolved.source === 'protected' &&
      resolved.version === asset.activeVersion
      ? resolved.url
      : null
  })

  const url = createMemo(() => {
    const option = props.option
    if (option.publicUrl !== null) return option.publicUrl
    if (option.access === 'locked' || option.premiumAsset === null) return null
    return sharedUrl() ?? ownUrl()
  })

  // Loads this one thumbnail. Its only dependency is the option it renders, so
  // it runs once per card and never again for a selection somewhere else.
  createEffect(() => {
    const option = props.option
    const ready = visible()
    setFailed(false)
    setOwnUrl(null)

    if (option.publicUrl !== null) return
    if (option.access === 'locked' || option.premiumAsset === null) return
    // The selected room still paints at once — it comes from `sharedUrl`,
    // which costs nothing — so scrolling is the only thing this defers.
    if (!ready) return

    const asset = option.premiumAsset
    const invalidateAccess = props.controller.invalidateAccess
    const request = new AbortController()
    let ownedUrl: string | null = null
    void loadProtectedBackgroundObjectUrl(asset, {
      variant: 'landscape-2k',
      version: asset.activeVersion,
      signal: request.signal,
    })
      .then((nextUrl) => {
        if (request.signal.aborted) {
          URL.revokeObjectURL(nextUrl)
          return
        }
        ownedUrl = nextUrl
        setOwnUrl(nextUrl)
      })
      .catch((error: unknown) => {
        if (request.signal.aborted) return
        if (invalidatesAccess(error)) {
          invalidateAccess(asset.id, error.status)
        }
        setFailed(true)
        setOwnUrl(null)
      })

    onCleanup(() => {
      request.abort()
      if (ownedUrl !== null) URL.revokeObjectURL(ownedUrl)
    })
  })

  return (
    <span
      ref={artwork}
      class={styles.artwork}
      classList={{
        [styles.artworkLocked]: props.option.access === 'locked',
        [styles.artworkFailed]: failed(),
        [styles[`edition_${props.option.edition}`]]: true,
      }}
      style={{
        '--mp-stage-position': `${props.option.focalPoint.x * 100}% ${props.option.focalPoint.y * 100}%`,
      }}
      aria-hidden="true"
    >
      <Show when={url()} keyed>
        {(src) => <img src={src} alt="" />}
      </Show>
      <Show when={props.option.access === 'locked'}>
        <span class={styles.lockMark}>
          <Lock size={16} />
        </span>
      </Show>
    </span>
  )
}

export function PremiumBackgroundPicker(props: PremiumBackgroundPickerProps) {
  const [open, setOpen] = createSignal(false)
  const [panelPosition, setPanelPosition] = createSignal({ top: 0, left: 0 })
  const [selectionPending, setSelectionPending] = createSignal(false)
  const [selectionFailed, setSelectionFailed] = createSignal(false)
  createEffect(() => {
    props.onOpenChange?.(open())
  })
  onCleanup(() => {
    props.onOpenChange?.(false)
  })
  let trigger: HTMLButtonElement | undefined
  let panel: HTMLDivElement | undefined
  const copy = () => PICKER_COPY[props.controller.surface]

  const close = (restoreFocus = false) => {
    setOpen(false)
    if (restoreFocus) queueMicrotask(() => trigger?.focus())
  }

  const positionPanel = () => {
    if (trigger === undefined || panel === undefined) return
    const triggerRect = trigger.getBoundingClientRect()
    const panelRect = panel.getBoundingClientRect()
    const margin = 12
    const left = Math.min(
      window.innerWidth - panelRect.width - margin,
      Math.max(margin, triggerRect.right - panelRect.width),
    )
    const below = triggerRect.bottom + 8
    const above = triggerRect.top - panelRect.height - 8
    const top =
      below + panelRect.height <= window.innerHeight - margin
        ? below
        : Math.max(margin, above)
    setPanelPosition({ top, left })
  }

  createEffect(() => {
    if (!open() || props.embedded === true) return
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (
        panel?.contains(target) === true ||
        trigger?.contains(target) === true
      ) {
        return
      }
      close()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      close(true)
    }
    const handleScroll = (event: Event) => {
      // Closing on page scroll keeps the desktop popover from drifting away
      // from the trigger it is anchored to. Below the mobile breakpoint the
      // panel is a viewport-pinned drawer, so nothing can drift — and this
      // rule was dismissing the drawer on any stray drag inside it, since a
      // one-item gallery has nothing of its own to scroll and the gesture
      // chained to the page.
      if (isNarrow()) return
      const target = event.target
      if (target instanceof Node && panel?.contains(target) === true) return
      close()
    }
    const handleResize = () => positionPanel()
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleResize)
    requestAnimationFrame(() => {
      positionPanel()
      const selected = panel?.querySelector<HTMLElement>(
        '[aria-pressed="true"]',
      )
      selected?.focus()
    })
    onCleanup(() => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleResize)
    })
  })

  const busy = () => props.busy?.() === true || selectionPending()
  const busyLine = () =>
    props.controller.surface === 'karaoke'
      ? ROOM_PICTURES.preparingStage
      : ROOM_PICTURES.preparingRoom
  const visibleError = () =>
    selectionFailed()
      ? ROOM_PICTURES.notSelected
      : (props.error?.() ?? props.controller.error())
  const selectedId = () =>
    props.selectedId?.() ?? props.controller.requestedId()

  const handleSelect = async (option: RuntimeBackgroundOption) => {
    if (option.access === 'locked' || busy()) return
    setSelectionFailed(false)
    setSelectionPending(true)
    try {
      const accepted =
        props.onSelect === undefined
          ? props.controller.select(option.id)
          : await props.onSelect(option)
      if (accepted && props.embedded !== true) close(true)
    } catch {
      setSelectionFailed(true)
    } finally {
      setSelectionPending(false)
    }
  }

  const lockedCount = () =>
    props.controller.options().filter((option) => option.access === 'locked')
      .length

  const GalleryPanel: Component<{ embedded: boolean }> = (panelProps) => (
    <div
      ref={panel}
      class={styles.panel}
      classList={{ [styles.panelEmbedded]: panelProps.embedded }}
      role={panelProps.embedded ? 'region' : 'dialog'}
      aria-modal={panelProps.embedded ? undefined : 'false'}
      aria-label={copy().dialog}
      aria-busy={busy()}
      style={
        panelProps.embedded
          ? undefined
          : {
              top: `${panelPosition().top}px`,
              left: `${panelPosition().left}px`,
            }
      }
    >
      <Show when={!panelProps.embedded}>
        <div class={styles.panelHead}>
          <div>
            <h2>{copy().heading}</h2>
            <p>{copy().description}</p>
          </div>
          <button
            type="button"
            class={styles.close}
            aria-label="Close background picker"
            onClick={() => close(true)}
          >
            <X />
          </button>
        </div>
      </Show>

      <div class={styles.gallery} aria-label={ROOM_PICTURES.available}>
        <For each={props.controller.options()}>
          {(option) => {
            const selected = () =>
              selectedId() === option.id && option.access !== 'locked'
            return (
              <button
                type="button"
                class={styles.card}
                classList={{
                  [styles.cardSelected]: selected(),
                  [styles.cardLocked]: option.access === 'locked',
                }}
                aria-pressed={selected()}
                aria-disabled={option.access === 'locked'}
                disabled={busy() && !selected()}
                onClick={() => void handleSelect(option)}
              >
                <BackgroundArtwork
                  option={option}
                  controller={props.controller}
                />
                <span class={styles.cardCopy}>
                  <span class={styles.cardTitleRow}>
                    <strong>{option.label}</strong>
                    <Show when={selected()}>
                      <span class={styles.selectedMark}>
                        <CheckSmall size={13} /> {ROOM_PICTURES.selected}
                      </span>
                    </Show>
                  </span>
                  <span class={styles.cardDescription}>{lineOf(option)}</span>
                  <span class={styles.accessLabel}>
                    {option.access === 'free'
                      ? ROOM_PICTURES.included
                      : option.access === 'unlocked'
                        ? 'Unlocked'
                        : 'Supporter edition'}
                  </span>
                </span>
              </button>
            )
          }}
        </For>
      </div>

      <Show when={props.controller.loading() || busy()}>
        <p class={styles.status} role="status">
          {busyLine()}
        </p>
      </Show>
      <Show when={visibleError()} keyed>
        {(message) => (
          <p class={styles.status} role="status">
            {message}
          </p>
        )}
      </Show>
      <Show when={lockedCount() > 0}>
        <div class={styles.supporterFoot}>
          <span>
            {lockedCount()} supporter{' '}
            {lockedCount() === 1 ? 'edition' : 'editions'} in this gallery
          </span>
          <a href="/#/settings/credits">Explore supporter perks</a>
        </div>
      </Show>
    </div>
  )

  return (
    <div
      class={`${styles.root} ${props.class ?? ''}`}
      classList={{ [styles.rootEmbedded]: props.embedded === true }}
    >
      <Show when={props.embedded !== true}>
        <button
          ref={trigger}
          type="button"
          class={`${styles.trigger} ${props.triggerClass ?? ''}`}
          classList={{
            [styles.triggerOpen]: open(),
            [styles.triggerIconOnly]: props.iconOnly === true,
          }}
          aria-label={copy().trigger}
          aria-haspopup="dialog"
          aria-expanded={open()}
          onClick={() => setOpen((value) => !value)}
        >
          <StageCurtains size={16} />
          <span
            classList={{ [styles.visuallyHidden]: props.iconOnly === true }}
          >
            {props.label ?? 'Stage'}
          </span>
        </button>
      </Show>

      <Show
        when={props.embedded === true}
        fallback={
          <Show when={open()}>
            <Portal>
              {/* Phones get a real drawer: a scrim behind it so the page cannot
              scroll (or be tapped) underneath, which is what turned an
              accidental drag into a dismissal. The existing outside-
              pointerdown handler closes it. */}
              <Show when={isNarrow()}>
                <div class={styles.scrim} aria-hidden="true" />
                <DrawerScrollLock />
              </Show>
              <GalleryPanel embedded={false} />
            </Portal>
          </Show>
        }
      >
        <GalleryPanel embedded={true} />
      </Show>
    </div>
  )
}
