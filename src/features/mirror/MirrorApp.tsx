// ============================================================
// Voice Mirror — the guided 3-task flow (spec §2).
//
//   landing → mic permission (trust copy) → Task A: Glide →
//   Task B: Hold → Task C: Match 5 → results
//
// Audio never leaves the device: the mic stream feeds the YIN
// detector locally and only derived numbers are kept. The session
// ordering itself lives in src/lib/mirror/session.ts (pure); this
// component owns timers, audio and rendering.
// ============================================================

import type { Component, JSX } from 'solid-js'
import { createEffect, createSignal, For, lazy, onCleanup, onMount, Show, Suspense, } from 'solid-js'
import { LegalLinks } from '@/components/LegalLinks'
import { StoreChips } from '@/components/shared/StoreChips'
import type { VoiceprintRecord } from '@/db/services/voiceprint-service'
import { saveVoiceprint } from '@/db/services/voiceprint-service'
import type { ShareStatus } from '@/lib/card-share'
import { cardToPngBlob, cardToUnfurlBlob, copyCardToClipboard, copyOutcomeStatus, datedFilename, shareCard, shareOutcomeStatus, statusBad, statusOk, supportsImageClipboard, } from '@/lib/card-share'
import { runCountIn, waitAbortable } from '@/lib/count-in'
import type { MicError } from '@/lib/mic-manager'
import { listAudioInputs, micManager } from '@/lib/mic-manager'
import { attemptByTake, parseTakeHash, saveAttempt, takeHash, } from '@/lib/mirror/attempts'
import { deltaVsBaseline, saveBaseline } from '@/lib/mirror/baseline'
import { CHECKPOINT_HASH, clearCheckpoint, isCheckpointHash, loadCheckpoint, saveCheckpoint, } from '@/lib/mirror/checkpoint'
import type { DemoKind } from '@/lib/mirror/demo-timeline'
import type { FreeSingResult } from '@/lib/mirror/free-sing'
import { computeFreeSing } from '@/lib/mirror/free-sing'
import type { F0Frame, MirrorResult, NoteTakeResult, RangeResult, } from '@/lib/mirror/metrics'
import { summarize } from '@/lib/mirror/metrics'
import { hasSeenHowItWorks, markHowItWorksSeen } from '@/lib/mirror/onboarding'
import type { MirrorEvent, MirrorSessionState } from '@/lib/mirror/session'
import { initialSessionState, reduceSession } from '@/lib/mirror/session'
import { linkNamesCard, MIRROR_SHARE_URL, newOgCardId, OG_CARD_PARAM, parseVoiceprintLink, uploadOgCard, VOICEPRINT_PARAM, voiceprintShareUrl, } from '@/lib/mirror/shared-voiceprint'
import { singerForRange } from '@/lib/mirror/singer-match'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { F0Stream } from '@/lib/pitch-f0-stream'
import { createF0Stream } from '@/lib/pitch-f0-stream'
import type { VoiceprintShareData } from '@/lib/share-codec'
import type { CardFormat } from './card-renderer'
import { DEFAULT_SHARE_TEXT, defaultShareText, formatDeltaLine, renderCard, renderTwinFaceCard, twinShareText, } from './card-renderer'
import { CardOptionsSheet } from './CardOptionsSheet'
import { CosmicMode } from './CosmicMode'
import type { MirrorEntryIntent } from './entry-intent'
import { isCheckupVisit } from './entry-intent'
import { STORE_CHIP_EVENTS, trackFunnel } from './funnel'
import { HowItWorks } from './HowItWorks'
import { IconAlert, IconCheck, IconCopy, IconLink, IconMore, IconRocket, IconShare, IconSpark, } from './icons'
import { legendArt, LegendCaricature, legendTierSrc } from './LegendCaricature'
import { LiveViz, MicLevelBar } from './LiveViz'
import { MirrorAccountAsk } from './MirrorAccountAsk'
import type { MirrorScreen } from './MirrorBackdrop'
import { MirrorBackdrop, plateFor } from './MirrorBackdrop'
import { MirrorLanding } from './MirrorLanding'
import type { RevealMode } from './RevealCard'
import { RevealCard } from './RevealCard'
import { renderSummaryCard } from './shared-voiceprint-card'
import { SharedVoiceprintWelcome } from './SharedVoiceprintWelcome'
import { TaskDemo } from './TaskDemo'
import type { ThenAndNowView } from './ThenAndNowPanel'
import { playReferenceTone } from './tone-player'
import { TrustInfo } from './TrustInfo'
import { twinPeekLine } from './twin-peek-line'
import { copyVoiceprintLink } from './voiceprint-share'

// 8s was long enough that people ran out of glide and stood there filling
// time. 6 still covers a full siren both ways, and the "I'm done" control
// below means the timer is a ceiling rather than a quota.
const GLIDE_SEC = 6
const HOLD_SEC = 6
const REFERENCE_SEC = 1.4
const MATCH_TAKE_SEC = 3
// Every count-in says "Ready…" and a line like this one, never "sing": a
// number counting down beside an instruction to sing reads as "sing now", and
// people sang into the count-in before the take had started (owner, 11 Oct
// 2026). The instruction to sing is each task's `cue`, shown with the take.
const COUNT_IN_LINE = 'Take a breath.'
const FREE_SING_CUE = 'Your turn. Sing anything.'
/** How much of a take must exist before "I'm done" appears. Below this there
 *  is not enough voiced audio to measure, and an instant tap would hand the
 *  analyser an empty take that reads as a failed mic. */
const EARLY_STOP_AFTER_SEC = 2
const FREE_SING_SEC = 40
const MIC_CONSUMER_ID = 'voice-mirror'
// A live mic never reads exactly zero (room noise floors around 1e-3); dead
// zeros mean the capture graph itself is broken (the iOS WebKit case) or the
// mic is muted at the OS level.
const SILENCE_RMS = 1e-6
// The flow gate (same fix as Glass): a WRONG device is usually not dead-zero
// — faint noise sails past the dead-graph check and the flow used to start
// against an inaudible mic. Below this peak during the say-"ahh" probe, stay
// on the mic panel and offer the device picker.
const QUIET_RMS = 0.004

// Deep-link fragment for the cosmic "Sing the Universe" mode. The landing page
// links straight to /mirror#sing-the-universe, and share cards / the browser
// URL reflect it — keep this string in sync with those. A fragment never
// reaches the Worker, so no server route is needed; the SPA reads it here.
const COSMIC_HASH = 'sing-the-universe'
const isCosmicHash = (): boolean =>
  window.location.hash.replace(/^#/, '') === COSMIC_HASH

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

// The weekly Check-up's then and now: a chunk of its own, loaded once a run
// lands and only drawn when the history holds a week (ThenAndNowPanel.tsx).
const loadThenAndNow = () => import('./ThenAndNowPanel')
const ThenAndNowPanel = lazy(async () =>
  loadThenAndNow().then((m) => ({ default: m.ThenAndNowPanel })),
)

type SubPhase =
  | 'intro'
  | 'brief'
  | 'recording'
  | 'listening'
  | 'prepare'
  /** The twin reveal between the hold and the match notes. */
  | 'twin-peek'

interface TaskCopy {
  title: string
  instruction: string
  /** The instruction to sing, on screen only while the take is recording. */
  cue: string
}

const TASK_COPY: Record<string, TaskCopy> = {
  'glide-up': {
    title: 'Glide up',
    instruction:
      'Slide like a siren, from your lowest comfy note to your highest comfortable note.',
    cue: 'Your turn. Slide up.',
  },
  'glide-down': {
    title: 'Glide down',
    instruction: 'Now slide back down, top to bottom. Same siren, reversed.',
    cue: 'Your turn. Slide down.',
  },
  hold: {
    title: 'Hold',
    instruction:
      'Pick any comfortable note and hold it steady. The ring tightens as you hold.',
    cue: 'Your turn. Hold it.',
  },
  match: {
    title: 'Match',
    instruction: 'Listen to the tone, then match it back. Any octave counts.',
    cue: 'Your turn. Sing it back.',
  },
}

interface CountInProps {
  line: string
  beat: number
}

/** Over the canvas: "Ready…" for the count, then the instruction to sing, on
 *  the same spot, so the canvas stays where it is when the take begins. */
function TakeCue(props: { live: boolean; cue: string }): JSX.Element {
  return (
    <p class={props.live ? 'mirror-sing-cue' : 'mirror-prepare-label'}>
      {props.live ? props.cue : 'Ready…'}
    </p>
  )
}

/** The count-in overlaid on the take stage: get set, with the beat left. */
function CountIn(props: CountInProps): JSX.Element {
  return (
    <div class="mirror-prepare" aria-live="polite">
      <span class="mirror-prepare-line">{props.line}</span>
      <span class="mirror-countdown">{props.beat}</span>
    </div>
  )
}

interface MirrorAppProps {
  entryIntent: MirrorEntryIntent
}

export const MirrorApp: Component<MirrorAppProps> = (props) => {
  const [session, setSession] = createSignal<MirrorSessionState>(
    initialSessionState(),
  )
  const [subPhase, setSubPhase] = createSignal<SubPhase>('brief')
  // The legend shown by the mid-run twin peek, held separately from the
  // results-card reveal so the two cannot fight over one signal.
  const [peekLegend, setPeekLegend] = createSignal<string | null>(null)
  /** A checkpoint was restored and the flow has not been re-entered yet, so
   *  the peek's CTA must acquire the mic (inside its tap, for iOS) and jump
   *  to the match phase rather than resolving a gate nobody is awaiting. */
  const [pendingResume, setPendingResume] = createSignal(false)
  const [countBeat, setCountBeat] = createSignal<number | null>(null)
  const [remaining, setRemaining] = createSignal(0)
  const [countInLine, setCountInLine] = createSignal(COUNT_IN_LINE)
  /** True from the moment a take starts recording until it ends: the only
   *  time the screen asks someone to sing. */
  const [takeLive, setTakeLive] = createSignal(false)
  /** Whether the take in progress accepts an early finish (glides and the
   *  hold; a 3s match note is too short to be worth cutting). */
  const [stoppable, setStoppable] = createSignal(false)
  const [taskKey, setTaskKey] = createSignal(0)
  const [micError, setMicError] = createSignal<string | null>(null)
  /** A voiceprint that arrived in the link. Read once at construction: the
   *  query is fixed for this document, and re-reading it after the
   *  recipient starts their own take would put the sender's card back. */
  const [sharedVoiceprint, setSharedVoiceprint] =
    createSignal<VoiceprintShareData | null>(
      parseVoiceprintLink(window.location.search),
    )
  const [micChecking, setMicChecking] = createSignal(false)
  const [micSilent, setMicSilent] = createSignal(false)
  // Input picker on the mic panel (same fix as Glass): the browser's default
  // device is often NOT the mic in front of the singer, and with AGC off a
  // wrong device probes ~0 and reads as "mic doesn't work". Labels are only
  // available post-grant.
  const [micDevices, setMicDevices] = createSignal<MediaDeviceInfo[]>([])
  const [activeMicId, setActiveMicId] = createSignal('')
  const [activeMicLabel, setActiveMicLabel] = createSignal('')
  const [retryNotice, setRetryNotice] = createSignal(false)
  const [shareStatus, setShareStatus] = createSignal<ShareStatus | null>(null)
  // A second tap while the first is in flight would mint another id and
  // store another card. Ten of those in a minute and the store starts
  // refusing, so the link someone actually sends unfurls with nothing.
  const [copyingLink, setCopyingLink] = createSignal(false)
  const [deltaLine, setDeltaLine] = createSignal<string | null>(null)
  /** The weekly Check-up's comparison for the run on screen, once read. */
  const [thenAndNowView, setThenAndNowView] =
    createSignal<ThenAndNowView | null>(null)
  /** Home's Check-up card sent this visit (read once: the query is fixed). */
  const checkupVisit = isCheckupVisit(window.location.search)
  // The saved take number of the run on screen (null for unsaved/demo runs);
  // personalises download filenames ("…-take-3-…").
  const [takeN, setTakeN] = createSignal<number | null>(null)
  const [mode, setMode] = createSignal<'guided' | 'free'>('guided')
  // "How it works" overview — UI-only, shown over the idle phase. Opens
  // automatically for first-timers on "Start singing"; replayable from the
  // Landing link.
  const [howtoOpen, setHowtoOpen] = createSignal(false)
  const [freePhase, setFreePhase] = createSignal<
    null | 'mic' | 'task' | 'results'
  >(null)
  const [freeResult, setFreeResult] = createSignal<FreeSingResult | null>(null)
  // Initialized from the URL fragment so a /mirror#sing-the-universe deep link
  // opens cosmic mode on the first paint (no Landing flash before onMount runs).
  const [cosmicOpen, setCosmicOpen] = createSignal(isCosmicHash())
  // Legend "voice twin" reveal on the results card. Flip is the shipped
  // reveal; the lenticular machinery is kept behind the dev-only ?mode=
  // override (its on-card look ships as the "Share with twin" export).
  const [revealed, setRevealed] = createSignal(false)
  const [revealMode, setRevealMode] = createSignal<RevealMode>('flip')
  // Card option: include the pitch glide trace on shared/copied cards.
  const [includeTrace, setIncludeTrace] = createSignal(true)
  // Card option: exported voiceprint shape — 'square' (1:1, feeds/the on-screen
  // look) or 'story' (9:16, Instagram/TikTok stories). Default square so the
  // download matches the compact on-screen preview; toggle to story for stories.
  const [cardFormat, setCardFormat] = createSignal<CardFormat>('square')
  // Card option: draw the trace over the twin card too (default off — the
  // downloaded twin stays identical to the on-screen reveal, face clean).
  const [twinTrace, setTwinTrace] = createSignal(false)
  // Card option: swap the twin card's caption for the run's data block
  // (default off — caption keeps it identical to the on-screen reveal).
  const [twinData, setTwinData] = createSignal(false)
  // Sticky "has met their twin" — after the first reveal the front data card
  // keeps the circular twin medallion (the surprise is already spent).
  const [metTwin, setMetTwin] = createSignal(false)

  let audioContext: AudioContext | null = null
  let f0: F0Stream | null = null
  let cancelled = false
  // Generation token: each start/reset/restore bumps it, so an orphaned
  // flow (back/forward mid-run) sees a stale token and dies at its next
  // checkpoint instead of clobbering the new run's intro gate.
  let flowGen = 0
  // Resolver for the pending "I'm ready" intro gate, if a task is waiting.
  let readyResolve: (() => void) | null = null
  let countAbort: AbortController | null = null
  /** Set by "I'm done"; read and cleared by the countdown it belongs to. */
  let stopRequested = false
  let freeTakeFrames: F0Frame[] = []
  // Guards double-taps on Start/Try-again/Test-again: a second concurrent
  // start would orphan AudioContexts and drive two flows over one session.
  let starting = false
  let cardCanvas: HTMLCanvasElement | null = null
  let voiceprintHost: HTMLDivElement | undefined
  // The twin's raster portrait, decoded ahead of the share tap: ClipboardItem
  // must be constructed synchronously inside the gesture (Safari), so the
  // story card can't await an image load at share time. A signal so the
  // "Share with twin" button appears the moment the decode lands.
  const [legendImage, setLegendImage] = createSignal<HTMLImageElement | null>(
    null,
  )
  let legendLoadSeq = 0

  /** Kick off decoding the legend portrait for a finished run (if any). */
  function preloadLegendPortrait(result: MirrorResult | null): void {
    setLegendImage(null)
    // A decode that resolves after a newer run started must not win — the
    // twin card would show the previous run's twin.
    const seq = ++legendLoadSeq
    const legend = singerForRange(result?.range ?? null)
    if (legend === null) return
    const src = legendTierSrc(legend, 'full')
    if (src === undefined) return
    const img = new Image()
    img.src = src
    img
      .decode()
      .then(() => {
        if (seq === legendLoadSeq) setLegendImage(img)
      })
      .catch(() => undefined) // missing file → pill-only share card
  }

  const dispatch = (event: MirrorEvent): MirrorSessionState => {
    const next = reduceSession(session(), event)
    setSession(next)
    return next
  }

  /** localStorage, or null where even touching the global throws (Chrome
   *  "block all cookies", some embedded webviews). Callers on the start
   *  gesture path must never die on a storage SecurityError. */
  function safeStorage(): Storage | null {
    try {
      return window.localStorage
    } catch {
      return null
    }
  }

  /** One fragment router for load AND hashchange: cosmic mode, saved takes
   *  (#take-N, a real feature) and — in dev builds — the demo fast lanes, so
   *  editing the hash or using back/forward reacts without a reload. When the
   *  fragment names no state (cleared by back/forward or edited away), a
   *  hash-addressed terminal screen falls back to the landing so the URL and
   *  the UI agree; live takes are never torn down by a stray fragment. */
  async function applyHash(): Promise<void> {
    setCosmicOpen(isCosmicHash())
    if (isCosmicHash()) return
    const take = parseTakeHash(window.location.hash)
    if (take !== null && restoreAttempt(take)) return
    // Only `#twin` opts into the save point; a bare /mirror deliberately
    // ignores it, so reloading the plain URL still means "start over".
    if (isCheckpointHash(window.location.hash) && restoreCheckpoint()) return
    if (import.meta.env.DEV && (await maybeStartDemo())) return
    if (session().phase === 'results' || freePhase() === 'results') resetAll()
  }

  const onHashChange = (): void => {
    void applyHash()
  }

  onMount(() => {
    trackFunnel('mirror_view')
    if (sharedVoiceprint() !== null) trackFunnel('shared_view')
    onHashChange()
    window.addEventListener('hashchange', onHashChange)
    onCleanup(() => window.removeEventListener('hashchange', onHashChange))
  })
  onCleanup(() => {
    cancelled = true
    flowGen++
    abortCount()
    releaseIntroGate()
    teardownAudio()
  })

  function abortCount(): void {
    countAbort?.abort()
    countAbort = null
    setCountBeat(null)
  }

  /** Resolve a pending "I'm ready" intro gate (the awaiting flow re-checks
   *  its generation token, so stale flows still die here). */
  function releaseIntroGate(): void {
    readyResolve?.()
    readyResolve = null
  }

  /** Show a task's demo + instruction until the user taps "I'm ready".
   *  A stale flow (gen mismatch) must not touch the shared gate — it would
   *  clobber the live run's resolver and strand it on the intro screen. */
  function taskIntro(gen: number): Promise<void> {
    if (cancelled || gen !== flowGen) return Promise.resolve()
    setSubPhase('intro')
    return new Promise<void>((resolve) => {
      readyResolve = resolve
    })
  }

  /** Reveal the twin between the hold and the match notes.
   *
   *  The twin is the payoff the whole flow is built around, and it is fully
   *  determined by the range — singerForRange() reads only the detected low
   *  and high MIDI, both known the moment 'hold-done' lands. It used to stay
   *  hidden behind five more sung notes that sharpen accuracy and cannot
   *  change who the twin is, which asked a visitor who had arrived thirty
   *  seconds ago to spend another two minutes on trust alone.
   *
   *  So the answer lands here, and the match notes become an offer to go
   *  deeper rather than a toll. Resolves immediately when the range yields no
   *  legend, so an unmapped voice type never stalls the run.
   *
   *  Uses the same resolver as the intro gate: only one gate is ever open, and
   *  resetAll()/cancel already release it. */
  function twinPeek(gen: number): Promise<void> {
    if (cancelled || gen !== flowGen) return Promise.resolve()
    const legend = singerForRange(session().range)
    if (legend === null) return Promise.resolve()
    // Save point. From here a reload can pick the run back up instead of
    // charging someone a second minute for the answer they already earned.
    const state = session()
    if (state.range !== null && localStorage !== null) {
      saveCheckpoint(localStorage, {
        glides: state.glides,
        hold: state.hold,
        targets: state.targets,
        range: state.range,
      })
      history.replaceState(history.state, '', `#${CHECKPOINT_HASH}`)
    }
    setPeekLegend(legend)
    setSubPhase('twin-peek')
    // Meeting the twin here is the meeting — metTwin is sticky and gates both
    // the medallion on the front card and twinReady ("Share with twin"). Left
    // false, the results screen would pretend this never happened and make
    // someone flip the card to unlock a share of a twin they already saw.
    setMetTwin(true)
    trackFunnel('twin_revealed')
    return new Promise<void>((resolve) => {
      readyResolve = resolve
    })
  }

  function teardownAudio(): void {
    f0?.dispose()
    f0 = null
    micManager.release(MIC_CONSUMER_ID)
    void audioContext?.close().catch(() => undefined)
    audioContext = null
  }

  /** Full restart back to the landing — retakes are the whole point of a
   *  baseline+delta product, so every terminal screen offers a way back. */
  function resetAll(): void {
    teardownAudio()
    flowGen++
    abortCount()
    releaseIntroGate()
    setSubPhase('brief')
    setPeekLegend(null)
    setPendingResume(false)
    // Starting over abandons the save point on purpose — otherwise the next
    // #twin load would resurrect a run the person deliberately dropped.
    if (localStorage !== null) clearCheckpoint(localStorage)
    setHowtoOpen(false)
    starting = false
    cardCanvas = null
    setLegendImage(null)
    legendLoadSeq++ // invalidate any in-flight portrait decode
    setSession(initialSessionState())
    setFreePhase(null)
    setFreeResult(null)
    setDeltaLine(null)
    setThenAndNowView(null)
    setTakeN(null)
    setShareStatus(null)
    setMicError(null)
    setMicSilent(false)
    setRetryNotice(false)
    setCosmic(false)
    setRevealed(false)
    setRevealMode('flip')
    setIncludeTrace(true)
    setTwinTrace(false)
    setTwinData(false)
    setMetTwin(false)
    // Drop a #take-N or #twin fragment so the landing isn't re-restored on
    // reload — the bare URL is what "start over" has to leave behind.
    if (
      parseTakeHash(window.location.hash) !== null ||
      isCheckpointHash(window.location.hash)
    ) {
      history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      )
    }
  }

  /** Open/close cosmic "Sing the Universe" mode, keeping the URL fragment in
   *  sync so the mode is deep-linkable and shareable. replaceState (not push)
   *  keeps it out of the back-button stack while making the URL truthful; the
   *  onMount hashchange listener covers manual / forward-back fragment edits. */
  function setCosmic(open: boolean): void {
    setCosmicOpen(open)
    if (open === isCosmicHash()) return
    history.replaceState(
      null,
      '',
      open
        ? `#${COSMIC_HASH}`
        : window.location.pathname + window.location.search,
    )
  }

  /** Countdown helper driving the `remaining` signal. Aborts early when the
   *  flow generation changes mid-count (reset / take restore), so an
   *  orphaned flow can't keep writing `remaining` — or run for its full
   *  duration — after the user has moved on.
   *
   *  `stoppable` additionally lets the singer end the take: a glide is over
   *  the moment the voice reaches the top, and holding the clock out past
   *  that is dead air they spend wondering whether they did it wrong. The
   *  frames already captured are the take — nothing is discarded. */
  async function countdown(seconds: number, stoppable = false): Promise<void> {
    const gen = flowGen
    const start = performance.now()
    stopRequested = false
    setRemaining(seconds)
    while (!cancelled && gen === flowGen) {
      const elapsed = (performance.now() - start) / 1000
      if (stoppable && stopRequested && elapsed >= EARLY_STOP_AFTER_SEC) break
      const left = seconds - elapsed
      if (left <= 0) break
      setRemaining(left)
      await sleep(100)
    }
    setRemaining(0)
  }

  /** Short lead-in before listening to the first reference tone. */
  async function briefLead(seconds: number, line: string): Promise<void> {
    const gen = flowGen
    if (cancelled || gen !== flowGen) return
    abortCount()
    const controller = new AbortController()
    countAbort = controller
    setCountInLine(line)
    setSubPhase('brief')
    await waitAbortable(seconds * 1000, controller.signal)
    if (countAbort === controller) countAbort = null
  }

  /** The shared 4-3-2-1 count-in overlaid on the take stage, once the mic is
   *  ready. Keeps LiveViz mounted into recording so nothing swaps views.
   *  False when the run was left or started over meanwhile. */
  async function prepare(line = COUNT_IN_LINE): Promise<boolean> {
    const gen = flowGen
    if (cancelled || gen !== flowGen || f0 === null) return false
    abortCount()
    const controller = new AbortController()
    countAbort = controller
    setTaskKey((k) => k + 1)
    setCountInLine(line)
    setSubPhase('prepare')
    const ok = await runCountIn({
      micReady: () => f0 !== null,
      alive: () => !cancelled && gen === flowGen,
      signal: controller.signal,
      onBeat: (beat) => setCountBeat(beat),
    })
    if (countAbort === controller) countAbort = null
    return ok
  }

  async function record(
    seconds: number,
    stoppable = false,
  ): Promise<F0Frame[]> {
    if (!f0) return []
    const gen = flowGen
    setStoppable(stoppable)
    setSubPhase('recording')
    f0.startTask()
    setTakeLive(true)
    await countdown(seconds, stoppable)
    setTakeLive(false)
    setStoppable(false)
    // The take is void if the run was reset/restored mid-count, and f0 may
    // have been torn down while we were awaiting (unmount mid-take).
    if (cancelled || gen !== flowGen) return []
    return f0?.takeFrames() ?? []
  }

  /**
   * Measure the loudest input over a short window. Distinguishes a live mic
   * (room noise alone registers well above zero) from the dead-zero output
   * WebKit produces when the audio graph is broken.
   */
  async function probeLevel(ms: number): Promise<number> {
    if (!f0) return 0
    f0.startTask()
    await sleep(ms)
    f0.takeFrames()
    return f0?.maxLevel() ?? 0
  }

  /**
   * Rebuild the audio graph with a fresh AudioContext created AFTER capture
   * is live. On iOS WebKit, createMediaStreamSource outputs pure silence
   * when the context sample rate doesn't match the mic route (the context
   * pre-dates getUserMedia, so it locked to the output rate); a context
   * created while the mic is capturing picks up the session rate.
   */
  async function rebuildAudio(): Promise<void> {
    const stream = micManager.getStream()
    f0?.dispose()
    f0 = null
    await audioContext?.close().catch(() => undefined)
    audioContext = new AudioContext()
    if (audioContext.state === 'suspended') {
      await audioContext.resume().catch(() => undefined)
    }
    if (stream) f0 = createF0Stream(audioContext, stream)
  }

  /** Quiet check with one automatic graph rebuild for dead-zero inputs. */
  async function probeMic(): Promise<boolean> {
    setMicChecking(true)
    try {
      const level = await probeLevel(900)
      if (level > QUIET_RMS) return true
      // Dead zero = broken graph (iOS WebKit) — rebuild before re-probing.
      // Merely quiet = likely the wrong device; the retry gives the singer
      // one more beat to speak up before the panel offers the picker.
      if (level <= SILENCE_RMS) await rebuildAudio()
      return (await probeLevel(900)) > QUIET_RMS
    } finally {
      setMicChecking(false)
    }
  }

  /** Refresh the input list + the label of the device actually capturing. */
  async function refreshMicDevices(): Promise<void> {
    try {
      const track = micManager.getStream()?.getAudioTracks()[0]
      setActiveMicLabel(track?.label ?? '')
      setActiveMicId(track?.getSettings().deviceId ?? '')
      setMicDevices(await listAudioInputs())
    } catch {
      // Enumeration unavailable — the picker simply doesn't render.
    }
  }

  /**
   * Capture from a different input (the wrong-default-mic fix). The manager
   * drops its handle on a device change, so re-acquire opens the new device,
   * then the graph re-wires onto the fresh stream and the probe re-runs.
   */
  async function switchMicDevice(deviceId: string): Promise<void> {
    if (starting || micChecking()) return
    setMicSilent(false)
    setMicChecking(true)
    try {
      await micManager.setPreferredDevice(deviceId === '' ? null : deviceId)
      await micManager.acquire(MIC_CONSUMER_ID)
      await rebuildAudio()
      await refreshMicDevices()
      setMicError(null)
    } catch (err) {
      const message = (err as MicError | null)?.message
      setMicError(
        message !== undefined && message !== ''
          ? message
          : 'Could not open that microphone.',
      )
      return
    } finally {
      setMicChecking(false)
    }
    // Same contract as start(): a passing probe continues the flow — without
    // this the panel fell into its "waiting for permission" fallback.
    if (await probeMic()) beginFlow()
    else setMicSilent(true)
  }

  function beginFlow(): void {
    // 'Continue anyway' can race a 'Test again' rebuild — while the check is
    // in flight, f0 may be mid-swap and a second flow could start.
    if (starting || micChecking()) return
    setMicSilent(false)
    setShareStatus(null)
    if (mode() === 'free') {
      void runFreeFlow()
      return
    }
    // Resuming: the session already holds the restored glides, hold, targets
    // and range, so 'mic-granted' must not reset it back to the first glide.
    if (pendingResume()) {
      setPendingResume(false)
      void runMatchPhase(++flowGen)
      return
    }
    dispatch({ type: 'mic-granted' })
    void runFlow()
  }

  /** Re-test from the warning screen — the tap gives WebKit a fresh user
   *  gesture, so a suspended context can resume here. */
  async function retryMicCheck(): Promise<void> {
    if (starting || micChecking()) return
    setMicChecking(true)
    try {
      await rebuildAudio()
    } finally {
      setMicChecking(false)
    }
    if (await probeMic()) beginFlow()
  }

  /** The scariest moment is the biggest trust moment: mic + audio context are
   *  created inside this tap handler (required by iOS Safari). */
  async function start(selected: 'guided' | 'free' = mode()): Promise<void> {
    if (starting) return
    starting = true
    setMode(selected)
    setShareStatus(null)
    // A resume keeps the restored session; 'start' would wipe it back to the
    // mic panel and lose the very thing the checkpoint saved.
    if (selected === 'free') setFreePhase('mic')
    else if (!pendingResume()) dispatch({ type: 'start' })
    try {
      audioContext = new AudioContext()
      if (audioContext.state === 'suspended') await audioContext.resume()
      const stream = await micManager.acquire(MIC_CONSUMER_ID)
      f0 = createF0Stream(audioContext, stream)
      trackFunnel('mic_granted')
      setMicError(null)
      void refreshMicDevices()
      starting = false
      if (await probeMic()) {
        beginFlow()
      } else {
        // Stay on the mic panel and tell the user instead of running the
        // whole flow against a dead input.
        setMicSilent(true)
      }
    } catch (err) {
      starting = false
      // Without this, every denied attempt leaks an AudioContext and the
      // browser's hardware-context cap eventually blocks 'Try again'.
      teardownAudio()
      trackFunnel('mic_denied')
      const message = (err as MicError | null)?.message
      setMicError(
        message !== undefined && message !== ''
          ? message
          : 'Microphone access was denied. Allow mic access to continue.',
      )
      if (mode() === 'guided') dispatch({ type: 'mic-denied' })
    }
  }

  /** Free Sing: one open 40 s take, then post-analysis — no targets. */
  async function runFreeFlow(): Promise<void> {
    const gen = ++flowGen
    setFreePhase('task')
    if (!(await prepare())) return
    const frames = await record(FREE_SING_SEC, true)
    // A mid-take reset/restore orphans this flow — it must not tear down
    // the successor run's audio or flip the UI to a dead results screen.
    if (cancelled || gen !== flowGen) return
    freeTakeFrames = frames
    teardownAudio()
    setFreeResult(computeFreeSing(freeTakeFrames))
    setFreePhase('results')
    trackFunnel('free_sing_done')
  }

  function buildFreeCard(): HTMLCanvasElement | null {
    const analysis = freeResult()
    if (!analysis) return null
    return renderCard(
      {
        result: { range: analysis.range, accuracy: null, steadiness: null },
        glides: [freeTakeFrames],
        title: '✦ FREE SING',
      },
      'story',
    )
  }

  async function onShareFree(): Promise<void> {
    const card = buildFreeCard()
    if (!card) return
    const outcome = await shareCard(
      await cardToPngBlob(card),
      datedFilename('free-sing'),
      { title: 'My voiceprint', text: DEFAULT_SHARE_TEXT },
    )
    // Closing the sheet without sending is neither a share nor a save —
    // don't count it (card_shared feeds a live Ads conversion) and don't
    // claim anything in the status line.
    if (outcome === 'dismissed') return
    trackFunnel('card_shared')
    setShareStatus(shareOutcomeStatus(outcome))
  }

  async function onCopyFree(): Promise<void> {
    const card = buildFreeCard()
    if (!card) return
    const outcome = await copyCardToClipboard(cardToPngBlob(card))
    if (outcome === 'copied') trackFunnel('card_shared')
    setShareStatus(copyOutcomeStatus(outcome))
  }

  async function runFlow(): Promise<void> {
    const gen = ++flowGen
    const alive = (): boolean => !cancelled && gen === flowGen

    // Task A — glide up, then down (union of both builds the range).
    // Each task opens with its demo animation behind an "I'm ready" gate,
    // so the instruction is fresh at the moment it matters. Every await is
    // followed by an alive() check before the next side effect — a stale
    // flow must never dispatch into (or re-arm the gate of) its successor.
    await taskIntro(gen)
    if (!alive()) return
    if (!(await prepare())) return
    const glideUp = await record(GLIDE_SEC, true)
    if (!alive()) return
    dispatch({ type: 'glide-done', frames: glideUp })
    await taskIntro(gen)
    if (!alive()) return
    if (!(await prepare())) return
    const glideDown = await record(GLIDE_SEC, true)
    if (!alive()) return
    dispatch({ type: 'glide-done', frames: glideDown })
    trackFunnel('task_glide_done')

    // Task B — hold.
    await taskIntro(gen)
    if (!alive()) return
    if (!(await prepare())) return
    const holdTake = await record(HOLD_SEC, true)
    if (!alive()) return
    dispatch({ type: 'hold-done', frames: holdTake })
    trackFunnel('task_hold_done')

    // The range is known now, so the twin is too — show it before asking for
    // five more notes rather than after.
    await twinPeek(gen)
    if (!alive()) return

    await runMatchPhase(gen)
  }

  /** Task C — match 5, reference-then-record (never simultaneous).
   *  One gate before round 1; rounds 2-5 keep the automatic rhythm.
   *
   *  Split out of runFlow so a checkpoint resume can enter here: after a
   *  reload the glides, hold and targets come from storage rather than from
   *  the first half of a run that no longer exists. */
  async function runMatchPhase(gen: number): Promise<void> {
    const alive = (): boolean => !cancelled && gen === flowGen
    await taskIntro(gen)
    if (!alive()) return
    await briefLead(2, 'Here comes the first note.')
    while (alive() && session().phase === 'match') {
      const state = session()
      const target = state.targets[state.matchIndex]
      const retrying = state.retriesUsed > 0
      setRetryNotice(retrying)
      if (retrying) await sleep(1200)
      setSubPhase('listening')
      if (audioContext) {
        await playReferenceTone(audioContext, target, REFERENCE_SEC)
      }
      if (!alive()) return
      // Breathing room: hear the note, then the 4-3-2-1 count-in right on
      // the take stage before recording starts.
      if (!(await prepare('Keep that note in your head.'))) return
      const take = await record(MATCH_TAKE_SEC)
      if (!alive()) return
      const next = dispatch({ type: 'match-done', frames: take })
      if (next.phase === 'results') {
        trackFunnel('task_match_done')
        finishRun(next)
      }
    }
  }

  /** Render the shareable voiceprint canvas and mount it into the results
   *  host (the on-screen card front). Kept separate so real runs, restored
   *  takes and the dev demo path all paint the same way. Once the twin has
   *  been met, the front card carries the medallion too. */
  function paintCard(
    result: MirrorResult,
    glides: F0Frame[][],
    line: string,
    withMedallion = false,
  ): void {
    cardCanvas = renderCard(
      {
        result,
        glides,
        deltaLine: line,
        legend: withMedallion ? singerForRange(result.range) : null,
        legendImage: withMedallion ? legendImage() : null,
      },
      'square',
    )
    cardCanvas.className = 'mirror-voiceprint-canvas'
    voiceprintHost?.replaceChildren(cardCanvas)
  }

  // Once the singer has met their twin (first reveal), the on-screen data
  // card keeps the circular medallion — repaint when the portrait lands.
  createEffect(() => {
    if (!metTwin()) return
    if (legendImage() === null) return
    const state = session()
    if (state.phase !== 'results' || state.result === null) return
    paintCard(state.result, state.glides, deltaLine() ?? '', true)
  })

  function finishRun(state: MirrorSessionState): void {
    teardownAudio()
    // The run landed: the save point has nothing left to rescue, and the
    // #take-N pushed below supersedes #twin as the restorable URL.
    if (localStorage !== null) clearCheckpoint(localStorage)
    setPendingResume(false)
    const result = state.result
    if (!result) {
      trackFunnel('results_view')
      return
    }

    // Delta vs. the previous visit is read before this run replaces it.
    const summary = summarize(result)
    // The funnel's results_view carries the derived numbers (never audio),
    // so the db can answer "who did the mirror and what did they measure".
    trackFunnel('results_view', {
      lowMidi: summary.lowMidi,
      highMidi: summary.highMidi,
      semitones: summary.semitones,
      accuracy: summary.accuracy,
      steadiness: summary.steadiness,
    })
    const previous = deltaVsBaseline(localStorage, summary)
    const line = previous
      ? formatDeltaLine(previous.baseline, summary, previous.since)
      : ''
    setDeltaLine(line !== '' ? line : null)
    saveBaseline(localStorage, summary)

    // Every completed Mirror run is a voiceprint, exactly like the
    // onboarding one: stored on this device (capped), pushed to the account
    // when signed in. Before this, only onboarding ever saved - making
    // another voiceprint meant redoing the whole first run.
    const saved = saveVoiceprint({
      summary,
      twin: singerForRange(result.range),
      source: 'mirror',
    })
    // The weekly Check-up's then and now, with this take in the history. It
    // replaces the change line above once it is read, when there is a week to
    // compare; otherwise the results stay exactly as they are.
    void showThenAndNow(saved)

    // Flip is the one shipped reveal (the lenticular look lives on as the
    // "Share with twin" export; the animation stays reachable via ?mode=).
    setRevealed(false)
    setRevealMode('flip')

    preloadLegendPortrait(result)
    paintCard(result, state.glides, line)
    trackFunnel('card_generated')

    // Persist the run as take N and make the URL returnable: /mirror#take-N
    // restores this exact results page after navigating away.
    const attempt = saveAttempt(localStorage, {
      result,
      glides: state.glides,
      deltaLine: line,
    })
    setTakeN(attempt?.n ?? null)
    if (attempt !== null) {
      // Push, don't replace: landing → results becomes a real history step,
      // so Back returns to the landing (applyHash resets the screen) and
      // Forward re-restores this take. pushState fires no hashchange, so the
      // fresh results are not immediately re-restored from storage.
      history.pushState(null, '', `#${takeHash(attempt.n)}`)
    }
  }

  /** Read the Check-up's comparison for the run that just landed. A reset,
   *  a restored take or a newer run in the meantime makes it stale, and a
   *  read that fails leaves the results as they are. */
  async function showThenAndNow(
    saved: Promise<VoiceprintRecord>,
  ): Promise<void> {
    const gen = flowGen
    try {
      const [panel, record] = await Promise.all([loadThenAndNow(), saved])
      const view = await panel.readThenAndNow(record)
      if (!cancelled && gen === flowGen) setThenAndNowView(view)
    } catch {
      // No comparison is shown; the change line stays.
    }
  }

  /** "Sing it once more": the guided run again, without the landing. */
  function singAgain(): void {
    resetAll()
    void start('guided')
  }

  /** Restore a saved take (deep link / back-forward): the results page as it
   *  was when that run finished, reveal reset so the twin stays a tap away. */
  function restoreAttempt(n: number): boolean {
    const attempt = attemptByTake(localStorage, n)
    if (attempt === null) return false
    // Back/forward can land here mid-run — release the mic and stop the
    // detector before swapping the session to the stored results. The
    // orphaned flow's stale generation token kills it at its next checkpoint.
    teardownAudio()
    flowGen++
    abortCount()
    releaseIntroGate()
    setHowtoOpen(false)
    starting = false
    // A restore can land mid-Free-Sing — clear its panels or they'd render
    // stacked on top of the restored guided results.
    setFreePhase(null)
    setFreeResult(null)
    setSubPhase('brief')
    setMetTwin(false)
    setRevealed(false)
    setRevealMode('flip')
    setIncludeTrace(true)
    setTwinTrace(false)
    setTwinData(false)
    setDeltaLine(attempt.deltaLine !== '' ? attempt.deltaLine : null)
    setThenAndNowView(null)
    setTakeN(n)
    preloadLegendPortrait(attempt.result)
    paintCard(attempt.result, attempt.glides, attempt.deltaLine)
    setSession({
      ...initialSessionState(),
      phase: 'results',
      glides: attempt.glides,
      range: attempt.result.range,
      result: attempt.result,
    })
    return true
  }

  /** Restore the mid-run save point: the twin back on screen with the five
   *  notes still on offer. No audio is touched here — the run is parked at a
   *  gate, and the mic is acquired by the CTA's tap so iOS Safari still sees
   *  a user gesture. Returns whether a checkpoint was actually restored. */
  function restoreCheckpoint(): boolean {
    if (localStorage === null) return false
    const saved = loadCheckpoint(localStorage)
    if (saved === null) return false
    const legend = singerForRange(saved.range)
    if (legend === null) return false
    teardownAudio()
    flowGen++
    abortCount()
    releaseIntroGate()
    starting = false
    setFreePhase(null)
    setFreeResult(null)
    setMode('guided')
    setSession({
      ...initialSessionState(),
      phase: 'match',
      glides: saved.glides,
      hold: saved.hold,
      targets: saved.targets,
      range: saved.range,
    })
    setMetTwin(true)
    setPeekLegend(legend)
    setPendingResume(true)
    setSubPhase('twin-peek')
    return true
  }

  /** Dev-only: /mirror?demo=<profile>[&delta=1] jumps straight to a results
   *  screen built from synthetic frames (no mic), so the layout, card and
   *  reveal can be rendered and screenshotted. /mirror#<legend> (e.g.
   *  #freddie, #cher) is the fast-lane shorthand: that legend's profile,
   *  already revealed. Tree-shaken out of prod. Returns whether it installed
   *  a demo screen, so applyHash knows the fragment was consumed. */
  async function maybeStartDemo(): Promise<boolean> {
    const params = new URLSearchParams(window.location.search)
    const queryKey = params.get('demo')
    const hashKey = window.location.hash.replace(/^#/, '')
    if (queryKey === null && hashKey === '') return false
    const { DEMO_PROFILES, buildDemoResult } = await import('./demo-data')
    // Hash shorthand only counts when it names an own profile key — other
    // fragments (e.g. #sing-the-universe) belong to their own features, and
    // inherited keys (#constructor) must not resolve to a "profile".
    const fromHash = queryKey === null && Object.hasOwn(DEMO_PROFILES, hashKey)
    if (queryKey === null && !fromHash) return false
    const profileKey = queryKey ?? hashKey
    const profile = DEMO_PROFILES[profileKey] ?? DEMO_PROFILES.baritone
    const { result, glides } = buildDemoResult(profile)
    // Built by the real formatter so ?delta=1 screenshots stay pixel-faithful,
    // against a baseline whose span, accuracy and steadiness differ by 5, 1
    // and 11 from this profile's own.
    const today = summarize(result)
    const earlier = (value: number | null, by: number): number | null =>
      value === null ? null : value - by
    const line =
      params.get('delta') !== null
        ? formatDeltaLine(
            {
              ...today,
              semitones: earlier(today.semitones, 5),
              accuracy: earlier(today.accuracy, 1),
              steadiness: earlier(today.steadiness, -11),
            },
            today,
            new Date('2026-07-07'),
          )
        : ''
    // ?mode= can force a reveal style for screenshots (lenticular stays
    // reachable here even though the shipped reveal is flip-only).
    const forced = params.get('mode')
    setRevealMode(forced === 'lenticular' ? 'lenticular' : 'flip')
    const startRevealed = fromHash || params.get('revealed') !== null
    setRevealed(startRevealed)
    setMetTwin(startRevealed)
    preloadLegendPortrait(result)
    paintCard(result, glides, line)
    setDeltaLine(line !== '' ? line : null)
    setSession({
      ...initialSessionState(),
      phase: 'results',
      glides,
      range: result.range,
      result,
    })
    return true
  }

  /** The clean data story card — legend as a circular medallion + name pill
   *  once revealed; honours the "pitch trace" card option. Keyed on metTwin
   *  (sticky), not the current flip state, so the share always matches the
   *  on-screen front card — flipping back must not strip the medallion. */
  function buildStoryCard(
    format: CardFormat = cardFormat(),
  ): HTMLCanvasElement | null {
    const state = session()
    if (!state.result) return null
    const legend = metTwin() ? singerForRange(state.result.range) : null
    return renderCard(
      {
        result: state.result,
        glides: state.glides,
        deltaLine: deltaLine(),
        legend,
        legendImage: legendImage(),
        showTrace: includeTrace(),
      },
      format,
    )
  }

  /** The twin card — a pixel-faithful replica of the on-screen back face
   *  (full-opacity portrait, scrim, caption); the trace only when the
   *  "trace on twin" option is on. */
  function buildTwinCard(): HTMLCanvasElement | null {
    const state = session()
    const img = legendImage()
    if (!state.result || img === null) return null
    const legend = singerForRange(state.result.range)
    if (legend === null) return null
    return renderTwinFaceCard({
      legend,
      epithet: legendArt(legend).epithet,
      voiceType: state.result.range?.voiceHint ?? null,
      legendImage: img,
      showTrace: twinTrace(),
      showData: twinData(),
      result: state.result,
      glides: state.glides,
    })
  }

  /** Whether the twin share variant is possible — once the twin has been
   *  met it stays available even after flipping back to the data face. */
  const twinReady = (): boolean => metTwin() && legendImage() !== null

  /** The twin this take matched, once the reveal has happened. */
  function sharedTwin(): string | null {
    const result = session().result
    if (!result || !metTwin()) return null
    return singerForRange(result.range)
  }

  /** The link a shared card carries. It encodes this take's own numbers, so
   *  whoever opens it sees the voiceprint they were sent rather than an
   *  empty Mirror asking them to sing — which is what the generic link did,
   *  and why shared sessions used to last about three seconds. */
  function shareLink(ogCardId?: string): string {
    const result = session().result
    if (!result) return MIRROR_SHARE_URL
    return voiceprintShareUrl(summarize(result), sharedTwin(), null, ogCardId)
  }

  /** Personal, distinct download names — never a model or asset name.
   *  e.g. "voice-twin-elvis-presley-take-3-2026-07-10.png" vs
   *  "voiceprint-take-3-2026-07-10.png", so saving both variants of the
   *  same run never collides. */
  function cardFilename(withTwin: boolean): string {
    const parts = [withTwin ? 'voice-twin' : 'voiceprint']
    if (withTwin) {
      const legend = singerForRange(session().result?.range ?? null)
      if (legend !== null) {
        parts.push(
          legend
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, ''),
        )
      }
    }
    const take = takeN()
    if (take !== null) parts.push(`take-${take}`)
    return datedFilename(parts.join('-'))
  }

  async function onShare(withTwin = false): Promise<void> {
    const card = withTwin && twinReady() ? buildTwinCard() : buildStoryCard()
    if (!card) return
    // A link unfurls as a square: that is what the tags declare and the only
    // size the store takes. The twin card is one already; a data card shared
    // in the tall story format is drawn a second time, square, for the unfurl
    // alone — what lands in the share sheet is still the format they chose.
    const unfurlCard =
      card.width === card.height ? card : buildStoryCard('square')
    const [png, unfurl] = await Promise.all([
      cardToPngBlob(card),
      unfurlCard === null ? null : cardToUnfurlBlob(unfurlCard),
    ])
    // The id is picked here so the link can be written before anything is
    // stored: Safari only keeps the share gesture alive if nothing awaits
    // before it, so there is no asking a server for one.
    const ogCardId = newOgCardId()
    const link = shareLink(ogCardId)
    const twin = sharedTwin()
    const outcome = await shareCard(png, cardFilename(withTwin), {
      title: 'My voiceprint',
      text:
        withTwin && twin !== null
          ? twinShareText(twin, link)
          : defaultShareText(link),
      link,
      // Stored only once the link is really on its way out: as the share
      // sheet opens, or once the link is on the clipboard where there is no
      // sheet. A card stored for a link nobody was given would be someone's
      // card sent off the device for nothing — and "it all happens on your
      // device" is a promise we print. The cost
      // that remains: closing the sheet without sending still leaves the
      // card in the store. It expires in 30 days, and nobody can reach it
      // without the id, which never left here.
      onLinkLeaving: () => {
        if (unfurl !== null && linkNamesCard(link, ogCardId)) {
          uploadOgCard(ogCardId, unfurl)
        }
      },
    })
    // Closing the sheet without sending is neither a share nor a save —
    // don't count it (card_shared feeds a live Ads conversion) and don't
    // claim anything in the status line.
    if (outcome === 'dismissed') return
    trackFunnel('card_shared')
    // This card carried a link: where the clipboard refused it, the line
    // points at Copy link rather than saying only that a file was saved.
    setShareStatus(shareOutcomeStatus(outcome, true))
  }

  /** The link at the halfway reveal. The twin is the part people want to
   *  show someone, and it arrives a minute before the scores do — a take
   *  that stops here is still a voiceprint (range and twin), and the link
   *  says exactly that much. Unfurls as the twin's card with the range. */
  async function onCopyPeekLink(): Promise<void> {
    const range = session().range
    const legend = peekLegend()
    if (range === null || legend === null) return
    if (copyingLink()) return
    setCopyingLink(true)
    try {
      const summary = {
        lowMidi: range.lowMidi,
        highMidi: range.highMidi,
        semitones: range.semitones,
      }
      const outcome = await copyVoiceprintLink(summary, legend, () =>
        renderSummaryCard(summary, legend, 'stats'),
      )
      if (outcome === 'copied') trackFunnel('link_copied')
      setShareStatus(
        outcome === 'copied'
          ? statusOk('Link copied. Paste it anywhere and it shows your twin.')
          : statusBad('The link could not be copied here.'),
      )
    } finally {
      setCopyingLink(false)
    }
  }

  /** The link on its own. A desktop has no share sheet, some chats drop the
   *  text beside a picture, and some people would simply rather paste. It
   *  unfurls as the twin card once the twin has been met, and as the square
   *  data card before that. */
  async function onCopyLink(): Promise<void> {
    const result = session().result
    if (!result) return
    if (copyingLink()) return
    setCopyingLink(true)
    try {
      // Which card the link shows is settled at the tap, like everything else
      // about it.
      const asTwin = twinReady()
      const outcome = await copyVoiceprintLink(
        summarize(result),
        sharedTwin(),
        // Drawn once, a moment after the tap and only if the copy went through:
        // a snapshot is what is wanted, so there is nothing here to track.
        // eslint-disable-next-line solid/reactivity
        () => (asTwin ? buildTwinCard() : buildStoryCard('square')),
      )
      if (outcome === 'copied') trackFunnel('link_copied')
      setShareStatus(
        outcome === 'copied'
          ? statusOk('Link copied. Paste it anywhere and it shows your card.')
          : statusBad('The link could not be copied here.'),
      )
    } finally {
      setCopyingLink(false)
    }
  }

  async function onCopy(): Promise<void> {
    // Copy mirrors the face on screen: the twin while it's face-up,
    // otherwise the data card (with the medallion once the twin is met).
    const card =
      revealed() && legendImage() !== null ? buildTwinCard() : buildStoryCard()
    if (!card) return
    const outcome = await copyCardToClipboard(cardToPngBlob(card))
    if (outcome === 'copied') trackFunnel('card_shared')
    setShareStatus(copyOutcomeStatus(outcome))
  }

  const appUrl = (): string =>
    window.location.hostname.startsWith('mirror.')
      ? `https://${window.location.hostname.replace(/^mirror\./, '')}/#/exercises`
      : '/#/exercises'

  const currentTask = (): TaskCopy | null => TASK_COPY[session().phase] ?? null

  /** The take length for the phase in progress — drives both the time bar and
   *  the point at which "I'm done" becomes available. */
  const taskSeconds = (): number =>
    session().phase === 'hold'
      ? HOLD_SEC
      : session().phase === 'match'
        ? MATCH_TAKE_SEC
        : GLIDE_SEC
  const isTaskPhase = (): boolean => currentTask() !== null
  const taskNumber = (): number =>
    session().phase === 'hold' ? 2 : session().phase === 'match' ? 3 : 1

  /** The screen on show, for the backdrop and the shell's layout. Idle with
   *  nothing open is the start screen: the landing, or someone's shared card
   *  in its place. */
  const screen = (): MirrorScreen => {
    if (cosmicOpen()) return 'flow'
    if (session().phase === 'results' || freePhase() === 'results') {
      return 'results'
    }
    if (session().phase !== 'idle' || freePhase() !== null || howtoOpen()) {
      return 'flow'
    }
    return sharedVoiceprint() === null ? 'landing' : 'shared'
  }

  return (
    <div class="mirror-shell" data-screen={screen()}>
      <MirrorBackdrop plate={plateFor(screen())} />
      <Show
        when={
          sharedVoiceprint() !== null &&
          session().phase === 'idle' &&
          freePhase() === null &&
          !cosmicOpen() &&
          !howtoOpen()
        }
      >
        <SharedVoiceprintWelcome
          data={sharedVoiceprint() as VoiceprintShareData}
          onStart={() => {
            trackFunnel('shared_start')
            // Drop the payload from the address bar as well as from state:
            // a reload, or a back-navigation out of the take, should land
            // on the ordinary Mirror rather than replay someone else's card.
            const url = new URL(window.location.href)
            url.searchParams.delete(VOICEPRINT_PARAM)
            url.searchParams.delete(OG_CARD_PARAM)
            window.history.replaceState(null, '', url.pathname + url.search)
            setSharedVoiceprint(null)
          }}
        />
      </Show>

      <Show
        when={
          sharedVoiceprint() === null &&
          session().phase === 'idle' &&
          freePhase() === null &&
          !cosmicOpen() &&
          !howtoOpen()
        }
      >
        <MirrorLanding
          entryIntent={props.entryIntent}
          checkup={checkupVisit}
          onStart={(selected) => {
            // First guided run detours through the animated overview; the
            // "Let's go" tap there becomes the mic-acquiring gesture.
            // Blocked storage reads as "never seen" — show the overview.
            const store = safeStorage()
            if (
              selected === 'guided' &&
              (store === null || !hasSeenHowItWorks(store))
            ) {
              setHowtoOpen(true)
              return
            }
            void start(selected)
          }}
          onHowItWorks={() => setHowtoOpen(true)}
        />
      </Show>

      <Show
        when={
          howtoOpen() &&
          session().phase === 'idle' &&
          freePhase() === null &&
          !cosmicOpen()
        }
      >
        <HowItWorks
          onLetsGo={() => {
            const store = safeStorage()
            if (store !== null) markHowItWorksSeen(store)
            trackFunnel('howto_done')
            // start() flips the phase synchronously, mounting the mic panel
            // before this overview's Show condition drops it.
            void start('guided')
            setHowtoOpen(false)
          }}
          onBack={() => setHowtoOpen(false)}
        />
      </Show>

      <Show
        when={
          session().phase === 'mic' ||
          session().phase === 'mic-denied' ||
          freePhase() === 'mic'
        }
      >
        <section class="mirror-panel">
          <TrustInfo />
          <h2>One thing first</h2>
          <Show when={micError()}>
            <p class="mirror-error">{micError()}</p>
            <div class="mirror-actions">
              <button class="mirror-cta" onClick={() => void start()}>
                Try again
              </button>
              <button
                class="mirror-cta mirror-cta-secondary"
                onClick={() => resetAll()}
              >
                Back to start
              </button>
            </div>
          </Show>
          <Show when={micError() === null && micChecking()}>
            <p class="mirror-dim">Checking your microphone. Say "ahh"…</p>
            <MicLevelBar level={() => f0?.latestLevel() ?? 0} />
            <Show when={activeMicLabel() !== ''}>
              <p class="mirror-dim mirror-mic-hearing">
                Listening to: {activeMicLabel()}
              </p>
            </Show>
          </Show>
          <Show when={micError() === null && micSilent() && !micChecking()}>
            <p class="mirror-error">
              We're not hearing much from your microphone.
            </p>
            <Show
              when={micDevices().length > 1}
              fallback={
                <p class="mirror-dim">
                  Close other apps that might be using the mic, check the
                  microphone permission in your phone's browser settings, then
                  test again.
                </p>
              }
            >
              <p class="mirror-dim">
                The browser picked{' '}
                {activeMicLabel() !== '' ? (
                  <strong>{activeMicLabel()}</strong>
                ) : (
                  'a default input'
                )}
                . If that's not the mic in front of you, switch it here and test
                again.
              </p>
              <div class="mirror-micpick">
                <label class="mirror-micpick-label" for="mirror-mic-select">
                  Microphone
                </label>
                <select
                  id="mirror-mic-select"
                  class="mirror-select"
                  value={activeMicId()}
                  onChange={(e) => void switchMicDevice(e.currentTarget.value)}
                >
                  <For each={micDevices()}>
                    {(device) => (
                      <option value={device.deviceId}>
                        {device.label !== '' ? device.label : 'Microphone'}
                      </option>
                    )}
                  </For>
                </select>
              </div>
            </Show>
            <MicLevelBar level={() => f0?.latestLevel() ?? 0} />
            <div class="mirror-actions">
              <button class="mirror-cta" onClick={() => void retryMicCheck()}>
                Test again
              </button>
              <button
                class="mirror-cta mirror-cta-secondary"
                onClick={() => beginFlow()}
              >
                Continue anyway
              </button>
              <button
                class="mirror-cta mirror-cta-secondary"
                onClick={() => resetAll()}
              >
                Back to start
              </button>
            </div>
          </Show>
          <Show when={micError() === null && !micChecking() && !micSilent()}>
            <p class="mirror-dim">Waiting for microphone permission…</p>
          </Show>
        </section>
      </Show>

      <Show when={freePhase() === 'task'}>
        <section class="mirror-panel">
          {/* One text for the count and the take, and it never says "sing":
              the cue over the canvas does, once the take is on. */}
          <h2>Free take</h2>
          <p>
            Anything you like, for 40 seconds. Your shower song counts. No
            targets, no judgment: we map what your voice actually does.
          </p>
          <div class="mirror-stage">
            <Show when={subPhase() === 'prepare' || subPhase() === 'recording'}>
              <TakeCue live={takeLive()} cue={FREE_SING_CUE} />
              <div class="mirror-viz-wrap" data-take-stage>
                <LiveViz
                  latest={() => (takeLive() ? (f0?.latest() ?? null) : null)}
                  mode="glide"
                  targetMidi={null}
                  resetKey={taskKey()}
                  counting={() =>
                    subPhase() === 'prepare' || countBeat() !== null
                  }
                />
                <Show when={countBeat() !== null}>
                  <CountIn line={countInLine()} beat={countBeat() as number} />
                </Show>
              </div>
              <MicLevelBar level={() => f0?.latestLevel() ?? 0} />
              <div class="mirror-timebar">
                <div
                  class="mirror-timebar-fill"
                  style={{
                    width: `${takeLive() ? Math.max(0, Math.min(100, (remaining() / FREE_SING_SEC) * 100)) : 100}%`,
                  }}
                />
              </div>
              {/* 40s is the longest take in the product and the one most
                  likely to outlast the song someone picked. */}
              <Show
                when={
                  takeLive() &&
                  stoppable() &&
                  FREE_SING_SEC - remaining() >= EARLY_STOP_AFTER_SEC
                }
              >
                <div class="mirror-stopearly">
                  <button
                    type="button"
                    class="mirror-cta mirror-cta-secondary mirror-cta-sm"
                    onClick={() => {
                      stopRequested = true
                    }}
                  >
                    I'm done
                  </button>
                  <p class="mirror-dim">We keep what we've heard.</p>
                </div>
              </Show>
            </Show>
          </div>
        </section>
      </Show>

      <Show when={freePhase() === 'results'}>
        <FreeResults
          result={freeResult()}
          shareStatus={shareStatus()}
          onShare={() => void onShareFree()}
          onCopy={() => void onCopyFree()}
          onAgain={() => {
            setFreeResult(null)
            void start('free')
          }}
          onStartOver={() => resetAll()}
          appUrl={appUrl()}
        />
      </Show>

      {/* The twin, revealed the moment the range makes it knowable. The five
          match notes below become an offer rather than a toll: they sharpen
          accuracy and cannot change the answer already on screen. */}
      <Show when={subPhase() === 'twin-peek' && peekLegend() !== null}>
        <section class="mirror-panel mirror-peek">
          <TrustInfo />
          {/* The same treatment as the results card's back face — full-bleed
              portrait under a scrim with the caption over it — rather than a
              thumbnail. This is the payoff landing, so the twin gets the
              frame. Held at the portraits' native 4:5 so nothing is cropped
              away; the square share card does its own 1:1 crop later. */}
          <div
            class="mirror-peek-card"
            classList={{
              'has-image':
                legendTierSrc(peekLegend() as string, 'full') !== undefined,
            }}
          >
            <Show
              when={legendTierSrc(peekLegend() as string, 'full')}
              fallback={
                <div class="mirror-legend-portrait">
                  <LegendCaricature legend={peekLegend() as string} />
                </div>
              }
            >
              {(src) => (
                <>
                  {/* Tier picked by the browser from real device pixels
                      rather than by arithmetic here: box width x DPR, so
                      zoom, DPR and orientation are all handled at once and
                      the mushy-caricature failure cannot come back. `sizes`
                      mirrors .mirror-peek-card's width — keep them in sync.
                      If a browser rejects the min() expression it falls back
                      to 100vw and over-picks `full`, which errs sharp. */}
                  <img
                    class="mirror-back-img"
                    src={src()}
                    srcset={`${legendTierSrc(peekLegend() as string, 'mid') ?? src()} 360w, ${src()} 928w`}
                    sizes="min(400px, 82vw, 35vh)"
                    alt=""
                  />
                  <div class="mirror-back-scrim" />
                </>
              )}
            </Show>
            <div class="mirror-legend-caption">
              <span class="mirror-legend-kicker">
                <IconSpark size={10} /> your voice twin <IconSpark size={10} />
              </span>
              <strong class="mirror-legend-name">{peekLegend()}</strong>
              <span class="mirror-legend-epithet">
                {legendArt(peekLegend() as string).epithet}
              </span>
              <Show when={session().range?.voiceHint}>
                <span class="mirror-legend-type">
                  {session().range?.voiceHint} range
                </span>
              </Show>
            </div>
          </div>
          <p>
            {twinPeekLine(
              peekLegend() as string,
              session().range?.voiceHint ?? null,
            )}
          </p>
          <div class="mirror-actions">
            <button
              class="mirror-cta mirror-cta-ready"
              onClick={() => {
                // The note about a copied link belongs to this screen.
                setShareStatus(null)
                // After a reload there is no gate to release — the mic has to
                // be re-acquired, and it must happen inside this tap.
                if (pendingResume()) void start('guided')
                else releaseIntroGate()
              }}
            >
              Add my accuracy score
            </button>
            {/* Quiet on purpose: the button above is the way on, and this
                must not compete with it. But the twin is what people want to
                show someone, and this is where they meet it. */}
            <button
              type="button"
              class="mirror-textbtn mirror-peek-link"
              data-testid="mirror-peek-copy-link"
              onClick={() => void onCopyPeekLink()}
            >
              <IconLink size={16} />
              Copy a link to this
            </button>
            {/* A resumed run sits at phase 'match', where the mic panel does
                not render and the reducer ignores 'mic-denied' — so without
                this a revoked permission would leave the button doing
                nothing at all. pendingResume stays true after a failure, so
                the tap above is still a retry. */}
            <Show
              when={pendingResume() && (micError() !== null || micSilent())}
            >
              <p class="mirror-error">
                {micError() ?? "We're not hearing much from your microphone."}
              </p>
            </Show>
          </div>
          <p class="mirror-dim">
            Five short notes to sing back (about a minute).
          </p>
          <ShareStatusNote status={shareStatus()} />
        </section>
      </Show>

      <Show when={isTaskPhase() && subPhase() !== 'twin-peek'}>
        <section class="mirror-panel">
          <div class="mirror-progress">Task {taskNumber()} of 3</div>
          <h2>{currentTask()?.title}</h2>
          <p>{currentTask()?.instruction}</p>

          <Show when={session().phase === 'match'}>
            <p class="mirror-dim">
              Note {session().matchIndex + 1} of {session().targets.length}
              <Show when={retryNotice()}>
                . We couldn't hear a note there. One more try!
              </Show>
            </p>
          </Show>

          <div class="mirror-stage">
            <Show when={subPhase() === 'intro'}>
              <TaskDemo
                kind={session().phase as DemoKind}
                size="stage"
                label={`Animated demo: ${currentTask()?.instruction ?? ''}`}
                getAudioContext={() => audioContext}
              />
              <button
                class="mirror-cta mirror-cta-ready"
                ref={(el) => {
                  // Refs fire before insertion — focus once it's in the DOM.
                  requestAnimationFrame(() => el.focus({ preventScroll: true }))
                }}
                onClick={() => {
                  trackFunnel('task_intro_done')
                  releaseIntroGate()
                }}
              >
                I'm ready
              </button>
            </Show>
            <Show when={subPhase() === 'listening'}>
              <div class="mirror-listening">listen…</div>
            </Show>
            <Show when={subPhase() === 'brief'}>
              <span class="mirror-prepare-label">Ready…</span>
              <span class="mirror-prepare-line">{countInLine()}</span>
            </Show>
            <Show when={subPhase() === 'prepare' || subPhase() === 'recording'}>
              <TakeCue live={takeLive()} cue={currentTask()?.cue ?? ''} />
              <div class="mirror-viz-wrap" data-take-stage>
                <LiveViz
                  latest={() => (takeLive() ? (f0?.latest() ?? null) : null)}
                  mode={
                    session().phase === 'hold'
                      ? 'hold'
                      : session().phase === 'match'
                        ? 'match'
                        : 'glide'
                  }
                  targetMidi={
                    session().phase === 'match'
                      ? session().targets[session().matchIndex]
                      : null
                  }
                  resetKey={taskKey()}
                  counting={() =>
                    subPhase() === 'prepare' || countBeat() !== null
                  }
                />
                <Show when={countBeat() !== null}>
                  <CountIn line={countInLine()} beat={countBeat() as number} />
                </Show>
              </div>
              <MicLevelBar level={() => f0?.latestLevel() ?? 0} />
              <div class="mirror-timebar">
                <div
                  class="mirror-timebar-fill"
                  style={{
                    width: `${takeLive() ? Math.max(0, Math.min(100, (remaining() / taskSeconds()) * 100)) : 100}%`,
                  }}
                />
              </div>
              {/* The clock is a ceiling, not a quota. Appears only once there
                  is a measurable take, so an instant tap cannot hand the
                  analyser an empty one. */}
              <Show
                when={
                  takeLive() &&
                  stoppable() &&
                  taskSeconds() - remaining() >= EARLY_STOP_AFTER_SEC
                }
              >
                <div class="mirror-stopearly">
                  <button
                    type="button"
                    class="mirror-cta mirror-cta-secondary mirror-cta-sm"
                    onClick={() => {
                      stopRequested = true
                    }}
                  >
                    I'm done
                  </button>
                  <p class="mirror-dim">We keep what we've heard.</p>
                </div>
              </Show>
            </Show>
          </div>
        </section>
      </Show>

      <Show when={cosmicOpen()}>
        <CosmicMode
          range={session().result?.range ?? null}
          onBack={() => setCosmic(false)}
          backLabel={
            session().result ? 'Back to results' : 'Back to Voice Mirror'
          }
        />
      </Show>

      <Show
        when={
          session().phase === 'results' && session().result && !cosmicOpen()
        }
      >
        <Results
          entryIntent={props.entryIntent}
          result={session().result as MirrorResult}
          deltaLine={deltaLine()}
          thenAndNow={thenAndNowView()}
          onSingAgain={singAgain}
          shareStatus={shareStatus()}
          revealed={revealed()}
          revealMode={revealMode()}
          twinReady={twinReady()}
          includeTrace={includeTrace()}
          onToggleTrace={() => setIncludeTrace((v) => !v)}
          cardFormat={cardFormat()}
          onToggleFormat={() =>
            setCardFormat((f) => (f === 'story' ? 'square' : 'story'))
          }
          twinTrace={twinTrace()}
          onToggleTwinTrace={() => setTwinTrace((v) => !v)}
          twinData={twinData()}
          onToggleTwinData={() => setTwinData((v) => !v)}
          onToggleReveal={() => {
            const next = !revealed()
            setRevealed(next)
            if (next) {
              // First meeting only. The mid-run peek already fires this and
              // already set metTwin, so a flip afterwards must not count a
              // second reveal — twin_revealed is how we measure whether the
              // early reveal works, and it cannot be double-counted.
              if (!metTwin()) trackFunnel('twin_revealed')
              setMetTwin(true) // the front card keeps the medallion from now on
            }
          }}
          onShare={() => void onShare()}
          onShareTwin={() => void onShare(true)}
          onCopy={() => void onCopy()}
          onCopyLink={() => void onCopyLink()}
          onCosmic={() => setCosmic(true)}
          onStartOver={() => resetAll()}
          appUrl={appUrl()}
          voiceprintRef={(el) => {
            voiceprintHost = el
            if (cardCanvas) el.replaceChildren(cardCanvas)
          }}
        />
      </Show>
      {/* An ad landing page with no route to Settings: the imprint has to
          be reachable from here (E-Commerce Directive Art. 5). */}
      <LegalLinks class="mirror-legal" />
    </div>
  )
}

/**
 * What just happened to the card or its link, said where the buttons are.
 *
 * A pill rather than a grey line: this is the only thing on screen that says
 * a link is now on the clipboard, and the line it replaced was small enough
 * to miss entirely. Announced as well as shown -- the clipboard is silent.
 */
const ShareStatusNote: Component<{ status: ShareStatus | null }> = (props) => (
  <>
    {/* Mounted whether or not there is anything to say. A live region that
        arrives already carrying its text is usually not announced at all --
        a screen reader has to be watching the node before it changes -- and
        a link reaching the clipboard makes no sound of its own. */}
    <span class="mirror-spoken" role="status" aria-live="polite">
      {props.status?.text ?? ''}
    </span>
    <Show when={props.status}>
      <p
        class="mirror-sharestatus"
        data-tone={props.status?.tone}
        aria-hidden="true"
      >
        <Show
          when={props.status?.tone === 'ok'}
          fallback={<IconAlert size={17} />}
        >
          <IconCheck size={17} />
        </Show>
        <span>{props.status?.text}</span>
      </p>
    </Show>
  </>
)

/** The Free Sing result. Exported for its store-chip test. */
export const FreeResults: Component<{
  result: FreeSingResult | null
  shareStatus: ShareStatus | null
  onShare: () => void
  onCopy: () => void
  onAgain: () => void
  onStartOver: () => void
  appUrl: string
}> = (props) => {
  const r = (): FreeSingResult | null => props.result
  const styleLabel = (): string => {
    const agility = r()?.agilityMovesPerSec ?? 0
    if (agility >= 0.8) return "You're a mover: lots of melodic motion."
    if (agility <= 0.3) return "You're a sustainer: you live in held notes."
    return 'You balance held notes and melodic motion.'
  }
  return (
    <section class="mirror-panel mirror-results">
      <Show
        when={r()}
        fallback={
          <>
            <h2>We couldn't hear enough</h2>
            <p class="mirror-dim">
              A quieter room (or singing a little louder) usually fixes it.
            </p>
            <button class="mirror-cta" onClick={() => props.onAgain()}>
              Try again
            </button>
          </>
        }
      >
        <h1 class="mirror-hero">
          {r()?.range?.lowNote ?? '—'} – {r()?.range?.highNote ?? '—'}
          <span class="mirror-hero-sub"> · in use</span>
        </h1>
        <p class="mirror-chip">
          You live around {r()?.homeNote} · comfortable middle{' '}
          {r()?.tessituraLowNote}–{r()?.tessituraHighNote}
        </p>
        <Show when={r()?.phrases}>
          <div class="mirror-stat">
            <h3>Breath</h3>
            <p>
              {r()?.phrases?.count} phrases: median{' '}
              {r()?.phrases?.medianSec.toFixed(1)} s, longest{' '}
              {r()?.phrases?.longestSec.toFixed(1)} s
              {(r()?.phrases?.longestSec ?? 0) >= 6
                ? '. Solid breath support.'
                : '. Breath support to build on.'}
            </p>
          </div>
        </Show>
        <div class="mirror-stat">
          <h3>Style</h3>
          <p>{styleLabel()}</p>
        </div>
        <Show when={r()?.vibrato}>
          <div class="mirror-stat">
            <h3>Vibrato</h3>
            <p>
              {r()?.vibrato?.rateHz.toFixed(1)} Hz, ±{r()?.vibrato?.extentCents}{' '}
              cents on your longest note. That's a feature worth keeping.
            </p>
          </div>
        </Show>
        <div class="mirror-actions">
          <button class="mirror-cta" onClick={() => props.onShare()}>
            <IconShare size={20} />
            Share my voiceprint
          </button>
          <Show when={supportsImageClipboard()}>
            <button
              class="mirror-cta mirror-cta-secondary"
              onClick={() => props.onCopy()}
              title="Copy the voiceprint image to the clipboard"
            >
              <IconCopy />
              Copy
            </button>
          </Show>
          <button
            class="mirror-cta mirror-cta-secondary"
            onClick={() => props.onAgain()}
          >
            Sing again
          </button>
          <a
            class="mirror-cta mirror-cta-secondary"
            href={props.appUrl}
            target="_blank"
            rel="noopener"
            onClick={() => trackFunnel('cta_app_click')}
          >
            <IconRocket />
            Open MercuryPitch
          </a>
          <button
            class="mirror-cta mirror-cta-secondary"
            onClick={() => props.onStartOver()}
          >
            Start over
          </button>
        </div>
        <ShareStatusNote status={props.shareStatus} />
        <StoreChips
          onChipClick={(store) =>
            trackFunnel(STORE_CHIP_EVENTS.freeSing[store])
          }
        />
      </Show>
    </section>
  )
}

const BAND_LABEL: Record<NoteTakeResult['band'], string> = {
  bullseye: 'bullseye',
  hit: 'hit',
  close: 'close',
  miss: 'miss',
  'no-voice': 'no note heard',
}

/** The Voice Mirror result. Exported for its store-chip test. */
export const Results: Component<{
  entryIntent: MirrorEntryIntent
  result: MirrorResult
  deltaLine: string | null
  /** The weekly Check-up's then and now, when the history holds a week. It
   *  takes the change line's place while it shows. */
  thenAndNow?: ThenAndNowView | null
  /** Start the guided run again from the then-and-now panel. */
  onSingAgain?: () => void
  shareStatus: ShareStatus | null
  revealed: boolean
  revealMode: RevealMode
  /** Twin share/copy variant available (revealed + portrait decoded). */
  twinReady: boolean
  /** Card option: include the pitch glide trace on shared cards. */
  includeTrace: boolean
  onToggleTrace: () => void
  /** Card option: exported shape — square (1:1) vs story (9:16). */
  cardFormat: CardFormat
  onToggleFormat: () => void
  /** Card option: draw the trace over the twin card too (default off). */
  twinTrace: boolean
  onToggleTwinTrace: () => void
  /** Card option: the run's data block on the twin card (default off). */
  twinData: boolean
  onToggleTwinData: () => void
  onToggleReveal: () => void
  onShare: () => void
  onShareTwin: () => void
  onCopy: () => void
  /** Put this take's link on the clipboard. */
  onCopyLink: () => void
  onCosmic: () => void
  onStartOver: () => void
  appUrl: string
  voiceprintRef: (el: HTMLDivElement) => void
}> = (props) => {
  // Local to the results screen: the sheet is a view state, not part of the
  // run, so it must not survive a Start over or leak into the session.
  const [sheetOpen, setSheetOpen] = createSignal(false)
  const range = (): MirrorResult['range'] => props.result.range
  const accuracy = (): MirrorResult['accuracy'] => props.result.accuracy
  const steadiness = (): MirrorResult['steadiness'] => props.result.steadiness
  const hits = (): number =>
    accuracy()?.takes.filter((t) => t.band === 'bullseye' || t.band === 'hit')
      .length ?? 0
  const drift = (): number => steadiness()?.driftCentsPerSec ?? 0
  const legend = (): string | null => singerForRange(range())

  // The card's data lives only in canvas pixels; this is its spoken and
  // machine-readable summary (RevealCard aria-label).
  const frontLabel = (): string | undefined => {
    const r = range()
    if (r === null) return undefined
    const extras = [
      accuracy() !== null ? `accuracy ${accuracy()?.score}` : null,
      steadiness() !== null ? `steadiness ${steadiness()?.score}` : null,
    ].filter((s): s is string => s !== null)
    const tail = extras.length > 0 ? `, ${extras.join(', ')}` : ''
    return `Your voiceprint: ${r.lowNote} to ${r.highNote}, ${r.semitones} semitones${tail}`
  }

  return (
    <section class="mirror-panel mirror-results">
      <Show when={(props.thenAndNow ?? null) === null && props.deltaLine}>
        <p class="mirror-delta">{props.deltaLine}</p>
      </Show>

      {/* The range test's result leads with the range, and the voice-type
          test's with the same block: its closest voice-type overlap is the
          answer that door asked for. */}
      <Show
        when={
          (props.entryIntent === 'vocal-range' ||
            props.entryIntent === 'voice-type') &&
          range() !== null
        }
      >
        <VocalRangeResultSummary range={range() as RangeResult} />
      </Show>

      <Show when={props.thenAndNow}>
        {(view) => (
          <Suspense>
            <ThenAndNowPanel
              view={view()}
              format={props.cardFormat}
              onSingAgain={() => props.onSingAgain?.()}
            />
          </Suspense>
        )}
      </Show>

      {/* The voiceprint card centered, with the detail "notes" flanking it
          (left / right on desktop, stacked under it on mobile). */}
      <div class="mirror-results-grid">
        <Show when={accuracy()}>
          <div class="mirror-notecard mirror-notecard-left">
            <div class="mirror-notecard-head">
              <span class="mirror-notecard-label">Accuracy</span>
              <span class="mirror-notecard-score">{accuracy()?.score}</span>
            </div>
            <div class="mirror-pips">
              <For each={accuracy()?.takes}>
                {(take) => (
                  <span
                    class={`mirror-pip mirror-pip-${take.band}`}
                    title={`${midiToNoteNameOctave(take.targetMidi)}: ${BAND_LABEL[take.band]}`}
                  />
                )}
              </For>
            </div>
            {/* What the five notes did, and nothing about the ear: the task
                measured the voice (REQ-GVC-045). */}
            <p>
              You hit {hits()} of {accuracy()?.takes.length} targets within a
              third of a semitone
              {hits() >= 3
                ? '.'
                : ". That's a trainable skill, and this is the honest baseline."}
            </p>
            <Show when={accuracy()?.scoopMedianMs !== null}>
              <p class="mirror-note-sub">
                {(accuracy()?.scoopMedianMs ?? 0) > 120
                  ? `You scoop ~${accuracy()?.scoopMedianMs} ms into notes. Try landing the pitch directly.`
                  : `Clean onset: you settle in ~${accuracy()?.scoopMedianMs} ms.`}
              </p>
            </Show>
          </div>
        </Show>

        <div class="mirror-card-col">
          <RevealCard
            legend={legend()}
            voiceType={range()?.voiceHint ?? null}
            mode={props.revealMode}
            revealed={props.revealed}
            frontLabel={frontLabel()}
            onToggle={props.onToggleReveal}
            mountFront={props.voiceprintRef}
          />
          <Show when={!range()}>
            <p class="mirror-dim">
              We couldn't map a range this time. A quieter room usually fixes
              it.
            </p>
          </Show>
        </div>

        <Show when={steadiness()}>
          <div class="mirror-notecard mirror-notecard-right">
            <div class="mirror-notecard-head">
              <span class="mirror-notecard-label">Steadiness</span>
              <span class="mirror-notecard-score">{steadiness()?.score}</span>
            </div>
            <p>
              Your hold drifted ~{Math.abs(drift()).toFixed(1)} cents/sec{' '}
              {drift() < 0 ? 'flat' : 'sharp'} with ±
              {(steadiness()?.wobbleSdCents ?? 0).toFixed(0)} cents of wobble.
            </p>
            <Show when={steadiness()?.vibrato}>
              <p class="mirror-note-sub">
                Vibrato {steadiness()?.vibrato?.rateHz.toFixed(1)} Hz, ±
                {steadiness()?.vibrato?.extentCents} cents. That's a feature,
                not scored against you.
              </p>
            </Show>
          </div>
        </Show>
      </div>

      {/* The reward moment shows one decision: share the card. Everything that
          tunes the export, plus the lesser actions, moves into the sheet behind
          the overflow control — reachable in one tap, absent until wanted.
          `Open MercuryPitch` stays on screen deliberately: it is the funnel's
          conversion CTA and must not need a disclosure to be found. */}
      <div class="mirror-actions mirror-actions-hero">
        <div class="mirror-share-row">
          <button
            class="mirror-cta mirror-cta-hero"
            onClick={() => props.onShare()}
            title="Share the clean voiceprint card"
          >
            <IconShare size={20} />
            Share voiceprint
          </button>
          <Show when={props.twinReady}>
            <button
              class="mirror-cta mirror-cta-hero mirror-cta-twin"
              onClick={() => props.onShareTwin()}
              title="Share the card with your twin's portrait behind the data"
            >
              <IconSpark size={18} />
              Share with twin
            </button>
          </Show>
        </div>
        <div class="mirror-actions-sub">
          {/* On screen rather than in the sheet: on a desktop there is no
              share sheet, so this is the only way the link leaves at all —
              and the link is what brings a friend back. */}
          <button
            type="button"
            class="mirror-cta mirror-cta-secondary mirror-cta-sm"
            data-testid="mirror-copy-link"
            onClick={() => props.onCopyLink()}
            title="Copy a link that opens this voiceprint"
          >
            <IconLink />
            Copy link
          </button>
          <a
            class="mirror-cta mirror-cta-secondary mirror-cta-sm"
            href={props.appUrl}
            target="_blank"
            rel="noopener"
            onClick={() => trackFunnel('cta_app_click')}
          >
            <IconRocket />
            Open MercuryPitch
          </a>
          <button
            type="button"
            class="mirror-cta mirror-cta-secondary mirror-cta-sm mirror-cta-more"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen()}
            onClick={() => setSheetOpen(true)}
          >
            <IconMore size={18} />
            Options
          </button>
        </div>
        <button class="mirror-textbtn" onClick={() => props.onStartOver()}>
          Start over
        </button>
      </div>

      <CardOptionsSheet
        isOpen={sheetOpen()}
        onClose={() => setSheetOpen(false)}
        twinReady={props.twinReady}
        includeTrace={props.includeTrace}
        onToggleTrace={() => props.onToggleTrace()}
        cardFormat={props.cardFormat}
        onToggleFormat={() => props.onToggleFormat()}
        twinTrace={props.twinTrace}
        onToggleTwinTrace={() => props.onToggleTwinTrace()}
        twinData={props.twinData}
        onToggleTwinData={() => props.onToggleTwinData()}
        canCopy={supportsImageClipboard()}
        onCopy={() => props.onCopy()}
        onCosmic={() => props.onCosmic()}
      />
      <ShareStatusNote status={props.shareStatus} />
      <StoreChips
        onChipClick={(store) => trackFunnel(STORE_CHIP_EVENTS.results[store])}
      />
      <p class="mirror-foot">
        Saved on this device. Come back any time to see your delta.
      </p>
      {/* Last, under the shares: the ask for a browser with no account
          (owner rule, 11 Oct 2026). Never shown to an account holder. */}
      <MirrorAccountAsk />
    </section>
  )
}

export interface VocalRangeResultSummaryProps {
  range: RangeResult
}

/** Semantic, range-first result for visitors who entered through the range
 *  test. The voiceprint remains the visual hero; this gives the measured
 *  answer and its limitations a truthful DOM representation before it. */
export function VocalRangeResultSummary(props: VocalRangeResultSummaryProps) {
  return (
    <div class="mirror-range-result">
      <p class="mirror-progress">Vocal range result</p>
      <h1 class="mirror-hero">
        Your vocal range: {props.range.lowNote}–{props.range.highNote}
      </h1>
      <p class="mirror-chip">
        {props.range.semitones} semitones
        <Show when={props.range.voiceHint !== null}>
          {' '}
          · closest overlap: {props.range.voiceHint}
        </Show>
      </p>
      <p class="mirror-dim mirror-range-note">
        The voice-type overlap is a broad guide, not a verdict; comfortable
        tessitura and tone matter too. Accuracy and steadiness follow below.
      </p>
    </div>
  )
}
