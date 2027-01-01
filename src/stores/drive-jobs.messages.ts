// ============================================================
// Songs on their way to Google Drive and back, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer backs songs up to their own Google Drive, or
// restores them from it to this device. That takes minutes, and the page can
// be left meanwhile, so what came of it is a notice: a small card at the edge
// of the screen that goes by itself after a few seconds.
//
// {n} is how many songs made it, and can be 0 for somebody who stopped early.
// {failed} is `failed` with its own count, for the songs that did not. Drive
// is a name.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── To Drive ──
  // All of them, all up to where the singer pressed Stop, some of them, some
  // of them up to there, and none.
  backedUp: plural({
    one: '{n} song backed up to Drive.',
    other: '{n} songs backed up to Drive.',
  }),
  backedUpToStop: plural({
    one: '{n} song backed up to Drive before you stopped.',
    other: '{n} songs backed up to Drive before you stopped.',
  }),
  someBackedUp: plural({
    one: '{n} song backed up to Drive, {failed}.',
    other: '{n} songs backed up to Drive, {failed}.',
  }),
  someBackedUpToStop: plural({
    one: '{n} song backed up to Drive, {failed} before you stopped.',
    other: '{n} songs backed up to Drive, {failed} before you stopped.',
  }),
  noneBackedUp: 'No songs could be backed up to Drive.',

  // ── From Drive ──
  // The same five.
  restored: plural({
    one: '{n} song restored from Drive.',
    other: '{n} songs restored from Drive.',
  }),
  restoredToStop: plural({
    one: '{n} song restored from Drive before you stopped.',
    other: '{n} songs restored from Drive before you stopped.',
  }),
  someRestored: plural({
    one: '{n} song restored from Drive, {failed}.',
    other: '{n} songs restored from Drive, {failed}.',
  }),
  someRestoredToStop: plural({
    one: '{n} song restored from Drive, {failed} before you stopped.',
    other: '{n} songs restored from Drive, {failed} before you stopped.',
  }),
  noneRestored: 'No songs could be restored from Drive.',

  // {failed} in the lines above: {n} songs could not be backed up, or
  // restored.
  failed: plural({ other: '{n} could not be' }),
} as const

export type DriveJobsMessages = typeof EN

export const DRIVE_JOBS = /* @__PURE__ */ defineCopy('i18n:drive-jobs', EN)
