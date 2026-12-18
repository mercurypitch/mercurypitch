// ============================================================
// LanguagePreview: the Developer screen's Language section
// ============================================================
//
// A test build's way to every language it carries: "Match this phone",
// each language the build offers (one still being translated among them),
// and the pseudo-language, which only this section offers. A choice here is
// the same choice the Language screen in Settings makes, so the app is
// drawn again in it, and "Match this phone" goes back. A build whose
// Settings has no Language row (English and the pseudo-language alone)
// reaches the pseudo-language here all the same.
//
// Under the choices, what the phone and its web view each say their
// language is. "Match this phone" asks the device plugin; whether the
// plugin answers with the phone's language inside a web view whose app
// declares English alone is a check on a real phone, and these two lines
// are what a tester reads for it.
//
// Only where the Developer screen is: DeveloperScreen.tsx draws it, and that
// screen is reached through a lazy import behind the console flag, so a
// store build carries neither.

import { Capacitor } from '@capacitor/core'
import type { JSX } from 'solid-js'
import { createSignal, Index, onMount } from 'solid-js'
import type { Locale } from '@/lib/i18n/locale'
import { PSEUDO_LOCALE, SHIPPED_LOCALES } from '@/lib/i18n/locale'
import { choiceInForce, followedLocale } from '@/stores/locale-store'
import { nativeLanguageTag, webViewLanguages, } from '../infrastructure/device-language'
import { chooseLanguage, phoneLocale } from './app-language'
import type { LanguageRow } from './settings/language-choices'
import { languageName, languageRows } from './settings/language-choices'
import { focusChosenRow } from './settings/LanguageScreen'
import { SettingsChoice, SettingsGroup, SettingsRow, } from './settings/SettingsList'

/** What the pseudo-language is, on its row. */
const PSEUDO_SAYS =
  'English, accented and about a third longer, in brackets. Text without brackets was never moved onto the language layer.'

export function LanguagePreview(): JSX.Element {
  let list: HTMLDivElement | undefined
  const [phone, setPhone] = createSignal<Locale>(followedLocale([]))
  // Undefined until the plugin answers; null where it would not.
  const [tag, setTag] = createSignal<string | null | undefined>(undefined)
  onMount(() => {
    focusChosenRow(list)
    void phoneLocale().then(setPhone)
    void nativeLanguageTag().then(setTag)
  })

  const tagSays = (): string => {
    if (!Capacitor.isNativePlatform()) return 'Not on a phone'
    const said = tag()
    if (said === undefined) return 'Asking'
    return said ?? 'No answer: the plugin failed (see the console)'
  }

  const rows = (): LanguageRow[] => {
    const offered = languageRows(phone())
    if (!SHIPPED_LOCALES.includes(PSEUDO_LOCALE)) return offered
    return [
      ...offered,
      {
        id: PSEUDO_LOCALE,
        label: languageName(PSEUDO_LOCALE),
        sub: PSEUDO_SAYS,
      },
    ]
  }

  return (
    <>
      <div
        ref={list}
        class="mp-set-list"
        role="radiogroup"
        aria-label="Language preview"
      >
        <Index each={rows()}>
          {(row) => (
            <SettingsChoice
              id={row().id}
              label={row().label}
              sub={row().sub}
              checked={choiceInForce() === row().id}
              onChoose={() => {
                void chooseLanguage(row().id)
              }}
            />
          )}
        </Index>
      </div>
      <SettingsGroup title="What the phone says">
        <SettingsRow
          id="language-device-tag"
          label="Device.getLanguageTag()"
          value={tagSays()}
        />
        <SettingsRow
          id="language-web-view"
          label="navigator.languages"
          value={webViewLanguages().join(', ')}
        />
      </SettingsGroup>
    </>
  )
}
