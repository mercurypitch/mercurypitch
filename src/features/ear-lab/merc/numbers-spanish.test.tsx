// ============================================================
// The Ear Lab's numbers in Spanish
// ============================================================
//
// "9.4 ¢" is "9,4 ¢" there, and "70%" is "70 %" with a space that does not
// break. The pseudo-language's walks find a number that code writes by hand;
// here are the real screens in Spanish: the bench and its report, a plate of
// each kind, the day's close, and the instruments of a drill's room.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { cleanup, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { beatRateWord } from '@/features/ear-lab/beat-rate'
import { daysAgo, NOW, rated, reading, seal, } from '@/features/ear-lab/ear-record.fixture'
import { formatEarVolume } from '@/features/ear-lab/ear-sound'
import { readingText } from '@/features/ear-lab/reading-text'
import { loadLocale } from '@/lib/i18n/copy'
import { percentSign } from '@/lib/i18n/format'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { earToday, resetEarLabStore, todaysSprint, } from '@/stores/ear-lab-store'
import { englishNumbersIn } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'
import { STILL_MS } from './lit/clock'
import { LitFieldBook } from './lit/LitFieldBook'
import { LitPendulum } from './lit/LitPendulum'
import { LitStaircase } from './lit/LitStaircase'
import { LitTrace } from './lit/LitTrace'
import { MercBench } from './MercBench'
import { SealedPlateView, ThresholdPlateView } from './MercPlate'
import { MercReport } from './MercReport'
import { readingPlate, sealPlate } from './plates.fixture'
import { RoomLoupe } from './RoomLoupe'
import type { TodayMove } from './session'
import { recordTodayMove, todayMoves } from './session'
import { TodayDone } from './TodayDone'

// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

const nothing = (): void => undefined

/** Hairline sealed in October and practiced since, the Grid read once. */
function measured(): void {
  daysAgo(30, () => seal(20))
  daysAgo(2, () => reading('hairline', 9.4))
  reading('the-grid', 34.2)
  rated('home', 14)
}

/** A move of today's first drill, as the day keeps it. */
const move = (): TodayMove => ({
  drillId: todaysSprint()[0].drillId,
  before: '12.0 ¢',
  after: '9.4 ¢',
  caption: 'practice',
})

/** Each screen: its record, how it is drawn, and numbers it has to say. */
const SCREENS: Record<
  string,
  { record?: () => void; draw: () => JSX.Element; says: string[] }
> = {
  'the bench': {
    record: measured,
    draw: () => <MercBench onNavigate={nothing} />,
    says: ['9,4\u00a0¢', '34\u00a0ms'],
  },
  'the Ear Report': {
    record: measured,
    draw: () => (
      <MercReport onBack={nothing} onNavigate={nothing} now={() => NOW} />
    ),
    says: [
      'mejor: 9,4\u00a0¢',
      'de 20,0\u00a0¢ el 4 oct a 9,4\u00a0¢ el 1 nov',
      '30\u00a0¢',
    ],
  },
  "a reading's plate": {
    draw: () => <ThresholdPlateView plate={readingPlate()} short={false} />,
    says: ['9,4\u00a0¢', '(11,2\u00a0¢)', '35,0\u00a0¢'],
  },
  "a seal's plate": {
    draw: () => <SealedPlateView plate={sealPlate()} faculty="Resolución" />,
    says: ['A 9,4\u00a0¢ · B 10,2\u00a0¢ · C 9,9\u00a0¢'],
  },
  "Drift's plate": {
    draw: () => (
      <ThresholdPlateView
        plate={readingPlate({
          value: 2.4,
          previous: 0.8,
          format: (value) => readingText('drift', value),
          unitShort: percentSign(),
        })}
        short={false}
      />
    ),
    says: ['2,4\u00a0%', '(0,8\u00a0%)'],
  },
  "Drift's verdict": {
    draw: () => (
      <LitPendulum
        count={11}
        lit={0}
        steady={5}
        reveal={{ way: 'faster', percent: readingText('drift', 2.4) }}
      />
    ),
    says: ['Sube un 2,4\u00a0%'],
  },
  'the lines of a staircase': {
    draw: () => (
      <LitStaircase
        points={[
          { level: 0.6, turn: false, correct: true },
          { level: 0.4, turn: false, correct: true },
        ]}
        reading={0.4}
        unitShort={percentSign()}
        t={STILL_MS}
      />
    ),
    says: ['0,5\u00a0%'],
  },
  "the day's close": {
    record: () => recordTodayMove(earToday(), move()),
    draw: () => (
      <TodayDone
        milestones={[]}
        litAtOpen={[]}
        onReport={nothing}
        onClose={nothing}
      />
    ),
    says: ['12,0\u00a0¢', '9,4\u00a0¢'],
  },
  "Hairline's lens": {
    draw: () => <RoomLoupe gap={12.5} sounding={0} reveal="second" />,
    says: ['12,5\u00a0¢'],
  },
  "Contour's pen": {
    draw: () => (
      <LitTrace
        sounding={0}
        armed={false}
        reveal={{ direction: 'up', wrong: null, cents: 100 }}
      />
    ),
    says: ['· 100\u00a0¢'],
  },
  'a song being read': {
    draw: () => <LitFieldBook pct={40} keyName={null} counts={null} />,
    says: ['40\u00a0%'],
  },
  'what a room says of its sound': {
    draw: () => (
      <>
        <p>{beatRateWord(5.62)}</p>
        <p>{beatRateWord(0.72)}</p>
        <p>{formatEarVolume(0.7)}</p>
      </>
    ),
    says: [
      '5,6 batimientos por segundo',
      'un batimiento cada 1,4\u00a0s',
      '70\u00a0%',
    ],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()
let kept: TodayMove[] = []

beforeAll(async () => {
  await loadLocale('es')
  vi.useFakeTimers()
  setAppLocale('es')
  for (const [name, { record, draw }] of Object.entries(SCREENS)) {
    localStorage.clear()
    resetEarLabStore()
    vi.setSystemTime(NOW)
    record?.()
    const { container } = render(draw)
    walked.set(name, {
      said: saidIn(container).join('\n'),
      english: englishNumbersIn(container),
    })
    cleanup()
  }
  kept = todayMoves(earToday())
})

afterAll(() => {
  setAppLocale('en')
  vi.useRealTimers()
})

describe("the Ear Lab's numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    expect(english).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })

  it("leaves the day's moves as they are kept", () => {
    expect(kept).toEqual([move()])
  })
})
