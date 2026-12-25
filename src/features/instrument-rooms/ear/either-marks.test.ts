// A piano is played two ways at once: on the glass and in the room.
import { beforeEach, describe, expect, it } from 'vitest'
import type { ScoreNote } from '../run/room-score'
import type { RunLedger } from '../run/run-ledger'
import { createRunLedger } from '../run/run-ledger'
import type { RunMarker } from '../run/run-marker'
import type { MarkInto } from './either-marks'
import { createEitherMarks } from './either-marks'

const NOTE = { id: 'a', startBeat: 0 } as ScoreNote
const still: RunMarker = {
  begin: () => undefined,
  frame: () => undefined,
  rest: () => undefined,
  finish: () => undefined,
}
let listening: boolean
let ledger: RunLedger
let keys: MarkInto
let mic: MarkInto

beforeEach(() => {
  listening = true
  ledger = createRunLedger()
  createEitherMarks({
    ledger,
    listening: () => listening,
    keys: (into) => {
      keys = into
      return still
    },
    mic: (into) => {
      mic = into
      return still
    },
  }).begin({} as never, 0)
})

describe('a note asked of the keys and the microphone', () => {
  it.each([
    ['the keys', () => [keys, mic] as const],
    ['the microphone', () => [mic, keys] as const],
  ])('lands when %s say so, whatever the other says', (_, both) => {
    const [one, other] = both()
    other.mark(NOTE, 'missed')
    one.mark(NOTE, 'landed')
    expect(ledger.markOf('a')).toBe('landed')
    other.mark(NOTE, 'missed')
    expect(ledger.markOf('a')).toBe('landed')
  })

  it('is missed when both missed it', () => {
    keys.mark(NOTE, 'missed')
    expect(ledger.markOf('a')).toBeUndefined()
    mic.mark(NOTE, 'missed')
    expect(ledger.markOf('a')).toBe('missed')
  })

  it('is left out where the microphone cannot answer for it', () => {
    keys.mark(NOTE, 'missed')
    expect(ledger.notes()).toEqual([])
  })

  it('is the keys’ alone while nothing listens', () => {
    listening = false
    keys.mark(NOTE, 'missed')
    expect(ledger.markOf('a')).toBe('missed')
  })
})
