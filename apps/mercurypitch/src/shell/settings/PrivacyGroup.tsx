// ============================================================
// PrivacyGroup — Settings' switch for the anonymous counts
// ============================================================
//
// The app counts a few things to its own server under a random id: app
// opens, sign-ups, sessions, the onboarding's steps (src/lib/funnel.ts,
// src/lib/analytics.ts). App Review 5.1.1(ii) asks for an easy way to stop
// that, so it sits on Settings itself, one tap from the list, not a screen
// further down. Off takes effect at once and stays on this phone
// (src/lib/usage-counts.ts); the privacy notice names this row.

import type { JSX } from 'solid-js'
import { setUsageCountsOn, usageCountsOn } from '@/lib/usage-counts'
import { ShieldIcon } from '../icons'
import { SettingsGroup, SettingsRow } from './SettingsList'
import { SettingsSwitch } from './SettingsSwitch'

/** The row's words: the privacy notice quotes the label. */
export const USAGE_COUNTS_ROW = {
  label: 'Share anonymous counts',
  sub: 'Counts app opens, sign-ups, sessions and the steps you reach, under a random id. Never your name or your voice.',
} as const

export function PrivacyGroup(): JSX.Element {
  return (
    <SettingsGroup title="Privacy">
      <SettingsRow
        id="usage-counts"
        icon={<ShieldIcon />}
        label={USAGE_COUNTS_ROW.label}
        sub={USAGE_COUNTS_ROW.sub}
        accessory={
          <SettingsSwitch
            checked={usageCountsOn()}
            label={USAGE_COUNTS_ROW.label}
            testId="usage-counts-switch"
            onChange={setUsageCountsOn}
          />
        }
      />
    </SettingsGroup>
  )
}
