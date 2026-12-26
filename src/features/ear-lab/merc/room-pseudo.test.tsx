// ============================================================
// The drill room in the pseudo-language
// ============================================================
//
// Every word that stands around a drill comes through the language layer: the
// room's own (drill-room.messages.ts), and those it draws from the other
// modules of the Ear Lab. The room is put at each moment of a run, and under
// each sheet that rises over it, in English, and turned to the
// pseudo-language with that on the screen: a word read once, as it came,
// would stay in English. The drill's own words stand in for its messages
// (plates.fixture.ts). The plates have a walk of their own.
//
// The walk is held to drill-room.messages.ts: it has to come to each message,
// and to each case of the ones that choose.

import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { NOW } from '@/features/ear-lab/ear-record.fixture'
import type { EarStageProps } from '@/features/ear-lab/EarStage'
import { MicPad, Pads, PlayPad, StagePad } from '@/features/ear-lab/EarStage'
import { dateLabel } from '@/features/ear-lab/instruments'
import type { RoomRunLine, StageRoom, TracePoint, } from '@/features/ear-lab/stage-room'
import { setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { setMicLatencyMs } from '@/stores/mic-latency-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { OpenRoom } from './drill-room.fixture'
import { openRoom } from './drill-room.fixture'
import { drillSays, ratingPlate, sealPlate } from './plates.fixture'

vi.mock('./drill-room.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ DRILL_ROOM: object }>()
  return { DRILL_ROOM: noteAsked('i18n:ear-drill-room', module.DRILL_ROOM) }
})
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

interface Scene {
  own?: Partial<StageRoom> | null
  stage?: Partial<EarStageProps>
  then?: (room: OpenRoom) => void
  /** What stays plain here, beside a unit and the names of notes. */
  plain?: string[]
}

/** While a sound plays the room says nothing over it, so what a screen reader
 *  is given stays the line it had before. */
const SAID_BEFORE = ['Two notes. Name the interval.']

const WAY: readonly TracePoint[] = [
  { level: 50, turn: false },
  { level: 42, turn: true },
  { level: 46, turn: false },
]

/** A run's line under the header, with the answer due. */
const line = (now: RoomRunLine): Scene => ({
  own: { line: () => now },
  then: (room) => room.setBeat('answer'),
})

const ROUNDS = { kind: 'rounds' as const, round: 3, total: 12, answered: 2 }

/** The mic of a sung answer, at a moment of it. */
const mic = (now: 'ready' | 'wait' | 'sing' | 'done'): Scene => ({
  stage: {
    console: () => (
      <MicPad
        mic={now}
        level={() => 0}
        label={drillSays('Done')}
        onClick={() => undefined}
      />
    ),
  },
})

/** The "?" sheet of a drill. */
const help = (drillId: string, latencyMs = 0): Scene => ({
  stage: {
    drillId,
    get measures() {
      return drillSays('Time, in clicks')
    },
    get description() {
      return drillSays('Why it is here.')
    },
  },
  then: () => {
    setMicLatencyMs(latencyMs)
    fireEvent.click(screen.getByTestId('merc-help-open'))
  },
})

const SCENES: Record<string, Scene> = {
  'at rest': {},
  'on a drill with no room of its own': { own: null },
  'while a question sounds': {
    plain: SAID_BEFORE,
    then: (room) => {
      room.setBeat('listen')
      room.setSounding(true)
    },
  },
  'with the answer due, and one replay left': {
    own: {
      replay: { allowed: () => true, play: () => undefined, left: () => 1 },
    },
    then: (room) => room.setBeat('answer'),
  },
  'on a right answer': {
    then: (room) => {
      room.setBeat('reveal')
      room.setTone('right')
    },
  },
  'on a miss, with Compare': {
    then: (room) => {
      room.setBeat('reveal')
      room.setTone('wrong')
    },
  },
  'on a verdict that waits for Next': {
    own: { parked: () => true },
    then: (room) => room.setBeat('reveal'),
  },
  'in a rated run, which plays once': {
    own: { run: () => 'rated' },
    then: (room) => room.setBeat('answer'),
  },
  "in one of today's short runs, with what the drill adds": {
    own: {
      run: () => 'rated',
      short: () => true,
      modeNote: () => drillSays('sung answers'),
    },
  },
  "on a staircase's way": line({
    kind: 'threshold',
    get level() {
      return drillSays('Gap 12.0¢')
    },
    left: 8,
    trace: WAY,
    turns: 1,
  }),
  "in a calibration's second track": {
    ...line({
      kind: 'calibration',
      track: 2,
      tracks: 3,
      left: 28,
      answered: 20,
    }),
  },
  "on a round's line": line(ROUNDS),
  "on a call's line, with its tempo": line({
    ...ROUNDS,
    noun: 'Call',
    get extra() {
      return drillSays('100 BPM')
    },
  }),
  "on a chart's line": line({ ...ROUNDS, noun: 'Chart' }),
  'with pads whose names have a flat and a sharp': {
    stage: {
      console: () => (
        <Pads columns={2} label={drillSays('Which degree was that?')}>
          <StagePad
            label="♭3"
            sub={drillSays('Me')}
            state={null}
            onClick={() => undefined}
          />
          <StagePad
            label="♯4"
            sub={drillSays('Fi')}
            state={null}
            onClick={() => undefined}
          />
        </Pads>
      ),
    },
  },
  'with a mic that waits for the sound': mic('wait'),
  'with a mic that could open': mic('ready'),
  'with a mic that is open': mic('sing'),
  'with a mic whose answer is in': mic('done'),
  'under the "?" sheet': help('leap'),
  'under the "?" sheet of a drill with a click': help('the-grid'),
  'under the "?" sheet of a tapped drill, not measured yet': help('pulse'),
  'under the "?" sheet of a tapped drill, measured': help('chart', 48),
  "under Close's question": {
    then: (room) => {
      room.setBeat('answer')
      fireEvent.click(screen.getByTestId('merc-close'))
    },
  },
  'with the sound taken away': {
    own: { held: () => true },
    plain: SAID_BEFORE,
    then: (room) => {
      room.setBeat('listen')
      room.setSounding(true)
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: 'hidden',
      })
      fireEvent(document, new Event('visibilitychange'))
      Reflect.deleteProperty(document, 'visibilityState')
    },
  },
  'before a calibration': {
    own: { ritual: true, run: () => 'sealed' },
    stage: {
      drillId: 'hairline',
      console: () => (
        <PlayPad label={drillSays('Begin')} amber onClick={() => undefined} />
      ),
    },
  },
  'on the plate of a rated run': {
    own: { run: () => 'rated', plate: () => ratingPlate({ outcomes: [] }) },
    then: (room) => room.setBeat('done'),
  },
  'on the plate of a seal': {
    plain: [dateLabel(NOW)],
    own: {
      run: () => 'sealed',
      plate: () => sealPlate({ tracks: [], trace: [] }),
    },
    then: (room) => room.setBeat('done'),
  },
}

/** What each scene left in English, and how many lines it had. */
const walked = new Map<string, { left: string[]; lines: number[] }>()

beforeAll(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  for (const [scene, opened] of Object.entries(SCENES)) {
    const { own, stage, then, plain = [] } = opened
    localStorage.clear()
    resetEarLabStore()
    setMicLatencyMs(0)
    setAppLocale('en')
    const room = openRoom(own, stage)
    then?.(room)
    const english = saidIn(room.root).length
    setAppLocale('en-XA')
    walked.set(scene, {
      left: plainIn(room.root, ['\u00a0ms', ...plain]),
      lines: [english, saidIn(room.root).length],
    })
    cleanup()
  }
})

afterAll(() => {
  setAppLocale('en')
  vi.useRealTimers()
})

describe('the drill room in the pseudo-language', () => {
  it.each(Object.keys(SCENES))('leaves nothing in English: %s', (scene) => {
    const { left, lines } = walked.get(scene) ?? { left: [scene], lines: [] }
    expect(left).toEqual([])
    // As many lines as in English, and some.
    expect(lines[0]).toBeGreaterThan(8)
    expect(lines[1]).toBe(lines[0])
  })

  it('says whose notes an empty strip will hold', () => {
    const strip = (drillId: string): string => {
      setAppLocale('en')
      openRoom({}, { drillId })
      const { style } = screen.getByTestId('ear-stage-pads')
        .parentElement as HTMLElement
      setAppLocale('en-XA')
      const words = JSON.parse(
        style.getPropertyValue('--strip-empty'),
      ) as string
      cleanup()
      return words
    }
    expect(strip('echo')).toBe(pseudoLocalize('Your phrase'))
    expect(strip('wild-bassline')).toBe(pseudoLocalize('Your roots'))
  })

  it('draws every message of the room but the one no screen shows', () => {
    // The trace is drawn from the second answer on, so it has always moved.
    expect(neverAsked('i18n:ear-drill-room')).toEqual(['staircaseStill'])
  })
})
