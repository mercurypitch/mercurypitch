// ============================================================
// A song's card in the karaoke studio, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// state of the song agrees with `pjesma`, and so do the marks: `Ogledna`,
// `Tvoja`. The song's voice is `vokal` and the rest of it `matrica`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongCardMessages } from './karaoke-song-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-song-card.hr',
  {
    // ── Where the song is from ──
    example: 'Ogledna',
    yourSong: 'Tvoja',
    compactCopy: 'Manja kopija',
    compactCopyTip:
      'Stigla je s drugog uređaja, u standardnoj kvaliteti. Izvornik u punoj kvaliteti ostaje na uređaju koji ga je\u00a0razdvojio.',

    // ── How far the app has got with it ──
    waiting: 'Čeka slanje',
    processing: 'Obrada… {percent}',
    finishing: 'Završavanje… {percent}, još traje',
    saving: 'Spremanje traka…',
    completed: 'Dovršena',
    failed: 'Obrada nije uspjela',
    cancelled: 'Otkazana prije kraja',
    interrupted: 'Prekinuta prije kraja',
    notFinished: 'Nije dovršena',
    deleteCard: 'Izbriši ovu\u00a0karticu.',

    // ── When it came, and its size ──
    created: 'Dodano',
    onDevice: 'Na ovom uređaju',
    stemsSize: 'Trake {size}',
    originalSize: 'izvornik {size}',
    sizeUnknown: 'veličina nekih dijelova nije poznata',

    // ── Its group ──
    group: 'Grupa',
    noGroup: 'Bez grupe',
    chooseGroup: 'Dodaj u grupu',
    leaveGroup: 'Ukloni iz grupe',
    newGroup: 'Naziv nove grupe',
    makeGroup: 'Izradi grupu i dodaj pjesmu',
    groupNotChanged: 'Grupa nije\u00a0promijenjena.',
    groupNotMade: 'Dodavanje pjesme u novu grupu nije\u00a0uspjelo.',
    groupNotLeft: 'Pjesma nije uklonjena iz\u00a0grupe.',

    // ── Its stems ──
    stems: 'Dostupne trake',
    vocal: 'Vokal',
    instrumental: 'Matrica',
    midi: 'MIDI',
    pickStem: select({
      vocal: 'Odaberi vokal za miks',
      instrumental: 'Odaberi matricu za miks',
      'vocal-midi': 'Odaberi MIDI za miks',
    }),
    dropStem: select({
      vocal: 'Ukloni vokal iz miksa',
      instrumental: 'Ukloni matricu iz miksa',
      'vocal-midi': 'Ukloni MIDI iz miksa',
    }),
    mercurySing: 'Mercury Sing',
    indexed: 'Mercury Sing može pronaći ovu pjesmu',
    indexAgain: 'Ponovo analiziraj pjesmu za Mercury Sing',
    index: 'Analiziraj pjesmu za Mercury Sing',
    replaceStem: select({
      vocal: 'Zamijeni vokal',
      instrumental: 'Zamijeni matricu',
    }),
    addStem: select({
      vocal: 'Dodaj vokal',
      instrumental: 'Dodaj matricu',
    }),
    stemReplaced: select({
      vocal: 'Vokal je zamijenjen',
      instrumental: 'Matrica je zamijenjena',
    }),
    stemAdded: select({
      vocal: 'Vokal je dodan',
      instrumental: 'Matrica je dodana',
    }),
    stemFailed: select({
      vocal: 'Vokal nije spremljen',
      instrumental: 'Matrica nije spremljena',
    }),

    // ── What to do with it ──
    singInRoom: 'Pjevaj u sobi Karaoke',
    mix: 'Miksaj',
    retry: 'Pokušaj ponovo',
    processAgain: 'Obradi ponovo',
    showMore: 'Prikaži više',
    showLess: 'Prikaži manje',

    // ── Deleting it ──
    deleteSong: 'Izbriši ovu pjesmu',
    deleteTitle: 'Izbrisati ovu pjesmu?',
    deleteText: select({
      phone:
        'S ovog telefona izbrisat će se pjesma i sve što je iz nje nastalo. Ovo se ne može\u00a0poništiti.',
      iPad: 'S ovog iPada izbrisat će se pjesma i sve što je iz nje nastalo. Ovo se ne može\u00a0poništiti.',
      tablet:
        'S ovog tableta izbrisat će se pjesma i sve što je iz nje nastalo. Ovo se ne može\u00a0poništiti.',
    }),
    cancel: 'Odustani',
    delete: 'Izbriši',
    deleted: 'Pjesma je izbrisana',
    notFullyDeleted:
      'Pjesma nije izbrisana do kraja: može se vratiti kad ponovo otvoriš aplikaciju. Izbriši je još\u00a0jednom.',
  } satisfies Translation<KaraokeSongCardMessages>,
  { sameAsEnglish: ['midi', 'mercurySing'] },
)
