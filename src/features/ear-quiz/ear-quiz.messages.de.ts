// ============================================================
// The Ear Quiz's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A round is a `Runde`, the quiz in a sentence is `das Quiz`, and a piano step
// is `ein Halbton`, said once as `von einer Klaviertaste zur nächsten`.
//
// The five ears are things and animals: German has a man's word and a woman's
// for whoever tunes a piano, plays the drums or leads a band.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarQuizMessages } from './ear-quiz.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-quiz.de',
  {
    brand: 'MercuryPitch',
    name: 'Ear Quiz',

    // ── The start ──
    title: 'Wie fein ist dein Gehör?',
    lede: '26 kurze Klänge, zu jedem eine Frage. Finde heraus, was für ein Ohr du hast: Stimmgabel, Metronom oder\u00a0Amsel.',
    start: 'Quiz starten',
    practical:
      'Ton an, am besten mit Kopfhörern. Etwa 3\u00a0Minuten, kostenlos, ohne\u00a0Konto.',
    soundless:
      'Dieser Browser kann die Töne des Quiz nicht abspielen. Versuch es mit einem anderen.',
    getsHarder: 'Es wird schwerer, bis du danebenliegst. Das passiert allen.',
    apart: select({ whole: 'Ein Halbton', half: 'Ein halber Halbton' }),
    apartBy: plural({ one: '1/{n} Halbton', other: '1/{n} Halbton' }),
    roundsTitle: 'Drei Runden',
    roundName: select({
      tones: 'Zwei Töne',
      clicks: 'Sechs Klicks',
      tune: 'Eine Melodie, zweimal',
    }),
    roundAsks: select({
      tones: 'Welcher ist höher?',
      clicks: 'Welcher liegt daneben?',
      tune: 'Welcher Ton ist anders?',
    }),

    // ── The start, from somebody's link ──
    challengeTitle: 'Ist dein Gehör noch feiner?',
    challengeLede:
      'So hört die Person, die dir den Link geschickt hat. Spiel dieselben drei Runden: Wer mehr davon holt, gewinnt.',
    challengeStart: 'Challenge annehmen',

    // ── A round ──
    roundOf: 'Runde {n} von 3',
    questionOf: 'Frage {n} von {all}',
    leave: 'Quiz verlassen',
    ready: select({
      tones: 'Zwei Töne. Tippe auf den höheren.',
      clicks:
        'Sechs Klicks. Einer der letzten vier kommt zu früh oder zu spät.',
      tune: 'Eine Melodie, dann dieselbe noch mal, aber ein Ton ist anders.',
    }),
    tuneFirst: 'Das ist die Melodie.',
    tuneSecond: 'Noch mal, und ein Ton ist anders.',
    ask: select({
      tones: 'Welcher Ton ist höher?',
      clicks: 'Welcher der letzten vier liegt daneben?',
      tune: 'Welcher Ton ist anders?',
    }),
    first: 'Der erste',
    second: 'Der zweite',
    clickPad: 'Klick {n}',
    notePad: 'Ton {n}',
    yourPick: 'Deine Wahl',
    theAnswer: 'Die Lösung',
    hearAgain: 'Noch mal hören',
    held: 'Es kommt kein Ton. Tippe auf „Noch mal hören“.',

    rightTone: select({ first: 'Ja, der erste.', second: 'Ja, der zweite.' }),
    wrongTone: select({
      first: 'Es war der erste.',
      second: 'Es war der zweite.',
    }),
    rightClick: 'Ja, Klick {n}.',
    wrongClick: 'Es war Klick {n}.',
    rightNote: 'Ja, Ton {n}.',
    wrongNote: 'Es war Ton {n}.',
    higherBy: select({
      exact: 'Einen Halbton höher: von einer Klaviertaste zur nächsten.',
      one: 'Etwa einen Halbton höher.',
      two: 'Etwa zwei Halbtöne höher.',
      // `Etwa einen halben Halbton höher` takes two rows at 360 px, and under a
      // first miss the bubble then pushes the drawing down.
      half: 'Etwa ein halber Halbton.',
    }),
    higherByPart: plural({
      one: 'Etwa 1/{n} Halbton höher.',
      other: 'Etwa 1/{n} Halbton höher.',
    }),
    clickCame: select({
      early: 'Er kam {ms}\u00a0ms zu früh.',
      late: 'Er kam {ms}\u00a0ms zu spät.',
    }),
    noteWent: select({
      up: 'Er ist jetzt höher.',
      down: 'Er ist jetzt tiefer.',
    }),
    streak: '{n} in Folge',
    firstMiss: 'Das passiert allen mal.',

    // ── A reading ──
    readingName: select({
      tones: 'Tonhöhe',
      clicks: 'Timing',
      tune: 'Melodien',
    }),
    cents: plural({ one: '{n}\u00a0Cent', other: '{n}\u00a0Cent' }),
    ms: '{n}\u00a0ms',
    notes: plural({ one: '{n}\u00a0Ton', other: '{n}\u00a0Töne' }),
    noTune: 'Unter 3\u00a0Tönen',
    noTuneOf: 'unter 3\u00a0Tönen',
    about: 'Etwa {value}',
    orMore: '{value} oder mehr',
    band: select({
      tones:
        'Wahrscheinlich zwischen {low} und {high}. Ein\u00a0Halbton, von einer Klaviertaste zur nächsten, hat 100\u00a0Cent.',
      clicks:
        'Wahrscheinlich zwischen {low} und {high}. Ein\u00a0einzelnes Filmbild dauert 42\u00a0ms.',
    }),
    bandOrMore: select({
      tones:
        'Wahrscheinlich {low} oder mehr. Ein\u00a0Halbton, von einer Klaviertaste zur nächsten, hat 100\u00a0Cent.',
      clicks:
        'Wahrscheinlich {low} oder mehr. Ein\u00a0einzelnes Filmbild dauert 42\u00a0ms.',
    }),
    easy: select({ tones: 'Großer Abstand', clicks: 'Großer Versatz' }),
    hard: select({ tones: 'Winziger Abstand', clicks: 'Winziger Versatz' }),
    pitchYou: plural({
      one: 'Du hörst schon 1/{n} Halbton Unterschied',
      other: 'Du hörst schon 1/{n} Halbton Unterschied',
    }),
    pitchThey: plural({
      one: 'Hört schon 1/{n} Halbton Unterschied',
      other: 'Hört schon 1/{n} Halbton Unterschied',
    }),
    pitchWideYou: select({
      half: 'Du hörst schon einen halben Halbton Unterschied',
      whole: 'Du hörst Unterschiede ab etwa einem Halbton',
      wider: 'Du hörst Unterschiede von mehr als einem Halbton',
    }),
    pitchWideThey: select({
      half: 'Hört schon einen halben Halbton Unterschied',
      whole: 'Hört Unterschiede ab etwa einem Halbton',
      wider: 'Hört Unterschiede von mehr als einem Halbton',
    }),
    timingYou: plural({
      one: 'Du merkst, wenn ein Klick {n}\u00a0tausendstel Sekunde danebenliegt',
      other:
        'Du merkst, wenn ein Klick {n}\u00a0tausendstel Sekunden danebenliegt',
    }),
    timingThey: plural({
      one: 'Merkt, wenn ein Klick {n}\u00a0tausendstel Sekunde danebenliegt',
      other: 'Merkt, wenn ein Klick {n}\u00a0tausendstel Sekunden danebenliegt',
    }),
    timingFarYou: 'Du merkst, wenn ein Klick weit danebenliegt',
    timingFarThey: 'Merkt, wenn ein Klick weit danebenliegt',
    tuneYou: 'Du behältst Melodien, die so lang sind wie {song}',
    tuneThey: 'Behält Melodien, so lang wie {song}',
    noTuneYou: 'Eine Melodie aus drei Tönen sitzt noch nicht',
    noTuneThey: 'Eine Melodie aus drei Tönen sitzt noch nicht',
    song: select({
      '3': '„Hänschen klein“',
      '4': '„Bruder Jakob“',
      '5': '„Hänsel und Gretel“',
      '6': '„Alle meine Entchen“',
      '7': '„Der Mond ist aufgegangen“',
      '8': '„Fuchs, du hast die Gans gestohlen“',
      '9': '„Ein Vogel wollte Hochzeit machen“',
    }),
    you: 'Du: {value}',
    them: 'Gegenüber: {value}',
    roundWon: select({
      you: 'Geht an dich',
      them: 'Geht an dein Gegenüber',
      even: 'Unentschieden',
    }),

    // ── Between rounds ──
    nextUp: select({
      clicks:
        'Weiter geht es mit sechs Klicks. Einer der letzten vier kommt zu früh oder zu spät.',
      tune: 'Letzte Runde. Eine Melodie kommt zweimal, und beim zweiten Mal ist ein Ton anders.',
    }),
    startRound: 'Runde {n} starten',

    // ── The result ──
    earName: select({
      tuner: 'Dein Ohr ist\neine Stimmgabel',
      drummer: 'Dein Ohr ist\nein Metronom',
      mockingbird: 'Dein Ohr ist\neine Amsel',
      bandleader: 'Dein Ohr ist\nein Mischpult',
      cat: 'Dein Ohr ist\neine Katze',
    }),
    cardName: select({
      tuner: 'Ein Ohr wie eine Stimmgabel',
      drummer: 'Ein Ohr wie ein Metronom',
      mockingbird: 'Ein Ohr wie eine Amsel',
      bandleader: 'Ein Ohr wie ein Mischpult',
      cat: 'Ein Ohr wie eine Katze',
    }),
    earWhy: select({
      tuner:
        'Die Tonhöhe war deine stärkste Runde. Du merkst, wenn eine einzige Saite verstimmt ist.',
      drummer:
        'Das Timing war deine stärkste Runde. Du merkst, wenn die Band schneller wird.',
      mockingbird:
        'Die Melodien waren deine stärkste Runde. Du kannst den Refrain nach einmal Hören.',
      bandleader:
        'Tonhöhe, Timing und Melodien liegen gleichauf. Du hörst die ganze Band auf einmal.',
      cat: 'Alle drei Runden wurden früh schwer. Katzen hören auch alles, und das meiste ist ihnen egal.',
    }),
    match: select({
      win: 'Du gewinnst {you}\u00a0zu\u00a0{them}.',
      lose: 'Dein Gegenüber gewinnt {them}\u00a0zu\u00a0{you}.',
      draw: 'Unentschieden, {you}\u00a0zu\u00a0{them}.',
    }),
    rematch: 'Das war knapp. Eine Revanche könnte anders ausgehen.',
    cardAlt: 'Deine Karte mit deinen drei Messwerten.',
    share: 'Karte teilen',
    copyLink: 'Link kopieren',
    linkDoes: 'Wer deinen Link öffnet, spielt gegen dein Gehör.',
    linkCopied: 'Link kopiert. Schick ihn jemandem mit Ohren.',
    linkFailed:
      'Dieser Browser lässt das Kopieren nicht zu. Hier ist der Link:',
    playAgain: 'Noch mal spielen',
    shareTitle: 'Mein Gehör',
    shareTones: plural({
      one: 'Ich höre schon 1/{n} Halbton Unterschied zwischen zwei Tönen. Ist dein Gehör noch feiner? {link}',
      other:
        'Ich höre schon 1/{n} Halbton Unterschied zwischen zwei Tönen. Ist dein Gehör noch feiner? {link}',
    }),
    shareClicks: plural({
      one: 'Ich merke, wenn ein Klick {n}\u00a0tausendstel Sekunde danebenliegt. Ist dein Gehör noch feiner? {link}',
      other:
        'Ich merke, wenn ein Klick {n}\u00a0tausendstel Sekunden danebenliegt. Ist dein Gehör noch feiner? {link}',
    }),
    shareTune: plural({
      one: 'In einer Melodie aus {n} Ton habe ich den einen gefunden, der anders war. Ist dein Gehör noch feiner? {link}',
      other:
        'In einer Melodie aus {n} Tönen habe ich den einen gefunden, der anders war. Ist dein Gehör noch feiner? {link}',
    }),
    shareCat:
      'Mein Ohr ist eine Katze: Es hört alles, und das meiste ist ihm egal. Ist dein Gehör feiner? {link}',

    // ── The way into the app ──
    labTitle: select({
      tones: 'Die Tonhöhe war deine schwerste Runde',
      clicks: 'Das Timing war deine schwerste Runde',
      tune: 'Die Melodien waren deine schwerste Runde',
    }),
    labStart: select({
      tones: 'Starte mit der Tonhöhe',
      clicks: 'Starte mit dem Timing',
      tune: 'Starte mit den Melodien',
    }),
    labBody: select({
      tones:
        'Das Ear Lab stellt dieselbe Frage in Runden von etwa einer Minute und speichert jeden Messwert. Kostenlos, ohne\u00a0Konto.',
      clicks:
        'Das Ear Lab spielt dieselben sechs Klicks in Runden von etwa einer Minute und speichert jeden Messwert. Kostenlos, ohne\u00a0Konto.',
      tune: 'Im Ear Lab tippst du Melodien Ton für Ton nach, in Runden von etwa einer Minute, und jeder Messwert wird gespeichert. Kostenlos, ohne\u00a0Konto.',
    }),
    openDrill: select({
      tones: 'Zwei Töne üben',
      clicks: 'Sechs Klicks üben',
      tune: 'Melodien üben',
    }),
    openLab: 'Das ganze Ear Lab ansehen',

    // ── The card ──
    cardBrand: 'MercuryPitch Ear Quiz',
    cardWhy: select({
      tuner: 'Merkt, wenn eine einzige Saite verstimmt ist.',
      drummer: 'Merkt, wenn die Band schneller wird.',
      mockingbird: 'Kann den Refrain nach einmal Hören.',
      bandleader: 'Hört die ganze Band auf einmal.',
      cat: 'Hat alles gehört. Das meiste war egal.',
    }),
    cardWon: 'Challenge gewonnen, {you} zu {them}',
    cardAsk: 'Und wie fein ist deins?',
  } satisfies Translation<EarQuizMessages>,
  { sameAsEnglish: ['brand', 'name', 'cardBrand'] },
)
