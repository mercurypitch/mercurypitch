// ============================================================
// GridDrill — The Grid: timing resolution in milliseconds.
//
// Six clicks on a steady lattice, one of the last four nudged off
// it by the staircase's current level; say which. Perception only
// — no tapping — so the round trip the app's latency wizard measures
// never contaminates the reading: the stimulus is scheduled
// sample-accurately on the audio clock (click-synth) and the
// answer is a button.
//
// The lattice's chase light steps ON THE GRID as the clicks land,
// and deliberately never shows which click was off; the reveal
// pushes the off pallet out of line, early or late.
//
// Scheduled clicks are held as handles so Stop can silence a
// stimulus already committed to the audio clock.
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal, For } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { findThresholdDrill } from '@/lib/ear/drills'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import type { GridPattern } from '@/lib/ear/grid-pattern'
import { generateGridPattern, GRID_ANSWER_POSITIONS, gridPatternDuration, gridPlace, } from '@/lib/ear/grid-pattern'
import { GRID_TIMING } from '@/lib/ear/timing'
import { withUnit } from '@/lib/i18n/format'
import { EAR_LAB_WITH_MERC } from '@/lib/native-build'
import { latestThresholdReading } from '@/stores/ear-lab-store'
import type { ScheduledClick } from './click-synth'
import { scheduleClick } from './click-synth'
import { EAR_ROOM } from './ear-room.messages'
import { useEarRoom } from './ear-room-context'
import { formatEarVolume } from './ear-sound'
import type { PadState } from './EarStage'
import { ConsoleLink, Pads, StagePad } from './EarStage'
import { EscapementLattice } from './EscapementLattice'
import { GRID_DRILL } from './grid-drill.messages'
import { ThresholdDrillView } from './ThresholdDrillView'
import type { StimulusApi } from './use-threshold-run'
import { useThresholdRun } from './use-threshold-run'

interface GridDrillProps {
  onBack: () => void
}

export function GridDrill(props: GridDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  const room = useEarRoom()
  const drill = findThresholdDrill('the-grid')
  if (!drill) throw new Error('the-grid drill missing from catalogue')

  const [pattern, setPattern] = createSignal<GridPattern | null>(null)
  const [picked, setPicked] = createSignal<number | null>(null)
  let scheduled: ScheduledClick[] = []
  let stepTimers: Array<ReturnType<typeof setTimeout>> = []

  /** Silence the whole stimulus: the pending pallet timers AND the
   *  oscillators already handed to the audio clock. Clearing the
   *  timers alone would leave the clicks sounding. */
  function cancelStimulus(): void {
    for (const timer of stepTimers) clearTimeout(timer)
    stepTimers = []
    for (const click of scheduled) click.cancel()
    scheduled = []
  }

  async function playStimulus(level: number, api: StimulusApi): Promise<void> {
    await audioEngine.init()
    await audioEngine.resume()
    const ctx = audioEngine.getAudioContext()
    if (!ctx || api.cancelled()) return

    cancelStimulus()

    // A replay sounds the same lattice with the same click nudged.
    const kept = api.replay ? pattern() : null
    const current = kept ?? generateGridPattern(level)
    if (kept === null) {
      setPattern(current)
      setPicked(null)
    }
    const start = ctx.currentTime + GRID_TIMING.leadInS
    // Clicks bypass the engine, so the room's level is applied here:
    // the stage volume on top of the app's, the same as every tone.
    const click = {
      voice: room.clickVoice(),
      gainLevel: room.volume() * audioEngine.getVolume(),
    }

    for (const [i, offset] of current.clickTimes.entries()) {
      scheduled.push(scheduleClick(ctx, start + offset, click))
      // The chase light rides on setTimeout — close enough for eyes;
      // only the audio needs (and gets) the sample-accurate clock. In
      // the native room it keeps to the lattice: a lamp that lit when
      // its nudged click sounded would show the eye what the ear is
      // asked, so all six light alike.
      const lit =
        EAR_LAB_WITH_MERC && i === current.displacedIndex
          ? offset - current.shiftMs / 1000
          : offset
      stepTimers.push(
        setTimeout(
          () => {
            if (!api.cancelled()) api.step(i + 1)
          },
          (GRID_TIMING.leadInS + lit) * 1000,
        ),
      )
    }

    await new Promise<void>((resolve) => {
      stepTimers.push(
        setTimeout(
          () => resolve(),
          (GRID_TIMING.leadInS + gridPatternDuration(current)) * 1000 +
            GRID_TIMING.tailMs,
        ),
      )
    })
  }

  const run = useThresholdRun(drill, playStimulus, {
    cancelStimulus,
    replayable: true,
  })

  const answer = (position: number) => {
    if (run.phase() !== 'answer') return
    setPicked(position)
    run.answerCorrect(position === pattern()?.displacedIndex)
  }

  const padState = (position: number): PadState => {
    if (run.phase() !== 'reveal') return null
    if (position === pattern()?.displacedIndex) return 'right'
    if (position === picked()) return 'wrong'
    return null
  }

  const early = () => (pattern()?.shiftMs ?? 0) < 0
  const offset = () =>
    withUnit(run.level().toFixed(0), EAR_DRILLS.shortMilliseconds)

  return (
    <ThresholdDrillView
      title={EAR_DRILLS.theGrid}
      drillId="the-grid"
      measures={GRID_DRILL.measures({ faculty: EAR_DRILLS.facultyTime })}
      description={GRID_DRILL.description}
      prompt={GRID_DRILL.prompt}
      listenHint="Listen to the lattice…"
      answerHint={GRID_DRILL.question}
      levelCaption={GRID_DRILL.caption}
      levelLabel={offset}
      unitLabel={EAR_DRILLS.shortMilliseconds}
      unitShort={`\u00a0${EAR_DRILLS.shortMilliseconds}`}
      latestValue={() => latestThresholdReading('the-grid')?.value ?? null}
      idleAside={
        <ConsoleLink onClick={() => room.openPanel('room')}>
          {GRID_DRILL.clickNow({
            voice: EAR_ROOM.click(room.clickVoice()),
            volume: formatEarVolume(room.volume()),
          })}
        </ConsoleLink>
      }
      run={run}
      instrument={() => (
        <EscapementLattice
          lit={run.phase() === 'stimulus' ? run.stimulusStep() : 0}
          running={run.phase() === 'stimulus'}
          reveal={
            run.phase() === 'reveal' && pattern()
              ? {
                  index: pattern()?.displacedIndex ?? 0,
                  early: early(),
                  ms: Math.abs(pattern()?.shiftMs ?? 0),
                }
              : null
          }
        />
      )}
      pads={() => (
        <Pads columns={4} label={GRID_DRILL.padsName}>
          <For each={[...GRID_ANSWER_POSITIONS]}>
            {(position) => (
              <StagePad
                keycap={String(position + 1)}
                label={GRID_DRILL.pad(gridPlace(position))}
                state={padState(position)}
                disabled={run.phase() !== 'answer'}
                onClick={() => answer(position)}
              />
            )}
          </For>
        </Pads>
      )}
      keys={() =>
        [...GRID_ANSWER_POSITIONS].map((position) => ({
          key: String(position + 1),
          action: () => answer(position),
        }))
      }
      revealLine={() => {
        const place = gridPlace(pattern()?.displacedIndex ?? 2)
        const off = `${place}-${early() ? 'early' : 'late'}` as const
        return run.lastCorrect() === true
          ? GRID_DRILL.right(off, { offset: offset() })
          : GRID_DRILL.wrong(off, { offset: offset() })
      }}
      widens={GRID_DRILL.widens}
      onBack={props.onBack}
    />
  )
}
