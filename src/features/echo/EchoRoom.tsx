// ============================================================
// EchoRoom: Merc sings a phrase, the singer sings it back, stars light
// ============================================================
//
// The premium Echo (design: DESIGN-echo.md, storyboard 01-echo; art:
// ART-FIDELITY.md 3). One room over a painted night sky:
//
//   intro     the empty sky, Merc on the ridge, his line, the mic button
//   call      Merc sings the phrase; a ring fades in on each of his notes
//   response  "Your turn": each note the singer lands lights its star, and
//             the ribbon draws the voice from the last star to the note
//             being sung
//   between   the phrase's constellation, and Merc's one line about it
//   result    the five constellations over the lit town, "17 of 20" notes
//             on pitch, Again and Done
//
// Drawn full-bleed (the shell's premium-rooms.ts, D1): the sky runs under
// the status bar and the floating bar, and the room keeps its controls
// clear of them by the shell's --pushed-top and --pushed-bottom. The head's
// heights are CSS custom properties (EchoRoom.module.css), read here once a
// resize, so the sky's stars always stay under the chip and the result.
//
// The sky is EchoSky (the plates, the take's clouds, rings, stars and
// lines, the celebration star), the voice EchoRibbon and Merc the room
// kit's MercView on the ridge (EchoMerc). The page around the sky is the
// room kit's shell (RoomShell.tsx): the chip, the result, Merc's line, the
// mic, the level and "?". This room brings its world, its words, its
// stylesheet and its test ids, the result's accuracy line, and "Hear it
// again", which only Echo has.
//
// "How it works" (demo/) plays over the same room: Merc sings the phrase
// and sings it back twice through the room's own engine, not like this and
// like this, with the demo kit's layer, cards and take pill over it. A
// first visit opens on it, and the "?" in the bar plays it again.
//
// In the Warm-up (`routine`, room-kit routine-stop.ts) a run is three
// phrases (WARM_UP_PHRASES), kept in the history but never as a best, and
// the shell holds the result until the celebration has settled.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, on, Show, untrack } from 'solid-js'
import { Volume2 } from '@/components/icons'
import { MercView } from '@/components/room-kit/MercView'
import type { MicState } from '@/components/room-kit/mic-state'
import { micLabel as labelFor } from '@/components/room-kit/mic-state'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { createMeasure, cssPx } from '@/components/room-kit/room-measure'
import { ResultCard } from '@/components/room-kit/RoomHeader'
import { createRoomShell, RoomShell, ShellBarEnd, ShellBubble, ShellDock, ShellHead, ShellSkip, } from '@/components/room-kit/RoomShell'
import surface from '@/components/room-kit/RoomSurface.module.css'
import type { RoutineStop } from '@/components/room-kit/routine-stop'
import { routineRun } from '@/components/room-kit/routine-stop'
import { EXERCISE_ECHO_STARS } from '@/lib/domain/exercise-contracts'
import { aimEchoTip } from './demo/tip-targets'
import { useEchoDemo } from './demo/useEchoDemo'
import { ECHO } from './echo.messages'
import type { CityLightState } from './echo-art'
import { CELEBRATION } from './echo-celebration'
import type { EchoController, EchoSummary } from './echo-controller-contract'
import { WARM_UP_PHRASES } from './echo-controller-contract'
import { echoMicState, isLastPhrase } from './echo-machine'
import type { CloudState } from './EchoClouds'
import { EchoLevel } from './EchoLevel'
import { EchoMerc, mercBox } from './EchoMerc'
import type { EchoRibbonApi } from './EchoRibbon'
import { EchoRibbon, RIBBON_REFERENCE_W } from './EchoRibbon'
import styles from './EchoRoom.module.css'
import { EchoSky } from './EchoSky'
import type { SkyLayout } from './sky-layout'
import { inPhrase, layoutSky } from './sky-layout'
import { useEchoController } from './useEchoController'
import type { VoicePoint } from './voice-path'

export interface EchoRoomProps {
  /** Leave the room (Done). */
  onDone: () => void
  /**
   * The run, when it is not the room's own: the dev fixtures' pinned
   * frames (fixture/EchoRoomFixture.tsx). Read once. A room on another's
   * run has no demo.
   */
  controller?: EchoController
  /** No animation at all (the fixtures). */
  still?: boolean
  /** The sky's plate has settled (the fixtures wait for it). */
  onSettled?: () => void
  /**
   * A stop of the Warm-up (room-kit routine-stop.ts): the room in warm-up
   * mode, three phrases started from the stop's note when it keeps none of
   * its own, and its demo never starting by itself. Read once.
   */
  routine?: RoutineStop
}

/** The ribbon's band, plate v: the voice never goes outside it (voiceV). */
const RIBBON_BAND_V = [0.2, 0.5] as const
/** Merc's bubble sits this far down his canvas: just over his head. */
const BUBBLE_OVER_MERC = 0.3

/** The room's box and the head's clearances, px. */
interface RoomBox {
  readonly width: number
  readonly height: number
  readonly top: number
  readonly chipClear: number
  readonly resultClear: number
  /** Two lines of Merc's words under the name (RoomHeader.module.css). */
  readonly say?: { readonly top: number; readonly bottom: number }
}

/** "17 of 20": the result's big number counts the lit stars. */
export function landedText(summary: EchoSummary): string {
  return ECHO.landedOf(summary.notes, { landed: summary.landed })
}

/**
 * The line under "notes on pitch": the accuracy, and at Pro the timing.
 * `said` is the same as a sentence, as a screen reader hears it.
 */
function detailOf(summary: EchoSummary, said: boolean): string | null {
  const { inTime, notes } = summary
  const accuracy =
    summary.accuracy === null ? null : Math.round(summary.accuracy)
  if (accuracy !== null && inTime !== null) {
    const both = said ? ECHO.accuracyInTimeSaid : ECHO.accuracyInTime
    return both(notes, { accuracy, inTime })
  }
  if (accuracy !== null) {
    return said ? ECHO.accuracySaid({ accuracy }) : ECHO.accuracy({ accuracy })
  }
  if (inTime !== null) {
    return (said ? ECHO.inTimeSaid : ECHO.inTime)(notes, { inTime })
  }
  return null
}

/** The line under "notes on pitch": the accuracy, and at Pro the timing. */
export function resultDetail(summary: EchoSummary): string | null {
  return detailOf(summary, false)
}

export function EchoRoom(props: EchoRoomProps): JSX.Element {
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const stop = props.routine
  // eslint-disable-next-line solid/reactivity -- read once, as documented
  const own = props.controller === undefined
  const room =
    // eslint-disable-next-line solid/reactivity -- read once, as documented
    props.controller ??
    useEchoController(
      stop === undefined
        ? {}
        : { ...routineRun(stop), phrases: WARM_UP_PHRASES },
    )
  const demo = own ? useEchoDemo(room, { autoPlay: stop === undefined }) : null
  const shell = createRoomShell({
    ids: 'echo',
    styles,
    run: room,
    demo,
    routine:
      stop === undefined
        ? null
        : {
            stop,
            // The celebration has settled into its idle by then.
            settleMs: CELEBRATION.timing.idleFromMs,
            result: () => {
              const summary = room.summary()
              return summary === null
                ? null
                : {
                    id: EXERCISE_ECHO_STARS,
                    line: ECHO.stopLine(summary.notes, {
                      landed: summary.landed,
                    }),
                    settledNote: room.settledNote(),
                  }
            },
          },
  })
  const phase = shell.phase
  let rootEl: HTMLDivElement | undefined
  const box = createMeasure(
    () => rootEl,
    (el): RoomBox => {
      const style = window.getComputedStyle(el)
      const top = Number.parseFloat(style.paddingTop) || 0
      const say = top + cssPx(style, '--room-say-top')
      const lines = cssPx(style, '--room-say-lines')
      return {
        width: el.clientWidth,
        height: el.clientHeight,
        top,
        chipClear: top + cssPx(style, '--echo-chip-clear'),
        resultClear: top + cssPx(style, '--echo-result-clear'),
        // Beside the sky, on a phone on its side: none of it to keep clear.
        say: lines === 0 ? undefined : { top: say, bottom: say + lines },
      }
    },
  )

  const layout = createMemo((): SkyLayout | null => {
    const b = box()
    if (b === null || b.width <= 0 || b.height <= 0) return null
    return layoutSky({
      width: b.width,
      height: b.height,
      edgeClear: b.top,
      chipClear: b.chipClear,
      resultClear: b.resultClear,
      say: b.say,
    })
  })

  // ── The voice ──────────────────────────────────────────────
  let ribbon: EchoRibbonApi | null = null
  let lastPoints: readonly VoicePoint[] | null = null
  /** The ribbon's widths: the storyboard's at its width, scaled with the sky. */
  const ribbonScale = (l: SkyLayout): number =>
    (l.unit / RIBBON_REFERENCE_W) * l.k
  const ribbonBox = (l: SkyLayout) => {
    const top = inPhrase(l, { u: 0.5, v: RIBBON_BAND_V[0] }).y
    const bottom = inPhrase(l, { u: 0.5, v: RIBBON_BAND_V[1] }).y
    return { left: 0, top, width: l.width, height: Math.max(1, bottom - top) }
  }
  const drawVoice = (points: readonly VoicePoint[] | null): void => {
    lastPoints = points
    const l = untrack(layout)
    if (ribbon === null || l === null) return
    if (points === null || points.length < 2) {
      ribbon.draw(null)
      return
    }
    ribbon.draw({
      points: points.map((p) => ({ ...inPhrase(l, p), filling: p.filling })),
      scale: ribbonScale(l),
    })
  }
  room.drawVoice(drawVoice)
  // A new size redraws the voice where the sky now puts it.
  createEffect(on(layout, () => drawVoice(lastPoints), { defer: true }))

  // ── Merc and his bubble ────────────────────────────────────
  const merc = createMemo(() => {
    const l = layout()
    return l === null ? null : mercBox(l)
  })
  const bubbleBottom = (): number => {
    const l = layout()
    const m = merc()
    if (l === null || m === null) return 0
    return l.height - (m.top + m.size * BUBBLE_OVER_MERC)
  }
  const running = (): boolean =>
    phase() === 'call' || phase() === 'response' || phase() === 'between'
  /**
   * The take's clouds (art round 3): loaded once the run starts, up from the
   * first response on (the first call is the storyboard's intro, whose dim
   * clouds are the plate's own), gone at the result and back at the intro.
   */
  const clouds = (): CloudState => {
    const { phase: now, phrase } = room.state()
    // The demo: screen 3's clouds through the take not to copy, a take's
    // through the one to copy; none at its result, its start or its end.
    const take = demo?.take() ?? null
    if (room.script.active()) {
      return {
        present: take !== null,
        on: take !== null && now !== 'result',
        look: take === 'off' ? 'demo-off' : 'mid-take',
      }
    }
    return {
      present: now === 'starting' || now === 'settle' || running(),
      on:
        now === 'response' ||
        now === 'between' ||
        (now === 'call' && phrase > 0),
    }
  }
  /**
   * The town's city light (art round 5): the intro's while the take's
   * clouds are down, the clouds' own state's with them (the demo's first
   * take has screen 3's), none at the result (its plate lights the town
   * its own way).
   */
  const cityLight = (): CityLightState | null => {
    if (phase() === 'result') return null
    const sky = clouds()
    return sky.on ? (sky.look ?? 'mid-take') : 'intro'
  }
  /** Merc's line shows but while the singer sings the phrase back. */
  const showLine = (): boolean =>
    room.line() !== '' &&
    phase() !== 'response' &&
    phase() !== 'blocked' &&
    shell.take() === null
  const showLevel = (): boolean =>
    !room.script.active() &&
    (phase() === 'intro' || phase() === 'result' || phase() === 'blocked')

  /**
   * What a screen reader hears, from one polite region there from the
   * start: the chip while the phrase is sung back, the result and Merc's
   * line at the result, his line otherwise.
   */
  const said = (): string => {
    // The demo speaks for itself (its layer's region).
    if (shell.busy() || room.script.active()) return ''
    if (phase() === 'response') return room.chip() ?? ''
    const summary = phase() === 'result' ? room.summary() : null
    if (summary === null) return room.line()
    const { landed, notes } = summary
    const parts = [ECHO.landedSaid(notes, { landed })]
    const detail = detailOf(summary, true)
    if (detail !== null) parts.push(detail)
    return [...parts, room.line()].join(' ')
  }

  /** The mic: ready, waiting through Merc's call, or hearing the reply. */
  const micState = (): MicState =>
    echoMicState(room.state().phase, room.script.active())

  const micLabel = (): string => {
    if (room.script.active()) return ECHO.start
    if (phase() === 'starting') return ROOM_KIT.micOpening
    if (phase() === 'settle') return ROOM_KIT.micSettle
    if (phase() === 'between' && isLastPhrase(room.state())) {
      return ROOM_KIT.micResult
    }
    return labelFor(micState(), ECHO.start)
  }

  return (
    <RoomShell
      shell={shell}
      ref={(el) => (rootEl = el)}
      class={`${styles.room} ${surface.surface} mp-dark-stage`}
      testId="echo-room"
      said={said()}
      aim={(tip, layer) => aimEchoTip(tip.target, layer)}
    >
      <Show when={layout()}>
        {(l) => (
          <EchoSky
            layout={l()}
            scene={room.scene()}
            still={props.still === true}
            onPlateSettled={() => props.onSettled?.()}
            clouds={clouds()}
            cityLight={cityLight()}
            ribbon={
              <EchoRibbon
                box={ribbonBox(l())}
                scale={ribbonScale(l())}
                onReady={(api) => {
                  ribbon = api
                  drawVoice(lastPoints)
                }}
              />
            }
          >
            <Show when={merc()}>
              {(m) => (
                <EchoMerc box={m()}>
                  <MercView
                    state={room.mercState}
                    voice={room.mercVoice}
                    sparkles="right"
                    testId="echo-merc"
                  />
                </EchoMerc>
              )}
            </Show>
          </EchoSky>
        )}
      </Show>

      <ShellHead shell={shell} summary={room.summary} chip={room.chip()}>
        {(summary) => (
          <div class={styles.result}>
            <ResultCard
              value={landedText(summary())}
              detail={ECHO.notesOnPitch}
              testId="echo-result"
              detailTestId="echo-result-label"
            />
            <Show when={resultDetail(summary())}>
              {(detail) => (
                <p class={styles.detail} data-testid="echo-result-detail">
                  {detail()}
                </p>
              )}
            </Show>
          </div>
        )}
      </ShellHead>

      <ShellBarEnd
        shell={shell}
        showLevel={showLevel()}
        level={<EchoLevel />}
      />
      {/* The demo's closing score takes Skip's corner on a small phone, a
          moment before the end card comes by itself. */}
      <Show when={phase() !== 'result'}>
        <ShellSkip shell={shell} />
      </Show>
      <Show when={room.canReplay()}>
        <button
          type="button"
          class={styles.replay}
          onClick={() => room.replay()}
          aria-label={ECHO.hearAgain}
          data-testid="echo-replay"
        >
          <Volume2 />
        </button>
      </Show>

      <ShellBubble
        shell={shell}
        show={showLine()}
        line={room.line()}
        bottom={bubbleBottom()}
      />

      <ShellDock
        shell={shell}
        onDone={() => props.onDone()}
        mic={micState()}
        micLabel={micLabel()}
        still={props.still}
      />
    </RoomShell>
  )
}
