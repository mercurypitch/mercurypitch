// ============================================================
// The way in to a party on a TV, the messages
// ============================================================
//
// TRANSLATOR NOTE. A row among the Karaoke room's options, and the title of
// the screen it opens: a karaoke party that plays on a TV, which several
// phones join. The hint stands under the row's name.
//
// Read only where the party is on (PARTY_HOST, NativeShell.tsx), so a build
// without it carries none of these words, in any language.
//
// `short` stands beside a small picture of a TV: on a button that opens the
// party, and on the strip that shows a running one, before the song's title.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  label: 'Party on a TV',
  short: 'Party',
  hint: 'One queue, a song from every phone',
} as const

export type PartyWayMessages = typeof EN

/** The row as the Karaoke room's options draw it, beside its Open button:
 *  two lines of each, and the title alone in a screen's bar. */
const BUDGETS = {
  label: 36,
  short: 9,
  hint: 60,
} as const

export const PARTY_WAY = /* @__PURE__ */ defineCopy(
  'i18n:party-way',
  EN,
  {
    es: () => import('./party-way.messages.es'),
    de: () => import('./party-way.messages.de'),
    fr: () => import('./party-way.messages.fr'),
    it: () => import('./party-way.messages.it'),
    hr: () => import('./party-way.messages.hr'),
  },
  { budgets: BUDGETS },
)
