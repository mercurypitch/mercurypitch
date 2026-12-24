// ============================================================
// The mixer the Karaoke room hosts, mounted whole, for copy tests
// ============================================================
//
// Mounted as the room mounts it on a phone: the stage alone, with the room's
// own way to its songs. The stems are never decoded here; the loader still
// asks for them, and a test says whether they come. The tests of the
// English and of the words in the pseudo-language both start from this one.

import { render, screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { StemMixerHosting } from '@/components/stem-mixer-hosting'
import { StemMixer } from '@/components/StemMixer'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { hosting, SONG, stubStageBrowser } from './karaoke-stage.fixture'

/** A browser with nothing said yet, and stems that come, or do not. */
export function stubMixerBrowser(stems: 'come' | 'lost' = 'come'): void {
  resetNotifications()
  localStorage.clear()
  stubStageBrowser()
  vi.stubGlobal('fetch', async () =>
    stems === 'lost'
      ? Promise.reject(new Error('offline'))
      : Promise.resolve({
          ok: true,
          status: 200,
          body: null,
          headers: new Headers(),
          arrayBuffer: async () => Promise.resolve(new ArrayBuffer(64)),
        }),
  )
}

/** The mixer in the room, and the stage it draws there. */
export function mountHosted(over: Partial<StemMixerHosting> = {}): HTMLElement {
  const host: StemMixerHosting = {
    stage: hosting(),
    attach: vi.fn(),
    hasPrev: () => false,
    hasNext: () => true,
    onPrev: vi.fn(),
    onNext: vi.fn(),
    onEnded: vi.fn(),
    ...over,
  }
  render(() => (
    <div data-testid="hosted-room">
      <StemMixer
        stems={{ vocal: 'blob:vocal', instrumental: 'blob:instrumental' }}
        sessionId="hosted-copy"
        songTitle={SONG}
        preset="performance"
        showStageSettings={false}
        hosted={host}
      />
    </div>
  ))
  return screen.getByTestId('karaoke-mobile-stage')
}

/** Every notice raised so far, with its kind. */
export const raised = (): [message: string, kind: string][] =>
  notifications().map(({ message, type }) => [message, type])
