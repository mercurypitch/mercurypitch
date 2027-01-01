// A page from before a release asks for a dialog that the site no longer has.
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { expect, it, vi } from 'vitest'
import { PAGE_OUTDATED_MESSAGE } from '@/lib/page-age'
import { NightMusicImport, NightMusicImportButton, } from './DeferredNightMusicImport'
import { useNightMusicImport } from './useNightMusicImport'

vi.mock('./NightMusicImport', () => {
  throw new TypeError('Importing a module script failed.')
})
vi.mock('@/lib/page-age', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  missingPartMessage: async () => Promise.resolve(PAGE_OUTDATED_MESSAGE),
}))

it('says so at every press, and reloads only when asked to', async () => {
  render(() => {
    const controller = useNightMusicImport({
      room: 'karaoke',
      sourceKey: () => 'none',
      currentTitle: () => null,
    })
    return (
      <>
        <NightMusicImportButton class="button" onClick={controller.open} />
        <NightMusicImport controller={controller} />
      </>
    )
  })
  for (const _press of [1, 2]) {
    fireEvent.click(screen.getByTestId('night-add-music'))
    expect(await screen.findByText(PAGE_OUTDATED_MESSAGE)).toBeVisible()
    expect(screen.getByRole('button', { name: /Reload/ })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByText(PAGE_OUTDATED_MESSAGE)).toBeNull()
  }
})
