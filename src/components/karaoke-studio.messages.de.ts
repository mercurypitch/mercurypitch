// ============================================================
// The karaoke studio, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStudioMessages } from './karaoke-studio.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-studio.de',
  {
    // ── The bar at the top ──
    group: 'Gruppe',
    allSongs: 'Alle Songs',
    groupShown: 'Gruppe: {group}',

    // ── The options ──
    // With a hyphen: `Studiooptionen` has two o's in a row.
    options: 'Studio-Optionen',
    view: 'Ansicht',
    show: 'Anzeigen',
    viewSing: 'Singen',
    viewSongs: 'Songs',
    more: 'Mehr',
    guide: 'Anleitung',
    settings: 'Einstellungen',

    // ── The songs ──
    yourSongs: 'Deine Songs',
    collapse: 'Einklappen',
    expand: 'Ausklappen',
    noSongs: 'Noch keine Songs',
    noSongsInGroup: 'Noch keine Songs in dieser Gruppe',
    noSongsInGroupText:
      'Um einen Song hinzuzufügen, tippe auf seiner Karte auf „Mehr anzeigen“ und wähle diese Gruppe.',
    searchHint: 'Songs nach Titel suchen\u00a0…',
    found: plural({ one: '{n} gefunden', other: '{n} gefunden' }),
    clearSearch: 'Suche löschen',
    cannotSing:
      'Diesem Song fehlt der Gesang oder die Musik, deshalb kann der Raum ihn nicht abspielen.',

    // ── Deleting every song ──
    deleteAllTip: 'Alle Songs löschen',
    deleteAllTitle: 'Alle Songs löschen?',
    deleteAllText: select({
      phone:
        'Alles, was du importiert hast, wird von diesem Handy gelöscht. Die Beispielsongs bleiben im Karaoke-Raum. Das lässt sich nicht rückgängig machen.',
      iPad: 'Alles, was du importiert hast, wird von diesem iPad gelöscht. Die Beispielsongs bleiben im Karaoke-Raum. Das lässt sich nicht rückgängig machen.',
      tablet:
        'Alles, was du importiert hast, wird von diesem Tablet gelöscht. Die Beispielsongs bleiben im Karaoke-Raum. Das lässt sich nicht rückgängig machen.',
    }),
    cancel: 'Abbrechen',
    deleteAll: 'Alle löschen',
    allDeleted: 'Alle Songs gelöscht',

    // ── The groups ──
    all: 'Alle',
    newGroup: 'Neue Gruppe erstellen',
    groupName: 'Gruppenname',
    saveGroup: 'Speichern',
    rename: 'Umbenennen',
    deleteGroupAndSongs: 'Gruppe und ihre Songs löschen',

    // ── Deleting a group ──
    deleteGroup: 'Gruppe löschen',
    deleteGroupTitle: '„{group}“ löschen?',
    emptyGroupGoes: 'Die leere Gruppe wird gelöscht.',
    groupSongsGo: plural({
      one: '{n} Song und seine gespeicherten Spuren werden endgültig gelöscht.',
      other:
        '{n} Songs und ihre gespeicherten Spuren werden endgültig gelöscht.',
    }),
    cannotUndo: 'Das lässt sich nicht rückgängig machen.',
    deletingGroup: 'Wird gelöscht\u00a0…',
    groupNotDeleted:
      'Die Gruppe konnte nicht gelöscht werden. Deine Songs sind noch da.',

    // ── The songs on the other devices ──
    elsewhere: plural({
      one: '{n} Song auf deinen anderen Geräten',
      other: '{n} Songs auf deinen anderen Geräten',
    }),
    elsewhereText: select({
      phone:
        'Das Audio ist nicht auf diesem Handy, deshalb laufen diese Songs nur dort, wo sie getrennt wurden.',
      iPad: 'Das Audio ist nicht auf diesem iPad, deshalb laufen diese Songs nur dort, wo sie getrennt wurden.',
      tablet:
        'Das Audio ist nicht auf diesem Tablet, deshalb laufen diese Songs nur dort, wo sie getrennt wurden.',
    }),
    hasLyrics: 'Text',
    standardCopy: 'Kopie in Standardqualität',
    highCopy: 'Kopie in hoher Qualität',
  } satisfies Translation<KaraokeStudioMessages>,
  { sameAsEnglish: ['viewSongs'] },
)
