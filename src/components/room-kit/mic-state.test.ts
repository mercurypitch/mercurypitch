// ============================================================
// The mic's states: the name each one has
// ============================================================

import { describe, expect, it } from 'vitest'
import type { MicState } from './mic-state'
import { micLabel } from './mic-state'

describe('the mic names its state', () => {
  it('gives each state its own name, and ready the room start line', () => {
    const states: MicState[] = ['ready', 'wait', 'sing', 'done']

    const names = states.map((state) => micLabel(state, 'Start: hold A3'))

    expect(names[0]).toBe('Start: hold A3')
    expect(new Set(names).size).toBe(4)
  })

  it('tells a screen reader the turn is not the singer yet while it waits', () => {
    expect(micLabel('wait', 'Start')).toMatch(/^Wait for your turn/u)
    expect(micLabel('sing', 'Start')).toMatch(/^Listening/u)
  })
})
