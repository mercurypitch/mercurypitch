// ============================================================
// Room noise, in Italian (it-IT): how much of the room the app ignores
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). The
// room here is `un posto`: `una stanza` is one of the app's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { RoomNoiseMessages } from './room-noise.messages'

export const MESSAGES = registerCatalog('i18n:room-noise.it', {
  caption: 'Quanto rumore di fondo ignorare.',
  group: 'Rumore di fondo',
  quietLine: 'Un posto silenzioso: passano anche le note più\u00a0leggere',
  homeLine: 'La maggior parte dei posti',
  noisyLine:
    'Un posto rumoroso: l’app ignora più rumore, ma anche una parte della tua\u00a0voce',
  setByHand: 'Impostazione manuale',
} satisfies Translation<RoomNoiseMessages>)
