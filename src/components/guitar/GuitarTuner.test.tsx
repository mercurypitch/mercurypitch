// ── The tuner: the string it means, and readings that no longer count ─

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GuitarTuner } from './GuitarTuner'

const env = vi.hoisted(() => ({ frequency: 0 }))

vi.mock('@/lib/pitch-detector', () => ({
  PitchDetector: class {
    detect = () => ({
      frequency: env.frequency,
      clarity: env.frequency === 0 ? 0 : 0.9,
    })
  },
}))

let next: (() => void) | null = null

beforeEach(() => {
  env.frequency = 0
  vi.stubGlobal('requestAnimationFrame', (draw: () => void) => {
    next = draw
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  render(() => (
    <GuitarTuner
      isActive={() => true}
      getTimeData={() => new Float32Array(8)}
      sampleRate={() => 48000}
    />
  ))
})

afterEach(() => {
  cleanup()
  next = null
  vi.unstubAllGlobals()
})

/** The tuner hears a string at `hz` for a frame; at 0, nothing. */
function hear(hz: number): void {
  env.frequency = hz
  next?.()
}

const string = (name: string) =>
  screen.getByRole('button', { name: `Play and tune ${name}` })

/** The strings marked as the one it means. */
const meant = () =>
  screen
    .getAllByRole('button', { pressed: true })
    .map((button) => button.getAttribute('aria-label')?.split(' ').at(-1))

const tuneTo = (tuning: string) => {
  fireEvent.change(screen.getByRole('combobox', { name: 'Tuning preset' }), {
    target: { value: tuning },
  })
}

describe('the string the tuner means', () => {
  it('is marked as it is heard, one after the other', () => {
    hear(110)
    const first = meant()
    hear(146.83)

    expect([first, meant()]).toEqual([['A2'], ['D3']])
  })

  it('is the one that is pressed, until it is pressed again', () => {
    fireEvent.click(string('G3'))
    hear(110)
    const pressed = meant()
    fireEvent.click(string('G3'))
    hear(110)

    expect([pressed, meant()]).toEqual([['G3'], ['A2']])
  })

  it('stays as the tuning changes where the new one has it, and goes where not', () => {
    fireEvent.click(string('E2'))
    tuneTo('Drop D')
    hear(110)
    const gone = meant()
    fireEvent.click(string('D3'))
    tuneTo('Open G')
    hear(110)

    expect([gone, meant()]).toEqual([['A2'], ['D3']])
  })
})

describe('a reading', () => {
  it('goes with the tuning it was made in', () => {
    hear(82.41)
    const read = screen.queryByText('Play a string...')
    tuneTo('Drop D')

    expect([read, screen.getByText('Play a string...').tagName]).toEqual([
      null,
      'SPAN',
    ])
  })

  it('goes as another string is pressed, and stays with its own', () => {
    hear(110)
    fireEvent.click(string('A2'))
    const own = screen.queryByText('Play a string...')
    fireEvent.click(string('D3'))

    expect([own, screen.getByText('Play a string...').tagName]).toEqual([
      null,
      'SPAN',
    ])
  })
})
