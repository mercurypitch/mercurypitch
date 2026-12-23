// ============================================================
// StackDrill — chord quality identification (Faculty IV opens).
//
// One block chord, roved root: major, minor, diminished,
// augmented, sus4 or dominant 7. A wrong answer replays the chord
// broken then re-stacked — hearing the members one at a time is
// how the quality's colour gets learned, not just tested.
//
// The instrument is a gear train seen end-on: the chord's tones are
// wheels on one axle, and the reveal sets them at their intervals.
//
// In the native room a miss offers Compare: the answer's chord, then
// the pick's, both stacked on the question's root.
//
// A lesson's link can narrow it to some of the six (Lesson 27's major
// against the dominant seventh, lib/ear/subsets.ts): the set's pads only,
// rated on the set's own track.
// ============================================================

import type { JSX } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { STACK_BANK } from '@/lib/ear/banks'
import { findIdentificationDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import type { EarSubset } from '@/lib/ear/subsets'
import { listWords, narrowBank, subsetLine, subsetRatingLine, } from '@/lib/ear/subsets'
import { compareSequence, STACK_TIMING } from '@/lib/ear/timing'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import { midiToFreq } from '@/lib/scale-data'
import { playToneFor } from './ear-sound'
import { GearTrain } from './GearTrain'
import type { IdentificationCompare } from './IdentificationDrillView'
import { IdentificationDrillView } from './IdentificationDrillView'
import type { StackDrillMessages } from './stack-drill.messages'
import { STACK_DRILL } from './stack-drill.messages'
import type { IdentificationTrial } from './use-identification-controller'
import { useIdentificationController } from './use-identification-controller'

/** A chord as the drill's messages name it: by its bank id, which each of
 *  them has a case for. */
type Chord = keyof StackDrillMessages['inLine']['cases']

/** Compare's words, for the native room alone. */
const STACK_COMPARE: IdentificationCompare | undefined = EAR_LAB_WITH_MERC
  ? {
      names: (answerId, pickId) => ({
        answer: STACK_DRILL.compareAnswer(answerId as Chord),
        pick: STACK_DRILL.comparePick(pickId as Chord),
      }),
    }
  : undefined

export function StackDrill(props: {
  onBack: () => void
  /** A lesson's set of some of the six; the whole drill without. */
  subset?: EarSubset | null
}): JSX.Element {
  const { audioEngine } = useEngines()
  const drill = findIdentificationDrill('stack')
  if (!drill) throw new Error('stack drill missing from catalogue')
  // A stage is mounted per drill and per set, never re-pointed.
  // eslint-disable-next-line solid/reactivity
  const subset = props.subset ?? null
  const bank = narrowBank(STACK_BANK, subset)

  /** Which pair (or replay) is the live one. A flag reset at the top of
   *  every pair let a pair still sounding when Stop and Begin came within
   *  a second pass its check and play its second tone over the new run;
   *  a token only the newest pair holds cannot. */
  let pair = 0

  function makeTrial(item: (typeof STACK_BANK)[number]): IdentificationTrial {
    const root = 48 + Math.floor(Math.random() * 13) // C3..C4
    const rootFreq = midiToFreq(root)
    const intervals = [...item.payload]

    // Waited out, so the pads arm once the chord has rung and the
    // broken replay sounds one note at a time instead of all at once.
    const playBlock = (ms: number, members: number[] = intervals) =>
      playToneFor(audioEngine, rootFreq, ms, members)

    return {
      expectedId: item.itemId,
      play: () => playBlock(STACK_TIMING.chordMs),
      replayOnWrong: async () => {
        // Broken, then re-stacked. Stop lands between the notes: stopTone
        // silences the one sounding, and the checks keep the rest quiet.
        const mine = ++pair
        await playToneFor(audioEngine, rootFreq, STACK_TIMING.brokenNoteMs)
        for (const semis of intervals) {
          if (mine !== pair) return
          await playToneFor(
            audioEngine,
            midiToFreq(root + semis),
            STACK_TIMING.brokenNoteMs,
          )
        }
        if (mine !== pair) return
        await playBlock(STACK_TIMING.replayChordMs)
      },
      ...(EAR_LAB_WITH_MERC
        ? {
            // The answer's chord, then the pick's, on the same root.
            compare: async (pickedId: string): Promise<void> => {
              const picked = STACK_BANK.find(
                (entry) => entry.itemId === pickedId,
              )
              if (picked === undefined) return
              const mine = ++pair
              await compareSequence(
                () => playBlock(STACK_TIMING.chordMs),
                () => playBlock(STACK_TIMING.chordMs, [...picked.payload]),
                () => mine === pair,
              )
            },
          }
        : {}),
    }
  }

  const controller = useIdentificationController(drill, bank, makeTrial, {
    cancelAudio: () => {
      pair += 1
      audioEngine.stopTone(60)
    },
    subset,
  })

  const itemOf = (id: string | null) =>
    STACK_BANK.find((item) => item.itemId === id) ?? null
  /** A quality as a sentence has it, and standing alone, as on its pad. */
  const nameOf = (id: string): string => STACK_DRILL.inLine(id as Chord)
  const titleOf = (id: string): string => itemOf(id)?.name ?? id
  /** The set's qualities, as a list has them. */
  const listed = (): string[] =>
    bank.map((item) => STACK_DRILL.inList(item.itemId as Chord))

  return (
    <IdentificationDrillView
      title={EAR_DRILLS.stack}
      drillId="stack"
      measures={STACK_DRILL.measures({ faculty: EAR_DRILLS.facultyColor })}
      description={STACK_DRILL.description}
      prompt={STACK_DRILL.prompt}
      listenHint="Listen to the stack…"
      answerHint={STACK_DRILL.question}
      choices={bank.map((item) => ({
        id: item.itemId,
        label: item.label,
        inLine: nameOf(item.itemId),
        sub: item.name,
      }))}
      columns={Math.min(3, bank.length)}
      lessonSet={
        subset
          ? {
              asks: listWords(listed()),
              note: `${subsetLine(listed(), STACK_BANK.length)} ${subsetRatingLine(EAR_DRILLS.stack)}`,
            }
          : undefined
      }
      controller={controller}
      revealName={nameOf}
      revealTitle={titleOf}
      compare={STACK_COMPARE}
      instrument={() => {
        const expected = () => itemOf(controller.expectedId())
        return (
          <GearTrain
            sounding={controller.phase() === 'playing'}
            reveal={
              controller.phase() === 'reveal' && expected()
                ? {
                    intervals: expected()?.payload ?? [],
                    name: expected()?.name ?? '',
                  }
                : null
            }
          />
        )
      }}
      onBack={props.onBack}
    />
  )
}
