// ============================================================
// Then and now: what a week of Check-ups moved, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). A score moved `za 9 više` or `za 9 manje`, and a range is
// `šire` or `uže`: nothing says that one of the two is better. Somebody else
// who sings in the browser is `još netko`, with a verb in the present.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ThenAndNowMessages } from './then-and-now.messages'

export const MESSAGES = registerCatalog('i18n:then-and-now.hr', {
  // ── The panel ──
  title: 'Prije i\u00a0sad',
  side: select({ then: 'Prije', now: 'Sad' }),
  noRange: 'Nejasno',
  notMeasured: 'Nije izmjereno',
  wider: plural({
    one: '{n}\u00a0poluton šire',
    few: '{n}\u00a0polutona šire',
    other: '{n}\u00a0polutonova šire',
  }),
  narrower: plural({
    one: '{n}\u00a0poluton uže',
    few: '{n}\u00a0polutona uže',
    other: '{n}\u00a0polutonova uže',
  }),
  up: 'Za\u00a0{n} više',
  down: 'Za\u00a0{n} manje',
  sameScore: 'Otprilike isto: {then} i\u00a0{now}',
  sameSpan: plural({
    one: 'Otprilike isto: {then} i\u00a0{n}\u00a0poluton',
    few: 'Otprilike isto: {then} i\u00a0{n}\u00a0polutona',
    other: 'Otprilike isto: {then} i\u00a0{n}\u00a0polutonova',
  }),
  aboutTheSame: 'Otprilike isto',
  practice: plural({
    one: '{n}\u00a0vježbanje u\u00a0međuvremenu',
    few: '{n}\u00a0vježbanja u\u00a0međuvremenu',
    other: '{n}\u00a0vježbanja u\u00a0međuvremenu',
  }),
  thisBrowser:
    'Ovo su rezultati iz ovog preglednika. Kad u\u00a0njemu pjeva još netko, i\u00a0to se\u00a0ubraja.',
  share: 'Podijeli usporedbu',
  singAgain: 'Otpjevaj još\u00a0jednom',
  better:
    'Od zadnje dvije izvedbe ovog tjedna u\u00a0tvoje mjerenje ulazi\u00a0bolja.',
  delivered: select({
    shared: 'Slika je podijeljena.',
    downloaded: 'Slika je spremljena.',
    failed: 'Kartica nije izrađena. Pokušaj\u00a0ponovo.',
  }),
  staysHere:
    'Tvoja mjerenja ostaju u\u00a0ovom pregledniku. Besplatan račun čuva svako od njih, na svakom\u00a0uređaju.',
  createAccount: 'Izradi besplatan račun',

  // ── The picture ──
  claim: 'Moj glas, prije\u00a0i\u00a0sad',
  shareText: 'Moj glas, prije i sad: {link}',
  scoreMoved: select({
    'accuracy-up': 'točnost za\u00a0{n} veća',
    'accuracy-down': 'točnost za\u00a0{n} manja',
    'steadiness-up': 'stabilnost za\u00a0{n} veća',
    'steadiness-down': 'stabilnost za\u00a0{n} manja',
  }),
  practiceUnder: plural({
    one: 'vježbanje u\u00a0međuvremenu',
    few: 'vježbanja u\u00a0međuvremenu',
    other: 'vježbanja u\u00a0međuvremenu',
  }),
  readingNow: select({
    range: 'raspon sad',
    accuracy: 'točnost sad',
    steadiness: 'stabilnost sad',
  }),
} satisfies Translation<ThenAndNowMessages>)
