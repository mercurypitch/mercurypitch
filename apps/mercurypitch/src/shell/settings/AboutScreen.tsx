// ============================================================
// AboutScreen — the app's own About
// ============================================================
//
// S6 step 9 (8b). The mark, the name, the version with its build, the two
// policies and the web page for deleting an account, a way to write to us,
// Licenses and credits (W10), then the privacy line. The web's About carries
// a GitHub link, a third-party badge loaded from another site and pills for
// rooms the app does not have (audit D3 to D7); those stay on the web.

import type { JSX } from 'solid-js'
import { createSignal, onCleanup, onMount } from 'solid-js'
import { CONTACT_FORM_URL } from '@/lib/contact-links'
import { DELETE_ACCOUNT_URL, PRIVACY_URL, TERMS_URL } from '@/lib/legal-links'
import { DocIcon, LicensesIcon, LockIcon, MailIcon, ShieldIcon, TrashIcon, } from '../icons'
import { pushScreen } from '../run-shell-store'
import { loadDeviceFacts } from './device-facts'
import { SettingsGroup, SettingsLinkRow, SettingsRow } from './SettingsList'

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
        <strong class="mp-about__name">MercuryPitch</strong>
        <span class="mp-about__version">
          {version() === null
            ? 'Version not available'
            : `Version ${version()}`}
        </span>
      </div>
      <SettingsGroup>
        <SettingsLinkRow
          id="about-privacy"
          icon={<ShieldIcon />}
          label="Privacy policy"
          href={PRIVACY_URL}
        />
        <SettingsLinkRow
          id="about-terms"
          icon={<DocIcon />}
          label="Terms of use"
          href={TERMS_URL}
        />
        {/* Beside the policies because it answers the question they raise:
            how to have all of it erased, even without the app. The deletion
            itself stays in Settings > Account. */}
        <SettingsLinkRow
          id="about-delete-account"
          icon={<TrashIcon />}
          label="Account deletion"
          href={DELETE_ACCOUNT_URL}
        />
        <SettingsLinkRow
          id="about-contact"
          icon={<MailIcon />}
          label="Contact us"
          href={CONTACT_FORM_URL}
        />
        {/* W10: what the app ships from other people, read only when this
            opens (LicensesScreen). The one row here that stays in the app. */}
        <SettingsRow
          id="about-licenses"
          icon={<LicensesIcon />}
          label="Licenses and credits"
          onPress={() => pushScreen('licenses')}
        />
      </SettingsGroup>
      <p class="mp-set__privacy">
        <LockIcon size={14} /> Only you can hear you.
      </p>
    </div>
  )
}
