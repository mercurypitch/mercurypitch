// ── UvrLibraryElsewhere in the native app ─────────────────────────────
// Songs separated on the singer's other devices. The web moves them with an
// export, an import or a jam room; the app has none of the three, so it says
// where they play instead.

import { cleanup, render, waitFor } from '@solidjs/testing-library'
import { afterEach, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))
vi.mock('@/db/services/song-manifest-service', () => ({
  manifestBytes: () => null,
  syncLibraryList: async () =>
    Promise.resolve([
      { id: 'm1', title: 'Harbour Lights', quality: 'lossless' },
    ]),
}))
vi.mock('@/stores/uvr-store', () => ({ getAllUvrSessions: () => [] }))

import { UvrLibraryElsewhere } from './UvrLibraryElsewhere'

afterEach(() => {
  cleanup()
  build.native = false
})

async function line(): Promise<string | null | undefined> {
  const { container } = render(() => <UvrLibraryElsewhere />)
  await waitFor(() => {
    expect(container.querySelector('.uvr-elsewhere-title')).not.toBeNull()
  })
  return container.querySelector('.uvr-elsewhere-sub')?.textContent
}

it('tells the app where such a song plays', async () => {
  build.native = true

  expect(await line()).toBe(
    'Their audio is not on this phone, so they play only where they were separated.',
  )
})

it('tells the web how to bring one here', async () => {
  expect(await line()).toBe(
    'Separated somewhere else and listed here, but the audio has not moved yet. Export and import them, or share one from a jam room.',
  )
})

it('heads the list with no header element', async () => {
  // styles/app.css lays out every header on a phone as the bar over the page:
  // its title at one edge, and the line under it at the other.
  const { container } = render(() => <UvrLibraryElsewhere />)
  await waitFor(() =>
    expect(container.querySelector('.uvr-elsewhere-title')).not.toBeNull(),
  )

  expect(container.querySelector('header')).toBeNull()
})
