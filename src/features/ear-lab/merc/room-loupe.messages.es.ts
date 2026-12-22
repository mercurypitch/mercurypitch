// ============================================================
// The loupe, Hairline's instrument, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomLoupeMessages } from './room-loupe.messages'

export const MESSAGES = registerCatalog('i18n:ear-room-loupe.es', {
  // `El primero, más agudo` is 151 px of 142.
  higher: select({
    first: 'El 1.º, más agudo',
    second: 'El 2.º, más agudo',
  }),

  // ── The instrument's name, to a screen reader ──
  apart: 'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap}',
  firstHigher: plural({
    one: 'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} vez; el primer sonido, más agudo',
    many: 'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} de veces; el primer sonido, más agudo',
    other:
      'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} veces; el primer sonido, más agudo',
  }),
  secondHigher: plural({
    one: 'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} vez; el segundo sonido, más agudo',
    many: 'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} de veces; el segundo sonido, más agudo',
    other:
      'Una escala vertical bajo una lupa: dos líneas finas, separadas {gap} y aumentadas {n} veces; el segundo sonido, más agudo',
  }),
} satisfies Translation<RoomLoupeMessages>)
