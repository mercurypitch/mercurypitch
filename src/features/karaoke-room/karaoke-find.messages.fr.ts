// ============================================================
// Mercury Sing in the Karaoke room, in French (fr-FR): finding a song by singing
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// Merc is the one who listens: `micDenied` names him. A song is got ready for
// Mercury Sing, the sheet's own name, as on the song's card in the studio.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeFindMessages } from './karaoke-find.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-find.fr', {
  // ── What the sheet is doing, under its title ──
  starting: 'Le micro se prépare.',
  listening:
    'Chante un passage d’une chanson de la liste, celui que tu\u00a0veux.',
  quiet: 'Merc n’écoute plus\u00a0: tu as arrêté de\u00a0chanter.',
  // The button asks the app to listen: `Réécouter` would be the singer's own
  // listening.
  listenAgain: 'Chanter à nouveau',
  micDenied: 'Merc a besoin du micro pour\u00a0t’entendre.',
  noSongs: 'Il n’y a pas encore de chanson à\u00a0trouver.',
  joining: 'La chanson te rejoint.',

  // ── The songs it listens for ──
  listeningFor: 'Recherche parmi ces chansons',
  fromTheTop: 'Appuie sur une chanson pour la lancer depuis le\u00a0début.',

  // ── A song in that list it cannot find yet: a line under its title ──
  readying: 'Préparation pour Mercury\u00a0Sing, {percent}',
  willReady: 'Préparation pour Mercury\u00a0Sing',
  readyAfterSinging: 'Se prépare quand tu arrêtes de\u00a0chanter',
  readyAfterMic: 'Se prépare quand le micro est\u00a0libre',
  // Another song than the row's: the one on the stage.
  readyAfterSong: 'Se prépare quand la chanson en cours est en\u00a0pause',
  looking: 'Recherche de ses notes',
  readyNext: 'Prête\u00a0: chante à nouveau pour la\u00a0trouver',
  tooLong: 'Trop longue pour Mercury\u00a0Sing',
  noSinging: 'Aucun chant détecté dans cette\u00a0chanson',
  unreadable: 'Fichier illisible',
  turnNotesOn:
    'Affiche ses notes une fois pour pouvoir la trouver en\u00a0chantant',

  // ── The songs that come closest ──
  closest: 'Les plus proches',
  fromWhereYouAre:
    'Appuie sur ta chanson\u00a0: elle part de là où tu en\u00a0es.',
  // `Lecture` is the player's word: it names what is playing.
  play: 'Lancer',
  thisOne: 'Celle-ci\u00a0?',

  // ── A notice ──
  songGone: 'Cette chanson n’est plus dans la\u00a0salle.',
} satisfies Translation<KaraokeFindMessages>)
