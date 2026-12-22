import { afterEach, describe, expect, it, vi } from 'vitest'
import { canRetryUvrSession, getRecoveryCopy, interruptedLine, loadRetainedOriginalSong, recoveryAvailabilityOf, } from '@/lib/uvr-session-recovery'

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

  it('says only "Not finished" and the delete in a native build without Cloud, which has no way to finish a song', () => {
    // A phone can hold a song a build with Cloud left unfinished. That
    // build cannot process it again or send it again, so its card names
    // neither, whatever became of the original.
    build.native = true
    const notFinished = {
      title: 'Not finished',
      description: 'Delete this card.',
    }
    expect(getRecoveryCopy('unavailable')).toEqual(notFinished)
    expect(getRecoveryCopy('available')).toEqual(notFinished)
    expect(getRecoveryCopy('checking')).toEqual(notFinished)

    // A native build with Cloud can send it again, in the app's words: a
    // song is imported there, never uploaded.
    build.cloud = true
    expect(getRecoveryCopy('unavailable')).toEqual({
      title: 'The original is gone',
      description: 'Delete this card, or import the song again.',
    })
    expect(getRecoveryCopy('available')).toEqual({
      title: 'Original song kept',
      description: 'Process it again to finish creating karaoke stems.',
    })
    expect(getRecoveryCopy('checking')).toEqual({
      title: 'Looking for the original',
      description: 'It is kept until the song is ready.',
    })
  })

  it('reads a kept original as kept, and as gone in a native build without Cloud', () => {
    expect(recoveryAvailabilityOf(true, false)).toBe('checking')
    expect(recoveryAvailabilityOf(false, true)).toBe('available')
    expect(recoveryAvailabilityOf(false, false)).toBe('unavailable')

    // Nothing there can finish the song, so the card's icon, class and copy
    // read the same whether or not the original is kept.
    // It looks for no original either: there is nothing to look for.
    build.native = true
    expect(recoveryAvailabilityOf(true, false)).toBe('unavailable')
    expect(recoveryAvailabilityOf(false, true)).toBe('unavailable')
    expect(recoveryAvailabilityOf(false, false)).toBe('unavailable')

    build.cloud = true
    expect(recoveryAvailabilityOf(true, false)).toBe('checking')
    expect(recoveryAvailabilityOf(false, true)).toBe('available')
  })

  it('asks for a retry of an interrupted song only where one is offered, without a dash', () => {
    expect(interruptedLine()).toBe('Interrupted. Please retry.')

    // A native build without Cloud offers no retry, so its line asks for
    // none.
    build.native = true
    expect(interruptedLine()).toBe('Interrupted before completion')

    build.cloud = true
    expect(interruptedLine()).toBe('Interrupted. Please retry.')
  })

  it("offers no retry in a native build without Cloud: a retry is the server's separation", () => {
    build.native = true
    // An error with its original's metadata, which shows Retry elsewhere.
    expect(canRetryUvrSession('error', true, 'unavailable', true)).toBe(false)
    // An interrupted or cancelled song whose original is kept, which shows
    // Process again elsewhere.
    expect(canRetryUvrSession('interrupted', true, 'available', true)).toBe(
      false,
    )
    expect(canRetryUvrSession('cancelled', true, 'available', true)).toBe(false)

    build.cloud = true
    expect(canRetryUvrSession('error', true, 'unavailable', true)).toBe(true)
    expect(canRetryUvrSession('interrupted', true, 'available', true)).toBe(
      true,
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
