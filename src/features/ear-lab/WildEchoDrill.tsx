// ============================================================
// WildEchoDrill — Echo in the Wild: a phrase the singer actually
// sang, tapped back on the ladder.
//
// The phrase is an excerpt of the vocal stem (the instrumental low
// under it), three to six notes the reading found in the song's
// key; the beads light on the notes' own onsets. Answering is
// Echo's ladder — 1′ folds to 1, the reading names degrees within
// the octave — and a slip is recorded as the phrase that was tapped.
// The record keeps it in syllables whatever the app's language; the
// screen names it in the language's own way (degree-words.ts).
// Rated under wild-echo with the items frozen, never the Column; a
// sung run reads under wild-echo-sing, the way Echo keeps its voice
// track apart from its ear.
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { levelFromRms } from '@/components/room-kit/voice-level'
import { useEngines } from '@/contexts/EngineContext'
import type { EarBankItem } from '@/lib/ear/banks'
import { degreeWord, songDegreeWord, songPhraseWords, } from '@/lib/ear/degree-words'
import { guessRate } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import type { PhraseVerdict } from '@/lib/ear/phrase'
import { judgePhrase, NOTHING_HEARD } from '@/lib/ear/phrase'
import { scorePhraseFree, sungDegrees } from '@/lib/ear/sung-notes'
import { degreesOfSolfege, keyLabel, solfegeOfPhrase, WILD_DRILLS, wildBankItem, } from '@/lib/ear/wild'
import { earAnswerMode, setEarAnswerMode } from '@/stores/ear-lab-store'
import type { AnswerMode } from './answer-mode'
import { answerToggle } from './answer-mode'
import { BeadChain } from './BeadChain'
import { IconMic } from './ear-icons'
import { ConsoleNote, ConsoleStack, ConsoleWarning, MicPad, ModeToggle, } from './EarStage'
import { IdentificationDrillView } from './IdentificationDrillView'
import { soundRung } from './ladder-voice'
import { PHRASE_ANSWER } from './phrase-answer.messages'
import { PhraseConsole, sungMicState, SungStrip } from './PhraseConsole'
import type { IdentificationTrial } from './use-identification-controller'
import { useIdentificationController } from './use-identification-controller'
import { useSingCapture } from './use-sing-capture'
import { useSungAnswer } from './use-sung-answer'
import { IN_THE_WILD } from './wild-drills.messages'
import { useWildPlayback } from './wild-playback'
import type { WildDrillProps } from './WildHomeDrill'

export const WILD_ECHO_SING_ID = 'wild-echo-sing'

export function WildEchoDrill(props: WildDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  // eslint-disable-next-line solid/reactivity
  const { book, stems } = props.reading
  const mode = book.key.mode
  const items = new Map(book.echo.map((item) => [item.itemId, item]))
  const bank = book.echo.map((item) => wildBankItem(item, mode))
  const layers = [
    { buffer: stems.vocal, gain: 1 },
    { buffer: stems.instrumental, gain: 0.3 },
  ]
  const playback = useWildPlayback()
  // Remembered, as Home's is: the native app asks it on the station's sheet.
  const answerMode = (): AnswerMode => earAnswerMode('wild-echo')
  const setAnswerMode = (mode: AnswerMode): void =>
    setEarAnswerMode('wild-echo', mode)
  const answerBy = answerToggle('Answer by', answerMode, setAnswerMode)
  const [micRefused, setMicRefused] = createSignal(false)
  const capture = useSingCapture(audioEngine, 'ear-wild-echo-drill')
  /** The plant's root, the octave below middle C (wild-playback). */
  const rootMidi = 48 + book.key.tonicPc
  const [phrase, setPhrase] = createSignal<readonly number[]>([])
  const [answered, setAnswered] = createSignal<number[]>([])
  const [verdict, setVerdict] = createSignal<PhraseVerdict | null>(null)
  const [sounding, setSounding] = createSignal(0)
  /** A song's degrees are named within the octave: its tonic above is home
   *  again, "Do" as below. Where a degree is its number alone the rung keeps
   *  the number its pad has, "8". */
  const word = (degree: number) =>
    degree === 8
      ? degreeWord(songDegreeWord(1, mode), '8')
      : songDegreeWord(degree, mode)

  function makeTrial(item: EarBankItem): IdentificationTrial {
    const wild = items.get(item.itemId)
    if (!wild) throw new Error(`${item.itemId} is not in this book`)
    const sound = async () => {
      wild.onsetsS.forEach((onset, i) =>
        playback.after(onset * 1000, () => setSounding(i + 1)),
      )
      await playback.excerpt(layers, wild.startS, wild.endS)
      setSounding(0)
    }
    return {
      expectedId: item.itemId,
      play: async () => {
        playback.begin()
        setPhrase(wild.degrees)
        setAnswered([])
        setVerdict(null)
        await playback.plant(book.key)
        if (playback.cancelled()) return
        await sound()
      },
      replayOnWrong: async () => {
        playback.begin()
        await sound()
      },
    }
  }

  const drill = WILD_DRILLS['wild-echo']
  const controller = useIdentificationController(drill, bank, makeTrial, {
    cancelAudio: () => {
      playback.cancel()
      setSounding(0)
    },
    track: () =>
      answerMode() === 'mic'
        ? { drillId: WILD_ECHO_SING_ID, guessRate: 0, updateItem: false }
        : { drillId: drill.id, guessRate: guessRate(drill), updateItem: false },
  })
  const phase = () => controller.phase()
  /** The run in progress answers by voice — read from the track the
   *  controller captured at start, so a fallback to tapping holds. */
  const sungRun = () => controller.track()?.drillId === WILD_ECHO_SING_ID
  const answerHint = (): string =>
    sungRun() ? PHRASE_ANSWER.sing : PHRASE_ANSWER.tap

  const tap = (tapped: number) => {
    if (phase() !== 'answer' || sungRun()) return
    soundRung(audioEngine, rootMidi, tapped)
    const next = [...answered(), tapped === 8 ? 1 : tapped]
    setAnswered(next)
    if (next.length < phrase().length) return
    const result = judgePhrase(phrase(), next)
    setVerdict(result)
    controller.answer(
      result.correct
        ? (controller.expectedId() ?? '')
        : solfegeOfPhrase(next, mode),
    )
  }
  const undo = () => {
    if (phase() !== 'answer') return
    setAnswered((list) => list.slice(0, -1))
  }
  /** A phrase of the song by its id, or a wrong answer by what the record
   *  keeps of it, in the words the screen has for either. */
  const nameOf = (choiceId: string): string => {
    if (choiceId === NOTHING_HEARD) return PHRASE_ANSWER.nothingHeard
    const degrees =
      items.get(choiceId)?.degrees ?? degreesOfSolfege(choiceId, mode)
    return degrees === null ? choiceId : songPhraseWords(degrees, mode)
  }

  /** The sung window, as Echo's: 1′ folds to 1 here too. */
  const sung = useSungAnswer({
    capture,
    open: () => phase() === 'answer' && sungRun(),
    rootMidi: () => rootMidi,
    phraseMs: () => {
      const wild = items.get(controller.expectedId() ?? '')
      return wild ? (wild.endS - wild.startS) * 1000 : 3000
    },
    onJudge: (notes) => {
      if (phase() !== 'answer' || !sungRun()) return
      const heard = sungDegrees(notes, rootMidi).map((degree) =>
        degree === 8 ? 1 : degree,
      )
      const score = scorePhraseFree(notes, phrase(), rootMidi)
      setAnswered(heard)
      setVerdict({
        correct: score.correct,
        perNote: score.notes.map((note) => note.met),
        firstMiss: score.firstMiss,
      })
      controller.answer(
        score.correct
          ? (controller.expectedId() ?? '')
          : notes.length === 0
            ? NOTHING_HEARD
            : solfegeOfPhrase(heard, mode),
      )
    },
  })

  /** One Begin at a time: a second press during the permission prompt
   *  started a second run that ate the sprint's armed length and left
   *  the first prompt sounding. */
  let starting = false

  async function handleStart(): Promise<void> {
    if (starting) return
    starting = true
    try {
      await startRun()
    } finally {
      starting = false
    }
  }

  async function startRun(): Promise<void> {
    setMicRefused(false)
    if (answerMode() === 'mic') {
      try {
        await capture.acquire()
      } catch {
        capture.release()
        setAnswerMode('tap')
        setMicRefused(true)
      }
    } else {
      capture.release()
    }
    controller.start()
  }

  const listeningPad = (): {
    label: string
    sub: string
    state: 'sounding' | 'armed' | undefined
  } => {
    const current = phase()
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

  return (
    <IdentificationDrillView
      title={drill.name}
      drillId="wild-echo"
      measures={IN_THE_WILD.measures({
        faculty: EAR_DRILLS.facultyShape,
        key: keyLabel(book.key),
      })}
      description={IN_THE_WILD.echoDescription}
      prompt={IN_THE_WILD.echoPrompt}
      listenHint="A chord plants the key, then the phrase…"
      answerHint={answerHint()}
      choices={[]}
      columns={8}
      controller={controller}
      revealName={nameOf}
      answerVerb={sungRun() ? 'sang' : 'tapped'}
      slipNote={() => {
        const result = verdict()
        return result !== null && !result.correct && result.firstMiss !== null
          ? `first slip at note ${result.firstMiss + 1}`
          : undefined
      }}
      onStart={() => void handleStart()}
      runMode={() => (sungRun() ? 'sung answers' : 'rating run')}
      idleAside={
        <ConsoleStack>
          <ModeToggle {...answerBy} />
          <Show when={answerMode() === 'mic'}>
            <ConsoleNote>{IN_THE_WILD.echoSingNote}</ConsoleNote>
          </Show>
          <Show when={micRefused()}>
            <ConsoleWarning>{PHRASE_ANSWER.micRefused}</ConsoleWarning>
          </Show>
        </ConsoleStack>
      }
      answerConsole={() => (
        <Show
          when={sungRun()}
          fallback={
            <PhraseConsole
              expectedLength={phrase().length}
              answered={answered()}
              armed={phase() === 'answer'}
              label={PHRASE_ANSWER.ladder(phrase().length)}
              words={word}
              onTap={tap}
              onUndo={undo}
            />
          }
        >
          <ConsoleStack>
            <SungStrip
              degrees={sung.degrees()}
              expectedLength={phrase().length}
              words={word}
              level={sung.level()}
              listening={phase() === 'answer'}
            />
            <MicPad
              mic={sungMicState(phase())}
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
      answerKeys={() =>
        phase() !== 'answer'
          ? []
          : sungRun()
            ? [{ key: 'Space', action: sung.judgeNow }]
            : [
                ...[1, 2, 3, 4, 5, 6, 7, 8].map((degree) => ({
                  key: String(degree),
                  action: () => tap(degree),
                })),
                { key: 'Backspace', action: undo },
              ]
      }
      instrument={() => (
        <BeadChain
          count={phrase().length || 4}
          sounding={sounding()}
          words={word}
          reveal={
            phase() === 'reveal' && verdict()
              ? {
                  expected: phrase(),
                  answered: answered(),
                  perNote: verdict()?.perNote ?? [],
                }
              : null
          }
        />
      )}
      onBack={props.onBack}
      backLabel="Back to the page"
    />
  )
}
