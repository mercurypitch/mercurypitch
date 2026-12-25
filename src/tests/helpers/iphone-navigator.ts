// ============================================================
// An iPhone's navigator, for a test of what only its browsers do
// ============================================================
//
// Every browser on an iPhone is WebKit, whatever its name, and says it is an
// iPhone (device-tier.ts, `isAppleTouchDevice`). Firefox here, which is what
// the owner heard the silence in. Its microphone is one the page's own mic
// manager opens and closes, so a test hears of both as the page does.

import { vi } from 'vitest'
import type { FakeClock, FakePhone } from '@/lib/ios-sound.fixture'

export const IPHONE_FIREFOX_USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/143.0 Mobile/15E148 Safari/605.1.15'

/** Make the navigator an iPhone's. Returns what puts the real one back. */
export function actAsIphone(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(IPHONE_FIREFOX_USER_AGENT)
  return () => {
    agent.mockRestore()
  }
}

/** Give the page `phone`'s microphone: each time it opens, a stream of its
 *  own. `micManager.forceReleaseAll()` closes it, `vi.restoreAllMocks()` puts
 *  the page's back. */
export function useIphoneMic(phone: FakePhone): void {
  vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockImplementation(
    async () => {
      phone.capture(true)
      const track = Object.assign(new EventTarget(), {
        stop: () => phone.capture(false),
      })
      return {
        getTracks: () => [track],
        getAudioTracks: () => [track],
      } as unknown as MediaStream
    },
  )
}

/** How long each rest of `clock` lasts from here on, ms, filled in as it is
 *  over: from out to in again, as its own state tells. */
export function timeRests(clock: FakeClock): number[] {
  const rests: number[] = []
  let since = performance.now()
  clock.addEventListener('statechange', () => {
    if (clock.state === 'running') rests.push(performance.now() - since)
    else since = performance.now()
  })
  return rests
}
