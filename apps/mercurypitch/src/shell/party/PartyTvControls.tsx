// ============================================================
// Party on a TV: what the song looks and sounds like there
// ============================================================
//
// The host's two choices for the song on the stage: how much of the TV its
// lyrics and its pitch line take, and the artist's own voice under the
// singer's. They are the web page's (workers/party-worker/client/
// guest-layout.ts, guest-original.ts), and the room keeps both for everybody.

import type { JSX } from 'solid-js'
import { createSignal, onCleanup, Show } from 'solid-js'
import { ChoiceTrack } from '@/components/room-stage/RoomControls'
import { ORIGINAL } from '../../../../../workers/party-worker/src/original'
import type { PublicItem, PublicState, } from '../../../../../workers/party-worker/src/protocol'
import type { StageLayout } from '../../../../../workers/party-worker/src/stage-layout'
import { activeStageLayout, readStageLayout, } from '../../../../../workers/party-worker/src/stage-layout'
import { SettingsSwitch } from '../settings/SettingsSwitch'
import { PARTY } from './party.messages'
import { say } from './party-state'

/** A finger on the slider sends its place this often at most. */
const SEND_MS = 250
/** The room's word on an earlier place may still come in for so long. */
const OWN_MS = 2000

function SingerLevel(props: { level: number }): JSX.Element {
  /** Where the finger put it, until the room has said so too. */
  const [own, setOwn] = createSignal<number | null>(null)
  /** What the room has, or is about to have. */
  let sent: number | null = null
  /** Where it stood when the finger came down. */
  let before: number = ORIGINAL.least
  let sendTimer: ReturnType<typeof setTimeout> | undefined
  let ownTimer: ReturnType<typeof setTimeout> | undefined

  const send = (): void => {
    sendTimer = undefined
    const level = own()
    if (level === null || level === sent) return
    sent = level
    say({ t: 'original', level })
    sendTimer = setTimeout(send, SEND_MS)
  }
  const move = (level: number): void => {
    // Read here and not in `send`, which still runs when the song has gone.
    sent ??= props.level
    setOwn(level)
    clearTimeout(ownTimer)
    ownTimer = setTimeout(() => {
      sent = null
      setOwn(null)
    }, OWN_MS)
    // Not at once: the finger may turn out to move the page.
    sendTimer ??= setTimeout(send, SEND_MS)
  }
  const now = (): number => own() ?? props.level
  onCleanup(() => {
    clearTimeout(ownTimer)
    if (sendTimer === undefined) return
    clearTimeout(sendTimer)
    send()
    clearTimeout(sendTimer)
  })

  return (
    <label class="mp-party-level">
      <span>{PARTY.levelMusic}</span>
      <input
        type="range"
        min={ORIGINAL.least}
        max={ORIGINAL.most}
        step={ORIGINAL.step}
        value={now()}
        aria-label={PARTY.singerLevel}
        onInput={(event) => move(Number(event.currentTarget.value))}
        onPointerDown={() => (before = now())}
        // The browser took the finger to scroll the page. The slider went to
        // where it came down all the same.
        onPointerCancel={() => {
          if (now() !== before) move(before)
        }}
        data-testid="party-original-level"
      />
      <span>{PARTY.levelSinger}</span>
    </label>
  )
}

function Layout(props: { party: PublicState; song: PublicItem }): JSX.Element {
  const active = (): StageLayout => activeStageLayout(props.party.layout)
  return (
    <div class="mp-party-tv__part">
      <span class="mp-party-tv__name" aria-hidden="true">
        {PARTY.onTv}
      </span>
      <ChoiceTrack
        label={PARTY.onTv}
        choices={[
          { value: 'both', word: PARTY.layoutBoth },
          { value: 'big-lyrics', word: PARTY.layoutLyrics },
          { value: 'big-pitch', word: PARTY.layoutPitch },
        ]}
        value={active()}
        onChoose={(layout) =>
          say({ t: 'layout', layout, scope: 'song', itemId: props.song.id })
        }
        testId="party-layout"
      />
      <Show when={active() !== readStageLayout(props.party.layout?.party)}>
        <div class="mp-party-tv__only">
          <span>{PARTY.thisSongOnly}</span>
          <button
            type="button"
            onClick={() =>
              say({ t: 'layout', layout: active(), scope: 'party' })
            }
            data-testid="party-layout-keep"
          >
            {PARTY.keepForAll}
          </button>
        </div>
      </Show>
    </div>
  )
}

/** For a host, while the TV is there. A video has neither. */
export function PartyTvControls(props: {
  party: PublicState
  song: PublicItem
}): JSX.Element {
  /** The TV has the artist's voice for this song. It comes after the song, so
   *  it stands last: what is above it keeps its place. */
  const original = (): PublicState['original'] =>
    props.party.original?.here === true ? props.party.original : undefined
  return (
    <div class="mp-party-tv" data-testid="party-tv-controls">
      <Layout party={props.party} song={props.song} />
      <Show when={original()}>
        {(now) => (
          <div class="mp-party-tv__part" data-testid="party-original">
            <div class="mp-party-tv__line">
              <span class="mp-party-tv__name" aria-hidden="true">
                {PARTY.originalSinger}
              </span>
              <SettingsSwitch
                checked={now().on}
                label={PARTY.originalSinger}
                onChange={(on) => say({ t: 'original', on })}
                testId="party-original-switch"
              />
            </div>
            <Show when={now().on}>
              <SingerLevel level={now().level} />
            </Show>
          </div>
        )}
      </Show>
    </div>
  )
}
