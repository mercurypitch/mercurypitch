// ============================================================
// Glass — the shattering voice mirror (P2: self-voice loop).
//
// Landing → mic (trust copy + silence probe) → calibration glide
// (with one retry, audible siren example) → target announce (the
// glass hums its note) → the rep loop: sing into the live mirror
// (Canvas2D renderer behind the GlassRenderer seam; TypeGPU lands
// in P3) with resonance/fatigue physics → hear your OWN recorded
// take through the FX rack (echo/reverb/hall, cosmic presets) →
// retry — until the glass shatters (burst animation lands in P4)
// or the singer ends the session.
//
// Audio never leaves the device: takes are recorded on-device and
// dropped with the session unless the singer explicitly keeps one in
// local voice history. Hardened mic handling (probe + rebuild +
// generation tokens) is ported from the Voice Mirror.
// ============================================================

import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import { LegalLinks } from '@/components/LegalLinks'
import { BusyLink } from '@/components/shared/BusyLink'
import type { CardFormat } from '@/features/mirror/card-renderer'
import { trackEvent } from '@/lib/analytics'
import type { ShareStatus } from '@/lib/card-share'
import { cardToPngBlob, copyCardToClipboard, copyOutcomeStatus, datedFilename, shareCard, shareOutcomeStatus, } from '@/lib/card-share'
import type { DemoSound } from '@/lib/demo-audio'
import { playApproachAndLock, playSirenSweep, playTargetHum, } from '@/lib/demo-audio'
import type { GlassBaseline } from '@/lib/glass/baseline'
import { formatGlassDelta, loadGlassBaseline, saveGlassBaseline, } from '@/lib/glass/baseline'
import { GLASS_CONFIG } from '@/lib/glass/config'
import { computeShatterTimeline } from '@/lib/glass/fracture'
import type { RepMetrics } from '@/lib/glass/metrics'
import { computeEpicness, computeRepMetrics, lockWindowMeanAbs, } from '@/lib/glass/metrics'
import type { GlassPhysicsState } from '@/lib/glass/resonance'
import { initialPhysics, shatterReady, startRep, tickPhysics, } from '@/lib/glass/resonance'
import type { GlassEvent, GlassSessionState } from '@/lib/glass/session'
import { initialSessionState, reduceSession } from '@/lib/glass/session'
import { computeTarget } from '@/lib/glass/target'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { keepMediaLocal } from '@/lib/local-media'
import type { MicError } from '@/lib/mic-manager'
import { listAudioInputs, micManager } from '@/lib/mic-manager'
import { MIC_PANEL } from '@/lib/mic-panel.messages'
import { CONF_MIN, hzToCents } from '@/lib/mirror/metrics'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { F0Stream, PitchFrame } from '@/lib/pitch-f0-stream'
import { createF0Stream } from '@/lib/pitch-f0-stream'
import { useBeforeUnloadGuard } from '@/lib/use-before-unload-guard'
import { encodeVoiceAtlasContour } from '@/lib/voice-contour'
import { showNotification } from '@/stores/notifications-store'
import { glassShareText, renderShatterCard } from './card-renderer'
import { trackGlass } from './funnel'
import type { FxRack as FxAudio, FxSettings } from './fx-rack'
import { createFxRack, DEFAULT_FX } from './fx-rack'
import { FxRackPanel } from './FxRackPanel'
import type { CoachLine } from './glass-coach'
import { COACH_START, coachFor, coachText, sameCoachLine } from './glass-coach'
import { GLASS_LANDING } from './glass-landing.messages'
import { GLASS_ROOM } from './glass-room.messages'
import { GLASS_TAKES } from './glass-takes.messages'
import type { LiveReadout } from './glass-widgets'
import { Chips, GlideDemo, IDLE_READOUT, LevelBar, LiveNote, TimeBar, TrustInfo, } from './glass-widgets'
import { HowItWillWork, Landing } from './GlassLanding'
import { MicPanel } from './GlassMicPanel'
import { ResultsPanel } from './GlassResults'
// Type-only: the renderer module (and typegpu behind it) loads lazily at
// Start so the landing ships zero renderer bytes.
import type { GlassRenderer } from './renderer/GlassRenderer'
import { disposeGlassShatter, playGlassShatter, prepareGlassShatter, } from './sfx'
import type { TakeRecorder } from './take-recorder'
import { createTakeRecorder } from './take-recorder'
import type { GlassTake } from './take-strip'
import { computePeaks, hasSavingGlassTake, TakeStrip } from './take-strip'

const MIC_CONSUMER_ID = 'glass'
// A live mic never reads exactly zero (room noise floors ~1e-3); dead zeros
// mean the capture graph is broken (iOS WebKit) or the mic is OS-muted.
const SILENCE_RMS = 1e-6
// The flow gate. A WRONG device (webcam across the room, a virtual input)
// is usually not dead-zero — it carries faint noise that sails past the
// dead-graph check, so the flow used to start against an inaudible mic
// ("the app cannot hear me" with no explanation). Below this peak level
// during the say-"ahh" probe, stay on the mic panel and offer the picker.
const QUIET_RMS = 0.004
const CAL_BRIEF_SEC = 3
const CAL_PREP_SEC = 2
const REP_BRIEF_SEC = 2

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const midiToHz = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12)

// Raw AGC-off mic RMS is tiny (~0.02-0.12 for honest singing); normalize to
// the house full-scale (0.12, same as the level bars) so gameplay physics
// and visuals run at designed rates on real microphones.
const normLevel = (rms: number): number => Math.min(1, rms / 0.12)

const FX_STORAGE_KEY = 'glass.fx.v1'

function loadFxSettings(): FxSettings {
  try {
    const raw = localStorage.getItem(FX_STORAGE_KEY)
    if (raw === null || raw === '') return { ...DEFAULT_FX }
    const parsed = JSON.parse(raw) as Partial<FxSettings>
    const clampFx = (value: unknown): number =>
      typeof value === 'number' ? Math.max(0, Math.min(100, value)) : 0
    return {
      echo: clampFx(parsed.echo),
      reverb: clampFx(parsed.reverb),
      hall: clampFx(parsed.hall),
    }
  } catch {
    return { ...DEFAULT_FX }
  }
}

function saveFxSettings(settings: FxSettings): void {
  try {
    localStorage.setItem(FX_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // No storage — the room just resets next visit.
  }
}

// The live monitor's feedback guard: sustained near-clipping input while
// monitoring means the output is feeding the mic (speakers, not headphones).
const RUNAWAY_RMS = 0.32
const RUNAWAY_HOLD_SEC = 0.7

/** A microphone that did not open: what it threw, and when. */
interface MicTrouble {
  readonly error: unknown
  readonly at: 'start' | 'switch'
}

/** What the panel says of it: the error's own words, or the room's where it
 *  has none. */
function micTroubleLine({ error, at }: MicTrouble): string {
  const own = error as MicError | null
  // The app has a button that brings it over. This page has none.
  if (own?.kind === 'held-elsewhere') return MIC_PANEL.otherTab
  if (own?.message !== undefined && own.message !== '') return own.message
  return at === 'start' ? MIC_PANEL.denied : MIC_PANEL.notOpened
}

/** The last visit's numbers and this one's, kept so that the line about them
 *  is worded where it is drawn or painted. */
interface Visits {
  readonly previous: GlassBaseline
  readonly current: Omit<GlassBaseline, 'at'>
}

export const GlassApp: Component = () => {
  const [session, setSession] = createSignal<GlassSessionState>(
    initialSessionState(),
  )
  const [previewOpen, setPreviewOpen] = createSignal(false)
  const [subPhase, setSubPhase] = createSignal<'brief' | 'active'>('brief')
  const [remaining, setRemaining] = createSignal(0)
  const [live, setLive] = createSignal<LiveReadout>(IDLE_READOUT)
  const [micError, setMicError] = createSignal<MicTrouble | null>(null)
  const [micChecking, setMicChecking] = createSignal(false)
  const [micSilent, setMicSilent] = createSignal(false)
  // Input picker on the mic panel: the browser's default device is often NOT
  // the mic in front of the singer (headsets, interfaces, webcams) — with
  // AGC off a wrong device reads ~0 and looks "broken". Labels exist only
  // after permission, so this populates post-grant.
  const [micDevices, setMicDevices] = createSignal<MediaDeviceInfo[]>([])
  const [activeMicId, setActiveMicId] = createSignal('')
  const [activeMicLabel, setActiveMicLabel] = createSignal('')
  const [calRetry, setCalRetry] = createSignal(false)
  const [fxSettings, setFxSettings] = createSignal<FxSettings>(loadFxSettings())
  const [monitorOn, setMonitorOn] = createSignal(false)
  const [monitorConfirming, setMonitorConfirming] = createSignal(false)
  const [monitorFedBack, setMonitorFedBack] = createSignal(false)
  const [visits, setVisits] = createSignal<Visits | null>(null)
  const [cardFormat, setCardFormat] = createSignal<CardFormat>('square')
  const [shareStatus, setShareStatus] = createSignal<ShareStatus | null>(null)
  // The glide brief waits on an I'm-ready click so users can read + watch
  // the demo; false once they commit (then a short prep count-in runs).
  const [awaitingReady, setAwaitingReady] = createSignal(false)
  // Reviewable takes begin session-only; Keep is the explicit persistence gate.
  const [takes, setTakes] = createSignal<GlassTake[]>([])
  const [playingTakeId, setPlayingTakeId] = createSignal<number | null>(null)
  const [takeProgress, setTakeProgress] = createSignal(0)
  const takeSaveInFlight = (): boolean => hasSavingGlassTake(takes())

  useBeforeUnloadGuard(takeSaveInFlight)

  let audioContext: AudioContext | null = null
  let f0: F0Stream | null = null
  let recorder: TakeRecorder | null = null
  let fxAudio: FxAudio | null = null
  let renderer: GlassRenderer | null = null
  let playbackSource: AudioBufferSourceNode | null = null
  let playbackElement: HTMLAudioElement | null = null
  let playbackUrl: string | null = null
  let monitorSource: MediaStreamAudioSourceNode | null = null
  // Only ONE guided-demo sound plays at a time — a new one (or a take
  // starting) stops the previous, so nothing overlaps or bleeds into the
  // live sing.
  let activeDemo: DemoSound | null = null
  let stageHost: HTMLElement | null = null
  let rendererLoading = false
  let cancelled = false
  // Generation token: each start/reset bumps it, so an orphaned flow dies at
  // its next checkpoint instead of clobbering the new run (mirror pattern).
  let flowGen = 0
  let starting = false
  let readyResolve: (() => void) | null = null
  // Physics persists ACROSS reps within one glass (fatigue is cumulative).
  let physics: GlassPhysicsState = initialPhysics()
  // The burst's seed — the share card reproduces THIS run's exact break.
  let burstSeed = 1
  let cardGeneratedSent = false
  // Take review player — its OWN output context + FX rack so takes stay
  // playable on the results screen after teardownAudio() closed the mic
  // context. Decoded PCM (AudioBuffer) is context-independent.
  let takeIdSeq = 1
  const takeBuffers = new Map<number, AudioBuffer>()
  let takeCtx: AudioContext | null = null
  let takeFx: FxAudio | null = null
  let takeSource: AudioBufferSourceNode | null = null
  let takeRaf = 0

  const dispatch = (event: GlassEvent): GlassSessionState => {
    const next = reduceSession(session(), event)
    setSession(next)
    return next
  }

  onCleanup(() => {
    cancelled = true
    flowGen++
    releaseReadyGate()
    teardownAudio()
    disposeTakes()
    renderer?.dispose()
    renderer = null
  })

  // Any phase/sub-phase transition silences take review — a take must never
  // bleed into a countdown, a live rep or the auto-replay.
  let lastPhase: GlassSessionState['phase'] = 'idle'
  createEffect(() => {
    const current = session().phase
    void subPhase()
    stopTakePlayback()
    // New screen starts at the top — results/gap otherwise inherit the
    // scroll of the tall sing screen and open with the pane above the fold.
    if (current !== lastPhase) {
      lastPhase = current
      window.scrollTo({ top: 0 })
    }
  })

  function releaseReadyGate(): void {
    readyResolve?.()
    readyResolve = null
  }

  function stopPlaybackAudio(): void {
    try {
      playbackSource?.stop()
    } catch {
      // Already stopped/never started — fine.
    }
    playbackSource?.disconnect()
    playbackSource = null
    playbackElement?.pause()
    playbackElement = null
    if (playbackUrl !== null) {
      URL.revokeObjectURL(playbackUrl)
      playbackUrl = null
    }
  }

  function disableMonitor(fedBack = false): void {
    monitorSource?.disconnect()
    monitorSource = null
    if (monitorOn()) {
      setMonitorOn(false)
      trackGlass('glass_monitor_off')
    }
    setMonitorConfirming(false)
    setMonitorFedBack(fedBack)
  }

  // Silence the live monitor DURING playback (you're listening to your take,
  // not singing) without forgetting the preference; resumed for the next sing.
  function pauseMonitor(): void {
    monitorSource?.disconnect()
  }

  function resumeMonitor(): void {
    if (monitorOn() && monitorSource !== null && fxAudio !== null) {
      monitorSource.connect(fxAudio.wetInput)
    }
  }

  // ── take review player ──────────────────────────────────────

  /** Register a finished rep's recording and decode its waveform. */
  async function addTake(
    rep: number,
    blob: Blob,
    shattered: boolean,
    metrics: RepMetrics,
    frames: readonly PitchFrame[],
  ): Promise<void> {
    const id = takeIdSeq++
    const contour = encodeVoiceAtlasContour(frames, {
      source: 'f0-stream-yin-v1',
    })
    setTakes((prev) => [
      ...prev,
      {
        id,
        rep,
        blob,
        durationSec: 0,
        peaks: null,
        contour,
        shattered,
        metrics,
        saveState: 'idle',
      },
    ])
    // Decode NOW, while the session context is alive — the PCM buffer
    // outlives the context, so results-screen review needs no mic revival.
    if (audioContext === null) return
    try {
      const buffer = await audioContext.decodeAudioData(
        await blob.arrayBuffer(),
      )
      takeBuffers.set(id, buffer)
      setTakes((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                durationSec: buffer.duration,
                peaks: computePeaks(buffer),
              }
            : t,
        ),
      )
    } catch {
      // Decode failed — the card stays (placeholder wave); playback will
      // retry the decode on tap via the player's own context.
    }
  }

  /** The player's output graph, created lazily on the first tap. */
  function ensureTakeAudio(): { ctx: AudioContext; fx: FxAudio } {
    if (takeCtx === null || takeCtx.state === 'closed') {
      takeCtx = new AudioContext()
      takeFx = createFxRack(takeCtx)
    }
    takeFx?.setSettings(fxSettings())
    void takeCtx.resume().catch(() => undefined)
    return { ctx: takeCtx, fx: takeFx as FxAudio }
  }

  function stopTakePlayback(): void {
    cancelAnimationFrame(takeRaf)
    const source = takeSource
    takeSource = null
    if (source !== null) {
      try {
        source.stop()
      } catch {
        // Already stopped/never started — fine.
      }
      source.disconnect()
    }
    setPlayingTakeId(null)
    setTakeProgress(0)
  }

  function startTakeSource(id: number, buffer: AudioBuffer): void {
    const { ctx, fx } = ensureTakeAudio()
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(fx.input)
    const startedAt = ctx.currentTime
    source.onended = () => {
      if (takeSource === source) stopTakePlayback()
    }
    source.start()
    takeSource = source
    setPlayingTakeId(id)
    setTakeProgress(0)
    const tick = (): void => {
      if (takeSource !== source) return
      setTakeProgress(
        Math.min(1, (ctx.currentTime - startedAt) / buffer.duration),
      )
      takeRaf = requestAnimationFrame(tick)
    }
    takeRaf = requestAnimationFrame(tick)
  }

  /** Tap a take card: play it through the FX rack, or pause if playing. */
  function toggleTake(id: number): void {
    if (playingTakeId() === id) {
      stopTakePlayback()
      return
    }
    // ONE sound at a time (the overlap rule): a take starting silences the
    // demo, the live monitor and the rep auto-replay's audio.
    stopTakePlayback()
    stopDemo()
    pauseMonitor()
    stopPlaybackAudio()
    const take = takes().find((t) => t.id === id)
    if (take === undefined) return
    const cached = takeBuffers.get(id)
    if (cached !== undefined) {
      startTakeSource(id, cached)
      return
    }
    // In-session decode failed (or never ran) — retry on this tap.
    const { ctx } = ensureTakeAudio()
    void take.blob
      .arrayBuffer()
      .then((bytes) => ctx.decodeAudioData(bytes))
      // playingTakeId() below is a resolution-time guard (don't autoplay if
      // something else started meanwhile), not a subscription.
      // eslint-disable-next-line solid/reactivity
      .then((buffer) => {
        takeBuffers.set(id, buffer)
        setTakes((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  durationSec: buffer.duration,
                  peaks: computePeaks(buffer),
                }
              : t,
          ),
        )
        if (playingTakeId() === null) startTakeSource(id, buffer)
      })
      .catch(() => undefined)
  }

  /** Drop a take's audio; metrics and the on-device delta are untouched. */
  function removeTake(id: number): void {
    if (takes().some((take) => take.id === id && take.saveState === 'saving')) {
      return
    }
    if (playingTakeId() === id) stopTakePlayback()
    takeBuffers.delete(id)
    setTakes((prev) => prev.filter((t) => t.id !== id))
  }

  function keepTake(id: number): void {
    const take = takes().find((candidate) => candidate.id === id)
    const state = session()
    const targetMidi = state.targetMidi
    if (
      take === undefined ||
      targetMidi === null ||
      (take.saveState !== 'idle' && take.saveState !== 'error')
    ) {
      return
    }

    const target = midiToNoteNameOctave(targetMidi)
    const durationMs = Math.round(
      (take.durationSec > 0
        ? take.durationSec
        : GLASS_CONFIG.reps.singSeconds) * 1000,
    )
    const peaks = take.peaks ?? new Float32Array()
    const metrics = take.metrics
    setTakes((current) =>
      current.map((candidate) =>
        candidate.id === id ? { ...candidate, saveState: 'saving' } : candidate,
      ),
    )
    trackEvent('voice_keep_attempt')

    void (async () => {
      try {
        // Loaded by the first Keep: it brings the whole database with it.
        const { saveVoiceTake } =
          await import('@/db/services/voice-take-service')
        const result = await saveVoiceTake({
          source: 'glass',
          comparisonKey: `glass:target-midi:${targetMidi}:v1`,
          contextVersion: 1,
          durationMs,
          blob: take.blob,
          peaks,
          contour: take.contour,
          // Stored in English, whatever the page speaks: the take outlives
          // its language, and `source` and `context` say the same.
          title: `Glass · ${target} · Take ${take.rep}`,
          context: {
            targetMidi,
            targetLabel: target,
            rep: take.rep,
            shattered: take.shattered,
          },
          metrics: {
            meanAbsCents: metrics.meanAbsCents,
            bestLockSec: metrics.bestLockSec,
            inBandPct: metrics.inBandPct,
            peakResonance: metrics.peakResonance,
          },
          metricsVersion: 1,
        })
        if (cancelled) return
        setTakes((current) =>
          current.map((candidate) =>
            candidate.id === id
              ? {
                  ...candidate,
                  saveState: result.ok ? 'saved' : 'error',
                }
              : candidate,
          ),
        )
        if (result.ok) {
          trackEvent('voice_keep_success')
          showNotification(GLASS_TAKES.kept, 'success', {
            channel: 'voice-take-save',
          })
          return
        }

        trackEvent('voice_keep_failure')
        if (result.quotaExceeded || !result.roomAvailable) {
          trackEvent('voice_storage_warning')
          showNotification(GLASS_TAKES.noRoom, 'warning', {
            channel: 'voice-take-save',
          })
        } else {
          showNotification(GLASS_TAKES.notKept, 'error', {
            channel: 'voice-take-save',
          })
        }
      } catch {
        if (cancelled) return
        setTakes((current) =>
          current.map((candidate) =>
            candidate.id === id
              ? { ...candidate, saveState: 'error' }
              : candidate,
          ),
        )
        trackEvent('voice_keep_failure')
        showNotification(GLASS_TAKES.notKept, 'error', {
          channel: 'voice-take-save',
        })
      }
    })()
  }

  function disposeTakes(): void {
    stopTakePlayback()
    takeBuffers.clear()
    setTakes([])
    takeIdSeq = 1
    takeFx?.dispose()
    takeFx = null
    void takeCtx?.close().catch(() => undefined)
    takeCtx = null
  }

  function enableMonitor(): void {
    const stream = micManager.getStream()
    if (audioContext === null || fxAudio === null || stream === null) return
    monitorSource?.disconnect()
    // Wet-only: in headphones you already hear yourself — the monitor adds
    // the room, never a dry copy (and never touches the analysis path).
    monitorSource = audioContext.createMediaStreamSource(stream)
    monitorSource.connect(fxAudio.wetInput)
    setMonitorOn(true)
    setMonitorConfirming(false)
    setMonitorFedBack(false)
    trackGlass('glass_monitor_on')
  }

  function playDemo(next: DemoSound): void {
    activeDemo?.stop()
    activeDemo = next
  }

  function stopDemo(): void {
    activeDemo?.stop()
    activeDemo = null
  }

  function teardownAudio(): void {
    stopDemo()
    stopPlaybackAudio()
    disableMonitor()
    recorder?.dispose()
    recorder = null
    fxAudio?.dispose()
    fxAudio = null
    f0?.dispose()
    f0 = null
    micManager.release(MIC_CONSUMER_ID)
    disposeGlassShatter(audioContext)
    void audioContext?.close().catch(() => undefined)
    audioContext = null
  }

  function resetAll(): void {
    if (takeSaveInFlight()) return
    teardownAudio()
    disposeTakes() // a new session is a new glass — old takes go with it
    flowGen++
    releaseReadyGate()
    starting = false
    physics = initialPhysics()
    stopDemo()
    // A new session is a NEW glass — fresh pane, no inherited cracks.
    renderer?.dispose()
    renderer = null
    stageHost = null
    setSession(initialSessionState())
    setPreviewOpen(false)
    setSubPhase('brief')
    setRemaining(0)
    setLive(IDLE_READOUT)
    setMicError(null)
    setMicChecking(false)
    setMicSilent(false)
    setCalRetry(false)
    setMonitorFedBack(false)
    setVisits(null)
    setShareStatus(null)
    setAwaitingReady(false)
    burstSeed = 1
    cardGeneratedSent = false
  }

  /** Mount point shared by the calibrate/sing/playback stages — the renderer
   *  survives phase changes (cracks persist per glass) and moves its canvas.
   *  A GPU failure AT MOUNT (iOS null webgpu context) swaps to the lite
   *  backend in place. */
  function mountStage(host: HTMLElement): void {
    stageHost = host
    if (renderer === null) return
    try {
      renderer.mount(host)
    } catch (err) {
      console.warn('[glass] GPU mount failed — Canvas2D fallback:', err)
      renderer.dispose()
      renderer = null
      void initRenderer({ forceCanvas: true })
    }
  }

  /** Load the renderer stack (lazy chunk; TypeGPU → Canvas2D fallback). */
  async function initRenderer(options?: {
    forceCanvas?: boolean
  }): Promise<void> {
    if (renderer !== null || rendererLoading) return
    rendererLoading = true
    try {
      const { createGlassRenderer } = await import('./renderer/GlassRenderer')
      const created = await createGlassRenderer(options)
      if (cancelled) {
        created.dispose()
        return
      }
      renderer = created
      console.info('[glass] renderer backend:', created.backend)
      if (stageHost !== null) mountStage(stageHost)
    } catch (err) {
      console.warn('[glass] renderer init failed:', err)
    } finally {
      rendererLoading = false
    }
  }

  function applyFxSettings(settings: FxSettings): void {
    setFxSettings(settings)
    fxAudio?.setSettings(settings)
    // The take player mirrors the rack live — sliders stay tweakable while
    // a take replays (one audio path per the design interview).
    takeFx?.setSettings(settings)
  }

  function commitFxSettings(settings: FxSettings): void {
    saveFxSettings(settings)
    trackGlass('glass_fx_change')
  }

  /** Countdown driving `remaining`; aborts when the flow generation moves. */
  async function countdown(seconds: number): Promise<void> {
    const gen = flowGen
    const start = performance.now()
    setRemaining(seconds)
    while (!cancelled && gen === flowGen) {
      const left = seconds - (performance.now() - start) / 1000
      if (left <= 0) break
      setRemaining(left)
      await sleep(100)
    }
    setRemaining(0)
  }

  /** Highest input level over a short probe window. */
  async function probeLevel(ms: number): Promise<number> {
    if (!f0) return 0
    f0.startTask()
    await sleep(ms)
    f0.takeFrames()
    return f0?.maxLevel() ?? 0
  }

  /**
   * Rebuild the audio graph with a fresh AudioContext created AFTER capture
   * is live — the iOS WebKit silent-graph fix (see MirrorApp.rebuildAudio).
   */
  async function rebuildAudio(): Promise<void> {
    const stream = micManager.getStream()
    stopPlaybackAudio()
    disableMonitor()
    fxAudio?.dispose()
    fxAudio = null
    f0?.dispose()
    f0 = null
    disposeGlassShatter(audioContext)
    await audioContext?.close().catch(() => undefined)
    audioContext = new AudioContext()
    if (audioContext.state === 'suspended') {
      await audioContext.resume().catch(() => undefined)
    }
    if (stream) f0 = createF0Stream(audioContext, stream)
    fxAudio = createFxRack(audioContext)
    fxAudio.setSettings(fxSettings())
    await prepareGlassShatter(audioContext)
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
   * Capture from a different input. The wrong-default-mic fix: preview/new
   * origins reset the browser's device choice, and with AGC off a distant
   * or virtual device probes ~0 ("the app cannot hear me").
   */
  async function switchMicDevice(deviceId: string): Promise<void> {
    if (starting || micChecking()) return
    setMicSilent(false)
    setMicChecking(true)
    try {
      await micManager.setPreferredDevice(deviceId === '' ? null : deviceId)
      // setPreferredDevice drops the open handle; re-acquire opens the new
      // device, then the graph + recorder re-wire onto the fresh stream.
      const stream = await micManager.acquire(MIC_CONSUMER_ID)
      recorder?.dispose()
      recorder = createTakeRecorder(stream)
      await rebuildAudio()
      await refreshMicDevices()
      setMicError(null)
    } catch (error) {
      setMicError({ error, at: 'switch' })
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
    if (starting || micChecking()) return
    setMicSilent(false)
    dispatch({ type: 'mic-granted' })
    void runFlow()
  }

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

  /** Mic + AudioContext are created inside this tap handler (iOS Safari). */
  async function start(): Promise<void> {
    if (starting) return
    starting = true
    dispatch({ type: 'start' })
    // Kick the renderer chunk (TypeGPU when available) in parallel with the
    // mic acquisition — both ride the same user gesture.
    void initRenderer()
    try {
      audioContext = new AudioContext()
      if (audioContext.state === 'suspended') await audioContext.resume()
      await prepareGlassShatter(audioContext)
      const stream = await micManager.acquire(MIC_CONSUMER_ID)
      f0 = createF0Stream(audioContext, stream)
      // On-device take recording (progressive enhancement, plan §8) and the
      // FX rack the playback + monitor route through.
      recorder = createTakeRecorder(stream)
      fxAudio = createFxRack(audioContext)
      fxAudio.setSettings(fxSettings())
      trackGlass('glass_mic_granted')
      setMicError(null)
      void refreshMicDevices()
      starting = false
      if (await probeMic()) {
        beginFlow()
      } else {
        setMicSilent(true)
      }
    } catch (error) {
      starting = false
      // Without this every denied attempt leaks an AudioContext and the
      // hardware-context cap eventually blocks 'Try again'.
      teardownAudio()
      trackGlass('glass_mic_denied')
      setMicError({ error, at: 'start' })
      dispatch({ type: 'mic-denied' })
    }
  }

  /** Calibration take: frames only, no physics — the mirror wakes up and
   *  dances to whatever is sung (no target yet). */
  async function recordCalibration(seconds: number): Promise<PitchFrame[]> {
    if (!f0) return []
    const gen = flowGen
    setSubPhase('active')
    stopDemo()
    f0.startTask()
    renderer?.beginTake()
    const start = performance.now()
    while (!cancelled && gen === flowGen) {
      const elapsed = (performance.now() - start) / 1000
      const left = seconds - elapsed
      setRemaining(Math.max(0, left))
      const frame = f0.latestSmoothed()
      const voiced = frame !== null && frame.f0 > 0 && frame.conf >= CONF_MIN
      renderer?.update({
        mode: 'calibrate',
        offCents: voiced ? hzToCents(frame.f0) : null,
        level: normLevel(f0.latestLevel()),
        resonance: 0,
        fatigue: physics.fatigue,
        crackStep: physics.crackStep,
        targetLabel: '',
      })
      if (left <= 0) break
      await sleep(30)
    }
    setRemaining(0)
    if (cancelled || gen !== flowGen) return []
    return f0?.takeFrames() ?? []
  }

  interface RepResult {
    frames: PitchFrame[]
    shattered: boolean
    peakResonance: number
    /** The rep's recorded voice (null: unsupported/failed/shattered). */
    takeBlob: Blob | null
  }

  /**
   * A rep take with the physics ticking live: resonance/fatigue update every
   * ~30 ms from the freshest frame, and the take ends EARLY the moment the
   * shatter condition is met.
   */
  async function recordRep(seconds: number): Promise<RepResult> {
    const target = session().targetMidi
    if (!f0 || target === null)
      return { frames: [], shattered: false, peakResonance: 0, takeBlob: null }
    const gen = flowGen
    setSubPhase('active')
    stopDemo()
    resumeMonitor()
    f0.startTask()
    recorder?.start()
    renderer?.beginTake()
    const start = performance.now()
    let lastTick = start
    let peak = 0
    let runawaySec = 0
    while (!cancelled && gen === flowGen) {
      const now = performance.now()
      const elapsed = (now - start) / 1000
      const left = seconds - elapsed
      setRemaining(Math.max(0, left))
      const dt = Math.min(0.1, (now - lastTick) / 1000)
      lastTick = now
      const frame = f0.latestSmoothed()
      const voiced =
        frame !== null &&
        frame.f0 > 0 &&
        frame.conf >= CONF_MIN &&
        elapsed > 0.1
      const offCents = voiced ? hzToCents(frame.f0) - target * 100 : null
      const rawRms = f0.latestLevel()
      const level = normLevel(rawRms)
      physics = tickPhysics(physics, { offCents, level, dt })
      peak = Math.max(peak, physics.resonance)
      setLive({
        offCents,
        resonance: physics.resonance,
        fatigue: physics.fatigue,
        lockRun: physics.lockRun,
      })
      renderer?.update({
        mode: 'live',
        offCents,
        level,
        resonance: physics.resonance,
        fatigue: physics.fatigue,
        crackStep: physics.crackStep,
        targetLabel: targetLabel(),
      })
      // Feedback guard: sustained near-clipping input while monitoring means
      // speakers are looping into the mic — kill the monitor and say why.
      if (monitorOn()) {
        runawaySec = rawRms > RUNAWAY_RMS ? runawaySec + dt : 0
        if (runawaySec > RUNAWAY_HOLD_SEC) {
          disableMonitor(true)
        }
      }
      if (shatterReady(physics)) {
        // No playback BEAT after the burst (the burst is the payoff), but
        // the winning take is kept for the review strip — with the wait
        // capped so a slow MediaRecorder can never delay the shatter.
        // Freeze analysis on the same instant as the audible performance;
        // MediaRecorder.stop() may need hundreds of milliseconds to flush.
        const winningFrames = f0.takeFrames()
        const winningBlob =
          recorder === null
            ? null
            : await Promise.race([recorder.stop(), sleep(400).then(() => null)])
        return {
          frames: winningFrames,
          shattered: true,
          peakResonance: peak,
          takeBlob: winningBlob,
        }
      }
      if (left <= 0) break
      await sleep(30)
    }
    if (cancelled || gen !== flowGen) {
      recorder?.discard()
      return {
        frames: [],
        shattered: false,
        peakResonance: peak,
        takeBlob: null,
      }
    }
    const frames = f0?.takeFrames() ?? []
    const takeBlob = (await recorder?.stop()) ?? null
    return { frames, shattered: false, peakResonance: peak, takeBlob }
  }

  /**
   * The listen-back beat: the singer's REAL recorded voice plays through the
   * FX rack (echo/reverb/hall — the recorded blob itself stays dry) while
   * the mirror re-dances to the recorded frames in gold. Falls back to the
   * silent contour replay when recording is unsupported or decode fails.
   */
  async function playbackPhase(
    frames: PitchFrame[],
    takeBlob: Blob | null,
  ): Promise<void> {
    const target = session().targetMidi ?? 0
    const gen = flowGen
    const duration = Math.min(
      frames.length > 0 ? frames[frames.length - 1].t : 0,
      GLASS_CONFIG.reps.playbackMaxSeconds,
    )

    // Start the voice — decode path first (sample-accurate, FX-routed),
    // <audio> element through the rack as the Safari-webm fallback.
    pauseMonitor()
    stopPlaybackAudio()
    if (takeBlob !== null && audioContext !== null && fxAudio !== null) {
      try {
        const buffer = await audioContext.decodeAudioData(
          await takeBlob.arrayBuffer(),
        )
        if (cancelled || gen !== flowGen) return
        const source = audioContext.createBufferSource()
        source.buffer = buffer
        source.connect(fxAudio.input)
        source.start(0, 0, duration)
        playbackSource = source
        console.info('[glass] take playback', `${duration.toFixed(1)}s`)
      } catch {
        try {
          playbackUrl = URL.createObjectURL(takeBlob)
          // Local: the take is heard through the rack, never on a TV.
          playbackElement = keepMediaLocal(new Audio(playbackUrl))
          const elementSource =
            audioContext.createMediaElementSource(playbackElement)
          elementSource.connect(fxAudio.input)
          void playbackElement.play().catch(() => undefined)
          console.info('[glass] take playback (element fallback)')
        } catch {
          stopPlaybackAudio() // silent contour replay only
        }
      }
    }

    renderer?.beginTake()
    const start = performance.now()
    let index = 0
    while (!cancelled && gen === flowGen) {
      const elapsed = (performance.now() - start) / 1000
      if (elapsed >= duration) break
      setRemaining(Math.max(0, duration - elapsed))
      while (index < frames.length - 1 && frames[index].t < elapsed) index++
      const frame = frames[index]
      const voiced =
        frame !== undefined && frame.f0 > 0 && frame.conf >= CONF_MIN
      const offCents = voiced ? hzToCents(frame.f0) - target * 100 : null
      setLive((prev) => ({ ...prev, offCents }))
      renderer?.update({
        mode: 'playback',
        offCents,
        level: normLevel(frame?.rms ?? 0),
        resonance: 0,
        fatigue: physics.fatigue,
        crackStep: physics.crackStep,
        targetLabel: targetLabel(),
      })
      await sleep(30)
    }
    stopPlaybackAudio() // the blob is dropped with its take — never persisted
    setRemaining(0)
  }

  function readyGate(gen: number): Promise<void> {
    if (cancelled || gen !== flowGen) return Promise.resolve()
    return new Promise<void>((resolve) => {
      readyResolve = resolve
    })
  }

  async function runFlow(): Promise<void> {
    const gen = ++flowGen
    const alive = (): boolean => !cancelled && gen === flowGen
    physics = initialPhysics()
    setLive(IDLE_READOUT)

    // Calibration, with one reducer-driven retry. The brief PLAYS the siren
    // example (decision 18) — hear what to do, don't just read it.
    while (alive() && session().phase === 'calibrate') {
      setSubPhase('brief')
      setAwaitingReady(true)
      if (audioContext !== null) playDemo(playSirenSweep(audioContext))
      // Wait for the singer to read the instruction + watch the glide demo,
      // then commit with "I'm ready".
      await readyGate(gen)
      if (!alive()) return
      setAwaitingReady(false)
      // A short breath before the glide records — replay the siren so it's
      // fresh right as they start.
      if (audioContext !== null) playDemo(playSirenSweep(audioContext))
      await countdown(CAL_PREP_SEC)
      if (!alive()) return
      const frames = await recordCalibration(
        GLASS_CONFIG.calibration.glideSeconds,
      )
      if (!alive()) return
      const cal = computeTarget(frames)
      const next = dispatch({
        type: 'calibrate-done',
        ok: cal.ok,
        ceilingMidi: cal.ceilingMidi,
        targetMidi: cal.targetMidi,
        fallbackTargetMidi: cal.fallbackTargetMidi,
      })
      if (next.phase === 'calibrate') setCalRetry(true)
    }
    if (!alive()) return
    const announced = session()
    if (announced.phase === 'calibrate-failed') {
      teardownAudio()
      return
    }
    if (announced.phase !== 'announce') return
    trackGlass('glass_calibrate_done')

    // "This glass rings at G4 — your G4." The pane HUMS its note while the
    // announce shows it; waits for the I'm-ready tap.
    if (audioContext !== null && announced.targetMidi !== null) {
      playDemo(playTargetHum(audioContext, midiToHz(announced.targetMidi)))
    }
    await readyGate(gen)
    if (!alive()) return
    dispatch({ type: 'announce-done' })

    // The rep loop — runs until the glass gives way or the singer ends it.
    while (alive() && session().phase === 'sing') {
      const rep = session().rep
      physics = startRep(physics)
      setSubPhase('brief')
      // Before the first rep: an audible sketch of the win — wander, settle
      // on the target, bloom (decision 18).
      if (rep === 1 && audioContext !== null && session().targetMidi !== null) {
        playDemo(
          playApproachAndLock(
            audioContext,
            midiToHz(session().targetMidi ?? 69),
          ),
        )
      }
      await countdown(rep === 1 ? CAL_BRIEF_SEC : REP_BRIEF_SEC)
      if (!alive()) return
      const take = await recordRep(GLASS_CONFIG.reps.singSeconds)
      if (!alive()) return
      const target = session().targetMidi ?? 0
      const metrics = computeRepMetrics(
        take.frames,
        target,
        rep,
        take.peakResonance,
      )
      if (take.shattered) {
        // The drama is earned (§17.3): epicness from the winning lock's
        // cleanliness, the rep it took, and how much fatigue helped.
        const lockMean = lockWindowMeanAbs(take.frames, target)
        const epicness = computeEpicness({
          shatterRep: rep,
          fatigue: physics.fatigue,
          lockMeanAbsCents: lockMean,
        })
        const reduceMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches
        const timeline = computeShatterTimeline(epicness, GLASS_CONFIG, {
          reduceMotion,
        })
        const seed = rep * 7919 + target * 131
        burstSeed = seed
        // Snapshot + burst BEFORE the panel swap so the pane's final frame
        // (ribbon at the lock) is what fractures.
        renderer?.shatter({ epicness, seed })
        if (audioContext !== null) playGlassShatter(audioContext, epicness)
        if (take.takeBlob !== null) {
          void addTake(rep, take.takeBlob, true, metrics, take.frames)
        }
        dispatch({ type: 'shattered', metrics })
        trackGlass('glass_shatter')
        await sleep(timeline.totalSeconds * 1000)
        if (!alive()) return
        dispatch({ type: 'shatter-done' })
        finishRun()
        return
      }
      dispatch({ type: 'sing-done', metrics })
      trackGlass('glass_rep_done')
      if (take.takeBlob !== null) {
        void addTake(rep, take.takeBlob, false, metrics, take.frames)
      }
      await playbackPhase(take.frames, take.takeBlob)
      if (!alive()) return
      dispatch({ type: 'playback-done' })
      trackGlass('glass_playback_done')
      // Clean pane for the rest screen (drop the frozen playback trail).
      renderer?.beginTake()
      // No auto-advance: the singer reviews takes / plays with the room and
      // commits to the next rep with a tap. This is also the natural stop
      // for a silent input — no more infinite reps against a dead mic.
      await readyGate(gen)
      if (!alive()) return
      dispatch({ type: 'gap-done' })
    }
  }

  function finishRun(): void {
    teardownAudio()
    const state = session()
    const last = state.repMetrics[state.repMetrics.length - 1]

    // Cross-visit baseline: honest "since last time" delta, then replace.
    if (state.targetMidi !== null) {
      try {
        const storage = window.localStorage
        const current = {
          targetMidi: state.targetMidi,
          shatterRep: state.shatterRep ?? 0,
          bestLockMs:
            last === undefined ? 0 : Math.round(last.bestLockSec * 1000),
          precisionCents:
            last?.meanAbsCents == null ? null : Math.round(last.meanAbsCents),
        }
        const previous = loadGlassBaseline(storage)
        setVisits(previous === null ? null : { previous, current })
        saveGlassBaseline(storage, current)
      } catch {
        // Storage blocked — no delta, nothing else changes.
      }
    }

    trackGlass('glass_results_view')

    // The results live ON the glass now — the shattered (or cracked-but-
    // standing) pane stays mounted under the results overlay, so the
    // renderer is intentionally kept alive here. resetAll()/onCleanup still
    // dispose it (a new session is a new glass). Clear any frozen ribbon
    // trail (a no-op for the shard burst — that runs its own state).
    renderer?.beginTake()
  }

  /** The singer bails mid-loop: orphan the flow, honest results. */
  function endSession(): void {
    flowGen++
    releaseReadyGate()
    teardownAudio()
    dispatch({ type: 'end-session' })
    finishRun()
  }

  // The coach feeds off a ~30 Hz loop; throttle the visible text so the
  // heading never strobes between phrasings at pitch boundaries. Layout
  // safety is CSS's job (.glass-coach is a fixed-height single line).
  const [coachLine, setCoachLine] = createSignal<CoachLine>(COACH_START)
  let coachChangedAt = 0
  createEffect(() => {
    const line = coachFor(live().offCents, live().resonance)
    const now = performance.now()
    if (!sameCoachLine(line, coachLine()) && now - coachChangedAt >= 400) {
      coachChangedAt = now
      setCoachLine(line)
    }
  })

  const targetLabel = (): string => {
    const midi = session().targetMidi
    return midi === null ? '—' : midiToNoteNameOctave(midi)
  }

  const phase = (): GlassSessionState['phase'] => session().phase

  // What the panels are told, worded as it is read.
  const micErrorLine = (): string | null => {
    const trouble = micError()
    return trouble === null ? null : micTroubleLine(trouble)
  }
  const sinceLine = (): string | null => {
    const both = visits()
    return both === null ? null : formatGlassDelta(both.previous, both.current)
  }
  const shareLine = (): string | null => shareStatus()?.text ?? null

  function buildShatterCard(): HTMLCanvasElement | null {
    const state = session()
    if (state.targetMidi === null) return null
    const last = state.repMetrics[state.repMetrics.length - 1]
    return renderShatterCard(
      {
        targetLabel: midiToNoteNameOctave(state.targetMidi),
        shatterRep: state.shatterRep,
        reps: state.repMetrics.length,
        bestLockSec: last?.bestLockSec ?? 0,
        precisionCents:
          last?.meanAbsCents == null ? null : Math.round(last.meanAbsCents),
        peakResonance: last?.peakResonance ?? 0,
        sinceLine: sinceLine(),
        seed: burstSeed,
      },
      cardFormat(),
    )
  }

  function markCardGenerated(): void {
    if (cardGeneratedSent) return
    cardGeneratedSent = true
    trackGlass('glass_card_generated')
  }

  async function onShareCard(): Promise<void> {
    const card = buildShatterCard()
    if (card === null) return
    markCardGenerated()
    const shattered = session().shatterRep !== null
    const outcome = await shareCard(
      await cardToPngBlob(card),
      datedFilename(shattered ? 'glass-shattered' : 'glass-held'),
      {
        title: GLASS_LANDING.title,
        text: glassShareText(shattered),
      },
    )
    // Closing the sheet without sending is neither a share nor a save —
    // don't count it (card_shared feeds a live Ads conversion) and don't
    // claim anything in the status line.
    if (outcome === 'dismissed') return
    trackGlass('glass_card_shared')
    setShareStatus(shareOutcomeStatus(outcome))
  }

  async function onCopyCard(): Promise<void> {
    const card = buildShatterCard()
    if (card === null) return
    markCardGenerated()
    const outcome = await copyCardToClipboard(cardToPngBlob(card))
    if (outcome === 'copied') trackGlass('glass_card_shared')
    setShareStatus(copyOutcomeStatus(outcome))
  }

  function guardTakeSaveNavigation(event: MouseEvent): void {
    if (!takeSaveInFlight()) return
    event.preventDefault()
  }

  return (
    <div class="glass-shell">
      <div class="glass-cosmos" aria-hidden="true" />

      <main class="glass-main">
        <Show when={phase() === 'idle' && !previewOpen()}>
          <Landing
            onStart={() => void start()}
            onHowItWorks={() => setPreviewOpen(true)}
          />
        </Show>

        <Show when={phase() === 'idle' && previewOpen()}>
          <HowItWillWork
            onStart={() => {
              setPreviewOpen(false)
              void start()
            }}
            onBack={() => setPreviewOpen(false)}
          />
        </Show>

        <Show when={phase() === 'mic' || phase() === 'mic-denied'}>
          <MicPanel
            error={micErrorLine()}
            checking={micChecking()}
            silent={micSilent()}
            level={() => f0?.latestLevel() ?? 0}
            devices={micDevices()}
            activeId={activeMicId()}
            activeLabel={activeMicLabel()}
            onSelectDevice={(id) => void switchMicDevice(id)}
            onRetry={() => void start()}
            onTestAgain={() => void retryMicCheck()}
            onContinueAnyway={() => beginFlow()}
            onStartOver={() => resetAll()}
          />
        </Show>

        <Show when={phase() === 'calibrate'}>
          <section class="glass-panel glass-panel-wide glass-panel-clear">
            <h2>{GLASS_ROOM.ceilingTitle}</h2>
            <p>{GLASS_ROOM.ceilingHow}</p>
            <Show when={calRetry()}>
              <p class="glass-dim">{GLASS_ROOM.glideAgain}</p>
            </Show>
            <Show
              when={subPhase() === 'active'}
              fallback={
                <div class="glass-glide-brief">
                  <GlideDemo />
                  <Show
                    when={awaitingReady()}
                    fallback={
                      <div class="glass-countdown glass-countdown-sm">
                        {Math.ceil(remaining())}
                      </div>
                    }
                  >
                    <button
                      class="glass-cta"
                      ref={(el) => {
                        requestAnimationFrame(() =>
                          el.focus({ preventScroll: true }),
                        )
                      }}
                      onClick={() => {
                        setAwaitingReady(false)
                        releaseReadyGate()
                      }}
                    >
                      {GLASS_ROOM.ready}
                    </button>
                  </Show>
                </div>
              }
            >
              <div class="glass-stage" ref={(el) => mountStage(el)} />
              <LiveNote latest={() => f0?.latest() ?? null} />
              <LevelBar level={() => f0?.latestLevel() ?? 0} />
              <TimeBar
                remaining={remaining()}
                total={GLASS_CONFIG.calibration.glideSeconds}
              />
            </Show>
          </section>
        </Show>

        <Show when={phase() === 'calibrate-failed'}>
          <section class="glass-panel">
            <h2>{GLASS_ROOM.unheardTitle}</h2>
            <p class="glass-dim">{GLASS_ROOM.unheardWays}</p>
            <div class="glass-actions">
              <button class="glass-cta" onClick={() => resetAll()}>
                {GLASS_ROOM.startOver}
              </button>
            </div>
          </section>
        </Show>

        <Show when={phase() === 'announce'}>
          <section class="glass-panel">
            <p class="glass-dim glass-announce-eyebrow">
              {session().usedFallback
                ? GLASS_ROOM.mapped({ ringsAt: GLASS_ROOM.ringsAt })
                : GLASS_ROOM.ringsAt}
            </p>
            <div class="glass-note-hero">{targetLabel()}</div>
            <p>{GLASS_ROOM.pour}</p>
            <div class="glass-actions">
              <button class="glass-cta" onClick={() => releaseReadyGate()}>
                {GLASS_ROOM.ready}
              </button>
            </div>
          </section>
        </Show>

        <Show when={phase() === 'sing'}>
          <section class="glass-panel glass-panel-wide glass-panel-clear">
            <TrustInfo />
            <div class="glass-progress">
              {withSlots(GLASS_ROOM.rep(slots('n')), {
                n: () => session().rep,
              })}
            </div>
            <h2 class="glass-coach">
              {coachText(subPhase() === 'active' ? coachLine() : COACH_START)}
            </h2>
            {/* One line that SWAPS (never appends) — growing text would
                reflow the stage below it on phones. */}
            <p class="glass-dim glass-subline">
              {session().rep > GLASS_CONFIG.reps.restNudgeAfterReps
                ? GLASS_ROOM.rest
                : GLASS_ROOM.reach({ note: targetLabel() })}
            </p>
            <Show
              when={subPhase() === 'active'}
              fallback={
                <div class="glass-countdown">{Math.ceil(remaining())}</div>
              }
            >
              <div class="glass-stagegrid">
                {/* The left rail: FX card with the takes DIRECTLY beneath
                    it (one grid child — a separate child would land below
                    the tall stage's row instead). */}
                <div class="glass-rail">
                  <FxRackPanel
                    settings={fxSettings()}
                    onChange={(next) => applyFxSettings(next)}
                    onCommit={(next) => commitFxSettings(next)}
                    showMonitor={true}
                    monitorOn={monitorOn()}
                    monitorConfirming={monitorConfirming()}
                    monitorFedBack={monitorFedBack()}
                    onMonitorToggle={() => {
                      if (monitorOn()) disableMonitor()
                      else setMonitorConfirming(true)
                    }}
                    onMonitorConfirm={() => enableMonitor()}
                    onMonitorCancel={() => setMonitorConfirming(false)}
                  />
                  <TakeStrip
                    takes={takes()}
                    playingId={playingTakeId()}
                    progress={takeProgress()}
                    disabled={subPhase() === 'active'}
                    onToggle={toggleTake}
                    onKeep={keepTake}
                    onRemove={removeTake}
                  />
                </div>
                <div>
                  <div class="glass-stage" ref={(el) => mountStage(el)} />
                  <Chips live={live()} rep={session().rep} />
                  <TimeBar
                    remaining={remaining()}
                    total={GLASS_CONFIG.reps.singSeconds}
                  />
                </div>
              </div>
            </Show>
            <button class="glass-textbtn" onClick={() => endSession()}>
              {GLASS_ROOM.endSession}
            </button>
          </section>
        </Show>

        <Show when={phase() === 'playback'}>
          <section class="glass-panel glass-panel-wide glass-panel-clear">
            <TrustInfo />
            <h2>{GLASS_ROOM.heardTitle}</h2>
            <p class="glass-dim glass-subline">{GLASS_ROOM.heardHow}</p>
            <div class="glass-stagegrid">
              <div class="glass-rail">
                <FxRackPanel
                  settings={fxSettings()}
                  onChange={(next) => applyFxSettings(next)}
                  onCommit={(next) => commitFxSettings(next)}
                  showMonitor={false}
                  monitorOn={false}
                  monitorConfirming={false}
                  monitorFedBack={false}
                  onMonitorToggle={() => undefined}
                  onMonitorConfirm={() => undefined}
                  onMonitorCancel={() => undefined}
                />
                <TakeStrip
                  takes={takes()}
                  playingId={playingTakeId()}
                  progress={takeProgress()}
                  disabled={false}
                  onToggle={toggleTake}
                  onKeep={keepTake}
                  onRemove={removeTake}
                />
              </div>
              <div>
                <div class="glass-stage" ref={(el) => mountStage(el)} />
                <TimeBar
                  remaining={remaining()}
                  total={GLASS_CONFIG.reps.playbackMaxSeconds}
                />
              </div>
            </div>
            <button class="glass-textbtn" onClick={() => endSession()}>
              {GLASS_ROOM.endSession}
            </button>
          </section>
        </Show>

        <Show when={phase() === 'gap'}>
          {/* The between-reps rest: NO auto-advance. Review takes, shape the
              room, study the cracked pane — the next rep starts on a tap. */}
          <section class="glass-panel glass-panel-wide glass-panel-clear">
            <TrustInfo />
            <h2>{GLASS_ROOM.gapTitle}</h2>
            <p class="glass-dim glass-subline">{GLASS_ROOM.gapHow}</p>
            <div class="glass-stagegrid">
              <div class="glass-rail">
                <FxRackPanel
                  settings={fxSettings()}
                  onChange={(next) => applyFxSettings(next)}
                  onCommit={(next) => commitFxSettings(next)}
                  showMonitor={false}
                  monitorOn={false}
                  monitorConfirming={false}
                  monitorFedBack={false}
                  onMonitorToggle={() => undefined}
                  onMonitorConfirm={() => undefined}
                  onMonitorCancel={() => undefined}
                />
                <TakeStrip
                  takes={takes()}
                  playingId={playingTakeId()}
                  progress={takeProgress()}
                  disabled={false}
                  onToggle={toggleTake}
                  onKeep={keepTake}
                  onRemove={removeTake}
                />
              </div>
              <div>
                <div class="glass-stage" ref={(el) => mountStage(el)} />
                <div class="glass-actions">
                  <button class="glass-cta" onClick={() => releaseReadyGate()}>
                    {GLASS_ROOM.singAgain}
                  </button>
                </div>
              </div>
            </div>
            <button class="glass-textbtn" onClick={() => endSession()}>
              {GLASS_ROOM.endSession}
            </button>
          </section>
        </Show>

        <Show when={phase() === 'shatter'}>
          {/* The burst plays in the stage — the renderer animates
              autonomously from the shatter() call until results. */}
          <section
            class="glass-panel glass-panel-wide glass-panel-clear"
            data-shatter
          >
            <div class="glass-stage" ref={(el) => mountStage(el)} />
          </section>
        </Show>

        <Show when={phase() === 'results'}>
          {/* Results live ON the glass: the shattered (or cracked) pane
              stays on stage with the numbers overlaid, the room + takes in
              the rail — same screen, mirror-style, not a separate page. */}
          <section class="glass-panel glass-panel-wide glass-panel-clear">
            <TrustInfo />
            <div class="glass-stagegrid">
              <div class="glass-rail">
                <FxRackPanel
                  settings={fxSettings()}
                  onChange={(next) => applyFxSettings(next)}
                  onCommit={(next) => commitFxSettings(next)}
                  showMonitor={false}
                  monitorOn={false}
                  monitorConfirming={false}
                  monitorFedBack={false}
                  onMonitorToggle={() => undefined}
                  onMonitorConfirm={() => undefined}
                  onMonitorCancel={() => undefined}
                />
                <TakeStrip
                  takes={takes()}
                  playingId={playingTakeId()}
                  progress={takeProgress()}
                  disabled={false}
                  onToggle={toggleTake}
                  onKeep={keepTake}
                  onRemove={removeTake}
                />
              </div>
              <div class="glass-stage-wrap">
                <div class="glass-stage" ref={(el) => mountStage(el)} />
                <ResultsPanel
                  session={session()}
                  fatigue={physics.fatigue}
                  saveInFlight={takeSaveInFlight()}
                  sinceLine={sinceLine()}
                  shareStatus={shareLine()}
                  storyFormat={cardFormat() === 'story'}
                  onToggleFormat={() =>
                    setCardFormat((f) => (f === 'story' ? 'square' : 'story'))
                  }
                  onShare={() => void onShareCard()}
                  onCopy={() => void onCopyCard()}
                  onAgain={() => resetAll()}
                />
              </div>
            </div>
          </section>
        </Show>
      </main>

      <footer class="glass-foot">
        <a
          class="glass-foot-link glass-foot-typegpu"
          href="https://docs.swmansion.com/TypeGPU/"
          target="_blank"
          rel="noopener"
        >
          {GLASS_ROOM.poweredBy}
        </a>
        <span class="glass-foot-sep" aria-hidden="true">
          ·
        </span>
        <BusyLink
          class="glass-foot-link"
          href="/mirror"
          busyLabel={GLASS_ROOM.opening('mirror')}
          aria-disabled={takeSaveInFlight()}
          onClick={guardTakeSaveNavigation}
        >
          Voice Mirror
        </BusyLink>
        <span class="glass-foot-sep" aria-hidden="true">
          ·
        </span>
        <BusyLink
          class="glass-foot-link"
          href="/karaoke-night"
          busyLabel={GLASS_ROOM.opening('karaoke')}
          aria-disabled={takeSaveInFlight()}
          onClick={guardTakeSaveNavigation}
        >
          Karaoke Night
        </BusyLink>
      </footer>
      {/* An ad landing page with no route to Settings: the imprint has to
          be reachable from here (E-Commerce Directive Art. 5). */}
      <LegalLinks class="glass-legal" languages={phase() === 'idle'} />
    </div>
  )
}
