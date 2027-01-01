// ============================================================
// A song of one's own on Karaoke Night: kept from being lost, and counted
// ============================================================

import { cleanup, render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AutoResumeHooks } from '@/lib/uvr-auto-resume'
import type { UvrSession } from '@/stores/uvr-store'

const song = (over: Partial<UvrSession>): UvrSession => ({
  sessionId: 'song-1',
  status: 'processing',
  progress: 0,
  createdAt: 1,
  ...over,
})
const [sessions, setSessions] = createSignal<UvrSession[]>([])
vi.mock('@/stores/uvr-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  initSessionStore: async () => {},
  initGroupStore: async () => {},
  getAllUvrSessionsReactive: () => sessions(),
}))
const installAutoResume = vi.hoisted(() =>
  vi.fn((_hooks: AutoResumeHooks) => {}),
)
vi.mock('@/lib/uvr-auto-resume', () => ({ installAutoResume }))
const trackKaraoke = vi.hoisted(() => vi.fn())
vi.mock('./funnel', () => ({ trackKaraoke }))

import { KaraokeNightRuntime } from './KaraokeNightRuntime'

const open = () =>
  render(() => (
    <KaraokeNightRuntime
      onSong={() => {}}
      onStage={() => null}
      examples={() => []}
    />
  ))

/** Whether the browser would ask before this page goes. */
function asksBeforeLeaving(): boolean {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)
  return event.defaultPrevented
}

afterEach(() => {
  cleanup()
  setSessions([])
  vi.clearAllMocks()
})

describe('leaving Karaoke Night', () => {
  it('asks first while a song is being split on this device, and never otherwise', () => {
    open()
    expect(asksBeforeLeaving()).toBe(false)
    setSessions([song({ processingMode: 'local' })])
    expect(asksBeforeLeaving()).toBe(true)
    setSessions([song({ status: 'completed', processingMode: 'local' })])
    expect(asksBeforeLeaving()).toBe(false)
  })

  it('does not ask for a song that our servers go on with', () => {
    open()
    setSessions([song({ processingMode: 'server', apiSessionId: 'job' })])
    expect(asksBeforeLeaving()).toBe(false)
  })
})

describe('a page that is left while a song is in work', () => {
  it('is counted, and one without a song is not', () => {
    open()
    window.dispatchEvent(new Event('pagehide'))
    expect(trackKaraoke).not.toHaveBeenCalled()
    setSessions([song({ processingMode: 'server', apiSessionId: 'job' })])
    window.dispatchEvent(new Event('pagehide'))
    expect(trackKaraoke.mock.calls).toEqual([['karaoke_upload_left']])
  })
})

describe('a song that arrives after the page was loaded again', () => {
  it('is counted under a name of its own', () => {
    open()
    const hooks = installAutoResume.mock.calls[0]?.[0]
    expect(trackKaraoke).not.toHaveBeenCalled()
    hooks?.onSongArrived?.()
    expect(trackKaraoke.mock.calls).toEqual([['karaoke_upload_done_later']])
  })
})
