// ============================================================
// Merc's drill room with a drill in it, for the tests of its words
// ============================================================
//
// The room is handed what a drill hands it (EarStage's props and a
// StageRoom), so a test can put a run at any moment and read what the room
// says there. The drill's own words stand in for its messages, as the
// plates' do (plates.fixture.ts).

import { render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import type { EarStageProps, StageTone } from '@/features/ear-lab/EarStage'
import { Pads, StagePad } from '@/features/ear-lab/EarStage'
import type { RoomBeat, StageRoom } from '@/features/ear-lab/stage-room'
import { MercDrillRoom } from './MercDrillRoom'
import { drillSays } from './plates.fixture'

/** Leap's two pads of a round: the fourth, tapped, and the fifth, right. */
function LeapPads(props: { beat: RoomBeat; tone: StageTone }): JSX.Element {
  return (
    <Pads columns={2} label={drillSays('Which interval was that?')}>
      <StagePad
        label={drillSays('P4')}
        sub={drillSays('Perfect 4th')}
        state={props.tone === 'wrong' ? 'wrong' : null}
        disabled={props.beat !== 'answer'}
        onClick={() => undefined}
      />
      <StagePad
        label={drillSays('P5')}
        sub={drillSays('Perfect 5th')}
        state={props.tone === 'neutral' ? null : 'right'}
        disabled={props.beat !== 'answer'}
        onClick={() => undefined}
      />
    </Pads>
  )
}

export interface OpenRoom {
  setBeat: (beat: RoomBeat) => void
  setTone: (tone: StageTone) => void
  setSounding: (sounding: boolean) => void
  /** The room, from its first word to its last. */
  root: HTMLElement
}

/** Open the room on Leap, at rest, unless `own` or `stage` say otherwise.
 *  With `own` null the drill hands no room of its own, as the Desk's landing
 *  does. */
export function openRoom(
  own: Partial<StageRoom> | null = {},
  stage: Partial<EarStageProps> = {},
): OpenRoom {
  const [beat, setBeat] = createSignal<RoomBeat>('idle')
  const [tone, setTone] = createSignal<StageTone>('neutral')
  const [sounding, setSounding] = createSignal(false)
  const [held, setHeld] = createSignal(false)
  const missed = (): boolean => beat() === 'reveal' && tone() === 'wrong'
  const room: StageRoom | undefined =
    own === null
      ? undefined
      : {
          run: () => 'practice',
          beat,
          sounding,
          get prompt(): string {
            return drillSays('Two notes. Name the interval.')
          },
          line: () => ({ kind: 'rounds', round: 3, total: 12, answered: 2 }),
          replay: { allowed: () => true, play: () => undefined },
          compare: {
            offered: missed,
            allowed: () => missed() && !sounding(),
            play: () => undefined,
            names: () =>
              missed()
                ? { answer: drillSays('the fifth'), pick: drillSays('fourth') }
                : null,
            difference: () => drillSays('Two semitones wider.'),
          },
          parked: () => false,
          next: () => undefined,
          hold: () => setHeld(true),
          held,
          resume: () => setHeld(false),
          abandon: () => undefined,
          ...own,
        }
  render(() => (
    <MercDrillRoom
      drillId="leap"
      name={drillSays('Leap')}
      mode={drillSays('practice')}
      progress=""
      status={drillSays('Which interval was that?')}
      tone={tone()}
      instrument={() => null}
      console={() => <LeapPads beat={beat()} tone={tone()} />}
      done={() => beat() === 'done'}
      onBack={() => undefined}
      room={room}
      {...stage}
    />
  ))
  return {
    setBeat,
    setTone,
    setSounding,
    root: screen.getByTestId('ear-stage'),
  }
}
