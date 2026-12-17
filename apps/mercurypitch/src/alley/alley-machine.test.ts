import { describe, expect, it } from 'vitest'
import type { AlleyEvent, AlleyState } from './alley-machine'
import { ALLEY_REST, alleyReducer, isLifted } from './alley-machine'
import type { DoorKey } from './alley-plate'

const run = (
  events: AlleyEvent[],
  from: AlleyState = ALLEY_REST,
): AlleyState[] => {
  const seen: AlleyState[] = []
  let state = from
  for (const event of events) {
    state = alleyReducer(state, event)
    seen.push(state)
  }
  return seen
}
const tap = (key: DoorKey): AlleyEvent => ({ type: 'tap-door', key })

describe('the alley reducer', () => {
  it('cancels an open that has not covered, and nothing else', () => {
    const opening = run([tap('sing'), { type: 'wake' }, { type: 'enter' }])[2]
    expect(opening.phase).toBe('opening')
    expect(alleyReducer(opening, { type: 'cancel' })).toBe(ALLEY_REST)
    const open = alleyReducer(opening, { type: 'covered' })
    expect(alleyReducer(open, { type: 'cancel' })).toBe(open)
    const alive = run([tap('sing'), { type: 'wake' }])[1]
    expect(alleyReducer(alive, { type: 'cancel' })).toBe(alive)
  })

  it('puts an open door back in the plate when it was left before the room showed', () => {
    const open: AlleyState = { phase: 'open', door: 'sing' }
    expect(alleyReducer(open, { type: 'left' })).toBe(ALLEY_REST)
    // Anything else was not an open waiting on its room.
    for (const state of [
      { phase: 'opening', door: 'sing' },
      { phase: 'settling', door: 'sing' },
      { phase: 'alive', door: 'sing' },
      ALLEY_REST,
    ] as AlleyState[]) {
      expect(alleyReducer(state, { type: 'left' })).toBe(state)
    }
  })

  it('walks rest, selected, alive, opening, open, back, settled', () => {
    const phases = run([
      tap('sing'),
      { type: 'wake' },
      { type: 'enter' },
      { type: 'covered' },
      { type: 'returned' },
      { type: 'settled' },
    ]).map((s) => `${s.phase}:${s.door ?? '-'}`)
    expect(phases).toEqual([
      'selected:sing',
      'alive:sing',
      'opening:sing',
      'open:sing',
      'settling:sing',
      'rest:-',
    ])
  })

  it('opens on a second tap of the selected door, the same as Enter', () => {
    const [, , third] = run([tap('ear'), { type: 'wake' }, tap('ear')])
    expect(third).toEqual({ phase: 'opening', door: 'ear' })
  })

  it.each(['piano', 'guitar'] as const)(
    'wakes the %s door and opens it, as it opens any door',
    (key) => {
      const states = run([tap(key), { type: 'wake' }, { type: 'enter' }])
      expect(states.map((s) => `${s.phase}:${s.door ?? '-'}`)).toEqual([
        `selected:${key}`,
        `alive:${key}`,
        `opening:${key}`,
      ])
      expect(isLifted(states[1], key)).toBe(true)
      // And a second tap is Enter for it too.
      expect(run([tap(key), { type: 'wake' }, tap(key)])[2]).toEqual({
        phase: 'opening',
        door: key,
      })
    },
  )

  it('opens the Karaoke door as it opens any door', () => {
    const states = run([tap('karaoke'), { type: 'wake' }, { type: 'enter' }])
    expect(states.map((s) => `${s.phase}:${s.door ?? '-'}`)).toEqual([
      'selected:karaoke',
      'alive:karaoke',
      'opening:karaoke',
    ])
  })

  it('moves the selection to another door', () => {
    const states = run([
      tap('sing'),
      { type: 'wake' },
      tap('piano'),
      tap('ear'),
    ])
    expect(states.map((s) => s.door)).toEqual(['sing', 'sing', 'piano', 'ear'])
    expect(states[2].phase).toBe('selected')
  })

  it('clears on a tap on the plate', () => {
    const states = run([tap('sing'), { type: 'wake' }, { type: 'tap-plate' }])
    expect(states[2]).toEqual(ALLEY_REST)
    expect(run([{ type: 'tap-plate' }])[0]).toEqual(ALLEY_REST)
  })

  it('takes nothing while the door is opening or open', () => {
    const opening: AlleyState = { phase: 'opening', door: 'sing' }
    for (const event of [
      tap('ear'),
      { type: 'tap-plate' },
      { type: 'leave' },
    ] as AlleyEvent[]) {
      expect(alleyReducer(opening, event)).toBe(opening)
    }
    const open: AlleyState = { phase: 'open', door: 'sing' }
    expect(alleyReducer(open, tap('ear'))).toBe(open)
  })

  it('settles an open that never finished when the alley comes back', () => {
    expect(
      alleyReducer({ phase: 'opening', door: 'ear' }, { type: 'returned' }),
    ).toEqual({ phase: 'settling', door: 'ear' })
    expect(alleyReducer(ALLEY_REST, { type: 'returned' })).toBe(ALLEY_REST)
  })

  it('drops a selection when the alley is left', () => {
    expect(run([tap('sing'), { type: 'wake' }, { type: 'leave' }])[2]).toEqual(
      ALLEY_REST,
    )
  })

  it('lets a settling door be tapped straight away', () => {
    expect(
      alleyReducer({ phase: 'settling', door: 'sing' }, tap('ear')),
    ).toEqual({ phase: 'selected', door: 'ear' })
  })
})
