// ============================================================
// Then and now: what a week of Check-ups moved, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). A change is said with its direction and nothing else: `sube`,
// `baja`, `más`, `menos`. The picture is `la tarjeta`, so what became of it
// is feminine.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ThenAndNowMessages } from './then-and-now.messages'

export const MESSAGES = registerCatalog('i18n:then-and-now.es', {
  // ── The panel ──
  title: 'Antes y ahora',
  side: select({ then: 'Antes', now: 'Ahora' }),
  noRange: 'Sin rango claro',
  notMeasured: 'Sin medir',

  wider: plural({
    one: '{n} semitono más',
    many: '{n} de semitonos más',
    other: '{n} semitonos más',
  }),
  narrower: plural({
    one: '{n} semitono menos',
    many: '{n} de semitonos menos',
    other: '{n} semitonos menos',
  }),
  up: 'Sube {n}',
  down: 'Baja {n}',
  sameScore: 'Más o menos igual, {then} y {now}',
  sameSpan: plural({
    one: 'Más o menos igual, {then} y {n} semitono',
    many: 'Más o menos igual, {then} y {n} de semitonos',
    other: 'Más o menos igual, {then} y {n} semitonos',
  }),
  aboutTheSame: 'Más o menos igual',

  practice: plural({
    one: '{n} sesión de práctica entre medias',
    many: '{n} de sesiones de práctica entre medias',
    other: '{n} sesiones de práctica entre medias',
  }),
  thisBrowser:
    'Estos resultados son los de este navegador: si alguien más canta en él, también cuentan los\u00a0suyos.',

  share: 'Compartir la comparación',
  singAgain: 'Cantar una vez más',
  better:
    'Tu repaso semanal se queda con la mejor de tus dos últimas tomas de esta\u00a0semana.',
  delivered: select({
    shared: 'Compartida.',
    downloaded: 'Guardada como imagen.',
    failed: 'No se ha podido crear la tarjeta. Vuelve a intentarlo.',
  }),
  staysHere:
    'Tus repasos se quedan en este navegador. Con una cuenta gratis se guardan todos, en todos tus dispositivos.',
  createAccount: 'Crear una cuenta gratis',

  // ── The picture ──
  claim: 'Mi voz, antes\u00a0y\u00a0ahora',
  shareText: 'Mi voz, antes y ahora: {link}',
  scoreMoved: select({
    'accuracy-up': 'la precisión sube {n}',
    'accuracy-down': 'la precisión baja {n}',
    'steadiness-up': 'la estabilidad sube {n}',
    'steadiness-down': 'la estabilidad baja {n}',
  }),
  practiceUnder: plural({
    one: 'sesión de práctica entre medias',
    many: 'sesiones de práctica entre medias',
    other: 'sesiones de práctica entre medias',
  }),
  readingNow: select({
    range: 'rango actual',
    accuracy: 'precisión actual',
    steadiness: 'estabilidad actual',
  }),
} satisfies Translation<ThenAndNowMessages>)
