// ============================================================
// HairlineDrill — 2AFC pitch discrimination.
//
// Stimulus: two tones separated by the staircase's current gap,
// higher-first at a coin flip, base pitch roved log-uniformly so
// absolute pitch memory cannot substitute for discrimination.
//
// The instrument is a vernier under a loupe: the two tones are two
// hairlines whose gap is the difficulty (shown openly — it is not
// the answer). Which tone was higher stays hidden until the reveal.
// The native room draws it upright, higher on screen for higher, its
// hairlines unnamed until the reveal; there the pads' lamps say which
// tone is sounding (merc/RoomLoupe.tsx).
// ============================================================

import type { JSX } from 'solid-js'
import { createComponent, createSignal, useContext } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { findThresholdDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { HAIRLINE_TIMING } from '@/lib/ear/timing'
import { centSign, formatFixed } from '@/lib/i18n/format'
import { latestThresholdReading } from '@/stores/ear-lab-store'
import { playToneFor } from './ear-sound'
import type { PadState } from './EarStage'
import { Pads, StagePad, StageSkinContext } from './EarStage'
import { HAIRLINE_DRILL } from './hairline-drill.messages'
import { ThresholdDrillView } from './ThresholdDrillView'
import { useThresholdRun } from './use-threshold-run'
import type { VernierLoupeProps } from './VernierLoupe'
import { VernierLoupe } from './VernierLoupe'

interface HairlineDrillProps {
  onBack: () => void
  /** The bench's amber control: open in the sealed protocol — the
   *  pendulums at rest, Begin instead of Practice. */
  ritual?: boolean
}

/** The loupe as the stage draws it: the room's own where it has one,
 *  the older bench's everywhere else. */
function Loupe(props: VernierLoupeProps): JSX.Element {
  const skin = useContext(StageSkinContext)
  return createComponent(skin?.VernierLoupe ?? VernierLoupe, props)
}

interface HairlinePadsProps {
  /** Which tone is sounding: 1, 2, or 0 for neither. */
  sounding: 0 | 1 | 2
  state: (choice: 1 | 2) => PadState
  armed: boolean
  onAnswer: (choice: 1 | 2) => void
}

/** The two pads. Beside the room's upright loupe, which lights no
 *  hairline (a lit one would show which was higher), each carries a lamp
 *  for the tone it names; beside the older one, which lights its own, none
 *  does. The skin the loupe comes from decides. */
function HairlinePads(props: HairlinePadsProps): JSX.Element {
  const upright = useContext(StageSkinContext)?.VernierLoupe !== undefined
  const lamp = (choice: 1 | 2): boolean | undefined =>
    upright ? props.sounding === choice : undefined
  return (
    <Pads columns={2} label={HAIRLINE_DRILL.padsName}>
      <StagePad
        keycap="1"
        label={HAIRLINE_DRILL.pad('first')}
        state={props.state(1)}
        lamp={lamp(1)}
        disabled={!props.armed}
        onClick={() => props.onAnswer(1)}
      />
      <StagePad
        keycap="2"
        label={HAIRLINE_DRILL.pad('second')}
        state={props.state(2)}
        lamp={lamp(2)}
        disabled={!props.armed}
        onClick={() => props.onAnswer(2)}
      />
    </Pads>
  )
}

/** Rove the base log-uniformly across A3..A5. */
function roveBaseFreq(random: () => number): number {
  return 220 * 2 ** (random() * 2)
}

export function HairlineDrill(props: HairlineDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  const drill = findThresholdDrill('hairline')
  if (!drill) throw new Error('hairline drill missing from catalogue')

  const [higherFirst, setHigherFirst] = createSignal(false)
  const [picked, setPicked] = createSignal<1 | 2 | null>(null)
  /** The trial's base, kept so a replay sounds the same two tones. */
  let base = 0

  const run = useThresholdRun(
    drill,
    async (level, api) => {
      if (!api.replay || base === 0) {
        base = roveBaseFreq(Math.random)
        setHigherFirst(Math.random() < 0.5)
        setPicked(null)
      }
      const first = higherFirst()
      const higher = base * 2 ** (level / 1200)

      // Each tone is waited out: the pads arm only once the second has
      // finished sounding, so an answer is never a guess at a tone still
      // in the air.
      api.step(1)
      await playToneFor(
        audioEngine,
        first ? higher : base,
        HAIRLINE_TIMING.toneMs,
      )
      if (api.cancelled()) return
      await new Promise((resolve) => setTimeout(resolve, HAIRLINE_TIMING.gapMs))
      if (api.cancelled()) return
      api.step(2)
      await playToneFor(
        audioEngine,
        first ? base : higher,
        HAIRLINE_TIMING.toneMs,
      )
    },
    // Stop cuts the tone that is already sounding; without this the
    // drill keeps playing after the plate appears.
    { cancelStimulus: () => audioEngine.stopTone(60), replayable: true },
  )

  const answer = (choice: 1 | 2) => {
    if (run.phase() !== 'answer') return
    setPicked(choice)
    run.answerCorrect(choice === (higherFirst() ? 1 : 2))
  }

  /** The higher tone, as the loupe and the verdict's messages name it. */
  const higherTone = () => (higherFirst() ? 'first' : 'second')
  /** A gap with its sign: "12.5¢". */
  const gapOf = (cents: number) => `${formatFixed(cents, 1)}${centSign()}`
  const gap = () => gapOf(run.level())

  const padState = (choice: 1 | 2): PadState => {
    if (run.phase() !== 'reveal') return null
    if (choice === (higherFirst() ? 1 : 2)) return 'right'
    if (choice === picked()) return 'wrong'
    return null
  }

  const sounding = () =>
    run.phase() === 'stimulus' || run.replaying()
      ? (run.stimulusStep() as 0 | 1 | 2)
      : 0

  return (
    <ThresholdDrillView
      title={EAR_DRILLS.hairline}
      drillId="hairline"
      parts={2}
      // The ruler starts low enough for the whole paragraph, which needs
      // five lines at 1280 px and wider; three cut it at "readi…". On a
      // narrower desk five would still cut it, and the card keeps three.
      descriptionLines={5}
      measures={HAIRLINE_DRILL.measures({
        faculty: EAR_DRILLS.facultyResolution,
      })}
      description={HAIRLINE_DRILL.description}
      prompt={HAIRLINE_DRILL.prompt}
      listenHint="Listen…"
      answerHint={HAIRLINE_DRILL.question}
      levelCaption={HAIRLINE_DRILL.caption}
      levelLabel={gap}
      unitLabel={EAR_DRILLS.unitCents}
      unitShort={centSign()}
      // The longer verdict, a wrong answer, at the starting gap: the
      // console keeps room for it from the first question. Not at the
      // widest gap: at 375x553 a 200.0¢ verdict takes a second line, and
      // room held for that from the first question lifts the loupe's
      // readout under the "About Hairline" bar for the whole run. A run
      // that widens to three figures makes that room when its first such
      // trial starts.
      revealReserve={HAIRLINE_DRILL.wrong('second', {
        gap: gapOf(drill.staircase.start),
      })}
      latestValue={() => latestThresholdReading('hairline')?.value ?? null}
      ritual={props.ritual}
      run={run}
      instrument={() => (
        <Loupe
          gap={run.level()}
          sounding={sounding()}
          reveal={run.phase() === 'reveal' ? higherTone() : null}
        />
      )}
      pads={() => (
        <HairlinePads
          sounding={sounding()}
          state={padState}
          armed={run.phase() === 'answer'}
          onAnswer={answer}
        />
      )}
      keys={() => [
        { key: '1', action: () => answer(1) },
        { key: '2', action: () => answer(2) },
      ]}
      revealLine={() =>
        run.lastCorrect() === true
          ? HAIRLINE_DRILL.right(higherTone(), { gap: gap() })
          : HAIRLINE_DRILL.wrong(higherTone(), { gap: gap() })
      }
      widens={HAIRLINE_DRILL.widens}
      onBack={props.onBack}
    />
  )
}
