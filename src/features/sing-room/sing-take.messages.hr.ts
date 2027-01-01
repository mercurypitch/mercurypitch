// ============================================================
// The Sing room's takes, in Croatian (hr-HR): the card after a take, and
// the list
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// A take of this room is an `izvedba`: it keeps numbers and no sound. The
// date comes in the genitive (`2. rujna 2026.`), so it may stand after `od`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingTakeMessages } from './sing-take.messages'

export const MESSAGES = registerCatalog('i18n:sing-take.hr', {
  // ── The card after a take ──
  title: 'Tvoja izvedba',
  caption: 'Pjevanje · {room} · {date}, od\u00a0{start} do\u00a0{end}',
  captionOneTime: 'Pjevanje · {room} · {when}',
  duration: 'Trajanje',
  thisSession: 'Ovo vježbanje',
  rangeTouched: 'Raspon izvedbe',
  heldWithin: 'Odstupanje od tona',
  takes: plural({
    one: '{n}\u00a0izvedba',
    few: '{n}\u00a0izvedbe',
    other: '{n}\u00a0izvedbi',
  }),
  range: '{low} do\u00a0{high}',
  cents: plural({
    one: '{n}\u00a0cent',
    few: '{n}\u00a0centa',
    other: '{n}\u00a0centi',
  }),
  sentence:
    '{duration} · {takes} · od\u00a0{low} do\u00a0{high} · odstupanje:\u00a0{cents}',
  sentenceNoRange: '{duration} · {takes} · odstupanje:\u00a0{cents}',
  history:
    'Za usporedbu, tvoja zadnja spremljena izvedba: {date}, od\u00a0{low} do\u00a0{high}, odstupanje {cents}.',
  historyNoRange:
    'Za usporedbu, tvoja zadnja spremljena izvedba: {date}, odstupanje {cents}.',
  discard: 'Odbaci',
  keep: 'Spremi',
  keepWhere: select({
    phone: 'Ako je spremiš, ostaje na ovom\u00a0telefonu.',
    iPad: 'Ako je spremiš, ostaje na ovom\u00a0iPadu.',
    tablet: 'Ako je spremiš, ostaje na ovom\u00a0tabletu.',
  }),

  // ── Your takes ──
  listTitle: 'Tvoje izvedbe',
  empty: 'Još nema spremljenih\u00a0izvedbi.',
  when: '{date} u\u00a0{time}',
  rowStats: '{duration} · {range} · odstupanje:\u00a0{cents}',
  rowSpoken: '{when}, {duration}, od {low} do {high}, odstupanje {cents}',
  rowSpokenNoRange: '{when}, {duration}, odstupanje {cents}',
  remove: 'Izbriši',
  removeTake: 'Izbriši izvedbu od {when}',
} satisfies Translation<SingTakeMessages>)
