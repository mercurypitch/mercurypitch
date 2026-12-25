import { fireEvent, render, screen } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { PlayerLrcButton } from './PlayerLrcButton'

describe('PlayerLrcButton', () => {
  it('saves the file, and the heading it sits in does not take the click', () => {
    const save = vi.fn()
    const heading = vi.fn()
    render(() => (
      <div onClick={heading}>
        <PlayerLrcButton onSave={save} />
      </div>
    ))

    fireEvent.click(
      screen.getByRole('button', { name: 'Download LRC for music players' }),
    )

    expect(save).toHaveBeenCalledOnce()
    expect(heading).not.toHaveBeenCalled()
  })
})
