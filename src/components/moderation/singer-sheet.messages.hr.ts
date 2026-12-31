// ============================================================
// Reporting and blocking a singer, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). The
// verb `prijaviti` reports and, with `se`, signs in, so a report always has
// its `osoba` or its `prijava`. "Within a day" is a promise: `u roku od
// 24 sata`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SingerSheetMessages } from './singer-sheet.messages'

export const MESSAGES = registerCatalog('i18n:singer-sheet.hr', {
  // ── The sheet ──
  sheetName: 'Prijavi ili blokiraj osobu: {name}',
  back: 'Natrag',
  close: 'Zatvori',

  // ── The first pane: two choices ──
  report: 'Prijavi osobu',
  reportLine:
    'Napiši nam što nije u redu. Svaku prijavu pročitamo u\u00a0roku od\u00a024\u00a0sata.',
  block: 'Blokiraj osobu',
  blockLine:
    'Ta osoba više neće vidjeti tvoje ime ni objave, a ti nećeš vidjeti\u00a0njezine.',

  // ── The report ──
  reportTitle: 'Prijava osobe: {name}',
  reasons: 'Zašto to prijavljuješ?',
  reason: select({
    offensive: 'Uvredljivo ime ili govor',
    abuse: 'Vrijeđanje ili uznemiravanje',
    sexual: 'Seksualni sadržaj',
    spam: 'Neželjeni sadržaj',
    impersonation: 'Lažno predstavljanje',
    other: 'Drugi razlog',
  }),
  noteLabel: 'Trebamo li znati još nešto? Nije obavezno.',
  noteCount: plural({
    one: '{count}\u00a0od\u00a0{n}',
    few: '{count}\u00a0od\u00a0{n}',
    other: '{count}\u00a0od\u00a0{n}',
  }),
  send: 'Pošalji prijavu',
  sending: 'Slanje…',
  tellUsMore: 'Želiš li nam reći još nešto?',
  contactUs: 'Piši nam',

  // ── After the report ──
  sentTitle: 'Prijava je poslana',
  sent: 'Hvala. Svaku prijavu pročitamo u\u00a0roku od\u00a024\u00a0sata.',
  alreadyTitle: 'Tvoju prijavu već imamo',
  already:
    'Tvoja ranija prijava o\u00a0tome i\u00a0dalje je otvorena, pa nova nije poslana. Svaku prijavu pročitamo u\u00a0roku od\u00a024\u00a0sata.',
  done: 'Gotovo',

  // ── The block ──
  blockTitle: 'Blokirati osobu: {name}?',
  // Read before the block and again after it: the future is right both times.
  blockWords:
    'Ta osoba više neće vidjeti tvoje ime ni objave, a ti nećeš vidjeti njezine. Možeš je deblokirati u postavkama, pod „Blokirane\u00a0osobe”.',
  blockName: 'Blokiraj osobu: {name}',
  blocking: 'Blokiranje…',
  cancel: 'Odustani',
  blockedTitle: 'Blokirana osoba: {name}',

  // ── What went wrong ──
  failedTitle: select({
    report: 'Prijava nije poslana',
    block: 'Blokiranje nije uspjelo: {name}',
  }),
  accountTitle: 'Za prijavu osobe ili blokiranje treba\u00a0račun',
  account:
    'Prijaviti ili blokirati osobu možeš samo uz račun. Prijavi se, izradi račun ili nam piši putem obrasca za\u00a0kontakt.',
  refusedTitle: 'Prijavi se ponovo',
  refused:
    'Ovaj uređaj više nije prijavljen na tvoj račun. Prijavi se ponovo, a\u00a0zatim pošalji prijavu ili blokiraj\u00a0osobu.',
  suspendedTitle: 'Ovaj račun je obustavljen',
  suspended:
    'Dok je račun obustavljen, ne možeš prijaviti ni blokirati osobu. Ako misliš da je to pogreška, piši nam putem obrasca za\u00a0kontakt.',
  missing: select({
    report:
      'Toga više nema, pa se ne može prijaviti. Možda je već\u00a0uklonjeno.',
    block: 'Ova osoba više nije u\u00a0aplikaciji Mercury\u00a0Pitch.',
  }),
  self: select({
    report: 'Ne možeš prijaviti svoj račun.',
    block: 'Ne možeš blokirati svoj račun.',
  }),
  invalid: 'Dio ove prijave nije poslan. Provjeri je i pokušaj\u00a0ponovo.',
  busy: select({
    report:
      'U zadnjih sat vremena s tvog računa poslano je mnogo prijava. Pokušaj ponovo\u00a0kasnije.',
    block:
      'U zadnjih sat vremena na tvom računu bilo je mnogo blokiranja i deblokiranja. Pokušaj ponovo\u00a0kasnije.',
  }),
  full: 'Dosegnut je najveći broj blokiranih osoba. Prvo nekoga deblokiraj u postavkama, pod „Blokirane\u00a0osobe”.',
  unreachable:
    'Mercury Pitch ne odgovara. Provjeri vezu i pokušaj\u00a0ponovo.',
  server:
    'Mercury Pitch trenutačno ne odgovara. Pokušaj ponovo za koji\u00a0trenutak.',
  tryAgain: 'Pokušaj ponovo',
  signIn: 'Prijavi se',
  aboutAccount: 'Pitanje o tvom računu?',
} satisfies Translation<SingerSheetMessages>)
