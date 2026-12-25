// The Developer screen's Time the 3D highway row: a press opens the
// frame-rate screen over the shell, and its Close brings Developer back.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { HighwayCheckRow } from './HighwayCheckRow'

// The row loads its screen when it is pressed. Read here first, so a busy
// machine's slow read is not taken for a screen that does not open.
beforeAll(async () => {
  await import('@/features/guitar-tab-3d/highway-check/HighwayCheck')
}, 60_000)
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
