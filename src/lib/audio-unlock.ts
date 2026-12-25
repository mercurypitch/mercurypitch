// ============================================================
// audio-unlock — make WebAudio actually audible on iOS Safari
// ============================================================
//
// Two separate iOS behaviours conspire to keep WebAudio silent even though
// "the speaker works":
//
//  1. An AudioContext created outside a user gesture is born 'suspended',
//     and only a resume() that runs INSIDE a gesture un-suspends it. Our
//     karaoke stage mounts from a lazy chunk, so its context is created
//     long after the tap that staged the song.
//  2. WebAudio plays through the "ambient" audio session, which the
//     hardware ring/silent switch mutes outright — while <audio> elements
//     use the "playback" session and ignore the switch. Playing ANY media
//     element during a gesture promotes the page to the playback session,
//     un-muting WebAudio with it (the well-known unmute.js trick). iPhones
//     habitually live with the switch on, so without this the page is
//     simply silent.
//
// unlockAudio(ctx) does both and is safe to call on every play gesture.
// installAudioUnlock(getCtx) additionally arms document-level listeners so
// the first tap anywhere primes the session, and re-resumes the context
// when the tab becomes visible again (iOS suspends/interrupts contexts on
// tab switch and screen lock). standUnlockClipAside() hands the clip's job
// to an element that does it already: the iOS app's lock-screen carrier.
// keepUnlockClipQuiet() keeps it from playing at all while the sound goes to
// AirPlay alone, where Web Audio reaches the TV only with no element playing
// beside it.
//
// checkBeforeEachStart() is the iOS app's check of where the sound goes
// (src/stores/output-check.ts), asked inside the gesture before the clip, or
// the carrier in its place, plays: a press of play, and a tap that would
// play the clip. A clock made at launch on the speaker says nothing of
// AirPlay taken since, and with the clip beside it the song reached neither
// the TV nor the phone (mp-v0.8.57). Only a yes plays either; the clock
// starts alone otherwise. The web sets none and plays the clip as it always
// has.
//
// In the iOS app one owner starts the page's sound (output-keeper.ts), which
// asks here for the element it needs heard before each start of the output
// (`soundAnElement`), and the way back into the app starts nothing.

import { keepMediaLocal } from './local-media'
import type { ElementEnd } from './output-keeper'
import { outputKept, pressedPlay, wakeOutput } from './output-keeper'

let silentEl: HTMLAudioElement | null = null
let sessionPrimed = false
let standingAside = false
/** The sound goes to AirPlay alone: the clip neither plays nor sounds. */
let quietForAirPlay = false
/** What takes the session for a press of play while the clip stands aside. */
let sessionTaker: (() => void) | null = null
/** Whether that one is heard, once it is: it is not while its song rests. */
let takerSounds: (() => Promise<boolean>) | null = null

/** A start, as the app's check before it hears it. */
export type UnlockStart = 'play' | 'tap'

/** The app's check before each start, or null (the web). */
let startCheck: ((start: UnlockStart) => boolean) | null = null

/** Whether the clip, or the carrier in its place, may play for this start. */
const mayPlayBeside = (start: UnlockStart): boolean =>
  startCheck?.(start) ?? true

interface AudioActivationTarget {
  getAudioContext: () => AudioContext | null
  init: () => Promise<void>
  resume: () => Promise<void>
}

export interface AudioUnlockInstallOptions {
  /**
   * Rebuild a consumer-owned graph after an app switch instead of attempting
   * to revive the same context. WebKit can report that context as running
   * while its output clock remains permanently silent.
   */
  onBackgroundReturn?: () => void
}

/** The clip's length: a moment, and where the iOS app starts its output
 *  beside it, long enough to be heard throughout. iOS puts nothing under a
 *  second on the lock screen. */
const CLIP_SECONDS = 0.1
const CLIP_SECONDS_KEPT = 0.9

/** Object URL for `seconds` of silence as a 8kHz mono 16-bit WAV — built in
 *  code so there's no risk of a corrupt hand-typed data URI. */
function silentWavUrl(seconds: number): string {
  const dataBytes = seconds * 16_000 // 8000Hz * 2 bytes
  const buf = new ArrayBuffer(44 + dataBytes)
  const v = new DataView(buf)
  const writeStr = (offset: number, s: string): void => {
    for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i))
  }
  writeStr(0, 'RIFF')
  v.setUint32(4, 36 + dataBytes, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  v.setUint32(16, 16, true) // fmt chunk size
  v.setUint16(20, 1, true) // PCM
  v.setUint16(22, 1, true) // mono
  v.setUint32(24, 8000, true) // sample rate
  v.setUint32(28, 16000, true) // byte rate
  v.setUint16(32, 2, true) // block align
  v.setUint16(34, 16, true) // bits per sample
  writeStr(36, 'data')
  v.setUint32(40, dataBytes, true)
  // Samples stay zeroed — silence.
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

/** iOS's own context state, which the DOM's AudioContextState does not name:
 *  a call, Siri, or another app has the sound. */
function isInterrupted(ctx: AudioContext): boolean {
  return String(ctx.state) === 'interrupted'
}

/** Plays the clip, and says whether it is heard once it is or is refused. */
async function playClip(): Promise<boolean> {
  try {
    if (silentEl === null) {
      // Kept local: a tool for this page's audio session, never a TV's to
      // play (local-media.ts).
      silentEl = keepMediaLocal(
        new Audio(
          silentWavUrl(outputKept() ? CLIP_SECONDS_KEPT : CLIP_SECONDS),
        ),
      )
      silentEl.setAttribute('playsinline', '')
      silentEl.preload = 'auto'
    }
    silentEl.muted = false
    const p = silentEl.play() as Promise<void> | undefined
    sessionPrimed = true
    if (p === undefined) return true
    return p.then(
      () => true,
      () => {
        // Autoplay-blocked outside a gesture — the next real gesture retries.
        sessionPrimed = false
        return false
      },
    )
  } catch {
    /* media element unavailable — nothing to promote */
    return false
  }
}

function resumeClock(ctx: AudioContext | null | undefined): void {
  if (ctx && ctx.state !== 'running') {
    void ctx.resume().catch(() => {
      /* not in a gesture yet — a later gesture will retry */
    })
  }
}

/** Play the silent clip (promoting the audio session) and resume the
 *  context. Must be called from inside a user gesture to have effect;
 *  calling it anywhere else is harmless. */
export function unlockAudio(ctx?: AudioContext | null): void {
  if (standingAside || quietForAirPlay || !mayPlayBeside('tap')) {
    // Another element holds the session (see standUnlockClipAside), or the
    // sound is on AirPlay, where nothing plays beside Web Audio
    // (keepUnlockClipQuiet), or the app's check before this tap says so, or
    // cannot tell (checkBeforeEachStart).
    sessionPrimed = true
  } else {
    void playClip()
  }
  resumeClock(ctx)
}

/**
 * For a press of play: the playback session first, then the clock, both
 * inside the gesture and before anything is awaited. `ensure` makes the
 * clock, or hands back the one there is, and may resume it itself.
 *
 * The order is WebKit's. It activates its audio session explicitly only for
 * sound that is already playing. A clock resumed first starts its output
 * under a session nothing activated: after another app had the sound, WebKit
 * still counts the session interrupted, misses that app's next take-over, and
 * the clock reports 'running' with no output behind it. The carrier or the
 * clip playing first makes the clock's resume the activation that clears it
 * (docs/plans/mobile-native/ios-audio-handoff.md).
 */
export function unlockForPlayback(
  ensure: () => AudioContext | null,
): AudioContext | null {
  // The lock screen's and a headset's reach the page as no touch does.
  pressedPlay()
  if (!mayPlayBeside('play')) {
    // The app's check says AirPlay, or could not tell: the clock alone,
    // neither the clip nor the carrier beside it (checkBeforeEachStart).
    sessionPrimed = true
  } else if (standingAside) {
    sessionPrimed = true
    sessionTaker?.()
  } else if (quietForAirPlay) {
    // The clock alone: on AirPlay a clip beside it keeps it off the TV.
    sessionPrimed = true
  } else {
    void playClip()
  }
  const ctx = ensure()
  resumeClock(ctx)
  return ctx
}

/**
 * Stand the clip aside while another element holds the playback session, and
 * bring it back after.
 *
 * In the iOS app a Karaoke song puts a carrier of its own on the lock screen
 * (mobile-runtime's webkit-now-playing): looping silence that keeps the
 * session promoted, as this clip does. Beside it the clip is a rival. WebKit
 * shows on the lock screen whichever element a tap played last, sends a
 * headset's press to whichever started last, and, once the app is on the
 * lock screen, offers even a 0.1 s clip, which would keep it there after the
 * song has gone. Aside, the clip is muted, which WebKit never offers, and an
 * unlock does not play it. Brought back, it stays muted until the next
 * unlock: unmuted at once, it would qualify again before WebKit has taken
 * the app off the lock screen.
 *
 * `take` is what a press of play does instead while the clip stands aside
 * (`unlockForPlayback`): the carrier playing at once, ahead of the clock.
 * A tap anywhere else never calls it. `sounds` says whether the carrier is
 * heard, once it is (`soundAnElement`).
 */
export function standUnlockClipAside(
  aside: boolean,
  take?: () => void,
  sounds?: () => Promise<boolean>,
): void {
  standingAside = aside
  sessionTaker = aside ? (take ?? null) : null
  takerSounds = aside ? (sounds ?? null) : null
  if (aside) {
    if (silentEl !== null) silentEl.muted = true
    return
  }
  // Nothing holds the session now: the next tap plays the clip again.
  sessionPrimed = false
}

/**
 * Keep the clip quiet while the page's sound goes to AirPlay alone (true),
 * and let it play again after (false). The app says which, from where it
 * takes the sound to go.
 *
 * Over AirPlay to an LG C2, Web Audio alone reached the TV, and Web Audio
 * beside a silent element kept local did not (the Developer screen's AirPlay
 * sound check, 6 Nov 2026). The clip is such an element, so while quiet an
 * unlock does not play it, and it is muted: WebKit keeps its session in
 * playback for an element that played audibly, even one that has stopped
 * (the lock screen's carrier stands aside the same way, in mobile-runtime's
 * webkit-now-playing). Back, it stays muted until the next unlock plays it,
 * as after standing aside. Each change is one line.
 *
 * The cost: the clip is what lifts Web Audio past the ring switch. Whether
 * the switch on silent mutes Web Audio on AirPlay is not known yet; the
 * device test runs both ways (docs/plans/tv-device-tests.md, Test 11).
 */
export function keepUnlockClipQuiet(quiet: boolean): void {
  if (quiet === quietForAirPlay) return
  quietForAirPlay = quiet
  if (quiet) {
    if (silentEl !== null) silentEl.muted = true
    console.info(
      "[audio unlock] the sound is on AirPlay: the unlock clip stays quiet, so the room's sound plays alone",
    )
    return
  }
  // The next tap plays the clip again, unless the carrier holds the session.
  sessionPrimed = false
  console.info(
    '[audio unlock] the sound has left AirPlay: the next tap plays the unlock clip again',
  )
}

/**
 * Have the app check where the sound goes before each start, inside its
 * gesture and before the clip or the carrier plays: true lets them play,
 * false starts the clock alone. Null takes the check away (the web never
 * sets one). The iOS app's is output-check.ts's `checkForStart`.
 */
export function checkBeforeEachStart(
  check: ((start: UnlockStart) => boolean) | null,
): void {
  startCheck = check
}

/** Whether the lock screen's carrier holds the session, for a song that plays
 *  or rests. Then a press of play starts the sound, and no mere touch. */
export const unlockClipStandsAside = (): boolean => standingAside

/** How long a clip that may not play beside the clocks is heard. */
const HEARD_ALONE_MS = 150

/** Silences the clip again, unless a tap has it back meanwhile. */
function quietClip(): void {
  if (silentEl === null || !(standingAside || quietForAirPlay)) return
  silentEl.pause()
  silentEl.muted = true
}

const heardAlone = async (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, HEARD_ALONE_MS)
  })

/**
 * The element iOS has to hear before the output starts (output-keeper.ts),
 * and what came of it. The lock screen's carrier where the song has it
 * playing, or a press of play just did, and else the clip, which goes quiet
 * again a moment later while the carrier holds the session for a song at
 * rest.
 *
 * The answer takes as long as iOS does to turn the page's audio session on,
 * which was 0.87 s once (25 Dec 2026).
 *
 * On AirPlay alone nothing may play beside the clocks: they start alone, as
 * every start there does. `again`, after a start that left them standing,
 * has the clip heard first and silenced before they come in.
 */
export async function soundAnElement(again: boolean): Promise<ElementEnd> {
  if (quietForAirPlay || !mayPlayBeside('tap')) {
    if (!again) return 'alone'
    if (!(await playClip())) return 'refused'
    await heardAlone()
    silentEl?.pause()
    if (silentEl !== null) silentEl.muted = true
    return 'heard'
  }
  if (standingAside && (await takerSounds?.()) === true) return 'heard'
  const aside = standingAside
  if (!(await playClip())) return 'refused'
  if (aside) void heardAlone().then(quietClip)
  return 'heard'
}

/**
 * Initialize WebAudio and promote it to iOS's audible playback session while
 * the caller is still inside the user's Play/Resume gesture. AudioEngine.init
 * creates its context synchronously before its first await, so getAudioContext
 * can immediately hand that context to unlockAudio.
 */
export async function activateAudioPlayback(
  target: AudioActivationTarget,
): Promise<void> {
  const initialization = target.init()
  unlockAudio(target.getAudioContext())
  await initialization
  await target.resume()
}

async function recoverAfterBackground(ctx: AudioContext): Promise<void> {
  if (ctx.state === 'closed') return

  try {
    if (ctx.state === 'running') {
      // WebKit can keep reporting "running" after an interruption while its
      // output remains silent. Cycling the context rebinds the output session.
      await ctx.suspend()
      await ctx.resume()
      return
    }
    await ctx.resume()
  } catch {
    /* retried on the next user gesture */
  }
}

/**
 * Arm document-level unlock: every tap re-checks the context (cheap no-op
 * once running + primed), and visibility changes recover a context iOS
 * suspended in the background. Returns an uninstaller.
 *
 * Neither touches a context iOS interrupted: a call, Siri or another app has
 * the sound then, and a tap on the page, or the page coming back, is not a
 * press of play. Taking the sound back is play's to do (`unlockForPlayback`);
 * from anywhere else it stops the other app, and leaves this one's clock
 * reporting 'running' with no output (docs/plans/mobile-native/
 * ios-audio-handoff.md).
 *
 * In the iOS app the way back starts no context at all, which with nothing
 * heard left the output dead under a clock that said 'running'. The first tap
 * after it does, and everything that ran before comes back with it
 * (output-keeper.ts). While the lock screen's carrier holds the session, only
 * a press of play does.
 */
export function installAudioUnlock(
  getCtx: () => AudioContext | null,
  options: AudioUnlockInstallOptions = {},
): () => void {
  let wasBackgrounded = document.visibilityState !== 'visible'

  const onGesture = (): void => {
    const ctx = getCtx()
    if (ctx !== null && isInterrupted(ctx)) return
    if (outputKept() && standingAside) return
    if (sessionPrimed && (ctx === null || ctx.state === 'running')) return
    unlockAudio(ctx)
    void wakeOutput()
  }
  const onVisible = (): void => {
    if (document.visibilityState !== 'visible') {
      wasBackgrounded = true
      // iOS can discard the promoted playback audio session while keeping the
      // AudioContext state as "running". Require the next real gesture to
      // replay the silent media element and promote the session again.
      sessionPrimed = false
      return
    }

    const returnedFromBackground = wasBackgrounded
    if (returnedFromBackground) {
      wasBackgrounded = false
      if (options.onBackgroundReturn !== undefined) {
        options.onBackgroundReturn()
        return
      }
    }

    if (outputKept()) return
    const ctx = getCtx()
    if (!ctx || isInterrupted(ctx)) return

    if (returnedFromBackground) {
      void recoverAfterBackground(ctx)
    } else if (ctx.state !== 'running' && ctx.state !== 'closed') {
      void ctx.resume().catch(() => {
        /* retried on the next gesture */
      })
    }
  }
  // Capture phase so stopPropagation-happy UI handlers can't starve it.
  document.addEventListener('touchend', onGesture, {
    capture: true,
    passive: true,
  })
  document.addEventListener('pointerup', onGesture, {
    capture: true,
    passive: true,
  })
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    document.removeEventListener('touchend', onGesture, { capture: true })
    document.removeEventListener('pointerup', onGesture, { capture: true })
    document.removeEventListener('visibilitychange', onVisible)
  }
}
