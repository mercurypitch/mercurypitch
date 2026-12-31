// ============================================================
// Break glass with your voice, the takes, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). A take has its sound here, so it is a `registrazione`, and on
// its small card there is room for its number alone. `Frantumi` is only said of
// glass: `Rotta` there would be the recording. A recording that goes for good
// is `eliminata`, and what was measured in it, `i tuoi risultati`, stays: `i
// tuoi numeri` could be telephone numbers.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassTakesMessages } from './glass-takes.messages'

export const MESSAGES = registerCatalog('i18n:glass-takes.it', {
  takes: 'Le tue registrazioni',

  // ── On a card ──
  take: 'N. {n}',
  shattered: 'Frantumi',
  seconds: '{n}\u00a0s',
  play: select({
    play: 'Riproduci la registrazione {n}',
    pause: 'Metti in pausa la registrazione {n}',
  }),
  keep: select({
    idle: 'Conserva',
    saving: 'Salvataggio…',
    saved: 'Conservata',
    error: 'Riprova',
  }),
  keepName: select({
    keep: 'Conserva la registrazione {n} nella cronologia della tua voce',
    kept: 'Registrazione {n} conservata nella cronologia della tua voce',
    retry:
      'Riprova a conservare la registrazione {n} nella cronologia della tua voce',
  }),
  remove: 'Elimina la registrazione {n}',
  removeHint: 'Elimina questa registrazione (i tuoi risultati restano)',
  slowSave:
    'Salva\u00adtaggio ancora in corso: la prima volta dopo un aggior\u00adnamento si riordi\u00adnano le regi\u00adstrazioni di questo dispo\u00adsitivo. Può volerci un minuto, e non va perso nulla.',

  // ── Notices, after Keep ──
  kept: 'Registrazione conservata in “Ascolta la tua voce”, su questo\u00a0dispositivo.',
  noRoom:
    'Su questo dispositivo il browser non ha più abbastanza spazio per conservare la registrazione. Esporta delle registrazioni o libera spazio, poi riprova.',
  notKept:
    'La registrazione non è stata conservata. Per questa sessione è ancora qui: riprova prima di lasciare la\u00a0pagina.',
} satisfies Translation<GlassTakesMessages>)
