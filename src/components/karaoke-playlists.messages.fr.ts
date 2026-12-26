// ============================================================
// The karaoke playlists, in French (fr-FR): the list, and one opened to edit
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Nobody who sings an entry has a gender here, so its empty field asks a
// question in place of naming a singer.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokePlaylistsMessages } from './karaoke-playlists.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-playlists.fr', {
  // ── The list ──
  title: 'Playlists de karaoké',
  add: 'Nouvelle',
  addTip: 'Créer une autre playlist',
  none: 'Aucune playlist pour l’instant',
  noneText:
    'Crée une playlist pour enchaîner les chansons d’une soirée\u00a0karaoké.',
  create: 'Créer une playlist',
  newName: 'Nouvelle playlist',

  // ── One playlist's card ──
  songs: plural({
    one: '{n}\u00a0chanson',
    many: '{n} de chansons',
    other: '{n}\u00a0chansons',
  }),
  startTip: 'Chanter la première chanson de la playlist dans la salle Karaoke',
  edit: 'Modifier les chansons et les groupes',
  rename: 'Renommer',
  delete: 'Supprimer la playlist',
  save: 'Enregistrer',
  cancel: 'Annuler',

  // ── Deleting one ──
  deleteTitle: 'Supprimer la playlist\u00a0?',
  deleteText:
    'Supprimer «\u00a0{playlist}\u00a0»\u00a0? Seule la playlist sera supprimée. Tes chansons et tes enregistrements restent dans la\u00a0bibliothèque.',

  // ── The editor: what is in the playlist ──
  autoSave: 'Les modifications s’enregistrent toutes seules',
  inPlaylist: 'Dans la playlist ({n})',
  detailed: 'Détaillée',
  detailedTip: 'Afficher les flèches pour changer l’ordre',
  compact: 'Compacte',
  compactTip: 'Liste compacte (sans les flèches pour changer l’ordre)',
  empty:
    'Ajoute des groupes ou des chansons ci-dessous pour composer cette\u00a0playlist.',
  songTag: 'CHANSON',
  groupTag: 'GROUPE',
  unknownSong: 'Chanson inconnue',
  unknownGroup: 'Groupe inconnu',
  moveUp: 'Monter',
  moveDown: 'Descendre',
  remove: 'Retirer',
  groupSinger: 'Qui chante le tout\u00a0?',
  singer: 'Qui chante\u00a0?',
  pickGroup: 'Choisir ce groupe, puis les chansons à y ajouter, plus bas',
  groupPicked:
    'Groupe choisi. Une chanson que tu choisis plus bas s’y ajoute. Choisis le groupe à nouveau pour\u00a0arrêter.',

  // ── The editor: what can be added ──
  // `Ajouter des chansons et des groupes` is too wide for its line, and the
  // two headings under this one name the groups and the songs.
  addTitle: 'Ajouter à la playlist',
  dropdowns: 'Menus',
  dropdownsTip: 'Choisir dans des menus',
  pills: 'Boutons',
  pillsTip: 'Choisir avec des boutons',
  groupsHeading: 'Groupes',
  songsHeading: 'Chansons',
  pickHint: 'Choisis un groupe ci-dessus pour le remplir',
  addingInto: 'Ajout au groupe\u00a0: {group}',
  noSongs: 'Aucune chanson disponible pour l’instant.',
  addGroup: '+ Ajouter un groupe…',
  addSong: '+ Ajouter une chanson…',
  groupNotUpdated: 'Le groupe n’a pas pu être mis à\u00a0jour.',

  // ── Starting it ──
  start: 'Chanter la première chanson',
  songGone: 'Karaoke\u00a0: chanson indisponible, passage à la\u00a0suivante…',
} satisfies Translation<KaraokePlaylistsMessages>)
