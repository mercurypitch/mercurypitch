// ============================================================
// ConsentBanner — slim, non-intrusive cookie opt-in for the Google
// Ads tag. Shown when the device clock is in the EEA / UK / CH, or names
// no place (see lib/consent.ts). Elsewhere Google's IP-based region
// defaults decide, and Settings › About › Cookie settings opens it for anyone.
//
// Mounts as its own tiny Solid root (setupConsent) so neither the
// main app nor the standalone Voice Mirror entry has to thread it
// through their trees. Styling is self-contained: it reads the app's
// theme tokens when present and falls back to a dark glass that suits
// the cosmic Mirror page.
// ============================================================

import type { Component } from 'solid-js'
import { onCleanup, onMount, Show } from 'solid-js'
import { render } from 'solid-js/web'
import type { ConsentChoice } from '@/lib/consent'
import { acceptConsent, closeConsentSettings, consentChoice, declineConsent, initConsent, isConsentActive, isConsentBannerOpen, isConsentSettingsOpen, markConsentBannerMounted, } from '@/lib/consent'
import { publishFootSpace } from '@/lib/foot-space'
import { formatDay } from '@/lib/i18n/format'
import { PAGES_IN_LANGUAGES, pageWordsPending } from '@/lib/i18n/page-language'
import { PRIVACY_URL } from '@/lib/legal-links'
import { CONSENT_BANNER } from './consent-banner.messages'
import styles from './ConsentBanner.module.css'

const ShieldIcon: Component = () => (
  <svg
    class={styles.icon}
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1.2 15.5-3.8-3.8 1.4-1.4 2.4 2.4 5-5 1.4 1.4-6.4 6.4z"
    />
  </svg>
)

const CloseIcon: Component = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path
      d="M6 6l12 12M18 6L6 18"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
  </svg>
)

/** The room the open banner takes at the foot of the window, on <html>.
 *  A page that pins its own action to the bottom (the Voice Mirror's shared
 *  link) stands it on this instead of under the banner (lib/foot-space.ts). */
export const CONSENT_SPACE_VAR = '--consent-banner-space'

const publishSpace = (el: HTMLElement): void =>
  publishFootSpace(el, CONSENT_SPACE_VAR)

/** What this browser holds, in words, over the question. */
function choiceLine(choice: ConsentChoice): string {
  if (choice.kind === 'unchosen') return CONSENT_BANNER.unchosen
  if (choice.kind === 'off') return CONSENT_BANNER.off
  const accepted = choice.kind === 'accepted'
  if (choice.on === null) {
    return accepted
      ? CONSENT_BANNER.acceptedUndated
      : CONSENT_BANNER.declinedUndated
  }
  const date = formatDay(choice.on)
  return accepted
    ? CONSENT_BANNER.accepted({ date })
    : CONSENT_BANNER.declined({ date })
}

/**
 * Open, and the page's words are there. The banner is mounted before the page
 * asks for its language, so where that is another one it waits with the page
 * (src/lib/i18n/page-language.ts), and does not ask in English first.
 */
const isShown = (): boolean =>
  isConsentBannerOpen() && !(PAGES_IN_LANGUAGES && pageWordsPending())

export const ConsentBanner: Component = () => {
  // Escape closes Cookie settings, as the landing's banner does. The first
  // ask has no close: it waits for a choice.
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && isConsentSettingsOpen()) closeConsentSettings()
  }
  onMount(() => document.addEventListener('keydown', onKey))
  onCleanup(() => document.removeEventListener('keydown', onKey))

  return (
    <Show when={isShown()}>
      <section
        ref={publishSpace}
        class={styles.banner}
        role="dialog"
        aria-label={CONSENT_BANNER.name}
        aria-live="polite"
      >
        <Show when={consentChoice()}>
          {(choice) => (
            <p class={styles.status} data-testid="consent-status">
              {choiceLine(choice())}
            </p>
          )}
        </Show>
        <Show when={isConsentSettingsOpen()}>
          <button
            type="button"
            class={styles.close}
            aria-label={CONSENT_BANNER.close}
            onClick={() => closeConsentSettings()}
          >
            <CloseIcon />
          </button>
        </Show>
        <div class={styles.copy}>
          <ShieldIcon />
          <p class={styles.text}>
            {CONSENT_BANNER.ask} <strong>{CONSENT_BANNER.onDevice}</strong>{' '}
            <a
              class={styles.link}
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {CONSENT_BANNER.privacyNotice}
            </a>
          </p>
        </div>
        <div class={styles.actions}>
          {/* One class for both: equal size, weight and contrast, so neither
              reads as the default (EDPB cookie banner taskforce). */}
          <button
            type="button"
            class={styles.choice}
            data-testid="consent-decline"
            onClick={() => declineConsent()}
          >
            {CONSENT_BANNER.decline}
          </button>
          <button
            type="button"
            class={styles.choice}
            data-testid="consent-accept"
            onClick={() => acceptConsent()}
          >
            {CONSENT_BANNER.accept}
          </button>
        </div>
      </section>
    </Show>
  )
}

const HOST_ID = 'mp-consent-root'

/**
 * Boot Consent Mode and mount the banner into its own root appended to
 * <body>. Idempotent — call once per entry point (index.tsx, mirror/main).
 * No-op unless the build ships a Google tag or is a consent preview (dev and
 * PR previews, CONSENT_PREVIEW), so test, tour and local builds add nothing
 * to the DOM.
 */
export function setupConsent(): void {
  if (typeof document === 'undefined') return
  initConsent()
  if (!isConsentActive()) return
  if (document.getElementById(HOST_ID) !== null) return
  const host = document.createElement('div')
  host.id = HOST_ID
  document.body.appendChild(host)
  render(() => <ConsentBanner />, host)
  markConsentBannerMounted()
}
