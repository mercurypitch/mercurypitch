// ============================================================
// Break glass with your voice, the first page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). The glass is `das Glas`, also where the English calls it a
// mirror: Voice Mirror is another page. `Auch knapp daneben` turns a saying
// round that everybody knows, `Knapp daneben ist auch vorbei`: here a near
// miss counts. To break the glass by singing is `zersingen`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassLandingMessages } from './glass-landing.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-landing.de',
  {
    name: 'Glass',
    title: 'Zerbrich Glas mit deiner\u00a0Stimme',
    lead: 'Dieses Glas schwingt bei einem Ton weit oben in {your} Stimmumfang. Triff ihn, halte ihn, und die Resonanz wächst, bis das Glas nachgibt. Die Risse folgen echter Physik, live in deinem\u00a0Browser.',
    your: 'deinem',
    start: 'Singen starten',
    how: 'So funktioniert es',
    trust:
      'Deine Audiodaten bleiben immer auf diesem Gerät. Aufgenommen wird auf dem Gerät, und wenn du gehst, sind die Aufnahmen weg, außer du behältst eine ausdrücklich mit „Behalten“ im lokalen Verlauf deiner Aufnahmen.',

    // ── How it works, in three steps ──
    glideTitle: 'Kalibrieren',
    glideHow:
      'Gleite mit der Stimme von tief nach hoch, wie eine Sirene. Das Glas stimmt sich auf einen Ton knapp unter deinem höchsten ein.',
    hearTitle: 'Singen, dann anhören',
    hearHow:
      'Deine Stimme tanzt im Glas, während du die goldene Linie ansteuerst. Nach jeder Runde hörst du die Aufnahme. Dich an deine eigene Stimme zu gewöhnen, ist die\u00a0Übung.',
    shatterTitle: 'Zersingen',
    shatterHow:
      'Auch ein Ton knapp daneben hinterlässt einen echten Riss. Halte den Ton, und das Glas zerspringt in hundert Scherben. Wer dranbleibt, gewinnt\u00a0immer.',
    back: 'Zurück',
  } satisfies Translation<GlassLandingMessages>,
  { sameAsEnglish: ['name'] },
)
