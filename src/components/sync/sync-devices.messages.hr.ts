// ============================================================
// Song sync between two devices, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// device's name takes no ending, so it stands behind a colon or opens a
// sentence in the present. `Slobodan` never stands alone beside a size:
// it is `slobodnog prostora`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SyncDevicesMessages } from './sync-devices.messages'

export const MESSAGES = registerCatalog('i18n:sync-devices.hr', {
  title: 'Sinkroniziraj s\u00a0drugim uređajem',
  disconnect: 'Prekini\u00a0vezu',
  close: 'Zatvori',
  previewBuild:
    'Ovo je testna verzija bez poslužitelja koji povezuje uređaje, pa se ovdje ne mogu međusobno pronaći. Sinkronizacija radi u\u00a0pravoj aplikaciji kad su oba uređaja na istoj Wi-\u2060Fi\u00a0mreži.',

  // ── The two big buttons ──
  receiveName: 'Primi pjesme na\u00a0ovom\u00a0uređaju',
  receiveLine:
    'Ovdje dobivaš kod, a upisuješ ga na uređaju na kojem su\u00a0pjesme.',
  sendName: 'Pošalji pjesme s\u00a0ovog\u00a0uređaja',
  sendLine: 'Ovdje upisuješ kod s\u00a0uređaja koji prima\u00a0pjesme.',
  sameWifi: 'Oba uređaja moraju biti na istoj Wi-\u2060Fi\u00a0mreži.',

  // ── The receiving device ──
  waiting: 'Ovaj uređaj čeka drugi: upiši ondje ovaj\u00a0kod…',
  notOpen: 'Sinkronizacija nije pokrenuta.',
  opening: 'Pokretanje sinkronizacije…',
  tryAgain: 'Pokušaj ponovo',
  scanName: 'Skeniraj kod i pošalji pjesme na ovaj uređaj',
  scanHint: 'ili skeniraj ovaj kod\u00a0telefonom',
  // The two hints quote the buttons above, each whole.
  receiveHint:
    'Na uređaju na kojem su tvoje pjesme otvori sobu Karaoke, dodirni gumb za sinkronizaciju, odaberi „Pošalji pjesme s\u00a0ovog uređaja” i\u00a0upiši ovaj\u00a0kod.',
  ownRoom: 'Na ovom uređaju ima {free} slobodnog prostora za\u00a0pjesme.',
  ownRoomOf:
    'Na ovom uređaju ima {free} slobodnog prostora za pjesme (od\u00a0ukupno\u00a0{quota}).',
  ownRoomLow:
    'To nije mnogo: većina pjesama zauzima od\u00a05 do\u00a015\u00a0MB, a\u00a0duga pjesma i\u00a0više.',

  // ── The sending device, before it is connected ──
  codeHint: 'Kod s drugog uređaja',
  connect: 'Poveži',
  connecting: 'Povezivanje…',
  sendHint:
    'Na uređaju koji će primiti pjesme otvori sobu Karaoke, dodirni gumb za sinkronizaciju i\u00a0odaberi „Primi pjesme na ovom uređaju”. Ondje se pojavi kod koji upisuješ\u00a0ovdje.',
  connectingOther: 'Povezivanje s\u00a0drugim uređajem…',

  // ── Connected ──
  connected: 'Veza uspostavljena: {device}',
  connectedFree: 'Veza uspostavljena: {device}, {free} slobodnog\u00a0prostora',
  // The first stands behind that colon, the second opens `tooMuch`.
  anotherDevice: 'drugi uređaj',
  thatDevice: 'Drugi uređaj',
  nearlyFull:
    'Drugi uređaj je skoro pun. Pjesme za koje nema mjesta označene su u\u00a0popisu\u00a0ispod.',
  allSongs: 'Sve pjesme',
  selectAll: 'Odaberi sve',
  selectMissing: 'Odaberi pjesme koje nedostaju',
  // In parentheses: behind `koje nedostaju` the group would be where they
  // are missing.
  selectInGroup: '{select} (u\u00a0ovoj\u00a0grupi)',

  // ── The songs to send ──
  sendSong: 'Pošalji pjesmu: {song}',
  // Fills {song} for a song without a title.
  thisSong: 'bez naslova',
  untitled: 'Bez naslova',
  tooBig: 'Oko {size}, previše za drugi\u00a0uređaj',
  alreadyThere: 'Već na drugom uređaju',
  gettingReady: 'Priprema za slanje…',
  noAudio:
    'Zvučna datoteka ove pjesme nije na ovom uređaju, pa se pjesma ne\u00a0može\u00a0poslati',
  nothingToSend:
    'Zasad nema pjesama za slanje. Nove se pojave ovdje čim budu\u00a0spremne.',
  send: 'Pošalji',
  sendSongs: plural({
    one: 'Pošalji {n}\u00a0pjesmu ({size})',
    few: 'Pošalji {n}\u00a0pjesme ({size})',
    other: 'Pošalji {n}\u00a0pjesama ({size})',
  }),
  tooMuch:
    '{device} nema toliko slobodnog prostora. Ukloni kvačicu s\u00a0nekoliko pjesama i\u00a0pokušaj\u00a0ponovo.',
  queued: plural({
    one: 'Još {n}\u00a0pjesma čeka\u00a0slanje',
    few: 'Još {n}\u00a0pjesme čekaju\u00a0slanje',
    other: 'Još {n}\u00a0pjesama čeka\u00a0slanje',
  }),
  stopAfter: 'Stani nakon ove',

  // ── The songs sent and received ──
  clearFinished: 'Ukloni dovršene',
  packing: 'Priprema {pct}\u00a0%',
  preparing: 'Priprema se. To može potrajati koju minutu',
  transferring: '{state} {pct}\u00a0%',
  sending: 'Slanje',
  receiving: 'Primanje',
  sent: 'Poslano',
  received: 'U tvojoj zbirci',
  alreadyOut: 'Već na drugom uređaju',
  alreadyIn: 'Već u ovoj zbirci',
  failed: 'Nije dovršeno',
  // The speed in parentheses: the figures bring decimal commas of their own.
  numbers: '{size} za {time} ({speed})',
  closing:
    'Ovaj prozor slobodno zatvori: prijenos se nastavlja, mala oznaka u\u00a0kutu pokazuje dokle je stigao, a\u00a0uređaji ostaju\u00a0povezani.',
} satisfies Translation<SyncDevicesMessages>)
