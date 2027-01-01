// ============================================================
// The running party, in sight from everywhere
// ============================================================
//
// A strip along the top edge of every tab and screen while this phone is in
// a party: that it runs, the song on the TV and who sings it, and one tap
// back to it. It stands in room of its own. While it is there the safe area
// begins under it (`--safe-top`, party.css), which every screen of the app
// keeps clear of already, so it covers no room's controls and no tab.
//
// The party's own screen is the one place without it: that screen lies over
// the strip, and Back uncovers it, with the tab, in its place.

import { hapticTap } from '@irchiinnuss/mobile-runtime/platform'
import type { JSX } from 'solid-js'
import { createEffect, createMemo, onCleanup, Show } from 'solid-js'
import { displayTitle } from '../../../../../workers/party-worker/src/title-text'
import { ChevronIcon } from '../icons'
import { locked, pushed, pushScreen, quietRunForRoom, transportVisible, } from '../run-shell-store'
import { PARTY } from './party.messages'
import { isMine, online, party } from './party-state'
import { PARTY_WAY } from './party-way.messages'

/** What the strip says, and how: lit, still, or out of reach. */
interface Saying {
  readonly look: 'on' | 'still' | 'lost'
  /** The song on the TV. The phone may play another one under the strip. */
  readonly title?: string
  readonly words: string
  /** The TV waits for a press of its remote: said in full. */
  readonly asks?: true
}

function saying(): Saying {
  const now = party()
  if (now === null || !online()) {
    return { look: 'lost', words: PARTY.reconnecting }
  }
  if (!now.tvOnline) return { look: 'lost', words: PARTY.tvOffline }
  // It is on, with something else in front of the party.
  if (now.tvBehind) return { look: 'lost', words: PARTY.waitingForTv }
  const song = now.current
  if (song === null) return { look: 'still', words: PARTY.stageFree }
  if (!now.tvReady) {
    return { look: 'still', words: PARTY.waitingForOk, asks: true }
  }
  const title = displayTitle(song.title)
  if (now.paused) {
    return { look: 'still', title, words: PARTY.paused }
  }
  const who = isMine(song) ? PARTY.youAreOn : song.guestName
  return { look: 'on', title, words: who }
}

export function PartySign(): JSX.Element {
  const says = createMemo(saying)
  /** The party's own screen lies over the strip. */
  const isUnder = (): boolean => pushed() === 'party'
  /** The run on this screen is locked against stray taps: so is the strip. A
   *  run that was left keeps its lock, and the strip is the way back then. */
  const isHeld = (): boolean => locked() && transportVisible()

  createEffect(() => {
    document.documentElement.setAttribute(
      'data-party-on',
      isUnder() ? 'under' : 'top',
    )
  })
  onCleanup(() => document.documentElement.removeAttribute('data-party-on'))

  return (
    <button
      type="button"
      class="mp-party-sign"
      data-look={says().look}
      data-asks={says().asks}
      inert={isUnder()}
      aria-disabled={isHeld()}
      onClick={() => {
        if (isHeld()) return
        void hapticTap()
        // A run on this screen goes quiet: the phone is the party's now.
        quietRunForRoom()
        pushScreen('party')
      }}
      data-testid="party-sign"
    >
      <svg
        class="mp-party-sign__tv"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="2.5" y="4.5" width="19" height="12.5" rx="2" />
        <path d="M9 17l-1.5 3.5M15 17l1.5 3.5" />
        <path class="mp-party-sign__bar" d="M8 13.6V10" />
        <path class="mp-party-sign__bar" d="M12 13.6V7.9" />
        <path class="mp-party-sign__bar" d="M16 13.6V11" />
      </svg>
      <strong classList={{ 'mp-sr-only': says().asks }}>
        {PARTY_WAY.short}
      </strong>
      <span class="mp-party-sign__words" data-testid="party-sign-words">
        <Show when={says().title} fallback={says().words}>
          {(title) => (
            <>
              <span class="mp-party-sign__title">
                {`${PARTY.onTvShort} ${title()}`}
              </span>
              <span class="mp-party-sign__who">{` · ${says().words}`}</span>
            </>
          )}
        </Show>
      </span>
      <ChevronIcon class="mp-party-sign__go" />
    </button>
  )
}
