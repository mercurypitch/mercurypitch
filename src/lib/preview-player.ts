// ============================================================
// Preview player — pop-free HTMLAudioElement playback
// ============================================================
// HOW TO NOT POP, the house rules (see .claude/memory/
// audio-pop-free-playback.md):
//
// A bare HTMLAudioElement slams from silence to full scale in a single
// sample on play(), truncates mid-waveform on pause(), and jumps across
// a discontinuity on seek. On a PA that's a very loud pop. Every audible
// start/stop/seek in this app therefore runs through a Web Audio
// GainNode envelope. Never use HTMLMediaElement.volume for this — it is
// not sample-accurate.
//
// SHAPE MATTERS as much as length. Loudness is logarithmic, so a linear
// ramp packs most of its perceived change into its last milliseconds —
// at a silence↔music boundary it reads as a "squeezed" pop even at
// 50 ms. Hence:
//
//   start:  exponential rise from the silence floor   (~90 ms default)
//   stop:   setTargetAtTime exponential decay, then pause the transport
//           only after the tail is below audibility    (~180 ms default)
//   seek:   short LINEAR dip before the jump           (~15 ms default)
//           — linear is fine here: the material before it masks the ramp.
//           The new place swells in as a start does.
//   other source: the same dip, then the swap, then a start.
//
// The jump waits for the AUDIO clock to pass the dip, not for a timer: that
// clock moves a hardware buffer at a time, and a jump made 20 ms after the dip
// was asked for could still land in the middle of it (25 Dec 2026).
//
// Same family as the synth envelopes in audio-engine.ts
// (setTargetAtTime release) and tone-player.ts (exponential ramps). The stem
// mixer has shorter fades of its own (stem-gain.ts): 30 ms in, 50 ms out.
//
// This module wraps one media element + gain graph behind an imperative
// API so one-shot players (stem previews, sample auditioning) get the
// envelope for free — timings are per-instance configurable. The
// openEnvelope/closeEnvelope primitives are exported for surfaces that
// own their audio graph (e.g. OfflinePitchCanvas). Environments without
// a usable AudioContext (jsdom) degrade to direct element control.

import { showNotification } from '@/stores/notifications-store'
import { PRESS_LEAD_SECS } from './audio-press-lead'
import { keepMediaLocal } from './local-media'

export const ENVELOPE_DEFAULTS = {
  /** Exponential fade-in on play/resume. */
  attackMs: 90,
  /** Exponential decay before the transport pauses. */
  releaseMs: 180,
  /** Linear dip before a seek while playing. */
  seekFadeMs: 15,
} as const

/** −80 dB — where "silence" starts for exponential ramps (they cannot
 *  start from a true 0). */
const SILENCE_FLOOR = 0.0001
/** Wall-clock headroom after a release before the transport stops. */
const RAMP_SLACK_MS = 60
/** How often a clock is looked at while something is waited for. */
const LOOK_MS = 5
/** An audio clock that stands still plays nothing: it gets this much longer. */
const CLOCK_PATIENCE_MS = 100
/** Firefox's sound came within 96 ms of `seeked`; past this it is not waited for. */
const SOUND_PATIENCE_MS = 250

/** Its `seeked` fires, and play() resolves, 21 to 96 ms before the new sound
 *  comes (Firefox 150). In Chromium and WebKitGTK the sound is there by then. */
const isFirefox = (): boolean => /Firefox\//.test(navigator.userAgent)

/** Open a gain envelope: exponential rise from the silence floor to 1.
 *  Perceptually even (constant dB/s), so starts swell instead of snap.
 *  `at` is the clock time it rises from: now, or later for a sound
 *  scheduled ahead (First note's Web Audio player). */
export function openEnvelope(
  gain: GainNode,
  ctx: BaseAudioContext,
  seconds: number,
  at: number = ctx.currentTime,
): void {
  const from = Math.max(at, ctx.currentTime)
  // Read before the cancel. In Firefox a cancel takes a level written in the
  // same block away with it, and a first play then opened at full level.
  const level = gain.gain.value
  gain.gain.cancelScheduledValues(from)
  gain.gain.setValueAtTime(Math.max(level, SILENCE_FLOOR), from)
  gain.gain.exponentialRampToValueAtTime(1, from + seconds)
}

/** Holds a gain at its level, read before the cancel (see openEnvelope). */
function holdLevel(gain: AudioParam, now: number): void {
  const level = gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(level, now)
}

/** Close a gain envelope: exponential decay toward 0. After `seconds`
 *  the residual is e^-5 ≈ −43 dB — only then may the transport stop.
 *  Callers wait `seconds` + RAMP_SLACK_MS before pausing. */
export function closeEnvelope(
  gain: GainNode,
  ctx: BaseAudioContext,
  seconds: number,
): void {
  const now = ctx.currentTime
  holdLevel(gain.gain, now)
  // Time-constant τ = seconds/5: five time-constants ≈ fully settled.
  gain.gain.setTargetAtTime(0, now, seconds / 5)
}

/** Short linear dip for seeks — see the shape note in the header. */
export function dipEnvelope(
  gain: GainNode,
  ctx: BaseAudioContext,
  seconds: number,
  target: number,
): void {
  const now = ctx.currentTime
  holdLevel(gain.gain, now)
  gain.gain.linearRampToValueAtTime(target, now + seconds)
}

export interface PreviewPlayerProcessing {
  input: AudioNode
  output: AudioNode
  dispose(): void
}

export interface PreviewPlayerOptions {
  onEnded?: () => void
  /** Borrow a route-owned context/output; the player never closes this context. */
  audioGraph?: { context: AudioContext; destination: AudioNode }
  /**
   * Created lazily on Play, before the final pop-free envelope. Explicit
   * processing is required: setup failure must not silently play dry audio.
   */
  createProcessing?: (context: AudioContext) => PreviewPlayerProcessing
  /** Product-specific recovery copy for failed media. */
  errorMessage?: string
  /** Envelope timings (ms); see ENVELOPE_DEFAULTS. Longer = softer
   *  transitions at the cost of start/stop latency. */
  attackMs?: number
  releaseMs?: number
  seekFadeMs?: number
}

export interface PreviewPlayer {
  /** Load `url` (if it changed) and fade playback in. Safe to call while
   *  a fade-out is in flight — the pending pause is cancelled. Resolves
   *  false (never rejects) when the source could not be played. */
  play(url: string, options?: { startSeconds?: number }): Promise<boolean>
  /** Fade out, then pause. Keeps the position. */
  pause(): void
  /** Fade out, pause and rewind to zero. */
  stop(): void
  /** Scrub to `fraction` (0..1) of the duration. While playing this dips
   *  the gain around the jump so the discontinuity is inaudible. */
  seekToFraction(fraction: number): void
  readonly currentTime: number
  readonly duration: number
  /** Logical state: true from play() until pause()/stop()/ended — the
   *  element itself keeps running slightly longer to finish the fade. */
  readonly playing: boolean
  /** It plays, but its sound is still on the way to the place asked for:
   *  what follows it waits. */
  readonly moving: boolean
  dispose(): void
}

// Every live player registers here so a vite hot-swap can never orphan a
// playing <audio> element — the swapped-in UI reads "stopped" while the
// old element plays on with no reachable handle, unstoppable short of a
// tab kill (2026-07-31: a leaked preview looped through an HMR-heavy
// session). When this module is hot-replaced, every surviving player is
// hard-stopped before the new module takes over.
/**
 * Ask for a cross-origin source with CORS, so the Web Audio graph can
 * actually hear it.
 *
 * A media element loaded from another origin without `crossOrigin` is
 * *tainted*, and a tainted element feeds a MediaElementAudioSourceNode
 * nothing but silence — every stem preview on this player is routed
 * through one. Same-origin sources and `blob:` object URLs (which is what
 * a visitor's own separation produces) are untouched: setting the
 * attribute on them changes nothing, and leaving it off keeps a host that
 * sends no `Access-Control-Allow-Origin` failing loudly rather than
 * silently.
 *
 * The remote case is the seeded example songs, whose stems are the R2
 * URLs themselves.
 */
function applyCrossOrigin(element: HTMLAudioElement, url: string): void {
  if (!/^https?:/i.test(url)) {
    element.removeAttribute('crossorigin')
    return
  }
  try {
    if (new URL(url, window.location.href).origin === window.location.origin) {
      element.removeAttribute('crossorigin')
      return
    }
  } catch {
    // An unparseable URL is not one we can reason about; leave it alone.
    return
  }
  element.crossOrigin = 'anonymous'
}

const livePlayers = new Set<() => void>()
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    for (const hardStop of livePlayers) hardStop()
    livePlayers.clear()
  })
}

export function createPreviewPlayer(
  options: PreviewPlayerOptions = {},
): PreviewPlayer {
  const attackS = (options.attackMs ?? ENVELOPE_DEFAULTS.attackMs) / 1000
  const releaseS = (options.releaseMs ?? ENVELOPE_DEFAULTS.releaseMs) / 1000
  const seekFadeS = (options.seekFadeMs ?? ENVELOPE_DEFAULTS.seekFadeMs) / 1000

  let el: HTMLAudioElement | null = null
  let ctx: AudioContext | null = null
  let source: MediaElementAudioSourceNode | null = null
  let processing: PreviewPlayerProcessing | null = null
  let gain: GainNode | null = null
  let ownsContext = false
  let enveloped = false
  let wantPlaying = false
  let playIntent = 0
  let disposed = false
  let currentUrl: string | null = null
  /** The source last asked for: not loaded yet while the old one goes quiet. */
  let askedUrl: string | null = null
  let pauseTimer: ReturnType<typeof setTimeout> | undefined
  // A queued position is logical immediately, but is only applied after the
  // output is silent. In particular, Pause still has an audible release tail.
  let queuedPosition: number | null = null
  let starting = false
  let seekRevision = 0
  let cancelTransition: (() => void) | null = null
  // What the envelope was last told: open, and all the way from `openedAt` on,
  // or closed, and silent from `quietAt` on. The gain itself is never asked: a
  // change is heard a little after it is made (audio-press-lead.ts), and a
  // level that moves is another one by then.
  let open = false
  let openedAt = 0
  let quietAt = 0
  // What a close still has to play. Opened before that, it would close last.
  let reopensFrom = 0

  const cancelSeek = () => {
    seekRevision++
    cancelTransition?.()
  }

  /** Both startup and scrubbing must leave the envelope closed until the
   * decoder has actually reached the requested position. Cancellation resolves
   * the wait too, so repeated scrubs cannot leave orphaned promises/listeners. */
  const waitForSeek = (element: HTMLAudioElement): Promise<boolean> => {
    if (!element.seeking) return Promise.resolve(true)
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer)
        element.removeEventListener('seeked', ready)
        element.removeEventListener('error', failed)
        if (cancelTransition === cancel) cancelTransition = null
      }
      const ready = () => {
        cleanup()
        resolve(true)
      }
      const failed = () => {
        cleanup()
        reject(new Error('Audio seeking failed.'))
      }
      const cancel = () => {
        cleanup()
        resolve(false)
      }
      const timer = setTimeout(failed, 5_000)
      element.addEventListener('seeked', ready)
      element.addEventListener('error', failed)
      cancelTransition = cancel
    })
  }

  /** Resolves once `there()`, or after `patienceMs` without it. False when a
   *  newer press cancels the wait. */
  const waitUntil = (
    there: () => boolean,
    patienceMs: number,
  ): Promise<boolean> =>
    new Promise((resolve) => {
      const giveUpAt = performance.now() + patienceMs
      const finish = (completed: boolean) => {
        clearTimeout(timer)
        if (cancelTransition === cancel) cancelTransition = null
        resolve(completed)
      }
      const cancel = () => finish(false)
      const look = () => {
        if (there() || performance.now() >= giveUpAt) finish(true)
        else timer = setTimeout(look, LOOK_MS)
      }
      let timer = setTimeout(look, LOOK_MS)
      cancelTransition = cancel
    })

  /** Nothing is heard: a hard zero, for the next start to rise from. */
  const silence = (): void => {
    if (ctx === null || gain === null) return
    gain.gain.cancelScheduledValues(ctx.currentTime)
    gain.gain.value = 0
    open = false
    quietAt = ctx.currentTime
  }

  /** Swells in from silence, or comes back up from wherever a release is. */
  const openUp = (): void => {
    if (!enveloped || ctx === null || gain === null || open) return
    if (ctx.currentTime >= quietAt) {
      // What is left of a release would rise faster than it may be heard late.
      silence()
      openedAt = ctx.currentTime + attackS
      openEnvelope(gain, ctx, attackS)
    } else {
      const from = Math.max(ctx.currentTime + PRESS_LEAD_SECS, reopensFrom)
      // A release taken back before it has begun leaves the gain all the way
      // open. Counted as a swell, a held key would push each press further on.
      const neverClosed = from === reopensFrom && from < quietAt
      openedAt = neverClosed ? from : from + attackS
      gain.gain.setTargetAtTime(1, from, attackS / 7)
    }
    open = true
  }

  /** When an open envelope may start to close: once it is all the way open. */
  const closesFrom = (context: BaseAudioContext): number =>
    Math.max(context.currentTime + PRESS_LEAD_SECS, openedAt)

  /** Dips to silence, or lets a release run out. Resolves once that has been
   *  played, false when a newer press took over. */
  const goQuiet = (): Promise<boolean> => {
    const context = ctx
    if (!enveloped || context === null || gain === null)
      return Promise.resolve(true)
    if (open) {
      const from = closesFrom(context)
      open = false
      quietAt = from + seekFadeS
      reopensFrom = quietAt
      gain.gain.setValueAtTime(1, from)
      gain.gain.linearRampToValueAtTime(0, quietAt)
    }
    return waitUntil(
      () => context.currentTime >= quietAt,
      (quietAt - context.currentTime) * 1000 + CLOCK_PATIENCE_MS,
    )
  }

  /** For Firefox, which says an element plays before it is heard: resolves
   *  once the element's own clock moves. */
  const waitForSound = (element: HTMLAudioElement): Promise<boolean> => {
    const place = element.currentTime
    return waitUntil(() => element.currentTime !== place, SOUND_PATIENCE_MS)
  }

  const applyPosition = (element: HTMLAudioElement, seconds: number) => {
    element.currentTime = Number.isFinite(element.duration)
      ? Math.min(Math.max(0, element.duration), Math.max(0, seconds))
      : Math.max(0, seconds)
  }

  const releaseGraph = (): void => {
    source?.disconnect()
    processing?.dispose()
    gain?.disconnect()
    if (ownsContext) void ctx?.close().catch(() => {})
    source = null
    processing = null
    gain = null
    ctx = null
    ownsContext = false
    enveloped = false
    open = false
    quietAt = 0
    reopensFrom = 0
  }

  const ensureGraph = (): HTMLAudioElement => {
    // Closed under the player: the iOS app builds a new output that way
    // (output-keeper.ts). The element belongs to the graph that went.
    if (el && ownsContext && ctx?.state === 'closed') {
      releaseGraph()
      el.onended = null
      el = null
      currentUrl = null
      askedUrl = null
    }
    if (el) return el
    // Local: its sound is the envelope's, and an element AirPlay took would
    // leave the envelope silent (local-media.ts).
    el = keepMediaLocal(new Audio())
    el.preload = 'auto'
    el.onended = () => {
      // The end of a source that is making way for the next ends nothing.
      if (askedUrl !== currentUrl) return
      playIntent++
      cancelSeek()
      starting = false
      // A place asked for after a pause or a stop outlives the end.
      if (wantPlaying) queuedPosition = null
      wantPlaying = false
      // The envelope stays open, so the processing (an amp) can ring out. The
      // next play closes it first.
      options.onEnded?.()
    }
    try {
      ownsContext = options.audioGraph === undefined
      ctx = options.audioGraph?.context ?? new AudioContext()
      source = ctx.createMediaElementSource(el)
      gain = ctx.createGain()
      gain.gain.value = 0
      processing = options.createProcessing?.(ctx) ?? null
      source.connect(processing?.input ?? gain)
      processing?.output.connect(gain)
      gain.connect(options.audioGraph?.destination ?? ctx.destination)
      enveloped = true
    } catch (error) {
      releaseGraph()
      if (
        options.audioGraph !== undefined ||
        options.createProcessing !== undefined
      ) {
        // The element may already be bound to a failed MediaElementSource.
        // Retire it so retry can construct a fresh graph, never a dry fallback.
        el.onended = null
        el = null
        throw error
      }
      // No Web Audio (tests, exotic embeds): direct element control. The
      // envelope is lost but playback still works.
    }
    return el
  }

  /** Takes the place of the source before it, which must not bleed one full-
   *  scale frame meanwhile. */
  const load = (element: HTMLAudioElement, url: string): void => {
    silence()
    applyCrossOrigin(element, url)
    element.src = url
    currentUrl = url
  }

  /** What a pause or a stop leaves behind: the source last asked for, which can
   *  still have been on its way, at its place. */
  const park = (element: HTMLAudioElement): void => {
    element.pause()
    if (askedUrl !== null && askedUrl !== currentUrl) load(element, askedUrl)
    if (queuedPosition !== null) applyPosition(element, queuedPosition)
    queuedPosition = null
  }

  /** Goes quiet before a start, also when a scrub ends the wait meanwhile.
   *  False when a newer press took over. */
  const quietFirst = async (current: () => boolean): Promise<boolean> => {
    while (!(await goQuiet())) if (!current()) return false
    return current()
  }

  /** The source that is heard goes quiet, for the next one to be loaded. False
   *  when a newer press took over. */
  const makeWay = async (
    fromTheTop: boolean,
    current: () => boolean,
  ): Promise<boolean> => {
    // The place shown is the next source's from here on.
    if (fromTheTop) queuedPosition = 0
    if (!(await quietFirst(current))) return false
    // Still 0: nobody scrubbed the next one in the meantime.
    if (fromTheTop && queuedPosition === 0) queuedPosition = null
    return true
  }

  /** Takes a started element to the place asked for, which can change while it
   *  moves, and waits until it is heard. */
  const reachPlace = async (
    element: HTMLAudioElement,
    freshSource: boolean,
    current: () => boolean,
  ): Promise<void> => {
    while (current()) {
      const target = queuedPosition
      if (target === null) {
        if (!isFirefox() || (await waitForSound(element))) return
        continue
      }
      // A resumed element can still be in its old release. Do not jump
      // across that audible tail, even when Play follows Stop immediately.
      if (!freshSource && !(await goQuiet())) continue
      if (!current() || queuedPosition !== target) continue
      applyPosition(element, target)
      if (!(await waitForSeek(element)) || !current()) continue
      if (queuedPosition === target) queuedPosition = null
    }
  }

  /** The envelope lets a source through, or what still echoes of it. */
  const isHeard = (): boolean =>
    enveloped && (open || (ctx?.currentTime ?? 0) < quietAt)

  const clearTimers = () => {
    clearTimeout(pauseTimer)
    cancelSeek()
    pauseTimer = undefined
  }

  /** Fade out and run `after` once the tail is inaudible. */
  const fadeOutThen = (after: () => void) => {
    if (!enveloped || !ctx || !gain) {
      after()
      return
    }
    if (open) {
      const from = closesFrom(ctx)
      open = false
      quietAt = from + releaseS
      reopensFrom = from
      gain.gain.setTargetAtTime(0, from, releaseS / 5)
    }
    const context = ctx
    // The slack covers the lead as well.
    const leftS = Math.max(0, quietAt - ctx.currentTime - PRESS_LEAD_SECS)
    const waitMs = leftS * 1000 + RAMP_SLACK_MS
    const giveUpAt = performance.now() + waitMs + CLOCK_PATIENCE_MS
    const look = () => {
      // Some outputs move their clock in steps longer than that slack.
      if (context.currentTime < quietAt && performance.now() < giveUpAt) {
        pauseTimer = setTimeout(look, LOOK_MS)
        return
      }
      pauseTimer = undefined
      silence()
      after()
    }
    clearTimeout(pauseTimer)
    pauseTimer = setTimeout(look, waitMs)
  }

  /**
   * Start (or resume) playback of `url`. Returns false when the source
   * could not be played — a failed play must never escape as an
   * unhandled rejection: most callers fire-and-forget, and the global
   * error handler treats unhandled rejections as an app crash. An
   * expired presigned URL or a CSP-blocked host is a playback problem,
   * not an application error (owner hit exactly this: a blocked R2
   * stem source took the whole app down with the crash overlay).
   */
  const play = async (
    url: string,
    startOptions?: { startSeconds?: number },
  ): Promise<boolean> => {
    if (disposed) return false
    const intent = ++playIntent
    cancelSeek()
    starting = true
    const startSeconds = startOptions?.startSeconds
    if (startSeconds !== undefined && Number.isFinite(startSeconds))
      queuedPosition = Math.max(0, startSeconds)
    let element: HTMLAudioElement
    try {
      element = ensureGraph()
    } catch {
      starting = false
      wantPlaying = false
      showNotification(
        options.errorMessage ?? "Couldn't prepare audio playback. Try again.",
        'error',
      )
      return false
    }
    // A play during a fade-out must win over the queued pause.
    clearTimeout(pauseTimer)
    pauseTimer = undefined
    wantPlaying = true
    // A place asked for belongs to its source: of two, only an explicit
    // startup offset goes with the next one.
    const changedSource = url !== currentUrl
    const fromTheTop = url !== askedUrl && !Number.isFinite(startSeconds)
    if (fromTheTop) queuedPosition = changedSource ? null : 0
    askedUrl = url
    if (ctx && ctx.state === 'suspended') void ctx.resume()
    const current = () =>
      !disposed && intent === playIntent && wantPlaying && element === el
    if (changedSource) {
      // Only a source that is heard waits here: a first play has to stay
      // inside its press.
      if (isHeard() && !(await makeWay(fromTheTop, current))) return false
      load(element, url)
    } else if (element.paused && isHeard() && !(await quietFirst(current))) {
      // It ran out, or the system paused it, and its envelope is not shut yet.
      return false
    }
    // Gain sits at (or is ramping toward) 0 here; start the transport
    // first, then open the envelope — the swell begins from real silence.
    try {
      await element.play()
      await reachPlace(element, changedSource, current)
    } catch (err) {
      if (disposed || intent !== playIntent || element !== el) return false
      wantPlaying = false
      starting = false
      fadeOutThen(() => element.pause())
      // Forget the failed source so a retry re-assigns src cleanly.
      currentUrl = null
      askedUrl = null
      const aborted = err instanceof DOMException && err.name === 'AbortError'
      // AbortError is a play() interrupted by our own pause/new-load —
      // routine, not worth a toast.
      if (!aborted) {
        showNotification(
          options.errorMessage ??
            "Couldn't play this audio: the source may have expired or isn't supported here. Re-open the song to refresh it.",
          'error',
        )
      }
      return false
    }
    // A permission/load promise may settle after Pause, disposal, or another
    // Play. Only its own still-current intent may open this graph's envelope.
    if (!current()) return false
    starting = false
    openUp()
    return true
  }

  const pause = () => {
    if (disposed) return
    playIntent++
    cancelSeek()
    starting = false
    if (!el) return
    wantPlaying = false
    fadeOutThen(() => el && park(el))
  }

  const stop = () => {
    if (disposed) return
    playIntent++
    cancelSeek()
    starting = false
    queuedPosition = 0
    if (!el) return
    wantPlaying = false
    fadeOutThen(() => el && park(el))
  }

  /** Moves a playing element: quiet first, then the new place in as a start. */
  const moveQuietly = async (
    element: HTMLAudioElement,
    target: number,
  ): Promise<void> => {
    const intent = playIntent
    const revision = seekRevision
    const current = () =>
      !disposed &&
      intent === playIntent &&
      revision === seekRevision &&
      wantPlaying &&
      queuedPosition === target
    try {
      if (!(await goQuiet()) || !current()) return
      applyPosition(element, target)
      if (!(await waitForSeek(element)) || !current()) return
      if (isFirefox() && !(await waitForSound(element))) return
      if (!current()) return
      queuedPosition = null
      openUp()
    } catch {
      if (disposed || intent !== playIntent || revision !== seekRevision) return
      pause()
      showNotification(
        options.errorMessage ?? "Couldn't seek this audio. Try Play again.",
        'error',
      )
    }
  }

  const seekToFraction = (fraction: number) => {
    if (disposed || !el || !Number.isFinite(fraction)) return
    const d = el.duration
    if (!Number.isFinite(d) || d <= 0) return
    const target = Math.min(d, Math.max(0, fraction * d))
    queuedPosition = target
    cancelSeek()
    if (starting) return
    // Pause is logical immediately, but the media continues during its fade.
    // The pending pause applies this target once the tail has retired.
    if (!wantPlaying && pauseTimer !== undefined) return
    // Paused (or un-enveloped): no signal is flowing, move directly.
    if (!enveloped || !wantPlaying || !ctx || !gain) {
      el.currentTime = target
      queuedPosition = null
      return
    }
    // Down, move, and swell back in. Re-scrubbing mid-dip just restarts the
    // sequence.
    void moveQuietly(el, target)
  }

  // Immediate, envelope-free teardown: the module's HMR guard lands here, and
  // dispose() once nothing is heard any more. Detaching src tears down the
  // element's fetch/decode pipeline so nothing can keep producing audio.
  const hardStop = () => {
    disposed = true
    playIntent++
    clearTimers()
    wantPlaying = false
    starting = false
    queuedPosition = null
    if (el) {
      el.onended = null
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
    releaseGraph()
    el = null
    currentUrl = null
  }
  livePlayers.add(hardStop)

  return {
    play,
    pause,
    stop,
    seekToFraction,
    get currentTime() {
      return queuedPosition ?? el?.currentTime ?? 0
    },
    get duration() {
      const d = el?.duration
      return d !== undefined && Number.isFinite(d) ? d : 0
    },
    get playing() {
      return wantPlaying
    },
    get moving() {
      return wantPlaying && (starting || queuedPosition !== null)
    },
    dispose() {
      const letGo = () => {
        livePlayers.delete(hardStop)
        hardStop()
      }
      if (disposed) return
      if (!isHeard()) {
        letGo()
        return
      }
      // The page goes while a preview plays: it fades as at a pause.
      disposed = true
      playIntent++
      cancelSeek()
      wantPlaying = false
      starting = false
      if (el) el.onended = null
      fadeOutThen(letGo)
    },
  }
}
