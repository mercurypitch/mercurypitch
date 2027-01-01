// ============================================================
// When Merc says a line aloud: at rest, before he shows something, and once
// ============================================================

import { afterEach, describe, expect, it } from 'vitest'
import { announceAppLeave } from '@/components/room-kit/app-leave'
import type { HeardSpeech } from './merc-spoken.test-fixtures'
import { heardSpeech } from './merc-spoken.test-fixtures'
import type { MercWords } from './merc-words'
import { BREATH_SEC, createMercWords } from './merc-words'
import { stillClock } from './onboarding-capture.test-fixtures'

let made: MercWords | null = null

function words(): { merc: MercWords; heard: HeardSpeech } {
  const heard = heardSpeech()
  heard.takes = 2
  const merc = createMercWords({ clock: () => null, speech: heard.speech })
  made = merc
  return { merc, heard }
}

afterEach(() => {
  made?.dispose()
  made = null
})

describe('his words at rest', () => {
  it('are the line on screen, and stop as it goes', () => {
    const { merc, heard } = words()

    merc.rest('hello')
    expect(heard.now).toBe('hello')
    merc.rest('ask')
    expect(heard.now).toBe('ask')
    merc.rest(null)

    expect(heard.said).toEqual(['hello', 'ask'])
    expect(heard.now).toBeNull()
  })

  it('ask and explain once: again after every stop is nagging', () => {
    const { merc, heard } = words()
    for (const line of ['ask', 'voiceprint', 'line-go', 'next'] as const) {
      merc.rest(line)
      merc.rest(null)
      merc.rest(line)
      expect(heard.now, line).toBeNull()
    }

    expect(heard.said).toEqual(['ask', 'voiceprint', 'line-go', 'next'])
  })

  it('answer every time', () => {
    const { merc, heard } = words()
    for (const line of [
      'missed',
      'unheard',
      'start-flat',
      'all-ten',
    ] as const) {
      merc.rest(line)
      merc.rest(null)
      merc.rest(line)
      expect(heard.now, line).toBe(line)
    }

    expect(heard.said).toHaveLength(8)
  })

  it('give way to a line he has said already: the bubble has it alone', () => {
    const { merc, heard } = words()
    merc.rest('ask')
    merc.rest('missed')
    expect(heard.now).toBe('missed')

    merc.rest('ask')

    expect(heard.now).toBeNull()
  })

  it('leave what he says before a slide to run: the screen has nothing of his then', () => {
    const { merc, heard } = words()
    merc.before('slide-down', stillClock())

    merc.rest(null)

    expect(heard.now).toBe('slide-down')
  })
})

describe('his words before he shows something', () => {
  it('put his singing a breath after them', () => {
    const { merc, heard } = words()
    heard.takes = 4

    expect(merc.before('slide-down', stillClock())).toBeCloseTo(4 + BREATH_SEC)
    expect(heard.now).toBe('slide-down')
  })

  it('are said once: he shows it again at once', () => {
    const { merc, heard } = words()
    merc.before('line-ask', stillClock())

    expect(merc.before('line-ask', stillClock())).toBe(0)

    expect(heard.said).toEqual(['line-ask'])
    expect(heard.now).toBeNull()
  })

  it('hold nothing up when the recording is not in, and are his to say next time', () => {
    const { merc, heard } = words()
    heard.takes = 0
    expect(merc.before('slide-up', stillClock())).toBe(0)

    heard.takes = 2

    expect(merc.before('slide-up', stillClock())).toBeCloseTo(2 + BREATH_SEC)
    expect(heard.said).toEqual(['slide-up'])
  })

  it('take the place of what he was saying', () => {
    const { merc, heard } = words()
    merc.rest('unheard')

    merc.before('slide-down', stillClock())

    expect(heard.now).toBe('slide-down')
    expect(heard.said).toEqual(['unheard', 'slide-down'])
  })

  it('are read ahead: a late one would not be said', () => {
    const { merc, heard } = words()

    merc.load()

    expect(heard.prepared).toEqual([
      'ask',
      'slide-down',
      'slide-up',
      'slide-up-deep',
      'line-ask',
    ])
  })
})

describe('what stops him', () => {
  it('is a hush, and the mic waits for the last of him', () => {
    const { merc, heard } = words()
    merc.rest('hello')
    expect(merc.clearIn(0.25)).toBeCloseTo(2.25)

    merc.hush()

    expect(heard.now).toBeNull()
    expect(merc.clearIn(0.25)).toBe(0)
  })

  it('is the app going: a parked clock would say the rest on the way back', () => {
    const { merc, heard } = words()
    merc.rest('hello')

    announceAppLeave()

    expect(heard.now).toBeNull()
  })

  it('is the layer going, for good', () => {
    const { merc, heard } = words()
    merc.rest('hello')

    merc.dispose()

    expect(heard.gone).toBe(true)
    heard.now = 'hello'
    announceAppLeave()
    expect(heard.now).toBe('hello')
  })
})
