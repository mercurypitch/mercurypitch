// ============================================================
// LanguageRow: the language this page is read in
// ============================================================
//
// "Match this browser" first, naming the language that gives here, then each
// language the page offers, every one in its own words (LANGUAGE_NAMES, which
// is data and is never translated). It borrows the look of the legal links,
// under which a small page has it, and comes after the page's first frame
// (PageLanguages.tsx).
//
// Buttons and not a list to open: a choice loads the page again, since much
// of what a page has drawn read its words once, and a list would do that at
// the first press of an arrow key, on the way to the language meant.
//
// The choice is this device's (src/stores/locale-store.ts), so the next page
// that offers the language opens in it as well, and one that does not stays
// whole in English.

import type { JSX } from 'solid-js'
import { For } from 'solid-js'
import type { PlannedLocale } from '@/lib/i18n/locale'
import { appLocale, intlTag, LANGUAGE_NAMES } from '@/lib/i18n/locale'
import { pageLocales, wantedPageLocale } from '@/lib/i18n/page-language'
import { choiceInForce, followedLocale, setLanguageChoice, } from '@/stores/locale-store'
import { BROWSER_LANGUAGE } from './browser-language.messages'
import { LANGUAGE } from './language.messages'
import own from './LanguageRow.module.css'
import styles from './LegalLinks.module.css'

export interface LanguageRowProps {
  /** What the app's Settings put over the row, given its name. There it starts
   *  at the side its title starts at, and is not in the middle of a foot. */
  heading?: (name: string) => JSX.Element
}

type Choice = 'device' | PlannedLocale

export function LanguageRow(props: LanguageRowProps): JSX.Element {
  // Each is whole: a page offers no other (src/lib/i18n/page-languages.ts).
  const offered = pageLocales()
  const choices: readonly Choice[] = ['device', ...offered]

  const nameOf = (choice: Choice): string => {
    if (choice !== 'device') return LANGUAGE_NAMES[choice]
    const followed = followedLocale(navigator.languages, offered, offered)
    return BROWSER_LANGUAGE.match({
      language: LANGUAGE_NAMES[intlTag(followed)],
    })
  }

  const choose = (choice: Choice): void => {
    setLanguageChoice(choice)
    if (wantedPageLocale() !== appLocale()) window.location.reload()
  }

  return (
    <>
      {props.heading?.(LANGUAGE.title)}
      <div
        class={`${styles.row} ${props.heading === undefined ? '' : own.setting}`}
        role="group"
        aria-label={LANGUAGE.title}
        data-testid="language-row"
      >
        <For each={choices}>
          {(choice) => (
            <button
              type="button"
              class={`${styles.item} ${own.choice}`}
              lang={choice === 'device' ? undefined : choice}
              aria-pressed={choice === choiceInForce(offered)}
              data-language={choice}
              onClick={() => choose(choice)}
            >
              {nameOf(choice)}
            </button>
          )}
        </For>
      </div>
    </>
  )
}
