// ============================================================
// The account, in Croatian (hr-HR): its row, its screens and what stays
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Nobody is `prijavljen`: the sign-in is the subject (`Prijava s Appleom`),
// so no line gives the singer a gender. A take's sound is a `snimka` here,
// and the practice a phone keeps is `tvoji rezultati`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { AccountMessages } from './account.messages'

export const MESSAGES = registerCatalog('i18n:account.hr', {
  // ── Settings' first row, with no account on the device ──
  rowLabel: 'Račun',
  rowSub: select({
    phone: 'Vježbaš na ovom\u00a0telefonu',
    iPad: 'Vježbaš na ovom\u00a0iPadu',
    tablet: 'Vježbaš na ovom\u00a0tabletu',
  }),
  rowValue: 'Prijavi se',
  moreSignedOut: 'Prijavi se i spremi svoj\u00a0napredak',

  // ── The Account screen, with no account ──
  noAccountTitle: 'Još nemaš račun',
  noAccountBody: select({
    phone: 'Sve što vježbaš sprema se na ovaj\u00a0telefon.',
    iPad: 'Sve što vježbaš sprema se na ovaj\u00a0iPad.',
    tablet: 'Sve što vježbaš sprema se na ovaj\u00a0tablet.',
  }),
  signedOutTitle: 'Nema prijave',
  signedOutBody: select({
    phone:
      'Kad se prijaviš, opet ćeš vidjeti povijest svog računa. Sve što vježbaš sprema se na ovaj\u00a0telefon.',
    iPad: 'Kad se prijaviš, opet ćeš vidjeti povijest svog računa. Sve što vježbaš sprema se na ovaj\u00a0iPad.',
    tablet:
      'Kad se prijaviš, opet ćeš vidjeti povijest svog računa. Sve što vježbaš sprema se na ovaj\u00a0tablet.',
  }),
  addsTitle: 'Što dobivaš uz račun',
  promiseHistory: 'Tvoja povijest vježbanja, spremljena na\u00a0internetu',
  promiseNext: select({
    phone: 'Na tvom sljedećem telefonu i\u00a0na\u00a0webu',
    iPad: 'Na tvom sljedećem iPadu i\u00a0na\u00a0webu',
    tablet: 'Na tvom sljedećem tabletu i\u00a0na\u00a0webu',
  }),
  // `Tvoja` is the history, two rows above.
  promiseLost: select({
    phone: 'Ostaje tvoja i ako izgubiš ovaj\u00a0telefon',
    iPad: 'Ostaje tvoja i ako izgubiš ovaj\u00a0iPad',
    tablet: 'Ostaje tvoja i ako izgubiš ovaj\u00a0tablet',
  }),
  takesStay: select({
    phone: 'Snimke ostaju na ovom\u00a0telefonu.',
    iPad: 'Snimke ostaju na ovom\u00a0iPadu.',
    tablet: 'Snimke ostaju na ovom\u00a0tabletu.',
  }),
  signInOrCreate: 'Prijavi se ili izradi račun',

  // ── The Account screen, signed in ──
  displayName: 'Tvoj račun',
  provider: select({
    apple: 'Prijava s\u00a0Appleom',
    google: 'Prijava s\u00a0Googleom',
    email: 'Prijava e-\u2060poštom',
  }),
  relayNote:
    'Tvoja privatna Appleova adresa. Zapiši je: njome se prijavljuješ na webu ili Androidu, a kod ti stiže e-\u2060poštom.',
  copyAddress: 'Kopiraj adresu',
  addressCopied: 'Adresa je kopirana',
  copyFailed: 'Adresa nije kopirana. Dodirni je i zadrži da je\u00a0kopiraš.',
  offlineTitle: 'Tvoj račun trenutačno nije dostupan.',
  // Read behind the title: what still holds is the sign-in.
  offlineBody: select({
    phone:
      'Prijava na ovom telefonu i dalje vrijedi, a tvoji rezultati su ovdje na\u00a0sigurnom.',
    iPad: 'Prijava na ovom iPadu i dalje vrijedi, a tvoji rezultati su ovdje na\u00a0sigurnom.',
    tablet:
      'Prijava na ovom tabletu i dalje vrijedi, a tvoji rezultati su ovdje na\u00a0sigurnom.',
  }),
  tryAgain: 'Pokušaj ponovo',

  // ── The account's own settings ──
  name: 'Ime',
  twoStep: 'Potvrda u dva koraka',
  twoStepOff: select({
    phone: 'Uključi je na webu. Ovaj telefon onda traži\u00a0kod.',
    iPad: 'Uključi je na webu. Ovaj iPad onda traži\u00a0kod.',
    tablet: 'Uključi je na webu. Ovaj tablet onda traži\u00a0kod.',
  }),
  twoStepOn: select({
    phone: 'Promijeni je na webu. Ovaj telefon traži\u00a0kod.',
    iPad: 'Promijeni je na webu. Ovaj iPad traži\u00a0kod.',
    tablet: 'Promijeni je na webu. Ovaj tablet traži\u00a0kod.',
  }),
  // They agree with `potvrda`.
  on: 'Uključena',
  off: 'Isključena',
  devices: 'Uređaji',
  devicesHere: select({
    phone: 'Ovaj telefon',
    iPad: 'Ovaj iPad',
    tablet: 'Ovaj tablet',
  }),
  devicesPhone: plural({
    one: 'Ovaj telefon i još\u00a0{n}\u00a0uređaj',
    few: 'Ovaj telefon i još\u00a0{n}\u00a0uređaja',
    other: 'Ovaj telefon i još\u00a0{n}\u00a0uređaja',
  }),
  devicesIpad: plural({
    one: 'Ovaj iPad i još\u00a0{n}\u00a0uređaj',
    few: 'Ovaj iPad i još\u00a0{n}\u00a0uređaja',
    other: 'Ovaj iPad i još\u00a0{n}\u00a0uređaja',
  }),
  devicesTablet: plural({
    one: 'Ovaj tablet i još\u00a0{n}\u00a0uređaj',
    few: 'Ovaj tablet i još\u00a0{n}\u00a0uređaja',
    other: 'Ovaj tablet i još\u00a0{n}\u00a0uređaja',
  }),
  blocked: 'Blokirane osobe',
  news: 'Novosti e-\u2060poštom',
  newsOn: 'Javit ćemo ti se kad izađe nešto\u00a0veliko',
  newsOff: 'Novosti ti više neće stizati e-\u2060poštom',
  boards: 'Prikaži moje ime na tablicama',
  boardsSub: 'Lige, Legend i opća tablica',
  boardsOn: 'Tvoje ime se vidi na javnim\u00a0tablicama',
  boardsOff:
    'Tvoje ime se više ne vidi ni na jednoj javnoj tablici, pa ni na prošlim\u00a0postoljima',
  boardsNotSaved: 'Izbor nije spremljen. Pokušaj\u00a0ponovo.',

  // ── Signing out ──
  signOut: 'Odjavi se',
  signOutTitle: 'Odjaviti se?',
  signOutText: select({
    phone:
      'Tvoji rezultati ostaju na ovom telefonu. Prijavi se ponovo kad god želiš i vidjet ćeš povijest svog\u00a0računa.',
    iPad: 'Tvoji rezultati ostaju na ovom iPadu. Prijavi se ponovo kad god želiš i vidjet ćeš povijest svog\u00a0računa.',
    tablet:
      'Tvoji rezultati ostaju na ovom tabletu. Prijavi se ponovo kad god želiš i vidjet ćeš povijest svog\u00a0računa.',
  }),
  signOutConfirm: 'Odjavi se',
  signedOut: 'Odjava je uspjela',

  // ── After signing in to an account that already had a history ──
  fillLead: select({
    phone: 'Povijest tvog računa sad je na ovom telefonu:',
    iPad: 'Povijest tvog računa sad je na ovom iPadu:',
    tablet: 'Povijest tvog računa sad je na ovom tabletu:',
  }),
  fillNone: 'još nema krugova ni otisaka\u00a0glasa.',
  fillCounts: '{runs} i\u00a0{voiceprints}.',
  fillRuns: plural({
    one: '{n}\u00a0krug',
    few: '{n}\u00a0kruga',
    other: '{n}\u00a0krugova',
  }),
  fillVoiceprints: plural({
    one: '{n}\u00a0otisak glasa',
    few: '{n}\u00a0otiska glasa',
    other: '{n}\u00a0otisaka glasa',
  }),
  fillTakes: 'Snimke ostaju na uređaju na kojem su\u00a0spremljene.',
  fillFailedTitle: 'Povijest tvog računa trenutačno nije dostupna.',
  fillFailedBody: select({
    phone: 'Sve što je spremljeno na ovom telefonu i\u00a0dalje je\u00a0ovdje.',
    iPad: 'Sve što je spremljeno na ovom iPadu i\u00a0dalje je\u00a0ovdje.',
    tablet: 'Sve što je spremljeno na ovom tabletu i\u00a0dalje je\u00a0ovdje.',
  }),

  // ── The screen that changes the account's name ──
  nameLabel: 'Ime',
  nameHint: 'Vidi se na tablicama i uz sve što podijeliš.',
  nameEmpty: 'Ime ne može biti prazno.',
  saving: 'Spremanje…',
  save: 'Spremi',
  nameSaved: 'Ime je promijenjeno',

  // ── Storage: where each kind of record is kept ──
  // The question over it counts from 1, and the plural here is said of all
  // of them, so the line is right after any count.
  clearTakes: select({
    phone:
      'Snimke su samo na ovom telefonu, pa se izbrisane ne mogu vratiti. Povijest i otisci glasa\u00a0ostaju.',
    iPad: 'Snimke su samo na ovom iPadu, pa se izbrisane ne mogu vratiti. Povijest i otisci glasa\u00a0ostaju.',
    tablet:
      'Snimke su samo na ovom tabletu, pa se izbrisane ne mogu vratiti. Povijest i otisci glasa\u00a0ostaju.',
  }),
  clearPrintsAccount: select({
    phone:
      'Izbrisat će se kopije na ovom telefonu. One spremljene na tvom računu\u00a0ostaju.',
    iPad: 'Izbrisat će se kopije na ovom iPadu. One spremljene na tvom računu\u00a0ostaju.',
    tablet:
      'Izbrisat će se kopije na ovom tabletu. One spremljene na tvom računu\u00a0ostaju.',
  }),
  clearPrintsOnline: select({
    phone:
      'Izbrisat će se kopije na ovom telefonu. One spremljene na internetu uz tvoju povijest\u00a0ostaju.',
    iPad: 'Izbrisat će se kopije na ovom iPadu. One spremljene na internetu uz tvoju povijest\u00a0ostaju.',
    tablet:
      'Izbrisat će se kopije na ovom tabletu. One spremljene na internetu uz tvoju povijest\u00a0ostaju.',
  }),
  clearPrintsHere: select({
    phone:
      'Otisci glasa su samo na ovom telefonu, pa se izbrisani ne mogu vratiti. Povijest i snimke\u00a0ostaju.',
    iPad: 'Otisci glasa su samo na ovom iPadu, pa se izbrisani ne mogu vratiti. Povijest i snimke\u00a0ostaju.',
    tablet:
      'Otisci glasa su samo na ovom tabletu, pa se izbrisani ne mogu vratiti. Povijest i snimke\u00a0ostaju.',
  }),
  takesPhone: plural({
    one: '{n}\u00a0snimka, samo na ovom telefonu',
    few: '{n}\u00a0snimke, samo na ovom telefonu',
    other: '{n}\u00a0snimki, samo na ovom telefonu',
  }),
  takesIpad: plural({
    one: '{n}\u00a0snimka, samo na ovom iPadu',
    few: '{n}\u00a0snimke, samo na ovom iPadu',
    other: '{n}\u00a0snimki, samo na ovom iPadu',
  }),
  takesTablet: plural({
    one: '{n}\u00a0snimka, samo na ovom tabletu',
    few: '{n}\u00a0snimke, samo na ovom tabletu',
    other: '{n}\u00a0snimki, samo na ovom tabletu',
  }),
} satisfies Translation<AccountMessages>)
