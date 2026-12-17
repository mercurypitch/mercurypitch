// ============================================================
// The web's Mercury Sing host: what it says as it opens a song
// ============================================================
//
// A song found by singing opens on Karaoke Night, and the toast names the
// song and where it joins: at a time when the singer was part-way in, and
// from the top when they were at the start.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const notes = vi.hoisted(() => ({ showNotification: vi.fn() }))

vi.mock('@/stores/notifications-store', () => ({
  showNotification: notes.showNotification,
}))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => [],
  initSessionStore: () => Promise.resolve(),
}))
vi.mock('@/db/services/uvr-service', () => ({
  getStemBlobUrl: () => Promise.resolve(null),
}))
vi.mock('@/lib/shazam/stem-fingerprinter', () => ({
  extractStemFingerprint: () => Promise.resolve(null),
}))

import { webMercurySingHost } from './mercury-sing-host'

const SONG = { sessionId: 'session-1', name: 'Josephine' }

describe("the web host's launch toast", () => {
  const assign = vi.fn()

  beforeEach(() => {
    notes.showNotification.mockClear()
    assign.mockClear()
    vi.stubGlobal('location', { assign, origin: 'http://localhost' })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('names the song and the time it joins at', () => {
    webMercurySingHost().launch(SONG, 83.4)

    expect(notes.showNotification).toHaveBeenCalledWith(
      'Mercury Sing: "Josephine", joining you at 1:23',
      'success',
    )
    expect(assign).toHaveBeenCalledTimes(1)
  })

  it('says from the top when the singer was at the start', () => {
    webMercurySingHost().launch(SONG, 0)

    expect(notes.showNotification).toHaveBeenCalledWith(
      'Mercury Sing: "Josephine", from the top',
      'success',
    )
  })
})
