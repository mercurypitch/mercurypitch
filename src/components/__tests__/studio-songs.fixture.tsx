// ============================================================
// The studio's songs, for their copy tests
// ============================================================
//
// UvrPanel.tsx as the app's studio mounts it: the playlists over the list,
// the songs the device holds, and under them the ones it does not, which the
// account lists (UvrLibraryElsewhere.tsx). The tests of its English and of
// its words in the pseudo-language both start from this one. jsdom has no
// workers, and the panel starts one for the web's own separation.

import { render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { UvrStudioControls } from '@/components/uvr-studio-hosting'
import { UvrPanel } from '@/components/UvrPanel'
import type { SongManifest } from '@/db/entities'
import type { UvrSession } from '@/stores/app-store'

/** What the panel asks of a browser and jsdom has not got. */
export function stubPanelBrowser(): void {
  vi.stubGlobal(
    'Worker',
    class {
      postMessage = vi.fn()
      terminate = vi.fn()
      addEventListener = vi.fn()
      removeEventListener = vi.fn()
      dispatchEvent = vi.fn()
    },
  )
}

/** A finished song on this device. */
export function song(sessionId: string, name: string): UvrSession {
  return {
    sessionId,
    status: 'completed',
    progress: 100,
    createdAt: Date.UTC(2026, 10, 3, 9, 30),
    originalFile: { name, size: 1024, mimeType: 'audio/mpeg' },
    outputs: { vocal: 'blob:vocal', instrumental: 'blob:instrumental' },
  } as unknown as UvrSession
}

const row = (over: Partial<SongManifest>): SongManifest => ({
  id: `manifest-${over.title}`,
  createdAt: '2026-11-03T09:30:00.000Z',
  updatedAt: '2026-11-03T09:30:00.000Z',
  userId: 'user-1',
  fileHash: `hash-${over.title}`,
  title: 'Harbour Lights',
  quality: 'lossless',
  ...over,
})

/** Songs of the account that only its other devices hold, one of each kind. */
export const ELSEWHERE: SongManifest[] = [
  row({ title: 'Harbour Lights', durationSec: 185, hasLyrics: true }),
  row({ title: 'Paper Boats', quality: 'portable-128' }),
  row({ title: 'Slow Tide', quality: 'portable-192' }),
]

/** The studio's panel, and the controls it lends the studio round it. */
export function openPanel(): {
  panel: HTMLElement
  controls: UvrStudioControls
} {
  const lent: UvrStudioControls[] = []
  const { container } = render(() => (
    <UvrPanel
      initialView="upload"
      studio={{
        onSing: vi.fn(),
        attach: (controls) => {
          lent.push(controls)
        },
      }}
    />
  ))
  return { panel: container, controls: lent[0] }
}
