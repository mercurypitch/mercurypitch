// ============================================================
// The card after a scored song in the app: the score alone
// ============================================================
//
// "Keep in Hear Yourself" puts a take on the page of that name, and only the
// website has that page. The app kept the take and then had nowhere to play
// it, so until it has one (HEAR_YOURSELF) it records nothing beside the song,
// and its card is the score and a way out.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  HEAR_YOURSELF: false,
}))

import { recorder, replayLine, singThrough } from './karaoke-score.fixture'

afterEach(cleanup)

describe('a scored song in a build without Hear Yourself', () => {
  it('records nothing of the voice', async () => {
    const start = vi.fn(() => true)
    const { capture } = singThrough({ recorder: recorder({ start }) })

    expect(start).not.toHaveBeenCalled()
    expect(capture.state()).toBe('idle')
    expect(await capture.keep()).toBe(false)
  })

  it('offers no take to keep, and says nothing of one', () => {
    const { card } = singThrough({})

    expect(replayLine(card)).toBeNull()
    expect(
      [...card.querySelectorAll('.sm-mic-score-actions button')].map(
        (button) => button.textContent,
      ),
    ).toEqual(['Close'])
  })
})
