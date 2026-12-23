// ============================================================
// Pulse and The Chart: the words the two rhythm drills share, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// An onset of the rhythm is a `golpe`, and what the singer answers with a
// `toque`: `2 golpes sin tocar, 1 toque de más`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RhythmDrillsMessages } from './rhythm-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-rhythm-drills.es', {
  // ── The singer's bar, said over the stage ──
  yours: 'Tu turno. El compás empieza con tu primer toque.',
  tapping: plural({
    one: 'Llevas {n} toque.',
    many: 'Llevas {n} de toques.',
    other: 'Llevas {n} toques.',
  }),
  beatOf: plural({
    one: 'Tiempo {beat} de {n}',
    many: 'Tiempo {beat} de {n}',
    other: 'Tiempo {beat} de {n}',
  }),

  // ── The verdict, said over the stage ──
  clean: 'Sin fallos. Cada golpe, en su sitio.',
  noTake: 'Sin toma. El compás ha pasado sin un solo toque.',
  missedOnly: plural({
    one: 'Casi: {n} golpe sin tocar.',
    many: 'Casi: {n} de golpes sin tocar.',
    other: 'Casi: {n} golpes sin tocar.',
  }),
  extraOnly: plural({
    one: 'Casi: {n} toque de más.',
    many: 'Casi: {n} de toques de más.',
    other: 'Casi: {n} toques de más.',
  }),
  missedAndExtra: 'Casi: {missed} y {extra}.',
  onsetsMissed: plural({
    one: '{n} golpe sin tocar',
    many: '{n} de golpes sin tocar',
    other: '{n} golpes sin tocar',
  }),
  extraTaps: plural({
    one: '{n} toque de más',
    many: '{n} de toques de más',
    other: '{n} toques de más',
  }),

  // ── On the pad ──
  padTap: 'Toca',
  padClean: 'Sin fallos',
  padNotQuite: 'Casi',
  padCountIn: 'cuenta de entrada',
  padFirstTap: 'empieza con tu primer toque',
  keySpace: 'Espacio',

  // ── Over the stage, after the round ──
  tempo: '{n}\u00a0BPM',

  // ── Under the pad that begins a run ──
  anchorNote:
    'Tu primer toque fija el compás, así que un retraso constante se anula solo.',
  roundTrip: 'A cada toque se le restan los {ms}\u00a0ms de ida y vuelta.',

  // ── The plate's small print ──
  clears: 'Llegas a {value}',
  rawTaps: 'Toques sin corregir, con la latencia sin medir',
} satisfies Translation<RhythmDrillsMessages>)
