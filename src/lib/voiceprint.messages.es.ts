// ============================================================
// A voiceprint: its readings, its picture and its link, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.9). The two notes keep their `De`, as on the app's Progress page.
// The line of changes leaves it out ("rango 24 a 26 semitonos"): with it in
// each piece, the longest line is one letter wider than the picture.
// `yourTwin` and `typeRange` are set letter by letter at their plain spaces,
// so neither has a no-break space.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { VoiceprintMessages } from './voiceprint.messages'

export const MESSAGES = registerCatalog('i18n:voiceprint.es', {
  // ── The readings ──
  reading: select({
    range: 'Rango',
    accuracy: 'Precisión',
    steadiness: 'Estabilidad',
  }),
  notes: 'De {low} a {high}',

  // ── Painted on the picture ──
  spans: plural({
    one: 'Rango · {n} semitono',
    many: 'Rango · {n} de semitonos',
    other: 'Rango · {n} semitonos',
  }),
  scoreIs: select({
    accuracy: 'Precisión {score}',
    steadiness: 'Estabilidad {score}',
  }),
  bassBaritone: 'Bajo-barítono',
  like: 'como {singer}',
  yourTwin: 'tu voz gemela',
  typeRange: 'rango de {type}',

  // ── What changed since the last time ──
  since: 'Desde el {date}: {changes}',
  sameAsLast: 'Hoy, resultados parecidos a los del {date}',
  spanMoved: plural({
    one: 'rango {before} a {n} semitono',
    many: 'rango {before} a {n} de semitonos',
    other: 'rango {before} a {n} semitonos',
  }),
  scoreMoved: select({
    accuracy: 'precisión {before} a {now}',
    steadiness: 'estabilidad {before} a {now}',
  }),
  similar: select({
    span: 'rango parecido',
    accuracy: 'precisión parecida',
    steadiness: 'estabilidad parecida',
  }),

  // ── Sending it ──
  title: 'Mi huella vocal',
  mapped: 'Así es mi voz: {link}',
  isMyTwin: '{singer} es mi voz gemela: {link}',
  linkCopied: 'Enlace copiado. Pégalo donde quieras y se verá tu\u00a0tarjeta.',
  twinLinkCopied:
    'Enlace copiado. Pégalo donde quieras y se verá tu voz\u00a0gemela.',
  linkNotCopied: 'Aquí no se ha podido copiar el enlace.',
} satisfies Translation<VoiceprintMessages>)
