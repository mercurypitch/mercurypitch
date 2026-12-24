// ============================================================
// Party phone microphone API — what the phone page and the listener share
// ============================================================
//
// Hearing a pitch takes the app's own code, so it is a script of its own
// (stage/phone-mic.ts), loaded when a song of ours comes on for this phone.

import type { IceServer } from '../src/protocol'
import type { VoicePrint } from './voice-print'

/** Why the microphone didn't open, or stopped. */
export type MicProblem =
  | 'not_allowed'
  | 'busy'
  | 'none'
  /** Another MercuryPitch tab holds it. */
  | 'elsewhere'
  /** The page was in the background for too long. */
  | 'away'
  | 'failed'
  /** The microphone works, but the TV can't be reached. */
  | 'no_tv'

/** A page that was open before a deploy gets the script from after it, so what
 * is here keeps its name. */
export interface MicEvents {
  /** This phone's offer, for the TV. `n` is its number. */
  onSignal(sdp: string, n: number): void
  /** It finds no direct way to the TV, and wants the relay. */
  onNoWay(): void
  /** The TV hears it, or has lost it for now. */
  onLink(connected: boolean): void
  /** What the way that is open now goes over. */
  onWay(isRelayed: boolean): void
  /** How loud it is, 0 to 1, some ten times a second. */
  onLevel(level: number): void
  /** It is over, and the microphone is closed. */
  onStopped(why: MicProblem): void
}

export interface PhoneMic {
  onAnswer(sdp: string, n?: number): void
  /** The relay, or null when there is none to be had. */
  onRelay(relay: IceServer[] | null): void
  /** The TV was away and is back: connect to it afresh. */
  reconnect(): void
  /** The voice heard so far. */
  print(): VoicePrint
  /** Closes the microphone and hangs up, without a word. */
  stop(): void
}

export interface PhoneMicModule {
  /** Opens the microphone. `sound` has to come from the tap that asked for
   * it: iPhones start no sound without one. With `needsRelay` it doesn't wait
   * for a direct way first. */
  listen(sound: AudioContext, events: MicEvents, needsRelay: boolean): PhoneMic
}

declare global {
  interface Window {
    PartyPhoneMic?: PhoneMicModule
  }
}
