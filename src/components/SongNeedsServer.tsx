// ============================================================
// A song this device can't separate: why, and the ways on
// ============================================================
//
// On an iPhone or an iPad no page separates a song itself (splits-here.ts).
// This stands where the song somebody picked would be, before anything loads:
// our servers do it for credits, this page does it for free on a computer, and
// the example songs are ready now. Each button says what its tap does.
//
// Used by Karaoke Night's own card, its Add music dialog and those of the
// other rooms, and by the Studio's queue. Each brings its own button styles.

import { createSignal, onMount, Show } from 'solid-js'
import { deviceNoun } from '@/lib/device-noun'
import { markPickedSong, songIsPicked } from '@/lib/song-to-pick-again'
import { SONG_NEEDS_SERVER } from './song-needs-server.messages'
import styles from './SongNeedsServer.module.css'

/** Settings, on the list of what a song costs. */
const COSTS_HREF = '/#/settings/credits?open=costs'

interface SongNeedsServerProps {
  signedIn: boolean
  /** What the account holds; null while that isn't known. */
  balance: number | null
  /** What the picked song or songs cost; null while that isn't known. */
  cost: number | null
  onSignIn: () => void
  onGetCredits: () => void
  onSeparate: () => void
  /** Starts an example song. Left out where the page has none to start. */
  onExample?: () => void
  /** The page's own classes: its filled button and its plain one. */
  mainClass: string
  buttonClass: string
}

/** Hands this page's address to another device, or copies it. True when it
 *  was copied: the share sheet says for itself where it went. */
async function sendAddress(): Promise<boolean> {
  const { origin, pathname, hash } = window.location
  const url = `${origin}${pathname}${hash}`
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ url })
      return false
    } catch (error) {
      // The sheet was closed again: nothing else was asked for.
      if (error instanceof DOMException && error.name === 'AbortError')
        return false
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    return false
  }
}

export function SongNeedsServer(props: SongNeedsServerProps) {
  const [copied, setCopied] = createSignal(false)
  onMount(songIsPicked)
  const short = () =>
    props.balance !== null && props.balance < (props.cost ?? 1)

  return (
    <div class={styles.ways} data-testid="song-needs-server" role="status">
      <p class={styles.why}>{SONG_NEEDS_SERVER.why(deviceNoun())}</p>

      <div class={styles.way}>
        <p>
          {props.cost === null
            ? SONG_NEEDS_SERVER.oursNoPrice
            : SONG_NEEDS_SERVER.ours(props.cost)}{' '}
          {/* A tab of its own, so that the picked song stays here. */}
          <a href={COSTS_HREF} target="_blank" rel="noopener noreferrer">
            {SONG_NEEDS_SERVER.costs}
          </a>
        </p>
        <button
          type="button"
          class={props.mainClass}
          // Nobody spends credits before the price stands there.
          disabled={props.signedIn && !short() && props.cost === null}
          onClick={() => {
            if (!props.signedIn) {
              markPickedSong()
              props.onSignIn()
            } else if (short()) props.onGetCredits()
            else props.onSeparate()
          }}
        >
          {!props.signedIn
            ? SONG_NEEDS_SERVER.signIn
            : short()
              ? SONG_NEEDS_SERVER.getCredits
              : SONG_NEEDS_SERVER.separate}
        </button>
      </div>

      <div class={styles.way}>
        <p>{SONG_NEEDS_SERVER.computer}</p>
        <button
          type="button"
          class={props.buttonClass}
          onClick={() => void sendAddress().then(setCopied)}
        >
          {copied()
            ? SONG_NEEDS_SERVER.addressCopied
            : SONG_NEEDS_SERVER.sendAddress}
        </button>
      </div>

      <Show when={props.onExample}>
        {(sing) => (
          <div class={styles.way}>
            <button
              type="button"
              class={props.buttonClass}
              onClick={() => sing()()}
            >
              {SONG_NEEDS_SERVER.example}
            </button>
          </div>
        )}
      </Show>
    </div>
  )
}
