// ============================================================
// A song of the singer's own, in French (fr-FR): Cloud's, in the Karaoke
// room, its studio and the studio's guide
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The buttons named in the guide are quoted as they stand on the screen.
// What the guide says of the vocals, the band and the score, it says in the
// words of the build without Cloud (karaoke-guide.messages.fr.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeRoomCloudMessages } from './karaoke-room.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room-cloud.fr', {
  // ── The room ──
  separating: plural({
    one: 'Séparation\u00a0: {n}',
    many: 'Séparation\u00a0: {n}',
    other: 'Séparation\u00a0: {n}',
  }),
  importsAppear: 'Les chansons que tu importes apparaissent\u00a0ici.',

  // ── A song that is no longer on the device ──
  onServer:
    'Notre serveur a encore la chanson. Si tu la télécharges à nouveau, aucune chanson n’est\u00a0décomptée.',
  // `Télécharger à nouveau` is five characters too wide for the button; the
  // line beside it says that it is once more.
  downloadAgain: 'Télécharger',
  importAgain:
    'Retire la chanson, puis importe-la à nouveau depuis «\u00a0Fichiers\u00a0». Si tu la sépares à nouveau, 1\u00a0chanson est\u00a0décomptée.',

  // ── The studio's Sing view ──
  importInstead: 'Importer plutôt une chanson',

  // ── The guide's first step: what the Karaoke tab does ──
  turnsSong:
    'La salle transforme {song} en karaoké\u00a0: la voix et la musique sont séparées sur deux pistes. Tu peux donc couper la voix d’origine et garder le groupe, et l’app compte tes notes justes d’après la vraie\u00a0mélodie.',
  songFile: 'un de tes fichiers audio',
  bringYourOwn: 'Tes fichiers MP3, M4A, WAV ou\u00a0FLAC',
  nothingStreamed:
    'Pas de streaming, et rien n’est téléchargé à ta\u00a0place.',
  youSupply:
    'Tu fournis le fichier, et notre serveur sépare la voix et la\u00a0musique.',

  // ── Its second step: how a song is added ──
  addSong: 'Ajoute une chanson',
  importSong: 'Importer une chanson',
  tapImport: 'Appuie sur «\u00a0Importer une chanson\u00a0»',
  tapImportText:
    'Le bouton est au-dessus des chansons, ici et dans la liste «\u00a0Chansons\u00a0» de la salle\u00a0Karaoke.',
  pickFromFiles: 'Choisis des chansons dans «\u00a0Fichiers\u00a0»',
  pickFromFilesText:
    'MP3, M4A, WAV ou FLAC, 12\u00a0minutes au plus chacune. Une page te dit combien de chansons seront décomptées, et rien n’est envoyé tant que tu n’as pas appuyé sur «\u00a0Séparer\u00a0».',
  tapSeparate: 'Appuie sur «\u00a0Séparer\u00a0»',
  tapSeparateText:
    'Notre serveur sépare la voix et la musique de chaque chanson. Dans la salle Karaoke, la liste «\u00a0Tes chansons\u00a0» montre où en est\u00a0chacune.',

  // ── Its last step: finding a song by singing it ──
  findsYourSong:
    '{name} trouve une de tes chansons quand tu la chantes ou la fredonnes. Dans le studio, il s’appelle {sing} et se trouve derrière la roue dentée, sous «\u00a0Affichage\u00a0». Il connaît chaque chanson que tu sépares dans le studio, sauf si tu désactives «\u00a0Préparer les chansons à l’avance\u00a0» dans les réglages. Et tant que Mercury Sing est ouvert dans la salle Karaoke, il apprend aussi à reconnaître les chansons dont les notes sont déjà\u00a0prêtes.',
} satisfies Translation<KaraokeRoomCloudMessages>)
