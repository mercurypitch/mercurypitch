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
  notNow: 'Nicht jetzt',

  // ── The first note ──
  hello: 'Hi, ich bin Merc.',
  startHere: 'Fang hier an: im Sing-Raum.',
  ask: 'Sing mir einen Ton, egal welchen.',
  example: 'Beispiel',
  hearExample: 'Beispiel anhören',
  sing: 'Einen Ton singen',
  listens:
    'Merc hört zu, während du singst, und zeichnet deine Tonhöhe auf den Bildschirm.',
  opening: 'Mikrofon wird geöffnet',
  listening: 'Das Mikrofon hört zu. Zum Stoppen tippen',
  hold: 'Halte ihn genau da.',
  nudge: 'Egal welcher Ton. Halte ihn ein paar Sekunden.',
  wandered: 'Der Ton ist gewandert. Halte ein stabiles „aaa“.',
  missed:
    'Das habe ich nicht mitbekommen. Tippe auf das Mikrofon und halte ein „aaa“.',
  findRange: 'Meinen Stimmumfang finden',
  findRangeHow: 'Erst tief, dann hoch. Etwa 20 Sekunden.',
  skip: 'Vorerst auslassen',
  findRangeAgain: 'Stimmumfang noch mal finden',
  skipped: 'Kein Problem. Dann singen wir eine Phrase.',
  skippedToKeep: 'Das kannst du hier jederzeit nachholen.',
  withoutMic: 'Weiter ohne Mikrofon',
  micOff:
    'Ich höre dich nicht. Das Mikrofon ist in den Einstellungen ausgeschaltet.',
  micStillOff: 'Immer noch aus. Schalte das Mikrofon in den Einstellungen ein.',
  micFailed:
    'Das Mikrofon konnte nicht geöffnet werden. Vielleicht benutzt es gerade eine andere App.',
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
  slideDown:
    'Sing „uuu“ und gleite mit der Stimme nach unten, bis es schwer wird.',
  slideUp: 'Jetzt gleite auf „uuu“ nach oben, bis es schwer wird.',
  slideDownNudge: 'Sing irgendeinen Ton auf „uuu“, dann gleite nach unten.',
  slideUpNudge: 'Fang tief auf „uuu“ an, dann gleite nach oben.',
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
  rangeSubline: 'Von {low} bis {high} · {span}',
  twinLabel: 'Dein Stimmzwilling',
  // The no-break space keeps the last word from a line of its own.
  twinMeaning: 'Eine berühmte Stimme mit ähnlichem\u00a0Umfang.',
  voiceprint: 'Das ist dein Stimmabdruck. Er verändert sich, wenn du übst.',
  continue: 'Weiter',
  share: 'Teilen',
  shareTitle: 'Mein Stimmabdruck',
  shareTwin: '{twin} ist mein Stimmzwilling.',
  shareRange: 'Mein Stimmumfang reicht von {low} bis {high}.',
  linkCopied: 'Link kopiert.',
  shareFailed: 'Das Teilen-Menü konnte nicht geöffnet werden.',

  // ── The sung line ──
  lineTitle: 'Sing eine Phrase',
  lineAsk: 'Hör erst zu, dann sing die Phrase nach.',
  lineHow: 'Merc singt sie zuerst vor, dann bist du dran.',
  singLine: 'Die Phrase singen',
  mercsTurn: 'Merc ist dran',
  mercsTurnStop: 'Merc ist dran. Zum Stoppen tippen',
  yourTurn: 'Du bist dran.',
  lineUnheard:
    'Das konnte ich nicht hören. Tippe auf das Mikrofon und sing die Phrase nach.',
  again: 'Noch mal',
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
  startFlatLittle:
    'Guter Anfang. Einige Töne lagen zu tief. Sing sie etwas höher.',
  startFlat: 'Guter Anfang. Einige Töne lagen zu tief. Sing sie höher.',
  startSharpLittle:
    'Guter Anfang. Einige Töne lagen zu hoch. Sing sie etwas tiefer.',
  startSharp: 'Guter Anfang. Einige Töne lagen zu hoch. Sing sie tiefer.',
  startUnsung:
    'Guter Anfang. Einige Töne blieben ungesungen. Sing jeden einzelnen.',
  startMixed:
    'Guter Anfang. Hör noch mal zu und sing die Phrase dann Ton für Ton nach.',
  warmingUp: 'Deine Stimme singt sich noch ein. Versuch es noch mal.',
} satisfies Translation<OnboardingMessages>)
