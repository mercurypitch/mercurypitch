// ============================================================
// Voice Mirror's results, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md,
// section 4.9). The past is said of the tone and of the voice, never of the
// singer, and what somebody likes to sing is what the voice likes. A drift is a
// decimal, which stands before a sign (section 6), so the cents beside it have
// theirs too, `¢`. Of two numbers the total picks the form of the noun behind
// it: `3 od 5 tonova`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorResultsMessages } from './mirror-results.messages'

export const MESSAGES = registerCatalog(
  'i18n:mirror-results.hr',
  {
    // ── The two scores ──
    lamp: select({
      bullseye: '{note}: točno na tonu',
      hit: '{note}: na tonu',
      close: '{note}: blizu tona',
      miss: '{note}: promašen ton',
      'no-voice': '{note}: ton se nije čuo',
    }),
    hits: plural({
      one: 'Čisto, unutar trećine polutona: {hits}\u00a0od\u00a0{n}\u00a0tona.',
      few: 'Čisto, unutar trećine polutona: {hits}\u00a0od\u00a0{n}\u00a0tona.',
      other:
        'Čisto, unutar trećine polutona: {hits}\u00a0od\u00a0{n}\u00a0tonova.',
    }),
    baseline:
      'To se može uvježbati, a\u00a0ovo je tvoja stvarna polazna\u00a0točka.',
    scoop:
      'Na tonove dolaziš odozdo, za oko {ms}\u00a0ms. Probaj ih uhvatiti\u00a0odmah.',
    onset: 'Čist ulazak: na tonu si za oko\u00a0{ms}\u00a0ms.',
    driftFlat: plural({
      one: 'Tvoj ton je klizio prema dolje za oko {drift}\u00a0¢ u\u00a0sekundi, uz ljuljanje od\u00a0±{n}\u00a0¢.',
      few: 'Tvoj ton je klizio prema dolje za oko {drift}\u00a0¢ u\u00a0sekundi, uz ljuljanje od\u00a0±{n}\u00a0¢.',
      other:
        'Tvoj ton je klizio prema dolje za oko {drift}\u00a0¢ u\u00a0sekundi, uz ljuljanje od\u00a0±{n}\u00a0¢.',
    }),
    driftSharp: plural({
      one: 'Tvoj ton je klizio prema gore za oko {drift}\u00a0¢ u\u00a0sekundi, uz ljuljanje od\u00a0±{n}\u00a0¢.',
      few: 'Tvoj ton je klizio prema gore za oko {drift}\u00a0¢ u\u00a0sekundi, uz ljuljanje od\u00a0±{n}\u00a0¢.',
      other:
        'Tvoj ton je klizio prema gore za oko {drift}\u00a0¢ u\u00a0sekundi, uz ljuljanje od\u00a0±{n}\u00a0¢.',
    }),
    vibratoIs: plural({
      one: 'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0¢. To je odlika glasa i\u00a0ne smanjuje tvoj\u00a0rezultat.',
      few: 'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0¢. To je odlika glasa i\u00a0ne smanjuje tvoj\u00a0rezultat.',
      other:
        'Vibrato: {rate}\u00a0Hz, ±{n}\u00a0¢. To je odlika glasa i\u00a0ne smanjuje tvoj\u00a0rezultat.',
    }),
    noRange: 'Ovaj put raspon nije izmjeren. Obično pomogne tiše\u00a0mjesto.',

    // ── The picture, and the voice twin on its back ──
    voiceprintSays: 'Tvoj otisak glasa: {readings}',
    semitones: plural({
      one: '{n}\u00a0poluton',
      few: '{n}\u00a0polutona',
      other: '{n}\u00a0polutonova',
    }),
    score: select({
      accuracy: 'točnost {score}',
      steadiness: 'stabilnost {score}',
    }),
    voiceprint: 'Tvoj otisak glasa',
    reveal: 'Otkrij svoj glas blizanac',
    showVoiceprint: 'Prikaži svoj otisak glasa',
    tapToMeet: 'dodirni i\u00a0upoznaj svoj glas\u00a0blizanac',
    flipBack: 'okreni natrag',
    typeAndTwin: '{type} · kao {singer}',
    onlyAHint:
      'Ovo je usporedba iz zabave, samo po rasponu. Vrsta glasa i\u00a0sličnost s\u00a0poznatim glasom ovise o\u00a0mnogo više toga, pa neka ostane\u00a0putokaz.',

    // ── The range test's own answer ──
    rangeResult: 'Rezultat mjerenja',
    yourRange: 'Tvoj raspon glasa: {notes}',
    closest: 'najbliža vrsta glasa:\u00a0{type}',
    rangeNote:
      'Vrsta glasa je okvirni putokaz, a\u00a0ne ocjena: važni su i\u00a0boja glasa i\u00a0tonovi koji ti leže. Točnost i\u00a0stabilnost slijede u\u00a0nastavku.',

    // ── The buttons ──
    share: 'Podijeli otisak\u00a0glasa',
    shareHint: 'Podijeli karticu s\u00a0otiskom glasa, bez portreta',
    shareTwin: 'Podijeli s\u00a0portretom',
    shareTwinHint: 'Podijeli karticu na kojoj je portret iza podataka',
    copyLink: 'Kopiraj poveznicu',
    copyLinkHint: 'Kopiraj poveznicu koja otvara ovaj otisak glasa',
    openApp: 'Otvori MercuryPitch',
    options: 'Opcije',
    startOver: 'Kreni ispočetka',
    saved:
      'Otisak glasa je spremljen na ovom uređaju. Vrati se kad god želiš i\u00a0vidjet ćeš što se\u00a0promijenilo.',

    // ── The options of the picture ──
    optionsTitle: 'Opcije kartice',
    closeOptions: 'Zatvori opcije kartice',
    trace: 'Linija glasa',
    traceHint: 'Kretanje tvog glasa, nacrtano na\u00a0kartici.',
    story: 'Oblik za priču',
    storyHint:
      'Izradi uspravnu karticu za priču (9:16) umjesto\u00a0kvadratne.',
    twinTrace: 'Linija na portretu',
    twinTraceHint: 'Bez linije se lice na portretu bolje\u00a0vidi.',
    twinData: 'Podaci na portretu',
    twinDataHint: 'Raspon, točnost i\u00a0stabilnost umjesto\u00a0natpisa.',
    copyCard: 'Kopiraj sliku kartice',

    // ── Free Sing ──
    freeSing: 'Slobodno pjevanje',
    inUse: 'raspon\u00a0izvedbe',
    livesAround: 'Tvoj glas kruži oko {note} · ugodan\u00a0raspon: {notes}',
    breath: 'Dah',
    style: 'Stil',
    vibrato: 'Vibrato',
    phrases: plural({
      one: '{n}\u00a0fraza: obično {median}\u00a0s, najduža {longest}\u00a0s.',
      few: '{n}\u00a0fraze: obično {median}\u00a0s, najduža {longest}\u00a0s.',
      other:
        '{n}\u00a0fraza: obično {median}\u00a0s, najduža {longest}\u00a0s.',
    }),
    breathSays: select({
      solid: 'Dah te dobro\u00a0nosi.',
      building: 'Na tom dahu se može\u00a0graditi.',
    }),
    styleSays: select({
      mover:
        'Tvoj glas voli kretanje i\u00a0rado prelazi s\u00a0tona na\u00a0ton.',
      sustainer: 'Tvoj glas voli duge tonove i\u00a0rado ostaje na\u00a0njima.',
      both: 'Dugi tonovi i\u00a0kretanje su kod tebe u\u00a0ravnoteži.',
    }),
    vibratoFree: plural({
      one: '{rate}\u00a0Hz, ±{n}\u00a0¢ na najdužem tonu. To je odlika koju vrijedi\u00a0čuvati.',
      few: '{rate}\u00a0Hz, ±{n}\u00a0¢ na najdužem tonu. To je odlika koju vrijedi\u00a0čuvati.',
      other:
        '{rate}\u00a0Hz, ±{n}\u00a0¢ na najdužem tonu. To je odlika koju vrijedi\u00a0čuvati.',
    }),
    shareMine: 'Podijeli moj otisak\u00a0glasa',
    copy: 'Kopiraj',
    copyHint: 'Kopiraj sliku otiska glasa u\u00a0međuspremnik',
    singAgain: 'Pjevaj ponovo',
    notEnough: 'Nije se čulo dovoljno',
    quieterRoom: 'Obično pomogne tiše mjesto ili malo glasnije\u00a0pjevanje.',
  } satisfies Translation<MirrorResultsMessages>,
  { sameAsEnglish: ['vibrato'] },
)
