// ============================================================
// Beat: One song, room by room
// ============================================================
//
// The visitor goes through the rooms with one song that never stops: they
// sing it, take its singer out, play it and send it to a TV, and each room
// does on their own hands what it does in the app. Designed and picked on 1
// January 2027 (D-128, "A: people do with their own hands what the paid part
// does").
//
// It is a chunk of its own, loaded when the visitor reaches it, and it has
// the whole screen: its own bar at the top, with the one way out, stands in
// for First Light's rail.

import { createEffect, createSignal, For, Match, on, onCleanup, onMount, Show, Switch, untrack, } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Drum, Guitar, Mic, PianoKeys, Volume2, VolumeX, } from '@/components/icons'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { FLATTEST, layoutFor, TITLE_AT_ALL, TITLE_OR_LINE, TITLE_OVER_INSTRUMENT, } from '../one-song/geometry'
import { ONE_SONG } from '../one-song/one-song.messages'
import styles from '../one-song/one-song.module.css'
import { Guests, InstrumentPick, PlayingSurface, SingControl, SingerFader, } from '../one-song/OneSongControls'
import { NextGlyph, OwnSongGlyph, PeopleGlyph, SongGlyph, } from '../one-song/OneSongGlyphs'
import { RoomPictures, SongCanvas } from '../one-song/OneSongStage'
import { createOwnSong, OwnSong } from '../one-song/OwnSong'
import type { RoomId } from '../one-song/rooms'
import { INSTRUMENT_STOP } from '../one-song/rooms'
import { useOneSong } from '../one-song/useOneSong'
import { WAYS_OUT } from '../ways-out.messages'

export interface BeatOneSongProps {
  /** The visitor sang into this page already, so the microphone may open. */
  heardBefore: boolean
  /** Where to go on, for somebody who left it in that room. */
  startRoom?: string
  /** "Not now": on the way (`later`), or on the last step, with all of it
   *  seen (`over`), and the room it was left in. */
  onLeave: (end: 'later' | 'over', room?: RoomId) => void
  /** From the last step to a page of ours: to add a song, or to sing ours. */
  onOpenPage: (href: string) => void
  /** From the last step to where a song is split into the whole band. */
  onSplitBand: () => void
  /** From the last step to the packs of credits, with this one chosen. */
  onBuyPack: (id: string) => void
}

const TAB_ICONS = {
  sing: Mic,
  karaoke: SongGlyph,
  piano: PianoKeys,
  guitar: Guitar,
  drums: Drum,
  party: PeopleGlyph,
  yours: OwnSongGlyph,
} satisfies Record<RoomId, unknown>

export function BeatOneSong(props: BeatOneSongProps) {
  let root: HTMLElement | undefined
  let inner: HTMLDivElement | undefined
  let heading: HTMLHeadingElement | undefined
  let focused: HTMLElement | undefined
  const still = prefersReducedMotion()
  const [level, setLevel] = createSignal(0)
  const [layout, setLayout] = createSignal(
    layoutFor(window.innerWidth, window.innerHeight),
  )
  const song = useOneSong({
    layout,
    heardBefore: () => props.heardBefore,
    // Where it begins: read once, whatever is kept after.
    startRoom: untrack(() => props.startRoom),
    still,
  })

  const own = createOwnSong(song, {
    // There is room for them, and the song may sound.
    showsParts: () => layout().showsParts && !song.isWaiting(),
    openPage: (href) => props.onOpenPage(href),
    splitBand: () => props.onSplitBand(),
    buyPack: (id) => props.onBuyPack(id),
  })

  /** The free part of the screen, inside the notch and the bar at the foot. */
  const measure = (): void => {
    if (root === undefined || inner === undefined) return
    const all = root.getBoundingClientRect()
    const free = inner.getBoundingClientRect()
    if (free.width < 1 || free.height < 1) return
    setLayout(
      layoutFor(free.width, free.height, {
        top: free.top - all.top,
        right: all.right - free.right,
        bottom: all.bottom - free.bottom,
        left: free.left - all.left,
      }),
    )
  }

  onMount(() => {
    measure()
    const watch = new ResizeObserver(measure)
    if (inner !== undefined) watch.observe(inner)
    onCleanup(() => watch.disconnect())
    // The words on the stage are measured once for a layout, so they are
    // measured again when their typeface is here.
    void document.fonts?.load("800 36px 'Outfit'").then(measure, () => null)
    // The beat's code arrives after the beat did, so it takes the focus here
    // and not in First Light, which looked for a heading and found none.
    heading?.focus({ preventScroll: true })
  })

  const title = (): string =>
    song.room() === 'karaoke' && song.singerGone()
      ? ONE_SONG.karaokeDone
      : ONE_SONG.title(song.room())

  /** A phone on its side with no room for the title: it is only read out. */
  const isUntitled = (): boolean => {
    const { shape, h } = layout()
    if (shape !== 'low') return false
    return h < (song.isOnInstrument() ? TITLE_OVER_INSTRUMENT : TITLE_AT_ALL)
  }

  const isLast = (): boolean => song.index() === song.stops().length - 1
  const isAllSeen = (): boolean =>
    isLast() && song.stops().every((room) => song.seen().has(room))
  const nextLabel = (): string => {
    if (isLast()) return own.label()
    return song.index() + 1 === INSTRUMENT_STOP
      ? ONE_SONG.toInstruments
      : ONE_SONG.room(song.stops()[song.index() + 1])
  }
  const handleNext = (): void => {
    if (isLast()) return own.go()
    song.handleTap()
    song.goTo(song.index() + 1)
  }

  /** Arrows go from room to room, and Space does the room's one thing. */
  const handleKey = (event: KeyboardEvent): void => {
    const on = event.target as HTMLElement
    if (on.closest('input') !== null) return
    song.handleTap()
    if (event.key === 'ArrowRight') song.goTo(song.index() + 1)
    if (event.key === 'ArrowLeft') song.goTo(song.index() - 1)
    if (event.key === ' ' && on.closest('button') === null) {
      event.preventDefault()
      if (!event.repeat) song.act()
    }
  }

  /** A tap anywhere brings the song, but for the sign that turns it off. */
  const handleAnyClick = (event: MouseEvent): void => {
    const tapped = event.target as HTMLElement
    if (tapped.closest('[data-sound]') === null) song.handleTap()
  }

  // A room takes its control with it, and the microphone the buttons that
  // were there without it. Whoever stood there stands on the one that turns it
  // off, or on again, or on the new room's title, not outside of everything,
  // where no arrow is heard.
  createEffect(
    on(
      [() => song.room(), () => song.sing().own, () => song.sing().on],
      () => {
        if (focused === undefined || focused.isConnected) return
        const mic = root?.querySelector<HTMLElement>('[data-mic-switch]')
        const next = song.room() === 'sing' ? mic : heading
        next?.focus({ preventScroll: true })
      },
      { defer: true },
    ),
  )

  // The cookie question goes with the button that answered it, and whoever
  // stood on that one stands on the room's title.
  createEffect(
    on(
      song.isWaiting,
      (waits) => {
        if (!waits) heading?.focus({ preventScroll: true })
      },
      { defer: true },
    ),
  )

  const placeOf = (element: HTMLElement): { x: number; y: number } => {
    const box = element.getBoundingClientRect()
    const free = inner?.getBoundingClientRect()
    return {
      x: box.left + box.width / 2 - (free?.left ?? 0),
      y: box.top - (free?.top ?? 0),
    }
  }

  return (
    <section
      ref={root}
      class={styles.root}
      data-beat="one-song"
      data-room={song.room()}
      data-shape={layout().shape}
      data-short={layout().short ? '' : undefined}
      data-thin={layout().thin ? '' : undefined}
      data-squeezed={layout().squeezed ? '' : undefined}
      data-flat={
        layout().shape === 'low' && layout().h < FLATTEST ? '' : undefined
      }
      data-tight={
        layout().shape === 'tall' && layout().h < TITLE_OR_LINE ? '' : undefined
      }
      data-untitled={isUntitled() ? '' : undefined}
      aria-label={ONE_SONG.label}
      on:keydown={handleKey}
      on:focusin={(event) => {
        focused = event.target as HTMLElement
      }}
      onClick={handleAnyClick}
    >
      <RoomPictures
        room={song.room()}
        stops={song.stops()}
        index={song.index()}
        layout={layout()}
      />
      <div class={styles.scrim} aria-hidden="true" />
      <div ref={inner} class={styles.inner}>
        <SongCanvas
          song={song}
          layout={layout()}
          still={still}
          onLevel={setLevel}
        />
        <Show when={song.isOnInstrument() && !song.isWaiting()}>
          <PlayingSurface song={song} />
        </Show>

        <div class={styles.head}>
          <div class={styles.kick}>
            <Show
              when={song.isOnInstrument()}
              fallback={<span>{ONE_SONG.room(song.room())}</span>}
            >
              <InstrumentPick song={song} />
            </Show>
          </div>
          <h1 ref={heading} tabIndex={-1} aria-live="polite">
            {title()}
          </h1>
        </div>

        <Show when={isLast()}>
          <OwnSong song={song} own={own} />
        </Show>

        <div class={styles.control}>
          <Switch>
            <Match when={song.isWaiting() && !isLast()}>
              <p class={styles.waits}>{ONE_SONG.afterCookies}</p>
            </Match>
            <Match when={song.room() === 'sing'}>
              <SingControl
                song={song}
                level={level()}
                ringSwitch={/iPhone/u.test(navigator.userAgent)}
              />
            </Match>
            <Match when={song.room() === 'karaoke'}>
              <SingerFader song={song} />
            </Match>
            <Match when={song.room() === 'party'}>
              <Guests song={song} still={still} placeOf={placeOf} />
            </Match>
          </Switch>
        </div>

        <button
          type="button"
          class={styles.next}
          data-lit={song.isDone() ? '' : undefined}
          onClick={handleNext}
        >
          {nextLabel()}
          <NextGlyph />
        </button>

        <div class={styles.rooms} role="group" aria-label={ONE_SONG.rooms}>
          <For each={song.stops()}>
            {(room, index) => (
              <button
                type="button"
                data-seen={song.seen().has(room) ? '' : undefined}
                aria-current={index() === song.index() ? 'step' : undefined}
                onClick={() => {
                  song.handleTap()
                  song.goTo(index())
                }}
              >
                <Dynamic component={TAB_ICONS[room]} />
                <span>{ONE_SONG.tab(room)}</span>
              </button>
            )}
          </For>
        </div>

        <div class={styles.bar}>
          <img src="/brand-mark.svg" width="30" height="30" alt="" />
          <b>MercuryPitch</b>
          <button
            type="button"
            class={styles.sound}
            data-sound
            aria-label={song.isSilent() ? ONE_SONG.soundOn : ONE_SONG.soundOff}
            onClick={() => song.toggleSound()}
          >
            <Show when={song.isSilent()} fallback={<Volume2 />}>
              <VolumeX />
            </Show>
          </button>
          <button
            type="button"
            class={styles.notNow}
            onClick={() =>
              props.onLeave(isAllSeen() ? 'over' : 'later', song.room())
            }
          >
            {WAYS_OUT.notNow}
          </button>
        </div>
      </div>
    </section>
  )
}
