// ============================================================
// The karaoke studio, in French (fr-FR): the songs, their groups, the options
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStudioMessages } from './karaoke-studio.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-studio.fr',
  {
    // ── The bar at the top ──
    group: 'Groupe',
    // On the button under `Groupe`, and on the first row of the groups' own
    // list (`all`): the same words, so that the two are known for one.
    allSongs: 'Toutes les chansons',
    groupShown: 'Groupe\u00a0: {group}',

    // ── The options ──
    options: 'Options du studio',
    view: 'Affichage',
    show: 'Afficher',
    viewSing: 'Chanter',
    viewSongs: 'Chansons',
    more: 'Plus',
    guide: 'Guide',
    settings: 'Réglages',

    // ── The songs ──
    yourSongs: 'Tes chansons',
    collapse: 'Réduire',
    expand: 'Développer',
    noSongs: 'Aucune chanson pour l’instant',
    noSongsInGroup: 'Aucune chanson dans ce groupe',
    noSongsInGroupText:
      'Pour y ajouter une chanson, ouvre «\u00a0Afficher plus\u00a0» sur la carte de la chanson et choisis ce\u00a0groupe.',
    searchHint: 'Chercher une chanson par son nom…',
    found: plural({
      one: '{n}\u00a0trouvée',
      many: '{n}\u00a0trouvées',
      other: '{n}\u00a0trouvées',
    }),
    clearSearch: 'Effacer la recherche',
    cannotSing:
      'Il manque la voix ou la musique\u00a0: cette chanson ne peut pas s’ouvrir dans la\u00a0salle.',

    // ── Deleting every song ──
    deleteAllTip: 'Supprimer toutes les chansons',
    deleteAllTitle: 'Supprimer toutes les chansons\u00a0?',
    deleteAllText: select({
      phone:
        'Tout ce que tu as importé sera supprimé de ce téléphone. Les chansons d’exemple restent dans la salle Karaoke. Cette action est\u00a0irréversible.',
      iPad: 'Tout ce que tu as importé sera supprimé de cet iPad. Les chansons d’exemple restent dans la salle Karaoke. Cette action est\u00a0irréversible.',
      tablet:
        'Tout ce que tu as importé sera supprimé de cette tablette. Les chansons d’exemple restent dans la salle Karaoke. Cette action est\u00a0irréversible.',
    }),
    cancel: 'Annuler',
    deleteAll: 'Tout supprimer',
    allDeleted: 'Toutes les chansons ont été\u00a0supprimées',

    // ── The groups ──
    all: 'Toutes les chansons',
    newGroup: 'Créer un groupe',
    // `Nom du groupe` is 2 px wider than the field.
    groupName: 'Nom',
    saveGroup: 'Enregistrer',
    rename: 'Renommer',
    deleteGroupAndSongs: 'Supprimer le groupe et ses chansons',

    // ── Deleting a group ──
    deleteGroup: 'Supprimer le groupe',
    deleteGroupTitle: 'Supprimer «\u00a0{group}\u00a0»\u00a0?',
    emptyGroupGoes: 'Ce groupe est vide et sera supprimé.',
    groupSongsGo: plural({
      one: '{n}\u00a0chanson et ses pistes gardées seront supprimées définitivement.',
      many: '{n} de chansons et leurs pistes gardées seront supprimées définitivement.',
      other:
        '{n}\u00a0chansons et leurs pistes gardées seront supprimées définitivement.',
    }),
    cannotUndo: 'Cette action est irréversible.',
    deletingGroup: 'Suppression…',
    groupNotDeleted:
      'Le groupe n’a pas pu être supprimé. Tes chansons sont toujours\u00a0là.',

    // ── The songs on the other devices ──
    elsewhere: plural({
      one: '{n}\u00a0chanson sur tes autres\u00a0appareils',
      many: '{n} de chansons sur tes autres\u00a0appareils',
      other: '{n}\u00a0chansons sur tes autres\u00a0appareils',
    }),
    // The count over it can be 1, so the line speaks of any song.
    elsewhereText: select({
      phone:
        'Le son n’est pas sur ce téléphone\u00a0: une chanson ne s’ouvre que sur l’appareil qui l’a\u00a0séparée.',
      iPad: 'Le son n’est pas sur cet iPad\u00a0: une chanson ne s’ouvre que sur l’appareil qui l’a\u00a0séparée.',
      tablet:
        'Le son n’est pas sur cette tablette\u00a0: une chanson ne s’ouvre que sur l’appareil qui l’a\u00a0séparée.',
    }),
    hasLyrics: 'paroles',
    // Beside a size, on one line: `synchronisée` has no room there.
    standardCopy: 'copie en qualité standard',
    highCopy: 'copie en haute qualité',
  } satisfies Translation<KaraokeStudioMessages>,
  { sameAsEnglish: ['guide'] },
)
