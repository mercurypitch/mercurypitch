// ============================================================
// What an account adds with Cloud, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// gift's last day stands in parentheses, with no preposition: `fino al` would
// have to change with the number (`fino all’8 gennaio`).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KeepCloudMessages } from './keep.cloud.messages'

export const MESSAGES = registerCatalog('i18n:keep-cloud.it', {
  freeSong: '1\u00a0canzone karaoke gratuita ogni mese',
  onAccount:
    'L’abbonamento è sul tuo account. Accedi per usare le tue canzoni.',
  onPhone: 'Il tuo abbonamento è\u00a0attivo. Accedi per usare le tue canzoni.',
  freeSongEmail: 'La canzone gratuita è tua una volta confermata l’email.',
  gift: 'Regalo di lancio per i nuovi account: {songs}',
  giftUntil:
    'Regalo di lancio per i nuovi account: {songs} (ultimo giorno {day})',
  giftSongs: plural({
    one: '{n}\u00a0canzone in più',
    many: '{n}\u00a0di canzoni in più',
    other: '{n}\u00a0canzoni in più',
  }),
} satisfies Translation<KeepCloudMessages>)
