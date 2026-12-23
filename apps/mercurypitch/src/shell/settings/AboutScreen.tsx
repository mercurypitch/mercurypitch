// ============================================================
// AboutScreen — the app's own About
// ============================================================
//
// S6 step 9 (8b). The mark, the name, the version with its build (and on a
// test build the server it talks to, so nobody takes it for the store's), the
// two policies and the web page for deleting an account, a way to write to us,
// Licenses and credits (W10), then the privacy line. The web's About carries
// a GitHub link, a third-party badge loaded from another site and pills for
// rooms the app does not have (audit D3 to D7); those stay on the web.

import type { JSX } from 'solid-js'
import { createSignal, onCleanup, onMount } from 'solid-js'
import { CONTACT_FORM_URL } from '@/lib/contact-links'
import { API_BASE_URL } from '@/lib/defaults'
import { DELETE_ACCOUNT_URL, PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { DocIcon, LicensesIcon, LockIcon, MailIcon, ShieldIcon, TrashIcon, } from '../icons'
import { testBuildLine } from '../more-lines'
import { pushScreen } from '../run-shell-store'
import { ABOUT } from './about.messages'
import { loadDeviceFacts } from './device-facts'
import { SETTINGS } from './settings.messages'
import { SettingsGroup, SettingsLinkRow, SettingsRow } from './SettingsList'

/**
 * A build for testing, never the store's. A constant of the module, as the
 * More sheet's Developer row has it: read straight in the JSX, Solid wraps the
 * condition in a function, and the store build then keeps the words it never
 * shows.
 */
const TEST_BUILD = import.meta.env.VITE_PORTABLE_CONSOLE === 'true'

export function AboutScreen(): JSX.Element {
  const [version, setVersion] = createSignal<string | null>(null)
  let live = true
  onCleanup(() => {
    live = false
  })

  onMount(() => {
    void loadDeviceFacts().then((read) => {
      if (live) setVersion(read.version)
    })
  })

  return (
    <div class="mp-set" data-testid="about-screen">
      <div class="mp-about">
        <img class="mp-about__mark" src="/brand-mark.svg" alt="" />
        <strong class="mp-about__name">{ABOUT.name}</strong>
        <span class="mp-about__version">
          {version() === null
            ? ABOUT.versionUnread
            : ABOUT.version({ version: version() ?? '' })}
        </span>
        {/* A ternary, not a Show: the constant folds, so the store build
            carries neither the line nor the servers' names
            (scripts/assert-no-portable-console.mjs). In English, for the
            people who test. */}
        {TEST_BUILD ? (
          <span class="mp-set-chip" data-testid="about-test-build">
            {testBuildLine(API_BASE_URL)}
          </span>
        ) : null}
      </div>
      <SettingsGroup>
        <SettingsLinkRow
          id="about-privacy"
          icon={<ShieldIcon />}
          label={ABOUT.privacyPolicy}
          href={PRIVACY_URL}
        />
        <SettingsLinkRow
          id="about-terms"
          icon={<DocIcon />}
          label={ABOUT.terms}
          href={TERMS_URL}
        />
        {/* Beside the policies because it answers the question they raise:
            how to have all of it erased, even without the app. The deletion
            itself stays in Settings > Account. */}
        <SettingsLinkRow
          id="about-delete-account"
          icon={<TrashIcon />}
          label={ABOUT.accountDeletion}
          href={DELETE_ACCOUNT_URL}
        />
        <SettingsLinkRow
          id="about-contact"
          icon={<MailIcon />}
          label={ABOUT.contact}
          href={CONTACT_FORM_URL}
        />
        {/* W10: what the app ships from other people, read only when this
            opens (LicensesScreen). The one row here that stays in the app. */}
        <SettingsRow
          id="about-licenses"
          icon={<LicensesIcon />}
          label={ABOUT.licenses}
          onPress={() => pushScreen('licenses')}
        />
      </SettingsGroup>
      <p class="mp-set__privacy">
        <LockIcon size={14} /> {SETTINGS.privacyLine}
      </p>
    </div>
  )
}
