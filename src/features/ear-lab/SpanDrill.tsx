// ============================================================
// SpanDrill — melodic span: Echo with the phrase growing one note
// at a time.
//
// A threshold drill on useThresholdRun with the catalogue's linear
// staircase on length (start 3, min 2, max 16). Every trial draws a
// fresh diatonic walk at the current length over a freshly planted
// key; the player gives it back in order — on the ladder, or sung
// in free time through the same scorer Echo uses — and the staircase
// moves on whether the whole phrase came back. The reading is notes
// held — the longest phrase the ear carries — and it sits on the
// Shape dial beside Contour and Leap. A sung run is practice only
// and reads under 'span-sing'; Calibration always taps.
//
// Hear it again works while the answer is sung, as when it is tapped:
// the microphone would hear the phrase, so the open window is held
// while it sounds and a breath after it, and then carries on with the
// notes it had (use-sung-answer.ts).
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { levelFromRms } from '@/components/room-kit/voice-level'
import { useEngines } from '@/contexts/EngineContext'
import { phraseWords } from '@/lib/ear/degree-words'
import { findThresholdDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { cadenceChordMidis, roveRootMidi } from '@/lib/ear/item-bank'
import type { PhraseVerdict } from '@/lib/ear/phrase'
import { judgePhrase, phraseMidis, randomPhrase } from '@/lib/ear/phrase'
import { scorePhraseFree, sungDegrees } from '@/lib/ear/sung-notes'
import { SPAN_TIMING } from '@/lib/ear/timing'
import { midiToFreq } from '@/lib/scale-data'
import { earAnswerMode, latestThresholdReading, setEarAnswerMode, } from '@/stores/ear-lab-store'
import type { AnswerMode } from './answer-mode'
import { answerToggle } from './answer-mode'
import { BeadChain } from './BeadChain'
import { IconMic } from './ear-icons'
import { ConsoleNote, ConsoleStack, ConsoleWarning, MicPad, ModeToggle, } from './EarStage'
import { soundRung } from './ladder-voice'
import { PHRASE_ANSWER } from './phrase-answer.messages'
import { PhraseConsole, sungMicState, SungStrip } from './PhraseConsole'
import { SPAN_DRILL } from './span-drill.messages'
import { ThresholdDrillView } from './ThresholdDrillView'
import { useSingCapture } from './use-sing-capture'
import { useSungAnswer } from './use-sung-answer'
import type { StimulusApi, ThresholdRunMode } from './use-threshold-run'
import { useThresholdRun } from './use-threshold-run'

interface SpanDrillProps {
  onBack: () => void
}

export const SPAN_SING_ID = 'span-sing'

/** The phrase's own length; the sung window's ceiling is twice it
 *  plus three seconds (use-sung-answer). */
export function spanPhraseMs(count: number): number {
  return count * (SPAN_TIMING.noteMs + SPAN_TIMING.gapMs)
}

export function SpanDrill(props: SpanDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  const drill = findThresholdDrill('span')
  if (!drill) throw new Error('span drill missing from catalogue')

  const [phrase, setPhrase] = createSignal<number[]>([])
  const [answered, setAnswered] = createSignal<number[]>([])
  const [verdict, setVerdict] = createSignal<PhraseVerdict | null>(null)
  // Remembered, as Home's is: the native app asks it on the station's sheet.
  const answerMode = (): AnswerMode => earAnswerMode('span')
  const setAnswerMode = (mode: AnswerMode): void =>
    setEarAnswerMode('span', mode)
  const answerBy = answerToggle('Answer by', answerMode, setAnswerMode)
  const [micRefused, setMicRefused] = createSignal(false)
  const capture = useSingCapture(audioEngine, 'ear-span-drill')
  let rootMidi = 48

  function wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  function cancelStimulus(): void {
    audioEngine.stopTone(60)
  }

  async function playStimulus(level: number, api: StimulusApi): Promise<void> {
    await audioEngine.init()
    await audioEngine.resume()
    if (api.cancelled()) return

    // A replay sounds the same phrase in the same key, and keeps the
    // notes already given back, tapped or sung.
    const kept = api.replay && phrase().length > 0
    const current = kept ? phrase() : randomPhrase(level)
    if (!kept) {
      rootMidi = roveRootMidi()
      setPhrase(current)
      setAnswered([])
      setVerdict(null)
    }

    for (const chord of cadenceChordMidis(rootMidi)) {
      if (api.cancelled()) return
      await audioEngine.playChord(chord.map(midiToFreq), SPAN_TIMING.chordMs)
      await wait(SPAN_TIMING.chordMs + SPAN_TIMING.chordGapMs)
    }
    await wait(SPAN_TIMING.restMs)

    const midis = phraseMidis(rootMidi, current)
    for (const [i, midi] of midis.entries()) {
      if (api.cancelled()) return
      api.step(i + 1)
      await audioEngine.playTone(midiToFreq(midi), SPAN_TIMING.noteMs)
      await wait(SPAN_TIMING.noteMs + SPAN_TIMING.gapMs)
    }
    api.step(0)
    await wait(SPAN_TIMING.tailMs)
    // Heard again while a sung answer waits: a breath more, so the
    // speaker's sound has died away before the microphone is the
    // singer's again.
    if (hearingAgain()) await wait(SPAN_TIMING.heardTailMs)
  }

  const run = useThresholdRun(drill, playStimulus, {
    cancelStimulus,
    replayable: true,
  })
  /** The run in progress reads under the voice track. */
  const sungRun = () => run.trackId() === SPAN_SING_ID
  const answerHint = (): string =>
    sungRun() ? PHRASE_ANSWER.sing : PHRASE_ANSWER.tap
  /** A sung answer's phrase sounding again before it is given: Hear it
   *  again in the answer window. The phase is read first: the track is
   *  no signal, and read alone it would leave a memo of this tracking
   *  nothing. */
  const hearingAgain = () =>
    run.phase() === 'stimulus' && run.replaying() && sungRun()

  const tap = (degree: number) => {
    if (run.phase() !== 'answer' || sungRun()) return
    soundRung(audioEngine, rootMidi, degree)
    const next = [...answered(), degree]
    setAnswered(next)
    if (next.length < phrase().length) return
    const result = judgePhrase(phrase(), next)
    setVerdict(result)
    run.answerCorrect(result.correct)
  }

  const undo = () => {
    if (run.phase() !== 'answer') return
    setAnswered((list) => list.slice(0, -1))
  }

  /** The sung window: the strip fills as the mic hears notes, and it
   *  closes itself on silence, at the ceiling, or on Done. Hear it again
   *  holds it: what the mic hears of the phrase is set aside, nothing
   *  closes it, and it carries on with the notes it had. */
  const sung = useSungAnswer({
    capture,
    open: () => (run.phase() === 'answer' || hearingAgain()) && sungRun(),
    held: hearingAgain,
    rootMidi: () => rootMidi,
    phraseMs: () => spanPhraseMs(phrase().length),
    onJudge: (notes) => {
      if (run.phase() !== 'answer' || !sungRun()) return
      const score = scorePhraseFree(notes, phrase(), rootMidi)
      setAnswered(sungDegrees(notes, rootMidi))
      setVerdict({
        correct: score.correct,
        perNote: score.notes.map((note) => note.met),
        firstMiss: score.firstMiss,
      })
      run.answerCorrect(score.correct)
    },
  })

  /** Calibration always taps; a sung practice run needs the mic first
   *  and falls back to tapping when there is none. */
  /** One Begin at a time: a second press during the permission prompt
   *  started a second run that ate the sprint's armed length and left
   *  the first prompt sounding. */
  let starting = false

  async function handleStart(mode: ThresholdRunMode): Promise<void> {
    if (starting) return
    starting = true
    try {
      await startRun(mode)
    } finally {
      starting = false
    }
  }

  async function startRun(mode: ThresholdRunMode): Promise<void> {
    setMicRefused(false)
    let sung = mode === 'practice' && answerMode() === 'mic'
    if (sung) {
      try {
        await capture.acquire()
      } catch {
        capture.release()
        setAnswerMode('tap')
        setMicRefused(true)
        sung = false
      }
    } else {
      capture.release()
    }
    run.start(mode, sung ? { drillId: SPAN_SING_ID } : undefined)
  }

  const length = () => `${Math.round(run.level())} ${EAR_DRILLS.shortNotes}`

  /** The phrase held, or where it slipped, what it was, and what came back
   *  where anything did. */
  const revealLine = (): string => {
    const notes = phrase().length
    const words = phraseWords(phrase())
    if (run.lastCorrect() === true) {
      return SPAN_DRILL.held(notes, { phrase: words })
    }
    const slip = { note: (verdict()?.firstMiss ?? 0) + 1, phrase: words }
    if (answered().length === 0) return SPAN_DRILL.slippedSilent(notes, slip)
    const back = { ...slip, answer: phraseWords(answered()) }
    return sungRun()
      ? SPAN_DRILL.slippedSang(notes, back)
      : SPAN_DRILL.slippedTapped(notes, back)
  }

  /** The sung run's console pad: busy while the phrase sounds, a live
   *  "done" button while the window is open, settled at the reveal. A
   *  PlayPad with a state is disabled, so the open window has none. */
  const listeningPad = (): {
    label: string
    sub: string
    state: 'sounding' | 'armed' | undefined
  } => {
    const current = run.phase()
    if (current === 'answer') {
      return {
        label: PHRASE_ANSWER.close,
        sub: PHRASE_ANSWER.closeNote,
        state: undefined,
      }
    }
    if (current === 'reveal') {
      return {
        label: PHRASE_ANSWER.judged,
        sub: PHRASE_ANSWER.judgedNote,
        state: 'armed',
      }
    }
    return {
      label: PHRASE_ANSWER.waiting,
      sub: PHRASE_ANSWER.waitingNote,
      state: 'sounding',
    }
  }

  const ladderKeys = () => [
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((degree) => ({
      key: String(degree),
      action: () => tap(degree),
    })),
    { key: 'Backspace', action: undo },
  ]

  return (
    <ThresholdDrillView
      title={EAR_DRILLS.span}
      drillId="span"
      measures={SPAN_DRILL.measures({ faculty: EAR_DRILLS.facultyShape })}
      description={SPAN_DRILL.description}
      idleAside={
        <ConsoleStack>
          <ModeToggle {...answerBy} />
          <Show when={answerMode() === 'mic'}>
            <ConsoleNote>{SPAN_DRILL.singNote}</ConsoleNote>
          </Show>
          <Show when={micRefused()}>
            <ConsoleWarning>{PHRASE_ANSWER.micRefused}</ConsoleWarning>
          </Show>
        </ConsoleStack>
      }
      prompt={SPAN_DRILL.prompt(run.level())}
      listenHint="Listen to the phrase…"
      answerHint={answerHint()}
      levelCaption={SPAN_DRILL.caption}
      levelLabel={length}
      unitLabel={EAR_DRILLS.unitNotesHeld}
      unitShort={` ${EAR_DRILLS.shortNotes}`}
      latestValue={() => latestThresholdReading('span')?.value ?? null}
      run={run}
      onStart={(mode) => void handleStart(mode)}
      practiceOnly={() => answerMode() === 'mic'}
      instrument={() => (
        <BeadChain
          count={phrase().length || Math.round(run.level())}
          sounding={run.phase() === 'stimulus' ? run.stimulusStep() : 0}
          reveal={
            run.phase() === 'reveal' && verdict()
              ? {
                  expected: phrase(),
                  answered: answered(),
                  perNote: verdict()?.perNote ?? [],
                }
              : null
          }
        />
      )}
      pads={() => (
        <Show
          when={sungRun()}
          fallback={
            <PhraseConsole
              expectedLength={phrase().length}
              answered={answered()}
              armed={run.phase() === 'answer'}
              label={PHRASE_ANSWER.ladder(phrase().length)}
              onTap={tap}
              onUndo={undo}
            />
          }
        >
          <ConsoleStack>
            <SungStrip
              degrees={sung.degrees()}
              expectedLength={phrase().length}
              level={sung.level()}
              listening={run.phase() === 'answer'}
            />
            <MicPad
              mic={sungMicState(run.phase())}
              level={() => levelFromRms(sung.level())}
              label={listeningPad().label}
              sub={listeningPad().sub}
              keycap="Space"
              state={listeningPad().state}
              icon={<IconMic size={20} />}
              onClick={sung.judgeNow}
            />
          </ConsoleStack>
        </Show>
      )}
      keys={() =>
        sungRun()
          ? run.phase() === 'answer'
            ? [{ key: 'Space', action: sung.judgeNow }]
            : []
          : ladderKeys()
      }
      revealLine={revealLine}
      onBack={props.onBack}
    />
  )
}
