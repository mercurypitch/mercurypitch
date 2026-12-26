// ============================================================
// DriftDrill — tempo drift detection, three ways.
//
// A click train holds its tempo for five clicks, then for six more
// it gains the staircase's level in percent, loses it, or holds —
// a third each, the steady third being the catch. Steady, faster or
// slower. The reading is the smallest drift the ear still catches,
// in percent of tempo.
//
// The instrument is a metronome whose lamps light click by click at
// even spacing and whose arm stays upright until the reveal, when it
// leans the way the tempo went.
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal, For } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import type { DriftWay } from '@/lib/ear/beat'
import { driftOnsetsMs, pickDriftWay } from '@/lib/ear/beat'
import { findThresholdDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { DRIFT_TIMING } from '@/lib/ear/timing'
import { percentSign } from '@/lib/i18n/format'
import { latestThresholdReading } from '@/stores/ear-lab-store'
import type { ScheduledClick } from './click-synth'
import { scheduleClick } from './click-synth'
import { DRIFT_DRILL } from './drift-drill.messages'
import { IconFaster, IconSlower, IconSteady } from './ear-icons'
import { useEarRoom } from './ear-room-context'
import type { PadState } from './EarStage'
import { Pads, StagePad } from './EarStage'
import { MetronomeColumn } from './MetronomeColumn'
import { readingText } from './reading-text'
import { ThresholdDrillView } from './ThresholdDrillView'
import type { StimulusApi } from './use-threshold-run'
import { useThresholdRun } from './use-threshold-run'

interface DriftDrillProps {
  onBack: () => void
}

const WAYS: ReadonlyArray<{
  way: DriftWay
  key: string
  icon: () => JSX.Element
}> = [
  { way: 'steady', key: '1', icon: () => <IconSteady /> },
  { way: 'faster', key: '2', icon: () => <IconFaster /> },
  { way: 'slower', key: '3', icon: () => <IconSlower /> },
]

const CLICKS = DRIFT_TIMING.steadyClicks + DRIFT_TIMING.driftClicks

export function DriftDrill(props: DriftDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  const room = useEarRoom()
  const drill = findThresholdDrill('drift')
  if (!drill) throw new Error('drift drill missing from catalogue')

  const [way, setWay] = createSignal<DriftWay>('steady')
  const [picked, setPicked] = createSignal<DriftWay | null>(null)
  let scheduled: ScheduledClick[] = []
  let timers: Array<ReturnType<typeof setTimeout>> = []

  function cancelStimulus(): void {
    for (const timer of timers) clearTimeout(timer)
    timers = []
    for (const click of scheduled) click.cancel()
    scheduled = []
  }

  async function playStimulus(level: number, api: StimulusApi): Promise<void> {
    await audioEngine.init()
    await audioEngine.resume()
    const ctx = audioEngine.getAudioContext()
    if (!ctx || api.cancelled()) return

    cancelStimulus()
    // A replay sounds the same train: the same way, at the same level.
    const current = api.replay ? way() : pickDriftWay(Math.random)
    if (!api.replay) {
      setWay(current)
      setPicked(null)
    }
    const onsets = driftOnsetsMs(
      DRIFT_TIMING.periodMs,
      level,
      current,
      DRIFT_TIMING.steadyClicks,
      DRIFT_TIMING.driftClicks,
    )
    const start = ctx.currentTime + DRIFT_TIMING.leadInS
    const click = {
      voice: room.clickVoice(),
      gainLevel: room.volume() * audioEngine.getVolume(),
    }
    for (const [i, onset] of onsets.entries()) {
      scheduled.push(scheduleClick(ctx, start + onset / 1000, click))
      timers.push(
        setTimeout(
          () => {
            if (!api.cancelled()) api.step(i + 1)
          },
          DRIFT_TIMING.leadInS * 1000 + onset,
        ),
      )
    }
    await new Promise<void>((resolve) => {
      timers.push(
        setTimeout(
          () => resolve(),
          DRIFT_TIMING.leadInS * 1000 +
            (onsets[onsets.length - 1] ?? 0) +
            DRIFT_TIMING.tailMs,
        ),
      )
    })
  }

  const run = useThresholdRun(drill, playStimulus, {
    cancelStimulus,
    replayable: true,
  })

  const answer = (choice: DriftWay) => {
    if (run.phase() !== 'answer') return
    setPicked(choice)
    run.answerCorrect(choice === way())
  }

  const padState = (choice: DriftWay): PadState => {
    if (run.phase() !== 'reveal') return null
    if (choice === way()) return 'right'
    if (choice === picked()) return 'wrong'
    return null
  }

  /** How far the tempo drifts, in percent: its number, and with its sign. */
  const drifts = () => readingText('drift', run.level())
  const percent = () => `${drifts()}${percentSign()}`

  return (
    <ThresholdDrillView
      title={EAR_DRILLS.drift}
      drillId="drift"
      measures={DRIFT_DRILL.measures({ faculty: EAR_DRILLS.facultyTime })}
      description={DRIFT_DRILL.description}
      prompt={DRIFT_DRILL.prompt}
      listenHint="Listen to the train…"
      answerHint={DRIFT_DRILL.question}
      levelCaption={DRIFT_DRILL.caption}
      levelLabel={percent}
      unitLabel={EAR_DRILLS.unitTempo}
      unitShort={percentSign()}
      latestValue={() => latestThresholdReading('drift')?.value ?? null}
      run={run}
      instrument={() => (
        <MetronomeColumn
          count={CLICKS}
          lit={run.phase() === 'stimulus' ? run.stimulusStep() : 0}
          steady={DRIFT_TIMING.steadyClicks}
          reveal={
            run.phase() === 'reveal' ? { way: way(), percent: drifts() } : null
          }
        />
      )}
      pads={() => (
        <Pads columns={3} label={DRIFT_DRILL.padsName}>
          <For each={WAYS}>
            {(choice) => (
              <StagePad
                keycap={choice.key}
                label={DRIFT_DRILL.pad(choice.way)}
                icon={choice.icon()}
                state={padState(choice.way)}
                disabled={run.phase() !== 'answer'}
                onClick={() => answer(choice.way)}
              />
            )}
          </For>
        </Pads>
      )}
      keys={() =>
        WAYS.map((choice) => ({
          key: choice.key,
          action: () => answer(choice.way),
        }))
      }
      revealLine={() =>
        run.lastCorrect() === true
          ? DRIFT_DRILL.right(way(), { percent: percent() })
          : DRIFT_DRILL.wrong(way(), { percent: percent() })
      }
      widens={DRIFT_DRILL.widens}
      onBack={props.onBack}
    />
  )
}
