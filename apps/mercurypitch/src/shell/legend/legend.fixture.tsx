// ============================================================
// The Legend room's door and its takes, for the room's own suites
// ============================================================
//
// One running Legend with its board and a past one, and the two views the
// room draws them in (LegendDoor.tsx, LegendTakeView.tsx) handed plain
// values, so a suite writes only what its moment changes. The scoring is the
// web's own (challenge-stage-model.ts): the notes a take shows lit and missed
// are the ones the voice below sings.

import type { ArchivedWeeklyChallenge, WeeklyBoard, WeeklyChallenge, } from '@/features/challenges/weekly-service'
import type { ResolvedZenTarget, ZenPitchPoint } from '@/features/zen/types'
import { midiToFrequency, midiToNoteName } from '@/lib/frequency-to-note'
import type { MelodyItem, NoteName } from '@/types'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { wordsIn } from '../words-for-test'
import type { LegendTake } from './legend-take'
import type { DoorProps } from './LegendDoor'
import { LegendDoor } from './LegendDoor'
import { LegendTakeView } from './LegendTakeView'

const NOTE_NAME = /^[A-G]#?\d$/u

/** The room's words in order, less the note names its drawings write. */
export function legendWords(root: Element): string[] {
  return wordsIn(root).filter((line) => !NOTE_NAME.test(line))
}

// ------------------------------------------------------------
// The door
// ------------------------------------------------------------

const NOW = Date.parse('2026-10-31T12:00:00Z')
const DAY = 86_400_000

function melodyNote(midi: number, startBeat: number): MelodyItem {
  return {
    id: startBeat + 1,
    note: {
      midi,
      name: midiToNoteName(midi).replace(/-?\d+$/u, '') as NoteName,
      octave: Math.floor(midi / 12) - 1,
      freq: midiToFrequency(midi),
    },
    duration: 1,
    startBeat,
  }
}

/** The Legend that is open, three days before its close. */
export const RUNNING = {
  id: 'legend-1',
  title: 'Vincero',
  description: 'The last line of the aria, held.',
  targetItems: [melodyNote(57, 0), melodyNote(59, 1), melodyNote(60, 2)],
  targetScore: 70,
  hearItUrl: 'https://example.test/vincero',
  endsAt: new Date(NOW + 3 * DAY).toISOString(),
  founderScore: 88,
} as unknown as WeeklyChallenge

/**
 * Its board: the Founder second, and the singer's own standing. Ana carries
 * an id, as the server sends one, so her row has its "...".
 */
export const BOARD: WeeklyBoard = {
  top: [
    {
      rank: 1,
      userId: 'u-ana',
      displayName: 'Ana',
      best: 95.4,
      isFounder: false,
    },
    { rank: 2, displayName: 'The Founder', best: 88, isFounder: true },
    { rank: 3, displayName: 'Luka', best: 80, isFounder: false },
  ],
  attemptedCount: 23,
  rankedCount: 18,
  completedCount: 8,
  targetScore: 70,
  founderScore: 88,
  frozen: false,
  you: {
    best: 82,
    rank: 3,
    percentile: 12,
    beatFounder: false,
    completed: true,
    ranked: true,
  },
}

/** A past Legend whose close will not read, so its line says no date. */
export const PAST = {
  ...RUNNING,
  id: 'legend-0',
  title: 'Nessun dorma',
  endsAt: '',
  results: {
    version: 2,
    top3: [
      { rank: 1, userId: 'u-iva', displayName: 'Iva', best: 91 },
      { rank: 2, displayName: null, best: 84, redacted: true },
    ],
    attemptedCount: 40,
    completedCount: 12,
    closedAt: 'no date',
  },
} as unknown as ArchivedWeeklyChallenge

/** The door, with nothing to show but what it is handed. */
export function renderDoor(
  props: Partial<DoorProps> = {},
  playing = false,
): RenderedShell {
  const take = {
    lineNote: () => null,
    linePlaying: () => playing,
    playLine: () => undefined,
    start: () => undefined,
  } as unknown as LegendTake
  return renderShell(() => (
    <LegendDoor
      take={take}
      now={() => NOW}
      running={() => null}
      reading={() => false}
      unreachable={() => false}
      onRetry={() => undefined}
      board={() => null}
      archive={() => []}
      onBlocked={() => undefined}
      {...props}
    />
  ))
}

// ------------------------------------------------------------
// A take, and its result
// ------------------------------------------------------------

/** The line: up from C4 to a held G4 and back to D4, a second a note. */
const MIDIS = [60, 64, 67, 62]

const TARGETS: ResolvedZenTarget[] = MIDIS.map((midi, i) => ({
  id: `t${i}`,
  startBeat: i + 2,
  durationBeats: 1,
  semitone: midi - 60,
  cue: '',
  startSec: i + 2,
  endSec: i + 3,
  startMidi: midi,
  endMidi: midi,
}))

/** A voice on every note, `off` semitones away on those named; null: silent. */
export function voice(off: Record<number, number | null> = {}) {
  const points: ZenPitchPoint[] = []
  MIDIS.forEach((midi, i) => {
    const away = off[i] === undefined ? 0 : off[i]
    if (away === null) return
    for (let step = 0; step < 50; step += 1) {
      points.push({ timeSec: i + 2 + step * 0.02, midi: midi + away })
    }
  })
  return points
}

/** One moment of a take: its phase, and what differs from a ranked one. */
export interface TakeMoment {
  phase: 'starting' | 'live' | 'blocked' | 'result'
  kind?: 'ranked' | 'practice'
  /** Seconds into the take: the first note is at 2. */
  clock?: number
  points?: ZenPitchPoint[]
  targets?: ResolvedZenTarget[]
  challenge?: WeeklyChallenge | null
  block?: 'denied' | 'unavailable'
  saveState?: 'saving' | 'posted' | 'failed'
  score?: number
  board?: WeeklyBoard
}

/** The take's view at one moment. */
export function renderTake(now: TakeMoment): RenderedShell {
  const points = now.points ?? voice()
  const take = {
    state: () => ({ phase: now.phase, run: 1 }),
    kind: () => now.kind ?? 'ranked',
    challenge: () => (now.challenge === undefined ? RUNNING : now.challenge),
    block: () => now.block ?? null,
    session: () => ({
      targets: () => now.targets ?? TARGETS,
      elapsedSec: () => now.clock ?? 0,
      loopDurationSec: () => 7,
      activePoints: () => points,
    }),
    outcome: () =>
      now.phase === 'result'
        ? { points, summary: { score: now.score ?? 82 } }
        : null,
    saveState: () => now.saveState ?? null,
    level: () => 0,
    stop: () => undefined,
  } as unknown as LegendTake
  return renderShell(() => (
    <LegendTakeView
      take={take}
      board={() => now.board ?? BOARD}
      onDone={() => undefined}
      onAgain={() => undefined}
    />
  ))
}
