// ============================================================
// The Ear Quiz's link: an ear a friend can open and play against
// ============================================================

import { shareOrigin } from '@/lib/share-origin'
import type { EarReadings } from './quiz-ear'
import { earFromLink, earLink } from './quiz-ear'

const EAR_PARAM = 'ear'
/** Keeps visits a friend sent apart from search in the counts. Not a paid
 *  tag, for the reason lib/mirror/shared-voiceprint.ts gives. */
const SHARE_TAG = 'utm_source=ear-quiz&utm_medium=share'

export function quizLink(
  ear: EarReadings,
  here?: Pick<Location, 'hostname' | 'origin'>,
): string {
  return `${shareOrigin(here)}/ear-quiz?${EAR_PARAM}=${earLink(ear)}&${SHARE_TAG}`
}

/** The ear in the address the page was opened with, if one is there. */
export function theirEar(search: string): EarReadings | null {
  return earFromLink(new URLSearchParams(search).get(EAR_PARAM))
}
