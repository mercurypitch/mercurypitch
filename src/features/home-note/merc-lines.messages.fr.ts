// ============================================================
// Merc's lines in Home note, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:home-note-merc.fr', {
  // ── As the room opens (said aloud) ──
  introFeels:
    'Le groupe joue quelques accords et s’arrête. Chante la note où tu te sens à la\u00a0maison.',
  introKaraoke:
    'Comme après l’intro d’une chanson\u00a0: écoute les accords, trouve la note maison et\u00a0chante-\u2060la.',
  introMatch:
    'Je chante la note maison après le groupe. Reprends-\u2060la, dans l’octave de ton\u00a0choix.',

  // ── After home was found (shown only) ──
  landedHome: 'C’est la note maison. Écoute le groupe s’y\u00a0poser.',
  landedThere: 'Tu l’as trouvée. Tonalité\u00a0suivante.',
  quickStraight: 'Tout droit à la maison, du premier\u00a0coup.',
  quickEar: 'Celle-\u2060là, ton oreille la connaissait.',

  // ── After a key missed (shown only): the band plays again, and Merc
  // sings home ──
  missedHere:
    'La note maison était\u00a0{note}. Écoute l’accord s’y\u00a0poser.',
  missedClose:
    'Pas tout à fait. Voici {note}, là où les accords voulaient arriver.',
  silentSing:
    'Je n’ai rien entendu. Quand le groupe s’arrête, chante. La note maison était\u00a0{note}.',

  // ── At the result (said aloud) ──
  allHome:
    'Tu as trouvé la note maison à chaque fois. Quand ça te paraît facile, essaie le niveau\u00a0suivant.',
  allHomeLast: 'Tu as trouvé la note maison à chaque fois.',
  mostHome:
    'Une bonne séance. La prochaine fois, fredonne avec les accords\u00a0: ils tendent vers la\u00a0maison.',
  someHome:
    'Plus tu écoutes de tonalités, plus la maison est facile à\u00a0trouver.',
  noneLearning:
    'La note maison vient en quelques séances. Au niveau Initiation, je la chante d’abord, puis\u00a0toi.',
  bestNew: 'Nouveau record à ce\u00a0niveau.',
  silentRun:
    'Cette fois, je n’ai pas entendu de voix. Appuie sur le micro quand tu\u00a0veux.',
} satisfies Translation<HomeNoteMercMessages>)
