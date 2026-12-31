// ============================================================
// Merc's lines in Leap, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. A song's title
// brings its own quotation marks (leap.messages.fr.ts `songShort`) and
// closes its sentence: after `de`, `Ah ! vous dirai-je` would cut the word.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:leap-merc.fr', {
  // ── As the room opens (said aloud) ──
  introLedges:
    'Je chante une note et je nomme un saut. Chante ma note, puis saute sur la corniche d’en\u00a0face.',
  introLantern:
    'Chaque note est une corniche. Chante la mienne, puis saute\u00a0: la lanterne s’allume quand tu\u00a0y\u00a0es.',
  introMatch:
    'Je chante les deux notes de chaque saut. Reprends-\u2060les après\u00a0moi.',

  // ── As he calls a leap (shown only) ──
  callSong: '{leap}\u00a0: le saut qui ouvre {song}. Voici ma\u00a0note.',
  callMatch:
    '{leap}, le saut qui ouvre {song}. Les deux notes, puis à\u00a0toi.',
  callPlain: '{leap}. Voici ma\u00a0note.',

  // ── After a leap landed (shown only) ──
  landedOn: 'Te voilà sur\u00a0{note}.',
  landedLeap: 'C’était une {size}. Saut\u00a0suivant.',
  // Only a fourth, a fifth and a sixth have a song: none begins with a
  // vowel, so `la` stands.
  songOpens: 'C’est la {size} qui ouvre {song}.',
  songLanded: 'Réussi. C’est le saut qui ouvre {song}.',

  // ── After a missed leap (shown only): he sings his note, then the
  // target, up or down from it ──
  missedListen: select({
    up: 'Pas tout à fait. Écoute\u00a0: de {from}, on monte à\u00a0{note}.',
    down: 'Pas tout à fait. Écoute\u00a0: de {from}, on descend à\u00a0{note}.',
  }),
  shortOf: select({
    up: 'Pas assez loin. Écoute\u00a0: de {from}, on monte à\u00a0{note}.',
    down: 'Pas assez loin. Écoute\u00a0: de {from}, on descend à\u00a0{note}.',
  }),
  overPast: select({
    up: 'Trop loin. Écoute\u00a0: de {from}, on monte à\u00a0{note}.',
    down: 'Trop loin. Écoute\u00a0: de {from}, on descend à\u00a0{note}.',
  }),
  silentLeap: select({
    up: 'Je n’ai rien entendu. Chante ma note, puis saute. Écoute\u00a0: de {from}, on monte à\u00a0{note}.',
    down: 'Je n’ai rien entendu. Chante ma note, puis saute. Écoute\u00a0: de {from}, on descend à\u00a0{note}.',
  }),

  // ── At the result (said aloud) ──
  allLanded:
    'Tous les sauts réussis. Quand ça te paraît facile, essaie le niveau\u00a0suivant.',
  allLandedLast: 'Tous les sauts réussis.',
  mostLanded:
    'Une bonne séance. Appuie sur un saut ci-\u2060dessous pour le\u00a0réécouter.',
  someLanded:
    'Écoute dans ta tête la chanson de chaque saut avant de\u00a0sauter.',
  noneLearning:
    'Ça vient en quelques séances. Au niveau Initiation, je chante d’abord les deux notes, puis\u00a0toi.',
  bestNew: 'Nouveau record à ce\u00a0niveau.',
  silentRun:
    'Cette fois, je n’ai pas entendu de voix. Appuie sur le micro quand tu\u00a0veux.',
} satisfies Translation<LeapMercMessages>)
