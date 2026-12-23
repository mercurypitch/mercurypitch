// ============================================================
// PrivacyGroup — Settings' switch for the anonymous counts
// ============================================================
//
// The app counts a few things to its own server under a random ID: app
// opens, sign-ups, sessions, the onboarding's steps (src/lib/funnel.ts,
// src/lib/analytics.ts). App Review 5.1.1(ii) asks for an easy way to stop
// that, so it sits on Settings itself, one tap from the list, not a screen
// further down. Off takes effect at once and stays on this phone, also when
// the phone clears the web view's storage (usage-counts-keeper.ts); the
// privacy notice names this row, in English (settings.messages.ts).

import type { JSX } from 'solid-js'
import { usageCountsOn } from '@/lib/usage-counts'
import { ShieldIcon } from '../icons'
import { SETTINGS } from './settings.messages'
import { SettingsGroup, SettingsRow } from './SettingsList'
import { SettingsSwitch } from './SettingsSwitch'
import { keepUsageCounts } from './usage-counts-keeper'

export function PrivacyGroup(): JSX.Element {
  return (
    <SettingsGroup title={SETTINGS.privacy}>
      <SettingsRow
        id="usage-counts"
        icon={<ShieldIcon />}
        label={SETTINGS.usageCounts}
        sub={SETTINGS.usageCountsLine}
        accessory={
          <SettingsSwitch
            checked={usageCountsOn()}
            label={SETTINGS.usageCounts}
            testId="usage-counts-switch"
            onChange={keepUsageCounts}
          />
        }
      />
    </SettingsGroup>
  )
}
