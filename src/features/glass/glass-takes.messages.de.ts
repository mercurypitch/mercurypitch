// ============================================================
// Break glass with your voice, the takes, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). A take has its sound here, so it is an `Aufnahme`; on its
// small card there is room for its number alone, and the badge beside it names
// the pieces: `Zersungen` would be said of the recording. `Behalten` is to keep
// and kept as well, so a kept take is `gespeichert`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassTakesMessages } from './glass-takes.messages'

export const MESSAGES = registerCatalog('i18n:glass-takes.de', {
  takes: 'Deine Aufnahmen',

  // ── On a card ──
  take: 'Nr. {n}',
  shattered: 'Scherben',
  seconds: '{n}\u00a0s',
  play: select({
    play: 'Aufnahme {n} abspielen',
    pause: 'Aufnahme {n} stoppen',
  }),
  keep: select({
    idle: 'Behalten',
    saving: 'Speichern\u00a0…',
    saved: 'Gespeichert',
    error: 'Neu speichern',
  }),
  keepName: select({
    keep: 'Aufnahme {n} in „Hör dir zu“ behalten',
    kept: 'Aufnahme {n} in „Hör dir zu“ gespeichert',
    retry: 'Aufnahme {n} in „Hör dir zu“ neu speichern',
  }),
  remove: 'Aufnahme {n} löschen',
  removeHint: 'Diese Aufnahme löschen (deine Ergebnisse bleiben)',
  slowSave:
    'Es wird noch ge\u00adspeichert: Nach einem Update werden die Auf\u00adnahmen auf diesem Gerät einmal neu sortiert. Das kann eine Minute dauern. Es geht nichts verloren.',

  // ── Notices, after Keep ──
  kept: 'Die Aufnahme ist auf diesem Gerät in „Hör dir zu“ gespeichert.',
  noRoom:
    'Auf diesem Gerät hat der Browser zu wenig Speicher für die Aufnahme. Exportiere Aufnahmen oder mach Platz und versuch es dann noch mal.',
  notKept:
    'Die Aufnahme konnte nicht gespeichert werden. Bis du die Seite verlässt, ist sie noch hier: Versuch es vorher noch mal.',
} satisfies Translation<GlassTakesMessages>)
