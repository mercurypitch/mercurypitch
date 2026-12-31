// ============================================================
// Voice Mirror's start screens, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). A famous singer is `poznati glas`, a man or a woman. The title
// of that door has the settled `raspon poput tvog`, and its button answers it:
// `raspon poput mog`. `Samo pjevaj` reads two ways ("go on singing"), so
// "just sing" is `Pjevaj što god želiš`. A friend's name comes from the code
// in the nominative and stands behind a colon, or before `i`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorStartMessages } from './mirror-start.messages'

export const MESSAGES = registerCatalog('i18n:mirror-start.hr', {
  // ── The doors ──
  headline: select({
    'vocal-range': 'Pronađi svoj {lit}',
    'voice-type': 'Otkrij svoju {lit}',
    'singer-match': 'Koji poznati glas ima {lit}',
    'voice-mirror': 'Upoznaj svoj {lit}',
    'free-sing': 'Pjevaj {lit}',
  }),
  lit: select({
    'vocal-range': 'raspon glasa.',
    'voice-type': 'vrstu glasa.',
    'singer-match': 'raspon poput tvog?',
    'voice-mirror': 'glas blizanac.',
    'free-sing': 'što god želiš.',
  }),
  lede: select({
    'vocal-range':
      'Klizi glasom od najnižeg do najvišeg tona, dok glas ide sam od sebe. Rezultat najprije pokazuje ta dva tona, koliko je polutonova između njih i, okvirno, tvoju vrstu glasa. Još dva kratka koraka mjere točnost i\u00a0stabilnost.',
    'voice-type':
      'Klizi glasom od najnižeg do najvišeg tona, dok glas ide sam od sebe. Rezultat pokazuje kojoj je od šest vrsta glasa, od basa do soprana, tvoj raspon najbliži: to je putokaz, a\u00a0ne ocjena. Još dva kratka koraka mjere točnost i\u00a0stabilnost.',
    'singer-match':
      'Klizi glasom od najnižeg do najvišeg tona pa natrag, dok glas ide sam od sebe. Mjerimo tonove koje zaista dosegneš, svrstavamo tvoj raspon u\u00a0jednu od šest vrsta glasa i\u00a0predstavljamo ti poznati glas te vrste, na kartici koju možeš spremiti ili\u00a0podijeliti.',
    'voice-mirror':
      'Pjevaj u\u00a0tri kratka koraka. Mjerimo tvoj raspon, predstavljamo ti poznati glas iste vrste kao tvoj i\u00a0izrađujemo otisak glasa koji možeš\u00a0podijeliti.',
    'free-sing':
      'Imaš četrdeset sekundi. Vrijedi i\u00a0ono što pjevaš pod tušem. Bez zadanih tonova i\u00a0bez bodova: mjerimo raspon koji zaista koristiš, ton kojem se stalno vraćaš i\u00a0koliko dugo pjevaš u\u00a0jednom\u00a0dahu.',
  }),
  start: select({
    'vocal-range': 'Izmjeri moj raspon',
    'voice-type': 'Otkrij moju vrstu\u00a0glasa',
    'singer-match': 'Pronađi poznati\u00a0glas',
    'voice-mirror': 'Pronađi moj glas\u00a0blizanac',
    'free-sing': 'Pjevaj što god želiš\u00a0·\u00a040\u00a0s',
  }),
  howItWorks: select({
    'vocal-range': 'Kako se mjeri',
    'voice-type': 'Kako se određuje',
    'singer-match': 'Kako se uspoređuje',
    'voice-mirror': 'Kako to radi',
    'free-sing': 'Kako to radi',
  }),
  breakGlass: 'Razbij staklo glasom',

  // ── The "i" in the corner ──
  privacy: 'Privatnost: što se događa sa zvukom s\u00a0tvog mikrofona',
  onlyYou: 'Tvoj glas čuješ samo\u00a0ti.',
  analyzedHere: 'Analiza se odvija upravo ovdje, u\u00a0tvom\u00a0pregledniku.',

  // ── A voiceprint that somebody sent ──
  sentToYou: 'Netko ti ovo šalje',
  twinOf: '{name} i\u00a0{singer}: glasovi\u00a0blizanci',
  theirTwin: 'Glas blizanac: {singer}',
  voiceprintOf: 'Otisak glasa: {name}',
  theirVoiceprint: 'Otisak glasa',
  octaves: plural({
    one: '{n}\u00a0oktava',
    few: '{n}\u00a0oktave',
    other: '{n}\u00a0oktava',
  }),
  semitones: plural({
    one: '{n}\u00a0poluton',
    few: '{n}\u00a0polutona',
    other: '{n}\u00a0polutonova',
  }),
  firstStep:
    'Otpjevaj nekoliko tonova: mjerimo tvoj raspon i\u00a0predstavljamo ti poznati glas iste vrste kao\u00a0tvoj.',
  secondStep:
    'Pjevaj još oko jedne minute: mjerimo i\u00a0točnost i\u00a0stabilnost, pa ćeš sljedeći put imati rezultat koji možeš\u00a0nadmašiti.',
  meetYours: 'Upoznaj svoj glas',
} satisfies Translation<MirrorStartMessages>)
