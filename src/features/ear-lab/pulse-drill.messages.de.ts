// ============================================================
// Pulse's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Its faculty is `Rhythmus` already, so what it trains is the `Diktat`: the
// singer gives back the rhythm that was heard. A call is a `Rhythmus`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PulseDrillMessages } from './pulse-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pulse-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Diktat',
  description:
    'Vier Klicks zählen das Tempo vor, dann erklingt ein Takt Rhythmus. Danach wartet die App: Nichts klingt bis zu deinem ersten Schlag (auf dem Feld oder mit der Leertaste). Er ist der erste Schlag des Rhythmus, wann immer du ihn setzt. Von da an begleitet dich der Puls, und der Takt füllt sich von links nach rechts. Tippe den Rest im selben Tempo, jeden Schlag der Reihe nach und keinen zu viel. Der Messwert ist die feinste Unterteilung, die du schaffst: Viertel, Achtel, Triolen oder Sechzehntel.',

  // ── Before the first call ──
  prompt: 'Ein Takt Rhythmus, dann ein Takt von dir. Tippe den Rhythmus nach.',
  calls: plural({ one: '{n} Rhythmus', other: '{n} Rhythmen' }),

  // ── On the pad, while a call sounds and after its verdict ──
  padListen: 'Hör zu',
  padTheCall: 'der Rhythmus',
  padNextCall: 'gleich kommt der nächste Rhythmus',
} satisfies Translation<PulseDrillMessages>)
