// ============================================================
// The Karaoke room, in French (fr-FR): its sheets, and what it says by itself
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRoomMessages } from './karaoke-room.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room.fr', {
  // ── The options: the sheet behind the gear ──
  options: 'Options de karaoké',
  lyrics: 'Paroles',
  textSize: 'Taille du texte',
  showNotes: 'Afficher les notes au-dessus des\u00a0paroles',
  hasNotes: 'Les notes de cette chanson sont\u00a0prêtes',
  readsNotes:
    'Si tu l’actives, l’app analyse le chant pour trouver les\u00a0notes',
  playing: 'Lecture',
  playNext: 'Enchaîner les chansons',
  keyHint:
    'Ce réglage adapte la chanson à ta voix. Appuie sur le nombre pour revenir à la tonalité\u00a0d’origine.',
  musicLevelHint:
    'Pendant que tu chantes, règle-le avec le bouton à côté du\u00a0micro',
  resetMusic: 'Réinitialiser le volume de la musique à 100\u00a0%',
  reset: 'Réinitialiser',
  besideGear: 'À côté de la roue\u00a0dentée',
  besideGearHint: 'Une option, en un seul\u00a0appui',
  // `Notes sur les paroles` would be remarks about the lyrics, so the list
  // says what the switch above does.
  pinned: select({
    none: 'Rien',
    'lyrics-size': 'Taille du texte',
    notes: 'Afficher les notes',
    'play-next': 'Enchaîner les chansons',
  }),
  textSizeShown: 'Taille du texte\u00a0: {size}',
  songsLeft: '{label}\u00a0: {value}',
  manageSongs: 'Gérer les chansons',
  // A `groupe` alone is a band.
  manageSongsHint:
    'Le studio\u00a0: groupes de chansons, playlists et\u00a0paroles',
  allSettings: 'Tous les réglages',
  openAllSettings: 'Ouvrir tous les réglages',
  open: 'Ouvrir',

  // ── The songs: the sheet the song's title opens ──
  findBySinging: 'Trouver en chantant',
  findBySingingHint: 'Chante un passage, et la chanson part\u00a0de\u00a0là',
  examples: 'Exemples',
  examplesNote: select({
    phone:
      'Ces chansons font partie de l’app\u00a0: tu peux les chanter même si ton téléphone est hors\u00a0ligne.',
    iPad: 'Ces chansons font partie de l’app\u00a0: tu peux les chanter même si ton iPad est hors\u00a0ligne.',
    tablet:
      'Ces chansons font partie de l’app\u00a0: tu peux les chanter même si ta tablette est hors\u00a0ligne.',
  }),
  moreFor: 'Autres options pour «\u00a0{title}\u00a0»',
  removeFrom: select({
    phone: 'Supprimer de ce téléphone',
    iPad: 'Supprimer de cet iPad',
    tablet: 'Supprimer de cette tablette',
  }),
  untitledSong: 'Sans titre',

  // ── The room's pictures: the sheet the room's name opens ──
  pickerSheet: 'Choisis ta salle de karaoké',
  yourRoom: 'Ta salle',
  pickerCaption: select({
    phone:
      'La salle, c’est la photo derrière tes chansons. Ton choix reste sur ce\u00a0téléphone.',
    iPad: 'La salle, c’est la photo derrière tes chansons. Ton choix reste sur cet\u00a0iPad.',
    tablet:
      'La salle, c’est la photo derrière tes chansons. Ton choix reste sur cette\u00a0tablette.',
  }),
  picked: 'Salle choisie\u00a0: {room}.',

  // ── A song that cannot come on the stage ──
  gone: select({
    phone: '«\u00a0{title}\u00a0» n’est plus sur ce\u00a0téléphone.',
    iPad: '«\u00a0{title}\u00a0» n’est plus sur cet\u00a0iPad.',
    tablet: '«\u00a0{title}\u00a0» n’est plus sur cette\u00a0tablette.',
  }),
  remove: 'Retirer',
  unreadable: select({
    phone:
      '«\u00a0{title}\u00a0» n’a pas pu s’ouvrir sur ce téléphone. Réessaie dans un\u00a0instant.',
    iPad: '«\u00a0{title}\u00a0» n’a pas pu s’ouvrir sur cet iPad. Réessaie dans un\u00a0instant.',
    tablet:
      '«\u00a0{title}\u00a0» n’a pas pu s’ouvrir sur cette tablette. Réessaie dans un\u00a0instant.',
  }),

  // ── A song that stopped by itself ──
  stopped: 'Le son s’est arrêté.',
  stoppedOnAirPlay: 'Le son est passé par AirPlay, puis s’est\u00a0arrêté.',
  stoppedOn:
    'Le son est passé par AirPlay ({receiver}), puis s’est\u00a0arrêté.',
  hearItHere: select({
    phone:
      'Pour l’entendre ici, choisis ce téléphone sous AirPlay, dans le centre de\u00a0contrôle.',
    iPad: 'Pour l’entendre ici, choisis cet iPad sous AirPlay, dans le centre de\u00a0contrôle.',
    tablet:
      'Pour l’entendre ici, choisis cette tablette sous AirPlay, dans le centre de\u00a0contrôle.',
  }),
  playAgain: 'Relancer la chanson',

  // ── A song that plays over AirPlay ──
  playingOnAirPlay: 'La chanson passe par AirPlay.',
  playingOn: 'La chanson passe par AirPlay\u00a0: {receiver}.',
  lyricsStay: select({
    phone: 'Les paroles restent sur ce\u00a0téléphone.',
    iPad: 'Les paroles restent sur cet\u00a0iPad.',
    tablet: 'Les paroles restent sur cette\u00a0tablette.',
  }),
  mirroring:
    'La recopie de l’écran affiche la scène sur la télé\u00a0: ouvre le centre de contrôle, appuie sur «\u00a0Recopie de l’écran\u00a0», puis choisis ta\u00a0télé.',

  // ── The lock screen ──
  unknownArtist: 'Artiste inconnu',
} satisfies Translation<KaraokeRoomMessages>)
