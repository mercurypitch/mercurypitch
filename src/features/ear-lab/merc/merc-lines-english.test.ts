// Merc's lines in English, word for word: every line he says about the
// bench, a run, a plate and the day's close, each way it can come out. A
// count in words is read at every count a run can reach and once past the
// last word, and a line that turns on a value on each side of it. The
// tables are read by the ids their words stand under: two names that
// changed places would still be the same words.

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SoundStop } from './merc-lines'
import { benchDays, benchLine, calibrationBefore, comparedLine, compareHint, compareLabel, directionWord, exitWords, fieldBookEmpty, FIRST_RUN_HEADLINE, glassCaption, MEANING, modeWords, onceLines, orbLine, practiceLine, practicePlateLine, practiseLabel, ratingMoveLine, ratingPlateLine, REMINDER, roundsLine, sealedMoveLine, sealedPlateLine, soundStoppedWords, staircaseSlipLine, staircaseStats, startLabel, STATION_LINE, STATION_MEASURES, SUNG_TASK, TASK, thresholdPlateLine, timesWord, TODAY_DONE, tracksLine, untouchedLine, } from './merc-lines'
import { MERC_LINES } from './merc-lines.messages'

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

afterEach(() => {
  build.native = false
  build.cloud = false
})

const WORDS = [
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
]

describe('on the bench', () => {
  it('Merc says what is left of today', () => {
    const next = { next: 'Hairline', firstRun: false }
    expect(benchLine({ left: 3, next: 'Hairline', firstRun: true })).toBe(
      "New here? Start with today's three.",
    )
    expect(benchLine({ ...next, left: 3 })).toBe(
      'Three short ones today. Hairline first?',
    )
    expect(benchLine({ ...next, left: 2 })).toBe('Two left. Hairline next?')
    expect(benchLine({ ...next, left: 1 })).toBe('One left. Hairline.')
    expect(benchLine({ left: 0, next: null, firstRun: false })).toBe(
      'Done for today. The stations stay open.',
    )
  })

  it('the headline before a reading, and the report where it is offered', () => {
    expect({ ...FIRST_RUN_HEADLINE }).toEqual({
      lead: 'No readings yet.',
      rest: "Today's three make the first.",
    })
    expect(MERC_LINES.reportLine).toBe(
      'Which sounds your ear mixes up, and how each faculty has moved.',
    )
  })

  it('the glass says what marks it, a seal and a practice estimate', () => {
    expect(glassCaption({ sealed: null, sealedOn: null, estimate: null })).toBe(
      'A sealed calibration marks the glass: your Mercury Index.',
    )
    expect(
      glassCaption({ sealed: 243, sealedOn: 'Oct 21', estimate: null }),
    ).toBe('Sealed Oct 21')
    expect(
      glassCaption({ sealed: 243, sealedOn: 'Oct 21', estimate: 251 }),
    ).toBe('Sealed Oct 21 · practice estimate 251, not marked')
    expect(glassCaption({ sealed: null, sealedOn: null, estimate: 251 })).toBe(
      'Not sealed yet · practice estimate 251, not marked',
    )
  })

  it('the one button names its drill and how long it takes', () => {
    expect(startLabel({ name: 'Hairline', firstRun: true })).toEqual({
      label: 'Start with Hairline',
      sub: 'about a minute',
    })
    expect(startLabel({ name: 'Hairline', firstRun: false })).toEqual({
      label: 'Start Hairline',
      sub: 'short run',
    })
  })

  it('days are counted by their place', () => {
    const places = {
      1: '1st',
      2: '2nd',
      3: '3rd',
      4: '4th',
      10: '10th',
      11: '11th',
      12: '12th',
      13: '13th',
      14: '14th',
      20: '20th',
      21: '21st',
      22: '22nd',
      23: '23rd',
      24: '24th',
      100: '100th',
      101: '101st',
      111: '111th',
      112: '112th',
      113: '113th',
      121: '121st',
      1001: '1001st',
      1011: '1011th',
    }
    for (const [day, place] of Object.entries(places)) {
      expect(benchDays(Number(day))).toBe(`${place} day at the bench`)
    }
  })
})

describe("a station's sheet", () => {
  it('names the task of each drill, and the two that are sung', () => {
    expect({ ...TASK }).toEqual({
      hairline: 'Which tone is higher',
      'beat-hunt': 'Which pair is beating',
      home: 'Name the degree',
      gravity: 'Any of the twelve over a key',
      'the-pull': 'Which note leans harder',
      cadence: 'Name the progression',
      bassline: 'Tap the roots back in order',
      'the-grid': 'Which click was off',
      drift: 'Did the tempo hold, gain or lose',
      pulse: 'Tap the call back',
      chart: 'Tap a written bar at sight',
      subdivide: 'Name the meter',
      leap: 'Name the interval',
      contour: 'Up, down or level',
      echo: 'Tap the phrase back',
      span: 'How many notes hold',
      stack: "Name the chord's quality",
      'desk-colour': 'The mixing desk, on your songs',
    })
    expect({ ...SUNG_TASK }).toEqual({
      echo: 'Sing the phrase back',
      home: 'Sing the degree',
    })
  })

  it('says what each station measures', () => {
    expect({ ...STATION_MEASURES }).toEqual({
      resolution: 'How small a difference your ear still hears.',
      function: 'Where a note sits in its key, and where it wants to go.',
      shape: 'The distance and the direction between notes.',
      colour:
        'What chords sound like, alone and in a row, and what a mix does.',
      time: 'Where a beat lands, and how steadily.',
      wild: 'The same hearing, on the songs you sing.',
    })
  })

  const CLOUD = {
    colour:
      'Stack is one chord, Cadence a few in a row. The Desk wants a song of yours.',
    wild: 'Your own songs, read for the notes your voice lands on.',
    empty:
      'No songs yet. Import one in the Karaoke room and its page appears here.',
  }

  it.each([
    ['on the web', false, false, CLOUD],
    ['in a native build with Cloud', true, true, CLOUD],
    [
      'in a native build without Cloud',
      true,
      false,
      {
        colour:
          'Stack is one chord, Cadence a few in a row. The Desk uses one of the example songs.',
        wild: 'The example songs, read for the notes your voice lands on.',
        empty: 'No songs yet.',
      },
    ],
  ] as const)(
    "says Merc's line on each station, %s",
    (_, native, cloud, own) => {
      build.native = native
      build.cloud = cloud
      expect({ ...STATION_LINE }).toEqual({
        resolution: 'Hairline is the finest ruler on the bench. Start there.',
        function: 'Home carries into real songs. Start there.',
        shape: 'Leap names the distance. Contour only asks which way.',
        colour: own.colour,
        time: 'The Grid is pure listening. Pulse and The Chart want your taps.',
        wild: own.wild,
      })
      expect(fieldBookEmpty()).toBe(own.empty)
    },
  )
})

describe('in the drill room', () => {
  it('the header names the run', () => {
    expect(modeWords('practice', false)).toBe('practice run')
    expect(modeWords('rated', false)).toBe('rated run')
    expect(modeWords('practice', true)).toBe("today's short run")
    expect(modeWords('rated', true)).toBe("today's short run")
    expect(modeWords('sealed', false)).toBe('sealed calibration')
    expect(modeWords('sealed', true)).toBe('sealed calibration')
  })

  it('Compare names its two, and what it plays', () => {
    expect(compareLabel({ answer: 'the fifth', pick: 'fourth' })).toBe(
      'Compare: the fifth, then your fourth',
    )
    expect(compareHint(null)).toBe('Compare plays the two side by side.')
    expect(compareHint('Two semitones wider.')).toBe(
      'Two semitones wider. Compare plays the two side by side.',
    )
  })

  it('a rated or sealed question plays once, and says so', () => {
    expect(onceLines('rated')).toEqual([
      'Rated runs play once.',
      'Replays open after you answer.',
    ])
    expect(onceLines('sealed')).toEqual([
      'Calibration plays once.',
      'Replays open after you answer.',
    ])
  })

  const KEPT = 'Nothing from this run is kept, and Today stays as it was.'
  /** What each kind of run counts, and the most of them one can reach. */
  const COUNTED = [
    { noun: 'turn', most: 8 },
    { noun: 'question', most: 120 },
    { noun: 'round', most: 12 },
    { noun: 'call', most: 12 },
    { noun: 'chart', most: 12 },
  ]

  it.each(COUNTED)(
    'Close asks how far in a run of $noun is, and says nothing is kept',
    ({ noun, most }) => {
      expect(exitWords({ count: 1, noun })).toEqual({
        title: 'End the run?',
        body: `You are one ${noun} in. ${KEPT}`,
        leave: 'End the run',
        stay: 'Keep going',
      })
      for (let count = 2; count <= Math.min(most, 12); count++) {
        expect(exitWords({ count, noun }).body).toBe(
          `You are ${WORDS[count - 1]} ${noun}s in. ${KEPT}`,
        )
      }
      for (const count of [13, 21, 50, 120]) {
        expect(exitWords({ count, noun }).body).toBe(
          `You are ${count} ${noun}s in. ${KEPT}`,
        )
      }
    },
  )

  it('Close says only that nothing is kept before the first answer', () => {
    expect(exitWords(null).body).toBe(KEPT)
    expect(exitWords({ count: 0, noun: 'round' }).body).toBe(KEPT)
  })

  it('the sound stopping says why, what plays again and what is kept', () => {
    const base = { voided: true, onSpeaker: false, pair: true }
    const causes: Array<[SoundStop, string]> = [
      ['headphones', 'Headphones disconnected · the run is paused'],
      ['route', 'The sound moved to another output · the run is paused'],
      ['away', 'Mercury Pitch went to the background · the run is paused'],
      ['interrupted', 'Another sound took over · the run is paused'],
    ]
    for (const [cause, line] of causes) {
      expect(soundStoppedWords({ ...base, cause })).toEqual({
        title: 'The sound stopped',
        cause: line,
        merc: "I'll wait. This pair plays again from the start.",
        body: 'Your answers so far are kept.',
      })
    }
    const away = { cause: 'away', onSpeaker: true } as const
    expect(soundStoppedWords({ ...away, voided: true, pair: false })).toEqual({
      title: 'The sound stopped',
      cause: 'Mercury Pitch went to the background · the run is paused',
      merc: "I'll wait. This one plays again from the start.",
      body: 'Your answers so far are kept. Resume plays through the speaker; headphones give a truer reading.',
    })
    for (const pair of [true, false]) {
      expect(soundStoppedWords({ ...away, voided: false, pair }).merc).toBe(
        "I'll wait. Nothing was lost.",
      )
    }
  })

  it('a calibration says its terms before it starts', () => {
    expect(
      calibrationBefore({ pair: true, estimate: 251, sealed: 243 }),
    ).toEqual({
      title: 'Calibration',
      sub: 'Sealed. The only reading that marks the glass.',
      merc: 'Find a quiet spot. Each pair plays once.',
      terms: [
        {
          head: 'Three staircases, shuffled together',
          line: 'About 50 questions, about three minutes',
        },
        {
          head: 'No hints, no replays first',
          line: 'After you answer, you can hear the pair again.',
        },
        {
          head: 'Headphones help',
          line: 'A small speaker blurs the finest gaps.',
        },
        {
          head: 'It marks the glass',
          line: 'Practice estimates 251. This seals where you are now.',
        },
        {
          head: 'Stop whenever you like',
          line: 'Nothing is kept until the end. The glass stays at 243.',
        },
      ],
      later: 'Not now',
      begin: 'Begin calibration',
    })
    const first = calibrationBefore({
      pair: false,
      estimate: null,
      sealed: null,
    })
    expect(first.merc).toBe('Find a quiet spot. Each question plays once.')
    expect(first.terms.map((term) => term.line)).toEqual([
      'About 50 questions, about three minutes',
      'After you answer, you can hear the question again.',
      'A small speaker blurs the finest gaps.',
      'This seals where you are now.',
      'Nothing is kept until the end. The glass stays unmarked.',
    ])
  })
})

describe('on a plate', () => {
  it('a rating says what it means, drill by drill', () => {
    expect({ ...MEANING }).toEqual({
      home: 'How surely you place a note in its key.',
      gravity: 'How surely you place any note over a key.',
      'the-pull': 'How surely you feel where a note wants to go.',
      cadence: 'How surely you name a progression by ear.',
      bassline: 'How surely you follow the roots under a song.',
      leap: 'How surely you name the distance between two notes.',
      contour: 'How surely you hear which way a line moves.',
      echo: 'How surely you hold a phrase and give it back.',
      stack: "How surely you hear a chord's quality.",
      pulse: 'How cleanly you give a rhythm back.',
      chart: 'How cleanly you tap a written rhythm.',
      subdivide: 'How surely you hear the meter.',
    })
    // A drill whose plate has a unit of its own says none.
    expect(MEANING['hairline']).toBeUndefined()
    expect(MERC_LINES.indexMeaning).toBe(
      'Your ear, in a number that cannot flatter you.',
    )
    expect(MERC_LINES.sealedSmallPrint).toBe(
      'Practice moves the faint line. This mark stays until you calibrate again.',
    )
  })

  const cents = {
    lowerIsBetter: true,
    format: (value: number) => value.toFixed(1),
    unitShort: '¢',
  }
  const notes = {
    lowerIsBetter: false,
    format: (value: number) => value.toFixed(0),
    unitShort: ' notes',
  }

  it('a reading is held against the last one, in its own direction', () => {
    const against = (value: number, previous: number | null) => [
      comparedLine({ ...cents, value, previous }),
      comparedLine({ ...notes, value, previous }),
    ]
    expect(against(5, null)).toEqual([
      'Your first reading here',
      'Your first reading here',
    ])
    expect(against(5, 5)).toEqual([
      'Same as last time (5.0\u00a0¢)',
      'Same as last time (5\u00a0notes)',
    ])
    expect(against(5, 7)).toEqual([
      'Finer than last time (7.0\u00a0¢)',
      'Fewer than last time (7\u00a0notes)',
    ])
    expect(against(7, 5)).toEqual([
      'Not as fine as last time (5.0\u00a0¢)',
      'More than last time (5\u00a0notes)',
    ])
    expect(directionWord(true)).toBe('lower is finer')
    expect(directionWord(false)).toBe('higher is better')
  })

  it("a rating's move, and a seal's with the day it was sealed", () => {
    const on = 'Oct 21'
    expect(ratingMoveLine(1252, 1240)).toBe('Up 12 from 1240')
    expect(ratingMoveLine(1230, 1240)).toBe('Down 10 from 1240')
    expect(ratingMoveLine(1240, 1240)).toBe('Same as before, 1240')
    expect(sealedMoveLine(251, null)).toBe('The first mark on the glass')
    expect(sealedMoveLine(251, { index: 243, on })).toBe(
      'Up 8 from 243, sealed Oct 21',
    )
    expect(sealedMoveLine(240, { index: 243, on })).toBe(
      'Down 3 from 243, sealed Oct 21',
    )
    expect(sealedMoveLine(243, { index: 243, on })).toBe(
      'Same as before, 243, sealed Oct 21',
    )
  })

  it("a run's rounds, by how the drill is answered, and its replays", () => {
    for (const word of [
      'named',
      'tapped',
      'sang',
      'tapped back clean',
      'tapped clean',
    ]) {
      expect(roundsLine(12, 9, word)).toBe(`12 rounds · 9 ${word} · no replays`)
      expect(roundsLine(1, 1, word, 1)).toBe(`1 round · 1 ${word} · 1 replay`)
      expect(roundsLine(2, 0, word, 2)).toBe(`2 rounds · 0 ${word} · 2 replays`)
    }
  })

  it("a staircase's questions, turns and replays", () => {
    expect(staircaseStats(14, 4, 0)).toBe('14 questions · 4 turns · no replays')
    expect(staircaseStats(1, 1, 1)).toBe('1 question · 1 turn · 1 replay')
    expect(staircaseStats(3, 0, 2)).toBe('3 questions · 0 turns · 2 replays')
  })

  it("a staircase's slips, in its own direction", () => {
    expect(staircaseSlipLine({ ...cents, count: 1, edge: 10.4 })).toBe(
      '1 miss, at 10.4\u00a0¢',
    )
    expect(staircaseSlipLine({ ...cents, count: 7, edge: 10.4 })).toBe(
      '7 misses, none above 10.4\u00a0¢',
    )
    expect(staircaseSlipLine({ ...notes, count: 1, edge: 5 })).toBe(
      '1 miss, at 5\u00a0notes',
    )
    expect(staircaseSlipLine({ ...notes, count: 2, edge: 5 })).toBe(
      '2 misses, none below 5\u00a0notes',
    )
    expect(
      staircaseSlipLine({ ...cents, unitShort: '', count: 3, edge: 1.3 }),
    ).toBe('3 misses, none above 1.3')
  })

  it("a seal's tracks, with one that found nothing", () => {
    const format = (value: number): string => value.toFixed(1)
    expect(tracksLine([9.4, null, 9.9], format, '¢')).toBe(
      'A 9.4\u00a0¢ · B no reading · C 9.9\u00a0¢',
    )
    expect(tracksLine([null, null, null], format, '¢')).toBe('')
  })

  /** How often a slip came up, in words to twelve. */
  const TIMES: Array<[number, string]> = [
    [1, 'once'],
    [2, 'twice'],
    [3, 'three times'],
    [4, 'four times'],
    [5, 'five times'],
    [6, 'six times'],
    [7, 'seven times'],
    [8, 'eight times'],
    [9, 'nine times'],
    [10, 'ten times'],
    [11, 'eleven times'],
    [12, 'twelve times'],
    [13, '13 times'],
    [40, '40 times'],
  ]

  it('a slip is counted in words, on its own and inside a sentence', () => {
    for (const [count, times] of TIMES) {
      const slip = { expected: '4 Fa', answered: '5 Sol', count }
      expect(timesWord(count)).toBe(times)
      expect(
        ratingPlateLine({ rating: 1252, before: 1240, rounds: 12, slip }),
      ).toBe(`1252, up 12. 4 Fa slipped to 5 Sol ${times}.`)
      expect(practicePlateLine({ right: 6, rounds: 8, slip })).toBe(
        `6 of 8. 4 Fa slipped to 5 Sol ${times}.`,
      )
    }
  })

  it('Merc says a reading: a first one, steady, better or not', () => {
    const over = (
      value: number | null,
      previous: number | null,
      lowerIsBetter = true,
    ): string =>
      thresholdPlateLine({
        value,
        shown: value === null ? '' : String(value),
        unit: lowerIsBetter ? 'cents' : 'notes',
        previous,
        lowerIsBetter,
      })
    expect(over(null, 5)).toBe(
      'Nothing to read yet. Start again when you like.',
    )
    expect(over(9.4, null)).toBe('9.4\u00a0cents. A first reading.')
    expect(over(9.4, 9.4)).toBe('9.4\u00a0cents. Steady.')
    expect(over(9.4, 11.2)).toBe('9.4\u00a0cents. Finer than last time.')
    expect(over(11.2, 9.4)).toBe(
      '11.2\u00a0cents. One run is weather; the trend is what counts.',
    )
    expect(over(7, 5, false)).toBe('7\u00a0notes. More than last time.')
    expect(over(5, 7, false)).toBe(
      '5\u00a0notes. One run is weather; the trend is what counts.',
    )
  })

  it('Merc says a rating: up, down, holding, or nothing kept', () => {
    const over = (rating: number, rounds = 12): string =>
      ratingPlateLine({ rating, before: 1240, rounds, slip: null })
    expect(over(1252)).toBe('1252, up 12.')
    expect(over(1230)).toBe('1230, down 10. Ratings breathe.')
    expect(over(1240)).toBe('1240, holding.')
    expect(over(1240, 0)).toBe('Nothing kept. Start again when you like.')
    expect(
      ratingPlateLine({
        rating: 1230,
        before: 1240,
        rounds: 12,
        slip: { expected: '4 Fa', answered: '5 Sol', count: 1 },
      }),
    ).toBe('1230, down 10. Ratings breathe. 4 Fa slipped to 5 Sol once.')
    expect(sealedPlateLine(251)).toBe('The glass is marked: 251.')
  })

  it('a slip is offered as practice, and tallied without a rating', () => {
    expect(practiseLabel('4 Fa', '5 Sol')).toBe('Practice 4 Fa against 5 Sol')
    expect(practiceLine(['4 Fa', '5 Sol'])).toBe(
      'Only 4 Fa and 5 Sol this time. Name each one.',
    )
    expect(untouchedLine({ drill: 'Function', set: false }, 1252)).toBe(
      'Nothing rated: Function rating stays 1252',
    )
    expect(untouchedLine({ drill: null, set: false }, 1240)).toBe(
      'Nothing rated: Voice rating stays 1240',
    )
    expect(untouchedLine({ drill: null, set: true }, 1240)).toBe(
      'Nothing rated: Voice rating on this set stays 1240',
    )
    const tally = (right: number, rounds: number): string =>
      practicePlateLine({ right, rounds, slip: null })
    expect(tally(8, 8)).toBe('8 of 8. Clean.')
    expect(tally(1, 1)).toBe('1 of 1. Clean.')
    expect(tally(6, 8)).toBe('6 of 8.')
    expect(tally(0, 0)).toBe('Nothing kept. Start again when you like.')
  })
})

describe("at the day's close", () => {
  it('the headline, and what Merc says', () => {
    expect({ ...TODAY_DONE }).toEqual({
      headline: 'All three done.',
      merc: 'Three readings in. Same time tomorrow?',
    })
  })

  it('the reminder: its switch, what the phone shows, and what went wrong', () => {
    expect({ ...REMINDER }).toEqual({
      label: 'Remind me tomorrow at 8:30',
      title: 'Merc',
      body: "Today's three are waiting in the Ear Lab.",
      refused: 'Notifications are off for Mercury Pitch in Settings.',
      unavailable: "This device can't show reminders from Mercury Pitch.",
      failed: "The reminders couldn't be set. Try again.",
      settings: 'Open Settings',
    })
  })

  it('an orb is lit by its place on the path', () => {
    const places = [
      'First',
      'Second',
      'Third',
      'Fourth',
      'Fifth',
      'Sixth',
      'Seventh',
      'Eighth',
      'Ninth',
      'Tenth',
      'Eleventh',
    ]
    places.forEach((place, i) => {
      expect(orbLine(i + 1, 'First rhythm take')).toBe(
        `${place} orb lit: First rhythm take.`,
      )
    })
    expect(orbLine(12, 'First rhythm take')).toBe(
      'Orb 12 lit: First rhythm take.',
    )
  })
})
