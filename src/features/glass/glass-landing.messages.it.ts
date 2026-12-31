// ============================================================
// Break glass with your voice, the first page, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). The glass is `il vetro`, also where the English calls it a
// mirror: Voice Mirror is another page. `Rompi il vetro` is what stands on
// every fire alarm. The last line of the third step is the proverb, and gives
// nobody a gender.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { GlassLandingMessages } from './glass-landing.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-landing.it',
  {
    name: 'Glass',
    title: 'Rompi il\u00a0vetro con\u00a0la\u00a0voce',
    lead: 'Questo vetro risuona su una delle note più acute della {your} estensione. Centra la nota, tienila, e la risonanza cresce finché il vetro non cede. Si incrina e si rompe secondo le vere leggi della fisica, in tempo reale nel\u00a0tuo\u00a0browser.',
    your: 'tua',
    start: 'Inizia a cantare',
    how: 'Come funziona',
    trust:
      'Il tuo audio resta sempre su questo dispositivo. Le registrazioni si fanno sul dispositivo e scompaiono quando lasci la pagina, a meno che tu non ne conservi una esplicitamente, con “Conserva”, nella cronologia locale della tua voce.',

    // ── How it works, in three steps ──
    glideTitle: 'Calibra',
    glideHow:
      'Fai scivolare la voce dal grave all’acuto, come una sirena. Il vetro si regola da solo, appena sotto la tua nota più acuta.',
    hearTitle: 'Canta, poi riascoltati',
    hearHow:
      'La tua voce danza nel vetro mentre cerchi la linea dorata. Dopo ogni prova la riascolti. L’esercizio è proprio questo: abituarti alla tua\u00a0voce.',
    shatterTitle: 'Manda in frantumi il\u00a0vetro',
    shatterHow:
      'Ogni volta che ci vai vicino, nel vetro resta una crepa vera. Tieni la nota, e il vetro esplode in cento schegge. Chi\u00a0la\u00a0dura la\u00a0vince.',
    back: 'Indietro',
  } satisfies Translation<GlassLandingMessages>,
  { sameAsEnglish: ['name'] },
)
