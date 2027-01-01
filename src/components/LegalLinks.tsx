// ============================================================
// LegalLinks: the in-app legal row
// ============================================================
//
// One row for every place the app lists its legal documents: Privacy, Terms
// and Imprint, then Cookie settings. The entry documents carry the same three
// links as raw HTML (LEGAL_DOCUMENT_LINKS, render-entry-page.ts), but that
// prelude hides itself once the app boots, so the booted app needs this.
//
// Cookie settings shows only where the page mounted the consent banner
// (canReopenConsent): a button that opens nothing is worse than no button.
//
// What a new account accepts (SignUpLegalLine.tsx) is a file of its own: the
// pages that open with this row do not load it before somebody signs in.
//
// Under the links stand the languages of a page that offers more than English
// (PageLanguages.tsx). The app has them in Settings. A choice there loads the
// page again, so the row stands where that loses nothing: a page leaves it out
// while somebody sings or looks at a result that is kept nowhere.

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { canReopenConsent, openConsentSettings } from '@/lib/consent'
import { PAGES_IN_LANGUAGES } from '@/lib/i18n/page-language'
import { IMPRINT_URL, PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { LEGAL_LINKS } from './legal-links.messages'
import styles from './LegalLinks.module.css'
import { PageLanguages } from './PageLanguages'

// The sign-in windows know the line from here.
export { SignUpLegalLine } from './SignUpLegalLine'

/** The documents of LEGAL_DOCUMENT_LINKS (lib/legal-links.ts), in its order,
 *  each under its message's name. */
const DOCUMENTS = [
  { name: 'privacy', href: PRIVACY_URL },
  { name: 'terms', href: TERMS_URL },
  { name: 'imprint', href: IMPRINT_URL },
] as const

export interface LegalLinksProps {
  /** Extra class for the row, so a host can place it. */
  class?: string
  /** False leaves out the page's languages, where a new load would lose
   *  what is on the screen. */
  languages?: boolean
}

export function LegalLinks(props: LegalLinksProps): JSX.Element {
  return (
    <nav
      class={`${styles.row} ${props.class ?? ''}`}
      aria-label={LEGAL_LINKS.name}
      data-testid="legal-links"
    >
      <For each={DOCUMENTS}>
        {(document) => (
          <a
            class={styles.item}
            href={document.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {LEGAL_LINKS[document.name]}
          </a>
        )}
      </For>
      <Show when={canReopenConsent()}>
        <button
          type="button"
          class={styles.item}
          data-testid="legal-cookie-settings"
          onClick={() => openConsentSettings()}
        >
          {LEGAL_LINKS.cookies}
        </button>
      </Show>
      {PAGES_IN_LANGUAGES && (
        <Show when={props.languages !== false}>
          <PageLanguages />
        </Show>
      )}
    </nav>
  )
}
