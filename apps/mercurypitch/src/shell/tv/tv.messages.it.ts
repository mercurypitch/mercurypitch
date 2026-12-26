// ============================================================
// Show on the TV, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md). A
// TV's name stands after a colon, after `per` or in “ ”, so that nothing has
// to agree with it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TvMessages } from './tv.messages'

export const MESSAGES = registerCatalog(
  'i18n:tv.it',
  {
    // ── The sheet ──
    title: 'Mostra sulla TV',
    notNow: 'Non ora',
    recommended: 'Il nostro consiglio',
    connected: select({
      phone:
        'TV collegata: {tv}. La stanza e il microfono restano sul tuo\u00a0telefono.',
      iPad: 'TV collegata: {tv}. La stanza e il microfono restano sul tuo\u00a0iPad.',
      tablet:
        'TV collegata: {tv}. La stanza e il microfono restano sul tuo\u00a0tablet.',
    }),
    connectedUnnamed: select({
      phone:
        'Una TV è collegata. La stanza e il microfono restano sul tuo\u00a0telefono.',
      iPad: 'Una TV è collegata. La stanza e il microfono restano sul tuo\u00a0iPad.',
      tablet:
        'Una TV è collegata. La stanza e il microfono restano sul tuo\u00a0tablet.',
    }),
    choices: 'Cosa mostra la TV',
    remember: 'Ricorda la scelta per {tv}',
    thisTv: 'questa TV',
    // Alike for the three: it is the screen that is mirrored.
    keepMirroring: select({
      phone: 'Continua a duplicare il\u00a0mio\u00a0schermo',
      iPad: 'Continua a duplicare il\u00a0mio\u00a0schermo',
      tablet: 'Continua a duplicare il\u00a0mio\u00a0schermo',
    }),

    // ── The choices, in the sheet and in Settings ──
    stage: 'Palco',
    stageLine: 'La tua intonazione e il testo',
    lyrics: 'Testo',
    lyricsLine: 'Il testo, a tutto schermo',
    mirror: 'Duplicazione',
    mirrorLine: select({
      phone: 'La TV mostra lo schermo del\u00a0telefono',
      iPad: 'La TV mostra lo schermo\u00a0dell’iPad',
      tablet: 'La TV mostra lo schermo del\u00a0tablet',
    }),

    // ── Settings, Karaoke ──
    group: 'TV',
    noneYet: select({
      phone:
        'Quando una TV duplica lo schermo di questo telefono, scegli tu cosa mostra: il palco, il testo o il\u00a0telefono.',
      iPad: 'Quando una TV duplica lo schermo di questo iPad, scegli tu cosa mostra: il palco, il testo o\u00a0l’iPad.',
      tablet:
        'Quando una TV duplica lo schermo di questo tablet, scegli tu cosa mostra: il palco, il testo o il\u00a0tablet.',
    }),
    unnamed: 'TV senza nome',
    forget: 'Rimuovi',
    forgetTv: 'Rimuovi “{tv}”',
    showsTv: 'Cosa mostra “{tv}”',
  } satisfies Translation<TvMessages>,
  { sameAsEnglish: ['group'] },
)
