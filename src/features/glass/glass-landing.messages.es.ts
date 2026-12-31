// ============================================================
// Break glass with your voice, the first page, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). The glass is `el cristal`, also where the English calls it a
// mirror: Voice Mirror is another page, and a `cristal` is what gives way. The
// ceiling is `tu nota más aguda`, since `techo` would be the roof of a room.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassLandingMessages } from './glass-landing.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-landing.es',
  {
    name: 'Glass',
    title: 'Rompe un\u00a0cristal con\u00a0la\u00a0voz',
    lead: 'Este cristal resuena en una de las notas más agudas de {your} rango vocal. Alcánzala y mantenla: la resonancia crece hasta que el cristal cede. Se agrieta y se rompe con física real, en directo en tu navegador.',
    your: 'tu',
    start: 'Empezar a cantar',
    how: 'Cómo funciona',
    trust:
      'Tu audio se queda siempre en este dispositivo. Las tomas se graban en el propio dispositivo y desaparecen cuando te vas, salvo las que elijas conservar con «Guardar» en el historial de voz local.',

    // ── How it works, in three steps ──
    glideTitle: 'Calibra',
    glideHow:
      'Desliza la voz de grave a agudo, como una sirena. El cristal se ajusta solo, justo por debajo de tu nota más aguda.',
    hearTitle: 'Canta y luego escúchate',
    hearHow:
      'Tu voz baila en el cristal mientras buscas la línea dorada. Al acabar cada toma, vuelves a oírla. El ejercicio es acostumbrarte a tu propia\u00a0voz.',
    shatterTitle: 'Haz añicos el cristal',
    shatterHow:
      'Cada «casi» deja una grieta de verdad. Mantén la nota y el cristal estalla en cien pedazos. La constancia siempre gana.',
    back: 'Atrás',
  } satisfies Translation<GlassLandingMessages>,
  { sameAsEnglish: ['name'] },
)
