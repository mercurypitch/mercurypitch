// ============================================================
// What Merc says aloud is the line on screen
// ============================================================
//
// His recordings are read here as they were spoken (RECORDED,
// merc-spoken.test-fixtures.ts). Every place
// the first run can stand is walked, and wherever he has a line to say, the
// bubble must read the same words: a line reworded in onboarding.messages.ts
// needs a new take, and until it has one this is what says so.

import { describe, expect, it } from 'vitest'
import type { AloudOn } from './aloud'
import { aloud, spokenVerdict } from './aloud'
import type { NotePhase } from './first-note-machine'
import { FIRST_NOTE_START, firstNoteLine } from './first-note-machine'
import type { LinePhase } from './line-machine'
import { LINE_START, lineSays } from './line-machine'
import type { LineFacts, MissTrend } from './line-score'
import type { SpokenId } from './merc-spoken'
import { ONBOARDING_SPOKEN } from './merc-spoken'
import { RECORDED } from './merc-spoken.test-fixtures'
import { lineVerdict, ONBOARDING_COPY, verdictOf } from './onboarding-copy'
import type { OnboardingBeat } from './onboarding-words'
import type { RangePhase } from './range-machine'
import { RANGE_START, rangeLine } from './range-machine'
import type { TuneId } from './sung-line'
import { TUNES } from './sung-line'

/** What he says before he shows it, and the bubble's line then (merc-words.ts). */
const BEFORE = {
  'slide-down': ONBOARDING_COPY.slideDown,
  'slide-up': ONBOARDING_COPY.slideUp,
  'slide-up-deep': ONBOARDING_COPY.slideUpDeep,
  'line-ask': ONBOARDING_COPY.lineAsk,
} satisfies Partial<Record<SpokenId, string>>

/** Nothing over the first beat, before anybody has tapped. */
const REST: AloudOn = {
  beat: 'first-note',
  covered: false,
  skipped: false,
  note: { phase: 'hello', line: 'hello' },
  rangeLine: null,
  melody: { says: null, ready: false, tune: 'line', facts: null },
}
const at = (over: Partial<AloudOn>): AloudOn => ({ ...REST, ...over })

const NOTE_PHASES: readonly NotePhase[] = [
  'hello',
  'starting',
  'listen',
  'heard',
  'missed',
  'blocked',
]
const RANGE_PHASES: readonly RangePhase[] = [
  'ready',
  'starting',
  'demo',
  'down',
  'demo-up',
  'up',
  'done',
  'missed',
  'blocked',
]
const LINE_PHASES: readonly LinePhase[] = [
  'ready',
  'starting',
  'listen',
  'call',
  'turn',
  'done',
  'missed',
  'blocked',
]
const TRENDS: readonly (MissTrend | null)[] = [
  null,
  'flat',
  'sharp',
  'unsung',
  'mixed',
]
const YES_NO = [true, false] as const

/** The first note, wherever it stands. */
const notes = (): AloudOn[] =>
  NOTE_PHASES.flatMap((phase) =>
    YES_NO.map((greeted) =>
      at({
        note: {
          phase,
          line: firstNoteLine({ ...FIRST_NOTE_START, phase }, null, greeted),
        },
      }),
    ),
  )

/** The range, wherever it stands. */
const ranges = (): AloudOn[] =>
  RANGE_PHASES.flatMap((phase) =>
    (phase === 'missed' ? (['unheard', 'narrow'] as const) : [null]).flatMap(
      (miss) =>
        YES_NO.map((deep) =>
          at({
            beat: 'range',
            rangeLine: rangeLine({ ...RANGE_START, phase, miss, deep }, null),
          }),
        ),
    ),
  )

/** Everything the melody can come to. */
const everyFacts = (tune: TuneId): LineFacts[] => {
  const total = TUNES[tune].notes.length
  return Array.from({ length: total + 1 }, (_, hit) => hit).flatMap((hit) =>
    TRENDS.filter((trend) => (trend === null) === (hit === total)).flatMap(
      (trend) =>
        YES_NO.flatMap((slight) =>
          YES_NO.map((highFlat) => ({ hit, total, trend, slight, highFlat })),
        ),
    ),
  )
}

/** The melody, wherever it stands, with every score it can have. */
const melodies = (): AloudOn[] =>
  (['line', 'three'] as const).flatMap((tune) =>
    LINE_PHASES.flatMap((phase) =>
      YES_NO.flatMap((heard) =>
        YES_NO.flatMap((first) =>
          (phase === 'done' ? everyFacts(tune) : [null]).map((facts) =>
            at({
              beat: 'line',
              melody: {
                says: lineSays({ ...LINE_START, tune, phase, heard, first }),
                ready: phase === 'ready',
                tune,
                facts,
              },
            }),
          ),
        ),
      ),
    ),
  )

/** Every place the run can stand with nothing over it. */
const everywhere = (): AloudOn[] => [
  ...notes(),
  ...ranges(),
  at({ beat: 'reveal' }),
  at({ beat: 'keep' }),
  ...melodies(),
  at({ beat: 'offer' }),
  at({ beat: 'next' }),
]

/** The line his bubble shows there, by the words it is made of. */
function shown(on: AloudOn): string | null {
  switch (on.beat) {
    case 'range':
      return on.rangeLine === 'unheard'
        ? ONBOARDING_COPY.unheard
        : on.rangeLine === 'narrow'
          ? ONBOARDING_COPY.narrow
          : null
    case 'reveal':
      return ONBOARDING_COPY.voiceprint
    case 'line':
      switch (on.melody.says) {
        case 'go':
          return on.melody.tune === 'three'
            ? ONBOARDING_COPY.threeGo
            : ONBOARDING_COPY.lineGo
        case 'unheard':
          return ONBOARDING_COPY.lineUnheard
        case 'verdict':
          return on.melody.facts === null
            ? null
            : lineVerdict(on.melody.facts, on.melody.tune)
        default:
          return null
      }
    // The headline is his first sentence here, and the bubble the rest.
    case 'next':
      return `${ONBOARDING_COPY.nextTitle}. ${ONBOARDING_COPY.nextSays}`
    case 'keep':
    case 'offer':
      return null
    case 'first-note':
      switch (on.note.line) {
        case 'hello':
          return ONBOARDING_COPY.hello
        case 'ask':
          return ONBOARDING_COPY.ask
        case 'missed':
          return ONBOARDING_COPY.missed
        default:
          return null
      }
  }
}

describe('what he says aloud', () => {
  it('is what his bubble reads, word for word, wherever he says it', () => {
    let said = 0
    for (const on of everywhere()) {
      const line = aloud(on)
      if (line === null) continue
      said += 1
      expect(RECORDED[line], `${line} on ${on.beat}`).toBe(shown(on))
    }
    expect(said).toBeGreaterThan(30)
  })

  it('is what the bubble reads as he shows how it goes, too', () => {
    for (const [line, words] of Object.entries(BEFORE)) {
      expect(RECORDED[line as SpokenId], line).toBe(words)
    }
  })

  it('leaves no recording that is never said', () => {
    const said = new Set<string>(Object.keys(BEFORE))
    for (const on of everywhere()) {
      const line = aloud(on)
      if (line !== null) said.add(line)
    }
    expect([...said].sort()).toEqual(Object.keys(RECORDED).sort())
    expect(Object.keys(ONBOARDING_SPOKEN).sort()).toEqual([...said].sort())
  })
})

describe('when he keeps quiet', () => {
  it('says nothing under a question, the way out, or a layer going', () => {
    for (const on of everywhere()) {
      expect(aloud({ ...on, covered: true }), on.beat).toBeNull()
    }
  })

  it('leaves the sheets to say what is theirs', () => {
    for (const beat of ['keep', 'offer'] as const) {
      expect(aloud(at({ beat })), beat).toBeNull()
    }
  })

  it('never speaks while the mic opens or listens, nor while he sings', () => {
    const quiet: readonly NotePhase[] = ['starting', 'listen', 'heard']
    for (const on of notes()) {
      if (quiet.includes(on.note.phase)) expect(aloud(on)).toBeNull()
    }
    for (const phase of LINE_PHASES) {
      if (phase === 'ready' || phase === 'done' || phase === 'missed') continue
      for (const heard of YES_NO) {
        for (const first of YES_NO) {
          const says = lineSays({ ...LINE_START, phase, heard, first })
          const melody = { ...REST.melody, says }
          expect(aloud(at({ beat: 'line', melody })), phase).toBeNull()
        }
      }
    }
    for (const phase of RANGE_PHASES) {
      if (phase === 'missed') continue
      const line = rangeLine({ ...RANGE_START, phase }, null)
      expect(aloud(at({ beat: 'range', rangeLine: line })), phase).toBeNull()
    }
  })

  it('leaves a microphone that will not open to be read', () => {
    for (const blocks of [1, 2]) {
      const note = { ...FIRST_NOTE_START, phase: 'blocked' as const, blocks }
      const line = firstNoteLine(note, null, true)
      expect(aloud(at({ note: { phase: 'blocked', line } }))).toBeNull()
      const range = { ...RANGE_START, phase: 'blocked' as const, blocks }
      const rangeSays = rangeLine(range, null)
      expect(aloud(at({ beat: 'range', rangeLine: rangeSays }))).toBeNull()
      const says = lineSays({ ...LINE_START, phase: 'blocked', blocks })
      const melody = { ...REST.melody, says }
      expect(aloud(at({ beat: 'line', melody }))).toBeNull()
    }
  })

  it('says nothing of the range once it was skipped, and all of the melody', () => {
    const skipped = true
    const early: readonly OnboardingBeat[] = ['first-note', 'range', 'reveal']
    for (const on of everywhere()) {
      const line = aloud({ ...on, skipped })
      if (early.includes(on.beat)) expect(line, on.beat).toBeNull()
      else expect(line, on.beat).toBe(aloud(on))
    }
  })
})

describe('what he says of the singing', () => {
  it('has a take for every way it can go, on both tunes', () => {
    for (const tune of ['line', 'three'] as const) {
      for (const facts of everyFacts(tune)) {
        const take = spokenVerdict(verdictOf(facts, tune))
        expect(take, JSON.stringify({ tune, ...facts })).not.toBeNull()
      }
    }
  })

  it('has none for a tune of another length, and stays quiet', () => {
    const facts = { trend: null, slight: false, highFlat: false }
    expect(
      spokenVerdict(verdictOf({ ...facts, hit: 7, total: 7 }, 'line')),
    ).toBeNull()
  })
})
