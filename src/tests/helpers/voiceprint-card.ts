// ============================================================
// The picture of a voiceprint, for a test
// ============================================================
//
// It is drawn on a canvas, which the test's page has not.

import { vi } from 'vitest'
import * as VoiceprintShare from '@/features/mirror/voiceprint-share'

/** Every picture asked for is `card` from here on, or none, until the mocks
 *  are restored. */
export function voiceprintCardIs(card: HTMLCanvasElement | null): void {
  vi.spyOn(VoiceprintShare, 'renderVoiceprintCard').mockResolvedValue(card)
}
