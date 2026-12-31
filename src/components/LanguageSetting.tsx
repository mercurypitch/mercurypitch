// ============================================================
// LanguageSetting: the app's language, in Settings under Display
// ============================================================
//
// Only where the app offers another language than English
// (src/lib/i18n/page-languages.ts): there is nothing to choose otherwise. The
// title is the row's own name and comes with it, in its late file, so this one
// reads no messages.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { pageLocales } from '@/lib/i18n/page-language'
import { LanguageRowPlace } from './PageLanguages'
import styles from './SettingsPanel.module.css'

export function LanguageSetting(): JSX.Element {
  return (
    <Show when={pageLocales().length > 1}>
      <div class={styles.settingsSection}>
        <LanguageRowPlace
          heading={(name) => (
            <>
              <h3 class={styles.settingsSectionTitle}>{name}</h3>
              <div class={styles.settingsDivider} />
            </>
          )}
        />
      </div>
    </Show>
  )
}
