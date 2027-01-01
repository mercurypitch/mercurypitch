// ============================================================
// Sharing the voiceprint that was just made, from the twin's beat
// ============================================================

import { shareVoiceprintRecord } from '@/features/mirror/voiceprint-share'
import type { ShareStatus } from '@/lib/card-share'
import { shareOutcomeStatus } from '@/lib/card-share'
import type { MirrorResult } from '@/lib/mirror/metrics'
import { summarize } from '@/lib/mirror/metrics'
import { cleanRange } from '@/lib/mirror/singer-match'
import { trackOnboarding } from './funnel'

/**
 * Resolves to a line worth saying afterwards, and only for the one outcome
 * nothing else announces: the share sheet speaks for itself and a saved file
 * shows in the browser, but a link on the clipboard is silent. Its range goes
 * only when the read was clean (isCleanRange), as the twin's own card shows
 * it.
 */
export async function shareFreshVoiceprint(
  result: MirrorResult,
  twin: string | null,
): Promise<ShareStatus | null> {
  const outcome = await shareVoiceprintRecord(
    {
      id: 'fresh',
      summary: summarize({ ...result, range: cleanRange(result.range) }),
      twin,
      source: 'onboarding',
      takenAt: new Date().toISOString(),
    },
    'face',
  )
  // First Light's own share count. Not the Mirror's `card_shared`: that one
  // is a live Google Ads conversion and has to go on meaning a share from
  // the Voice Mirror. Counted whichever way the card left, but not when the
  // sheet was opened and dismissed, and not when there was nothing to share.
  if (
    outcome === 'shared' ||
    outcome === 'downloaded' ||
    outcome === 'downloaded-link-copied'
  )
    trackOnboarding('onboarding_share')
  return outcome === 'downloaded-link-copied'
    ? shareOutcomeStatus(outcome)
    : null
}
