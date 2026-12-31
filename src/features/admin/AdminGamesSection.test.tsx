import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminGamesSection } from './AdminGamesSection'
import { someUsage } from './games-usage/games-usage.fixture'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('AdminGamesSection', () => {
  it('opens on the packs, and reads the usage only when asked', async () => {
    const paths: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string) => {
        const { pathname } = new URL(input, 'http://localhost')
        paths.push(pathname)
        return pathname === '/api/admin/game-analytics'
          ? Response.json(someUsage('7d'))
          : Response.json({ packs: [] })
      }),
    )
    const onDirtyChange = vi.fn()
    render(() => (
      <AdminGamesSection
        adminKey="placeholder-key"
        onDirtyChange={onDirtyChange}
      />
    ))
    const packs = screen.getByRole('button', { name: 'Packs' })
    const usage = screen.getByRole('button', { name: 'Usage' })
    expect(packs).toHaveAttribute('aria-pressed', 'true')
    await screen.findByText(/^No packs yet/)
    expect(paths).toEqual(['/api/admin/game-packs'])

    // A pack in the making.
    fireEvent.click(screen.getByRole('button', { name: '+ Quiz' }))
    const title = await screen.findByLabelText(/title/i)
    fireEvent.input(title, { target: { value: 'A made-up quiz' } })
    await waitFor(() => expect(onDirtyChange).toHaveBeenLastCalledWith(true))

    fireEvent.click(usage)
    await screen.findByRole('table', { name: 'By game' })
    expect(usage).toHaveAttribute('aria-pressed', 'true')
    expect(title).not.toBeVisible()
    expect(paths).toEqual([
      '/api/admin/game-packs',
      '/api/admin/game-analytics',
    ])

    fireEvent.click(packs)
    expect(screen.queryByTestId('admin-games-usage')).toBeNull()
    expect(title).toBeVisible()
    expect(title).toHaveValue('A made-up quiz')
    expect(onDirtyChange).toHaveBeenLastCalledWith(true)
  })
})
