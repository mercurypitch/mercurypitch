// ============================================================
// useVoiceControlController — voice control's dispatcher and lifecycle
// ============================================================
//
// Owns the listener (started/stopped with the persisted enable flag, engine
// chosen in Settings), runs each final utterance through the grammar against
// the registry's live command sets, executes the match, and exposes the
// HUD's signals. Interim transcripts from the browser engine are matched
// EAGERLY: an interim that exactly equals a command and stays stable for a
// beat executes immediately, and the confirming final is suppressed so the
// command cannot double-fire. Mounted once by App, right beside
// useKeyboardShortcuts — the two drive the same handler surface on purpose.

import type { Accessor } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { createPersistedSignal } from '@/lib/storage'
import { singingCaptureActive } from '@/stores/mic-store'
import { showActionNotification, showNotification, } from '@/stores/notifications-store'
import type { VoiceControlEngine } from '@/stores/settings-store'
import { setVoiceControlEngine, voiceControlEngine, voiceWakeWordWhilePlaying, } from '@/stores/settings-store'
import type { VoiceResolveOptions, VoiceResolveOutcome, } from './command-grammar'
import { normalizeUtterance, phraseExtendsFurther, resolveVoiceCommand, stripFillerTokens, } from './command-grammar'
import { localModelKilledTheDocument } from './local-model-crash-guard'
import { createLocalWhisperListener } from './local-whisper-listener'
import type { VoiceCommandResult, VoiceListener, VoiceListenerState, } from './types'
import { activeVoiceCommands, anyRegisteredMusicPlaying, reportHeardSpeech, wakeWordHoldActive, } from './voice-command-registry'
import { createHasSomethingToSay } from './voice-hud-presence'
import { createWebSpeechListener } from './webspeech-listener'

/** Experimental on-device alternative, selectable in Settings for latency
 *  comparison against whisper-tiny. */
const MOONSHINE_MODEL_ID = 'onnx-community/moonshine-tiny-ONNX'

/**
 * Why voice control gave up on an on-device engine. The two cases need
 * different words: a model that failed to load left the page standing, while
 * one that exhausted the content process took the page with it and the user
 * watched it reload. Telling them "it would not load" after that describes
 * something they did not see.
 */
type EngineFallbackReason = 'would-not-load' | 'exhausted-the-device'

const ENGINE_FALLBACK_LEAD: Record<EngineFallbackReason, string> = {
  'would-not-load': 'The on-device voice model would not load',
  'exhausted-the-device':
    'The on-device voice model needed more memory than this device would give it, and the page reloaded',
}

export interface VoiceFeedback {
  /**
   * matched      — the command ran; `action` says what it did.
   * failed       — the command matched but did nothing; `message` says why.
   * unavailable  — the phrase exists but is gated off on this view.
   * unrecognized — no registered phrase consumed the utterance.
   */
  kind: 'matched' | 'failed' | 'unavailable' | 'unrecognized'
  /** What the recognizer heard, verbatim. */
  heard: string
  /** What happened, when it matched (e.g. 'Loop B set', 'Speed 1.5x'). */
  action?: string
  /** Why nothing happened, for 'failed' / 'unavailable'. */
  message?: string
}

export interface VoiceControlControllerDeps {
  /** True while any transport is audibly rolling — gates the optional
   *  wake-word-required mode. */
  musicPlaying?: Accessor<boolean>
}

export interface VoiceControlController {
  isSupported: boolean
  enabled: Accessor<boolean>
  toggle: () => void
  /**
   * Unconditionally off, for the HUD's dismiss. Not `toggle()`: from a
   * stopped listener that now means "start again", so the one control a
   * person reaches for to put the pill away would have re-opened the mic.
   */
  turnOff: () => void
  listenerState: Accessor<VoiceListenerState>
  /** Live interim transcript while a phrase is still being spoken. */
  interim: Accessor<string>
  /** Most recent utterance outcome; clears itself after a short hold. */
  feedback: Accessor<VoiceFeedback | null>
  errorDetail: Accessor<string | null>
  /** End-of-speech to action time in ms, when the engine measures it. */
  lastLatencyMs: Accessor<number | null>
  /**
   * True while the HUD has words to show — a phrase being spoken, a verdict
   * just landed, or a listener that stopped and needs saying so. False while
   * voice control is on and simply waiting, which is most of the time.
   *
   * It lives here rather than in the HUD because two surfaces read it: the
   * pill, which expands, and the app header, which gives up its title for
   * the width. One timer, one answer — computed twice they could disagree
   * for a frame, and the title would flicker back over the transcript.
   */
  hasSomethingToSay: Accessor<boolean>
  /**
   * Standing down while a voice is being scored. Voice control is still on
   * and comes back by itself when the singing stops — the distinction the
   * HUD needs, because a pause tells the singer to do nothing and a stopped
   * listener tells them to tap.
   */
  suspendedForSinging: Accessor<boolean>
}

const FEEDBACK_VISIBLE_MS = 2600

/** Permission-shaped listener errors that force the flag back off. */
const PERMISSION_ERRORS = new Set(['not-allowed', 'service-not-allowed'])

// Unrecognized-speech toasts are rationed: only short, command-shaped
// utterances qualify (long ones are ambient talk or backing-track lyrics
// bleeding in — the HUD still shows those), and no more than one toast per
// interval so singing near the mic cannot flood the corner.
const UNRECOGNIZED_TOAST_MAX_TOKENS = 4
const UNRECOGNIZED_TOAST_INTERVAL_MS = 6000

// Eager interim execution: an interim transcript that resolves to a command
// and stays unchanged this long runs immediately; the confirming final is
// then suppressed for the window below so it cannot double-fire.
const EAGER_STABLE_MS = 150
const EAGER_FINAL_SUPPRESS_MS = 2500

// Defense in depth against ANY upstream duplication (engine echo, decode
// repeats): the identical command key executing twice inside this window is
// dropped. Deliberately short — repeating "faster" on purpose only needs a
// beat of pause between the two.
const DUPLICATE_EXEC_SUPPRESS_MS = 1500

export function useVoiceControlController(
  deps?: VoiceControlControllerDeps,
): VoiceControlController {
  const [enabled, setEnabled] = createPersistedSignal<boolean>(
    'pitchperfect_voice_control_enabled',
    false,
  )
  const [listenerState, setListenerState] =
    createSignal<VoiceListenerState>('idle')
  const [interim, setInterim] = createSignal('')
  const [feedback, setFeedback] = createSignal<VoiceFeedback | null>(null)
  const [errorDetail, setErrorDetail] = createSignal<string | null>(null)
  const [lastLatencyMs, setLastLatencyMs] = createSignal<number | null>(null)
  /** Held off while a voice is being scored — see the section further down. */
  const [suspendedForSinging, setSuspendedForSinging] = createSignal(false)

  let feedbackTimer: ReturnType<typeof setTimeout> | null = null

  const hasSomethingToSay = createHasSomethingToSay({
    enabled,
    interim,
    feedback,
    listenerState,
    suspended: suspendedForSinging,
  })

  const presentFeedback = (next: VoiceFeedback) => {
    if (feedbackTimer !== null) clearTimeout(feedbackTimer)
    setFeedback(next)
    feedbackTimer = setTimeout(() => {
      feedbackTimer = null
      setFeedback(null)
    }, FEEDBACK_VISIBLE_MS)
  }

  const resolveOptions = (): VoiceResolveOptions => ({
    // A wake-word hold (the Mercury Sing stage) overrides the setting: while
    // a surface is deliberately capturing singing, only wake-word commands
    // and the stage's own exempt phrases may fire.
    requireWakeWord:
      wakeWordHoldActive() ||
      (voiceWakeWordWhilePlaying() &&
        ((deps?.musicPlaying?.() ?? false) || anyRegisteredMusicPlaying())),
  })

  /** Filler-stripped normalized form — the identity used to pair an eager
   *  execution with the final transcript that confirms it. */
  const utteranceKey = (text: string): string =>
    stripFillerTokens(normalizeUtterance(text).split(' ').filter(Boolean)).join(
      ' ',
    )

  let lastUnrecognizedToastAt = 0

  const toastUnrecognizedMaybe = (heard: string) => {
    const tokens = stripFillerTokens(
      normalizeUtterance(heard).split(' ').filter(Boolean),
    )
    if (tokens.length === 0 || tokens.length > UNRECOGNIZED_TOAST_MAX_TOKENS) {
      return
    }
    const now = Date.now()
    if (now - lastUnrecognizedToastAt < UNRECOGNIZED_TOAST_INTERVAL_MS) return
    lastUnrecognizedToastAt = now
    showNotification(`Voice: no command matches "${heard.trim()}"`, 'info')
  }

  let lastExecutedKey = ''
  let lastExecutedAt = 0

  const executeMatched = (
    outcome: Extract<VoiceResolveOutcome, { kind: 'matched' }>,
    heard: string,
  ) => {
    const key = utteranceKey(heard)
    const now = Date.now()
    if (
      key !== '' &&
      key === lastExecutedKey &&
      now - lastExecutedAt < DUPLICATE_EXEC_SUPPRESS_MS
    ) {
      console.log('[voice] duplicate execution suppressed:', key)
      return
    }
    lastExecutedKey = key
    lastExecutedAt = now
    console.log('[voice] execute:', outcome.command.id, 'for:', heard)
    let result: VoiceCommandResult
    try {
      result = outcome.command.run({ n: outcome.n, m: outcome.m })
    } catch (err) {
      console.error('[voice-control] command failed:', outcome.command.id, err)
      const message = `${outcome.command.label} failed`
      presentFeedback({ kind: 'failed', heard, message })
      showNotification(`Voice: ${message}`, 'warning')
      return
    }
    if (typeof result === 'object' && result.failed) {
      presentFeedback({ kind: 'failed', heard, message: result.message })
      showNotification(`Voice: ${result.message}`, 'warning')
      return
    }
    const action = typeof result === 'string' ? result : outcome.command.label
    presentFeedback({ kind: 'matched', heard, action })
  }

  // ── Eager interim execution ────────────────────────────────

  let eagerTimer: ReturnType<typeof setTimeout> | null = null
  let eagerCandidateKey = ''
  let eagerFiredKey = ''
  let eagerFiredAt = 0

  const clearEagerTimer = () => {
    if (eagerTimer !== null) {
      clearTimeout(eagerTimer)
      eagerTimer = null
    }
    eagerCandidateKey = ''
  }

  const handleInterim = (text: string) => {
    setInterim(text)
    // Tell the rest of the app someone is talking — see the registry.
    reportHeardSpeech(text)
    if (text === '') {
      clearEagerTimer()
      return
    }
    const key = utteranceKey(text)
    if (key === '') {
      clearEagerTimer()
      return
    }
    if (key === eagerCandidateKey) return
    clearEagerTimer()
    eagerCandidateKey = key
    eagerTimer = setTimeout(() => {
      eagerTimer = null
      eagerCandidateKey = ''
      const commands = activeVoiceCommands()
      const outcome = resolveVoiceCommand(text, commands, resolveOptions())
      if (outcome.kind !== 'matched') return
      // An interim that could still grow into a longer phrase ("go" on its
      // way to "go to karaoke", "loop" to "loop off") waits for the final.
      if (phraseExtendsFurther(outcome.phrase, commands)) return
      eagerFiredKey = key
      eagerFiredAt = Date.now()
      executeMatched(outcome, text)
    }, EAGER_STABLE_MS)
  }

  // ── Final utterances ───────────────────────────────────────

  const handleUtterance = (text: string) => {
    clearEagerTimer()
    reportHeardSpeech(text)

    // The final confirming an utterance the eager path already executed.
    const key = utteranceKey(text)
    if (
      key !== '' &&
      key === eagerFiredKey &&
      Date.now() - eagerFiredAt < EAGER_FINAL_SUPPRESS_MS
    ) {
      eagerFiredKey = ''
      return
    }

    const outcome = resolveVoiceCommand(
      text,
      activeVoiceCommands(),
      resolveOptions(),
    )
    console.log('[voice] heard:', JSON.stringify(text), '->', outcome.kind)

    if (outcome.kind === 'ignored') {
      // Wake word required and absent: this is the backing track singing,
      // not the user talking to us. Stay completely quiet.
      return
    }

    if (outcome.kind === 'none') {
      presentFeedback({ kind: 'unrecognized', heard: text })
      toastUnrecognizedMaybe(text)
      return
    }

    if (outcome.kind === 'unavailable') {
      const message = `${outcome.command.label} is not available on this view`
      presentFeedback({ kind: 'unavailable', heard: text, message })
      showNotification(`Voice: ${message}`, 'warning')
      return
    }

    executeMatched(outcome, text)
  }

  // ── Listener lifecycle ─────────────────────────────────────

  const listenerCallbacks = {
    onUtterance: handleUtterance,
    onInterim: handleInterim,
    onStateChange: (state: VoiceListenerState, detail?: string) => {
      setListenerState(state)
      if (state !== 'error') {
        setErrorDetail(null)
        return
      }
      setErrorDetail(detail ?? null)
      if (detail !== undefined && PERMISSION_ERRORS.has(detail)) {
        // The listener has already stood down; this lets go of it, so no
        // page hook of a listener that is "off" can bring it back. One
        // channel, so a browser that repeats the refusal cannot stack the
        // same warning.
        setEnabled(false)
        stopListening()
        showNotification(
          'Microphone access for voice control was denied. Allow it in the browser and try again.',
          'warning',
          { channel: 'voice-control-permission' },
        )
      } else if (detail === 'local-engine-failed') {
        // The model did not load: a network hiccup, a rate-limited model
        // host, or — on iOS, every time — a device that cannot run it at
        // all. Leaving voice control off until somebody visits Settings
        // means the feature is simply broken there, so fall back to the
        // browser engine and say so. The preference itself changes, so the
        // next visit starts on the engine that works; picking the on-device
        // one again in Settings is one tap and retries the download.
        fallBackToBrowserEngine()
      }
    },
    onLatency: (roundTripMs: number) => {
      setLastLatencyMs(Math.round(roundTripMs))
    },
  }

  /**
   * This document already watched an on-device model take the tab down.
   *
   * The guard at mount hands over to the browser engine once, and picking the
   * on-device engine again is a deliberate retry — but a silent one walks
   * straight back into the same kill, which is what happened on the iPhone 13
   * the moment the toast was dismissed. So the retry gets asked for rather
   * than obeyed, and the preference is not left claiming an engine that never
   * started.
   */
  let killedThisDocument = false

  let webspeechListener: VoiceListener | null = null
  let localListener: VoiceListener | null = null
  let moonshineListener: VoiceListener | null = null
  let activeListener: VoiceListener | null = null

  const listenerFor = (engine: VoiceControlEngine): VoiceListener => {
    if (engine === 'local') {
      localListener ??= createLocalWhisperListener(listenerCallbacks)
      return localListener
    }
    if (engine === 'moonshine') {
      moonshineListener ??= createLocalWhisperListener(listenerCallbacks, {
        modelId: MOONSHINE_MODEL_ID,
      })
      return moonshineListener
    }
    webspeechListener ??= createWebSpeechListener(listenerCallbacks)
    return webspeechListener
  }

  const startListening = () => {
    const listener = listenerFor(voiceControlEngine())
    activeListener = listener
    listener.start()
  }

  const stopListening = () => {
    activeListener?.stop()
    activeListener = null
  }

  // ── Standing down while a voice is being scored ──────────────
  //
  // Voice control and the karaoke stage's pitch mic want opposite things
  // from the same audio (see mic-store's singingCaptureActive). Commands
  // over a playing backing track are the point — "stop", "next song" — but
  // the moment somebody taps the zen mic to SING, every held vowel goes to
  // a speech recognizer that will eventually hear an instruction in it.
  //
  // So this is a pause, never a preference change: `enabled` stays on, the
  // HUD keeps saying voice control is on, and the listener comes back by
  // itself when the singing stops. Nothing asks the user to manage it.
  //
  // The flag itself is a signal declared with the other state above, because
  // the HUD has to be able to tell this apart from a listener that died: the
  // pause said "Voice stopped. Tap the mic to restart" over a mic that was
  // deliberately held off, and the tap it asked for did nothing, because
  // there was nothing wrong to fix.

  /** Start unless a voice is being scored right now; remember either way. */
  const startUnlessSinging = () => {
    if (singingCaptureActive()) {
      setSuspendedForSinging(true)
      return
    }
    startListening()
  }

  /**
   * Move off a local engine that will not load, onto the browser one.
   *
   * Only the choice is made here: the engine effect further down already
   * owns the swap — it stops the old listener, checks support and starts the
   * new one — so doing any of that here would restart twice and stack two
   * toasts. The one case it cannot phrase well is this one, where its
   * "pick Whisper or Moonshine instead" would name the engine that just
   * failed, so a browser with no speech engine is answered here and the
   * preference is left alone.
   */
  const fallBackToBrowserEngine = (
    reason: EngineFallbackReason = 'would-not-load',
  ): void => {
    if (voiceControlEngine() === 'webspeech') return
    const lead = ENGINE_FALLBACK_LEAD[reason]
    if (!listenerFor('webspeech').isSupported) {
      stopListening()
      setEnabled(false)
      showNotification(
        `${lead}, and this browser has no speech engine to fall back to. Voice control is off.`,
        'warning',
        { channel: 'voice-control-engine-fallback' },
      )
      return
    }
    setErrorDetail(null)
    showNotification(
      `${lead}, so voice control switched to the browser engine. Pick the on-device one again in Settings to try it once more.`,
      'warning',
      { channel: 'voice-control-engine-fallback' },
    )
    setVoiceControlEngine('webspeech')
  }

  const turnOff = () => {
    setEnabled(false)
    // An explicit turn-off outranks the pause: forget it, so ending the
    // song does not quietly switch the recognizer back on.
    setSuspendedForSinging(false)
    stopListening()
  }

  const toggle = () => {
    const listener = listenerFor(voiceControlEngine())
    if (!listener.isSupported) {
      showNotification(
        'The browser speech engine needs Chrome, Edge or Safari. Switch voice control to the on-device engine in Settings.',
        'warning',
      )
      return
    }
    // On, but not listening: the listener stopped under us — the mic sentinel
    // killing a dead stream, or a backgrounded tab losing its hold. Toggling
    // OFF from there spends a press to silence something already silent, and
    // that is the only reason the pill had to ask for two of them. A phone
    // has no key to press twice, so the second press was simply unavailable.
    // One activation, from any input, means "start listening again".
    //
    // `error` belongs here for the same reason and one more: on iOS the
    // recognizer refuses a `start()` that has no user gesture behind it, and
    // this press IS one. Turning off first would spend the only gesture that
    // could have fixed it — which is what "disable and enable did nothing"
    // was. The stop is not ceremony: the listener ignores `start` while it
    // still believes it is started, so recovery has to reset it first.
    //
    // A singing pause is excluded: nothing is wrong there, the listener is
    // being held off on purpose and comes back on its own. Restarting from
    // it was a no-op, so the press fell through to nothing at all; falling
    // through to `turnOff` instead makes the mic button mean what its label
    // has said the whole time.
    //
    // `dozing` belongs with `idle` and `error`: the ear stopped respawning
    // after a stretch of silence and is waiting for a touch, and this is one.
    // The gesture seam has usually spent it already, on `pointerdown`; the
    // restart then only makes the label true.
    if (
      enabled() &&
      !suspendedForSinging() &&
      (listenerState() === 'idle' ||
        listenerState() === 'error' ||
        listenerState() === 'dozing')
    ) {
      setLastLatencyMs(null)
      stopListening()
      startUnlessSinging()
      return
    }
    if (enabled()) {
      turnOff()
      return
    }
    setEnabled(true)
    setLastLatencyMs(null)
    startUnlessSinging()
  }

  createEffect(() => {
    // Nothing listens in the native app (see onMount below), so there is
    // nothing to hold off, and the end of a take must not start it.
    if (IS_NATIVE_BUILD) return
    const singing = singingCaptureActive()
    if (singing) {
      if (untrack(suspendedForSinging) || !untrack(enabled)) return
      setSuspendedForSinging(true)
      stopListening()
      setListenerState('idle')
      setInterim('')
      return
    }
    if (!untrack(suspendedForSinging)) return
    setSuspendedForSinging(false)
    if (untrack(enabled)) startListening()
  })

  // Switching the engine in Settings while listening swaps listeners live.
  // Tracked by hand rather than `on(..., { defer: true })`: with defer, the
  // FIRST change arrives with `previous === undefined`, and guarding on it
  // silently ignored the user's first engine switch — the old engine kept
  // running under the new engine's label.
  let lastEngine = untrack(voiceControlEngine)
  createEffect(() => {
    // Nor does a switch start one there (see onMount below).
    if (IS_NATIVE_BUILD) return
    const engine = voiceControlEngine()
    if (engine === lastEngine) return
    lastEngine = engine
    if (!untrack(enabled)) return
    console.log('[voice] engine switched to:', engine)
    stopListening()
    setLastLatencyMs(null)
    if (engine !== 'webspeech' && killedThisDocument) {
      // Put the preference back before asking, so nothing on screen claims an
      // engine that is not running. Accepting sets it again, which re-enters
      // this effect with the flag cleared.
      setVoiceControlEngine('webspeech')
      showActionNotification(
        'Loading the on-device model is what closed this tab a moment ago. Trying again may close it once more.',
        'warning',
        {
          label: 'Try anyway',
          onClick: () => {
            killedThisDocument = false
            setVoiceControlEngine(engine)
          },
        },
        { channel: 'voice-control-engine-fallback' },
      )
      return
    }
    // toggle() checks support before starting; a switch must too, or an
    // unsupported engine (browser engine on Firefox, picked from the pill
    // menu) "runs" as a silent no-op stub under a Listening label.
    if (!listenerFor(engine).isSupported) {
      showNotification(
        'The browser speech engine needs Chrome, Edge or Safari, so voice control turned off. Pick Whisper or Moonshine to stay on-device.',
        'warning',
      )
      setEnabled(false)
      return
    }
    startUnlessSinging()
  })

  onMount(() => {
    // Not in the native app. Voice control has no place there yet: no pill,
    // and no header for one to dock in. A flag left on, or synced from the
    // web, would open a recognizer that nothing on screen shows or can stop,
    // so nothing starts by itself there: not this, not the end of a sung
    // take, not an engine switch (the two effects above). The flag is read
    // and never written, so the web, and the sync that carries it, keeps it.
    if (IS_NATIVE_BUILD) return
    if (!enabled()) return
    // A document that starts while a model load is still marked in flight is
    // a document that came back from a content-process kill. Starting the
    // same load again is what turns one reload into a dead tab, so this is
    // the one place the preference is overruled without the user asking.
    if (voiceControlEngine() !== 'webspeech' && localModelKilledTheDocument()) {
      killedThisDocument = true
      fallBackToBrowserEngine('exhausted-the-device')
      return
    }
    const listener = listenerFor(voiceControlEngine())
    if (listener.isSupported) {
      // Mounting mid-song (the zen stage remounts on a playlist advance)
      // must not start a recognizer the singing is already meant to hold off.
      if (untrack(singingCaptureActive)) {
        setSuspendedForSinging(true)
        return
      }
      activeListener = listener
      listener.start()
    } else {
      // The flag was persisted in a supporting browser; drop it quietly here.
      setEnabled(false)
    }
  })

  onCleanup(() => {
    stopListening()
    clearEagerTimer()
    if (feedbackTimer !== null) {
      clearTimeout(feedbackTimer)
      feedbackTimer = null
    }
  })

  return {
    isSupported: true,
    enabled,
    toggle,
    turnOff,
    listenerState,
    interim,
    feedback,
    errorDetail,
    lastLatencyMs,
    hasSomethingToSay,
    suspendedForSinging,
  }
}
