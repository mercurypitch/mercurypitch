// ============================================================
// PageLanguages: the place of the row "Language" on a page that has one
// ============================================================
//
// A page has the row where it offers more than English
// (src/lib/i18n/page-languages.ts): a small page under its legal links
// (LegalLinks.tsx), the app in Settings under a heading (LanguageSetting.tsx)
// and not under the links there. Whoever draws this asks `PAGES_IN_LANGUAGES`
// first and nothing else, which folds: a condition that calls something would
// stay, and with it the row, in a website that is English alone.
//
// The row (LanguageRow.tsx) is a file of its own with all of its words, asked
// for once its place is drawn, as most visitors never touch it.

import type { Component, JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { pageHere, pageLocales } from '@/lib/i18n/page-language'
import type { LanguageRowProps } from './LanguageRow'

/**
 * The row's place, which has a height before the row is there, so what stands
 * around it stays where it is: a line's in the foot of a page, and in Settings
 * the heading's and two lines'. A phone's third line comes with the row.
 */
export function LanguageRowPlace(props: LanguageRowProps): JSX.Element {
  const [row, setRow] = createSignal<Component<LanguageRowProps>>()
  void import('./LanguageRow').then(
    ({ LanguageRow }) => setRow(() => LanguageRow),
    // The page is whole without it, in the language it shows.
    () => undefined,
  )
  return (
    <div
      style={{
        width: '100%',
        'min-height': props.heading === undefined ? '44px' : '141px',
      }}
    >
      <Dynamic component={row()} heading={props.heading} />
    </div>
  )
}

/** The row in the foot of a small page. The app has it in Settings. */
export function PageLanguages(): JSX.Element {
  if (pageLocales().length < 2 || pageHere() === 'app') return null
  return <LanguageRowPlace />
}
