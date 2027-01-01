// ============================================================
// The windows that export a song and a playlist, for their tests
// ============================================================
//
// Both are drawn from what the page hands them, so a state here is that.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { ComponentProps } from 'solid-js'
import type { SessionExportStemType } from '@/db/services/session-export-service'
import { PlaylistExportDialog } from './PlaylistExportDialog'
import { SessionExportDialog } from './SessionExportDialog'

const nothing = (): void => undefined

// ------------------------------------------------------------
// One song, or the whole library
// ------------------------------------------------------------

type OfSession = Partial<ComponentProps<typeof SessionExportDialog>>

const EVERY_STEM: readonly SessionExportStemType[] = [
  'vocal',
  'instrumental',
  'drums',
  'bass',
  'guitar',
  'piano',
  'other',
]

export const SESSION_EXPORTS = {
  'two stems': {},
  'every stem': { preset: 'all', available: EVERY_STEM, selected: EVERY_STEM },
  'one stem, which is all there is': {
    preset: 'all',
    available: ['vocal'],
    selected: ['vocal'],
  },
  'some of the stems': {
    preset: 'custom',
    available: EVERY_STEM,
    selected: ['vocal', 'drums', 'bass'],
  },
  'stems that open nothing': {
    preset: 'custom',
    available: ['vocal', 'instrumental', 'drums'],
    selected: [],
  },
  'being packed': { busy: true, progress: 42 },
  'not packed': { error: 'WHY NOT.' },
  'with the words of its page': {
    busy: true,
    progress: 7,
    eyebrow: 'EYEBROW',
    heading: 'HEADING',
    description: 'DESCRIPTION',
    selectionSummary: 'SUMMARY',
    submitLabel: 'SUBMIT',
    progressLabel: 'PROGRESS',
  },
} satisfies Record<string, OfSession>

export function openSessionExport(state: OfSession): Element {
  cleanup()
  render(() => (
    <SessionExportDialog
      open
      available={['vocal', 'instrumental', 'drums']}
      selected={['vocal', 'instrumental']}
      preset="core"
      progress={0}
      busy={false}
      error=""
      onPresetChange={nothing}
      onStemToggle={nothing}
      onSubmit={nothing}
      onClose={nothing}
      {...state}
    />
  ))
  return screen.getByTestId('session-export-dialog')
}

// ------------------------------------------------------------
// A playlist
// ------------------------------------------------------------

type OfPlaylist = Partial<ComponentProps<typeof PlaylistExportDialog>>

export const PLAYLIST_EXPORTS = {
  'its first step': { progress: 0 },
  'the last of its first step': { progress: 89.4 },
  'its second step': { progress: 90 },
  'its last step': { progress: 100 },
  'one song': { songCount: 1, progress: 3 },
  'not packed': { status: 'error' },
} satisfies Record<string, OfPlaylist>

export function openPlaylistExport(state: OfPlaylist): Element {
  cleanup()
  render(() => (
    <PlaylistExportDialog
      open
      playlistName="Friday Night"
      songCount={12}
      progress={0}
      status="running"
      onClose={nothing}
      {...state}
    />
  ))
  return screen.getByRole('dialog')
}
