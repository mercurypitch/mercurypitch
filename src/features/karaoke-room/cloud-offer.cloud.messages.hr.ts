// ============================================================
// The Cloud offer, in Croatian (hr-HR): what a singer reads before paying
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md), and
// the lines the store listing has too say it as the listing does.
//
// The subscription is active, a purchase is confirmed, a run is used: no line
// says what the singer is or did, which would need a gender. After a purchase
// `račun` alone is a receipt, so the account is one that is made.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { CloudOfferMessages } from './cloud-offer.cloud.messages'

export const MESSAGES = registerCatalog('i18n:cloud-offer.hr', {
  // ── The top of the sheet ──
  notNow: 'Ne sada',
  title: 'Pjevaj svoje pjesme',
  roomTitle: 'Vježbaj dalje, Merc vodi',
  roomRuns: select({
    one: 'Besplatni krug je iskorišten: {room}.',
    more: 'Besplatni krugovi su iskorišteni: {room}.',
  }),
  roomWarmUp: 'Besplatno upjevavanje je iskorišteno.',
  // MONEY.
  roomOpens:
    'S pretplatom vježbaš u svim sobama koje vodi Merc, koliko god želiš, i pjevaš svoje pjesme.',

  // ── The three steps, numbered on screen ──
  // Each title and each line under it stands on one row of a phone 320 px
  // wide (252 px, in 600 at 16 px and in 400 at 13.5 px).
  pickFromFiles: 'Odaberi pjesmu iz datoteka',
  pickFromDevice: select({
    phone: 'Odaberi pjesmu s telefona',
    iPad: 'Odaberi pjesmu s iPada',
    tablet: 'Odaberi pjesmu s tableta',
  }),
  pickDetail: 'MP3, M4A, WAV ili FLAC, do 12\u00a0minuta',
  split: 'Naši poslužitelji uklanjaju vokal',
  splitDetail: 'Ostavi ga kao tihi oslonac ili ga isključi',
  // `Je` can only be the song: `vokal` is masculine.
  sing: select({
    phone: 'Otpjevaj je na ovom telefonu',
    iPad: 'Otpjevaj je na ovom iPadu',
    tablet: 'Otpjevaj je na ovom tabletu',
  }),
  singDetail: 'Ostaje ovdje i svira bez interneta',

  // ── The plan, and its price ──
  // MONEY. The store listing says it in the same sentence.
  staysFree:
    'Soba Pjevanje, vježbe u sobi Ear Lab i ogledne pjesme besplatne su i bez pretplate.',
  // MONEY. Under `20 pjesama mjesečno`, which it takes its noun from.
  carryOver: plural({
    one: 'Neiskorištene se prenose, najviše\u00a0{n}',
    few: 'Neiskorištene se prenose, najviše\u00a0{n}',
    other: 'Neiskorištene se prenose, najviše\u00a0{n}',
  }),
  // MONEY.
  perMonth: 'mjesečno',
  askingPrice: 'Učitavanje cijene',
  retry: 'Ponovo',

  // ── The line over the Subscribe button ──
  waiting: select({
    store: 'Čeka se potvrda trgovine…',
    appStore: 'Čeka se potvrda trgovine App\u00a0Store…',
    googlePlay: 'Čeka se potvrda trgovine Google\u00a0Play…',
  }),
  stillWaiting: select({
    store:
      'Još se čeka potvrda trgovine. Uz sporu vezu to traje dulje, a tvoje pjesme stižu čim trgovina potvrdi\u00a0kupnju.',
    appStore:
      'Još se čeka potvrda trgovine App\u00a0Store. Uz sporu vezu to traje dulje, a tvoje pjesme stižu čim trgovina potvrdi\u00a0kupnju.',
    googlePlay:
      'Još se čeka potvrda trgovine Google\u00a0Play. Uz sporu vezu to traje dulje, a tvoje pjesme stižu čim trgovina potvrdi\u00a0kupnju.',
  }),
  notAvailable: 'Pretplate još nisu dostupne.',
  priceFailed:
    'Cijena se nije učitala. Provjeri vezu i\u00a0pokušaj\u00a0ponovo.',
  offline: 'Nema interneta. Poveži se pa pokušaj\u00a0ponovo.',
  heldElsewhere:
    'Već imaš pretplatu, ali na drugom računu. Dodirni „Obnovi\u00a0kupnje” da je prebaciš\u00a0ovamo.',
  heldElsewhereSignIn:
    'Već imaš pretplatu, ali na drugom računu. Prijavi se na taj račun da koristiš svoje pjesme ili dodirni „Obnovi\u00a0kupnje” da pretplatu prebaciš\u00a0ovamo.',
  pending: 'Kupnja čeka odobrenje. Pjesme stižu kad kupnja bude\u00a0odobrena.',
  purchaseFailed:
    'Trgovina nije dovršila kupnju. Pokušaj ponovo za koji\u00a0trenutak.',
  noServer:
    'Naši poslužitelji nisu dostupni pa ništa nije kupljeno. Pokušaj ponovo za koji\u00a0trenutak.',

  // ── The buttons, and the small print ──
  subscribe: 'Pretplati se',
  // Not `Pretplata u tijeku`, which is a subscription one already has.
  subscribing: 'Kupnja u tijeku…',
  // MONEY. Both conditions, the account and the confirmed address.
  freeAccount:
    'Izradi račun i potvrdi adresu e-\u2060pošte za 1\u00a0besplatnu pjesmu mjesečno',
  // MONEY. What renews is not named here for want of width, so says the
  // glossary (section 8).
  terms:
    'Pretplata se obnavlja svaki mjesec dok je ne otkažeš. To možeš bilo kad, u\u00a0postavkama.',
  restorePurchase: 'Obnovi kupnje',
  restoring: 'Obnavljanje…',
  termsLink: 'Uvjeti',
  privacyLink: 'Privatnost',

  // ── Once it is bought ──
  subscribed: 'Pretplata je aktivna',
  close: 'Zatvori',
  // MONEY.
  songsHere: plural({
    one: 'Sad imaš {n}\u00a0pjesmu mjesečno.',
    few: 'Sad imaš {n}\u00a0pjesme mjesečno.',
    other: 'Sad imaš {n}\u00a0pjesama mjesečno.',
  }),
  noneLeft: 'Ovaj mjesec nema više\u00a0pjesama.',
  songsComing: 'Tvoje pjesme su na putu. Stižu za koji trenutak.',
  songsLate: 'Tvoje pjesme stižu u\u00a0roku od nekoliko\u00a0minuta.',
  // MONEY. What is left to use, never the songs already made: those stay on
  // the device that made them.
  keepWithAccount: select({
    phone:
      'Ako izradiš račun ili se prijaviš, pretplatu i neiskorištene pjesme zadržavaš i na novom\u00a0telefonu.',
    iPad: 'Ako izradiš račun ili se prijaviš, pretplatu i neiskorištene pjesme zadržavaš i na novom\u00a0iPadu.',
    tablet:
      'Ako izradiš račun ili se prijaviš, pretplatu i neiskorištene pjesme zadržavaš i na novom\u00a0tabletu.',
  }),
  signIn: 'Prijavi se',
  later: 'Kasnije',
  done: 'Gotovo',
  onPhoneSignIn: 'Prijavi se i koristi svoje pjesme.',
  anotherAccount: 'Koristi drugi račun',
  onPhoneChecking: 'Tražimo tvoje pjesme…',
  // MONEY.
  onPhoneWithout:
    'Ovaj račun još nema pretplatu. „Obnovi\u00a0kupnje” prebacuje je ovamo s bilo kojeg\u00a0drugog.',
  onPhoneUnheard:
    'Naši poslužitelji nisu dostupni. Pokušaj ponovo za koji\u00a0trenutak.',
} satisfies Translation<CloudOfferMessages>)
