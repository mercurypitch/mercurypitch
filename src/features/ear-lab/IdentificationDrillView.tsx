// ============================================================
// IdentificationDrillView — the button drills on the stage (Leap,
// Stack, Contour). Same skeleton as Home minus the cadence and mic
// machinery: the prompt sounds, the pads name it, the reveal colours
// the truth AND says it, and the plate reports the rating with its
// movement this run.
//
// Mirrors ThresholdDrillView on the Ruler-A side.
//
// On a phone build with the Ear Lab with Merc it also hands the native
// room what it draws on its own (`room`, stage-room.ts): the round line,
// the rating's move at the verdict, the plate in numbers, and Compare on
// a miss for a drill whose pick is a sound of its own. A run a station
// row or Today's button asked for starts as the room opens. A slip on
// the plate between two of the drill's items starts a pair practice on
// them (pair-practice.ts), which rates nothing and ends on a plate of
// its own.
//
// A lesson's set of some of the drill's items (lib/ear/subsets.ts) is
// given only its own pads; the view says at idle what the set asks, on
// the Begin pad on either face and in a sentence where the console has
// room, and names the rating as the set's.
// ============================================================

import type { JSX } from 'solid-js'
import { createEffect, For, onMount, Show, untrack } from 'solid-js'
import { isProvisional, PROVISIONAL_ATTEMPTS } from '@/lib/ear/elo'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import { useArmingCue } from './arming-cue'
import { IconPlay } from './ear-icons'
import { EAR_STAGE } from './ear-stage.messages'
import type { PadState, StageKey } from './EarStage'
import { ConsoleNote, EndPlate, OutcomeDots, Pads, PlateBadge, PlateDelta, PlateLine, PlayPad, StagePad, } from './EarStage'
import { IDENTIFICATION_DRILL } from './identification-drill.messages'
import { useLastCall } from './reveal-pacing'
import { slipsOf } from './slips'
import type { PlateSlip, RoomCompare, RoomPlate, StageRoom } from './stage-room'
import { identificationBeat, ratedRunPlate, takeRoomStart } from './stage-room'
import { EarStage } from './stage-switch'
import type { IdentificationOutcome, useIdentificationController, } from './use-identification-controller'

export interface IdentificationChoice {
  id: string
  label: string
  /** The label inside a sentence, where the pad writes it otherwise: "up" of
   *  "Up" (PlateSlip's answeredInLine). */
  inLine?: string
  sub?: string
  /** Drawn over the name in the native room (StagePad's icon). */
  icon?: () => JSX.Element
}

interface IdentificationDrillViewProps {
  title: string
  drillId: string
  /** The bench caption: what the instrument measures. */
  measures: string
  description: string
  /** The task in one line, shown at idle. */
  prompt: string
  listenHint: string
  answerHint: string
  choices: IdentificationChoice[]
  /** A lamp per pad, lit while its stimulus sounds (The Pull). */
  padLamp?: (choiceId: string) => boolean
  /** Pads per row (6 for Leap, 3 for Stack and Contour). */
  columns: number
  /** Narrow rungs in one row rather than labelled pads. */
  compact?: boolean
  controller: ReturnType<typeof useIdentificationController>
  /** Reveal copy for a choice, e.g. "Minor 6th", written to follow "That
   *  was": the name inside a sentence. */
  revealName: (choiceId: string) => string
  /** The same name standing alone, after "Yes." and on a round's mark: the
   *  drill's own form where its name opens lower case in a sentence ("the
   *  first, Ti leaning to Do′"), or the same name where its case says
   *  something: a chord's numeral is lower case for minor ("ii-V-I").
   *  Without it the stage upper-cases the first letter of the name in line. */
  revealTitle?: (choiceId: string) => string
  /** "named" unless the answer was tapped or sung back: the case of the
   *  sentence that says what the singer gave. */
  answerVerb?: 'named' | 'tapped' | 'sang'
  /** After a miss, where it went wrong: "first slip at note 2". */
  slipNote?: () => string | undefined
  /** The answers are the places a coin put the notes in, not what was heard:
   *  The Pull's "the first" and "the second". Which was taken for which says
   *  nothing of the ear, so the plate and Merc's line over it name no slip. */
  answersArePlaces?: boolean
  /** The drill's instrument, reactive to the controller. */
  instrument: () => JSX.Element
  /** A console of the drill's own in place of the choice pads — Echo's
   *  ladder, which answers through the controller itself. */
  answerConsole?: () => JSX.Element
  /** The keys for that console; replaces the digit keys. */
  answerKeys?: () => StageKey[]
  /** Under the description at idle: a mode toggle, a mic warning. */
  idleAside?: JSX.Element
  /** A lesson's set: what it asks in a few words for the Begin pad ("P4,
   *  TT, P5 and P8"), and the sentence the console says under it where
   *  it has room. The plate then names the rating as the set's own. */
  lessonSet?: { asks: string; note: string }
  /** Starts a run; the controller's start unless the drill has to
   *  acquire something (a microphone) first. */
  onStart?: () => void
  /** The stage's mode word while running; "rating run" by default. */
  runMode?: () => string
  onBack: () => void
  /** The back control's label when back is not the bench. */
  backLabel?: string
  /** Compare on a miss, in the native room only: the drill's names for
   *  the answer and the pick, and what the two differ by where it can
   *  say. For a drill whose trials can sound a pick (trial.compare). */
  compare?: IdentificationCompare
}

/** A drill's words for Compare (stage-room.ts RoomCompare). */
export interface IdentificationCompare {
  names: (answerId: string, pickId: string) => { answer: string; pick: string }
  difference?: (answerId: string, pickId: string) => string | null
}

/** The same text with its first letter upper case: a drill's name for a
 *  choice standing alone, until the drill gives that form itself. */
export const sentenceCase = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1)

export function IdentificationDrillView(
  props: IdentificationDrillViewProps,
): JSX.Element {
  // No cleanup here: the controller registers its own onCleanup, so
  // disposing from the view too would just double up.
  const phase = () => props.controller.phase()
  const start = () => {
    if (props.onStart) props.onStart()
    else props.controller.start()
  }
  const running = () => phase() !== 'idle' && phase() !== 'done'
  const correct = () =>
    props.controller.answeredId() === props.controller.expectedId()
  /** Auto-advance off: the verdict waits for the Next pad. */
  const parked = () => props.controller.parked()

  const ratingLine = () =>
    `Rating ${Math.round(props.controller.rating().rating)}${
      isProvisional(props.controller.rating()) ? ' · settling' : ''
    }`

  const progress = () =>
    running()
      ? `Round ${Math.min(
          props.controller.round() + 1,
          props.controller.totalRounds,
        )} of ${props.controller.totalRounds} · ${ratingLine()}`
      : ratingLine()

  /** A choice's name standing alone (revealTitle). */
  const titleOf = (id: string): string =>
    props.revealTitle?.(id) ?? sentenceCase(props.revealName(id))

  const status = () => {
    switch (phase()) {
      case 'playing':
        return props.listenHint
      case 'answer':
        return props.answerHint
      case 'reveal': {
        const expected = props.controller.expectedId()
        if (expected === null) return ''
        // A reveal name is written to follow "That was", so Pull's starts
        // lower case ("the first, Ti leaning to Do′"). After "Yes." it opens
        // a sentence of its own, standing alone.
        return correct()
          ? IDENTIFICATION_DRILL.right({ answer: titleOf(expected) })
          : IDENTIFICATION_DRILL.wrong({ answer: props.revealName(expected) })
      }
      default:
        return props.prompt
    }
  }

  const tone = () =>
    phase() !== 'reveal'
      ? ('neutral' as const)
      : correct()
        ? ('right' as const)
        : ('wrong' as const)

  /** Where the run's rating lives: a lesson's set rates apart. */
  const ratingSource = (): string =>
    props.lessonSet === undefined
      ? IDENTIFICATION_DRILL.ratingSource({ drill: props.title })
      : IDENTIFICATION_DRILL.ratingSourceSet({ drill: props.title })

  /** A round's mark on the plate: what it was, and on a miss what the
   *  singer answered. */
  const outcomeTitle = (outcome: IdentificationOutcome): string =>
    outcome.correct
      ? titleOf(outcome.expectedId)
      : IDENTIFICATION_DRILL.missed({
          answer: titleOf(outcome.expectedId),
          pick: props.revealName(outcome.answeredId),
        })

  /** Keycaps only where a digit can name the choice. */
  const keycap = (index: number): string | undefined =>
    props.choices.length <= 9 ? String(index + 1) : undefined

  const padState = (id: string): PadState => {
    if (phase() !== 'reveal') return null
    if (id === props.controller.expectedId()) return 'right'
    if (id === props.controller.answeredId()) return 'wrong'
    return null
  }

  const keys = (): StageKey[] => {
    if (phase() === 'idle') {
      return [{ key: 'Space', action: () => start() }]
    }
    if (parked()) {
      return [{ key: 'Space', action: () => props.controller.next() }]
    }
    if (props.answerKeys) return props.answerKeys()
    if (phase() !== 'answer' || props.choices.length > 9) return []
    return props.choices.map((choice, i) => ({
      key: String(i + 1),
      action: () => props.controller.answer(choice.id),
    }))
  }

  // The rating as the round opened, so the plate can say where the
  // answer moved it.
  let ratingBefore = 0
  createEffect(() => {
    if (phase() === 'playing') {
      ratingBefore = untrack(() => props.controller.rating().rating)
    }
  })

  useArmingCue(() => phase() === 'answer')

  /** A choice as the plate names it: its sub, its label, or its reveal,
   *  as the drill writes it. Upper-casing the first letter turned
   *  Cadence's vi into a "Vi" that is no chord. */
  const plateName = (id: string): string => {
    const choice = props.choices.find((entry) => entry.id === id)
    return choice?.sub ?? choice?.label ?? props.revealName(id)
  }
  /** The same inside a sentence, where the drill has it otherwise there. */
  const inLine = (id: string): string | undefined =>
    props.choices.find((entry) => entry.id === id)?.inLine

  /** Compare, for a drill that offers it: the miss on the stage, named. */
  function roomCompare(words: IdentificationCompare): RoomCompare {
    const miss = (): { answer: string; pick: string } | null => {
      const answer = props.controller.expectedId()
      const pick = props.controller.answeredId()
      if (!props.controller.comparable() || answer === null || pick === null) {
        return null
      }
      return { answer, pick }
    }
    return {
      offered: () => props.controller.comparable(),
      allowed: () => props.controller.compareAllowed(),
      play: () => void props.controller.compare(),
      names: () => {
        const ids = miss()
        return ids === null ? null : words.names(ids.answer, ids.pick)
      },
      difference: () => {
        const ids = miss()
        return ids === null || words.difference === undefined
          ? null
          : words.difference(ids.answer, ids.pick)
      },
    }
  }

  /** What the native room draws on its own; nothing on any other build. */
  const room: StageRoom | undefined = EAR_LAB_WITH_MERC
    ? {
        run: () =>
          props.controller.practice() === null ? 'rated' : 'practice',
        practising: () => {
          const pair = props.controller.practice()
          return pair === null ? null : [plateName(pair[0]), plateName(pair[1])]
        },
        short: () => props.controller.short(),
        beat: () => identificationBeat(phase()),
        sounding: () => phase() === 'playing' || props.controller.replaying(),
        get prompt() {
          return props.prompt
        },
        line: () =>
          running()
            ? {
                kind: 'rounds',
                round: Math.min(
                  props.controller.round() + 1,
                  props.controller.totalRounds,
                ),
                total: props.controller.totalRounds,
                answered:
                  props.controller.round() + (phase() === 'reveal' ? 1 : 0),
              }
            : null,
        replay: {
          allowed: () => props.controller.replayAllowed(),
          play: () => void props.controller.replay(),
        },
        // A drill offers Compare or it does not, for the stage's life.
        compare:
          // eslint-disable-next-line solid/reactivity -- read once, as the stage mounts
          props.compare === undefined ? undefined : roomCompare(props.compare),
        parked: () => props.controller.parked(),
        next: () => props.controller.next(),
        pause: () => props.controller.pause(),
        hold: () => props.controller.holdQuestion(),
        held: () => props.controller.held(),
        resume: () => void props.controller.resumeQuestion(),
        abandon: () => props.controller.abandon(),
        plate: (): RoomPlate | null => {
          const result = props.controller.result()
          if (result === null) return null
          const outcomes = result.outcomes.map((outcome) => ({
            correct: outcome.correct,
            title: outcomeTitle(outcome),
          }))
          // A slip between two of the drill's items offers practice on them.
          const kept = props.answersArePlaces === true ? [] : result.outcomes
          const slips = slipsOf(kept, plateName).map((slip): PlateSlip => {
            const pair = props.controller.practicePair(
              slip.expectedId,
              slip.answeredId,
            )
            const named = { ...slip, answeredInLine: inLine(slip.answeredId) }
            return pair === null
              ? named
              : { ...named, practise: () => props.controller.practise(pair) }
          })
          const practice = props.controller.practice()
          return ratedRunPlate(
            {
              rating: Math.round(result.rating.rating),
              before: Math.round(result.rating.rating - result.ratingDelta),
              source: ratingSource(),
              owner: { drill: props.title, set: props.lessonSet !== undefined },
              settling: isProvisional(result.rating)
                ? PROVISIONAL_ATTEMPTS - result.rating.attempts
                : null,
              rounds: result.total,
              right: result.correct,
              rightWord: props.answerVerb ?? 'named',
              replays: props.controller.replays(),
              outcomes,
              slips,
            },
            practice === null
              ? null
              : [plateName(practice[0]), plateName(practice[1])],
          )
        },
        again: () => start(),
      }
    : undefined

  // A station row or Today's button asked for a run: it starts as the
  // room opens, still inside the tap that opened it.
  onMount(() => {
    if (!EAR_LAB_WITH_MERC) return
    const request = takeRoomStart(props.drillId)
    if (request !== null && phase() === 'idle') start()
  })

  const lastCall = useLastCall(phase, () => {
    const expected = props.controller.expectedId()
    const answered = props.controller.answeredId()
    // A pair practice moves no rating, so it says none.
    const move =
      props.controller.practice() === null
        ? `Rating ${Math.round(ratingBefore)} → ${Math.round(
            props.controller.rating().rating,
          )}`
        : undefined
    const named =
      !correct() && answered !== null && answered !== expected
        ? IDENTIFICATION_DRILL.answered(props.answerVerb ?? 'named', {
            pick: props.revealName(answered),
          })
        : undefined
    const slip = correct() ? undefined : props.slipNote?.()
    return {
      correct: correct(),
      line: status(),
      consequence: [named, slip, move]
        .filter((part) => part !== undefined)
        .join(' · '),
      label: `Round ${props.controller.round() + 1}`,
    }
  })

  return (
    <EarStage
      drillId={props.drillId}
      name={props.title}
      measures={props.measures}
      description={props.description}
      mode={
        phase() === 'idle'
          ? 'on the bench'
          : (props.runMode?.() ?? 'rating run')
      }
      progress={progress()}
      status={status()}
      tone={tone()}
      keys={keys}
      focusConsole={() => phase() === 'answer' || parked()}
      onBack={props.onBack}
      backLabel={props.backLabel}
      onStop={running() ? () => props.controller.stop() : undefined}
      lastCall={lastCall}
      armed={() => phase() === 'answer'}
      done={() => phase() === 'done'}
      room={room}
      instrument={props.instrument}
      console={() => (
        <Show
          when={running()}
          fallback={
            <>
              <PlayPad
                label={EAR_STAGE.begin}
                sub={
                  props.lessonSet === undefined
                    ? IDENTIFICATION_DRILL.rounds(props.controller.totalRounds)
                    : IDENTIFICATION_DRILL.roundsAsking(
                        props.controller.totalRounds,
                        { asks: props.lessonSet.asks },
                      )
                }
                keycap="Space"
                icon={<IconPlay size={20} />}
                onClick={() => start()}
              />
              <Show when={props.lessonSet}>
                {(set) => <ConsoleNote>{set().note}</ConsoleNote>}
              </Show>
              {props.idleAside}
            </>
          }
        >
          <Show
            when={parked()}
            fallback={
              <PlayPad
                state={phase() === 'answer' ? 'armed' : 'sounding'}
                label={
                  phase() === 'answer'
                    ? 'Your call'
                    : phase() === 'reveal' && !props.controller.replaying()
                      ? 'Next'
                      : 'Listening'
                }
              />
            }
          >
            <PlayPad
              label="Next"
              keycap="Space"
              icon={<IconPlay size={20} />}
              onClick={() => props.controller.next()}
            />
          </Show>
          <Show
            when={props.answerConsole}
            fallback={
              <Pads
                columns={props.columns}
                compact={props.compact}
                label={props.answerHint}
              >
                <For each={props.choices}>
                  {(choice, i) => (
                    <StagePad
                      keycap={keycap(i())}
                      label={choice.label}
                      sub={choice.sub}
                      icon={choice.icon?.()}
                      state={padState(choice.id)}
                      lamp={props.padLamp?.(choice.id)}
                      disabled={phase() !== 'answer'}
                      onClick={() => props.controller.answer(choice.id)}
                    />
                  )}
                </For>
              </Pads>
            }
          >
            {(answerConsole) => answerConsole()()}
          </Show>
        </Show>
      )}
      plate={() => (
        <Show when={props.controller.result()}>
          {(result) => (
            <EndPlate
              kicker="Rating"
              value={String(Math.round(result().rating.rating))}
              unit={ratingSource()}
              note={
                <PlateDelta delta={result().ratingDelta} label="this run" />
              }
              onAgain={() => start()}
              onBack={props.onBack}
              backLabel={props.backLabel}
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
              </PlateLine>
              <OutcomeDots
                outcomes={result().outcomes.map((outcome) => ({
                  correct: outcome.correct,
                  title: outcomeTitle(outcome),
                }))}
              />
            </EndPlate>
          )}
        </Show>
      )}
    />
  )
}
