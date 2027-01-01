// ============================================================
// Party TV audio output — an AudioContext that outlives an app switch
// ============================================================
//
// A TV that opens Netflix takes its speakers from this page, and the page's
// context can come back suspended, interrupted or closed. Or it says that it
// runs and plays into nothing: Chromium 94 drops the error of its audio device,
// so only a clock that stands still gives that away. A context that doesn't get
// going again is replaced, which is what a reload used to do.

import { watchReturns } from './page-return'

type AudioCtor = new () => AudioContext

/** Time for the device to answer a sound, before the clock counts. */
const SETTLE_MS = 200
/** The same after a cue, where a wrong guess would cut that cue off. */
const CUE_SETTLE_MS = 700
/** The clock of a working output moves within this time. */
const LOOK_MS = 300
const MOVED_S = 0.01
/** A context says that it runs before its device is open. */
const START_MS = 1200
/** Between the tries that cues set off once nothing else helped. */
const RETRY_MS = 5000
/** 100 dB under full scale: too faint to hear, and still not silence. */
const FAINT = 0.00001

export interface AudioOutputOptions<Graph> {
  /** Builds what the cues play into, anew for every context. */
  build(audio: AudioContext): Graph
  /** needsPress() has changed. */
  onChange?(): void
}

export interface AudioOutput<Graph> {
  /** What a cue plays into, or null when nobody would hear it. */
  graph(): Graph | null
  /** For every press: a browser may let sound start only there. */
  unlock(): void
  setMuted(muted: boolean): void
  isMuted(): boolean
  /** The next press starts the sound. */
  isLocked(): boolean
  /** Sound was tried and won't come without a press. */
  needsPress(): boolean
  /** It had such a press since the page is in front, and still doesn't come. */
  hasPressFailed(): boolean
}

function audioContextCtor(): AudioCtor | null {
  const win = window as Window & {
    AudioContext?: AudioCtor
    webkitAudioContext?: AudioCtor
  }
  return win.AudioContext ?? win.webkitAudioContext ?? null
}

function isPageHidden(): boolean {
  return document.visibilityState === 'hidden'
}

/** Older browsers return no promise, and a refusal is no news here: the clock
 * tells. */
function quietly(ask: () => Promise<void> | undefined): void {
  try {
    const asked = ask()
    if (asked !== undefined && typeof asked.catch === 'function') {
      asked.catch(() => undefined)
    }
  } catch {
    // The system was faster and has closed the context.
  }
}

/**
 * Plays one sample that nobody hears. After 30 s of silence Chromium puts a
 * stand-in in the place of the audio device, and the stand-in's clock moves even
 * when the device is gone. Only a sound that isn't zero brings the device back.
 */
function nudge(audio: AudioContext): void {
  try {
    const blip = audio.createBuffer(1, 1, audio.sampleRate)
    blip.getChannelData(0)[0] = FAINT
    const source = audio.createBufferSource()
    source.buffer = blip
    source.connect(audio.destination)
    source.start(0)
  } catch {
    // The clock tells.
  }
}

export function createAudioOutput<Graph>(
  opts: AudioOutputOptions<Graph>,
): AudioOutput<Graph> {
  let audio: AudioContext | null = null
  let graph: Graph | null = null
  let isMuted = false
  let needsPress = false
  /** The page was away since the last press, or somebody turned the sound off
   * and on. A context can look well and still play into nothing, so the press
   * gets a new one. */
  let isDoubtful = false
  /** Somebody pressed because the sound asked for it, and it hasn't run since. */
  let wasPressed = false
  let hasRun = false
  let replacements = 0
  /** When the context was asked to start. 0 once it has. */
  let askedAt = 0
  let lastClock = 0
  let lookTimer = 0

  function setNeedsPress(next: boolean): void {
    if (needsPress === next) return
    needsPress = next
    opts.onChange?.()
  }

  function isMoving(ctx: AudioContext): boolean {
    return ctx.state === 'running' && ctx.currentTime > lastClock + MOVED_S
  }

  function stopWatching(): void {
    window.clearTimeout(lookTimer)
    lookTimer = 0
  }

  function watchClock(ctx: AudioContext): void {
    lastClock = ctx.currentTime
    lookTimer = window.setTimeout(look, LOOK_MS)
  }

  /** Makes a sound nobody hears, and looks whether the clock moves with it. */
  function check(ctx: AudioContext, settleMs = SETTLE_MS): void {
    stopWatching()
    nudge(ctx)
    lookTimer = window.setTimeout(() => watchClock(ctx), settleMs)
  }

  function start(ctx: AudioContext): void {
    askedAt = Date.now()
    quietly(() => ctx.resume() as Promise<void> | undefined)
    check(ctx)
  }

  function close(): void {
    const old = audio
    audio = null
    graph = null
    stopWatching()
    if (old === null) return
    old.onstatechange = null
    if (old.state !== 'closed')
      quietly(() => old.close() as Promise<void> | undefined)
  }

  function replace(): void {
    close()
    const Ctor = audioContextCtor()
    if (Ctor === null) return
    try {
      audio = new Ctor()
    } catch {
      // Old Chromium allows six, and counts a closed one for a moment longer.
      setNeedsPress(true)
      return
    }
    const ctx = audio
    // The system took the sound away, or gave it back.
    ctx.onstatechange = () => {
      if (lookTimer === 0) check(ctx)
    }
    start(ctx)
  }

  /** Whether a new context could do what this one can't. Where none has ever
   * run, the browser waits for a press. Where the last new one wasn't let to
   * start, it does so too. */
  function canReplace(ctx: AudioContext): boolean {
    return hasRun && replacements < (ctx.state === 'running' ? 2 : 1)
  }

  function look(): void {
    lookTimer = 0
    // Hidden, the speakers are somebody else's. The return looks again.
    if (audio === null || isMuted || isPageHidden()) return
    if (isMoving(audio)) {
      hasRun = true
      wasPressed = false
      askedAt = 0
      replacements = 0
      setNeedsPress(false)
      return
    }
    const isStopped = audio.state !== 'running' && audio.state !== 'closed'
    if (askedAt === 0 && isStopped) {
      start(audio)
    } else if (audio.state !== 'closed' && Date.now() - askedAt < START_MS) {
      watchClock(audio)
    } else if (canReplace(audio)) {
      replacements += 1
      replace()
    } else {
      setNeedsPress(true)
    }
  }

  watchReturns(() => {
    isDoubtful = true
    wasPressed = false
    replacements = 0
    if (audio === null || isMuted) return
    if (audio.state === 'closed') replace()
    else if (audio.state === 'running') check(audio)
    else start(audio)
  })

  function unlock(): void {
    if (isMuted) return
    if (
      audio === null ||
      audio.state === 'closed' ||
      isDoubtful ||
      needsPress
    ) {
      isDoubtful = false
      wasPressed = wasPressed || needsPress
      replacements = 0
      setNeedsPress(false)
      replace()
    } else if (audio.state !== 'running') {
      start(audio)
    } else if (lookTimer === 0) {
      check(audio)
    }
  }

  /** A context for a cue, or null when it would play to nobody. */
  function contextForCue(): AudioContext | null {
    if (isMuted) return null
    if (audio === null || audio.state !== 'running') {
      if (isPageHidden()) return null
      if (audio === null || audio.state === 'closed') replace()
    }
    if (audio !== null && needsPress) {
      const isRetryDue = hasRun && Date.now() - askedAt >= RETRY_MS
      if (isMoving(audio)) setNeedsPress(false)
      else if (isRetryDue) replace()
      else return null
    }
    return audio
  }

  return {
    graph(): Graph | null {
      const ctx = contextForCue()
      if (ctx === null) return null
      if (ctx.state !== 'running') {
        quietly(() => ctx.resume() as Promise<void> | undefined)
      }
      if (lookTimer === 0) check(ctx, CUE_SETTLE_MS)
      if (graph === null) graph = opts.build(ctx)
      return graph
    },
    unlock,
    setMuted(next: boolean): void {
      if (next === isMuted) return
      isMuted = next
      if (next) {
        stopWatching()
        setNeedsPress(false)
      } else {
        // Off and on again is how people look for sound that has gone.
        isDoubtful = true
        unlock()
      }
    },
    isMuted: () => isMuted,
    isLocked: () => needsPress || (audio !== null && audio.state !== 'running'),
    needsPress: () => needsPress,
    hasPressFailed: () => needsPress && wasPressed,
  }
}
