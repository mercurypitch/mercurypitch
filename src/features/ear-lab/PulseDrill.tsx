// ============================================================
// PulseDrill — rhythm dictation: a bar of onsets, tapped back.
//
// A count-in, the call, and then everything stops. The bar is the
// player's and nothing runs in it — no click, no lamp — until their
// first tap starts it; that tap stands for the call's first onset,
// exactly on time, and the rest is judged by its distance from the
// anchor (`anchored-take.ts`). From the tap the beat ticks softly
// under the bar and a progress line fills left to right. The pad is
// live before the call ends, every tap answers with a tick in the
// room's voice, and Space taps as well as the pointer. Patterns above
// the middle of the bank cross the barline, so the faster
// subdivisions come with air around them rather than squeezed in.
//
// Rated like the other button drills (useIdentificationController):
// the item is the pattern, the "answer" is whether the take met it.
// The reading on the bench is the finest subdivision the rating
// clears, a note value rather than a percent.
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createSignal, onMount, Show, untrack } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import type { EarBankItem } from '@/lib/ear/banks'
import { PULSE_BANK } from '@/lib/ear/banks'
import { findIdentificationDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { isProvisional, PROVISIONAL_ATTEMPTS } from '@/lib/ear/elo'
import type { Subdivision } from '@/lib/ear/rhythm-take'
import { anchorTaps, barBeats, clearedSubdivision, finestSubdivision, toleranceFor, } from '@/lib/ear/rhythm-take'
import { createTapLedger } from '@/lib/ear/tap-input'
import { PULSE_TIMING } from '@/lib/ear/timing'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import { micLatencyMs } from '@/stores/mic-latency-store'
import type { AnchoredTake } from './anchored-take'
import { startAnchoredTake } from './anchored-take'
import type { ScheduledClick } from './click-synth'
import { scheduleClick } from './click-synth'
import { IconPlay } from './ear-icons'
import { useEarRoom } from './ear-room-context'
import { EAR_STAGE } from './ear-stage.messages'
import { ConsoleNote, EndPlate, OutcomeDots, PlateBadge, PlateDelta, PlateLine, PlayPad, TapPad, } from './EarStage'
import { IDENTIFICATION_DRILL } from './identification-drill.messages'
import { PULSE_DRILL } from './pulse-drill.messages'
import { useLastCall } from './reveal-pacing'
import { RHYTHM_DRILLS } from './rhythm-drills.messages'
import { rhythmPlateLines, takeVerdict } from './rhythm-lines'
import type { DrumBar, DrumReveal } from './RhythmDrum'
import { RhythmDrum } from './RhythmDrum'
import type { RatingPlate, StageRoom } from './stage-room'
import { identificationBeat, takeRoomStart } from './stage-room'
import { EarStage } from './stage-switch'
import type { IdentificationTrial } from './use-identification-controller'
import { useIdentificationController } from './use-identification-controller'

const MISS = 'miss'

export function PulseDrill(props: { onBack: () => void }): JSX.Element {
  const { audioEngine } = useEngines()
  const room = useEarRoom()
  const drill = findIdentificationDrill('pulse')
  if (!drill) throw new Error('pulse drill missing from catalogue')

  const [bar, setBar] = createSignal<DrumBar>(null)
  const [beat, setBeat] = createSignal(0)
  const [beats, setBeats] = createSignal(4)
  const [take, setTake] = createSignal<DrumReveal | null>(null)
  const [begun, setBegun] = createSignal(true)
  const [tapCount, setTapCount] = createSignal(0)
  /** Null until the tap that starts the bar; then where the anchor
   *  stood in it and how long the bar has left, for the drum's fill. */
  const [barRun, setBarRun] = createSignal<{
    from: number
    durationMs: number
  } | null>(null)
  /** The grid the pattern sits on. Pulse dictates, so the guides
   *  only go up at the reveal: before it they would say how fine
   *  the pattern is, which is half of what the ear is asked for. */
  const [grid, setGrid] = createSignal<Subdivision | null>(null)
  /** The take's taps in beats, so they land under the score as
   *  they happen rather than only at the reveal. */
  const [liveTaps, setLiveTaps] = createSignal<readonly number[]>([])
  const ledger = createTapLedger({ latencyMs: micLatencyMs })
  const raw = () => micLatencyMs() <= 0

  let scheduled: ScheduledClick[] = []
  let timers: Array<ReturnType<typeof setTimeout>> = []
  let trialCancelled = false
  /** Bumped by every silencing. A call or a replay still waiting on the
   *  audio engine when it comes (the room closed, the run stopped, the
   *  sound taken away) sounds nothing once the engine is ready. */
  let silenced = 0
  let takeHandle: AnchoredTake | null = null
  /** The round's first onset, in ms: the place a take is anchored
   *  on, and so what turns the ledger's taps into beats. */
  let firstOnsetMs = 0

  const period = PULSE_TIMING.periodMs
  const countMs = PULSE_TIMING.beats * period

  /** Silence the clicks and lamps in flight, and nothing else: a replay
   *  at the reveal leaves the take and the reveal on the drum. */
  function stopSounds(): void {
    for (const timer of timers) clearTimeout(timer)
    timers = []
    for (const click of scheduled) click.cancel()
    scheduled = []
  }

  function cancelAudio(): void {
    silenced += 1
    trialCancelled = true
    stopSounds()
    takeHandle?.cancel()
    takeHandle = null
    ledger.disarm()
    setBar(null)
    setBeat(0)
    setBarRun(null)
    setGrid(null)
    setLiveTaps([])
  }

  /** A replay at the reveal silenced, its lamps out with it: the take
   *  and the reveal stay on the drum. */
  function silenceReplay(): void {
    silenced += 1
    stopSounds()
    setBar(null)
    setBeat(0)
  }

  const later = (ms: number, fn: () => void) => {
    timers.push(
      setTimeout(() => {
        if (!trialCancelled) fn()
      }, ms),
    )
  }

  function makeTrial(item: EarBankItem): IdentificationTrial {
    const onsetsMs = item.payload.map((b) => b * period)
    const patternBeats = barBeats(item.payload)
    const barMs = patternBeats * period
    const toleranceMs = toleranceFor(item)
    /** The count-in and the call from `start`, with their lamps: the
     *  count-in keeps the beat; the call bar carries only its onsets, so
     *  the pattern is heard and not counted along. */
    const soundCall = (ctx: AudioContext, start: number, level: number) => {
      const soft = { voice: 'soft' as const, gainLevel: level * 0.6 }
      const call = { voice: room.clickVoice(), gainLevel: level }
      const s = period / 1000
      for (let k = 0; k < PULSE_TIMING.beats; k++) {
        scheduled.push(scheduleClick(ctx, start + k * s, soft))
        later(PULSE_TIMING.leadS * 1000 + k * period, () => {
          setBar('count')
          setBeat(k + 1)
        })
      }
      for (const onset of onsetsMs) {
        scheduled.push(
          scheduleClick(ctx, start + countMs / 1000 + onset / 1000, call),
        )
      }
      for (let k = 0; k < patternBeats; k++) {
        later(PULSE_TIMING.leadS * 1000 + countMs + k * period, () => {
          setBar('call')
          setBeat(k + 1)
        })
      }
    }
    return {
      expectedId: item.itemId,
      play: async () => {
        const asked = silenced
        await audioEngine.init()
        await audioEngine.resume()
        const ctx = audioEngine.getAudioContext()
        if (!ctx || asked !== silenced) return
        cancelAudio()
        trialCancelled = false
        setTake(null)
        setBegun(true)
        setTapCount(0)
        setBarRun(null)
        setBeats(patternBeats)
        setGrid(null)
        setLiveTaps([])
        firstOnsetMs = onsetsMs[0] ?? 0

        const start = ctx.currentTime + PULSE_TIMING.leadS
        const startMs = performance.now() + PULSE_TIMING.leadS * 1000
        const level = room.volume() * audioEngine.getVolume()
        const soft = { voice: 'soft' as const, gainLevel: level * 0.6 }
        soundCall(ctx, start, level)
        // The call ends and the lamps stop: the bar is the player's and
        // nothing is running in it until they start it.
        later(PULSE_TIMING.leadS * 1000 + countMs + barMs, () => {
          setBar('response')
          setBeat(0)
        })

        // The open bar: everything stops here and the first tap starts it.
        takeHandle = startAnchoredTake({
          ctx,
          openAtMs: startMs + countMs + barMs,
          periodMs: period,
          beats: patternBeats,
          onsetsMs,
          toleranceMs,
          tailMs: PULSE_TIMING.tailMs,
          waitBeats: PULSE_TIMING.waitBeats,
          rail: soft,
          tick: { voice: room.clickVoice(), gainLevel: level * 0.8 },
          ledger,
          onBeat: (b) => {
            setBar('response')
            setBeat(b)
          },
          onStart: setBarRun,
          onJudged: (outcome) => {
            setTake({
              onsets: item.payload,
              met: outcome.verdict.met,
              taps: outcome.tapsBeats,
              extras: outcome.extrasBeats,
              correct: outcome.verdict.correct,
            })
            setBegun(outcome.begun)
            setLiveTaps([])
            setGrid(finestSubdivision(item.payload))
            ledger.disarm()
            setBar(null)
            setBeat(0)
            setBarRun(null)
            controller.answer(outcome.verdict.correct ? item.itemId : MISS)
          },
        })

        // The answer opens a breath before the call ends, so an eager
        // first tap is the anchor and never lands on a dead pad.
        await new Promise<void>((resolve) => {
          later(
            PULSE_TIMING.leadS * 1000 +
              countMs +
              barMs -
              PULSE_TIMING.armEarlyMs,
            resolve,
          )
        })
      },
      // Hear it again after the answer: the call to listen to, with no
      // take after it, so the reveal and the take stay on the drum.
      // Resolves as the call ends.
      replay: async () => {
        const asked = silenced
        await audioEngine.init()
        await audioEngine.resume()
        const ctx = audioEngine.getAudioContext()
        if (!ctx || asked !== silenced) return
        stopSounds()
        trialCancelled = false
        soundCall(
          ctx,
          ctx.currentTime + PULSE_TIMING.leadS,
          room.volume() * audioEngine.getVolume(),
        )
        await new Promise<void>((resolve) => {
          later(PULSE_TIMING.leadS * 1000 + countMs + barMs, () => {
            setBar(null)
            setBeat(0)
            resolve()
          })
        })
      },
    }
  }

  const controller = useIdentificationController(drill, PULSE_BANK, makeTrial, {
    cancelAudio,
    silenceReplay,
  })

  const phase = () => controller.phase()
  const running = () => phase() !== 'idle' && phase() !== 'done'

  const onTap = (atMs: number) => {
    if (phase() !== 'answer' || !takeHandle) return
    takeHandle.tap(atMs)
    const taps = ledger.taps()
    setTapCount(taps.length)
    setLiveTaps(anchorTaps(taps, firstOnsetMs).map((t) => t / period))
  }

  const ratingLine = () =>
    `Rating ${Math.round(controller.rating().rating)}${
      isProvisional(controller.rating()) ? ' · settling' : ''
    }${raw() ? ' · raw' : ''}`

  const progress = () =>
    running()
      ? `Round ${Math.min(controller.round() + 1, controller.totalRounds)} of ${controller.totalRounds} · ${ratingLine()}`
      : ratingLine()

  const status = () => {
    switch (phase()) {
      case 'playing':
        return bar() === 'count' ? 'Count-in…' : 'Listen to the call…'
      case 'answer':
        return tapCount() === 0
          ? RHYTHM_DRILLS.yours
          : RHYTHM_DRILLS.tapping(tapCount())
      case 'reveal': {
        const verdict = take()
        return verdict ? takeVerdict(verdict, begun()) : ''
      }
      default:
        return PULSE_DRILL.prompt
    }
  }

  const tone = () =>
    phase() !== 'reveal'
      ? ('neutral' as const)
      : take()?.correct === true
        ? ('right' as const)
        : ('wrong' as const)

  const cleared = () => clearedSubdivision(controller.rating().rating)
  /** Auto-advance off: the verdict waits for the Next pad. */
  const parked = () => controller.parked()
  /** The run's last call: its plate comes after the verdict, and no next one. */
  const onLast = () => controller.round() + 1 >= controller.totalRounds

  let ratingBefore = 0
  createEffect(() => {
    if (phase() === 'playing') {
      ratingBefore = untrack(() => controller.rating().rating)
    }
  })

  /** What the native room draws on its own; nothing on any other build. */
  const mercRoom: StageRoom | undefined = EAR_LAB_WITH_MERC
    ? {
        run: () => 'rated',
        short: () => controller.short(),
        beat: () => identificationBeat(phase()),
        sounding: () => phase() === 'playing' || controller.replaying(),
        get prompt() {
          return PULSE_DRILL.prompt
        },
        line: () =>
          running()
            ? {
                kind: 'rounds',
                noun: 'Call',
                round: Math.min(controller.round() + 1, controller.totalRounds),
                total: controller.totalRounds,
                answered: controller.round() + (phase() === 'reveal' ? 1 : 0),
                extra: RHYTHM_DRILLS.tempo({ n: Math.round(60_000 / period) }),
              }
            : null,
        pinned: () =>
          phase() === 'answer' && bar() === 'response' && beat() > 0
            ? RHYTHM_DRILLS.beatOf(beats(), { beat: beat() })
            : null,
        replay: {
          allowed: () => controller.replayAllowed(),
          play: () => void controller.replay(),
        },
        parked: () => controller.parked(),
        next: () => controller.next(),
        pause: () => controller.pause(),
        hold: () => controller.holdQuestion(),
        held: () => controller.held(),
        resume: () => void controller.resumeQuestion(),
        abandon: () => controller.abandon(),
        plate: (): RatingPlate | null => {
          const result = controller.result()
          if (result === null) return null
          return {
            kind: 'rating',
            rating: Math.round(result.rating.rating),
            before: Math.round(result.rating.rating - result.ratingDelta),
            source: IDENTIFICATION_DRILL.ratingSource({
              drill: EAR_DRILLS.pulse,
            }),
            settling: isProvisional(result.rating)
              ? PROVISIONAL_ATTEMPTS - result.rating.attempts
              : null,
            settlingNoun: 'calls',
            rounds: result.total,
            right: result.correct,
            rightWord: 'tapped back clean',
            replays: controller.replays(),
            outcomes: result.outcomes.map((outcome) => ({
              correct: outcome.correct,
              title:
                PULSE_BANK.find((i) => i.itemId === outcome.expectedId)?.name ??
                outcome.expectedId,
            })),
            // A rhythm is met or missed, never heard as another one.
            slips: [],
            lines: rhythmPlateLines(cleared(), raw()),
          }
        },
        again: () => controller.start(),
      }
    : undefined

  // A station row or Today's button asked for a run: it starts as the
  // room opens, still inside the tap that opened it.
  onMount(() => {
    if (!EAR_LAB_WITH_MERC) return
    const request = takeRoomStart(drill.id)
    if (request !== null && phase() === 'idle') controller.start()
  })

  const lastCall = useLastCall(phase, () => ({
    correct: take()?.correct === true,
    line: status(),
    consequence: `Rating ${Math.round(ratingBefore)} → ${Math.round(
      controller.rating().rating,
    )}`,
    label: `Call ${controller.round() + 1}`,
  }))

  return (
    <EarStage
      drillId="pulse"
      name={EAR_DRILLS.pulse}
      measures={PULSE_DRILL.measures({ faculty: EAR_DRILLS.facultyTime })}
      description={PULSE_DRILL.description}
      mode={phase() === 'idle' ? 'on the bench' : 'rating run'}
      progress={progress()}
      status={status()}
      tone={tone()}
      keys={() =>
        phase() === 'idle'
          ? [{ key: 'Space', action: () => controller.start() }]
          : parked()
            ? [{ key: 'Space', action: () => controller.next() }]
            : phase() === 'answer'
              ? [{ key: 'Space', action: (atMs) => onTap(atMs) }]
              : []
      }
      focusConsole={() => phase() === 'answer' || parked()}
      onBack={props.onBack}
      onStop={running() ? () => controller.stop() : undefined}
      lastCall={lastCall}
      armed={() => phase() === 'answer'}
      done={() => phase() === 'done'}
      room={mercRoom}
      instrument={() => (
        <RhythmDrum
          bar={bar()}
          beat={beat()}
          beats={beats()}
          grid={grid()}
          liveTaps={liveTaps()}
          run={barRun()}
          waiting={phase() === 'answer' && barRun() === null}
          reveal={phase() === 'reveal' ? take() : null}
        />
      )}
      console={() => (
        <Show
          when={running()}
          fallback={
            <>
              <PlayPad
                label={EAR_STAGE.begin}
                sub={PULSE_DRILL.calls(controller.totalRounds)}
                keycap="Space"
                icon={<IconPlay size={20} />}
                onClick={() => controller.start()}
              />
              <Show
                when={raw()}
                fallback={
                  <ConsoleNote>
                    {withSlots(RHYTHM_DRILLS.roundTrip(slots('ms')), {
                      ms: () => Math.round(micLatencyMs()),
                    })}
                  </ConsoleNote>
                }
              >
                <ConsoleNote>{RHYTHM_DRILLS.anchorNote}</ConsoleNote>
              </Show>
            </>
          }
        >
          <Show
            // In the room Next stands in the pinned row, so the pad stays
            // on as the verdict while the run waits for it.
            when={parked() && !EAR_LAB_WITH_MERC}
            fallback={
              <TapPad
                label={
                  phase() === 'answer'
                    ? RHYTHM_DRILLS.padTap
                    : phase() === 'reveal'
                      ? take()?.correct === true
                        ? RHYTHM_DRILLS.padClean
                        : RHYTHM_DRILLS.padNotQuite
                      : PULSE_DRILL.padListen
                }
                sub={
                  phase() === 'answer'
                    ? RHYTHM_DRILLS.padFirstTap
                    : phase() === 'reveal'
                      ? parked() || onLast()
                        ? undefined
                        : PULSE_DRILL.padNextCall
                      : bar() === 'count'
                        ? RHYTHM_DRILLS.padCountIn
                        : PULSE_DRILL.padTheCall
                }
                keycap={RHYTHM_DRILLS.keySpace}
                armed={phase() === 'answer'}
                disabled={phase() !== 'answer'}
                onTap={onTap}
              />
            }
          >
            <PlayPad
              label="Next"
              keycap="Space"
              icon={<IconPlay size={20} />}
              onClick={() => controller.next()}
            />
          </Show>
        </Show>
      )}
      plate={() => (
        <Show when={controller.result()}>
          {(result) => (
            <EndPlate
              kicker="Rating"
              value={String(Math.round(result().rating.rating))}
              unit="Pulse rating"
              note={
                <PlateDelta delta={result().ratingDelta} label="this run" />
              }
              onAgain={() => controller.start()}
              onBack={props.onBack}
            >
              <Show when={isProvisional(result().rating)}>
                <PlateBadge>
                  Provisional: settling for {10 - result().rating.attempts} more
                  calls
                </PlateBadge>
              </Show>
              <PlateLine>
                {result().correct} of {result().total} calls tapped back clean
                {cleared() ? ` · clears ${cleared()}` : ''}
                {raw() ? ' · raw taps, round trip unmeasured' : ''}
              </PlateLine>
              <OutcomeDots
                outcomes={result().outcomes.map((outcome) => ({
                  correct: outcome.correct,
                  title:
                    PULSE_BANK.find((i) => i.itemId === outcome.expectedId)
                      ?.name ?? outcome.expectedId,
                }))}
              />
            </EndPlate>
          )}
        </Show>
      )}
    />
  )
}
