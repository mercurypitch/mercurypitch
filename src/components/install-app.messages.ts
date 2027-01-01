// ============================================================
// Installing the website as an app, the messages
// ============================================================
//
// TRANSLATOR NOTE. A browser can put the website on a device's own screen,
// like an app. Where it offers that, a small button stands in the page's
// header and in Settings. On an iPhone or an iPad only Safari can, from its
// Share menu, and Settings says how.
//
// MercuryPitch, Safari, iPhone and iPad are names.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // On the button. In a narrow window only its picture is left.
  install: 'Install app',
  // Its tip, and its name to a screen reader.
  name: 'Install MercuryPitch as an app',
  // "Share" and "Add to Home Screen" as Safari itself writes them in the
  // language.
  iosHint:
    'On iPhone and iPad, open the Share menu in Safari and choose Add to Home Screen.',
} as const

export type InstallAppMessages = typeof EN

/**
 * The longest text the tight slot holds, measured in the web build:
 *
 *   install    226 px of Inter 600 at 13.6 px (6.64 px a character), in
 *              Settings at 320 px, where it never wraps. The header has more
 */
const BUDGETS = {
  install: 34,
} as const

export const INSTALL_APP = /* @__PURE__ */ defineCopy(
  'i18n:install-app',
  EN,
  {
    es: () => import('./install-app.messages.es'),
    de: () => import('./install-app.messages.de'),
    fr: () => import('./install-app.messages.fr'),
    it: () => import('./install-app.messages.it'),
    hr: () => import('./install-app.messages.hr'),
  },
  { budgets: BUDGETS },
)
