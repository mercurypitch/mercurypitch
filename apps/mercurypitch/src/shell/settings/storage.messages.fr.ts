// ============================================================
// Storage, in French (fr-FR): what the app keeps on the device
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A
// take is an `enregistrement` here: the row counts the sound it keeps.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { StorageMessages } from './storage.messages'

export const MESSAGES = registerCatalog('i18n:storage.fr', {
  // ── The total ──
  kept: select({
    phone: 'Ce que Mercury Pitch garde sur ce téléphone',
    iPad: 'Ce que Mercury Pitch garde sur cet iPad',
    tablet: 'Ce que Mercury Pitch garde sur cette tablette',
  }),
  barTakes: 'Enregistrements {size}',
  barTakesUnread: 'Enregistrements illisibles',
  barVoiceprints: 'empreintes vocales {size}',
  barModels: 'modèles {size}',
  barSongs: 'chansons importées {size}',
  barSongsUnsized: 'chansons importées de taille inconnue',
  barRooms: 'salles gardées {size}',
  barRoomsNone: 'aucune salle gardée',

  // ── Takes ──
  // On a phone 320 px wide the word is wider than its column, so it may part.
  takes: 'Enregis\u00adtrements',
  takesUnread: 'Les enregistrements n’ont pas pu être lus',
  clearTakesLabel: 'Effacer les enregistrements',
  clearTakes: plural({
    one: 'Effacer {n} enregistrement\u00a0?',
    many: 'Effacer {n} d’enregistrements\u00a0?',
    other: 'Effacer {n} enregistrements\u00a0?',
  }),
  clearTakesFailed:
    'Les enregistrements n’ont pas pu être effacés. Ils sont tous encore là.',

  // ── Voiceprints ──
  // The row is narrow, and the line under it has the whole word.
  voiceprints: 'Empreintes',
  voiceprintCount: plural({
    one: '{n} empreinte vocale',
    many: '{n} d’empreintes vocales',
    other: '{n} empreintes vocales',
  }),
  clearVoiceprintsLabel: 'Effacer les empreintes vocales',
  clearVoiceprints: plural({
    one: 'Effacer {n} empreinte\u00a0vocale\u00a0?',
    many: 'Effacer {n} d’empreintes\u00a0vocales\u00a0?',
    other: 'Effacer {n} empreintes\u00a0vocales\u00a0?',
  }),

  // ── Models ──
  models: 'Modèles',
  modelsLine:
    'Le modèle d’analyse de la hauteur et son moteur, inclus dans l’app',

  // ── Imported songs ──
  importedSongs: 'Tes chansons',
  songsNone: select({
    phone: 'Aucune sur ce téléphone',
    iPad: 'Aucune sur cet iPad',
    tablet: 'Aucune sur cette tablette',
  }),
  songsLine: plural({
    one: '{n} chanson. L’original est toujours dans l’app «\u00a0Fichiers\u00a0».',
    many: '{n} de chansons. Les originaux sont toujours dans l’app «\u00a0Fichiers\u00a0».',
    other:
      '{n} chansons. Les originaux sont toujours dans l’app «\u00a0Fichiers\u00a0».',
  }),
  removeSongsLabel: 'Effacer les chansons importées',
  removeSongs: plural({
    one: 'Effacer {n} chanson\u00a0importée\u00a0?',
    many: 'Effacer {n} de chansons\u00a0importées\u00a0?',
    other: 'Effacer {n} chansons\u00a0importées\u00a0?',
  }),
  // The question over it counts from 1, so the text reads right with one
  // song and with many.
  removeSongsText: select({
    phone:
      'La voix et la musique seront effacées de ce téléphone. L’original de chaque chanson est toujours dans l’app «\u00a0Fichiers\u00a0», et les chansons d’exemple\u00a0restent.',
    iPad: 'La voix et la musique seront effacées de cet iPad. L’original de chaque chanson est toujours dans l’app «\u00a0Fichiers\u00a0», et les chansons d’exemple\u00a0restent.',
    tablet:
      'La voix et la musique seront effacées de cette tablette. L’original de chaque chanson est toujours dans l’app «\u00a0Fichiers\u00a0», et les chansons d’exemple\u00a0restent.',
  }),
  songsStuckPhone: plural({
    one: '{n} chanson n’a pas pu être effacée. Elle est toujours sur ce téléphone.',
    many: '{n} de chansons n’ont pas pu être effacées. Elles sont toujours sur ce téléphone.',
    other:
      '{n} chansons n’ont pas pu être effacées. Elles sont toujours sur ce téléphone.',
  }),
  songsStuckIPad: plural({
    one: '{n} chanson n’a pas pu être effacée. Elle est toujours sur cet iPad.',
    many: '{n} de chansons n’ont pas pu être effacées. Elles sont toujours sur cet iPad.',
    other:
      '{n} chansons n’ont pas pu être effacées. Elles sont toujours sur cet iPad.',
  }),
  songsStuckTablet: plural({
    one: '{n} chanson n’a pas pu être effacée. Elle est toujours sur cette tablette.',
    many: '{n} de chansons n’ont pas pu être effacées. Elles sont toujours sur cette tablette.',
    other:
      '{n} chansons n’ont pas pu être effacées. Elles sont toujours sur cette tablette.',
  }),
  examplesNote:
    'Les chansons d’exemple ne sont pas comptées ici\u00a0: elles font partie de l’app, comme les photos de ses salles.',

  // ── Cached rooms ──
  cachedRooms: 'Salles gardées',
  cachedRoomsLine:
    'Aucune pour l’instant\u00a0: toutes les salles sont incluses dans l’app',
  clearCachedRoomsLabel: 'Effacer les salles gardées',

  // ── The buttons ──
  // `Supprimer` is wider than the row's button.
  clear: 'Effacer',
  remove: 'Effacer',

  // ── Start fresh ──
  startFresh: 'Repartir de zéro',
  startFreshLine: select({
    phone: 'Un nouvel identifiant pour ce téléphone',
    iPad: 'Un nouvel identifiant pour cet iPad',
    tablet: 'Un nouvel identifiant pour cette tablette',
  }),
  startFreshTitle: select({
    phone: 'Repartir de zéro sur\u00a0ce\u00a0téléphone\u00a0?',
    iPad: 'Repartir de zéro sur\u00a0cet\u00a0iPad\u00a0?',
    tablet: 'Repartir de zéro sur\u00a0cette\u00a0tablette\u00a0?',
  }),
  startFreshText: select({
    phone:
      'Ce téléphone reçoit un nouvel identifiant. L’historique lié à l’ancien ne sera plus accessible depuis\u00a0ce\u00a0téléphone.',
    iPad: 'Cet iPad reçoit un nouvel identifiant. L’historique lié à l’ancien ne sera plus accessible depuis\u00a0cet\u00a0iPad.',
    tablet:
      'Cette tablette reçoit un nouvel identifiant. L’historique lié à l’ancien ne sera plus accessible depuis\u00a0cette\u00a0tablette.',
  }),
  startFreshYes: 'Repartir de zéro',
} satisfies Translation<StorageMessages>)
