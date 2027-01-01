// ============================================================
// Karaoke Night: a picked song that this device can't separate
// ============================================================
//
// On an iPhone or an iPad a song goes to our servers, which needs an account
// with credits (splits-here.ts). Until there is one, the song stays picked
// here: signing in happens on this page, and credits are bought in a tab of
// its own, after which the balance is read again as this one comes back.

import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import { MusicNote, X } from '@/components/icons'
import { PickSongAgain, SongNeedsServer } from '@/components/SongNeedsServer'
import { audioUploadValidationError, SERVER_MAX_UPLOAD_BYTES, } from '@/lib/audio-upload-contract'
import type { SongPrice } from '@/lib/song-credits'
import { creditsForSong } from '@/lib/song-credits'
import { SONG_NEEDS_SERVER } from '@/lib/song-needs-server.messages'
import { nothingToPickAgain, pickSongAgain } from '@/lib/song-to-pick-again'
import { splitsHere } from '@/lib/splits-here'
import { accountReady, credits, ensureAccountKnown, refreshAccount, refreshCredits, signedIn, } from '@/lib/standalone-account'
import { trackKaraoke } from './funnel'
import { pickedSong, setPickedSong } from './picked-song'
import { askForSignIn } from './sign-up-ask'

/** What the picked song costs on our servers; null while that isn't known. */
const [cost, setCost] = createSignal<SongPrice | null>(null)

/**
 * Keeps `file` here and answers true, where our servers have to separate it and
 * this account can't pay for that yet. Any other song is the caller's to start:
 * one our servers don't take is refused there, before anybody signs in or pays
 * for it. Throws when our servers don't say who is here: "Sign in" would be a
 * guess.
 */
export async function keptForServer(
  file: File,
  signal: AbortSignal,
): Promise<boolean> {
  setPickedSong(null)
  if (splitsHere()) return false
  nothingToPickAgain()
  if (audioUploadValidationError(file, SERVER_MAX_UPLOAD_BYTES) !== null)
    return false
  try {
    await ensureAccountKnown()
  } catch (error) {
    // A song that ends here was begun, and is counted so.
    trackKaraoke('karaoke_upload_start')
    throw error
  }
  if (signedIn() && credits() === null) await refreshCredits()
  setCost(null)
  const price = creditsForSong(file)
  if (signedIn() && (credits() ?? 0) > 0) {
    // A long song costs more than one.
    if ((credits() ?? 0) >= ((await price)?.credits ?? 1)) return false
  }
  const { songIsHere } = await import('@/lib/uvr-song-preparation')
  if (await songIsHere(file)) return false
  // Called off meanwhile: nothing to start, and nothing to ask.
  if (signal.aborted) return true
  trackKaraoke('karaoke_song_needs_server')
  setPickedSong(file)
  void price.then((known) => {
    if (pickedSong() === file) setCost(known)
  })
  return true
}

/** In a tab of its own, so that this page and its song stay. */
function buyCredits(): void {
  window.open('/#/settings/credits', '_blank', 'noopener,noreferrer')
}

interface KaraokePickedSongProps {
  onSeparate: (file: File) => void
  /** Starts the page's first example song; left out while there is none. */
  onExample?: () => void
}

export function KaraokePickedSong(props: KaraokePickedSongProps) {
  onMount(() => {
    // Back from the tab where credits are bought, or online again.
    const lookAgain = (): void => {
      const file = pickedSong()
      if (document.visibilityState !== 'visible') return
      if (file === null && !pickSongAgain()) return
      if (!accountReady()) void refreshAccount()
      else if (signedIn()) void refreshCredits()
      if (file === null || cost() !== null) return
      void creditsForSong(file).then((price) => {
        if (pickedSong() === file) setCost(price)
      })
    }
    document.addEventListener('visibilitychange', lookAgain)
    window.addEventListener('online', lookAgain)
    onCleanup(() => {
      document.removeEventListener('visibilitychange', lookAgain)
      window.removeEventListener('online', lookAgain)
    })
  })

  return (
    <Show
      when={pickedSong()}
      keyed
      fallback={
        <Show when={pickSongAgain() && signedIn()}>
          <PickSongAgain
            balance={credits()}
            onGetCredits={buyCredits}
            textClass="kn-card-sub"
            mainClass="kn-btn kn-btn--primary"
          />
        </Show>
      }
    >
      {(file) => (
        <>
          <p class="kn-picked">
            <MusicNote />
            <span class="kn-picked-name" title={file.name}>
              {file.name}
            </span>
            <button
              type="button"
              class="kn-picked-remove"
              aria-label={SONG_NEEDS_SERVER.remove({ name: file.name })}
              onClick={() => {
                nothingToPickAgain()
                setPickedSong(null)
              }}
            >
              <X />
            </button>
          </p>
          <SongNeedsServer
            signedIn={signedIn()}
            balance={credits()}
            cost={cost()}
            onSignIn={askForSignIn}
            onGetCredits={buyCredits}
            onSeparate={() => {
              setPickedSong(null)
              props.onSeparate(file)
            }}
            onExample={props.onExample}
            mainClass="kn-btn kn-btn--primary"
            buttonClass="kn-btn"
          />
        </>
      )}
    </Show>
  )
}
