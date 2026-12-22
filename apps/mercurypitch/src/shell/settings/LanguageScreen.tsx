// ============================================================
// LanguageScreen: follow the phone, or one language by hand
// ============================================================
//
// Built like Appearance: "Match this phone" first, naming the language that
// gives in its own words, then each language the build offers in its own
// words, a language still being translated marked so on its row. The choice
// is this device's (locale-store.ts), not the account's.
//
// A choice draws the app again in the new language (app-language.ts), and
// this screen with it: the stack is in a store, so the singer is back here,
// with the focus on the row they chose.
//
// The pseudo-language is chosen on the Developer screen, never here. Chosen
// there, it shows here as a row of its own, marked, so the screen never
// reads as if nothing were chosen. Its words are reached only beside the
// Developer screen (pseudo-row.messages.ts), so a build without one carries
// none of them.
//
// The shell reaches this screen only behind `LANGUAGE_CHOICE`, a build
// constant: a build that offers more than one language besides the
// pseudo-language, as the store build does. One that offered English alone
// would fold it out, with the Settings row that pushes it
// (ShellScreens.tsx, SettingsScreen.tsx, run-shell-store.ts `pushScreen`).

import type { JSX } from 'solid-js'
import { createSignal, Index, onMount } from 'solid-js'
import { NoteBLine } from '@/components/NoteBLine'
import type { Locale } from '@/lib/i18n/locale'
import { appLocale, PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { choiceInForce, followedLocale } from '@/stores/locale-store'
import { chooseLanguage, phoneLocale, takeChoiceFocus } from '../app-language'
import { LANGUAGE } from './language.messages'
import type { LanguageRow } from './language-choices'
import { languageName, languageRows } from './language-choices'
import { PSEUDO_ROW } from './pseudo-row.messages'
import { SettingsChoice } from './SettingsList'

/**
 * Whether this build can show the pseudo-language: beside the Developer
 * screen, or under a unit test. It folds in a store build, and the
 * pseudo-language's row and words go with it.
 */
const PSEUDO_AVAILABLE =
  import.meta.env.VITE_PORTABLE_CONSOLE === 'true' ||
  import.meta.env.MODE === 'test'

/** What the Language row in Settings says: the language shown. */
export function languageLabel(): string {
  return languageName(appLocale())
}

/**
 * Hand the focus to the row chosen before the app was drawn again, if this
 * list is where it was chosen.
 */
export function focusChosenRow(list: HTMLElement | undefined): void {
  const chosen = takeChoiceFocus()
  if (chosen === null) return
  list?.querySelector<HTMLElement>(`[data-choice="${chosen}"]`)?.focus()
}

export function LanguageScreen(): JSX.Element {
  let list: HTMLDivElement | undefined
  // English until the device answers: what an unasked device gets.
  const [phone, setPhone] = createSignal<Locale>(followedLocale([]))
  onMount(() => {
    focusChosenRow(list)
    void phoneLocale().then(setPhone)
  })

  const rows = (): LanguageRow[] => {
    const offered = languageRows(phone())
    return PSEUDO_AVAILABLE && choiceInForce() === PSEUDO_LOCALE
      ? [
          ...offered,
          { id: PSEUDO_LOCALE, label: PSEUDO_ROW.name, sub: PSEUDO_ROW.chosen },
        ]
      : offered
  }

  return (
    <div class="mp-set" data-testid="language-screen">
      <div
        ref={list}
        class="mp-set-list"
        role="radiogroup"
        aria-label={LANGUAGE.title}
      >
        {/* By place, not by row: a row's words change with the language
            and the device's answer, and the button under a finger stays. */}
        <Index each={rows()}>
          {(row) => (
            <SettingsChoice
              id={row().id}
              label={row().label}
              sub={row().sub}
              checked={choiceInForce() === row().id}
              onChoose={() => {
                const id = row().id
                if (id === PSEUDO_LOCALE) return
                void chooseLanguage(id)
              }}
            />
          )}
        </Index>
      </div>
      <NoteBLine class="mp-set__caption" />
    </div>
  )
}
