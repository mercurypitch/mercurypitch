// ============================================================
// Party on a TV, once in: the stage, the queue, the people
// ============================================================
//
// What the host of an evening needs and no more: the song on the TV with
// Pause and Skip, the mic on this phone's own turn, the queue with a menu
// per song, who is in, and the way out. A guest has the same screen with
// what the server lets a guest do. The server decides; a control it would
// refuse isn't drawn.

import type { JSX } from 'solid-js'
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { MicFace } from '@/components/mic/MicFace'
import { Sheet } from '@/components/mobile/Sheet'
import roomSheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead } from '@/components/room-stage/RoomSheet'
import { deviceNoun } from '@/lib/device-noun'
import { TV_STAGE } from '@/lib/tv-stage/tv-stage.messages'
import type { MicProblem } from '../../../../../workers/party-worker/client/phone-mic-api'
import type { PublicItem, PublicState, } from '../../../../../workers/party-worker/src/protocol'
import { displayTitle } from '../../../../../workers/party-worker/src/title-text'
import { MoreIcon, PersonIcon } from '../icons'
import { SettingsGroup, SettingsRow } from '../settings/SettingsList'
import { registerPushedBack } from '../shell-navigation'
import { PARTY } from './party.messages'
import { canSing, micLevel, micPhase, micTrouble, toggleMic } from './party-mic'
import { shownName, shownSinger, shownTitle } from './party-names'
import { endParty, leaveParty } from './party-session'
import type { SongNews, SongRefusal } from './party-songs'
import { dropRefusal, packedPercent, picked, readAgain, refusal, retry, songNews, } from './party-songs'
import { amHost, isMe, isMine, online, say } from './party-state'
import { PartyAddSheet } from './PartyAddSheet'
import { PartyTvControls } from './PartyTvControls'

/** Songs one phone can have waiting (PARTY_LIMITS.maxWaitingPerGuest). */
const WAITING_MAX = 3

function micTroubleText(why: MicProblem): string {
  switch (why) {
    case 'not_allowed':
      return PARTY.micNotAllowed
    case 'busy':
    case 'elsewhere':
      return PARTY.micBusy
    case 'none':
      return PARTY.micNone
    case 'away':
      return PARTY.micAway
    case 'no_tv':
      return PARTY.micNoTv
    case 'failed':
      return PARTY.micFailed
  }
}

function newsText(news: SongNews): string {
  switch (news.kind) {
    case 'packing':
      return PARTY.packing({ percent: news.percent })
    case 'sending':
      return PARTY.sending({ percent: news.percent })
    case 'waiting':
      return PARTY.waitingForTv
    case 'full':
      return PARTY.tvIsFull
    case 'gone':
      return PARTY.songGone
    case 'unpacked':
      return PARTY.songNotReady
    case 'trouble':
      return {
        quiet: PARTY.tvQuiet,
        apart: PARTY.tvApart,
        fenced: PARTY.tvFenced,
        unreached: PARTY.tvUnreached,
        broken: PARTY.songBroke,
      }[news.trouble]
  }
}

function refusalText(why: SongRefusal): string {
  switch (why) {
    case 'not_here':
      return PARTY.songGone
    case 'not_packed':
      return PARTY.songNotReady
    case 'queue_full':
      return PARTY.queueFull
    case 'guest_limit':
      return PARTY.guestLimit(WAITING_MAX)
    case 'duplicate':
      return PARTY.duplicate
    case 'song_too_big':
      return PARTY.songTooBig
    case 'no_receiver':
      return PARTY.noReceiver
    case 'rate_limited':
      return PARTY.tooFast
    case 'failed':
      return PARTY.notAdded
  }
}

// ── The stage ────────────────────────────────────────────────

function PartyMic(props: { itemId: string }): JSX.Element {
  const label = (): string =>
    ({
      off: PARTY.singHere(deviceNoun()),
      opening: PARTY.micJoining,
      joining: PARTY.micJoining,
      on: PARTY.micOn,
    })[micPhase()]
  const trouble = (): MicProblem | null => {
    const now = micTrouble()
    return now !== null && now.itemId === props.itemId ? now.why : null
  }
  return (
    <>
      <button
        type="button"
        class="mp-party-mic"
        aria-pressed={micPhase() !== 'off'}
        onClick={toggleMic}
        data-testid="party-mic"
        data-phase={micPhase()}
      >
        <MicFace
          small
          state={
            micPhase() === 'off'
              ? 'ready'
              : micPhase() === 'on'
                ? 'sing'
                : 'wait'
          }
          level={micLevel}
        />
        <span>{label()}</span>
      </button>
      <Show when={trouble()}>
        {(why) => (
          <p class="mp-set__error" role="alert" data-testid="party-mic-trouble">
            {micTroubleText(why())}
          </p>
        )}
      </Show>
    </>
  )
}

function Stage(props: {
  party: PublicState
  onSkip: (song: PublicItem) => void
}): JSX.Element {
  const current = (): PublicItem | null => props.party.current
  /** Between two songs: the one whose end card stands on the TV. */
  const ended = createMemo(() => {
    const after = props.party.after
    if (current() !== null || after === undefined) return null
    return props.party.history.find((item) => item.id === after.itemId) ?? null
  })
  const shown = (): PublicItem | null => current() ?? ended()
  /** The TV is there, with the party in front. */
  const isTvUp = (): boolean => props.party.tvOnline && !props.party.tvBehind
  const kicker = (): string => {
    const song = current()
    if (song === null)
      return ended() === null ? PARTY.stageFree : PARTY.justSung
    if (!isTvUp()) return PARTY.waitingForTv
    if (!props.party.tvReady) return PARTY.waitingForOk
    if (props.party.paused) return PARTY.paused
    return isMine(song) ? PARTY.youAreOn : PARTY.nowSinging
  }
  const mayRun = (): boolean => {
    const song = current()
    return song !== null && (amHost() || isMine(song))
  }
  // A TV that went away for a moment comes back to a mic that is on.
  const maySing = (): boolean =>
    canSing(current()) && (isTvUp() || micPhase() !== 'off')
  /** What the host sets on the TV for the song that is on, a video aside. */
  const setsTv = (): PublicItem | null => {
    const song = current()
    return amHost() && isTvUp() && song?.media.kind !== 'youtube' ? song : null
  }
  /** Whoever sings or sets the TV hears why it has no notes for this song. */
  const hasNoNotes = (): boolean =>
    props.party.noVocals === true && isTvUp() && mayRun()
  const canGoOn = (): boolean =>
    ended() !== null &&
    amHost() &&
    props.party.queue.some((item) => item.arrival === 'here')

  return (
    <section class="mp-set-card mp-party-stage" data-testid="party-stage">
      <p class="mp-party-stage__kicker" data-testid="party-kicker">
        {kicker()}
      </p>
      <Show when={shown()}>
        {(song) => (
          <div class="mp-party-stage__song">
            <strong data-testid="party-now">{shownTitle(song())}</strong>
            <span>{shownSinger(song())}</span>
          </div>
        )}
      </Show>
      <Show when={mayRun() ? current() : null}>
        {(song) => (
          <div class="mp-party-stage__run">
            <Show when={isTvUp() && props.party.tvReady}>
              <button
                type="button"
                class="mp-set-button mp-set-button--secondary mp-set-button--small"
                onClick={() =>
                  say({
                    t: props.party.paused ? 'resume' : 'pause',
                    itemId: song().id,
                  })
                }
                data-testid="party-pause"
              >
                {props.party.paused ? PARTY.resume : PARTY.pause}
              </button>
            </Show>
            <button
              type="button"
              class="mp-set-button mp-set-button--secondary mp-set-button--small"
              onClick={() => props.onSkip(song())}
              data-testid="party-skip"
            >
              {PARTY.skip}
            </button>
          </div>
        )}
      </Show>
      <Show when={canGoOn()}>
        <button
          type="button"
          class="mp-set-button mp-set-button--secondary"
          onClick={() => say({ t: 'continue', itemId: ended()?.id })}
          data-testid="party-next"
        >
          {PARTY.nextSong}
        </button>
      </Show>
      <Show when={hasNoNotes()}>
        <p class="mp-party-stage__why" data-testid="party-no-vocals">
          {TV_STAGE.noVocals}
        </p>
      </Show>
      <Show when={maySing() ? current() : null}>
        {(song) => <PartyMic itemId={song().id} />}
      </Show>
      <Show when={setsTv()}>
        {(song) => <PartyTvControls party={props.party} song={song()} />}
      </Show>
    </section>
  )
}

// ── The queue ────────────────────────────────────────────────

function QueueRow(props: {
  item: PublicItem
  place: number
  onMenu: () => void
}): JSX.Element {
  const news = (): SongNews | null => songNews(props.item)
  const canRetry = (): boolean => {
    const kind = news()?.kind
    return kind === 'trouble' || kind === 'unpacked'
  }
  return (
    <div class="mp-set-row mp-party-row" data-party-song={props.item.id}>
      <span class="mp-party-row__place">{props.place}</span>
      <span class="mp-set-row__label">
        <span class="mp-party-name">{shownTitle(props.item)}</span>
        <span class="mp-set-row__sub">
          <span class="mp-party-name">{shownSinger(props.item)}</span>
        </span>
        <Show when={news()}>
          {(now) => (
            <span
              class="mp-set-row__sub"
              classList={{ 'mp-party-row__trouble': now().kind === 'trouble' }}
              data-testid="party-news"
            >
              {newsText(now())}
            </span>
          )}
        </Show>
        <Show when={canRetry()}>
          <button
            type="button"
            class="mp-party-row__retry"
            aria-label={`${PARTY.tryAgain}, ${shownTitle(props.item)}`}
            onClick={() =>
              news()?.kind === 'unpacked'
                ? readAgain(props.item.media.id)
                : retry(props.item.id)
            }
          >
            {PARTY.tryAgain}
          </button>
        </Show>
      </span>
      <Show when={amHost() || isMine(props.item)}>
        <button
          type="button"
          class="mp-party-row__more"
          aria-label={PARTY.moreFor({ title: shownTitle(props.item) })}
          onClick={() => props.onMenu()}
          data-testid="party-more"
        >
          <MoreIcon size={20} />
        </button>
      </Show>
    </div>
  )
}

function SongMenu(props: {
  item: PublicItem
  place: number
  waiting: number
  close: () => void
}): JSX.Element {
  /** One line of the menu: what it says, and what it tells the party. */
  const Item = (line: {
    label: string
    message: (itemId: string) => Parameters<typeof say>[0]
  }): JSX.Element => (
    <button
      type="button"
      class={roomSheet.songMenuItem}
      onClick={() => {
        say(line.message(props.item.id))
        props.close()
      }}
    >
      {line.label}
    </button>
  )
  return (
    <div class={roomSheet.sheet} data-testid="party-song-menu">
      <RoomSheetHead
        title={shownTitle(props.item)}
        onClose={() => props.close()}
      />
      <div class={roomSheet.songMenu}>
        <Show when={amHost() && props.place > 1}>
          <Item
            label={PARTY.playNext}
            message={(itemId) => ({ t: 'playNext', itemId })}
          />
          <Item
            label={PARTY.moveUp}
            message={(itemId) => ({ t: 'move', itemId, by: -1 })}
          />
        </Show>
        <Show when={amHost() && props.place < props.waiting}>
          <Item
            label={PARTY.moveDown}
            message={(itemId) => ({ t: 'move', itemId, by: 1 })}
          />
        </Show>
        <Item
          label={PARTY.remove}
          message={(itemId) => ({ t: 'remove', itemId })}
        />
      </div>
    </div>
  )
}

// ── The room ─────────────────────────────────────────────────

export function PartyRoom(props: { party: PublicState }): JSX.Element {
  const [adding, setAdding] = createSignal(false)
  const [menuFor, setMenuFor] = createSignal<string | null>(null)
  const [ending, setEnding] = createSignal(false)
  const [skipFor, setSkipFor] = createSignal<string | null>(null)

  const place = (id: string | null): number =>
    props.party.queue.findIndex((item) => item.id === id) + 1
  /** The song the menu is open for, while it still waits. */
  const menuSong = (): PublicItem | null =>
    props.party.queue[place(menuFor()) - 1] ?? null

  /** The song to skip, while it is still the one on stage. */
  const skipSong = (): PublicItem | null => {
    const song = props.party.current
    return song !== null && song.id === skipFor() ? song : null
  }
  const titleOf = (song: PublicItem | null): string =>
    song === null ? '' : shownTitle(song)

  // Back closes what lies over the room before it leaves it.
  const closeTopmost = (): boolean => {
    if (ending()) setEnding(false)
    else if (skipSong() !== null) setSkipFor(null)
    else if (menuSong() !== null) setMenuFor(null)
    else if (adding()) setAdding(false)
    else return false
    return true
  }
  // eslint-disable-next-line solid/reactivity -- asked at each press, not tracked
  onCleanup(registerPushedBack(closeTopmost))

  const canAdd = (): boolean => picked() === null && online()
  const tvLine = (): string =>
    !online()
      ? PARTY.reconnecting
      : !props.party.tvOnline
        ? PARTY.tvOffline
        : props.party.tvBehind
          ? PARTY.tvBehind
          : PARTY.tvConnected

  return (
    <>
      <div class="mp-party-head" data-testid="party-head">
        <strong>{`${props.party.code.slice(0, 4)}-${props.party.code.slice(4)}`}</strong>
        <span
          class="mp-party-head__tv"
          data-up={tvLine() === PARTY.tvConnected ? '' : undefined}
          role="status"
        >
          {tvLine()}
        </span>
      </div>

      <Stage party={props.party} onSkip={(song) => setSkipFor(song.id)} />

      <SettingsGroup title={PARTY.upNext}>
        <For
          each={props.party.queue}
          fallback={
            <Show when={picked() === null}>
              <div class="mp-set-row">
                <span class="mp-set-row__label mp-party-empty">
                  {PARTY.noSongsWaiting}
                </span>
              </div>
            </Show>
          }
        >
          {(item, index) => (
            <QueueRow
              item={item}
              place={index() + 1}
              onMenu={() => setMenuFor(item.id)}
            />
          )}
        </For>
        <Show when={picked()}>
          {(song) => (
            <div class="mp-set-row" data-testid="party-picked">
              <span class="mp-set-row__label">
                <span class="mp-party-name">{displayTitle(song().title)}</span>
                <span class="mp-set-row__sub">
                  {PARTY.packing({ percent: packedPercent() })}
                </span>
              </span>
            </div>
          )}
        </Show>
      </SettingsGroup>
      <Show when={refusal()}>
        {(why) => (
          <p class="mp-set__error" role="alert" data-testid="party-refusal">
            {refusalText(why())}
          </p>
        )}
      </Show>
      <button
        type="button"
        class="mp-set-button"
        // Not `disabled`: the sheet gives this button its focus back.
        aria-disabled={canAdd() ? undefined : 'true'}
        onClick={() => {
          if (!canAdd()) return
          dropRefusal()
          setAdding(true)
        }}
        data-testid="party-add"
      >
        {PARTY.addSong}
      </button>

      <SettingsGroup title={PARTY.whoIsIn}>
        <For each={props.party.guests}>
          {(guest) => (
            <SettingsRow
              id={`party-guest-${guest.id}`}
              icon={<PersonIcon />}
              label={<span class="mp-party-name">{shownName(guest.name)}</span>}
              sub={isMe(guest) ? PARTY.you : undefined}
              value={
                !guest.online
                  ? PARTY.away
                  : guest.isHost
                    ? PARTY.host
                    : undefined
              }
            />
          )}
        </For>
      </SettingsGroup>

      <Show when={amHost()}>
        <button
          type="button"
          class="mp-set-button mp-set-button--danger"
          onClick={() => setEnding(true)}
          data-testid="party-end"
        >
          {PARTY.endParty}
        </button>
      </Show>
      <button
        type="button"
        class="mp-set-button mp-set-button--secondary"
        onClick={leaveParty}
        data-testid="party-leave"
      >
        {PARTY.leaveParty}
      </button>

      <PartyAddSheet isOpen={adding()} close={() => setAdding(false)} />
      <Sheet
        isOpen={menuSong() !== null}
        close={() => setMenuFor(null)}
        ariaLabel={titleOf(menuSong())}
      >
        <Show when={menuSong()}>
          {(song) => (
            <SongMenu
              item={song()}
              place={place(song().id)}
              waiting={props.party.queue.length}
              close={() => setMenuFor(null)}
            />
          )}
        </Show>
      </Sheet>
      <ConfirmDialog
        open={skipSong() !== null}
        title={PARTY.skipAsk}
        message={<strong>{titleOf(skipSong())}</strong>}
        confirmLabel={PARTY.skip}
        confirmIcon=""
        tone="primary"
        onConfirm={() => {
          const song = skipSong()
          setSkipFor(null)
          if (song !== null) say({ t: 'skip', itemId: song.id })
        }}
        onCancel={() => setSkipFor(null)}
      />
      <ConfirmDialog
        open={ending()}
        title={PARTY.endAsk}
        message={PARTY.endBody}
        confirmLabel={PARTY.endParty}
        confirmIcon=""
        onConfirm={() => {
          setEnding(false)
          endParty()
        }}
        onCancel={() => setEnding(false)}
      />
    </>
  )
}
