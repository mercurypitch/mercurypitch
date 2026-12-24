// ============================================================
// The voice-rest timer in English, word for word
// ============================================================
//
// The pill while the voice works and while it rests, with the names and the
// tips of its one button, and the two notices as a phase ends: at the
// lengths the timer starts with, and at a break of one minute, which the
// notice counts as one.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { noticed, pass, pill, timer, timerOff } from './voice-rest.fixture'

afterEach(() => {
  cleanup()
  timerOff()
})

describe('the pill', () => {
  it('counts down to the break while the voice works', () => {
    timer(20, 5)
    pass(65, 'singing')
    expect(pill().said()).toEqual([
      'tip: Singing, 18:55 until a break is due',
      '18:55',
      'name: Rest: start the 5-minute break now. Singing, 18:55 until a break is due.',
      'tip: Start the 5-minute break now',
      'Rest',
    ])
  })

  it('counts the break down while it rests', () => {
    timer(5, 1)
    pass(5 * 60, 'singing')
    pass(20, 'resting')
    expect(pill().said()).toEqual([
      'tip: Resting your voice, 0:40 left',
      '0:40',
      'name: Resume: end the break and go back to singing. Resting your voice, 0:40 left.',
      'tip: End the break and go back to singing',
      'Resume',
    ])
  })
})

describe('the notices', () => {
  it('say when a break is due, and when it is over', () => {
    timer(20, 5)
    pass(20 * 60, 'singing')
    expect(noticed()).toEqual([
      'warning: 20 minutes of singing. Rest your voice for 5. The timer resumes when you stop.',
    ])
    pass(5 * 60, 'resting')
    expect(noticed()).toEqual([
      'success: Break over: your voice has had 5 minutes off. Ready when you are.',
    ])
  })

  it('say so of a break of one minute', () => {
    timer(5, 1)
    pass(5 * 60, 'singing')
    expect(noticed()).toEqual([
      'warning: 5 minutes of singing. Rest your voice for 1. The timer resumes when you stop.',
    ])
    pass(60, 'resting')
    expect(noticed()).toEqual([
      'success: Break over: your voice has had 1 minute off. Ready when you are.',
    ])
  })
})
