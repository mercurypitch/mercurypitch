// ============================================================
// The plates in the pseudo-language
// ============================================================
//
// Every plate a run can end on, in its place in the room: the card with its
// number, what Merc says of it, the buttons under it, and the close, named by
// where it goes. Each is opened in English and turned to the pseudo-language
// with it open, so that a word read once, as the plate came on, would stay in
// English. The drill's own words stand in for its messages
// (plates.fixture.ts), and dates stay plain, as the pseudo-language writes
// them.
//
// The walk is held to plate.messages.ts: it has to come to each message, and
// to each case of the ones that choose.

import { cleanup } from '@solidjs/testing-library'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { DAY, daysAgo, NOW, seal } from '@/features/ear-lab/ear-record.fixture'
import { dateLabel } from '@/features/ear-lab/instruments'
import type { StageRoom } from '@/features/ear-lab/stage-room'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { markSprintSegmentDone, resetEarLabStore, todaysSprint, } from '@/stores/ear-lab-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import { openRoom } from './drill-room.fixture'
import { drillSays, practicePlate, ratingPlate, readingPlate, RUN, sealPlate, slipOnItems, } from './plates.fixture'
import type { RoomOrigin } from './room-policy'
import { setRoomOrigin } from './session'

vi.mock('./plate.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ EAR_PLATE: object }>()
  return { EAR_PLATE: noteAsked('i18n:ear-plate', module.EAR_PLATE) }
})
// Each plate whole at once, and Merc his still.
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

/** What stays plain: the days a seal's plate says, today's and the one
 *  before. */
const PLAIN = [NOW, NOW - 13 * DAY].map((at) => dateLabel(at))

interface Scene {
  plate: StageRoom['plate']
  own?: Partial<StageRoom>
  drillId?: string
  origin?: RoomOrigin
  record?: () => void
}

/** The first `runs` of today's three done, this drill's the last of them. */
function doneToday(drillId: string, runs: number): void {
  const others = todaysSprint().filter((run) => run.drillId !== drillId)
  for (const { drillId: id } of others.slice(0, runs - 1)) {
    markSprintSegmentDone(id)
  }
  markSprintSegmentDone(drillId)
}

const calibrate = (): void => undefined

const SCENES: Record<string, Scene> = {
  "a practice run's reading, with a miss on its way": {
    plate: () => readingPlate(),
    own: { calibrate },
    drillId: 'hairline',
  },
  'a first reading, of a number that rises': {
    plate: () =>
      readingPlate({
        value: 5,
        format: (value) => String(value),
        unit: drillSays('notes'),
        unitShort: ` ${drillSays('notes')}`,
        lowerIsBetter: false,
        previous: null,
        trace: [],
      }),
    drillId: 'span',
  },
  'a reading from a run too short to be sure': {
    plate: () => readingPlate({ provisional: true, previous: 8.1 }),
    drillId: 'hairline',
  },
  "one of today's three, too short to be sure": {
    plate: () => readingPlate({ provisional: true }),
    own: { short: () => true },
    drillId: 'hairline',
  },
  'a run stopped before it had a reading': {
    plate: () =>
      readingPlate({
        value: null,
        trace: RUN.slice(0, 1),
        note: drillSays('Nothing to read yet, and nothing marked.'),
      }),
    drillId: 'hairline',
  },
  'a calibration stopped before it marked anything': {
    plate: () => readingPlate({ calibration: true }),
    own: { run: () => 'sealed' },
    drillId: 'hairline',
  },
  'a first seal, with no track to name': {
    plate: () => sealPlate({ value: null, tracks: [], trace: [] }),
    own: { run: () => 'sealed' },
    drillId: 'hairline',
    record: () => seal(12),
  },
  'a seal over an older one': {
    plate: () => sealPlate(),
    own: { run: () => 'sealed' },
    drillId: 'hairline',
    record: () => {
      daysAgo(13, () => seal(20))
      seal(12)
    },
  },
  'a rated run, its slips counted and one offered as a practice': {
    plate: () =>
      ratingPlate({
        lines: [drillSays('Round trip 120 ms')],
        slips: [
          slipOnItems(),
          slipOnItems({ count: 1 }),
          slipOnItems({ count: 3, practise: undefined }),
        ],
      }),
    own: { run: () => 'rated' },
  },
  "one of today's three, rated, its answers still settling": {
    plate: () => ratingPlate({ settling: 7 }),
    own: { run: () => 'rated', short: () => true },
  },
  'a rating that still waits for calls': {
    plate: () => ratingPlate({ settling: 1, settlingNoun: 'calls' }),
    own: { run: () => 'rated' },
    drillId: 'pulse',
  },
  'a rating that still waits for charts': {
    plate: () => ratingPlate({ settling: 7, settlingNoun: 'charts' }),
    own: { run: () => 'rated' },
    drillId: 'chart',
  },
  'a rated run stopped before its first answer': {
    plate: () =>
      ratingPlate({ rounds: 0, right: 0, outcomes: [], before: 1203 }),
    own: { run: () => 'rated' },
  },
  'a practice on the two that one slip mixed up': {
    plate: () => practicePlate({ slips: [slipOnItems()] }),
    own: {
      practising: () => [drillSays('Minor 6th'), drillSays('Perfect 5th')],
    },
  },
  'a practice stopped before its first answer': {
    plate: () => practicePlate({ rounds: 0, right: 0, outcomes: [] }),
  },
  'the first of today, with the next to go on to': {
    plate: () => ratingPlate(),
    own: { run: () => 'rated', short: () => true },
    origin: { kind: 'today' },
    record: () => doneToday('leap', 1),
  },
  'the last of today': {
    plate: () => ratingPlate(),
    own: { run: () => 'rated', short: () => true },
    origin: { kind: 'today' },
    record: () => doneToday('leap', 3),
  },
  "a run opened from its station's sheet": {
    plate: () => ratingPlate(),
    own: { run: () => 'rated' },
    origin: { kind: 'station', faculty: 'shape' },
  },
}

/** What each scene left in English, and how many lines it had. */
const walked = new Map<string, { left: string[]; lines: number[] }>()

beforeAll(() => {
  vi.useFakeTimers()
  for (const [scene, opened] of Object.entries(SCENES)) {
    const { plate, own, drillId = 'leap', origin, record } = opened
    localStorage.clear()
    resetEarLabStore()
    vi.setSystemTime(NOW)
    setAppLocale('en')
    record?.()
    setRoomOrigin(origin ?? { kind: 'bench' })
    const room = openRoom({ ...own, plate }, { drillId })
    room.setBeat('done')
    const english = saidIn(room.root).length
    setAppLocale('en-XA')
    walked.set(scene, {
      left: plainIn(room.root, PLAIN),
      lines: [english, saidIn(room.root).length],
    })
    cleanup()
  }
})

afterAll(() => {
  setAppLocale('en')
  vi.useRealTimers()
})

describe('a plate in the pseudo-language', () => {
  it.each(Object.keys(SCENES))('leaves nothing in English: %s', (scene) => {
    const { left, lines } = walked.get(scene) ?? { left: [scene], lines: [] }
    expect(left).toEqual([])
    // As many lines as in English, and some.
    expect(lines[0]).toBeGreaterThan(8)
    expect(lines[1]).toBe(lines[0])
  })

  it('draws every message of the plates', () => {
    expect(neverAsked('i18n:ear-plate')).toEqual([])
  })
})
