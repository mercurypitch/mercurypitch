// ============================================================
// The first song of one's own on Karaoke Night, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { OwnSongMessages } from './own-song.messages'

export const MESSAGES = registerCatalog('i18n:own-song.fr', {
  kicker: 'Ta chanson',
  chooseSong: 'Choisir une chanson',
  costs: 'Ce que coûte une chanson',
  createAccount: 'Créer mon compte gratuit',
  serverGift: plural({
    one: '{n}\u00a0chanson gratuite sur notre serveur, en qualité studio.',
    many: 'Jusqu’à {n} de chansons gratuites sur notre serveur, en qualité studio.',
    other:
      'Jusqu’à {n}\u00a0chansons gratuites sur notre serveur, en qualité studio.',
  }),
  freeHere:
    'Gratuit sur cet appareil. {size} sont téléchargés une seule fois, puis une chanson prend environ {from} à {to}\u00a0minutes.',
  onOurServers: 'Notre serveur la sépare, en qualité studio.',
  loading: 'D’abord, {size} à télécharger',
  then: 'Ensuite, la voix et la musique sont séparées\u00a0: environ {from} à {to}\u00a0minutes.',
  working: 'Séparation de la voix et de la musique.',
  expected: 'Environ {from} à {to}\u00a0minutes',
  left: plural({
    one: 'Encore {n}\u00a0minute environ',
    many: 'Encore {n} de minutes environ',
    other: 'Encore {n}\u00a0minutes environ',
  }),
  saving: 'Ta chanson s’enregistre',
  keepOpen: 'Garde cette page ouverte.',
  starting: 'Ta chanson commence dans un instant',
  percent: '{percent} terminé',
  mayLeave: 'Tu peux quitter cette page. Ta chanson sera ici.',
  cancel: 'Annuler',
  downloadStopped:
    'Le téléchargement s’est arrêté. Vérifie ta connexion, puis réessaie.',
  downloadUnavailable:
    'Le téléchargement n’est pas disponible pour le moment. Réessaie dans quelques minutes.',
  notSplitHere:
    'La voix et la musique n’ont pas pu être séparées dans ce navigateur. Recharge la page et réessaie, ou ouvre-la dans un autre navigateur.',
  pageIncomplete:
    'Une partie de cette page ne s’est pas chargée. Vérifie ta connexion, puis recharge la page.',
  notFinished: 'Cette chanson n’est pas terminée.',
  startAgain: 'Recommencer',
  removeIt: 'La retirer',
  markMinutes: plural({
    one: '{n}\u00a0min',
    many: '{n}\u00a0min',
    other: '{n}\u00a0min',
  }),
  markLabel: '{name}\u00a0: {state}. Afficher.',
} satisfies Translation<OwnSongMessages>)
