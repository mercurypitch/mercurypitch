// ============================================================
// ContourDrill — up, down or same, at speed.
//
// The fast, low-stakes warm-up of the Shape faculty. Items are
// gap tiers, not answers: each trial draws its direction fresh,
// and as the rating climbs the tiers shrink from wide leaps
// toward the hairline gaps where contour meets discrimination.
//
// The instrument is a drum recorder's stylus: it draws the first
// tone level and waits — the second segment is the answer.
//
// In the native room a miss offers Compare: the pair as it went, then
// the pair the pick names, from the same first tone and by the same
// gap.
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { CONTOUR_BANK } from '@/lib/ear/banks'
import { findIdentificationDrill } from '@/lib/ear/drills'
import { compareSequence, CONTOUR_TIMING, sleep } from '@/lib/ear/timing'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import { IconDown, IconSame, IconUp } from './ear-icons'
import { playToneFor } from './ear-sound'
import type { IdentificationCompare } from './IdentificationDrillView'
import { IdentificationDrillView } from './IdentificationDrillView'
import type { ContourDirection } from './StylusTrace'
import { StylusTrace } from './StylusTrace'
import type { IdentificationTrial } from './use-identification-controller'
import { useIdentificationController } from './use-identification-controller'

// A name follows "That was" (IdentificationDrillView) and stands in Merc's
// line over the plate ("Up slipped to the same twice."), so it is written
// lower case: "That was the same."
const DIRECTIONS = [
  { id: 'up', label: 'Up', name: 'up', icon: () => <IconUp /> },
  { id: 'down', label: 'Down', name: 'down', icon: () => <IconDown /> },
  { id: 'same', label: 'Same', name: 'the same', icon: () => <IconSame /> },
] as const

function asDirection(id: string | null): ContourDirection | null {
  return id === 'up' || id === 'down' || id === 'same' ? id : null
}

/** A pair by the way it went, as it is said. */
const SPOKEN: Readonly<Record<ContourDirection, string>> = {
  up: 'rise',
  down: 'fall',
  same: 'repeated note',
}

/** Compare's words, for the native room alone. */
const CONTOUR_COMPARE: IdentificationCompare | undefined = EAR_LAB_WITH_MERC
  ? {
      names: (answerId, pickId) => ({
        answer: `the ${SPOKEN[asDirection(answerId) ?? 'same']}`,
        pick: SPOKEN[asDirection(pickId) ?? 'same'],
      }),
    }
  : undefined

export function ContourDrill(props: { onBack: () => void }): JSX.Element {
  const { audioEngine } = useEngines()
  const drill = findIdentificationDrill('contour')
  if (!drill) throw new Error('contour drill missing from catalogue')

  const [sounding, setSounding] = createSignal<0 | 1 | 2>(0)
  /** The pair's gap in cents, for the reveal. */
  const [gap, setGap] = createSignal(0)

  /** Which pair (or replay) is the live one. A flag reset at the top of
   *  every pair let a pair still sounding when Stop and Begin came within
   *  a second pass its check and play its second tone over the new run;
   *  a token only the newest pair holds cannot. */
  let pair = 0

  function makeTrial(item: (typeof CONTOUR_BANK)[number]): IdentificationTrial {
    const gapCents = item.payload[0]
    const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]
    const base = 220 * 2 ** (Math.random() * 1.5)
    /** Where the second tone lands for a way of going, by this gap. */
    const secondFor = (way: ContourDirection): number =>
      way === 'same'
        ? base
        : base * 2 ** (((way === 'up' ? 1 : -1) * gapCents) / 1200)

    /** One pair, both tones whole, while `mine` is the live pair.
     *  playTone resolves on scheduling and the second note would
     *  otherwise cut the first at the gap. Stop lands between the
     *  awaits: stopTone silences the tone sounding now, and the check
     *  keeps the next from sounding after it. False once silenced. */
    const soundPair = async (
      way: ContourDirection,
      toneMs: number,
      gapMs: number,
      mine: number,
    ): Promise<boolean> => {
      setSounding(1)
      await playToneFor(audioEngine, base, toneMs)
      if (mine !== pair) return false
      await sleep(gapMs)
      if (mine !== pair) return false
      setSounding(2)
      await playToneFor(audioEngine, secondFor(way), toneMs)
      setSounding(0)
      return mine === pair
    }

    const playPair = async (toneMs: number, gapMs: number): Promise<void> => {
      setGap(gapCents)
      await soundPair(direction.id, toneMs, gapMs, ++pair)
    }

    return {
      expectedId: direction.id,
      play: () => playPair(CONTOUR_TIMING.toneMs, CONTOUR_TIMING.gapMs),
      replayOnWrong: () =>
        playPair(CONTOUR_TIMING.replayToneMs, CONTOUR_TIMING.replayGapMs),
      ...(EAR_LAB_WITH_MERC
        ? {
            // The pair as it went, then as the pick says it went.
            compare: async (pickedId: string): Promise<void> => {
              const picked = asDirection(pickedId)
              if (picked === null) return
              const mine = ++pair
              const { toneMs, gapMs } = CONTOUR_TIMING
              await compareSequence(
                () => soundPair(direction.id, toneMs, gapMs, mine),
                () => soundPair(picked, toneMs, gapMs, mine),
                () => mine === pair,
              )
            },
          }
        : {}),
    }
  }

  const controller = useIdentificationController(
    drill,
    CONTOUR_BANK,
    makeTrial,
    {
      cancelAudio: () => {
        pair += 1
        setSounding(0)
        audioEngine.stopTone(60)
      },
    },
  )

  return (
    <IdentificationDrillView
      title="Contour"
      drillId="contour"
      measures="Shape · direction"
      description="Two quick tones: up, down or the same? Easy until the gaps shrink: the top tier plays quarter-tone and finer moves, where contour hearing meets raw discrimination."
      prompt="Two quick tones. Which way did the second one go?"
      listenHint="Listen…"
      answerHint="Which way did it move?"
      choices={DIRECTIONS.map((d) => ({
        id: d.id,
        label: d.label,
        inLine: d.name,
        icon: d.icon,
      }))}
      columns={3}
      controller={controller}
      revealName={(id) => DIRECTIONS.find((d) => d.id === id)?.name ?? id}
      compare={CONTOUR_COMPARE}
      instrument={() => (
        <StylusTrace
          sounding={controller.phase() === 'playing' ? sounding() : 0}
          armed={controller.phase() === 'answer'}
          reveal={
            controller.phase() === 'reveal' &&
            asDirection(controller.expectedId()) !== null
              ? {
                  direction: asDirection(controller.expectedId()) ?? 'same',
                  wrong:
                    controller.answeredId() !== controller.expectedId()
                      ? asDirection(controller.answeredId())
                      : null,
                  cents: gap(),
                }
              : null
          }
        />
      )}
      onBack={props.onBack}
    />
  )
}
