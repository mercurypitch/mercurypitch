// ============================================================
// Shared audio context — one clock for every lane in an app
// ============================================================
//
// An AudioContext is an app's scarcest audio resource: older Chrome capped
// a tab at six, each one costs its own output stream, and — the reason that
// actually bites — each one runs its own clock. A tap stamped by the tap
// driver's context cannot be judged against a note scheduled on the asset
// output's context, because `currentTime` means a different instant in each.
//
// Beside Cue used to construct five (asset output, the onboarding cinematic,
// the tap tuner, and both glass drivers) and the 3D glass world would have
// made six. This module is the one owner; everything else takes a named
// lease. See `apps/beside-cue/docs/games/glass-3d.md` §7.
//
// It lives here, in `packages/audio-io`, because Beside Cue is no longer the
// only app with the problem: the root MercuryPitch tree constructs around
// thirty-five unmanaged contexts, none of which handle the iOS
// `'interrupted'` state below (hazard 2 in the native plan). Those rooms
// adopt this module one at a time rather than in a sweep, so the state below
// is module-global per BUNDLE — each app gets its own clock, which is what
// "one per app" has always meant.
//
// Lifetime rules, all of them platform-forced:
//   - CREATE AND RESUME INSIDE THE USER GESTURE. iOS WKWebView hands back a
//     suspended context and only a gesture-scoped resume() lifts it, so
//     `ensure()` and `unlock()` must be reached before the first `await` of
//     whatever the tap started (the pattern in the glass handoff doc: context
//     and mic stream both acquired inside the tap).
//   - Never close it in the app. close() is one-way, and a replacement would
//     need a fresh gesture the player has no reason to give. Leases suspend
//     the context; only tests dispose it. The one that does is Mercury
//     Pitch's iOS app, for an output that no restart brings back to life
//     (its src/lib/output-keeper.ts): the next ensure() builds another.
//   - Leave an interruption to the system and to the player. iOS parks a
//     context at 'interrupted' (not in the DOM's AudioContextState) for a
//     phone call, Siri, or another app taking the sound. WebKit resumes it
//     by itself when a call ends with the system's word to resume. Anything
//     else waits for the player's next press of play. A resume() from here
//     would end WebKit's interruption for every sound in the page and take
//     the sound back from the other app (YouTube stopped half a second after
//     it started). It would also leave WebKit's audio session marked
//     interrupted, so the other app's next take-over goes unnoticed and the
//     clock reports 'running' with no output behind it
//     (docs/plans/mobile-native/ios-audio-handoff.md).
//   - Follow the page. Beside Cue's frame loop stops when the tab hides; the
//     sound stops with it and comes back on the way in. The one exception is
//     a background hold: a song the player asked to keep hearing behind
//     another app (Mercury Pitch's Karaoke) keeps the clock running through
//     both the page hiding and the app leaving the foreground, until the
//     hold is let go.
//
// What this module deliberately does NOT touch: the microphone constraints.
// echoCancellation, noiseSuppression and autoGainControl stay off (they live
// in pitch-engine's mic-manager) because honest pitch depends on it. A
// feedback loop between the glass tone and the mic is answered by moving the
// tone out of the register being measured, never by switching those on.

/** A named claim on the shared context. Every audio owner takes one. */
export interface SharedAudioLease {
  readonly owner: string
  /** The context if one exists yet — null before anybody has called ensure(). */
  peek(): AudioContext | null
  /**
   * Create the context if it does not exist yet, and return it. Call this
   * synchronously inside the user gesture that permits sound; null means the
   * platform has no Web Audio at all.
   */
  ensure(): AudioContext | null
  /** ensure() and resume(), from inside the gesture. False when unavailable. */
  unlock(): Promise<boolean>
  /**
   * Drop the claim. Safe to call twice; the last one out suspends the clock,
   * RELEASE_GRACE_MS later, unless another lease has taken it by then.
   */
  release(): void
}

export interface SharedAudioContextOptions {
  /** Test seam. Production always builds a real AudioContext. */
  readonly createContext?: () => AudioContext | undefined
}

export interface SharedAudioLeaseOptions {
  /**
   * Cancel pending playback synchronously, then return the remaining release
   * time in milliseconds. The clock grants at most 250 ms before suspension.
   * Owners without a release keep the existing immediate-suspend behavior.
   */
  readonly prepareToSuspend?: () => number
}

function defaultContext(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined
  return new AudioContext()
}

let makeContext: () => AudioContext | undefined = defaultContext
let context: AudioContext | undefined
let constructionFailed = false
let suspendedByPage = false
let pageListenerAttached = false
let explicitlySuspended = false
let suspendTimer: ReturnType<typeof setTimeout> | undefined
let suspendDeadline = 0
let suspendGeneration = 0
/** The pending park is the last release's, which a lease taken meanwhile undoes. */
let suspendOwnerless = false
/** Whether the clock stays parked as the page comes back. */
let parkedOnReturn = false
const backgroundHolds = new Set<symbol>()
const owners = new Map<
  symbol,
  SharedAudioLeaseOptions & { readonly owner: string }
>()

function cancelPendingSuspension(): void {
  suspendGeneration += 1
  if (suspendTimer !== undefined) clearTimeout(suspendTimer)
  suspendTimer = undefined
  suspendDeadline = 0
  suspendOwnerless = false
}

/**
 * How long the last lease out leaves the clock running: a fade its owner
 * started on the way out (a song left while it played, 50 ms and the stop
 * after it) plays to the end. Stopped mid-fade, the sound clicks.
 */
export const RELEASE_GRACE_MS = 120

/**
 * Tells every lease the clock is about to park, and returns the longest
 * release one asked for (at most 250 ms).
 */
function prepareOwners(): number {
  let grace = 0
  // A callback can release its own lease; don't iterate a live ownership map.
  for (const owner of [...owners.values()]) {
    try {
      const remaining = owner.prepareToSuspend?.() ?? 0
      if (Number.isFinite(remaining))
        grace = Math.max(grace, Math.min(250, remaining))
    } catch {
      // One output must not prevent the shared clock from being parked.
    }
  }
  return grace
}

function requestSuspension(audioContext: AudioContext): void {
  const grace = prepareOwners()
  if (audioContext.state !== 'running') return
  parkAfter(audioContext, grace)
}

/**
 * Suspend the clock `grace` ms from now, or at once for none. A park the
 * last release asked for (`ownerless`) leaves the clock to a lease taken
 * meanwhile; one asked for in its own right (the app leaving) keeps its
 * word, whichever of the two comes first.
 */
function parkAfter(
  audioContext: AudioContext,
  grace: number,
  ownerless = false,
): void {
  const deadline = Date.now() + grace
  // Repeated native/page events must never prolong a release already underway.
  if (suspendTimer !== undefined && suspendDeadline <= deadline) {
    if (!ownerless) suspendOwnerless = false
    return
  }
  const explicitPending = suspendTimer !== undefined && !suspendOwnerless
  cancelPendingSuspension()
  suspendOwnerless = ownerless && !explicitPending
  const generation = suspendGeneration
  const suspend = (): void => {
    if (generation !== suspendGeneration || context !== audioContext) return
    suspendTimer = undefined
    suspendDeadline = 0
    if (suspendOwnerless && owners.size > 0) return
    if (audioContext.state !== 'running') return
    try {
      void Promise.resolve(audioContext.suspend()).catch(() => undefined)
    } catch {
      // The OS can suspend or close it before this bounded release finishes.
    }
  }
  if (grace <= 0) {
    suspend()
  } else {
    suspendDeadline = deadline
    suspendTimer = setTimeout(suspend, grace)
  }
}

/** iOS-only state; the DOM's AudioContextState union does not name it. */
function isInterrupted(audioContext: AudioContext): boolean {
  return String(audioContext.state) === 'interrupted'
}

function isPageHidden(): boolean {
  return (
    typeof document !== 'undefined' && document.visibilityState === 'hidden'
  )
}

function resumeQuietly(audioContext: AudioContext): void {
  try {
    void Promise.resolve(audioContext.resume())
      .then(() => {
        parkIfNoLongerActive(audioContext)
      })
      .catch(() => undefined)
  } catch {
    // A closed context rejects synchronously in some engines. Nothing to do.
  }
}

/** The page is hidden and nothing asked to keep the clock running there. */
function hiddenWithoutHold(): boolean {
  return isPageHidden() && backgroundHolds.size === 0
}

function parkIfNoLongerActive(audioContext: AudioContext): boolean {
  if (context !== audioContext) return true
  if (owners.size > 0 && !hiddenWithoutHold() && !explicitlySuspended)
    return false
  requestSuspension(audioContext)
  return true
}

function parkForHiddenPage(audioContext: AudioContext): void {
  if (audioContext.state === 'running' && !explicitlySuspended)
    suspendedByPage = true
  requestSuspension(audioContext)
}

function handleVisibilityChange(): void {
  const audioContext = context
  if (audioContext === undefined) return

  if (isPageHidden()) {
    // Held: the sound is meant to carry on behind the page. Letting go of
    // the hold parks it then, if the page is still hidden.
    if (backgroundHolds.size > 0) return
    parkForHiddenPage(audioContext)
    return
  }

  // A native inactive event can arrive while the document still says visible.
  if (explicitlySuspended) return
  cancelPendingSuspension()

  // Nobody is listening: leave the hardware parked rather than waking it,
  // and keep the flag so the next lease still gets its clock back.
  if (owners.size === 0) return
  // What the page parked comes back with it. What the system interrupted
  // waits for the system, or for the next press of play (see the header).
  if (!suspendedByPage || isInterrupted(audioContext)) return
  suspendedByPage = false
  if (parkedOnReturn) return
  resumeQuietly(audioContext)
}

function attachListeners(): void {
  if (pageListenerAttached || typeof document === 'undefined') return
  document.addEventListener('visibilitychange', handleVisibilityChange)
  pageListenerAttached = true
}

/** The clock there is. One that was closed is gone: ensure() builds another. */
function currentContext(): AudioContext | undefined {
  if (context?.state === 'closed') {
    cancelPendingSuspension()
    suspendedByPage = false
    context = undefined
  }
  return context
}

function ensureContext(): AudioContext | null {
  const there = currentContext()
  if (there !== undefined) return there
  if (constructionFailed) return null
  let created: AudioContext | undefined
  try {
    created = makeContext()
  } catch {
    constructionFailed = true
    return null
  }
  if (created === undefined) return null
  context = created
  attachListeners()
  return created
}

/**
 * Claims the shared context under a name. Acquiring is cheap and does not
 * build anything: the context appears on the first ensure()/unlock(), which
 * the owner is expected to make from a user gesture.
 */
export function acquireSharedAudioContext(
  owner: string,
  options: SharedAudioLeaseOptions = {},
): SharedAudioLease {
  const token = Symbol(owner)
  owners.set(token, { owner, ...options })
  let released = false

  return {
    owner,

    peek: () => currentContext() ?? null,

    ensure: () => (released ? (currentContext() ?? null) : ensureContext()),

    async unlock() {
      if (released) return false
      cancelSharedAudioContextSuspension()
      const audioContext = ensureContext()
      if (audioContext === null) return false
      try {
        await audioContext.resume()
      } catch {
        return false
      }
      // Native/page transitions can arrive while resume() is pending. Inspect
      // current intent: a newer gesture may have brought the app back already.
      if (parkIfNoLongerActive(audioContext) || released) return false
      suspendedByPage = false
      return audioContext.state !== 'closed'
    },

    release() {
      if (released) return
      released = true
      owners.delete(token)
      // The context outlives every lease — closing it would cost a gesture to
      // get back. Park the clock instead, so a forgotten oscillator cannot
      // keep the output stream alive between screens, a moment later, so a
      // fade on the way out is not cut short (RELEASE_GRACE_MS).
      const audioContext = context
      if (owners.size > 0 || audioContext === undefined) return
      if (audioContext.state !== 'running') return
      parkAfter(audioContext, RELEASE_GRACE_MS, true)
    },
  }
}

/**
 * Parks the clock without holding a lease, and without arming the automatic
 * resume that following the page installs.
 *
 * For the one event a browser does not have: the OS moving the whole app to
 * the background. A WebView's `visibilitychange` and the platform's own
 * app-state event disagree exactly where it matters — a call arriving, the
 * app switcher, a screen lock — and a context left running through that keeps
 * an output stream open behind an app nobody can see.
 *
 * Outputs may request a bounded release before the clock parks, and every
 * lease is asked even when no clock has been built yet. Native intent
 * blocks automatic page/interruption resumes until foreground handling calls
 * cancelSharedAudioContextSuspension(), or a fresh gesture calls unlock().
 * Cancelling intent alone does not resume the clock or replay stopped sound.
 */
export function suspendSharedAudioContext(): void {
  // A hold outranks the app leaving the foreground: that is what it is for.
  // Nothing is kept for later either. By the time the hold lets go the app
  // may be in front again, and parking then would silence a song someone is
  // listening to; one still behind another app parks with the hidden page.
  if (backgroundHolds.size > 0) return
  explicitlySuspended = true
  suspendedByPage = false
  const audioContext = context
  if (audioContext !== undefined) {
    requestSuspension(audioContext)
    return
  }
  // No clock yet, so nothing to park, but a lease may be about to ask for
  // one: a room's first-visit demo waits a moment before it starts. Its
  // timer would build and start the clock behind the app, and that start
  // undoes this intent. So each lease hears the app go all the same.
  prepareOwners()
}

/** Clears a native suspension intent without resuming playback or the clock. */
export function cancelSharedAudioContextSuspension(): void {
  explicitlySuspended = false
  cancelPendingSuspension()
}

/**
 * Keeps the clock running while the page is hidden and the app is in the
 * background, for sound the player chose to keep hearing there. Returns the
 * release; safe to call twice.
 *
 * A hold does not resume anything, and it does not keep a lease alive: it
 * only stops the page hiding and the app leaving the foreground from parking
 * a clock that is running. The platform still has to allow the sound (an
 * audio background mode on iOS, a media foreground service on Android).
 *
 * Letting go of the last hold behind a hidden page parks the clock as the
 * page would have, and it comes back with the page in the usual way.
 */
export function holdSharedAudioContextInBackground(owner: string): () => void {
  const token = Symbol(owner)
  backgroundHolds.add(token)
  return () => {
    if (!backgroundHolds.delete(token) || backgroundHolds.size > 0) return
    const audioContext = context
    if (audioContext !== undefined && isPageHidden())
      parkForHiddenPage(audioContext)
  }
}

/** Whether a sound the player chose to keep hearing holds the clock now. */
export function sharedAudioContextHeldInBackground(): boolean {
  return backgroundHolds.size > 0
}

/**
 * Whether the clock stays parked as the page comes back, instead of starting
 * again with it: the next unlock() starts it. For an app whose output has to
 * be started in a way of its own (Mercury Pitch on iOS).
 */
export function keepSharedAudioContextParkedOnReturn(parked: boolean): void {
  parkedOnReturn = parked
}

/**
 * Recovers an already-owned foreground clock without creating audio or
 * replaying stopped sources. Call after clearing native suspension intent.
 * A platform refusal remains retryable through the next gesture's unlock(),
 * and so does a clock the system interrupted (see the header).
 */
export function resumeSharedAudioContext(): void {
  const audioContext = context
  if (
    audioContext === undefined ||
    owners.size === 0 ||
    hiddenWithoutHold() ||
    explicitlySuspended ||
    audioContext.state === 'closed' ||
    isInterrupted(audioContext)
  ) {
    return
  }
  cancelPendingSuspension()
  suspendedByPage = false
  if (audioContext.state !== 'running') resumeQuietly(audioContext)
}

/** The names currently holding a lease, for tests and DEV readouts. */
export function sharedAudioContextOwners(): readonly string[] {
  return [...owners.values()].map(({ owner }) => owner)
}

/**
 * Tears the shared context down and reconfigures how the next one is built.
 * Tests only — the app never disposes its context (see the header).
 */
export function resetSharedAudioContext(
  options: SharedAudioContextOptions = {},
): void {
  cancelSharedAudioContextSuspension()
  const audioContext = context
  if (audioContext !== undefined) {
    try {
      void Promise.resolve(audioContext.close()).catch(() => undefined)
    } catch {
      // A context that is already closed needs nothing.
    }
  }
  if (pageListenerAttached && typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
  pageListenerAttached = false
  context = undefined
  constructionFailed = false
  suspendedByPage = false
  parkedOnReturn = false
  backgroundHolds.clear()
  owners.clear()
  makeContext = options.createContext ?? defaultContext
}
