// ============================================================
// Settings, Karaoke: the singer's own songs, in the app's language
// ============================================================
//
// Every word of the group a build that imports songs puts at the top of the
// Karaoke screen comes through the language layer: none is left in plain
// English once the language turns while it is open, nor in the question it
// asks before the songs are removed. And Spanish has it all.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ImportedSongs } from '@/features/karaoke-room/karaoke-imported-songs'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { saidIn } from '@/tests/helpers/said-in'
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
  held.songs = { count: 3, bytes: 30_000_000 }
  resetSettingsAlert()
})

afterEach(() => {
  cleanup()
  resetSettingsAlert()
  setAppLocale('en')
})

const open = () =>
  render(() => (
    <>
      <KaraokeSongsGroups />
      <SettingsAlert />
    </>
  )).container

describe('the songs on this device, in another language', () => {
  it('leaves no word in English as the language turns', () => {
    const root = open()
    const before = plainEnglish(root).length
    setAppLocale('en-XA')

    expect([before, plainEnglish(root)]).toEqual([6, []])
  })

  it('asks its question without a word of English', () => {
    setAppLocale('en-XA')
    const root = open()
    root
      .querySelector<HTMLElement>(
        '[data-settings-row="karaoke-remove-imported"]',
      )
      ?.click()
    const alert = document.querySelector('[role="alertdialog"]')

    expect([
      alert?.querySelectorAll('button').length,
      plainEnglish(root),
    ]).toEqual([2, []])
  })

  it('says it all in Spanish', async () => {
    await loadLocale('es')
    setAppLocale('es')

    expect(saidIn(open())).toEqual([
      'name: Canciones en este teléfono',
      'Canciones en este teléfono',
      'Tus canciones',
      '3 canciones · 30,0\u00a0MB',
      'Eliminar las canciones importadas',
      'Las de ejemplo son parte de la app y se quedan.',
    ])
  })
})
