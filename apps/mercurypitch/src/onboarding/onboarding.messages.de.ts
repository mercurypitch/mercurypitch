// ============================================================
// The native onboarding, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Merc's lines keep the English order and about its length.
//
//   „aaa“, „uuu“   the vowels Merc sings for 'ahh' and 'ooo', as a German
//                  singer writes them
//   ein {note}     a note's name is neuter, whichever article the English
//                  takes

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OnboardingMessages } from './onboarding.messages'

export const MESSAGES = registerCatalog('i18n:onboarding.de', {
  title: 'Dein erster Ton',
  skip: 'Überspringen',
  stepOf: 'Schritt {step} von {steps}',

  // ── The first note ──
  hello: 'Hi, ich bin Merc.',
  // The colon, so that a narrow bubble breaks after it and not in the room's name.
  startHere: 'Fang hier an: im Sing-Raum.',
  ask: 'Sing mir einen Ton, egal welchen.',
  example: 'Beispiel',
  hearExample: 'Beispiel anhören',
  sing: 'Einen Ton singen',
  listens:
    'Merc hört dir beim Singen zu und zeichnet deine Tonhöhe auf den Bildschirm.',
  opening: 'Mikrofon wird geöffnet',
  listening: 'Mikrofon an. Zum Stoppen tippen',
  micListening: 'Merc hört zu',
  // The mic is what goes off: Merc, just above, stays.
  stopsItself: 'Das Mikrofon geht von selbst aus. Du musst nicht tippen.',
  hold: 'Halte ihn genau da.',
  holdLonger: 'Halte ihn noch etwas länger.',
  comeCloser: 'Ich höre keinen klaren Ton. Komm etwas näher.',
  anyNote: 'Egal welcher Ton: Sag einfach „aaa“ und halte ihn.',
  missed: 'Ich habe keinen Ton gehört. Tippe noch mal auf das Mikrofon.',
  // Of a note and of a range.
  gotIt: 'Geschafft',
  findRange: 'Meinen Stimmumfang finden',
  // Beside `share` in one row, so without `Stimm`: the range stands over it.
  findRangeAgain: 'Umfang neu messen',
  skipped: 'Kein Problem. Dann singen wir eine Phrase.',
  skippedToKeep: 'Das kannst du hier jederzeit nachholen.',
  withoutMic: 'Weiter ohne Mikrofon',
  micOff: 'Ich höre dich nicht. Das Mikrofon ist in den Einstellungen aus.',
  micStillOff: 'Immer noch aus. Schalte das Mikrofon in den Einstellungen ein.',
  micFailed:
    'Das Mikrofon hat sich nicht geöffnet. Vielleicht nutzt es gerade eine andere App.',
  micStillFailed:
    'Immer noch nicht offen. Schließ die andere App und versuch es noch mal.',
  voicePromise: select({
    phone: 'Deine Stimme bleibt auf diesem Handy.',
    iPad: 'Deine Stimme bleibt auf diesem iPad.',
    tablet: 'Deine Stimme bleibt auf diesem Tablet.',
  }),
  heard: select({ a: 'Das ist ein {note}.', an: 'Das ist ein {note}.' }),
  noteMeaning:
    '{note} heißt der Ton, den du gesungen hast. Höhere Töne haben höhere Zahlen.',

  // ── The range ──
  rangeTitle: 'Dein Stimmumfang',
  rangeOffer: 'Finde deinen Stimmumfang und hol dir deinen Stimmabdruck',
  slideDown:
    'Beginne nah an deiner Sprechstimme. Gleite nach unten, solange es leicht geht.',
  slideUp: 'Jetzt gleite nach oben, solange es leicht geht.',
  slideUpDeep:
    'Jetzt gleite nach oben und hör auf, bevor die Stimme dünn wird oder kippt.',
  slideDownNudge: 'Sing einen bequemen Ton auf „uuu“, dann gleite nach unten.',
  slideUpNudge: 'Sing denselben Ton auf „uuu“, dann gleite nach oben.',
  listenFirst: 'Hör erst zu, dann bist du dran.',
  mercsTurnSing: 'Merc ist dran. Tippen, um sofort zu singen',
  unheard: 'Da kam ich nicht mit. Tippe auf das Mikrofon und gleite auf „uuu“.',
  narrow:
    'Das blieb nah an einem Ton. Tippe auf das Mikrofon und gleite noch ein Stück weiter.',
  seeVoice: 'Meine Stimme ansehen',
  rangeLine: 'Von {low} bis {high}. Das ist heute dein Stimmumfang.',
  rangeMeaning: 'Von deinem tiefsten bis zu deinem höchsten Ton: {span}.',

  spanUnder: 'weniger als eine Oktave',
  spanWhole: select({
    '1': 'etwa eine Oktave',
    '2': 'etwa zwei Oktaven',
    '3': 'etwa drei Oktaven',
    '4': 'etwa vier Oktaven',
    '5': 'etwa fünf Oktaven',
    '6': 'etwa sechs Oktaven',
    '7': 'etwa sieben Oktaven',
    '8': 'etwa acht Oktaven',
    '9': 'etwa neun Oktaven',
    '10': 'etwa zehn Oktaven',
  }),
  spanWholeMany: plural({
    one: 'etwa {n} Oktave',
    other: 'etwa {n} Oktaven',
  }),
  spanAndHalf: select({
    '1': 'etwa eineinhalb Oktaven',
    '2': 'etwa zweieinhalb Oktaven',
    '3': 'etwa dreieinhalb Oktaven',
    '4': 'etwa viereinhalb Oktaven',
    '5': 'etwa fünfeinhalb Oktaven',
    '6': 'etwa sechseinhalb Oktaven',
    '7': 'etwa siebeneinhalb Oktaven',
    '8': 'etwa achteinhalb Oktaven',
    '9': 'etwa neuneinhalb Oktaven',
    '10': 'etwa zehneinhalb Oktaven',
  }),
  // The half is part of the number in German, so it is written into it.
  spanAndHalfMany: plural({
    one: 'etwa {n},5 Oktaven',
    other: 'etwa {n},5 Oktaven',
  }),

  // ── The reveal ──
  revealTitle: 'Deine Stimme',
  // Said of the voice, never of the singer.
  voiceType: select({
    Bass: 'Deine Stimme ist ein Bass',
    'Bass-baritone': 'Deine Stimme ist ein Bassbariton',
    Baritone: 'Deine Stimme ist ein Bariton',
    Tenor: 'Deine Stimme ist ein Tenor',
    Alto: 'Deine Stimme ist ein Alt',
    'Mezzo-soprano': 'Deine Stimme ist ein Mezzosopran',
    Soprano: 'Deine Stimme ist ein Sopran',
  }),
  rangeSubline: '{low} bis {high} · {span}',
  twinLabel: 'Dein Stimmzwilling',
  // The no-break space keeps the last word from a line of its own.
  twinMeaning: 'Eine berühmte Stimme mit ähnlichem\u00a0Umfang.',
  voiceprint: 'Das ist dein Stimmabdruck. Er verändert sich, wenn du übst.',
  keepVoiceprint: 'Stimmabdruck behalten',
  singWithMerc: 'Eine Phrase mit Merc singen',
  continue: 'Weiter',
  share: 'Teilen',
  shareTitle: 'Mein Stimmabdruck',
  shareTwin: '{twin} ist mein Stimmzwilling.',
  shareRange: 'Mein Stimmumfang reicht von {low} bis {high}.',
  linkCopied: 'Link kopiert.',
  shareFailed: 'Das Teilen-Menü konnte nicht geöffnet werden.',

  // ── The sung line ──
  lineTitle: 'Sing eine Phrase',
  // Of the whole phrase and of the three notes, so without a noun.
  lineAsk: 'Hör erst zu, dann sing nach.',
  lineAskAgain: 'Noch mal von vorn. Hör zu, dann sing nach.',
  // `Drei Töne` is the button's name, and the sentence bends it.
  lineGo: 'Neu beim Singen? Hör mehrmals zu oder probier drei Töne.',
  threeGo: 'Drei Töne, jeder eine Stufe tiefer. Hör zu, so oft du willst.',
  lineHow: 'Merc singt sie zuerst vor, dann bist du dran.',
  singLine: 'Die Phrase singen',
  singBack: 'Nachsingen',
  // `hören`, not `anhören`, and no article: the two share a row at 360 px.
  hearAgain: 'Noch mal hören',
  threeNotes: 'Drei Töne',
  wholeLine: 'Ganze Phrase',
  mercsTurn: 'Merc ist dran',
  humAlong: 'Summ gern mit. Dieser Teil wird nicht gewertet.',
  turnNext: 'Direkt danach bist du dran.',
  yourTurn: 'Du bist dran. Sing nach dem Einzähler.',
  getReady: 'Mach dich bereit',
  getReadyStop: 'Mach dich bereit. Zum Stoppen tippen',
  lineUnheard: 'Nichts gehört. Tippe auf das Mikrofon und sing nach.',
  again: 'Noch mal',
  tryThree: 'Drei Töne probieren',
  lineScore: plural({
    one: '{hit} von {n} Ton sauber',
    other: '{hit} von {n} Tönen sauber',
  }),

  // In words, so no digit stands before the full stop, where it would read
  // as an ordinal.
  allClean: select({
    '0': 'Keiner. Sauber.',
    '1': 'Der eine. Sauber.',
    '2': 'Alle zwei. Sauber.',
    '3': 'Alle drei. Sauber.',
    '4': 'Alle vier. Sauber.',
    '5': 'Alle fünf. Sauber.',
    '6': 'Alle sechs. Sauber.',
    '7': 'Alle sieben. Sauber.',
    '8': 'Alle acht. Sauber.',
    '9': 'Alle neun. Sauber.',
    '10': 'Alle zehn. Sauber.',
  }),
  allCleanMany: plural({
    one: '{n} Ton. Sauber.',
    other: 'Alle {n} Töne. Sauber.',
  }),
  nearlyHairFlat: 'Fast alle. Der Rest lag einen Hauch zu tief.',
  nearlyFlat: 'Fast alle. Der Rest lag zu tief. Sing diese Töne höher.',
  nearlyHairSharp: 'Fast alle. Der Rest lag einen Hauch zu hoch.',
  nearlySharp: 'Fast alle. Der Rest lag zu hoch. Sing diese Töne tiefer.',
  nearlyUnsung: 'Fast alle. Der Rest blieb ungesungen.',
  nearlyMixed: 'Fast alle. Hör für den Rest noch mal zu.',
  startHighFlat: 'Guter Anfang. Die hohen Töne dürfen noch etwas höher.',
  startFlatLittle: plural({
    one: 'Guter Anfang. Ein Ton lag zu tief. Sing ihn etwas höher.',
    other: 'Guter Anfang. Einige Töne lagen zu tief. Sing sie etwas höher.',
  }),
  startFlat: plural({
    one: 'Guter Anfang. Ein Ton lag zu tief. Sing ihn höher.',
    other: 'Guter Anfang. Einige Töne lagen zu tief. Sing sie höher.',
  }),
  startSharpLittle: plural({
    one: 'Guter Anfang. Ein Ton lag zu hoch. Sing ihn etwas tiefer.',
    other: 'Guter Anfang. Einige Töne lagen zu hoch. Sing sie etwas tiefer.',
  }),
  startSharp: plural({
    one: 'Guter Anfang. Ein Ton lag zu hoch. Sing ihn tiefer.',
    other: 'Guter Anfang. Einige Töne lagen zu hoch. Sing sie tiefer.',
  }),
  startUnsung: plural({
    one: 'Guter Anfang. Ein Ton fehlte. Sing jeden Ton.',
    other: 'Guter Anfang. Einige Töne fehlten. Sing jeden Ton.',
  }),
  startMixed: 'Guter Anfang. Hör noch mal zu und sing Ton für Ton nach.',
  warmingUp: 'Deine Stimme singt sich noch ein. Versuch es noch mal.',
  warmingUpLine: 'Deine Stimme singt sich noch ein. Probier zuerst drei Töne.',

  // ── What to do next ──
  nextTitle: 'Singen ist mehr als Tonhöhe',
  nextSays:
    'Auch Atem, Klangfarbe, Timing und Gefühl prägen, wie du klingst. Mit Übungen und Songs trainierst du alles.',
  doorWarmUp: 'Einsingen',
  // `in etwa 8 Minuten` would be a time from now.
  doorWarmUpLine: plural({
    one: 'Atem, Klangfarbe und ein stabiler Ton: etwa {n}\u00a0Minute.',
    other: 'Atem, Klangfarbe und ein stabiler Ton: etwa {n}\u00a0Minuten.',
  }),
  doorEar: 'Gehör trainieren',
  doorEarLine: 'Tonhöhe und Timing besser hören und besser treffen.',
  doorSong: 'Karaoke singen',
  doorSongLine: 'Folge dem Text und sieh beim Singen deine Tonhöhe.',
  allRooms: 'Alle Räume ansehen',
} satisfies Translation<OnboardingMessages>)
