// ============================================================
// The karaoke studio, in Italian (it-IT): the songs, their groups, the options
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStudioMessages } from './karaoke-studio.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio.it', {
  // ── The bar at the top ──
  group: 'Gruppo',
  // On the button under `Gruppo`, and on the first row of the groups' own
  // list (`all`): the same words, so that the two are known for one.
  allSongs: 'Tutte le canzoni',
  groupShown: 'Gruppo: {group}',

  // ── The options ──
  options: 'Opzioni dello studio',
  view: 'Vista',
  show: 'Mostra',
  viewSing: 'Canta',
  viewSongs: 'Canzoni',
  more: 'Altro',
  guide: 'Guida',
  settings: 'Impostazioni',

  // ── The songs ──
  yourSongs: 'Le tue canzoni',
  collapse: 'Comprimi',
  expand: 'Espandi',
  noSongs: 'Ancora nessuna canzone',
  noSongsInGroup: 'Nessuna canzone in questo gruppo',
  noSongsInGroupText:
    'Per aggiungerne una, tocca “Mostra altro” sulla scheda della canzone e scegli questo\u00a0gruppo.',
  searchHint: 'Cerca una canzone per nome…',
  found: plural({
    one: '{n}\u00a0canzone',
    many: '{n}\u00a0di\u00a0canzoni',
    other: '{n}\u00a0canzoni',
  }),
  clearSearch: 'Cancella la ricerca',
  cannotSing:
    'A questa canzone manca la voce o la base, quindi la stanza non può\u00a0riprodurla.',

  // ── Deleting every song ──
  deleteAllTip: 'Elimina tutte le canzoni',
  deleteAllTitle: 'Eliminare tutte le canzoni?',
  deleteAllText: select({
    phone:
      'Tutto quello che hai importato verrà eliminato da questo telefono. Le canzoni di esempio restano nella stanza Karaoke. Questa azione è\u00a0irreversibile.',
    iPad: 'Tutto quello che hai importato verrà eliminato da questo iPad. Le canzoni di esempio restano nella stanza Karaoke. Questa azione è\u00a0irreversibile.',
    tablet:
      'Tutto quello che hai importato verrà eliminato da questo tablet. Le canzoni di esempio restano nella stanza Karaoke. Questa azione è\u00a0irreversibile.',
  }),
  cancel: 'Annulla',
  deleteAll: 'Elimina tutte',
  allDeleted: 'Tutte le canzoni sono state\u00a0eliminate',

  // ── The groups ──
  all: 'Tutte le canzoni',
  newGroup: 'Crea un gruppo',
  // `Nome del gruppo` is wider than the field.
  groupName: 'Nome',
  saveGroup: 'Salva',
  rename: 'Rinomina',
  deleteGroupAndSongs: 'Elimina il gruppo e le sue canzoni',

  // ── Deleting a group ──
  deleteGroup: 'Elimina il gruppo',
  deleteGroupTitle: 'Eliminare “{group}”?',
  emptyGroupGoes: 'Questo gruppo è vuoto e verrà\u00a0eliminato.',
  groupSongsGo: plural({
    one: '{n}\u00a0canzone e le sue tracce conservate verranno eliminate definitivamente.',
    many: '{n}\u00a0di canzoni e le loro tracce conservate verranno eliminate definitivamente.',
    other:
      '{n}\u00a0canzoni e le loro tracce conservate verranno eliminate definitivamente.',
  }),
  cannotUndo: 'Questa azione è irreversibile.',
  deletingGroup: 'Eliminazione…',
  groupNotDeleted:
    'Il gruppo non è stato eliminato. Le tue canzoni ci sono\u00a0ancora.',

  // ── The songs on the other devices ──
  elsewhere: plural({
    one: '{n}\u00a0canzone sui tuoi altri\u00a0dispositivi',
    many: '{n}\u00a0di canzoni sui tuoi altri\u00a0dispositivi',
    other: '{n}\u00a0canzoni sui tuoi altri\u00a0dispositivi',
  }),
  // The count over it can be 1, so the line speaks of any song.
  elsewhereText: select({
    phone:
      'L’audio non è su questo telefono: una canzone si apre solo sul dispositivo che l’ha\u00a0separata.',
    iPad: 'L’audio non è su questo iPad: una canzone si apre solo sul dispositivo che l’ha\u00a0separata.',
    tablet:
      'L’audio non è su questo tablet: una canzone si apre solo sul dispositivo che l’ha\u00a0separata.',
  }),
  hasLyrics: 'testo',
  // Beside a size, on one line: `sincronizzata` has no room there.
  standardCopy: 'copia in qualità standard',
  highCopy: 'copia in alta qualità',
} satisfies Translation<KaraokeStudioMessages>)
