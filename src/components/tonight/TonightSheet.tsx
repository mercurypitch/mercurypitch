// ============================================================
// TonightSheet: the plus on the karaoke stage, opened
// ============================================================
//
// Adds the next song and who sings it while one plays, and runs what waits.
// It opens out of the plus and closes back into it. Its own close button
// stands exactly where the plus is, so the same thumb in the same place opens
// and closes it. The stage behind it doesn't move.
//
// Two panes: the lists (the songs to add, and what comes next), and one song
// (who sings it, and what to do with it). Three taps add a song: the plus, the
// song, "Add to the list". The queue is the store's (karaoke-playlist-store):
// this shows it, and changes what waits.
//
// On a body portal, as the kit's Sheet, so that no blur or transform of the
// stage can hold it. With a phone's keyboard up it stands on the keyboard.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack, } from 'solid-js'
import { Portal } from 'solid-js/web'
import { CheckSmall, ChevronUp, Plus, Search, Trash2 } from '@/components/icons'
import { ChevronLeftIcon, MusicLevelIcon, NextIcon, PlayGlyphIcon, } from '@/components/mobile/icons'
import type { KaraokePlaylistRecord } from '@/db'
import { stripAudioExtension } from '@/lib/audio-file-name'
import { shownSongName } from '@/lib/saved-names'
import { ignoreSecondPress } from '@/lib/second-press'
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { QueueEntry } from '@/stores/karaoke-playlist-store'
import { currentIndex, currentSong, enqueuePlaylist, enqueueSong, isPlaylistActive, moveQueued, queue, removeQueued, setQueuedSinger, } from '@/stores/karaoke-playlist-store'
import { sayGone, singPlaylistNow, singSongNow, singWaiting } from './sing-now'
import type { NameParts } from './song-rows'
import { isFoundBy, titleAndArtist } from './song-rows'
import { TONIGHT_COPY } from './tonight.messages'
import type { TonightSong, TonightStage } from './tonight-stage'
import styles from './TonightSheet.module.css'

/** The closing, and a little: then the sheet leaves the page. */
const CLOSED_AFTER_MS = 380

/** A browser's bars come and go by less than this; a keyboard is taller. */
const KEYBOARD_FROM_PX = 90

/** Two taps of a finger are one within this time. "Move up" comes up where the
 *  song was tapped, and a tap that is meant follows soon after. */
const DOUBLE_TAP_MS = 400

/** "Next song" comes up where "Add to the list" was, and it ends the song that
 *  is on. A tap this soon after adding one is still meant for the first. */
const NEXT_AFTER_MS = 1000

/** The close button's middle, at least this far from the sheet's edges. */
const CLOSE_INSET_PX = 34

const nameOf = (song: TonightSong): string =>
  stripAudioExtension(shownSongName(song.originalFile?.name ?? song.sessionId))

type Picked =
  | { from: 'library'; song: TonightSong }
  | { from: 'playlists'; playlist: KaraokePlaylistRecord }
  | { from: 'list'; index: number }

interface TonightSheetProps {
  isOpen: boolean
  /** The press that opened it. */
  openedBy: () => MouseEvent | undefined
  close: () => void
  playlists: readonly KaraokePlaylistRecord[]
  /** The stage that is on. Its song may end, and another stage come, while the
   *  sheet is open. */
  stage: TonightStage
}

interface SongRowProps {
  /** The sign or the number before it. */
  lead: JSX.Element
  name: string
  singer?: string
  /** It has just come here. */
  lit?: boolean
  onPick: () => void
}

function Name(props: { of: NameParts }) {
  return (
    <span class={styles.name}>
      <b>{props.of.title}</b>
      <Show when={props.of.artist}>{(artist) => <i>{artist()}</i>}</Show>
    </span>
  )
}

function SongRow(props: SongRowProps) {
  return (
    <button
      type="button"
      class={styles.row}
      classList={{ [styles.lit]: props.lit === true }}
      data-lit={props.lit === true ? '' : undefined}
      onClick={() => props.onPick()}
    >
      <span class={styles.lead}>{props.lead}</span>
      <Name of={titleAndArtist(props.name)} />
      <Show when={props.singer}>
        {(singer) => <span class={styles.singer}>{singer()}</span>}
      </Show>
    </button>
  )
}

/** One thing to do with the song that is open. */
function Act(props: { icon: JSX.Element; label: string; onDo: () => void }) {
  return (
    <button type="button" class={styles.row} onClick={() => props.onDo()}>
      <span class={styles.lead}>{props.icon}</span>
      <span class={styles.name}>
        <b>{props.label}</b>
      </span>
    </button>
  )
}

export function TonightSheet(props: TonightSheetProps) {
  const [gone, setGone] = createSignal(true)
  const [spread, setSpread] = createSignal(false)
  const [tab, setTab] = createSignal<'add' | 'next'>('add')
  const [query, setQuery] = createSignal('')
  const [picked, setPicked] = createSignal<Picked | null>(null)
  const [one, setOne] = createSignal(false)
  const [singer, setSinger] = createSignal('')
  const [lit, setLit] = createSignal<QueueEntry | null>(null)
  const drawn = createMemo(() => props.isOpen || !gone())

  let panel: HTMLDivElement | undefined
  let veil: HTMLDivElement | undefined
  let nextList: HTMLDivElement | undefined
  let onePane: HTMLDivElement | undefined
  /** Closed, the focus has gone back to the plus and stays there. */
  let up = false
  let addedAt = -Infinity

  // ── What it shows ──────────────────────────────────────────

  const firstWaiting = (): number => currentIndex() + 1
  const waiting = createMemo(() =>
    isPlaylistActive() ? queue().slice(firstWaiting()) : [],
  )
  const idOnNow = (): string =>
    currentSong()?.sessionId ?? props.stage.onStage().sessionId
  /** The song on stage by its name in the library, or as the stage's head has
   *  it: that one may say the title first, so it stays on one line. */
  const onNow = createMemo((): NameParts => {
    const song = props.stage
      .songs()
      .find(({ sessionId }) => sessionId === idOnNow())
    return song === undefined
      ? {
          title: shownSongName(
            currentSong()?.songTitle ?? props.stage.onStage().songTitle,
          ),
        }
      : titleAndArtist(nameOf(song))
  })
  const foundSongs = createMemo(() =>
    props.stage.songs().filter((song) => isFoundBy(nameOf(song), query())),
  )
  const foundPlaylists = createMemo(() =>
    props.playlists.filter((list) => isFoundBy(list.name, query())),
  )

  /** The song that is open, where it waits. */
  const waitingAt = (): number | null => {
    const song = picked()
    return song?.from === 'list' ? song.index : null
  }
  const openName = createMemo<string>((before) => {
    const song = picked()
    if (song === null) return before
    if (song.from === 'library') return nameOf(song.song)
    if (song.from === 'playlists') return song.playlist.name
    const waits = queue()[song.index]
    return waits === undefined ? before : shownSongName(waits.songTitle)
  }, '')

  // ── Going about it ─────────────────────────────────────────

  /** Moves the focus once what it goes to is drawn. */
  const focusOn = (find: () => HTMLElement | null | undefined): void => {
    queueMicrotask(() => {
      if (up) find()?.focus({ preventScroll: true })
    })
  }

  /** The focus trap gives it back to the button it came from. That one may have
   *  gone with its song, or with the phone's turn. */
  const giveBackFocus = (): void => {
    const at = document.activeElement
    if (at === document.body || panel?.contains(at) === true)
      props.stage.opener()?.focus({ preventScroll: true })
  }

  const open = (song: Picked): void => {
    setPicked(song)
    setSinger(
      song.from === 'list' ? (queue()[song.index]?.singerName ?? '') : '',
    )
    setOne(true)
    focusOn(() => onePane)
  }

  /** A waiting song's singer, as the field has it. */
  const keepSinger = (): void => {
    const at = waitingAt()
    if (!one() || at === null) return
    if ((queue()[at]?.singerName ?? '') !== singer().trim()) {
      setQueuedSinger(at, singer())
    }
  }

  const back = (): void => {
    keepSinger()
    setOne(false)
    focusOn(() => panel)
  }

  const close = (): void => {
    keepSinger()
    props.close()
  }

  /** The list, with the song that has just come to a place in it. */
  const showWaiting = (index: number): void => {
    setTab('next')
    setLit(queue()[index] ?? null)
    setOne(false)
    focusOn(() => {
      const row = nextList?.querySelector<HTMLElement>('[data-lit]')
      row?.scrollIntoView?.({ block: 'nearest' })
      return row
    })
  }

  const add = (): void => {
    const song = picked()
    if (song === null || song.from === 'list') return
    const at =
      song.from === 'library'
        ? enqueueSong(song.song.sessionId, singer(), props.stage.onStage())
        : enqueuePlaylist(song.playlist.id, props.stage.onStage())
    setQuery('')
    addedAt = performance.now()
    // The song on stage was over, and this one is next: its card is behind the
    // sheet.
    if (at === currentIndex()) close()
    else if (at >= 0) showWaiting(at)
    else {
      sayGone()
      back()
    }
  }

  const goOn = (press: MouseEvent): void => {
    // A key's press has no place, and is always meant.
    const second =
      press.detail > 0 && performance.now() - addedAt < NEXT_AFTER_MS
    if (second) return
    close()
    props.stage.next()
  }

  const singNow = (): void => {
    const song = picked()
    if (song === null) return
    close()
    if (song.from === 'library') {
      singSongNow(song.song.sessionId, singer(), props.stage)
    } else if (song.from === 'playlists') {
      singPlaylistNow(song.playlist.id, props.stage)
    } else {
      singWaiting(song.index, props.stage)
    }
  }

  const moveUp = (): void => {
    const at = waitingAt()
    if (at === null) return
    keepSinger()
    showWaiting(moveQueued(at, at - 1))
  }

  const takeOff = (): void => {
    const at = waitingAt()
    if (at === null) return
    setOne(false)
    removeQueued(at)
    focusOn(() => panel)
  }

  /** Two lists, side by side: either arrow goes to the other one. */
  const turnTab = (event: KeyboardEvent & { currentTarget: Element }): void => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    setTab(tab() === 'add' ? 'next' : 'add')
    event.currentTarget
      .querySelector<HTMLElement>('[aria-selected="true"]')
      ?.focus()
  }

  const submit = (event: Event): void => {
    event.preventDefault()
    const at = waitingAt()
    if (at === null) {
      add()
      return
    }
    keepSinger()
    showWaiting(at)
  }

  // The song that is open has gone on stage, or off the list, without us. Who
  // sings it, typed until now, goes on stage with it.
  createEffect(() => {
    const at = waitingAt()
    if (at === null || (at >= firstWaiting() && at < queue().length)) return
    untrack(() => {
      if (!one()) return
      if (at === currentIndex()) keepSinger()
      setOne(false)
      focusOn(() => panel)
    })
  })

  /** A double tap is one press. What the first one sends away is still there
   *  while it fades, and what it brings stands under the finger: "Next song"
   *  where "Add to the list" was, the close button where the plus is. */
  const onePressATap = (root: HTMLElement): void => {
    root.addEventListener(
      'click',
      (press) => {
        const goes =
          !props.isOpen ||
          (press.target instanceof Element &&
            press.target.closest(`.${styles.pane}:not(.${styles.on})`) !== null)
        if (!goes) return
        press.preventDefault()
        press.stopImmediatePropagation()
      },
      true,
    )
    ignoreSecondPress(root, props.openedBy(), DOUBLE_TAP_MS)
  }

  // ── Opening and closing ────────────────────────────────────

  /** Puts the close button, and the point it all opens from, on the plus. */
  const place = (): void => {
    if (panel === undefined || veil === undefined) return
    const floor = veil.getBoundingClientRect().bottom
    const seen = window.visualViewport
    // An iPhone may slide the page up under its keyboard as well: what it
    // covers is then less than what is left to see says.
    const left =
      seen !== null && seen !== undefined && seen.scale < 1.01 ? seen : null
    const typing = left !== null && floor - left.height > KEYBOARD_FROM_PX
    const covered = typing ? floor - left.offsetTop - left.height : 0
    panel.classList.toggle(styles.onKeyboard, typing)
    panel.style.setProperty('--keyboard', `${Math.max(0, covered)}px`)
    panel.style.setProperty('--seen', `${left?.height ?? floor}px`)

    const plus = props.stage.plus()?.getBoundingClientRect()
    if (plus === undefined || plus.width === 0) {
      panel.style.removeProperty('--from-right')
      panel.style.removeProperty('--from-bottom')
      return
    }
    const right =
      panel.getBoundingClientRect().right - plus.left - plus.width / 2
    const bottom = floor - plus.top - plus.height / 2
    panel.style.setProperty(
      '--from-right',
      `${Math.max(CLOSE_INSET_PX, right)}px`,
    )
    panel.style.setProperty(
      '--from-bottom',
      `${Math.max(CLOSE_INSET_PX, bottom)}px`,
    )
  }

  createEffect(() => {
    up = props.isOpen
    if (!up) {
      setSpread(false)
      if (untrack(gone)) return
      queueMicrotask(giveBackFocus)
      const timer = setTimeout(() => setGone(true), CLOSED_AFTER_MS)
      onCleanup(() => clearTimeout(timer))
      return
    }
    untrack(() => {
      setGone(false)
      setTab('add')
      setQuery('')
      setOne(false)
      setLit(null)
      place()
    })
    // Read once more, so that the browser has drawn it shut and plays the
    // opening.
    panel?.getBoundingClientRect()
    setSpread(true)
    const seen = window.visualViewport
    window.addEventListener('resize', place)
    seen?.addEventListener('resize', place)
    seen?.addEventListener('scroll', place)
    onCleanup(() => {
      window.removeEventListener('resize', place)
      seen?.removeEventListener('resize', place)
      seen?.removeEventListener('scroll', place)
    })
  })

  useFocusTrap(() => panel, {
    isOpen: () => props.isOpen,
    onClose: () => (one() ? back() : close()),
    initialFocus: () => panel,
  })

  const leadOf = (song: TonightSong): JSX.Element => {
    const state = (): 'stage' | 'list' | null => {
      if (song.sessionId === idOnNow()) return 'stage'
      return waiting().some((entry) => entry.sessionId === song.sessionId)
        ? 'list'
        : null
    }
    return (
      <Show when={state()} fallback={<Plus size={18} />}>
        {(is) => (
          <span class={styles.sign}>
            {is() === 'stage' ? (
              <MusicLevelIcon size={20} />
            ) : (
              <CheckSmall size={20} />
            )}
            <span class={styles.said}>
              {is() === 'stage' ? TONIGHT_COPY.onStage : TONIGHT_COPY.inList}
            </span>
          </span>
        )}
      </Show>
    )
  }

  return (
    <Show when={drawn()}>
      <Portal mount={document.body}>
        <div
          ref={(el) => onePressATap(el)}
          class={styles.root}
          classList={{ [styles.open]: spread() }}
        >
          <div ref={veil} class={styles.veil} onClick={close} />
          <div
            ref={panel}
            class={styles.panel}
            role="dialog"
            aria-modal="true"
            aria-label={TONIGHT_COPY.sheet}
            tabindex="-1"
            data-testid="tonight-sheet"
          >
            {/* ── The lists ── */}
            <div
              class={styles.pane}
              classList={{ [styles.on]: !one(), [styles.fromLeft]: true }}
            >
              <div
                class={styles.tabs}
                classList={{ [styles.second]: tab() === 'next' }}
                role="tablist"
                onKeyDown={turnTab}
              >
                <span class={styles.thumb} aria-hidden="true" />
                <button
                  type="button"
                  role="tab"
                  id="tonight-tab-add"
                  aria-controls="tonight-add"
                  aria-selected={tab() === 'add'}
                  tabindex={tab() === 'add' ? 0 : -1}
                  onClick={() => setTab('add')}
                >
                  {TONIGHT_COPY.addTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tonight-tab-next"
                  aria-controls="tonight-next"
                  aria-selected={tab() === 'next'}
                  tabindex={tab() === 'next' ? 0 : -1}
                  onClick={() => setTab('next')}
                >
                  {TONIGHT_COPY.nextTab}{' '}
                  <Show when={waiting().length > 0}>
                    <span class={styles.count}>{waiting().length}</span>
                  </Show>
                </button>
              </div>

              <div
                class={styles.list}
                role="tabpanel"
                id="tonight-add"
                aria-labelledby="tonight-tab-add"
                hidden={tab() !== 'add'}
              >
                <For each={foundSongs()}>
                  {(song) => (
                    <SongRow
                      lead={leadOf(song)}
                      name={nameOf(song)}
                      onPick={() => open({ from: 'library', song })}
                    />
                  )}
                </For>
                <Show
                  when={foundSongs().length + foundPlaylists().length === 0}
                >
                  <p
                    class={styles.nothing}
                    classList={{ [styles.late]: query().trim() === '' }}
                  >
                    {query().trim() === ''
                      ? TONIGHT_COPY.noSongs
                      : TONIGHT_COPY.noMatch}
                  </p>
                </Show>
                <Show when={foundPlaylists().length > 0}>
                  <h2 class={styles.heading}>{TONIGHT_COPY.playlists}</h2>
                  <For each={foundPlaylists()}>
                    {(playlist) => (
                      <button
                        type="button"
                        class={styles.row}
                        onClick={() => open({ from: 'playlists', playlist })}
                      >
                        <span class={styles.lead}>
                          <Plus size={18} />
                        </span>
                        <span class={styles.name}>
                          <b>{playlist.name}</b>
                        </span>
                      </button>
                    )}
                  </For>
                </Show>
              </div>

              <div
                ref={nextList}
                class={styles.list}
                role="tabpanel"
                id="tonight-next"
                aria-labelledby="tonight-tab-next"
                hidden={tab() !== 'next'}
              >
                <div class={`${styles.row} ${styles.now}`}>
                  <span class={styles.lead}>
                    <MusicLevelIcon size={20} />
                    <span class={styles.said}>{TONIGHT_COPY.onStage}</span>
                  </span>
                  <Name of={onNow()} />
                  <Show when={currentSong()?.singerName}>
                    {(name) => <span class={styles.singer}>{name()}</span>}
                  </Show>
                </div>
                <div class={styles.rule} />
                <For each={waiting()}>
                  {(entry, i) => (
                    <SongRow
                      lead={i() + 1}
                      name={shownSongName(entry.songTitle)}
                      singer={entry.singerName}
                      lit={entry === lit()}
                      onPick={() =>
                        open({ from: 'list', index: firstWaiting() + i() })
                      }
                    />
                  )}
                </For>
                <Show when={waiting().length === 0}>
                  <p class={styles.nothing}>{TONIGHT_COPY.empty}</p>
                </Show>
              </div>

              <div class={styles.foot}>
                <Show
                  when={tab() === 'add'}
                  fallback={
                    <Show when={waiting().length > 0}>
                      <button type="button" class={styles.pill} onClick={goOn}>
                        <NextIcon size={18} />
                        {TONIGHT_COPY.next}
                      </button>
                    </Show>
                  }
                >
                  <label class={styles.find}>
                    <Search />
                    <input
                      type="text"
                      inputmode="search"
                      enterkeyhint="search"
                      autocomplete="off"
                      spellcheck={false}
                      placeholder={TONIGHT_COPY.find}
                      aria-label={TONIGHT_COPY.find}
                      value={query()}
                      onInput={(e) => setQuery(e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') e.currentTarget.blur()
                      }}
                    />
                  </label>
                </Show>
              </div>
            </div>

            {/* ── One song ── */}
            <div
              ref={onePane}
              class={styles.pane}
              classList={{ [styles.on]: one() }}
              role="group"
              aria-label={openName()}
              tabindex="-1"
            >
              <div class={styles.top}>
                <button
                  type="button"
                  class={styles.back}
                  aria-label={TONIGHT_COPY.back}
                  onClick={back}
                >
                  <ChevronLeftIcon size={22} />
                </button>
                <Name
                  of={
                    picked()?.from === 'playlists'
                      ? { title: openName() }
                      : titleAndArtist(openName())
                  }
                />
              </div>

              <form class={styles.one} onSubmit={submit}>
                <div class={styles.acts}>
                  <Show when={picked()?.from !== 'playlists'}>
                    <label class={styles.who}>
                      {TONIGHT_COPY.who}
                      <input
                        type="text"
                        enterkeyhint="done"
                        autocomplete="off"
                        autocapitalize="words"
                        spellcheck={false}
                        maxlength={40}
                        placeholder={TONIGHT_COPY.name}
                        value={singer()}
                        onInput={(e) => setSinger(e.currentTarget.value)}
                      />
                    </label>
                  </Show>
                  <Act
                    icon={<PlayGlyphIcon size={20} />}
                    label={TONIGHT_COPY.singNow}
                    onDo={singNow}
                  />
                  <Show when={waitingAt() !== null}>
                    <Show when={(waitingAt() ?? 0) > firstWaiting()}>
                      <Act
                        icon={<ChevronUp />}
                        label={TONIGHT_COPY.moveUp}
                        onDo={moveUp}
                      />
                    </Show>
                    <Act
                      icon={<Trash2 />}
                      label={TONIGHT_COPY.takeOff}
                      onDo={takeOff}
                    />
                  </Show>
                </div>
                <div class={styles.foot}>
                  <Show when={waitingAt() === null}>
                    <button type="submit" class={styles.pill}>
                      {TONIGHT_COPY.addToList}
                    </button>
                  </Show>
                </div>
              </form>
            </div>

            <button
              type="button"
              class={styles.close}
              aria-label={TONIGHT_COPY.close}
              onClick={close}
            >
              <Plus size={22} />
            </button>
          </div>
        </div>
      </Portal>
    </Show>
  )
}
