// ============================================================
// UvrPanel: the song being separated here is deleted in another tab
// ============================================================
//
// Its run ends without a word, and the page that waits for it would show the
// last progress until it is loaded again. The panel goes back to where a song
// is added.

import { cleanup, render, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/app-store'
import { setCurrentUvrSession } from '@/stores/app-store'
import { UvrPanel } from '../UvrPanel'

const song = (status: UvrSession['status']): UvrSession => ({
  sessionId: 'slow-ferry',
  status,
  progress: 40,
  createdAt: 1,
  processingMode: 'server',
  originalFile: { name: 'Slow Ferry.wav', size: 64, mimeType: 'audio/wav' },
})

const open = (view: 'processing' | 'results'): void => {
  render(() => (
    <UvrPanel
      initialView={view}
      onPracticeStart={vi.fn()}
      onExport={vi.fn()}
      onClose={vi.fn()}
    />
  ))
}

afterEach(() => {
  cleanup()
  setCurrentUvrSession(null)
})

describe('UvrPanel, when the song on its page is deleted elsewhere', () => {
  it('leaves the page that waited for the separation', async () => {
    setCurrentUvrSession(song('processing'))
    open('processing')
    expect(await screen.findByText('Processing Audio')).toBeTruthy()

    setCurrentUvrSession(null)

    await waitFor(() =>
      expect(screen.queryByText('Processing Audio')).toBeNull(),
    )
    expect(screen.getByTestId('uvr-upload')).toBeTruthy()
  })

  it('opens the page that waits before there is a song to wait for', async () => {
    open('processing')
    setCurrentUvrSession(song('processing'))

    expect(await screen.findByText('Processing Audio')).toBeTruthy()
    expect(await screen.findByText('Slow Ferry.wav')).toBeTruthy()
    expect(screen.queryByTestId('uvr-upload')).toBeNull()
  })
})
