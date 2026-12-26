// ============================================================
// Settings, Karaoke: the singer's own songs, in English, word for word
// ============================================================
//
// The group a build that imports songs puts at the top of the Karaoke
// screen, held to its whole English: its heading on a phone, an iPad and an
// Android tablet, its rows with songs and without, the question before they
// are removed, and the line under it. Written before the English moved into
// messages, and left as it was by the move.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ImportedSongs } from '@/features/karaoke-room/karaoke-imported-songs'
import type * as NativeBuild from '@/lib/native-build'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { saidIn } from '@/tests/helpers/said-in'
import { actAsAndroidTablet } from '@/tests/helpers/tablet-navigator'
import { KaraokeSongsGroups } from './KaraokeSongsGroups'
import { resetSettingsAlert } from './settings-alert'
import { SettingsAlert } from './SettingsAlert'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: true,
}))

const held = vi.hoisted(() => ({ songs: { count: 0, bytes: 0 } }))
vi.mock('@/features/karaoke-room/karaoke-imported-songs', () => ({
  importedSongs: (): ImportedSongs => held.songs,
  removeAllImportedSongs: vi.fn(async () => Promise.resolve(0)),
}))

beforeEach(() => {
  held.songs = { count: 0, bytes: 0 }
  resetSettingsAlert()
})

afterEach(() => {
  cleanup()
  resetSettingsAlert()
})

/** All the group says, with `count` songs on the device. */
function group(count: number): string[] {
  held.songs = { count, bytes: count * 10_000_000 }
  return saidIn(render(() => <KaraokeSongsGroups />).container)
}

describe('the songs on this device, in English', () => {
  it('says what a phone with none has', () => {
    expect(group(0)).toEqual([
      'name: Songs on this phone',
      'Songs on this phone',
      'Imported songs',
      'None',
      'The example songs are part of the app and stay.',
    ])
  })

  it('offers to remove the ones there are', () => {
    expect(group(3)).toEqual([
      'name: Songs on this phone',
      'Songs on this phone',
      'Imported songs',
      '3 songs · 30.0\u00a0MB',
      'Remove imported songs',
      'The example songs are part of the app and stay.',
    ])
  })

  it.each([
    ['an iPad', 'Songs on this iPad', actAsIpad],
    ['a tablet', 'Songs on this tablet', actAsAndroidTablet],
  ])('names %s in its heading', (_, heading, actAs) => {
    const restore = actAs()
    try {
      expect(group(0).slice(0, 2)).toEqual([`name: ${heading}`, heading])
    } finally {
      restore()
    }
  })

  it('asks before it removes them, and the answer is one word', () => {
    held.songs = { count: 3, bytes: 30_000_000 }
    const { container } = render(() => (
      <>
        <KaraokeSongsGroups />
        <SettingsAlert />
      </>
    ))
    container
      .querySelector<HTMLElement>(
        '[data-settings-row="karaoke-remove-imported"]',
      )
      ?.click()
    const alert = document.querySelector('[role="alertdialog"]')

    expect(
      [...(alert?.querySelectorAll('button') ?? [])].map(
        (button) => button.textContent,
      ),
    ).toEqual(['Cancel', 'Remove'])
  })
})
