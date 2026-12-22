// ============================================================
// What a live session is doing, word for word
// ============================================================
//
// The one line the corner chip and Karaoke Night's "Other devices" card
// both show, held to its whole English in every state: each of the four
// things a song can be doing, how far it is, the device that is connected
// or has no name yet, a room nobody has joined, and the songs still waiting
// behind any of them.
// Written before the English moved into messages, and left as it was by the
// move.

import { describe, expect, it } from 'vitest'
import type { SyncSessionSummary } from '@/stores/sync-ui-store'
import { syncSummaryLabel } from '@/stores/sync-ui-store'

const summary = (
  over: Partial<SyncSessionSummary> = {},
): SyncSessionSummary => ({
  connected: true,
  peerLabel: 'Android phone',
  transfer: null,
  queued: 0,
  ...over,
})

const song = (
  activity: 'packing' | 'preparing' | 'sending' | 'receiving',
  pct: number | null,
): SyncSessionSummary['transfer'] => ({ title: 'Ghosts.mp3', activity, pct })

describe('what a live session is doing', () => {
  it.each([
    [song('packing', 0), 'Packing “Ghosts.mp3”: 0%'],
    [song('packing', 40), 'Packing “Ghosts.mp3”: 40%'],
    [song('preparing', null), 'Preparing “Ghosts.mp3”'],
    [song('sending', 47), 'Sending “Ghosts.mp3”: 47%'],
    [song('receiving', 100), 'Receiving “Ghosts.mp3”: 100%'],
  ])('a song that moves: %o', (transfer, line) => {
    expect(syncSummaryLabel(summary({ transfer }))).toBe(line)
    expect(syncSummaryLabel(summary({ transfer, queued: 1 }))).toBe(
      `${line} · 1 more queued`,
    )
    expect(syncSummaryLabel(summary({ transfer, queued: 12 }))).toBe(
      `${line} · 12 more queued`,
    )
  })

  it.each([
    [{ connected: true }, 'Sync ready: Android phone'],
    [{ connected: true, peerLabel: null }, 'Sync ready: another device'],
    [
      { connected: false, peerLabel: null },
      'Sync open, waiting for the other device',
    ],
  ])('nothing moves: %o', (over, line) => {
    expect(syncSummaryLabel(summary(over))).toBe(line)
    expect(syncSummaryLabel(summary({ ...over, queued: 1 }))).toBe(
      `${line} · 1 more queued`,
    )
    expect(syncSummaryLabel(summary({ ...over, queued: 3 }))).toBe(
      `${line} · 3 more queued`,
    )
  })
})
