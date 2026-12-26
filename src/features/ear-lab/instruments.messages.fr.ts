// ============================================================
// The Ear Lab's instruments, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What the singer does is an infinitive, as on the rows of a station's sheet:
// `Deux notes : nommer l’intervalle`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarInstrumentsMessages } from './instruments.messages'

export const MESSAGES = registerCatalog('i18n:ear-instruments.fr', {
  // ── The Desk ──
  desk: 'Mixage',
  deskOnRow: 'Mixage',

  // ── After a rating ──
  voice: '· voix {rating}',
  cleared: '· {value}',
  clearedValue: select({
    quarters: 'noires',
    eighths: 'croches',
    triplets: 'triolets',
    sixteenths: 'doubles',
  }),

  // ── How each drill is answered ──
  answerHairline: 'Deux sons\u00a0: trouver le plus aigu',
  answerBeatHunt:
    'Deux paires de sons\u00a0: trouver celle qui a des battements',
  answerHome:
    'Une cadence, une note\u00a0: nommer le degré, sur les touches ou au micro',
  answerGravity:
    'Une des douze notes dans une tonalité installée\u00a0: la nommer',
  answerThePull: 'Deux degrés\u00a0: trouver le plus attiré',
  answerCadence:
    'Une suite d’accords à la guitare\u00a0: la nommer en chiffres romains',
  answerBassline:
    'Quatre fondamentales à la basse sous un accord de tonique tenu\u00a0: les reproduire',
  answerTheGrid: 'Six clics\u00a0: trouver celui qui est décalé',
  answerDrift:
    'Une série de clics\u00a0: dire si le tempo reste stable, accélère ou ralentit',
  answerLeap: 'Deux notes\u00a0: nommer l’intervalle',
  answerStack:
    'Un accord, sur une fondamentale qui change\u00a0: nommer son type',
  answerDesk:
    'Une bande accentuée, la version qui a le plus de graves, un défaut à nommer',
  answerContour:
    'Deux sons brefs\u00a0: dire si ça monte, si ça descend ou si c’est pareil',
  answerEcho:
    'Une phrase dans une tonalité installée\u00a0: la reproduire dans l’ordre',
  answerSpan:
    'La phrase s’allonge note après note\u00a0: combien tu en retiens\u00a0?',
  answerPulse: 'Une mesure de rythme\u00a0: ta première frappe lance la tienne',
  answerTheChart: 'Une mesure écrite, avec le clic\u00a0: la taper à vue',
  answerSubdivide: 'Deux mesures à la batterie\u00a0: nommer la métrique',
} satisfies Translation<EarInstrumentsMessages>)
