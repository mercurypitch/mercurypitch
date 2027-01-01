// ============================================================
// What came of a backup to Google Drive, or of a restore, in words
// ============================================================
//
// drive-sync-store.ts moves the songs and keeps what was thrown. These say
// it, in the language of the moment they are called.

import { BundleSourceError } from '@/db/services/portable-bundle-service'
import { DRIVE_TROUBLE } from '@/lib/drive/drive-trouble.messages'
import { driveFailureLine } from '@/lib/drive/drive-words'
import { failureText } from '@/lib/no-answer-copy'
import type { PlainReason } from '@/lib/sync/sync-words'
import { failureFrom, syncFailureLine } from '@/lib/sync/sync-words'
import { DRIVE_JOBS } from './drive-jobs.messages'

interface DriveJobEnd {
  kind: 'backup' | 'restore'
  /** How many songs made it, and how many did not. */
  done: number
  failed: number
  /** Somebody pressed Stop before the last song. */
  stopped: boolean
}

/** The sentences a job ends with, by their keys: for songs that all made it
 *  and for some of them, to the end and up to where it was stopped. */
const ENDS = {
  backup: {
    all: 'backedUp',
    allToStop: 'backedUpToStop',
    some: 'someBackedUp',
    someToStop: 'someBackedUpToStop',
    none: 'noneBackedUp',
  },
  restore: {
    all: 'restored',
    allToStop: 'restoredToStop',
    some: 'someRestored',
    someToStop: 'someRestoredToStop',
    none: 'noneRestored',
  },
} as const

/** The notice a job ends with. */
export function driveJobNotice(end: DriveJobEnd): string {
  const { done, failed, stopped } = end
  const key = ENDS[end.kind]
  if (failed === 0) {
    return DRIVE_JOBS[stopped ? key.allToStop : key.all](done)
  }
  if (done === 0) return DRIVE_JOBS[key.none]
  return DRIVE_JOBS[stopped ? key.someToStop : key.some](done, {
    failed: DRIVE_JOBS.failed(failed),
  })
}

/** What went wrong, and `general` where nothing more exact is known: English
 *  says that of no error, and draws its own words instead. */
export function driveErrorLine(error: unknown, general: string): string {
  return driveFailureLine(error, failureText(error, String(error)), general)
}

/** One line a person can act on, from whatever a failed song threw. */
export function songFailureLine(error: unknown, general: PlainReason): string {
  if (error instanceof BundleSourceError) return DRIVE_TROUBLE.stemUnreadable
  // fetch throws a TypeError where there is no network, the one case where
  // "try again" is genuinely the whole answer.
  if (error instanceof TypeError) return DRIVE_TROUBLE.dropped
  if (error instanceof Error && error.name === 'StemEncodeUnsupportedError') {
    return DRIVE_TROUBLE.cannotEncode
  }
  return driveErrorLine(error, syncFailureLine(failureFrom(error, general)))
}
