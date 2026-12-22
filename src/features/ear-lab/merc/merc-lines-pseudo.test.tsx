// ============================================================
// Merc's lines in the pseudo-language
// ============================================================
//
// Every line merc-lines.ts gives a screen comes through the language layer
// (merc-lines.messages.ts, station-sheet.messages.ts and
// day-done.messages.ts), each way it can come out. Around its messages it
// holds numbers, their signs and " · ", and nothing else; and a word it
// hands to one as a value, a drill's name or an answer's, came through the
// layer too. Then the sheets that rise over the drill room, which draw his
// lines whole, and the plate of a pair practice, each drawn in English and
// turned to the pseudo-language while it is open. What is left there is
// named where it is asserted: it is the room's own, and moves in a pull
// request of its own.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PracticePlate, RatingOwner } from '@/features/ear-lab/stage-room'
import { EAR_BANKS } from '@/lib/ear/banks.messages'
import { EAR_DRILLS } from '@/lib/ear/drills.messages'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { outsideMessages, plainEnglish } from '@/tests/helpers/pseudo-sweep'
import * as lines from './merc-lines'
import { MERC_LINES, MERC_LINES_ENGLISH } from './merc-lines.messages'
import { PlateOnDesk } from './MercPlate'
import { practicePlate, ratingPlate, readingPlate, sealPlate, slipOnItems, } from './plates.fixture'
import { CalibrationBefore, ExitConfirm, SoundStopped } from './Sheets'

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
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

beforeEach(() => {
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  build.native = false
  build.cloud = false
  setAppLocale('en')
})

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** A letter the pseudo-language did not write. It accents every letter of a
 *  message, so a plain one inside the brackets is a word handed over as a
 *  value without coming through the layer, which a sweep lets pass. */
const PLAIN = /[a-z]/iu

/** The counts a run can reach in words, and one past the last of them. */
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 40]

const cents = (value: number): string => value.toFixed(1)
const slip = (count: number) => ({
  expected: EAR_BANKS.minorSixth,
  answered: EAR_BANKS.perfectFifth,
  count,
})
const plate = (value: number | null, previous: number | null, finer: boolean) =>
  lines.thresholdPlateLine({
    value,
    shown: '9.4',
    unit: EAR_DRILLS.shortCents,
    previous,
    lowerIsBetter: finer,
  })
const compared = (value: number, previous: number | null, finer: boolean) =>
  lines.comparedLine({
    value,
    previous,
    lowerIsBetter: finer,
    format: cents,
    unitShort: EAR_DRILLS.shortCents,
  })

/** Every line of the module, under its name, each way it can come out. */
const SAID: Readonly<Record<string, () => readonly string[]>> = {
  benchLine: () => {
    const next = { next: EAR_DRILLS.hairline, firstRun: false }
    return [
      lines.benchLine({ ...next, left: 3, firstRun: true }),
      ...[3, 2, 1].map((left) => lines.benchLine({ ...next, left })),
      lines.benchLine({ left: 0, next: null, firstRun: false }),
    ]
  },
  FIRST_RUN_HEADLINE: () => Object.values(lines.FIRST_RUN_HEADLINE),
  glassCaption: () => {
    const none = { sealed: null, sealedOn: null, estimate: null }
    const sealed = { sealed: 243, sealedOn: '10/21', estimate: null }
    return [
      lines.glassCaption(none),
      lines.glassCaption({ ...none, estimate: 251 }),
      lines.glassCaption(sealed),
      lines.glassCaption({ ...sealed, estimate: 251 }),
    ]
  },
  startLabel: () =>
    [true, false].flatMap((firstRun) =>
      Object.values(lines.startLabel({ name: EAR_DRILLS.hairline, firstRun })),
    ),
  benchDays: () => [1, 2, 3, 4].map(lines.benchDays),
  TASK: () => Object.values(lines.TASK),
  SUNG_TASK: () => Object.values(lines.SUNG_TASK),
  STATION_LINE: () => {
    const said = Object.values(lines.STATION_LINE)
    build.native = true
    said.push(...Object.values(lines.STATION_LINE))
    return said
  },
  STATION_MEASURES: () => Object.values(lines.STATION_MEASURES),
  fieldBookEmpty: () => {
    const said = [lines.fieldBookEmpty()]
    build.native = true
    said.push(lines.fieldBookEmpty())
    return said
  },
  modeWords: () => [
    lines.modeWords('practice', false),
    lines.modeWords('rated', false),
    lines.modeWords('rated', true),
    lines.modeWords('sealed', false),
  ],
  // A track is named by its letter in every language.
  tracksLine: () => [
    lines
      .tracksLine([9.4, null, 9.9], cents, EAR_DRILLS.shortCents)
      .replace(/(?<=^|· |⟦)[ABC] /gu, ''),
  ],
  compareLabel: () => [
    lines.compareLabel({
      answer: EAR_BANKS.minorSixth,
      pick: EAR_BANKS.perfectFifth,
    }),
  ],
  compareHint: () => [lines.compareHint(null), lines.compareHint('2.')],
  onceLines: () => [...lines.onceLines('rated'), ...lines.onceLines('sealed')],
  exitWords: () => [
    ...Object.values(lines.exitWords(null)),
    ...['turn', 'question', 'round', 'call', 'chart'].flatMap((noun) =>
      COUNTS.map((count) => lines.exitWords({ count, noun }).body),
    ),
  ],
  soundStoppedWords: () =>
    (['headphones', 'route', 'away', 'interrupted'] as const).flatMap((cause) =>
      [true, false].flatMap((yes) => [
        ...Object.values(
          lines.soundStoppedWords({
            cause,
            voided: yes,
            onSpeaker: yes,
            pair: true,
          }),
        ),
        lines.soundStoppedWords({
          cause,
          voided: true,
          onSpeaker: yes,
          pair: false,
        }).merc,
      ]),
    ),
  calibrationBefore: () =>
    [
      { pair: true, estimate: null, sealed: null },
      { pair: false, estimate: 251, sealed: 243 },
    ].flatMap((args) => {
      const { terms, ...rest } = lines.calibrationBefore(args)
      return [
        ...Object.values(rest),
        ...terms.flatMap((term) => Object.values(term)),
      ]
    }),
  MEANING: () => Object.values(lines.MEANING),
  comparedLine: () => [
    compared(9.4, null, true),
    compared(9.4, 9.4, true),
    compared(9.4, 11.2, true),
    compared(11.2, 9.4, true),
    compared(6, 5, false),
    compared(5, 6, false),
  ],
  directionWord: () => [lines.directionWord(true), lines.directionWord(false)],
  ratingMoveLine: () => [
    lines.ratingMoveLine(1210, 1200),
    lines.ratingMoveLine(1200, 1210),
    lines.ratingMoveLine(1200, 1200),
  ],
  roundsLine: () =>
    ['named', 'tapped', 'sang', 'tapped back clean', 'tapped clean'].flatMap(
      (word) => [
        lines.roundsLine(1, 1, word),
        lines.roundsLine(12, 9, word, 1),
        lines.roundsLine(12, 9, word, 3),
      ],
    ),
  staircaseStats: () => [
    lines.staircaseStats(1, 1, 1),
    lines.staircaseStats(14, 4, 0),
  ],
  staircaseSlipLine: () =>
    [true, false].flatMap((lowerIsBetter) =>
      [1, 7].map((count) =>
        lines.staircaseSlipLine({
          count,
          edge: 10.4,
          lowerIsBetter,
          format: cents,
          unitShort: EAR_DRILLS.shortCents,
        }),
      ),
    ),
  timesWord: () => COUNTS.map(lines.timesWord),
  thresholdPlateLine: () => [
    plate(null, null, true),
    plate(9.4, null, true),
    plate(9.4, 9.4, true),
    plate(9.4, 11.2, true),
    plate(11.2, 9.4, true),
    plate(6, 5, false),
    plate(5, 6, false),
  ],
  ratingPlateLine: () => {
    const run = { rating: 1210, before: 1200, rounds: 12, slip: null }
    return [
      lines.ratingPlateLine({ ...run, rounds: 0 }),
      lines.ratingPlateLine(run),
      lines.ratingPlateLine({ ...run, before: 1220 }),
      lines.ratingPlateLine({ ...run, before: 1210 }),
      ...COUNTS.map((count) =>
        lines.ratingPlateLine({ ...run, slip: slip(count) }),
      ),
    ]
  },
  sealedPlateLine: () => [lines.sealedPlateLine(251)],
  practiseLabel: () => [
    lines.practiseLabel(EAR_BANKS.minorSixth, EAR_BANKS.perfectFifth),
  ],
  practiceLine: () => [
    lines.practiceLine([EAR_BANKS.minorSixth, EAR_BANKS.perfectFifth]),
  ],
  untouchedLine: () => [
    lines.untouchedLine({ drill: EAR_DRILLS.leap, set: false }, 1210),
    lines.untouchedLine({ drill: EAR_DRILLS.leap, set: true }, 1210),
    lines.untouchedLine({ drill: null, set: false }, 1210),
    lines.untouchedLine({ drill: null, set: true }, 1210),
  ],
  practicePlateLine: () => [
    lines.practicePlateLine({ right: 0, rounds: 0, slip: null }),
    lines.practicePlateLine({ right: 8, rounds: 8, slip: null }),
    lines.practicePlateLine({ right: 6, rounds: 8, slip: null }),
    ...COUNTS.map((count) =>
      lines.practicePlateLine({ right: 6, rounds: 8, slip: slip(count) }),
    ),
  ],
  plateLine: () => [
    lines.plateLine(readingPlate()),
    lines.plateLine(sealPlate()),
    lines.plateLine(ratingPlate({ slips: [slipOnItems()] })),
    lines.plateLine(practicePlate({ slips: [slipOnItems()] })),
  ],
  sealedMoveLine: () => [
    lines.sealedMoveLine(251, null),
    ...[243, 260, 251].map((index) =>
      lines.sealedMoveLine(251, { index, on: '10/21' }),
    ),
  ],
  TODAY_DONE: () => Object.values(lines.TODAY_DONE),
  REMINDER: () => Object.values(lines.REMINDER),
  orbLine: () =>
    COUNTS.map((position) =>
      lines.orbLine(position, EAR_DRILLS.facultyResolution),
    ),
}

/** Lines that are plain constants, so in English until the screen that
 *  reads each one reads its message instead. */
const CONSTANTS: Readonly<Record<string, keyof typeof MERC_LINES_ENGLISH>> = {
  REPORT_LINE: 'reportLine',
  INDEX_MEANING: 'indexMeaning',
  SEALED_SMALL_PRINT: 'sealedSmallPrint',
}

describe("Merc's lines in the pseudo-language", () => {
  it.each(Object.entries(SAID))(
    '%s says nothing outside the language layer',
    (_, said) => {
      const all = said()
      expect(all.length).toBeGreaterThan(0)
      for (const text of all) {
        expect(text).toContain('⟦')
        expect(outsideMessages(text), text).not.toMatch(/\p{L}/u)
        expect(text).not.toMatch(PLAIN)
      }
    },
  )

  it('leaves no line of the module out but the three plain constants', () => {
    expect([...Object.keys(SAID), ...Object.keys(CONSTANTS)].sort()).toEqual(
      Object.keys(lines).sort(),
    )
    for (const [name, key] of Object.entries(CONSTANTS)) {
      expect(lines[name as keyof typeof lines], name).toBe(
        MERC_LINES_ENGLISH[key],
      )
      expect(MERC_LINES[key], name).toMatch(PSEUDO)
    }
  })
})

/** Draw something in English, and turn the app to the pseudo-language with
 *  it open: a word it read once, as it was drawn, would stay in English. */
function openThenTurn(draw: () => JSX.Element): void {
  setAppLocale('en')
  render(draw)
  setAppLocale('en-XA')
}

describe('the sheets over the drill room, in the pseudo-language', () => {
  it("ask Close's question whole", () => {
    openThenTurn(() => (
      <ExitConfirm
        {...lines.exitWords({ count: 6, noun: 'turn' })}
        onLeave={() => undefined}
        onStay={() => undefined}
      />
    ))
    const sheet = screen.getByTestId('merc-exit')
    expect(plainEnglish(sheet)).toEqual([])
    expect(sheet.textContent).not.toMatch(PLAIN)
  })

  it('say the sound stopped, but for the two buttons under it', () => {
    openThenTurn(() => (
      <SoundStopped
        {...lines.soundStoppedWords({
          cause: 'headphones',
          voided: true,
          onSpeaker: true,
          pair: true,
        })}
        onResume={() => undefined}
        onLeave={() => undefined}
      />
    ))
    expect(plainEnglish(screen.getByTestId('merc-sound-stopped'))).toEqual([
      'End the run',
      'Resume',
    ])
  })

  it('say what a calibration is, but for the names of its close and its list', () => {
    openThenTurn(() => (
      <CalibrationBefore
        {...lines.calibrationBefore({ pair: true, estimate: 251, sealed: 243 })}
        onBegin={() => undefined}
        onLater={() => undefined}
      />
    ))
    const sheet = screen.getByTestId('merc-calibration-before')
    expect(plainEnglish(sheet)).toEqual(['Close', 'How calibration works'])
    expect(sheet.textContent).not.toMatch(PLAIN)
  })
})

describe("a pair practice's plate, in the pseudo-language", () => {
  it('names the drill whose rating it left alone, and a lesson set apart', () => {
    const sentences = [false, true].map((set) => {
      // Built as it is read, as the drill's shell builds it.
      const owner = (): RatingOwner => ({ drill: EAR_DRILLS.leap, set })
      const practice = (): PracticePlate => ({
        kind: 'practice',
        against: [EAR_BANKS.minorSixth, EAR_BANKS.perfectFifth],
        rating: 1210,
        source: 'Leap rating',
        owner: owner(),
        rounds: 8,
        right: 6,
        outcomes: [],
        slips: [],
      })
      openThenTurn(() => (
        <PlateOnDesk
          plate={practice()}
          own={null}
          drillId="leap"
          short={false}
          faculty=""
        />
      ))
      const sentence = screen.getByText(/1210/u).textContent ?? ''
      cleanup()
      return sentence
    })
    for (const sentence of sentences) {
      expect(sentence).toMatch(PSEUDO)
      expect(sentence).not.toMatch(PLAIN)
    }
    expect(new Set(sentences).size).toBe(2)
  })
})
