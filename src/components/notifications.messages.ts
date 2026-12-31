// ============================================================
// The notices in the corner of a page, the messages
// ============================================================
//
// TRANSLATOR NOTE. The website says small things in a corner of the page:
// that something was saved, that something failed. The notices bring their own
// words; these two are what a screen reader says around them.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The corner's name.
  name: 'Notifications',
  // The cross on each notice.
  dismiss: 'Dismiss notification',
} as const

export type NotificationsMessages = typeof EN

export const NOTIFICATIONS = /* @__PURE__ */ defineCopy(
  'i18n:notifications',
  EN,
  {
    es: () => import('./notifications.messages.es'),
    de: () => import('./notifications.messages.de'),
    fr: () => import('./notifications.messages.fr'),
    it: () => import('./notifications.messages.it'),
    hr: () => import('./notifications.messages.hr'),
  },
)
