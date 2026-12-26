// ============================================================
// WeightDrill — Weight: which render carries the heavier low end?
//
// The same slice twice, one with a low shelf under 120 Hz at the
// staircase's level in dB, the two matched for loudness so the
// heavier one is never the louder one; two pads. Practice only,
// under the desk's own id.
// ============================================================

import type { JSX } from 'solid-js'
import { createSignal, For } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { DESK_DRILLS, lowShelf } from '@/lib/ear/desk'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { DESK_TIMING } from '@/lib/ear/timing'
import { formatFixed, withUnit } from '@/lib/i18n/format'
import { latestThresholdReading } from '@/stores/ear-lab-store'
import type { DeskDrillProps } from './ColourDrill'
import { AT_THE_DESK } from './desk-drills.messages'
import { matchLoudness, randomSliceStart, renderFault } from './desk-render'
import { useEarRoom } from './ear-room-context'
import type { PadState } from './EarStage'
import { Pads, StagePad } from './EarStage'
import { MixingDesk } from './MixingDesk'
import { ThresholdDrillView } from './ThresholdDrillView'
import type { StimulusApi } from './use-threshold-run'
import { useThresholdRun } from './use-threshold-run'
import type { ExcerptHandle } from './wild-player'
import { playExcerpt } from './wild-player'

/** The two renders, by the order they sound in. */
const ORDER = ['first', 'second'] as const
type Render = (typeof ORDER)[number]

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

/** The heavier render goes first on a coin flip. */
export function heavierFirst(random: () => number = Math.random): boolean {
  return random() < 0.5
}

export function WeightDrill(props: DeskDrillProps): JSX.Element {
  const { audioEngine } = useEngines()
  const room = useEarRoom()
  const [heavier, setHeavier] = createSignal<Render | null>(null)
  const [sounding, setSounding] = createSignal(0)
  const [picked, setPicked] = createSignal<Render | null>(null)
  let handle: ExcerptHandle | null = null
  /** Where in the song the trial's slice starts, for a replay. */
  let sliceStart: number | null = null
  const level = () => room.volume() * audioEngine.getVolume()

  function cancelStimulus(): void {
    handle?.cancel()
    handle = null
    setSounding(0)
  }

  async function playStimulus(db: number, api: StimulusApi): Promise<void> {
    await audioEngine.init()
    await audioEngine.resume()
    const ctx = audioEngine.getAudioContext()
    if (!ctx || api.cancelled()) return
    const buffer = props.source.buffer
    // A replay sounds the same slice in the same order.
    const replaying = api.replay && sliceStart !== null && heavier() !== null
    if (!replaying) {
      sliceStart = randomSliceStart(buffer.duration, DESK_TIMING.sliceS)
    }
    const start = sliceStart ?? 0
    const [plain, heavy] = await Promise.all([
      renderFault(buffer, start, DESK_TIMING.sliceS, null),
      renderFault(buffer, start, DESK_TIMING.sliceS, lowShelf(db)),
    ])
    matchLoudness(plain, heavy)
    const first = replaying ? heavier() === 'first' : heavierFirst()
    if (!replaying) {
      setHeavier(first ? 'first' : 'second')
      setPicked(null)
    }
    const order = first ? [heavy, plain] : [plain, heavy]
    for (const [i, render] of order.entries()) {
      if (api.cancelled()) return
      api.step(i + 1)
      setSounding(i + 1)
      handle = playExcerpt(
        ctx,
        [{ buffer: render, gain: 1 }],
        0,
        render.duration,
        level(),
      )
      await handle.done
      handle = null
      if (i === 0) await wait(DESK_TIMING.gapMs)
    }
    setSounding(0)
    api.step(0)
    await wait(DESK_TIMING.tailMs)
  }

  const run = useThresholdRun(DESK_DRILLS.weight, playStimulus, {
    cancelStimulus,
    replayable: true,
  })

  const answer = (which: Render) => {
    if (run.phase() !== 'answer') return
    setPicked(which)
    run.answerCorrect(which === heavier())
  }
  const padState = (which: Render): PadState => {
    if (run.phase() !== 'reveal') return null
    if (which === heavier()) return 'right'
    if (which === picked()) return 'wrong'
    return null
  }

  const shelf = () =>
    withUnit(formatFixed(run.level(), 1), EAR_DRILLS.shortDecibels)

  return (
    <ThresholdDrillView
      title={DESK_DRILLS.weight.name}
      drillId="desk-weight"
      parts={2}
      measures={AT_THE_DESK.measures({ faculty: EAR_DRILLS.facultyColor })}
      description={AT_THE_DESK.weightDescription}
      prompt={AT_THE_DESK.weightPrompt}
      listenHint="The first… then the second…"
      answerHint={AT_THE_DESK.weightQuestion}
      levelCaption={AT_THE_DESK.weightCaption}
      levelLabel={shelf}
      unitLabel={DESK_DRILLS.weight.unit}
      unitShort={`\u00a0${DESK_DRILLS.weight.unitShort}`}
      latestValue={() => latestThresholdReading('desk-weight')?.value ?? null}
      run={run}
      practiceOnly={() => true}
      instrument={() => (
        <MixingDesk
          labels={ORDER.map((which) => AT_THE_DESK.weightStrip(which))}
          playing={sounding() > 0}
          highlight={sounding()}
          reveal={
            run.phase() === 'reveal' && heavier()
              ? {
                  index: heavier() === 'first' ? 0 : 1,
                  name: AT_THE_DESK.weightTold(
                    heavier() === 'first' ? 'first' : 'second',
                  ),
                  picked:
                    picked() !== null && picked() !== heavier()
                      ? picked() === 'first'
                        ? 0
                        : 1
                      : undefined,
                }
              : null
          }
        />
      )}
      pads={() => (
        <Pads columns={2} label={AT_THE_DESK.weightPadsName}>
          <For each={ORDER}>
            {(which, i) => (
              <StagePad
                keycap={String(i() + 1)}
                label={AT_THE_DESK.weightPad(which)}
                state={padState(which)}
                lamp={run.phase() === 'stimulus' && sounding() === i() + 1}
                disabled={run.phase() !== 'answer'}
                onClick={() => answer(which)}
              />
            )}
          </For>
        </Pads>
      )}
      keys={() =>
        ORDER.map((which, i) => ({
          key: String(i + 1),
          action: () => answer(which),
        }))
      }
      revealLine={() => {
        const which = heavier()
        if (!which) return ''
        return run.lastCorrect() === true
          ? AT_THE_DESK.weightRight(which, { level: shelf() })
          : AT_THE_DESK.weightWrong(which, { level: shelf() })
      }}
      widens={AT_THE_DESK.weightWidens}
      backLabel="Back to the desk"
      onBack={props.onBack}
    />
  )
}
