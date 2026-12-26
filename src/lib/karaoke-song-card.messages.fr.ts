// ============================================================
// A song's card in the karaoke studio, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Every state agrees with `la chanson`, whose card it is.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongCardMessages } from './karaoke-song-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-song-card.fr',
  {
    // ── Where the song is from ──
    example: 'Exemple',
    yourSong: 'Ta chanson',
    compactCopy: 'Copie allégée',
    compactCopyTip:
      'Reçue d’un autre appareil, en qualité standard. L’original, en pleine qualité, reste sur l’appareil qui l’a séparé.',

    // ── How far the app has got with it ──
    waiting: 'En attente d’envoi',
    processing: 'Traitement… {percent}',
    finishing: 'Presque prête… {percent}, en cours',
    saving: 'Stockage des pistes…',
    completed: 'Terminée',
    failed: 'Le traitement n’a pas abouti',
    cancelled: 'Annulée avant la fin',
    interrupted: 'Interrompue avant la fin',
    notFinished: 'Non terminée',
    deleteCard: 'Supprime cette carte.',

    // ── When it came, and its size ──
    // The day stands under it: `Ajoutée le`, then the date.
    created: 'Ajoutée le',
    onDevice: 'Sur cet appareil',
    stemsSize: 'Pistes\u00a0: {size}',
    originalSize: 'original\u00a0: {size}',
    sizeUnknown: 'certaines parties non mesurées',

    // ── Its group ──
    group: 'Groupe',
    noGroup: 'Aucun groupe',
    chooseGroup: 'Ajouter à un groupe',
    leaveGroup: 'Retirer du groupe',
    newGroup: 'Nom du nouveau groupe',
    makeGroup: 'Créer et ajouter la chanson',
    groupNotChanged: 'Le groupe n’a pas pu être changé.',
    groupNotMade:
      'L’app n’a pas pu créer le groupe et y ajouter la\u00a0chanson.',
    groupNotLeft: 'La chanson n’a pas pu être retirée de son\u00a0groupe.',

    // ── Its stems ──
    stems: 'Pistes disponibles',
    vocal: 'Voix',
    instrumental: 'Musique',
    midi: 'MIDI',
    pickStem: select({
      vocal: 'Choisir la voix d’origine pour le mix',
      instrumental: 'Choisir la musique pour le mix',
      'vocal-midi': 'Choisir le MIDI pour le mix',
    }),
    dropStem: select({
      vocal: 'Retirer la voix d’origine du mix',
      instrumental: 'Retirer la musique du mix',
      'vocal-midi': 'Retirer le MIDI du mix',
    }),
    mercurySing: 'Mercury Sing',
    indexed: 'Mercury Sing peut trouver cette chanson',
    indexAgain: 'Analyser à nouveau la chanson pour Mercury Sing',
    index: 'Analyser la chanson pour Mercury Sing',
    replaceStem: select({
      vocal: 'Remplacer la piste de la voix',
      instrumental: 'Remplacer la piste de la musique',
    }),
    addStem: select({
      vocal: 'Ajouter une piste pour la voix',
      instrumental: 'Ajouter une piste pour la musique',
    }),
    stemReplaced: select({
      vocal: 'Voix remplacée',
      instrumental: 'Musique remplacée',
    }),
    stemAdded: select({
      vocal: 'Voix ajoutée',
      instrumental: 'Musique ajoutée',
    }),
    stemFailed: select({
      vocal: 'La piste de la voix n’a pas pu être mise à\u00a0jour',
      instrumental: 'La piste de la musique n’a pas pu être mise à\u00a0jour',
    }),

    // ── What to do with it ──
    singInRoom: 'Chanter en Karaoke',
    mix: 'Mixer',
    retry: 'Réessayer',
    processAgain: 'Traiter à nouveau',
    showMore: 'Afficher plus',
    showLess: 'Afficher moins',

    // ── Deleting it ──
    deleteSong: 'Supprimer cette chanson',
    deleteTitle: 'Supprimer cette chanson\u00a0?',
    deleteText: select({
      phone:
        'Elle sera supprimée de ce téléphone, avec tout ce qui en a été tiré. Cette action est\u00a0irréversible.',
      iPad: 'Elle sera supprimée de cet iPad, avec tout ce qui en a été tiré. Cette action est\u00a0irréversible.',
      tablet:
        'Elle sera supprimée de cette tablette, avec tout ce qui en a été tiré. Cette action est\u00a0irréversible.',
    }),
    cancel: 'Annuler',
    delete: 'Supprimer',
    deleted: 'Chanson supprimée',
    notFullyDeleted:
      'Cette chanson n’est pas entièrement supprimée\u00a0: elle peut réapparaître à la réouverture de l’app. Supprime-la à\u00a0nouveau.',
  } satisfies Translation<KaraokeSongCardMessages>,
  { sameAsEnglish: ['midi', 'mercurySing'] },
)
