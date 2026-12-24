// ============================================================
// A song's card in the studio, for its copy tests
// ============================================================
//
// "Manage songs" draws a card for each song on the device
// (UvrSessionResult.tsx, drawn by UvrPanel.tsx). The tests of the card's
// English and of its words in the pseudo-language both start from this one:
// a song in the store, and its card with everything the panel hands it.

import { fireEvent, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { UvrSessionResult } from '@/components/UvrSessionResult'
import type { UvrSession } from '@/stores/app-store'
import { saveAllUvrSessions } from '@/stores/app-store'

const MB = 1024 * 1024

export const SONG_ID = 'song-1'
export const SONG_FILE = 'goodbye-to-spring.mp3'

/** A finished song of the singer's own: both its stems, each with its size. */
const READY = {
  sessionId: SONG_ID,
  status: 'completed',
  progress: 100,
  createdAt: Date.UTC(2026, 10, 3, 9, 30),
  originalFile: { name: SONG_FILE, size: 4 * MB, mimeType: 'audio/mpeg' },
  outputs: { vocal: 'blob:vocal', instrumental: 'blob:instrumental' },
  stemMeta: {
    vocal: { size: 6 * MB, duration: 185 },
    instrumental: { size: 7 * MB, duration: 185 },
  },
}

/** One song in the store, and its card as the panel draws it. */
export function songCard(over: Partial<UvrSession> = {}): HTMLElement {
  const song = { ...READY, ...over } as unknown as UvrSession
  saveAllUvrSessions([song])
  return render(() => (
    <UvrSessionResult
      sessionId={song.sessionId}
      onOpenMixer={vi.fn()}
      onPlayAlong={vi.fn()}
      onRetry={vi.fn()}
      onReindexStem={vi.fn()}
    />
  )).container
}

/** The element a test is about to press: there, or the test says which is not. */
export function part(root: ParentNode, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`the card draws no ${selector}`)
  return found
}

/** The card's second tier: its group, and its stems by hand. */
export function openMore(card: HTMLElement): void {
  fireEvent.click(part(card, '.session-more-toggle'))
}

/** The list of groups, from the second tier. */
export function openGroups(card: HTMLElement): void {
  openMore(card)
  fireEvent.click(part(card, '.session-group-assign-btn'))
}

/** Choose a file for the vocal or for the music, as the device hands it over. */
export function chooseStem(card: HTMLElement, stem: 'vocal' | 'music'): void {
  const inputs = card.querySelectorAll('.stem-manage input')
  const file = new File(['audio'], 'stem.wav', { type: 'audio/wav' })
  fireEvent.change(inputs[stem === 'vocal' ? 0 : 1], {
    target: { files: [file] },
  })
}

/** A song deleted from its card: the word the card leaves behind. */
export function deletedSong(): HTMLElement {
  const card = songCard()
  fireEvent.click(part(card, '[data-testid="session-more"]'))
  fireEvent.click(part(card, '.delete-confirm-delete'))
  return part(card, '.session-toast')
}
