// ============================================================
// The Karaoke studio's guide, in French (fr-FR): what it does, step by step
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What names a button, a heading or a list stands in « » and is that button's
// own word. The two first lines of a step say the same thing with Cloud and
// without (karaoke-room.cloud.messages.fr.ts), so they share their words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeGuideMessages } from './karaoke-guide.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-guide.fr', {
  // ── The way through ──
  previousStep: 'Étape précédente',
  nextStep: 'Étape suivante',
  goToStep: 'Aller à l’étape {n}',
  next: 'Suivant',
  close: 'Fermer',

  // ── The first step ──
  whatItDoes: 'À quoi sert la salle Karaoke',
  playsExamples:
    'Tu y chantes {examples} en karaoké. La voix et la musique de chacune sont sur deux pistes séparées\u00a0: tu peux couper la voix d’origine et garder le groupe, et l’app compte tes notes justes d’après la vraie\u00a0mélodie.',
  theExamples: 'les chansons d’exemple',
  exampleSongs: 'Chansons d’exemple incluses dans\u00a0l’app',
  splitApart: 'Voix et musique séparées',
  lyricsAndScore: 'Paroles, courbe de ta voix et\u00a0score',
  nothingStreamed: 'Ni streaming ni téléchargement.',
  playOffline: 'Tu peux chanter les chansons d’exemple sans\u00a0connexion.',

  // ── The second step, without Cloud ──
  examplesStep: 'Les chansons d’exemple',
  inTheRoom: 'Dans la salle Karaoke',
  tapTitle: 'Appuie sur le titre de la\u00a0chanson',
  tapTitleText:
    'La liste «\u00a0Chansons\u00a0» s’ouvre. Les chansons d’exemple sont sous «\u00a0Exemples\u00a0».',
  pickExample: 'Choisis un exemple',
  pickExampleText: 'La chanson est prête, avec ses\u00a0paroles.',
  inTheStudio: 'Ou choisis-en un dans le\u00a0studio',
  inTheStudioText:
    'La chanson s’ouvre dans la salle Karaoke, où tu la\u00a0chantes.',

  // ── The third step: singing ──
  singIt: 'Chante la chanson',
  muteVocal: 'Coupe la voix d’origine',
  muteVocalText:
    'Appuie sur le micro de scène, à droite, pour couper la voix d’origine et chanter à sa place. Fais-le glisser pour garder cette voix en guide discret, le temps d’apprendre la\u00a0chanson.',
  turnMicOn: 'Active le micro',
  turnMicOnText:
    'Pendant que tu chantes, ta courbe se dessine sur la mélodie tirée de la voix d’origine. À la fin de la prise, le score se calcule note par\u00a0note.',
  addLyrics: 'Ajoute les paroles',
  addLyricsText:
    'Quand des paroles synchronisées existent, la salle les trouve. Sinon, tu peux chercher sur LRCLIB ou ajouter les\u00a0tiennes.',

  // ── The last step: finding a song by singing it ──
  findsSong:
    '{name} trouve une chanson quand tu la chantes ou la fredonnes. Dans le studio, il s’appelle {sing} et se trouve derrière la roue dentée, sous «\u00a0Affichage\u00a0». Tant que Mercury Sing est ouvert dans la salle Karaoke, il apprend à reconnaître les chansons dont les notes sont déjà\u00a0prêtes.',
  tapMic: 'Appuie sur le micro',
  tapMicText: 'Chante ou fredonne quelques secondes de la\u00a0mélodie.',
  pickMatch: 'Choisis la bonne chanson',
  pickMatchText:
    'Les chansons les plus proches de ta mélodie viennent en\u00a0premier.',
  backToRoom: 'Retour dans la salle',
  backToRoomText:
    'La chanson commence dans la salle Karaoke\u00a0: à toi de\u00a0chanter.',
  readySetting: 'Un réglage permet de préparer les chansons à\u00a0l’avance.',
  readySettingText:
    'Dans Plus → Réglages → Karaoke → Mercury\u00a0Sing, tu choisis si l’app prépare les nouvelles chansons, pour que tu puisses les trouver en\u00a0chantant.',
} satisfies Translation<KaraokeGuideMessages>)
