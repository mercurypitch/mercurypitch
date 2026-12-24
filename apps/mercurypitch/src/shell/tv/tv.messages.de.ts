// ============================================================
// The TV chooser and its Settings group, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md). A
// TV with no name fills `{tv}` as `Fernseher ohne Namen`, so no line gives
// `{tv}` an article.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvMessages } from './tv.messages'

export const MESSAGES = registerCatalog('i18n:tv.de', {
  // ── The sheet ──
  title: 'Auf dem Fernseher zeigen',
  notNow: 'Nicht jetzt',
  recommended: 'Empfohlen',
  connected: select({
    phone: '{tv} ist verbunden. Dein Handy bleibt der Raum und das Mikrofon.',
    iPad: '{tv} ist verbunden. Dein iPad bleibt der Raum und das Mikrofon.',
    tablet: '{tv} ist verbunden. Dein Tablet bleibt der Raum und das Mikrofon.',
  }),
  connectedUnnamed: select({
    phone:
      'Ein Fernseher ist verbunden. Dein Handy bleibt der Raum und das Mikrofon.',
    iPad: 'Ein Fernseher ist verbunden. Dein iPad bleibt der Raum und das Mikrofon.',
    tablet:
      'Ein Fernseher ist verbunden. Dein Tablet bleibt der Raum und das Mikrofon.',
  }),
  choices: 'Was der Fernseher zeigt',
  remember: 'Für {tv} merken',
  thisTv: 'diesen Fernseher',
  keepMirroring: select({
    phone: 'Mein Handy weiter spiegeln',
    iPad: 'Mein iPad weiter spiegeln',
    tablet: 'Mein Tablet weiter spiegeln',
  }),

  // ── The choices, in the sheet and in Settings ──
  stage: 'Bühne',
  stageLine: 'Deine Tonhöhe und der Songtext',
  lyrics: 'Text',
  lyricsLine: 'Der Songtext im Vollbild',
  mirror: 'Spiegeln',
  mirrorLine: select({
    phone: 'Der Fernseher zeigt dein Handy',
    iPad: 'Der Fernseher zeigt dein iPad',
    tablet: 'Der Fernseher zeigt dein Tablet',
  }),

  // ── Settings, Karaoke ──
  group: 'Fernseher',
  noneYet: select({
    phone:
      'Wenn ein Fernseher dieses Handy spiegelt, wählst du, was er zeigt: die Bühne, den Text oder dein Handy.',
    iPad: 'Wenn ein Fernseher dieses iPad spiegelt, wählst du, was er zeigt: die Bühne, den Text oder dein iPad.',
    tablet:
      'Wenn ein Fernseher dieses Tablet spiegelt, wählst du, was er zeigt: die Bühne, den Text oder dein Tablet.',
  }),
  unnamed: 'Fernseher ohne Namen',
  forget: 'Vergessen',
  forgetTv: '{tv} vergessen',
  showsTv: '{tv}: was zu sehen ist',
} satisfies Translation<TvMessages>)
