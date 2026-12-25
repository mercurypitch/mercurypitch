// The Developer screen's Time the 3D highway row: a press opens the
// frame-rate screen over the shell, and its Close brings Developer back.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { HighwayCheckRow } from './HighwayCheckRow'

afterEach(cleanup)

describe('the Time the 3D highway row', () => {
  it('opens the frame-rate screen over the shell, and Close leaves it', async () => {
    const { container } = render(() => <HighwayCheckRow />)
    expect(screen.queryByTestId('highway-check')).toBeNull()

    fireEvent.click(screen.getByTestId('dev-highway-check'))
    const opened = await screen.findByTestId('highway-check')
    expect(container.contains(opened)).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByTestId('highway-check')).toBeNull()
  })
})
