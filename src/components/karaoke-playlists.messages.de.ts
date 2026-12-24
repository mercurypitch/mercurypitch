// ============================================================
// The karaoke playlists, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Who sings an entry is asked in the empty field itself, so that the word
// for the person needs no gender.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokePlaylistsMessages } from './karaoke-playlists.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-playlists.de',
  {
    // ── The list ──
    title: 'Karaoke-Playlists',
    add: 'Neu',
    addTip: 'Noch eine Playlist erstellen',
    none: 'Noch keine Playlists',
    noneText:
      'Erstelle eine Playlist, um Songs für einen Karaoke-Abend zusammenzustellen.',
    create: 'Playlist erstellen',
    newName: 'Neue Playlist',

    // ── One playlist's card ──
    songs: plural({ one: '{n} Song', other: '{n} Songs' }),
    startTip: 'Ersten Song dieser Playlist im Karaoke-Raum singen',
    edit: 'Songs und Gruppen bearbeiten',
    rename: 'Umbenennen',
    delete: 'Playlist löschen',
    save: 'Speichern',
    cancel: 'Abbrechen',

    // ── Deleting one ──
    deleteTitle: 'Playlist löschen?',
    deleteText:
      '„{playlist}“ löschen? Gelöscht wird nur die Playlist. Deine Songs und Aufnahmen bleiben in der Bibliothek.',

    // ── The editor: what is in the playlist ──
    autoSave: 'Änderungen werden automatisch gespeichert',
    inPlaylist: 'In der Playlist ({n})',
    detailed: 'Detailliert',
    detailedTip: 'Pfeile zum Sortieren anzeigen',
    compact: 'Kompakt',
    compactTip: 'Kompakte Liste (ohne Pfeile zum Sortieren)',
    empty:
      'Füge unten Gruppen oder Songs hinzu, um diese Playlist zusammenzustellen.',
    songTag: 'SONG',
    groupTag: 'GRUPPE',
    unknownSong: 'Unbekannter Song',
    unknownGroup: 'Unbekannte Gruppe',
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    remove: 'Entfernen',
    groupSinger: 'Wer singt die ganze Gruppe?',
    singer: 'Wer singt?',
    pickGroup:
      'Wähle diese Gruppe und dann unten die Songs, die hineinkommen sollen',
    groupPicked:
      'Gewählt. Ein Song, den du unten wählst, kommt hinein. Wähle die Gruppe noch mal, um aufzuhören.',

    // ── The editor: what can be added ──
    addTitle: 'Songs & Gruppen hinzufügen',
    dropdowns: 'Menüs',
    dropdownsTip: 'Zu Menüs wechseln',
    pills: 'Knöpfe',
    pillsTip: 'Zu Knöpfen wechseln',
    groupsHeading: 'Gruppen',
    songsHeading: 'Songs',
    pickHint: 'Wähle oben eine Gruppe, um Songs hinzuzufügen',
    addingInto: 'Hinzufügen zu: {group}',
    noSongs: 'Noch keine Songs verfügbar.',
    addGroup: '+ Gruppe hinzufügen\u00a0…',
    addSong: '+ Song hinzufügen\u00a0…',
    groupNotUpdated: 'Die Gruppe konnte nicht geändert werden.',

    // ── Starting it ──
    start: 'Ersten Song im Karaoke-Raum singen',
    songGone: 'Karaoke: Song nicht verfügbar, weiter zum nächsten\u00a0…',
  } satisfies Translation<KaraokePlaylistsMessages>,
  { sameAsEnglish: ['songTag', 'songsHeading'] },
)
