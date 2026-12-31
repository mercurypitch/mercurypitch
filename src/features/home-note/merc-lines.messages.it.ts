// ============================================================
// Merc's lines in Home note, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What Merc says aloud is English: each line under it is a subtitle, the
// same thought in the same order.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:home-note-merc.it', {
  // ── As the room opens (said aloud) ──
  introFeels:
    'La band suona qualche accordo e si ferma. Canta la nota che sa di casa.',
  introKaraoke:
    'Come dopo l’introduzione di una canzone: ascolta gli accordi, trova la nota di casa e cantala.',
  introMatch:
    'Dopo la band canto io la nota di casa. Ripetila cantando, in qualsiasi ottava.',

  // ── After home was found (shown only) ──
  landedHome: 'Questa è casa. Senti come la band si posa lì.',
  landedThere: 'L’hai trovata. Prossima tonalità.',
  quickStraight: 'Subito a casa, al primo colpo.',
  quickEar: 'Questa il tuo orecchio la conosceva.',

  // ── After a key missed (shown only): the band plays again, and Merc
  // sings home ──
  missedHere:
    'La nota di casa era\u00a0{note}. Senti come l’accordo si posa lì.',
  missedClose:
    'Non proprio. Questa è\u00a0{note}, dove gli accordi volevano arrivare.',
  silentSing:
    'Non ti ho sentito. Quando la band si ferma, canta. La nota di casa era\u00a0{note}.',

  // ── At the result (said aloud) ──
  allHome:
    'Hai trovato la nota di casa ogni volta. Quando ti viene facile, prova il livello successivo.',
  allHomeLast: 'Hai trovato la nota di casa ogni volta.',
  mostHome:
    'Una buona sessione. La prossima volta canticchia con gli accordi: casa è la nota a cui tendono.',
  someHome: 'Più tonalità ascolti, più è facile trovare la nota di casa.',
  noneLearning:
    'Per la nota di casa ci vuole qualche sessione. Al\u00a0livello\u00a0Base la canto prima io e tu la ripeti.',
  bestNew: 'Un nuovo record a questo livello.',
  silentRun:
    'Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi.',
} satisfies Translation<HomeNoteMercMessages>)
