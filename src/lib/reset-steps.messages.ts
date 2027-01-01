// ============================================================
// Starting over, step by step, the messages
// ============================================================
//
// TRANSLATOR NOTE. At the end of Settings a singer can clear the settings, the
// songs, or everything. It cannot be taken back and takes a while. So once the
// question is answered, its window says over a bar what is being cleared now,
// one line after the other. Each ends in the sign for what still goes on.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Everything the app keeps is in one place on the device, the database,
  // and is closed before it goes.
  close: 'Closing the database…',
  songs: 'Deleting stored songs, stems, projects, and takes…',
  // What the app loaded to take a song apart: it loads it again when needed.
  models: 'Deleting cached models…',
  // The settings alone, or with them who is signed in.
  settings: 'Clearing settings and practice history…',
  settingsAndSignIn: 'Clearing settings and sign-in…',
  // Two things that let the website open without a network.
  files: 'Clearing cached app files…',
  worker: 'Removing the offline worker…',
} as const

export type ResetStepsMessages = typeof EN

export const RESET_STEP = /* @__PURE__ */ defineCopy('i18n:reset-steps', EN)
