// ============================================================
// Why a song did not go across, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// line that both devices read says `uređaj koji šalje` or `uređaj koji
// prima`, which is true on each. A device's name takes no ending, so it
// stands before a colon.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SyncReasonMessages } from './sync-reason.messages'

export const MESSAGES = registerCatalog('i18n:sync-reason.hr', {
  // ── The song was on its way, or about to be ──
  stoppedAnswering:
    'Drugi uređaj više ne odgovara. Provjeri je li mu zaslon uključen i\u00a0je li i\u00a0dalje na istoj Wi-\u2060Fi mreži. Zatim pokušaj\u00a0ponovo.',
  stoppedSending:
    'Slanje je stalo. Provjeri je li na oba uređaja zaslon uključen i\u00a0jesu li i\u00a0dalje na istoj\u00a0mreži.',
  connectionClosed: 'Veza s\u00a0drugim uređajem je\u00a0prekinuta.',
  closedBeforeOffer:
    'Veza s\u00a0drugim uređajem se prekinula prije nego što mu je pjesma\u00a0ponuđena.',
  partNotHere: 'Tog dijela nema u\u00a0ovoj\u00a0pošiljci.',
  partNeverPacked:
    'Uređaj koji prima pjesmu tražio je dio kojeg nema u\u00a0ovoj\u00a0pošiljci.',
  partNotIntact: select({
    'stem:vocal': 'Izvorni vokal je oštećen u\u00a0prijenosu.',
    'stem:instrumental': 'Matrica je oštećena u\u00a0prijenosu.',
    prep: 'Tekst i\u00a0note su oštećeni u\u00a0prijenosu.',
  }),
  sentTooMuch: 'Poslano je više nego što je bilo\u00a0najavljeno.',
  transferUnfinished: 'Prijenos nije dovršen.',
  importUnfinished: 'Uvoz nije dovršen.',
  notAccepted: 'Drugi uređaj nije prihvatio\u00a0pjesmu.',

  // ── The song never left the sending device ──
  notConnected: 'Veza s\u00a0drugim uređajem više nije\u00a0aktivna.',
  relayed:
    'Ovi uređaji komuniciraju samo preko posredničkog poslužitelja, a\u00a0pjesme su prevelike za taj put. Spoji oba na istu Wi-\u2060Fi mrežu i\u00a0pokušaj\u00a0ponovo.',
  routeUnknown:
    'Izravna veza između ovih uređaja nije potvrđena, pa pjesma nije poslana. Pričekaj trenutak i\u00a0ponovo dodirni\u00a0„Pošalji”.',
  noRoomThereRoughly:
    '{device}: oko {free} slobodnog prostora, a\u00a0ovoj pjesmi treba otprilike {needs}. Oslobodi prostor na tom uređaju i\u00a0pokušaj\u00a0ponovo.',
  noRoomThereRoughlyUnnamed:
    'Na drugom uređaju ima oko {free} slobodnog prostora, a\u00a0ovoj pjesmi treba otprilike {needs}. Oslobodi prostor na tom uređaju i\u00a0pokušaj\u00a0ponovo.',
  noRoomThere:
    '{device}: oko {free} slobodnog prostora, a\u00a0ovoj pjesmi treba {needs}.',
  noRoomThereUnnamed:
    'Na uređaju koji prima pjesmu ima oko {free} slobodnog prostora, a\u00a0pjesmi treba {needs}.',
  droppedWhilePacking:
    'Veza s\u00a0drugim uređajem se prekinula tijekom pripreme\u00a0pjesme.',
  closedBeforeSent: 'Veza se prekinula prije slanja\u00a0pjesme.',
  notPacked: 'Priprema pjesme nije uspjela.',
  notOnDevice: 'Te pjesme nema na uređaju koji\u00a0šalje.',
  notSeparated:
    'Izvorni vokal i\u00a0matrica te pjesme još nisu\u00a0razdvojeni.',
  noHash:
    'Ta pjesma nema zvučni otisak, pa je drugi uređaji ne mogu\u00a0prepoznati.',
  noStems: 'Ta pjesma nema spremljenih traka za\u00a0slanje.',
  cannotEncode:
    'Preglednik na uređaju koji šalje ne može kodirati zvuk, pa se pjesma ne može\u00a0poslati.',
  packingStopped: 'Priprema je prekinuta.',
  nothingEncoded: 'Kodiranje zvuka nije uspjelo.',

  // ── The receiving device ──
  stoppedPreparing: 'Drugi uređaj je prekinuo pripremu te\u00a0pjesme.',
  stoppedBeforeReady:
    'Drugi uređaj je stao prije nego što je pjesma bila\u00a0spremna.',
  unreadable:
    'Uređaj koji prima nije uspio pročitati pjesmu. Možda na njemu treba ažurirati\u00a0aplikaciju.',
  busy: 'Drugi uređaj je još zauzet prethodnom\u00a0pjesmom.',
  noRoomHere:
    'Na ovom uređaju ima oko {free} slobodnog prostora za aplikaciju (od\u00a0ukupno\u00a0{quota}), a\u00a0pjesmi treba {needs}.',
  noRoomForPart: select({
    'stem:vocal':
      'Na ovom uređaju nema mjesta za izvorni vokal. Aplikacija smije koristiti {quota}, a\u00a0već je zauzeto {used}. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj\u00a0ponovo.',
    'stem:instrumental':
      'Na ovom uređaju nema mjesta za matricu. Aplikacija smije koristiti {quota}, a\u00a0već je zauzeto {used}. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj\u00a0ponovo.',
  }),
  noRoomForPartUnsized: select({
    'stem:vocal':
      'Na ovom uređaju nema mjesta za izvorni vokal. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj\u00a0ponovo.',
    'stem:instrumental':
      'Na ovom uređaju nema mjesta za matricu. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj\u00a0ponovo.',
  }),
  partNotSaved: select({
    'stem:vocal': 'Izvorni vokal nije spremljen na ovaj uređaj ({detail}).',
    'stem:instrumental': 'Matrica nije spremljena na ovaj uređaj ({detail}).',
  }),
  partNotSavedUnsaid: select({
    'stem:vocal': 'Izvorni vokal nije spremljen na ovaj\u00a0uređaj.',
    'stem:instrumental': 'Matrica nije spremljena na ovaj\u00a0uređaj.',
  }),
  noAudio:
    'U\u00a0pošiljci nije bilo zvuka koji bi ovaj uređaj mogao\u00a0spremiti.',
  notReadableBack:
    'Pjesma je spremljena, ali je ovaj uređaj ne može ponovo\u00a0pročitati.',
  notRecorded: 'Podaci o\u00a0primljenoj pjesmi nisu\u00a0spremljeni.',
  notRolledBack:
    'Uvoz nije dovršen, a\u00a0dio onoga što je već bilo spremljeno nije\u00a0izbrisan.',
  ranOutThere:
    'Na drugom uređaju više nema prostora za ovu pjesmu. Oslobodi prostor na njemu i\u00a0pokušaj\u00a0ponovo.',
  notSavedThere:
    'Drugi uređaj nije uspio spremiti ovu pjesmu. Razlog piše na njegovom\u00a0zaslonu.',

  // ── The two devices, whatever the song ──
  left: 'Drugi uređaj je napustio\u00a0sinkronizaciju.',
  // Somebody ended it, with the button `Prekini vezu`. The next one ended by
  // itself: `se prekinula`, and not `je gotova`, which says that every song
  // is across.
  sessionClosed: 'Sinkronizacija je prekinuta.',
  sessionEnded: 'Sinkronizacija se prekinula.',
  linkLost: 'Veza između uređaja se\u00a0prekinula.',
  couldNotOpen:
    'Sinkronizacija se nije pokrenula. Provjeri vezu i\u00a0pokušaj\u00a0ponovo.',
  notACode: 'To ne izgleda kao kod za\u00a0sinkronizaciju.',
  noAnswer:
    'Na taj kod ne odgovara nijedan uređaj. Provjeri kod na drugom uređaju i\u00a0pokušaj\u00a0ponovo.',
  nobodyJoined:
    'Nijedan uređaj se nije povezao tim kodom. Provjeri je li na drugom uređaju isti kod i\u00a0jesu li oba na istoj Wi-\u2060Fi mreži. Zatim pokušaj\u00a0ponovo.',
  notBack:
    'Drugi uređaj se nije vratio. I\u00a0dalje se može povezati istim\u00a0kodom.',
  songGone: 'Te pjesme više nema na ovom\u00a0uređaju.',
  restPeerGone:
    'Drugi uređaj je napustio sinkronizaciju, pa pjesme koje čekaju nisu\u00a0poslane.',
  restLinkDead:
    'Veza s\u00a0drugim uređajem ne radi, pa pjesme koje čekaju nisu\u00a0poslane.',
  restPeerBusy:
    'Drugi uređaj je još zauzet jednom ranijom pjesmom, pa ostale nisu\u00a0poslane.',
  idleStopped:
    'Sinkronizacija se prekinula nakon 10\u00a0minuta bez ikakvog\u00a0prijenosa.',
} satisfies Translation<SyncReasonMessages>)
