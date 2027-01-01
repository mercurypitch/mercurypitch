// ============================================================
// Why an imported song did not get there
// ============================================================
//
// A song that failed keeps one line of text: the server's, the web's or one
// of ours. That line is what a phone has saved, so it stays English in every
// language and no screen of the app draws it. It tells the reasons apart
// (failureOf), and every reason has words of its own (failureLine): the
// room's list of songs says them, and so does the song's card in the studio.

import type { UvrSongFailure } from '@/components/uvr-studio-hosting'
import { deviceNoun, thisDeviceLower } from '@/lib/device-noun'
import type { UvrSession } from '@/stores/uvr-store'
import { KARAOKE_QUEUE } from './karaoke-queue.cloud.messages'

/** Our own two, as the session's error keeps them. */
export const NOT_SENT = 'This song could not be sent. Nothing was used.'
export const copyGone = (): string =>
  `The copy of this song on ${thisDeviceLower()} is gone. Choose it again from Files.`
/** copyGone() as stored: an older build said "this phone" on every device. */
const COPY_GONE_SAID = /^The copy of this song on this \w+ is gone\./u

export type ImportFailure =
  | 'separation'
  | 'expired'
  | 'partial'
  | 'storage'
  | 'saving'
  | 'not-sent'
  | 'missing'

/** Whether the server has the song. */
export const hasJob = (session: UvrSession | undefined): boolean =>
  (session?.apiSessionId ?? '') !== ''

export function failureOf(session: UvrSession): ImportFailure {
  const message = session.error ?? ''
  if (session.status === 'cancelled' || message === NOT_SENT) return 'not-sent'
  if (COPY_GONE_SAID.test(message)) return 'missing'
  if (/expired/iu.test(message)) return 'expired'
  if (/only part of this song/iu.test(message)) return 'partial'
  // The server has it, separated: this device could not keep it.
  if (hasJob(session)) {
    return /storage is full|quota/iu.test(message) ? 'storage' : 'saving'
  }
  return 'separation'
}

/** A reason, in the singer's words (plan §6.6). */
export function failureLine(reason: ImportFailure): string {
  switch (reason) {
    case 'separation':
      return KARAOKE_QUEUE.notSeparated
    case 'expired':
      return KARAOKE_QUEUE.expired(deviceNoun())
    case 'partial':
      return KARAOKE_QUEUE.onlyPart
    case 'storage':
      return KARAOKE_QUEUE.storageFull(deviceNoun())
    case 'saving':
      return KARAOKE_QUEUE.notSaved(deviceNoun())
    case 'not-sent':
      return KARAOKE_QUEUE.notSent
    case 'missing':
      return KARAOKE_QUEUE.copyGone(deviceNoun())
  }
}

/**
 * MONEY. What another try uses, said under the reason. A song that expired, or
 * that our server has only part of, is separated again, and one the server
 * still has is only fetched, as in `retryImport`. The other reasons say
 * themselves that nothing was used, or that the song was given back.
 */
export function againLine(reason: ImportFailure | null): string | undefined {
  if (reason === 'expired' || reason === 'partial')
    return KARAOKE_QUEUE.againUses
  return reason === 'storage' || reason === 'saving'
    ? KARAOKE_QUEUE.againFree
    : undefined
}

/** What the song's card in the studio says of it: the words of its row. */
export function importFailure(session: UvrSession): UvrSongFailure {
  const reason = failureOf(session)
  const line = failureLine(reason)
  const again = againLine(reason)
  return {
    line: again === undefined ? line : `${line} ${again}`,
    canRetry: reason !== 'missing',
  }
}
