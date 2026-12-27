// ============================================================
// The badges, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A badge's name says what was done, not who did it, so it gives nobody a
// gender. A challenge has a goal, and only one that reached it counts, so it
// is `superata`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { BadgesMessages } from './badges.messages'

export const MESSAGES = registerCatalog('i18n:badges.it', {
  // ── The first challenge of a kind ──
  'First Victory': 'Prima vittoria',
  'First Victory: line': 'Una sfida di base\u00a0superata',
  'First Victory: how': 'Supera una sfida di base\u00a0qualsiasi',
  // Where airplanes fly, and high notes.
  'High & Mighty': 'Alta quota',
  'High & Mighty: line': 'Una sfida superata sulle note\u00a0acute',
  'High & Mighty: how': 'Supera una sfida qualsiasi sulle note\u00a0acute',
  'Bass Foundation': 'Fondamenta solide',
  'Bass Foundation: line': 'Una sfida superata sulle note\u00a0gravi',
  'Bass Foundation: how': 'Supera una sfida qualsiasi sulle note\u00a0gravi',
  'Speed Demon': 'A tutta velocità',
  'Speed Demon: line': 'Una sfida di velocità\u00a0superata',
  'Speed Demon: how': 'Supera una sfida di velocità\u00a0qualsiasi',
  // The bull's eye, at the first go.
  'Perfect Start': 'Subito centro',
  'Perfect Start: line': 'Una sfida di intonazione superata',
  'Perfect Start: how': 'Supera una sfida di intonazione qualsiasi',
  // On a large scale.
  'Scale Scholar': 'Su larga scala',
  'Scale Scholar: line': 'Una sfida di scale\u00a0superata',
  'Scale Scholar: how': 'Supera una sfida di scale\u00a0qualsiasi',
  // The right distance: an interval is one.
  'Interval Ace': 'La giusta distanza',
  'Interval Ace: line': 'Una sfida di intervalli\u00a0superata',
  'Interval Ace: how': 'Supera una sfida di intervalli\u00a0qualsiasi',
  // A musician's old name for a triad, and people who agree.
  'Harmony Builder': 'Accordo perfetto',
  'Harmony Builder: line': 'Una sfida di armonia\u00a0superata',
  'Harmony Builder: how': 'Supera una sfida di armonia\u00a0qualsiasi',
  'Agile Voice': 'Voce agile',
  'Agile Voice: line': 'Una sfida di agilità\u00a0superata',
  'Agile Voice: how': 'Supera una sfida di agilità\u00a0qualsiasi',
  'Full Spectrum': 'Gravi e acuti',
  'Full Spectrum: line': 'Una sfida di estensione superata',
  'Full Spectrum: how': 'Supera una sfida di estensione qualsiasi',
  // Soft and loud, as a score has them, and the instrument named for both.
  'Dynamic Control': 'Piano e forte',
  'Dynamic Control: line': 'Una sfida di dinamica\u00a0superata',
  'Dynamic Control: how': 'Supera una sfida di dinamica qualsiasi',
  // A quick exchange, thrust and reply.
  'Echo Artist': 'Botta e risposta',
  'Echo Artist: line': 'Una sfida di domanda e risposta\u00a0superata',
  'Echo Artist: how': 'Supera una sfida di domanda e risposta\u00a0qualsiasi',

  // ── Challenges and streaks ──
  'First Steps': 'Primi passi',
  'First Steps: line': 'La tua prima sfida\u00a0superata',
  'First Steps: how': 'Supera 1\u00a0sfida',
  // At full steam, and there is a rhythm in it.
  'On Fire': 'A pieno ritmo',
  'On Fire: line': '7\u00a0giorni di pratica di\u00a0fila',
  'On Fire: how': 'Esercitati per 7\u00a0giorni di\u00a0fila',
  'Streak Master': 'Senza sosta',
  'Streak Master: line': '14\u00a0giorni di pratica di\u00a0fila',
  'Streak Master: how': 'Esercitati per 14\u00a0giorni di\u00a0fila',
  // A shower of stars.
  'All Star': 'Pioggia di stelle',
  'All Star: line':
    'Tutti i badge di bronzo ottenuti, tranne quello di\u00a0Legend',
  'All Star: how':
    'Ottieni tutti i badge di bronzo, tranne quello di\u00a0Legend',

  // ── A place on a Legend's board ──
  // A `seconda voce` is a duet's second part, so the metal says the place.
  'First Voice': 'Voce d’oro',
  'First Voice: line':
    'Primo posto nella classifica di una melodia\u00a0Legend',
  'First Voice: how':
    'Arriva al primo posto alla chiusura della classifica di una melodia\u00a0Legend',
  'Second Voice': 'Voce d’argento',
  'Second Voice: line':
    'Secondo posto nella classifica di una melodia\u00a0Legend',
  'Second Voice: how':
    'Arriva al secondo posto alla chiusura della classifica di una melodia\u00a0Legend',
  'Third Voice': 'Voce di bronzo',
  'Third Voice: line':
    'Terzo posto nella classifica di una melodia\u00a0Legend',
  'Third Voice: how':
    'Arriva al terzo posto alla chiusura della classifica di una melodia\u00a0Legend',
} satisfies Translation<BadgesMessages>)
