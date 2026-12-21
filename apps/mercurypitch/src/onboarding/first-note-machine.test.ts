// ============================================================
// The first note's machine: starts, answers, takes and lines
// ============================================================

import { describe, expect, it } from 'vitest'
import type { SettledNote } from '@/features/onboarding/settled-note'
import type { TakeHint, TakeReading } from './first-note'
import type { NoteEvent, NoteState } from './first-note-machine'
import { FIRST_NOTE_START, firstNoteLine, firstNoteReducer, } from './first-note-machine'

const A3: SettledNote = { midi: 57, note: 'A3', hz: 220, voicedSeconds: 2.6 }

function run(...events: NoteEvent[]): NoteState {
  return events.reduce(firstNoteReducer, FIRST_NOTE_START)
}

describe('firstNoteReducer', () => {
  it('opens one numbered start from a tap, and listens once the mic is open', () => {
    const starting = run({ type: 'start' })
    expect(starting).toMatchObject({ phase: 'starting', run: 1 })
    expect(firstNoteReducer(starting, { type: 'start' })).toBe(starting)
    expect(run({ type: 'start' }, { type: 'mic-ready', run: 1 }).phase).toBe(
      'listen',
    )
  })

  it('drops an answer to a start that no longer stands', () => {
    const again = run(
      { type: 'start' },
      { type: 'stop' },
      { type: 'start' },
      { type: 'mic-ready', run: 1 },
    )
    expect(again).toMatchObject({ phase: 'starting', run: 2 })
    expect(
      run(
        { type: 'start' },
        { type: 'stop' },
        { type: 'mic-failed', run: 1, block: 'denied' },
      ).phase,
    ).toBe('hello')
  })

  it('names the note it heard', () => {
    expect(
      run(
        { type: 'start' },
        { type: 'mic-ready', run: 1 },
        { type: 'heard', note: A3 },
      ),
    ).toMatchObject({ phase: 'heard', note: A3 })
  })

  it('gives the mic back after a long quiet, and a tap tries again', () => {
    const open: NoteEvent[] = [{ type: 'start' }, { type: 'mic-ready', run: 1 }]
    const out = run(...open, { type: 'missed' })

    expect(out.phase).toBe('missed')
    expect(firstNoteReducer(out, { type: 'start' })).toMatchObject({
      phase: 'starting',
      run: 2,
    })
    // Only from a take: nothing else has a voice to miss.
    expect(run({ type: 'missed' }).phase).toBe('hello')
  })

  it('says why the mic did not open, and a tap tries again', () => {
    const blocked = run(
      { type: 'start' },
      { type: 'mic-failed', run: 1, block: 'denied' },
    )
    expect(blocked).toMatchObject({ phase: 'blocked', block: 'denied' })
    expect(firstNoteReducer(blocked, { type: 'start' })).toMatchObject({
      phase: 'starting',
      block: null,
    })
  })

  it('goes back to hello on a stop, from an opening or a take', () => {
    expect(run({ type: 'start' }, { type: 'stop' }).phase).toBe('hello')
    expect(
      run({ type: 'start' }, { type: 'mic-ready', run: 1 }, { type: 'stop' })
        .phase,
    ).toBe('hello')
    // Nothing to stop once the note is named.
    const heard = run(
      { type: 'start' },
      { type: 'mic-ready', run: 1 },
      { type: 'heard', note: A3 },
    )
    expect(firstNoteReducer(heard, { type: 'stop' })).toBe(heard)
  })
})

describe('firstNoteLine', () => {
  const listening = run({ type: 'start' }, { type: 'mic-ready', run: 1 })

  it('says hello, then asks', () => {
    expect(firstNoteLine(FIRST_NOTE_START, null, false)).toBe('hello')
    expect(firstNoteLine(FIRST_NOTE_START, null, true)).toBe('ask')
  })

  it('follows the take: the ask, the hold, and what would help', () => {
    const waiting = (hint: TakeHint | null): TakeReading => ({
      kind: 'waiting',
      hint,
    })

    expect(firstNoteLine(listening, null, true)).toBe('ask')
    expect(firstNoteLine(listening, waiting(null), true)).toBe('ask')
    expect(
      firstNoteLine(listening, { kind: 'taking', progress: 0.4 }, true),
    ).toBe('hold')
    expect(firstNoteLine(listening, waiting('longer'), true)).toBe('longer')
    expect(firstNoteLine(listening, waiting('closer'), true)).toBe('closer')
    expect(firstNoteLine(listening, waiting('easier'), true)).toBe('easier')
  })

  it('names the note, says a miss, and says why the mic did not open', () => {
    expect(
      firstNoteLine(
        firstNoteReducer(listening, { type: 'heard', note: A3 }),
        null,
        true,
      ),
    ).toBe('heard')
    expect(
      firstNoteLine(
        run(
          { type: 'start' },
          { type: 'mic-ready', run: 1 },
          { type: 'missed' },
        ),
        null,
        true,
      ),
    ).toBe('missed')
    // A refusal is Merc's to explain; one that a retry left as it was,
    // still his, and he says it is still off.
    const refused = run(
      { type: 'start' },
      { type: 'mic-failed', run: 1, block: 'denied' },
    )
    expect(firstNoteLine(refused, null, true)).toBe('blocked')
    const again = firstNoteReducer(
      firstNoteReducer(refused, { type: 'start' }),
      { type: 'mic-failed', run: 2, block: 'denied' },
    )
    expect(again.blocks).toBe(2)
    expect(firstNoteLine(again, null, true)).toBe('still-blocked')
    // The mic opening at last: the count starts over.
    const opened = firstNoteReducer(
      firstNoteReducer(again, { type: 'start' }),
      { type: 'mic-ready', run: 3 },
    )
    expect(opened.blocks).toBe(0)
  })
})
