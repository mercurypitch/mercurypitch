// ============================================================
// The Sing room's takes, in Italian (it-IT): the card after a take, and the list
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// count of takes stands after a colon, or over its label, so it is a bare
// number in all its forms. A date takes no article (`l’8 marzo`, `il 7
// marzo`), so it stands in parentheses or behind a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingTakeMessages } from './sing-take.messages'

export const MESSAGES = registerCatalog('i18n:sing-take.it', {
  // ── The card after a take ──
  title: 'La tua esecuzione',
  caption: 'Canto · {room} · {date},\u00a0{start}-\u2060{end}',
  captionOneTime: 'Canto · {room} · {when}',
  duration: 'Durata',
  thisSession: 'In questa sessione',
  rangeTouched: 'Estensione coperta',
  // `Scarto` alone would read as one word with the button `Scarta` under it.
  heldWithin: 'Scarto dalla nota',
  takes: plural({ one: '{n}', many: '{n}', other: '{n}' }),
  range: '{low}-\u2060{high}',
  cents: plural({
    one: '{n}\u00a0cent',
    many: '{n}\u00a0di\u00a0cent',
    other: '{n}\u00a0cent',
  }),
  sentence:
    '{duration} · Esecuzioni:\u00a0{takes} · da\u00a0{low} a\u00a0{high} · note tenute entro\u00a0{cents}',
  sentenceNoRange:
    '{duration} · Esecuzioni:\u00a0{takes} · note tenute entro\u00a0{cents}',
  history:
    'Per confronto, la tua ultima esecuzione conservata ({date}): da\u00a0{low} a\u00a0{high}, note tenute entro\u00a0{cents}.',
  historyNoRange:
    'Per confronto, la tua ultima esecuzione conservata ({date}): note tenute entro\u00a0{cents}.',
  discard: 'Scarta',
  keep: 'Conserva',
  keepWhere: select({
    phone: 'Se la conservi, resta su\u00a0questo\u00a0telefono.',
    iPad: 'Se la conservi, resta su\u00a0questo\u00a0iPad.',
    tablet: 'Se la conservi, resta su\u00a0questo\u00a0tablet.',
  }),

  // ── Your takes ──
  listTitle: 'Le tue esecuzioni',
  empty: 'Ancora nessuna esecuzione\u00a0conservata.',
  when: '{date}, {time}',
  rowStats: '{duration} · {range} · scarto:\u00a0{cents}',
  rowSpoken: '{when}, {duration}, da {low} a {high}, note tenute entro {cents}',
  rowSpokenNoRange: '{when}, {duration}, note tenute entro {cents}',
  // The take is gone from the device: `Rimuovi` is for what stays elsewhere.
  remove: 'Elimina',
  removeTake: 'Elimina l’esecuzione: {when}',
} satisfies Translation<SingTakeMessages>)
