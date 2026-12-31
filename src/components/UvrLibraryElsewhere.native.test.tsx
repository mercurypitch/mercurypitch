// ── UvrLibraryElsewhere in the native app ─────────────────────────────
// Songs separated on the singer's other devices. The web moves them with an
// export, an import or a jam room; the app has none of the three, so it says
// where they play instead.

import { cleanup, render, waitFor } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: false, title: 'Harbour Lights' }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))
vi.mock('@/db/services/song-manifest-service', () => ({
  manifestBytes: () => null,
  syncLibraryList: async () =>
    Promise.resolve([{ id: 'm1', title: build.title, quality: 'lossless' }]),
}))
vi.mock('@/stores/uvr-store', () => ({ getAllUvrSessions: () => [] }))

import { setAppLocale } from '@/lib/i18n/locale'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { UvrLibraryElsewhere } from './UvrLibraryElsewhere'

afterEach(() => {
  cleanup()
  build.native = false
  build.title = 'Harbour Lights'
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

it.each([
  ['Harbour Lights', true],
  // What a list writes for a song that has no name.
  ['Unknown', false],
])('names the song "%s" as it was named: %s', async (title, given) => {
  build.title = title
  const { container } = render(() => <UvrLibraryElsewhere />)
  await waitFor(() => {
    expect(container.querySelector('.uvr-elsewhere-title')).not.toBeNull()
  })
  const name = container.querySelector('.uvr-elsewhere-title')
  expect([name?.textContent, name?.getAttribute('title')]).toEqual([
    title,
    title,
  ])

  setAppLocale('en-XA')
  expect(name?.textContent === title).toBe(given)
  expect(holdsPlain(name?.getAttribute('title') ?? '')).toBe(given)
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

it('keeps the cloud whole beside a title in two rows', async () => {
  const { container } = render(() => <UvrLibraryElsewhere />)
  await waitFor(() =>
    expect(container.querySelector('.uvr-elsewhere-title')).not.toBeNull(),
  )

  expect(container.querySelector('.uvr-elsewhere-head > svg')).not.toBeNull()
  expect(readFileSync('src/styles/uvr.css', 'utf8')).toMatch(
    /\.uvr-elsewhere-head svg \{\s*flex-shrink: 0;/u,
  )
})
