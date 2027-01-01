// ============================================================
// The plus on the karaoke stage, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { TonightMessages } from './tonight.messages'

export const MESSAGES = registerCatalog('i18n:tonight.fr', {
  add: 'Ajouter une chanson',
  close: 'Fermer',
  sheet: 'Ajouter une chanson et mener la soirée',
  addTab: 'Ajouter',
  nextTab: 'À suivre',
  find: 'Chercher une chanson',
  noMatch: 'Aucune chanson de ce\u00a0nom',
  gone: 'Cette chanson n’est plus\u00a0ici',
  noSongs:
    'Aucune chanson ici pour l’instant. Reviens en arrière pour en ajouter\u00a0une.',
  playlists: 'Tes playlists',
  inList: 'Dans la liste',
  onStage: 'Sur scène',
  empty: 'Rien d’autre pour\u00a0l’instant',
  next: 'Chanson suivante',
  back: 'Retour',
  who: 'Qui chante\u00a0?',
  name: 'Prénom',
  addToList: 'Ajouter à la liste',
  singNow: 'La chanter maintenant',
  moveUp: 'Monter',
  takeOff: 'Retirer de la liste',
  lastSong: 'C’était la dernière\u00a0chanson',
  endList: 'Terminer la liste',
  leaveTitle: 'Terminer la liste\u00a0?',
  stillWaiting: plural({
    one: '{n} chanson attend encore.',
    many: '{n} de chansons attendent encore.',
    other: '{n} chansons attendent encore.',
  }),
  stay: 'Continuer à chanter',
} satisfies Translation<TonightMessages>)
