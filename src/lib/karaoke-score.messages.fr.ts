// ============================================================
// The Karaoke room's score card, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What the card offers to keep has its sound, so it is an `enregistrement`
// in every line, and `Gardé` agrees with it. Hear Yourself is the room
// `Écoute-toi`, in « » wherever a line names it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeScoreMessages } from './karaoke-score.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-score.fr', {
  // ── The card ──
  title: 'Score de karaoké',
  closeScore: 'Fermer le score',
  verdict: select({
    S: 'Superbe',
    A: 'Très bien chanté',
    B: 'Bien chanté',
    C: 'Sur la bonne voie',
    D: 'Continue à t’entraîner',
  }),
  noScore: 'Pas de score cette fois',
  noScoreWhy: select({
    song: 'Le micro a entendu la chanson plus que ta voix. Avec un casque ou des écouteurs, ça\u00a0s’arrange.',
    little:
      'Le micro a très peu entendu ta voix. Rapproche-toi, ou chante un peu plus\u00a0longtemps.',
  }),
  accuracy: 'justesse',
  notesHit: 'notes justes',
  inTune: 'instants justes',
  deviation: 'écart moyen',
  // Neither busy word says `Enregistrement…`: beside a microphone that is
  // "recording".
  preparing: 'Préparation…',
  keep: 'Garder dans «\u00a0Écoute-toi\u00a0»',
  keeping: 'Ajout à «\u00a0Écoute-toi\u00a0»…',
  kept: 'Gardé dans «\u00a0Écoute-toi\u00a0»',
  notNow: 'Pas maintenant',
  close: 'Fermer',

  // ── What became of the replay ──
  // Not `Historique`: what is private here is the recordings.
  replayHeading: 'Tes enregistrements privés',
  replayPreparing:
    'L’enregistrement privé de ta voix se prépare sur cet\u00a0appareil.',
  replayReady:
    'L’enregistrement de ta voix, sans effets, est prêt. Rien n’est gardé tant que tu ne l’as pas\u00a0décidé.',
  replayKeeping:
    'L’enregistrement s’ajoute à «\u00a0Écoute-toi\u00a0», sur cet\u00a0appareil.',
  replayKept:
    'Gardé dans «\u00a0Écoute-toi\u00a0». Le son de la chanson n’a pas été\u00a0gardé.',
  replayNotKept:
    'L’enregistrement n’a pas pu être gardé. Pour le moment, il reste\u00a0disponible.',
  replayNoSpace:
    'Cet appareil n’a pas assez de place pour cet\u00a0enregistrement.',
  replayUnsupported: select({
    phone:
      'Ton score a bien été calculé, mais ce téléphone ne peut pas préparer d’enregistrement à\u00a0écouter.',
    iPad: 'Ton score a bien été calculé, mais cet iPad ne peut pas préparer d’enregistrement à\u00a0écouter.',
    tablet:
      'Ton score a bien été calculé, mais cette tablette ne peut pas préparer d’enregistrement à\u00a0écouter.',
  }),
  replayNotStarted:
    'L’enregistrement du micro n’a pas pu commencer. Ton score est calculé quand\u00a0même.',
  replayEmpty:
    'Ton score est bien là, mais aucun son n’a été enregistré. Vérifie le micro choisi et\u00a0réessaie.',
  replayUnreadable: select({
    phone:
      'Ton score est bien là, mais l’enregistrement n’a pas pu être préparé sur ce\u00a0téléphone.',
    iPad: 'Ton score est bien là, mais l’enregistrement n’a pas pu être préparé sur cet\u00a0iPad.',
    tablet:
      'Ton score est bien là, mais l’enregistrement n’a pas pu être préparé sur cette\u00a0tablette.',
  }),
  takeKept:
    'Enregistrement gardé dans «\u00a0Écoute-toi\u00a0», sur cet\u00a0appareil.',
} satisfies Translation<KaraokeScoreMessages>)
