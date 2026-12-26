// ============================================================
// The Sing room, in French (fr-FR): the room, its chips and its sheets
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// line the voice draws is `la courbe`: `la ligne` is the one to follow, in
// Merc's rooms. The photograph behind it is `la photo` where the text explains
// it, and `le décor` on the slider, whose four stops agree with it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SingRoomMessages } from './sing-room.messages'

export const MESSAGES = registerCatalog('i18n:sing-room.fr', {
  // ── The room at rest ──
  restTitle: 'Fredonne. La\u00a0courbe,\u00a0c’est\u00a0toi.',
  restBody: 'Le micro reste désactivé tant que tu n’appuies\u00a0pas.',
  singNote: 'Chanter une note',
  continueMelody: 'Continuer',

  // ── Before the microphone is asked for ──
  primingTitle: 'Ta voix se dessine en\u00a0courbe',
  primingBody:
    'Mercury Pitch écoute pendant que tu chantes et dessine la hauteur de ta voix à l’écran. Personne d’autre ne peut t’entendre.',
  primingContinue: 'Continuer',
  primingArt:
    'Illustration\u00a0: une ligne grise en pointillés s’éveille et devient une courbe en couleur, celle d’une voix, qui monte vers la droite',

  // ── The microphone refused ──
  deniedTitle:
    'Le micro est désactivé\u00a0: cette courbe est une démo, pas\u00a0la\u00a0tienne.',
  deniedBody:
    'Active le micro dans les réglages, et la courbe devient la tienne. Même sans micro, toutes les salles s’ouvrent.',
  openSettings: 'Ouvrir les réglages',
  exploreRooms: 'Découvrir les salles',
  demoChip: 'Voilà ce que tu verrais',

  // ── The line, for a screen reader ──
  traceSilent:
    'Courbe vide, en attente de ta première note. Le micro est désactivé.',
  traceDemo: 'Courbe de démo, enregistrée à l’avance. Le micro est désactivé.',

  // ── The coach mark, once, under the pitch pill ──
  coachTitle: 'Ta note',
  // `dessus` is the pill the mark points at.
  coachBody: 'Ton écart, en cents. Appuie dessus pour voir tes\u00a0prises.',

  // ── The chips ──
  noVoice: 'Aucune voix détectée',
  pitchWords: select({
    in: 'juste',
    flat: '{cents} trop bas',
    sharp: '{cents} trop haut',
  }),
  heard: '{note}, {words}',
  pill: '{note}, {cents}. {heard}. Appuie pour voir tes prises',
  keyName: select({
    major: '{key}\u00a0majeur',
    'natural-minor': '{key}\u00a0mineur naturel',
    'harmonic-minor': '{key}\u00a0mineur harmonique',
    'melodic-minor': '{key}\u00a0mineur mélodique',
    dorian: '{key}\u00a0dorien',
    phrygian: '{key}\u00a0phrygien',
    lydian: '{key}\u00a0lydien',
    mixolydian: '{key}\u00a0mixolydien',
    locrian: '{key}\u00a0locrien',
    'pentatonic-major': '{key}\u00a0pentatonique majeure',
    'pentatonic-minor': '{key}\u00a0pentatonique mineure',
    blues: '{key}\u00a0blues',
    chromatic: '{key}\u00a0chromatique',
  }),
  ownScale: '{key} {scale}',
  keyChip: 'Tonalité\u00a0: {key}. Appuie pour la changer',
  listening: 'Micro actif',
  paused: 'En pause',
  micOff: 'Micro désactivé',
  micListening: 'Micro actif. Appuie pour le désactiver',
  micOffListen: 'Micro désactivé. Appuie pour le réactiver',
  micOffStart: 'Micro désactivé. Appuie pour chanter une note',
  songChip: 'Mélodie\u00a0: {song}. Appuie pour voir quoi en faire',

  // ── The melody's sheet, from its chip ──
  songSheet: 'La mélodie chargée',
  theMelody: 'La mélodie',
  pickSong: 'Choisir une chanson',
  playAgain: 'Recommencer',
  changeSong: 'Changer de chanson',
  removeSong: 'Retirer',

  // ── The room's sheet, from the room's name at the top ──
  pickerSheet: 'Choisis ta salle de chant',
  pickerTitle: 'Ta salle',
  pickerCaption:
    'La salle, c’est la photo derrière ta courbe. Ton choix reste sur cet\u00a0appareil.',
  picked: 'Salle choisie\u00a0: {room}.',
  glassTip: 'Ce qu’on voit du décor derrière la courbe',
  glass: 'Présence du décor',
  glassStop: select({
    focused: 'Discret',
    soft: 'Doux',
    clear: 'Net',
    open: 'Entier',
  }),
  glassValue: '{stop} · présence du décor\u00a0: {percent}\u00a0%',
  glassNote:
    'Ce réglage éclaircit les voiles posés sur la photo. La courbe que tu chantes reste aussi lumineuse\u00a0qu’avant.',
} satisfies Translation<SingRoomMessages>)
