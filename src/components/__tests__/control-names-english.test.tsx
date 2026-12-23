// ============================================================
// Three small controls in English, word for word
// ============================================================
//
// What a screen reader says of them, and their tips, for most of them are a
// symbol alone: the dots that count down a rest in the lyrics, each a place
// to seek to; the count-in's switch, with its tooltip; and the microphone's.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({
    audioEngine: { getTimeData: () => new Float32Array(0) },
  }),
}))

import { setCountIn } from '@/stores'
import { saidIn } from '@/tests/helpers/said-in'
import { MicButton } from '../MicButton'
import { PrecCountButton } from '../PrecCountButton'
import { RestCountdownDots } from '../RestCountdownDots'

afterEach(() => {
  cleanup()
  setCountIn(0)
})

describe('the dots of a rest', () => {
  const dots = (gapStart: number, onSeek?: () => void): string[] =>
    saidIn(
      render(() => (
        <RestCountdownDots
          dotCount={3}
          elapsed={() => gapStart}
          gapEnd={gapStart + 12}
          gapStart={gapStart}
          onSeek={onSeek}
        />
      )).container,
    )

  it('name the rest and the second each one seeks to', () => {
    expect(dots(10, () => undefined)).toEqual([
      'name: Rest countdown',
      'name: Seek to 10 seconds',
      'name: Seek to 15 seconds',
      'name: Seek to 20 seconds',
    ])
  })

  it('say "seconds" of one, and a part of a second as it is', () => {
    expect(dots(1, () => undefined)).toContain('name: Seek to 1 seconds')
    expect(dots(12.34, () => undefined)).toContain(
      'name: Seek to 12.34 seconds',
    )
  })

  it('say nothing where they cannot be pressed', () => {
    expect(dots(10)).toEqual([])
  })
})

describe('the count-in switch', () => {
  it('says whether the count-in is on, under one tooltip', async () => {
    const { container } = render(() => <PrecCountButton />)
    expect(saidIn(container)).toEqual(['name: Precount: Off'])

    fireEvent.click(screen.getByRole('button'))
    expect(saidIn(container)).toContain('name: Precount: On')

    fireEvent.mouseEnter(screen.getByRole('button').parentElement!)
    expect((await screen.findByText('Precount')).textContent).toBe('Precount')
  })
})

describe('the microphone switch', () => {
  it.each([
    [false, 'Enable microphone'],
    [true, 'Disable microphone'],
  ])('says what a press does, on: %s', (active, words) => {
    const { container } = render(() => (
      <MicButton active={active} onClick={() => undefined} />
    ))
    expect(saidIn(container)).toEqual([`name: ${words}`, `tip: ${words}`])
  })
})
