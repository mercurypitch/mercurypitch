// ============================================================
// The alley, in French (fr-FR): the rooms' doors
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The venues' names stay as they are, so a door reads "Chant · Retro
// Analog Studio".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AlleyMessages } from './alley.messages'

export const MESSAGES = registerCatalog(
  'i18n:alley.fr',
  {
    // ── The welcome, on the first visit ──
    // `ta salle`, so that each half has a line of its own in the 236 px the
    // welcome has on its side. To make a room `vibrer` is to thrill it.
    headline: 'Choisis ta salle. Fais-la vibrer.',
    // The no-break space keeps the Ear Lab's name on one line.
    subline:
      'Ouvert ce soir\u00a0: Chant, Karaoke, l’Ear\u00a0Lab, Piano et Guitare.',
    offline:
      'Tu es hors ligne, mais tu peux chanter. Pour te connecter à ton compte, il faudra du réseau.',

    // ── The top of the alley ──
    returnTitle: 'Salles',
    brand: 'MercuryPitch',
    doorsLabel: 'Salles',

    // ── The doors, by the room each opens ──
    ear: 'Ear Lab',
    piano: 'Piano',
    karaoke: 'Karaoke',
    sing: 'Chant',
    guitar: 'Guitare',

    // ── The one line under a door's name: what its room does ──
    singLine: 'Ta voix sur scène, en direct.',
    earLine: 'En cents et en millisecondes, jamais en pourcentage.',
    pianoLine: 'Les notes tombent. Joue-les.',
    guitarLine: 'Tes tablatures, mesure\u00a0par\u00a0mesure.',
    karaokeLine: 'Chante en suivant les paroles.',

    // ── The card under a picked door ──
    doorTitle: '{room} · {venue}',
    doorLabel: '{room}, {venue}. {line}',
    enter: 'Entrer',
  } satisfies Translation<AlleyMessages>,
  { sameAsEnglish: ['brand', 'ear', 'piano', 'karaoke'] },
)
