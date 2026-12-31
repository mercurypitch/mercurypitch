// ============================================================
// A picture that was shared, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website draws a singer's result as a picture to send
// or to post. This is the line under its buttons once one was pressed. The
// buttons beside it are named "Share" and "Copy link": where a line names
// one, say it as the button does.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // After "Share", under the name of what came of it (ShareOutcome). The
  // device's own menu took the picture.
  shared: 'Shared!',
  // There is no such menu, so the picture was saved to the device. With it
  // goes a link: it was copied, it could not be, or there is none.
  'downloaded-link-copied':
    'Saved, and the link is copied. Paste it beside the picture.',
  linkNotCopied: 'Saved. The link did not copy here. Use Copy link for that.',
  downloaded: 'Saved. Post it anywhere.',
  // After the button that copies the picture itself (CopyOutcome).
  copied: 'Copied to clipboard!',
  unsupported: 'Copy not supported here. Use Share.',
  failed: 'Copy failed. Use Share instead.',
} as const

export type CardShareMessages = typeof EN

export const CARD_SHARE = /* @__PURE__ */ defineCopy('i18n:card-share', EN, {
  es: () => import('./card-share.messages.es'),
  de: () => import('./card-share.messages.de'),
  fr: () => import('./card-share.messages.fr'),
  it: () => import('./card-share.messages.it'),
  hr: () => import('./card-share.messages.hr'),
})
