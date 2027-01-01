// ============================================================
// Songs on their way in, in Croatian (hr-HR): why one is refused, what each
// waits for in the queue, and what can be done about it
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// All of it is said of `pjesma`. `Nijedna pjesma nije iskorištena` is the same
// wherever the English says "Nothing was used". The studio the English waits
// for is `naš poslužitelj`: `studio` is the Karaoke studio, where songs are
// kept in groups.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeQueueMessages } from './karaoke-queue.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-queue-cloud.hr', {
  // ── Why a song cannot be sent ──
  // MONEY. Each paragraph ends by saying that no song was used.
  empty: 'Ova datoteka je prazna',
  emptyText:
    'Ponovo odaberi pjesmu „{title}” iz datoteka. Nijedna pjesma nije\u00a0iskorištena.',
  notASong: 'Ova datoteka se ne\u00a0može\u00a0razdvojiti',
  notASongText:
    'Pjesma može biti u formatu MP3, M4A, WAV ili FLAC. Datoteka „{title}” nije ni u jednom od njih. Nijedna pjesma nije\u00a0iskorištena.',
  tooBig: 'Ova pjesma je prevelika',
  tooBigText:
    'Razdvojiti se mogu pjesme do 50\u00a0MB. Pjesma „{title}” ima {mb}\u00a0MB. Nijedna pjesma nije\u00a0iskorištena.',
  tooLong: 'Ova pjesma je preduga',
  tooLongText:
    'Razdvojiti se mogu pjesme do 12\u00a0minuta. Pjesma „{title}” traje {length}. Nijedna pjesma nije\u00a0iskorištena.',
  noRoom: select({
    phone: 'Nema dovoljno prostora na\u00a0ovom\u00a0telefonu',
    iPad: 'Nema dovoljno prostora na\u00a0ovom\u00a0iPadu',
    tablet: 'Nema dovoljno prostora na\u00a0ovom\u00a0tabletu',
  }),
  noRoomText:
    'Oslobodi oko {mb}\u00a0MB i pokušaj ponovo. Nijedna pjesma nije\u00a0iskorištena.',
  noRoomForCopyText:
    'Oslobodi malo prostora i pokušaj ponovo. Nijedna pjesma nije\u00a0iskorištena.',
  onItsWay: 'Pjesma „{title}” je već na\u00a0putu',
  onItsWayText:
    'Čim bude spremna, pojavit će se na popisu „Tvoje pjesme”. Nijedna pjesma nije\u00a0iskorištena.',
  alreadyYours: 'Pjesma „{title}” je već među tvojim\u00a0pjesmama',
  alreadyYoursText: 'Nijedna pjesma nije iskorištena.',
  queueFull: 'Red je pun',
  queueFullText:
    'Na red može čekati najviše 15\u00a0pjesama. Ovu uvezi kad neke od njih budu spremne. Nijedna pjesma nije\u00a0iskorištena.',

  // ── A row of the queue: how far its song has got ──
  waitingTurn: 'Čeka slanje',
  waitingNetwork: select({
    phone:
      'Čeka vezu. Pjesma će se poslati čim se telefon opet poveže s\u00a0internetom.',
    iPad: 'Čeka vezu. Pjesma će se poslati čim se iPad opet poveže s\u00a0internetom.',
    tablet:
      'Čeka vezu. Pjesma će se poslati čim se tablet opet poveže s\u00a0internetom.',
  }),
  // A plan's songs come on the day it renews and a free one on the 1st, so the
  // line names no month.
  waitingSongs: 'Čeka dok se pjesme ne\u00a0obnove',
  waitingSubscribe: 'Čeka: pretplati se za\u00a0nastavak',
  sending: 'Slanje · {percent}',
  sendingAgain: 'Ponovno slanje · {percent}',
  sendingAgainClosed:
    'Ponovno slanje · {percent}. Aplikacija se zatvorila prije nego što je pjesma\u00a0poslana.',
  busy: 'Naš poslužitelj je zauzet. Aplikacija će pokušati ponovo za\u00a0minutu.',
  queued: 'Čeka na red na našem\u00a0poslužitelju',
  separating: 'Razdvajanje · {percent}',
  saving: select({
    phone: 'Preuzimanje na ovaj telefon',
    iPad: 'Preuzimanje na ovaj iPad',
    tablet: 'Preuzimanje na ovaj tablet',
  }),

  // ── A row whose song did not get there ──
  // MONEY. The song it had used is the singer's again. `Vraćena` would be the
  // file, come back.
  notSeparated:
    'Ova pjesma se nije mogla razdvojiti. Ne ubraja se u\u00a0iskorištene.',
  onlyPart: 'Naš poslužitelj ima samo dio ove\u00a0pjesme.',
  expired: select({
    phone:
      'Rok za ovu pjesmu na našem poslužitelju istekao je prije nego što je stigla na tvoj\u00a0telefon.',
    iPad: 'Rok za ovu pjesmu na našem poslužitelju istekao je prije nego što je stigla na tvoj\u00a0iPad.',
    tablet:
      'Rok za ovu pjesmu na našem poslužitelju istekao je prije nego što je stigla na tvoj\u00a0tablet.',
  }),
  storageFull: select({
    phone:
      'Nema dovoljno prostora na ovom telefonu. Oslobodi oko\u00a020\u00a0MB.',
    iPad: 'Nema dovoljno prostora na ovom iPadu. Oslobodi oko\u00a020\u00a0MB.',
    tablet:
      'Nema dovoljno prostora na ovom tabletu. Oslobodi oko\u00a020\u00a0MB.',
  }),
  notSaved: select({
    phone: 'Pjesma nije spremljena na ovaj\u00a0telefon.',
    iPad: 'Pjesma nije spremljena na ovaj\u00a0iPad.',
    tablet: 'Pjesma nije spremljena na ovaj\u00a0tablet.',
  }),
  // MONEY.
  notSent: 'Ova pjesma nije poslana. Nijedna pjesma nije\u00a0iskorištena.',
  copyGone: select({
    phone:
      'Kopije ove pjesme više nema na ovom telefonu. Ponovo odaberi pjesmu iz\u00a0datoteka.',
    iPad: 'Kopije ove pjesme više nema na ovom iPadu. Ponovo odaberi pjesmu iz\u00a0datoteka.',
    tablet:
      'Kopije ove pjesme više nema na ovom tabletu. Ponovo odaberi pjesmu iz\u00a0datoteka.',
  }),

  // ── What can be done about it ──
  // MONEY. One more of the month's songs, as `importAgain` says it
  // (karaoke-room.cloud.messages.hr.ts).
  againUses: 'Ako je ponovo razdvojiš, iskoristit ćeš još 1\u00a0pjesmu.',
  // MONEY. A day, never more.
  againFree:
    'Naš poslužitelj čuva pjesmu oko 24\u00a0sata. Ako pokušaš ponovo, nećeš iskoristiti nijednu\u00a0pjesmu.',
  separateAgain: 'Razdvoji ponovo',
  askSupport: 'Piši nam',
  tryAgain: 'Pokušaj ponovo',
  subscribe: 'Pretplati se',
  // Not `Ukloni`: the app's own copy of the sound goes with the row.
  remove: 'Izbriši',

  // ── While a song is sent ──
  keepOpen:
    'Ostavi Mercury Pitch na zaslonu dok se pjesma „{title}” ne\u00a0pošalje.',

  // ── Once it is ready ──
  ready: 'Pjesma „{title}” je\u00a0spremna.',
  open: 'Otvori',
  newSong: 'Nova pjesma',

  // ── A song whose file has no name ──
  untitled: 'Bez naslova',
} satisfies Translation<KaraokeQueueMessages>)
