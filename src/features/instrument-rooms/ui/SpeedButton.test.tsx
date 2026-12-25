// One button, three speeds, and it says which one is on.
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { expect, it } from 'vitest'
import type { InstrumentRoom } from '../instrument-room'
import { SpeedButton } from './SpeedButton'

it('steps down through the speeds and back to the written one', () => {
  const [speed, setSpeed] = createSignal(1)
  const room = { run: { speed, setSpeed } } as unknown as InstrumentRoom
  render(() => <SpeedButton room={room} />)
  const button = screen.getByRole('button')
  const said: string[] = []
  for (let tap = 0; tap < 4; tap += 1) {
    said.push(`${button.textContent} ${button.getAttribute('aria-label')}`)
    fireEvent.click(button)
  }
  expect(said).toEqual([
    '1 Speed, as written',
    '\u00be Speed, three quarters',
    '\u00bd Speed, half',
    '1 Speed, as written',
  ])
})
