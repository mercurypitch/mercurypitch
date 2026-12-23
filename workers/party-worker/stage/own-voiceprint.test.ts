import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { saveVoiceprint } from '@/db/services/voiceprint-service'
import type { MirrorSummary } from '@/lib/mirror/metrics'
import { ownFace } from './own-voiceprint'

const KEY = 'mercurypitch.voiceprints.v1'

/** A voiceprint as the app itself keeps it, through its own code. */
const appKeeps = (twin: string | null, takenAt: string) =>
  saveVoiceprint({
    summary: {} as MirrorSummary,
    twin,
    source: 'mirror',
    takenAt,
  })

beforeEach(() => {
  const kept = new Map<string, string>()
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  }
  vi.stubGlobal('localStorage', storage)
  vi.stubGlobal('window', { localStorage: storage })
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('the portrait a singer already has', () => {
  it('is the one of the newest voiceprint the app keeps', async () => {
    await appKeeps('Adele', '2026-12-20T20:00:00.000Z')
    await appKeeps('Freddie Mercury', '2026-12-22T20:00:00.000Z')
    await appKeeps('Barry White', '2026-12-21T20:00:00.000Z')
    expect(ownFace()).toBe('freddie')
  })

  it('is that of the one before, where the newest found nobody', async () => {
    await appKeeps('Adele', '2026-12-20T20:00:00.000Z')
    await appKeeps(null, '2026-12-22T20:00:00.000Z')
    expect(ownFace()).toBe('adele')
  })

  it('is none without a voiceprint, or with one nobody can read', () => {
    expect(ownFace()).toBeNull()
    for (const kept of [
      '',
      '{',
      'null',
      '{}',
      '[null]',
      '[{"twin":"Nobody"}]',
    ]) {
      localStorage.setItem(KEY, kept)
      expect(ownFace(), kept).toBeNull()
    }
  })

  it('is none where the browser keeps nothing', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('blocked')
      },
    })
    expect(ownFace()).toBeNull()
  })
})
