// ============================================================
// Pulse's words, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Its faculty is `Ritmo` already, so what it trains is the `dictado`: the
// singer gives back the rhythm that was heard.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PulseDrillMessages } from './pulse-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pulse-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dictado',
  description:
    'Cuatro clics marcan la entrada y suena un compás de golpes. Después la app te espera: no suena nada hasta tu primer toque (en la pantalla o con la tecla Espacio), que es el primer golpe, llegue cuando llegue. Desde ahí el pulso te acompaña y el compás se llena de izquierda a derecha. Toca el resto del ritmo al mismo tempo, cada golpe en orden y ninguno de más. La lectura es la subdivisión más fina a la que llegas: negras, corcheas, tresillos o semicorcheas.',

  // ── Before the first call ──
  prompt: 'Un compás de golpes y, después, uno tuyo. Repite el ritmo.',
  calls: plural({
    one: '{n} ritmo',
    many: '{n} de ritmos',
    other: '{n} ritmos',
  }),

  // ── On the pad, while a call sounds and after its verdict ──
  padListen: 'Escucha',
  padTheCall: 'el ritmo',
  padNextCall: 'ya viene el siguiente',
} satisfies Translation<PulseDrillMessages>)
