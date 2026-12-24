// ============================================================
// A song's card in the karaoke studio, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongCardMessages } from './karaoke-song-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-song-card.de',
  {
    // ── Where the song is from ──
    example: 'Beispiel',
    yourSong: 'Dein Song',
    compactCopy: 'Kompakte Kopie',
    compactCopyTip:
      'Von einem anderen Gerät empfangen, in Standardqualität. Das Original in voller Qualität bleibt auf dem Gerät, das den Song getrennt hat.',

    // ── How far the app has got with it ──
    waiting: 'Wartet, bis er gesendet wird',
    processing: 'Wird verarbeitet\u00a0… {percent}',
    finishing: 'Gleich fertig\u00a0… {percent}, läuft noch',
    saving: 'Spuren werden gespeichert\u00a0…',
    completed: 'Fertig',
    failed: 'Konnte nicht verarbeitet werden',
    cancelled: 'Vor dem Ende abgebrochen',
    interrupted: 'Vor dem Ende unterbrochen',
    notFinished: 'Nicht fertig geworden',
    deleteCard: 'Lösche diese Karte.',

    // ── When it came, and its size ──
    created: 'Erstellt',
    onDevice: 'Auf diesem Gerät',
    stemsSize: 'Spuren {size}',
    originalSize: 'Original {size}',
    sizeUnknown: 'einige Teile nicht gemessen',

    // ── Its group ──
    group: 'Gruppe',
    noGroup: 'Keine Gruppe',
    chooseGroup: 'Einer Gruppe zuordnen',
    leaveGroup: 'Aus der Gruppe nehmen',
    newGroup: 'Name der neuen Gruppe',
    makeGroup: 'Erstellen und zuordnen',
    groupNotChanged: 'Die Gruppe konnte nicht geändert werden.',
    groupNotMade: 'Die Gruppe konnte nicht erstellt und zugeordnet werden.',
    groupNotLeft: 'Der Song konnte nicht aus seiner Gruppe genommen werden.',

    // ── Its stems ──
    stems: 'Verfügbare Spuren',
    vocal: 'Gesang',
    instrumental: 'Musik',
    midi: 'MIDI',
    pickStem: select({
      vocal: 'Gesang zum Mischen wählen',
      instrumental: 'Instrumental zum Mischen wählen',
      'vocal-midi': 'MIDI zum Mischen wählen',
    }),
    dropStem: select({
      vocal: 'Gesang abwählen',
      instrumental: 'Instrumental abwählen',
      'vocal-midi': 'MIDI abwählen',
    }),
    mercurySing: 'Mercury Sing',
    indexed: 'Mercury Sing kann diesen Song finden',
    indexAgain: 'Song noch mal für Mercury Sing analysieren',
    index: 'Song für Mercury Sing analysieren',
    replaceStem: select({
      vocal: 'Gesangsspur ersetzen',
      instrumental: 'Instrumentalspur ersetzen',
    }),
    addStem: select({
      vocal: 'Gesangsspur hinzufügen',
      instrumental: 'Instrumentalspur hinzufügen',
    }),
    stemReplaced: select({
      vocal: 'Gesang ersetzt',
      instrumental: 'Instrumental ersetzt',
    }),
    stemAdded: select({
      vocal: 'Gesang hinzugefügt',
      instrumental: 'Instrumental hinzugefügt',
    }),
    stemFailed: select({
      vocal: 'Der Gesang konnte nicht aktualisiert werden',
      instrumental: 'Das Instrumental konnte nicht aktualisiert werden',
    }),

    // ── What to do with it ──
    singInRoom: 'Im Karaoke-Raum singen',
    mix: 'Mischen',
    retry: 'Noch mal versuchen',
    processAgain: 'Neu verarbeiten',
    showMore: 'Mehr anzeigen',
    showLess: 'Weniger anzeigen',

    // ── Deleting it ──
    deleteSong: 'Diesen Song löschen',
    deleteTitle: 'Diesen Song löschen?',
    deleteText: select({
      phone:
        'Der Song wird von diesem Handy gelöscht, mit allem, was daraus entstanden ist. Das lässt sich nicht rückgängig machen.',
      iPad: 'Der Song wird von diesem iPad gelöscht, mit allem, was daraus entstanden ist. Das lässt sich nicht rückgängig machen.',
      tablet:
        'Der Song wird von diesem Tablet gelöscht, mit allem, was daraus entstanden ist. Das lässt sich nicht rückgängig machen.',
    }),
    cancel: 'Abbrechen',
    delete: 'Löschen',
    deleted: 'Song gelöscht',
    notFullyDeleted:
      'Dieser Song wurde nicht ganz gelöscht: Nach einem Neustart der App kann er wieder auftauchen. Lösche ihn noch mal.',
  } satisfies Translation<KaraokeSongCardMessages>,
  { sameAsEnglish: ['midi', 'mercurySing'] },
)
