// ============================================================
// The studio around the Karaoke panel, in the native app
// ============================================================
//
// In the native app the Karaoke tab is the room, and UvrPanel is the studio
// a singer reaches from the room's Options, "Manage songs" (plan S8 §11,
// decision D8 A). The studio around it draws the one options button and the
// Group row the panel's own header and group tabs were (they scrolled
// sideways on a phone, audit K5), so the panel lends it the few controls
// those need. And the room hosts the one zen stage: a song chosen to sing
// here goes back to it rather than onto a second stage.
//
// Only types. The web never passes a studio, and every read of one in the
// panel sits behind IS_NATIVE_BUILD, so none of it reaches the web bundle.

import type { Accessor } from 'solid-js'
import type { UvrSession } from '@/stores/app-store'
import type { UvrView } from './uvr-view'

/** The views the studio's options offer: find a song by singing, or the songs. */
export type UvrStudioView = Extract<UvrView, 'shazam-listen' | 'upload'>

/** What the panel hands the studio once it is set up. */
export interface UvrStudioControls {
  readonly view: Accessor<UvrView>
  readonly showView: (view: UvrStudioView) => void
  readonly openGuide: () => void
}

/** Why a song did not get there, for its card. */
export interface UvrSongFailure {
  /**
   * In the words of the room's list of songs. What is saved with the song is
   * English, the server's or the queue's own, kept to tell the reasons apart.
   */
  readonly line: string
  /** Whether a second try can bring it: not once the copy to send is gone. */
  readonly canRetry: boolean
}

export interface UvrStudioHosting {
  /**
   * A song chosen to sing: the Karaoke room takes it, from `seekSec` when a
   * song found by singing says where the singer began.
   */
  readonly onSing: (sessionId: string, seekSec?: number) => void
  /**
   * A song asked for again from its card: "Retry" on a failed one, "Process
   * again" on one that was cut off. The Karaoke room's queue takes it, as it
   * takes every other: one song sent at a time, one the server still keeps
   * collected without being paid for again, and the plans when no songs are
   * left. Absent where the build imports no song, and the card then offers
   * no second try.
   */
  readonly onRetry?: (sessionId: string) => void
  /**
   * Why a failed song did not get there. Absent where the build imports no
   * song, and the card then says only that it failed.
   */
  readonly failureOf?: (session: UvrSession) => UvrSongFailure
  /**
   * Every song has been deleted. The question before it says that the example
   * songs stay in the room, and they are the room's to put back: the wipe
   * takes their rows, their words and their notes with the rest.
   */
  readonly onAllDeleted?: () => void
  /** Receive the panel's controls, once, when it is set up. */
  readonly attach: (controls: UvrStudioControls) => void
}
