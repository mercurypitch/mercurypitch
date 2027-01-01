// ============================================================
// One song, in French (fr-FR)
// ============================================================
//
// The rooms' names stay English, as everywhere (docs/i18n/glossary-fr.md,
// section 2). The song's singer is `la voix`, and a note in tune is `juste`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OneSongMessages } from './one-song.messages'

export const MESSAGES = registerCatalog('i18n:one-song.fr', {
  label: 'Une chanson, salle après salle',

  // ── The bar at the top ──
  soundOn: 'Activer le son',
  soundOff: 'Couper le son',
  rooms: 'Salles',
  tab: select({
    sing: 'Chant',
    karaoke: 'Karaoké',
    piano: 'Piano',
    guitar: 'Guitare',
    drums: 'Batterie',
    party: 'Soirée',
  }),

  // ── A room ──
  room: select({
    sing: 'Chant',
    karaoke: 'Karaoke Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
    drums: 'Drum Night',
    party: 'Karaoke Party',
  }),
  free: 'Gratuit',
  title: select({
    sing: 'Un seul mot\u00a0: oh.',
    karaoke: 'Enlève la voix.',
    piano: 'Touche pour jouer.',
    guitar: 'Gratte-la.',
    drums: 'Tape le rythme.',
    party: 'Tous en chœur.',
  }),
  karaokeDone: 'La scène est à\u00a0toi.',
  instruments: 'Ton instrument',
  toInstruments: 'Piano, guitare ou batterie',
  toHome: 'Aller à l’accueil',
  afterCookies: 'Réponds à la question sur les cookies et la chanson commence.',

  // ── Sing ──
  turnOn: 'Activer le micro',
  opening: 'En attente du micro',
  listening: 'Chante. Merc t’écoute.',
  turnOff: 'Désactiver le micro',
  off: 'Désactiver',
  example: 'Écouter un exemple',
  endExample: 'Arrêter l’exemple',
  exampleNote: 'Une voix d’exemple.',
  micRefused: 'Le micro est resté coupé. Écoute plutôt l’exemple.',
  micTaken: 'Un autre onglet utilise le micro. Ferme-le d’abord.',
  micSilent: 'Ton micro ne donne aucun son. Est-il coupé\u00a0?',
  heard: 'Merc t’entend',
  notes: plural({
    one: '{n}\u00a0note juste',
    many: '{n}\u00a0notes justes',
    other: '{n}\u00a0notes justes',
  }),
  ringSwitch: 'Pas de son\u00a0? Désactive le mode Silencieux.',

  // ── Karaoke Night ──
  singer: 'Voix',
  singerVolume: 'Volume de la voix',

  // ── Piano, guitar, drums ──
  surface: select({
    piano: 'Jouer la note suivante',
    guitar: 'Gratter l’accord',
    drums: 'Frapper la grosse caisse',
  }),
  timing: select({
    on: 'En rythme',
    bitEarly: 'Un peu en avance',
    early: 'En avance',
    bitLate: 'Un peu en retard',
    late: 'En retard',
  }),

  // ── Karaoke Party ──
  song: 'Un mot',
  scan: 'On te rejoint comme ça',
  guests: 'Invités d’exemple',
  cheer: '{name} applaudit',
} satisfies Translation<OneSongMessages>)
