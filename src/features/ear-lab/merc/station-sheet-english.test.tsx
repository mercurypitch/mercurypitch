// A station's sheet in English, word for word: each station's as it opens,
// what every row says to a screen reader in each state its number can be
// in, the rows that will be sung, and the Field Book with songs and
// without, in each build.

import { cleanup, render, screen, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FacultyId } from '@/lib/ear/drills'
import type { Rating } from '@/lib/ear/elo'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import type { ThresholdReadingEntry } from '@/stores/ear-lab-store'
import { resetEarLabStore, setEarAnswerMode, setHomeAnswerMode, } from '@/stores/ear-lab-store'
import { setStationAnswerMode, voiceLine } from './answer-choice'
import { StationSheet } from './StationSheet'

/** The build: the web's, until a case makes it a native one, with Cloud or without. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

const kept = vi.hoisted(() => ({
  ratings: {} as Record<string, Rating>,
  readings: {} as Record<string, { value: number; provisional?: boolean }>,
  songs: [] as string[],
}))

vi.mock('@/stores/ear-lab-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  earPlayerRating: (drillId: string): Rating =>
    kept.ratings[drillId] ?? { rating: 1000, attempts: 0 },
  latestThresholdReading: (drillId: string): ThresholdReadingEntry | null =>
    kept.readings[drillId] === undefined
      ? null
      : {
          drillId,
          spread: 1,
          tracks: 1,
          at: 0,
          source: 'practice',
          ...kept.readings[drillId],
        },
}))
vi.mock('@/features/ear-lab/wild-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  fieldBookSessions: () =>
    kept.songs.map((name, i) => ({
      sessionId: `song-${i}`,
      originalFile: { name: `${name}.mp3` },
    })),
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

/** A rating that has settled, and one that has not. */
const settled = (rating: number): Rating => ({ rating, attempts: 20 })
const fresh = (rating: number): Rating => ({ rating, attempts: 3 })

beforeEach(() => {
  localStorage.clear()
  resetEarLabStore()
  setHomeAnswerMode('tap')
  setEarAnswerMode('echo', 'tap')
  setEarAnswerMode('span', 'tap')
  setEarAnswerMode('wild-echo', 'tap')
  kept.ratings = {}
  kept.readings = {}
  kept.songs = []
})

afterEach(() => {
  cleanup()
  build.native = false
  build.cloud = false
})

function sheet(faculty: FacultyId): HTMLElement {
  render(() => (
    <StationSheet
      faculty={faculty}
      lit={null}
      onStart={() => undefined}
      onOpenFieldBook={() => undefined}
      onClose={() => undefined}
    />
  ))
  return screen.getByTestId('merc-station-sheet')
}

/** Every piece of text on the sheet, in the order it is drawn. */
function pieces(root: HTMLElement): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const said: string[] = []
  while (walker.nextNode() !== null) {
    const text = walker.currentNode.nodeValue ?? ''
    if (text.trim() !== '') said.push(text)
  }
  return said
}

/** What a station's rows are called to a screen reader. */
function rows(faculty: FacultyId): Array<string | null> {
  const root = sheet(faculty)
  const names = within(root)
    .getAllByTestId('merc-station-row')
    .map((row) => row.getAttribute('aria-label'))
  cleanup()
  return names
}

const ANSWER_BY = ['Answer by', 'Tap', 'Sing or play']

describe("each station's sheet as it opens, in English", () => {
  it('says its measure, a line, the choice of answers and its rows', () => {
    const opened: Array<[FacultyId, string[]]> = [
      [
        'resolution',
        [
          'Resolution',
          'How small a difference your ear still hears.',
          'Hairline is the finest ruler on the bench. Start there.',
          ...['Hairline', 'Which tone is higher', 'Unmeasured'],
          ...['Beat Hunt', 'Which pair is beating', 'Unmeasured'],
        ],
      ],
      [
        'function',
        [
          'Function',
          'Where a note sits in its key, and where it wants to go.',
          'Home carries into real songs. Start there.',
          ...ANSWER_BY,
          'Home and Gravity take your voice. The Pull stays tapped.',
          ...['Home', 'Name the degree', 'Unmeasured'],
          ...['Gravity', 'Any of the twelve over a key', 'Unmeasured'],
          ...['The Pull', 'Which note leans harder', 'Unmeasured'],
        ],
      ],
      [
        'shape',
        [
          'Shape',
          'The distance and the direction between notes.',
          'Leap names the distance. Contour only asks which way.',
          ...ANSWER_BY,
          'Echo and Span take your voice. Leap and Contour stay tapped.',
          ...['Leap', 'Name the interval', 'Unmeasured'],
          ...['Contour', 'Up, down or level', 'Unmeasured'],
          ...['Echo', 'Tap the phrase back', 'Unmeasured'],
          ...['Span', 'How many notes hold', 'Unmeasured'],
        ],
      ],
      [
        'colour',
        [
          'Color',
          'What chords sound like, alone and in a row, and what a mix does.',
          'Stack is one chord, Cadence a few in a row. The Desk wants a song of yours.',
          ...['Stack', "Name the chord's quality", 'Unmeasured'],
          ...['Cadence', 'Name the progression', 'Unmeasured'],
          ...['Bassline', 'Tap the roots back in order', 'Unmeasured'],
          ...['The Desk', 'The mixing desk, on your songs', 'Unmeasured'],
        ],
      ],
      [
        'time',
        [
          'Time',
          'Where a beat lands, and how steadily.',
          'The Grid is pure listening. Pulse and The Chart want your taps.',
          ...['The Grid', 'Which click was off', 'Unmeasured'],
          ...['Drift', 'Did the tempo hold, gain or lose', 'Unmeasured'],
          ...['Pulse', 'Tap the call back', 'Unmeasured'],
          ...['The Chart', 'Tap a written bar at sight', 'Unmeasured'],
          ...['Subdivide', 'Name the meter', 'Unmeasured'],
        ],
      ],
      [
        'wild',
        [
          'Wild',
          'The same hearing, on the songs you sing.',
          'Your own songs, read for the notes your voice lands on.',
          'No songs yet. Import one in the Karaoke room and its page appears here.',
          'Open the Karaoke room',
        ],
      ],
    ]
    for (const [faculty, words] of opened) {
      const root = sheet(faculty)
      expect(pieces(root), faculty).toEqual(words)
      expect(within(root).getByRole('button', { name: 'Close' })).toBeTruthy()
      if (faculty !== 'wild') {
        expect(
          within(root).getByRole('list', { name: 'Instruments' }),
        ).toBeTruthy()
      }
      cleanup()
    }
  })

  it('names the choice of answers by its heading', () => {
    const group = within(sheet('shape')).getByRole('radiogroup', {
      name: 'Answer by',
    })
    expect(
      within(group)
        .getAllByRole('radio')
        .map((radio) => radio.textContent),
    ).toEqual(['Tap', 'Sing or play'])
  })
})

describe('a row, to a screen reader', () => {
  it('with no number yet', () => {
    expect(rows('resolution')).toEqual([
      'Start Hairline: Which tone is higher. Unmeasured.',
      'Start Beat Hunt: Which pair is beating. Unmeasured.',
    ])
    expect(rows('colour')).toEqual([
      "Start Stack: Name the chord's quality. Unmeasured.",
      'Start Cadence: Name the progression. Unmeasured.',
      'Start Bassline: Tap the roots back in order. Unmeasured.',
      'Start The Desk: The mixing desk, on your songs. Unmeasured.',
    ])
  })

  it('with a reading in its unit, settled or settling', () => {
    kept.readings = {
      hairline: { value: 9.44 },
      'beat-hunt': { value: 12, provisional: true },
    }
    expect(rows('resolution')).toEqual([
      'Start Hairline: Which tone is higher. 9.4\u00a0¢.',
      'Start Beat Hunt: Which pair is beating. 12.0\u00a0¢, settling.',
    ])
  })

  it('with a rating, settled or settling', () => {
    kept.ratings = { leap: settled(1200), contour: fresh(1040) }
    expect(rows('shape')).toEqual([
      'Start Leap: Name the interval. Rating 1200.',
      'Start Contour: Up, down or level. Rating 1040, settling.',
      'Start Echo: Tap the phrase back. Unmeasured.',
      'Start Span: How many notes hold. Unmeasured.',
    ])
  })

  it('with a rating beside its voice, or what it clears', () => {
    kept.ratings = {
      home: settled(1310),
      'home-sing': settled(1240),
      gravity: fresh(1100),
      'gravity-sing': fresh(1050),
      pulse: settled(1420),
    }
    expect(rows('function')).toEqual([
      'Start Home: Name the degree. 1310\u00a0· voice 1240.',
      'Start Gravity: Any of the twelve over a key. 1100\u00a0· voice 1050, settling.',
      'Start The Pull: Which note leans harder. Unmeasured.',
    ])
    expect(rows('time')[2]).toBe(
      'Start Pulse: Tap the call back. 1420\u00a0· eighths.',
    )
  })

  it('to be sung says so, in its own words where tapping is in them', () => {
    setStationAnswerMode('function', 'mic')
    setStationAnswerMode('shape', 'mic')
    expect(rows('function')).toEqual([
      'Start Home, sung: Sing the degree. Unmeasured.',
      'Start Gravity, sung: Any of the twelve over a key. Unmeasured.',
      'Start The Pull: Which note leans harder. Unmeasured.',
    ])
    expect(rows('shape')).toEqual([
      'Start Leap: Name the interval. Unmeasured.',
      'Start Contour: Up, down or level. Unmeasured.',
      'Start Echo, sung: Sing the phrase back. Unmeasured.',
      'Start Span, sung: How many notes hold. Unmeasured.',
    ])
  })

  it('draws the same number, with settling under it', () => {
    kept.readings = { 'beat-hunt': { value: 12, provisional: true } }
    kept.ratings = { home: fresh(1310), 'home-sing': fresh(1240) }
    const drawn = (faculty: FacultyId): Array<string | null> => {
      const said = within(sheet(faculty))
        .getAllByTestId('merc-station-row')
        .map((row) => row.textContent)
      cleanup()
      return said
    }
    expect(drawn('resolution')).toEqual([
      'HairlineWhich tone is higherUnmeasured',
      'Beat HuntWhich pair is beating12.0\u00a0¢settling',
    ])
    expect(drawn('function')[0]).toBe(
      'HomeName the degree1310\u00a0· voice\u00a01240settling',
    )
  })
})

describe('what a voice can answer', () => {
  it('is said for each station that has one', () => {
    expect(voiceLine('function')).toBe(
      'Home and Gravity take your voice. The Pull stays tapped.',
    )
    expect(voiceLine('shape')).toBe(
      'Echo and Span take your voice. Leap and Contour stay tapped.',
    )
    expect(voiceLine('wild')).toBe('Echo in the Wild takes your voice.')
  })
})

describe('the Field Book', () => {
  it('lists its songs, each under its name', () => {
    kept.songs = ['Sunday Song', 'Morning Song']
    const root = sheet('wild')
    expect(pieces(root)).toEqual([
      'Wild',
      'The same hearing, on the songs you sing.',
      'Your own songs, read for the notes your voice lands on.',
      ...ANSWER_BY,
      'Echo in the Wild takes your voice.',
      ...['Sunday Song', 'The Field Book'],
      ...['Morning Song', 'The Field Book'],
    ])
    expect(within(root).getByRole('list', { name: 'Your songs' })).toBeTruthy()
  })

  it('has no songs in a native build with Cloud, which can import one', () => {
    build.native = true
    build.cloud = true
    expect(pieces(sheet('wild'))).toEqual([
      'Wild',
      'The same hearing, on the songs you sing.',
      'Your own songs, read for the notes your voice lands on.',
      'No songs yet. Import one in the Karaoke room and its page appears here.',
      'Open the Karaoke room',
    ])
  })

  it('has no songs in a native build without Cloud, which cannot', () => {
    build.native = true
    expect(pieces(sheet('wild'))).toEqual([
      'Wild',
      'The same hearing, on the songs you sing.',
      'The example songs, read for the notes your voice lands on.',
      'No songs yet.',
      'Open the Karaoke room',
    ])
  })
})
