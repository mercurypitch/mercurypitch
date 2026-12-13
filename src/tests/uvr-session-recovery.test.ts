import { afterEach, describe, expect, it, vi } from 'vitest'
import { canRetryUvrSession, getRecoveryCopy, loadRetainedOriginalSong, } from '@/lib/uvr-session-recovery'

/** The build: the web's, until a case makes it a native one without Cloud. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

afterEach(() => {
  build.native = false
  build.cloud = false
})

describe('UVR cancelled-session recovery', () => {
  it('enables recovery when the original audio is retained', async () => {
    const retained = await loadRetainedOriginalSong(
      'session-123',
      vi
        .fn()
        .mockResolvedValue(
          new File(['audio'], 'cancelled-song.mp3', { type: 'audio/mpeg' }),
        ),
    )

    expect(retained).toBe(true)
    expect(canRetryUvrSession('cancelled', true, 'available', true)).toBe(true)
    expect(getRecoveryCopy('available')).toEqual({
      title: 'Original song kept',
      description: 'Process it again to finish creating karaoke stems.',
    })
  })

  it('does not trust stale metadata when retained audio is missing', async () => {
    const retained = await loadRetainedOriginalSong(
      'session-123',
      vi.fn().mockResolvedValue(null),
    )

    expect(retained).toBe(false)
    expect(canRetryUvrSession('cancelled', true, 'unavailable', true)).toBe(
      false,
    )
    expect(getRecoveryCopy('unavailable')).toEqual({
      title: 'Original upload unavailable',
      description: 'Delete this card or upload the song again.',
    })
  })

  it('says nothing of uploading the song again in a native build without Cloud, which has no way to', () => {
    // A phone can hold a song a build with Cloud left unfinished. Its card
    // still says the original is gone, and offers only the delete.
    build.native = true
    expect(getRecoveryCopy('unavailable')).toEqual({
      title: 'Original upload unavailable',
      description: 'Delete this card.',
    })

    build.cloud = true
    expect(getRecoveryCopy('unavailable').description).toBe(
      'Delete this card or upload the song again.',
    )
  })

  it('preserves retries for errors with retained-file metadata', () => {
    expect(canRetryUvrSession('error', true, 'unavailable', true)).toBe(true)
    expect(canRetryUvrSession('error', false, 'available', true)).toBe(false)
    expect(canRetryUvrSession('cancelled', true, 'available', false)).toBe(
      false,
    )
  })
})
