// ============================================================
// HomeDrill — scale-degree identification, the Ear Lab's spine.
//
// A cadence plants the key (the four lamps on the fork's box light
// as the chords land), a probe note sets the fork ringing, and the
// answer comes by tap — the seven rungs of the ladder in the console
// — or by mic: sing or play the degree on any instrument. The reveal
// colours the truth: the correct rung goes signal green; a wrong
// pick goes garnet beside it while the probe replays and falls to
// the tonic. Mic answers add the production half of the diagnostic:
// "Yes — Sol, 12¢ sharp."
//
// The component owns the microphone lifecycle (micManager + f0
// stream); the controller only opens answer windows on it.
//
// On a phone build with the Ear Lab with Merc it also hands the native
// room what it draws on its own (`room`, stage-room.ts), says the way a
// run answers in the room's mode line, and points a refused microphone
// at the phone's Settings rather than a browser's. A tapped miss offers
// Compare there: the answer's note, then the pick's, in the round's key.
// Each slip on the rated plate starts a pair practice on its two
// degrees (pair-practice.ts), which rates nothing.
//
// A lesson's set of some of the degrees (Gravity on Te and Ti, a set with
// `whole`) draws only their pads, says at idle what it asks, and names its
// rating as the set's own (use-home-controller.ts rates it apart).
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, createSignal, For, onCleanup, onMount, Show, untrack, } from 'solid-js'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { levelFromRms } from '@/components/room-kit/voice-level'
import { useEngines } from '@/contexts/EngineContext'
import { degreeInFull, degreeWord, numberAndSyllable, numberInFull, syllableUnder, } from '@/lib/ear/degree-words'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { isProvisional, PROVISIONAL_ATTEMPTS } from '@/lib/ear/elo'
import type { DegreeSet } from '@/lib/ear/item-bank'
import { degreeLabel, HOME_SET } from '@/lib/ear/item-bank'
import { listWords, subsetLine, subsetRatingLine } from '@/lib/ear/subsets'
import { micManager } from '@/lib/mic-manager'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import type { F0Stream } from '@/lib/pitch-f0-stream'
import { createF0Stream } from '@/lib/pitch-f0-stream'
import { earPlayerRating, homeAnswerMode, setHomeAnswerMode, } from '@/stores/ear-lab-store'
import { nativeShellApi } from '@/stores/native-shell-store'
import { answerToggle } from './answer-mode'
import { useArmingCue } from './arming-cue'
import { IconMic, IconPlay } from './ear-icons'
import { EAR_STAGE } from './ear-stage.messages'
import type { PadState, StageKey } from './EarStage'
import { ConsoleLink, ConsoleNote, ConsoleStack, ConsoleWarning, EndPlate, MicPad, ModeToggle, OutcomeDots, Pads, PlateBadge, PlateDelta, PlateLine, PlayPad, StagePad, } from './EarStage'
import { HOME_DRILL } from './home-drill.messages'
import { IDENTIFICATION_DRILL } from './identification-drill.messages'
import { EAR_MIC_REFUSED } from './mic-refused.messages'
import { sungMicState } from './PhraseConsole'
import { useLastCall } from './reveal-pacing'
import { runSlips } from './slips'
import type { PlateSlip, RoomBeat, RoomPlate, StageRoom } from './stage-room'
import { ratedRunPlate, takeRoomStart } from './stage-room'
import { EarStage } from './stage-switch'
import { TuningFork } from './TuningFork'
import type { HomeAnswerMode, HomeRoundOutcome, SingCapture, } from './use-home-controller'
import { useHomeController } from './use-home-controller'

/** The words and shape a degree drill puts on the stage: Home's by
 *  default, Gravity's over the chromatic twelve. A word is a getter over
 *  the drill's messages, read each time it is drawn. */
export interface HomeDrillCopy {
  readonly drillId: string
  readonly name: string
  readonly measures: string
  /** Mic-manager consumer id, one per drill. */
  readonly micConsumer: string
  readonly padLabel: string
  readonly columns: number
  readonly prompt: string
  readonly description: string
  /** What a tapped run's rating is called by: "Function rating". */
  readonly rates: string
  /** Keycaps per degree, when the digit does not fit (twelve pads). */
  readonly keycaps?: readonly string[]
}

export const HOME_COPY: HomeDrillCopy = {
  drillId: 'home',
  get name() {
    return EAR_DRILLS.home
  },
  get measures() {
    return HOME_DRILL.measures({ faculty: EAR_DRILLS.facultyFunction })
  },
  micConsumer: 'ear-home-drill',
  get padLabel() {
    return HOME_DRILL.question
  },
  columns: 7,
  get prompt() {
    return HOME_DRILL.prompt
  },
  get description() {
    return HOME_DRILL.description
  },
  get rates() {
    return EAR_DRILLS.facultyFunction
  },
}

interface HomeDrillProps {
  onBack: () => void
  /** The degrees to run over; Home's seven unless told otherwise. */
  set?: DegreeSet
  copy?: HomeDrillCopy
}

const BEAT: Record<string, RoomBeat> = {
  idle: 'idle',
  cadence: 'listen',
  probe: 'listen',
  answer: 'answer',
  reveal: 'reveal',
  done: 'done',
}

/** A refused microphone, said for where the singer is: the phone's
 *  Settings in the native room, the browser's everywhere else. Read where
 *  it is drawn: the room's line is a module that leaves a build without the
 *  room, with this branch. */
const micRefusedLine = (): string =>
  EAR_LAB_WITH_MERC
    ? EAR_MIC_REFUSED.refused
    : 'The microphone is not available, so nothing started. Allow microphone access in the browser and press Begin again, or answer by tapping.'

export function HomeDrill(props: HomeDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  // The set and the copy are fixed for the drill's life: a stage is
  // mounted per drill, never re-pointed.
  // eslint-disable-next-line solid/reactivity
  const set = props.set ?? HOME_SET
  // eslint-disable-next-line solid/reactivity
  const copy = props.copy ?? HOME_COPY
  /** Every degree of the drill: a lesson's set asks some of them, and a
   *  sung answer can name any. */
  const allDegrees = set.whole ?? set.degrees
  const labelOf = (degree: number): string =>
    degreeLabel(allDegrees.find((d) => d.degree === degree))
  const answerBy = answerToggle(
    'How to answer',
    homeAnswerMode,
    setHomeAnswerMode,
  )
  const [micRefused, setMicRefused] = createSignal(false)
  const [micPending, setMicPending] = createSignal(false)

  let f0: F0Stream | null = null
  const capture: SingCapture = {
    startWindow: () => f0?.startTask(),
    takeFrames: () =>
      (f0?.takeFrames() ?? []).map((frame) => ({
        f0: frame.f0,
        conf: frame.conf,
      })),
  }

  const controller = useHomeController(audioEngine, capture, {
    cancelAudio: () => audioEngine.stopTone(60),
    set,
  })

  function releaseMic(): void {
    f0?.dispose()
    f0 = null
    micManager.release(copy.micConsumer)
  }
  // The controller registers its own cleanup; this one owns the mic.
  onCleanup(releaseMic)

  /** True while Begin is waiting on the microphone prompt. A second
   *  Begin then (the pad, Space, the sprint's Start) used to open a
   *  second stream and start a second run over the first. */
  let starting = false

  /** Begin a rated run, or a pair practice on two degrees: either way
   *  through the microphone's question when the answers are sung. */
  async function handleStart(pair?: readonly [number, number]): Promise<void> {
    if (starting) return
    starting = true
    try {
      await startRun(pair)
    } finally {
      starting = false
    }
  }

  /** The pair practice a refused microphone stopped: "Use Tap instead"
   *  starts that practice, not a rated run. Any other start drops it. */
  let refusedPair: readonly [number, number] | undefined

  async function useTapInstead(): Promise<void> {
    setHomeAnswerMode('tap')
    setMicRefused(false)
    await handleStart(refusedPair)
  }

  async function startRun(pair?: readonly [number, number]): Promise<void> {
    setMicRefused(false)
    refusedPair = undefined
    if (homeAnswerMode() === 'mic' && f0 === null) {
      // The permission prompt can take a while, and a denial used to start
      // the run in tap mode with "Sing or play" still selected and nothing
      // said. Now the wait is visible, and a denial stops here with the way
      // to tap one press away; the mode only changes when the player says.
      setMicPending(true)
      try {
        await audioEngine.init()
        await audioEngine.resume()
        const ctx = audioEngine.getAudioContext()
        if (!ctx) throw new Error('Audio engine has no context')
        const stream = await micManager.acquire(copy.micConsumer)
        try {
          f0 = createF0Stream(ctx, stream)
        } catch (error) {
          micManager.release(copy.micConsumer)
          throw error
        }
      } catch {
        refusedPair = pair
        // A start from the plate (Practise, Run again) leaves it for the
        // bench, where the refusal and the way to tap are: no console is
        // drawn under a plate, so the refusal would say nothing at all.
        if (controller.phase() === 'done') controller.reset()
        setMicRefused(true)
        return
      } finally {
        setMicPending(false)
      }
    }
    // Read the mode after the wait: the player may have switched to tapping
    // while the prompt was open, and a run listens or it does not.
    const mode: HomeAnswerMode = homeAnswerMode()
    if (mode === 'tap' && f0 !== null) {
      // Switched back to tapping: hand the device back rather than
      // holding an open mic for a run that will never listen.
      releaseMic()
    }
    if (pair === undefined) controller.start(mode)
    else controller.practise(mode, pair)
  }

  const phase = () => controller.phase()
  const running = () => phase() !== 'idle' && phase() !== 'done'
  /** The lead pad's word while a run is on: the answer's own word while
   *  one is due, then the key, the note, and Next at the verdict. */
  const leadWord = (answering: string): string => {
    if (phase() === 'answer') return answering
    if (phase() === 'cadence') return HOME_DRILL.mic('key')
    if (phase() === 'reveal') return HOME_DRILL.mic('verdict')
    return HOME_DRILL.mic('note')
  }
  const target = () => controller.currentDegree()
  const correct = () => controller.answeredDegree() === target()?.degree

  /** A right answer, and how a sung one sat. */
  const rightLine = (degree: string): string => {
    const cents = controller.lastCents()
    if (cents === null) return IDENTIFICATION_DRILL.right({ answer: degree })
    return Math.abs(cents) < 8
      ? HOME_DRILL.rightInTune({ degree })
      : HOME_DRILL.rightOff(cents > 0 ? 'sharp' : 'flat', {
          degree,
          cents: Math.abs(cents),
        })
  }

  const status = () => {
    switch (phase()) {
      // While a sound plays, the older bench alone says these two: Merc's
      // room says the task then, or nothing. They stay in English with it.
      case 'cadence':
        return 'Planting the key…'
      case 'probe':
        return 'The note. Which degree is it?'
      case 'answer':
        if (controller.mode() === 'mic') {
          return controller.unclear() ? HOME_DRILL.unclear : HOME_DRILL.sing
        }
        return copy.padLabel
      case 'reveal': {
        const asked = target()
        if (!asked) return ''
        const degree = degreeInFull(asked.solfege, degreeLabel(asked))
        if (controller.answeredDegree() === null) {
          return HOME_DRILL.skipped({ degree })
        }
        return correct() ? rightLine(degree) : HOME_DRILL.wrong({ degree })
      }
      default:
        return copy.prompt
    }
  }

  const tone = () => {
    if (phase() !== 'reveal' || controller.answeredDegree() === null) {
      return 'neutral' as const
    }
    return correct() ? ('right' as const) : ('wrong' as const)
  }

  const ratingLine = () =>
    `${controller.mode() === 'mic' && running() ? 'Voice · ' : ''}Rating ${Math.round(
      controller.rating().rating,
    )}${isProvisional(controller.rating()) ? ' · settling' : ''}`

  const progress = () =>
    running()
      ? `Round ${Math.min(controller.round() + 1, controller.totalRounds)} of ${
          controller.totalRounds
        } · ${ratingLine()}`
      : ratingLine()

  const padState = (degree: number): PadState => {
    if (phase() !== 'reveal') return null
    if (degree === target()?.degree) return 'right'
    if (degree === controller.answeredDegree()) return 'wrong'
    return null
  }

  /** Auto-advance off: the verdict waits for the Next pad. */
  const parked = () => controller.parked()

  const keys = (): StageKey[] => {
    if (phase() === 'idle') {
      return [{ key: 'Space', action: () => void handleStart() }]
    }
    if (parked()) return [{ key: 'Space', action: () => controller.next() }]
    if (phase() !== 'answer' || controller.mode() !== 'tap') return []
    return set.degrees.map((degree, i) => ({
      key: copy.keycaps?.[i] ?? String(degree.degree),
      action: () => controller.answer(degree.degree),
    }))
  }

  /** The ear-vs-voice line, once both modes have been rated. */
  const earVsVoice = (): string | null => {
    const ear = earPlayerRating(set.tapDrillId)
    const voice = earPlayerRating(set.micDrillId)
    if (ear.attempts === 0 || voice.attempts === 0) return null
    const gap = Math.round(ear.rating - voice.rating)
    if (Math.abs(gap) < 40) return HOME_DRILL.earWithVoice
    const ratings = {
      ear: Math.round(ear.rating),
      voice: Math.round(voice.rating),
    }
    return gap > 0
      ? HOME_DRILL.earLeads(ratings)
      : HOME_DRILL.voiceLeads(ratings)
  }

  let ratingBefore = 0
  createEffect(() => {
    if (phase() === 'cadence') {
      ratingBefore = untrack(() => controller.rating().rating)
    }
  })

  useArmingCue(() => phase() === 'answer')

  /** Where a run's rating lives, as the plate names it: a lesson's set
   *  rates apart from the drill. */
  const ratingSource = (mode: HomeAnswerMode): string => {
    const ofSet = set.whole !== undefined
    if (mode === 'mic') {
      return ofSet ? HOME_DRILL.voiceRatingSet : HOME_DRILL.voiceRating
    }
    return ofSet
      ? IDENTIFICATION_DRILL.ratingSourceSet({ drill: copy.rates })
      : IDENTIFICATION_DRILL.ratingSource({ drill: copy.rates })
  }

  /** What a lesson's set asks, said at idle: in a few words on the Begin
   *  pad, in a sentence where the console has room. Null for the whole
   *  drill. */
  const lessonSet = (): { asks: string; note: string } | null => {
    if (set.whole === undefined) return null
    const asked = set.degrees.map((degree) =>
      numberInFull(degree.solfege, degreeLabel(degree)),
    )
    return {
      asks: listWords(asked),
      note: `${subsetLine(asked, set.whole.length)} ${subsetRatingLine(copy.name)}`,
    }
  }

  /** A degree as the plate names it, its number and syllable: "4 Fa". */
  const degreeName = (degree: number): string => {
    const entry = allDegrees.find((candidate) => candidate.degree === degree)
    return entry
      ? numberAndSyllable(entry.solfege, degreeLabel(entry))
      : String(degree)
  }
  /** A round as the plate marks it: its degree, and what came of it. */
  const markOf = (outcome: HomeRoundOutcome) => {
    const degree = labelOf(outcome.degree)
    const skipped = !outcome.correct && outcome.answered === 0
    const title = outcome.correct
      ? HOME_DRILL.markRight({ degree })
      : skipped
        ? HOME_DRILL.markSkipped({ degree })
        : HOME_DRILL.markMissed({ degree, pick: labelOf(outcome.answered) })
    return { correct: outcome.correct, skipped, title }
  }
  /** Under Begin: the run's rounds, and what a lesson's set asks. */
  const beginLine = (): string => {
    const asked = lessonSet()
    return asked === null
      ? IDENTIFICATION_DRILL.rounds(controller.totalRounds)
      : IDENTIFICATION_DRILL.roundsAsking(controller.totalRounds, {
          asks: asked.asks,
        })
  }
  /** The degree a slip's id stands for: `deg-4` is 4. */
  const degreeOf = (id: string): number => Number(id.slice('deg-'.length))

  /** What the native room draws on its own; nothing on any other build. */
  const room: StageRoom | undefined = EAR_LAB_WITH_MERC
    ? {
        run: () => (controller.practice() === null ? 'rated' : 'practice'),
        practising: () => {
          const pair = controller.practice()
          return pair === null
            ? null
            : [degreeName(pair[0]), degreeName(pair[1])]
        },
        short: () => controller.short(),
        beat: () => BEAT[phase()] ?? 'idle',
        sounding: () =>
          phase() === 'cadence' ||
          phase() === 'probe' ||
          controller.replaying(),
        get prompt() {
          return copy.prompt
        },
        line: () =>
          running()
            ? {
                kind: 'rounds',
                round: Math.min(controller.round() + 1, controller.totalRounds),
                total: controller.totalRounds,
                answered: controller.round() + (phase() === 'reveal' ? 1 : 0),
              }
            : null,
        pinned: () =>
          phase() === 'answer' && controller.mode() === 'mic'
            ? HOME_DRILL.listening
            : null,
        replay: {
          allowed: () => controller.replayAllowed(),
          play: () => void controller.replay(),
        },
        // A tapped miss: the answer's note, then the pick's, by name.
        compare: {
          offered: () => controller.comparable(),
          allowed: () => controller.compareAllowed(),
          play: () => void controller.compare(),
          names: () => {
            const degree = target()
            const picked = allDegrees.find(
              (entry) => entry.degree === controller.answeredDegree(),
            )
            if (!controller.comparable() || !degree || !picked) return null
            return {
              answer: degreeWord(degree.solfege, degreeLabel(degree)),
              pick: degreeWord(picked.solfege, degreeLabel(picked)),
            }
          },
        },
        parked: () => controller.parked(),
        next: () => controller.next(),
        pause: () => controller.pause(),
        hold: () => controller.holdQuestion(),
        held: () => controller.held(),
        resume: () => void controller.resumeQuestion(),
        abandon: () => controller.abandon(),
        modeNote: () =>
          HOME_DRILL.answersBy(
            phase() === 'idle' ? homeAnswerMode() : controller.mode(),
          ),
        plate: (): RoomPlate | null => {
          const result = controller.result()
          if (result === null) return null
          const source = ratingSource(result.mode)
          const outcomes = result.outcomes.map(markOf)
          // Every slip is between two degrees, and offers practice on them.
          const slips = runSlips(
            result.outcomes.map((outcome) => ({
              correct: outcome.correct,
              expected: `deg-${outcome.degree}`,
              answered:
                outcome.answered === 0 ? null : `deg-${outcome.answered}`,
            })),
            (id) => degreeName(degreeOf(id)),
          ).map(
            (slip): PlateSlip => ({
              ...slip,
              practise: () =>
                void handleStart([
                  degreeOf(slip.expectedId),
                  degreeOf(slip.answeredId),
                ]),
            }),
          )
          const practice = controller.practice()
          const voice = earVsVoice()
          return ratedRunPlate(
            {
              rating: Math.round(result.rating.rating),
              before: Math.round(result.rating.rating - result.ratingDelta),
              source,
              owner: {
                drill: result.mode === 'mic' ? null : copy.rates,
                set: set.whole !== undefined,
              },
              settling: isProvisional(result.rating)
                ? PROVISIONAL_ATTEMPTS - result.rating.attempts
                : null,
              rounds: result.total,
              right: result.correct,
              replays: controller.replays(),
              outcomes,
              slips,
              // What the run skipped and how the voice sat: a practice's too.
              lines: [
                result.skipped > 0
                  ? HOME_DRILL.skippedCount(result.skipped)
                  : null,
                result.medianAbsCents !== null
                  ? HOME_DRILL.voiceOff({ cents: result.medianAbsCents })
                  : null,
              ].filter((line): line is string => line !== null),
            },
            practice === null
              ? null
              : [degreeName(practice[0]), degreeName(practice[1])],
            // Ear against voice weighs two ratings: the rated plate's alone.
            voice === null ? [] : [voice],
          )
        },
        again: () => void handleStart(),
      }
    : undefined

  // A station row or Today's button asked for a run, its way of
  // answering already chosen: it starts as the room opens.
  onMount(() => {
    if (!EAR_LAB_WITH_MERC) return
    const request = takeRoomStart(copy.drillId)
    if (request !== null && phase() === 'idle') void handleStart()
  })

  const lastCall = useLastCall(phase, () => {
    const answered = controller.answeredDegree()
    const degree = target()
    // A pair practice moves no rating, so it says none.
    const practising = controller.practice() !== null
    const move = practising
      ? undefined
      : `Rating ${Math.round(ratingBefore)} → ${Math.round(
          controller.rating().rating,
        )}`
    const named =
      answered !== null && degree && answered !== degree.degree
        ? IDENTIFICATION_DRILL.answered('named', { pick: labelOf(answered) })
        : undefined
    return {
      correct: answered !== null && correct(),
      line: status(),
      consequence:
        answered === null
          ? practising
            ? ''
            : 'Rating untouched'
          : [named, move].filter((part) => part !== undefined).join(' · '),
      label: `Round ${controller.round() + 1}`,
    }
  })

  return (
    <EarStage
      drillId={copy.drillId}
      name={copy.name}
      measures={copy.measures}
      description={copy.description}
      mode={
        phase() === 'idle'
          ? 'on the bench'
          : controller.mode() === 'mic'
            ? 'sung answers'
            : 'rating run'
      }
      progress={progress()}
      status={status()}
      tone={tone()}
      keys={keys}
      focusConsole={() =>
        (phase() === 'answer' && controller.mode() === 'tap') || parked()
      }
      onBack={props.onBack}
      onStop={running() ? () => controller.stop() : undefined}
      lastCall={lastCall}
      armed={() => phase() === 'answer'}
      done={() => phase() === 'done'}
      room={room}
      instrument={() => (
        <TuningFork
          cadenceStep={
            phase() === 'cadence'
              ? controller.cadenceStep()
              : phase() === 'idle' || phase() === 'done'
                ? 0
                : 4
          }
          ringing={phase() === 'probe'}
          listening={phase() === 'answer' && controller.mode() === 'mic'}
          scale={allDegrees}
          reveal={
            phase() === 'reveal' && target()
              ? {
                  degree: degreeLabel(target()),
                  solfege: target()?.solfege ?? '',
                  correct:
                    controller.answeredDegree() === null ? null : correct(),
                  semitone: target()?.semitone,
                  picked:
                    controller.answeredDegree() === null || correct()
                      ? null
                      : (allDegrees.find(
                          (d) => d.degree === controller.answeredDegree(),
                        )?.semitone ?? null),
                }
              : null
          }
        />
      )}
      console={() => (
        <Show
          when={running()}
          fallback={
            <>
              <PlayPad
                label={EAR_STAGE.begin}
                sub={beginLine()}
                keycap="Space"
                icon={
                  homeAnswerMode() === 'mic' ? (
                    <IconMic size={20} />
                  ) : (
                    <IconPlay size={20} />
                  )
                }
                onClick={() => void handleStart()}
              />
              <ConsoleStack>
                <Show when={lessonSet()}>
                  {(lesson) => <ConsoleNote>{lesson().note}</ConsoleNote>}
                </Show>
                <ModeToggle {...answerBy} />
                <Show when={homeAnswerMode() === 'mic'}>
                  <ConsoleNote>{HOME_DRILL.singNote}</ConsoleNote>
                </Show>
                <Show when={micPending()}>
                  <ConsoleNote>{HOME_DRILL.micWaiting}</ConsoleNote>
                </Show>
                <Show when={micRefused()}>
                  <ConsoleWarning>{micRefusedLine()}</ConsoleWarning>
                  {EAR_LAB_WITH_MERC ? (
                    <Show when={nativeShellApi()?.openAppSettings}>
                      {(openSettings) => (
                        <ConsoleLink onClick={() => void openSettings()()}>
                          {ROOM_KIT.openSettings}
                        </ConsoleLink>
                      )}
                    </Show>
                  ) : null}
                  <ConsoleLink onClick={() => void useTapInstead()}>
                    {HOME_DRILL.useTap}
                  </ConsoleLink>
                </Show>
              </ConsoleStack>
            </>
          }
        >
          <Show
            when={parked()}
            fallback={
              <Show
                when={controller.mode() === 'mic'}
                fallback={
                  <PlayPad
                    state={phase() === 'answer' ? 'armed' : 'sounding'}
                    label={leadWord('Your call')}
                  />
                }
              >
                {/* Answered by voice: the old stage's lamp, the room's mic. */}
                <MicPad
                  mic={sungMicState(phase())}
                  level={() => levelFromRms(f0?.latestLevel() ?? 0)}
                  state={phase() === 'answer' ? 'armed' : 'sounding'}
                  label={leadWord(HOME_DRILL.mic('answer'))}
                  icon={
                    phase() === 'answer' ? <IconMic size={20} /> : undefined
                  }
                />
              </Show>
            }
          >
            <PlayPad
              label="Next"
              keycap="Space"
              icon={<IconPlay size={20} />}
              onClick={() => controller.next()}
            />
          </Show>
          {/* Answered by voice, the room's mic stands in for the keys (the
              mock-ups), and its orb shows the answer; the old stage keeps
              them, stilled, to show it. */}
          <Show when={!(EAR_LAB_WITH_MERC && controller.mode() === 'mic')}>
            <Pads
              columns={Math.min(copy.columns, set.degrees.length)}
              compact
              label={copy.padLabel}
            >
              <For each={set.degrees}>
                {(degree, i) => (
                  <StagePad
                    keycap={copy.keycaps?.[i()] ?? String(degree.degree)}
                    label={degreeLabel(degree)}
                    sub={syllableUnder(degree.solfege)}
                    state={padState(degree.degree)}
                    disabled={
                      phase() !== 'answer' || controller.mode() === 'mic'
                    }
                    onClick={() => controller.answer(degree.degree)}
                  />
                )}
              </For>
            </Pads>
          </Show>
        </Show>
      )}
      plate={() => (
        <Show when={controller.result()}>
          {(result) => (
            <EndPlate
              kicker="Rating"
              value={String(Math.round(result().rating.rating))}
              unit={ratingSource(result().mode)}
              note={
                <PlateDelta delta={result().ratingDelta} label="this run" />
              }
              onAgain={() => void handleStart()}
              onBack={props.onBack}
            >
              <Show when={isProvisional(result().rating)}>
                <PlateBadge>
                  Provisional: settling for {10 - result().rating.attempts} more
                  answers
                </PlateBadge>
              </Show>
              <PlateLine>
                {result().total === 0
                  ? 'Stopped before the first answer. Nothing marked.'
                  : `${result().correct} of ${result().total} named correctly`}
                {result().skipped > 0
                  ? ` · ${result().skipped} skipped (unclear)`
                  : ''}
                {result().medianAbsCents !== null
                  ? ` · voice typically ${result().medianAbsCents}¢ off when right`
                  : ''}
              </PlateLine>
              <Show when={earVsVoice()}>
                {(line) => <PlateLine>{line()}</PlateLine>}
              </Show>
              <OutcomeDots outcomes={result().outcomes.map(markOf)} />
            </EndPlate>
          )}
        </Show>
      )}
    />
  )
}
