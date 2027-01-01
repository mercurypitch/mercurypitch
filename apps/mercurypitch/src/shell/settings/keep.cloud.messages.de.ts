// ============================================================
// The Keep sheet with Cloud, in German (de-DE): the free song, the gift
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KeepCloudMessages } from './keep.cloud.messages'

export const MESSAGES = registerCatalog('i18n:keep-cloud.de', {
  freeSong: 'Jeden Monat 1\u00a0kostenloser Karaoke-Song',
  onAccount:
    'Dein Abo gehört zu deinem Konto. Melde dich an, um deine Songs zu nutzen.',
  onPhone: 'Dein Abo ist aktiv. Melde dich an, um deine Songs zu nutzen.',
  freeSongEmail:
    'Den kostenlosen Song bekommst du, sobald deine E-\u2060Mail-Adresse bestätigt ist.',
  gift: 'Geschenk zum Start für neue Konten: {songs}',
  giftUntil: 'Geschenk zum Start für neue Konten: {songs}, bis zum {day}',
  giftSongs: plural({
    one: '{n} weiterer Song',
    other: '{n} weitere Songs',
  }),
} satisfies Translation<KeepCloudMessages>)
