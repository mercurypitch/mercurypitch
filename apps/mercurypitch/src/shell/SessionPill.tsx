// ============================================================
// SessionPill — the run you left in another room
// ============================================================
//
// Names the room and where the run stands, in the present tense, with no
// timer and one control: go back to it. It lives in the dock's accessory
// slot, above a full rail, and only where the run is NOT — a run store in
// this app is a module-level global, so without the owner check it would
// light up in the room it belongs to as well.
//
// Nor in another room with a run of its own. The slot is where Sing keeps
// its Sing a note and Karaoke its bar, and the pill there took their taps
// (TestFlight 0.7.0), and in the Ear Lab it sat on the bench's Today,
// Calibrate, Instruments and Ear Report (0.7.1). Such a room coming on
// screen, whether or not the shell drives its run, is where the shell lets
// go of the run it held (run-shell-store.ts, "A room's own run comes
// first"), so the pill only ever sits on a tab without a run of its own, as
// the alley and Progress are, and on the screens pushed over them.
//
// "<room> · <state>" is the kit's grammar for this pill, and the state is
// never in doubt: the pill exists only while a run is parked, and parking
// pauses (`parkRun`), so the run behind it is paused by construction. The
// label it is handed is the ROOM's name — "Retro Analog Studio", not "Sing"
// (device round 1, P4).
//
// THE TWO HALVES ARE TWO ELEMENTS, and that is R2 (device round 2). They were
// one string in one span, so the ellipsis that keeps a long room name inside
// the pill ate the state word with it — "Retro Analog Stu…" says nothing
// about the run, and the return circle beside it was squeezed to a sliver.
// The name is the only part that may shrink; the state word and the 44pt
// return control are fixed. The name is the ROOM's and nothing else's: a song
// name here is what would push both of them out again.
//
// THE ACCESSIBLE NAME OPENS WITH THE VISIBLE ONE, verbatim, and then says the
// rest. That is WCAG 2.5.3 and it is not a formality here: this app ships
// voice control, and a name that paraphrased the words on the button would
// leave "the thing it says" unspeakable.

import { hapticTap } from '@irchiinnuss/mobile-runtime/platform'
import type { Component } from 'solid-js'
import { PlayIcon } from './icons'
import { SHELL } from './shell.messages'

export interface SessionPillProps {
  label: () => string
  onReturn: () => void
}

export const SessionPill: Component<SessionPillProps> = (props) => (
  <button
    type="button"
    class="mp-pill"
    data-testid="shell-session-pill"
    aria-label={SHELL.pillName({
      room: props.label(),
      state: SHELL.pillState,
    })}
    onClick={() => {
      void hapticTap()
      props.onReturn()
    }}
  >
    <span class="mp-pill__dot" />
    <span class="mp-pill__label">
      <span class="mp-pill__name" data-testid="shell-session-pill-name">
        {props.label()}
      </span>
      {/* The separator belongs to the state, not between the two elements: a
          flex gap is invisible to `textContent`, and the pill's accessible
          name has to contain its visible text verbatim (WCAG 2.5.3). */}
      <span class="mp-pill__state" data-testid="shell-session-pill-state">
        {` ${SHELL.pillState}`}
      </span>
    </span>
    <span class="mp-pill__btn" aria-hidden="true">
      <PlayIcon />
    </span>
  </button>
)
