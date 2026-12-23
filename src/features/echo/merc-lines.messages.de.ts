// ============================================================
// Merc's lines in Echo, in German (de-DE)
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The words and
// the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EchoMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:echo-merc.de', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introFirst: 'Ich singe vor. Dann singst du nach.',
  introListen: 'Hör dir meine Phrase an, dann sing sie mir nach.',
  anyEasy: 'Sing zuerst einen bequemen Ton. Dort beginnen meine Phrasen.',
  anyStart:
    'Fang auf einem bequemen Ton an. Darauf baue ich meine Phrasen auf.',
  foundFirst: 'Ich habe ihn: {note}. Hier kommt die erste Phrase.',
  foundFrom: 'Also {note}. Hier kommt meine erste Phrase.',

  // ── While a phrase is sung back ──
  earlyLast: 'Warte meinen letzten Ton ab, dann sing.',
  earlyFinish: 'Lass mich zu Ende singen, dann sing die Phrase nach.',
  flatLift: select({
    '1': 'Der erste Ton war zu tief. Sing ihn etwas höher.',
    '2': 'Der zweite Ton war zu tief. Sing ihn etwas höher.',
    '3': 'Der dritte Ton war zu tief. Sing ihn etwas höher.',
    '4': 'Der vierte Ton war zu tief. Sing ihn etwas höher.',
    '5': 'Der fünfte Ton war zu tief. Sing ihn etwas höher.',
    '6': 'Der sechste Ton war zu tief. Sing ihn etwas höher.',
    other: 'Ton {nth} war zu tief. Sing ihn etwas höher.',
  }),
  flatUp: select({
    '1': 'Der erste Ton war etwas zu tief. Setz ihn höher an.',
    '2': 'Der zweite Ton war etwas zu tief. Setz ihn höher an.',
    '3': 'Der dritte Ton war etwas zu tief. Setz ihn höher an.',
    '4': 'Der vierte Ton war etwas zu tief. Setz ihn höher an.',
    '5': 'Der fünfte Ton war etwas zu tief. Setz ihn höher an.',
    '6': 'Der sechste Ton war etwas zu tief. Setz ihn höher an.',
    other: 'Ton {nth} war etwas zu tief. Setz ihn höher an.',
  }),
  sharpEase: select({
    '1': 'Der erste Ton geriet zu hoch. Lass ihn sanft sinken.',
    '2': 'Der zweite Ton geriet zu hoch. Lass ihn sanft sinken.',
    '3': 'Der dritte Ton geriet zu hoch. Lass ihn sanft sinken.',
    '4': 'Der vierte Ton geriet zu hoch. Lass ihn sanft sinken.',
    '5': 'Der fünfte Ton geriet zu hoch. Lass ihn sanft sinken.',
    '6': 'Der sechste Ton geriet zu hoch. Lass ihn sanft sinken.',
    other: 'Ton {nth} geriet zu hoch. Lass ihn sanft sinken.',
  }),
  sharpDown: select({
    '1': 'Der erste Ton war etwas zu hoch. Geh ein wenig tiefer.',
    '2': 'Der zweite Ton war etwas zu hoch. Geh ein wenig tiefer.',
    '3': 'Der dritte Ton war etwas zu hoch. Geh ein wenig tiefer.',
    '4': 'Der vierte Ton war etwas zu hoch. Geh ein wenig tiefer.',
    '5': 'Der fünfte Ton war etwas zu hoch. Geh ein wenig tiefer.',
    '6': 'Der sechste Ton war etwas zu hoch. Geh ein wenig tiefer.',
    other: 'Ton {nth} war etwas zu hoch. Geh ein wenig tiefer.',
  }),
  otherWas: 'Du hast {sung} gesungen. Der Ton war {target}.',
  otherLanded: 'Das war {sung}. Ich habe {target} gesungen.',
  slidLand: 'Komm auf jedem Ton an, bevor du weitergehst.',
  slidStay: 'Bleib einen Moment auf jedem Ton, dann geh weiter.',
  silentAfter:
    'Ich habe dich nicht gehört. Sing die Phrase nach, wenn mein letzter Ton endet.',
  silentTurn:
    'Bei mir kam nichts an. Wenn mein letzter Ton endet, bist du dran.',

  // ── After each phrase ──
  allCount: plural({
    one: '{n} Ton. Nächste Phrase.',
    other: 'Alle {n} Töne. Nächste Phrase.',
  }),
  allPitch: 'Alle sauber. Hier kommt die nächste Phrase.',
  someNext: plural({
    one: '{landed} von {n} Ton. Weiter mit der nächsten Phrase.',
    other: '{landed} von {n} Tönen. Weiter mit der nächsten Phrase.',
  }),
  someOn: plural({
    one: '{landed} von {n} sauber. Nächste Phrase.',
    other: '{landed} von {n} sauber. Nächste Phrase.',
  }),
  replayOnce: 'Noch einmal. Hör zu.',
  replayAgain: 'Hier kommt sie noch mal.',

  // ── At the result: the run's `{n}` notes ──
  resultAll: plural({
    one: '{n} Ton sauber.',
    other: 'Alle {n} Töne sauber.',
  }),
  resultEvery: plural({
    one: '{n} von {n}: jeder Ton sauber.',
    other: '{n} von {n}: jeder Ton sauber.',
  }),
  leapsFlat: 'Deine Sprünge nach oben waren zu tief. Setz sie höher an.',
  stepsSharp:
    'Die Schritte abwärts waren zu hoch. Lass sie etwas weiter fallen.',
  endsSlipped:
    'Die letzten Töne sind verrutscht. Halte am Ende jeder Phrase den Ton einen Moment.',
  resultOn: plural({
    one: '{landed} von {n} sauber.',
    other: '{landed} von {n} sauber.',
  }),
  // A participle: the message knows `{n}`, not whether one star is lit or more.
  resultStars: plural({
    one: '{landed} von {n} Stern zum Leuchten gebracht.',
    other: '{landed} von {n} Sternen zum Leuchten gebracht.',
  }),
  bestLevel: plural({
    one: 'Neuer Bestwert auf dem Level „{level}“: {landed} von {n} sauber.',
    other: 'Neuer Bestwert auf dem Level „{level}“: {landed} von {n} sauber.',
  }),
  againNew: 'Neue Phrasen, gleiches Level.',
  againFresh: 'Frische Phrasen. Gleiches Level.',

  // ── At rest ──
  restOff:
    'Eine Minute lang keine Stimme, deshalb ist das Mikrofon aus. Tippe darauf, um zu singen.',
  leftStopped:
    'Die Runde brach ab, als du die App verlassen hast. Tippe auf das Mikrofon, um noch mal anzufangen.',
} satisfies Translation<EchoMercMessages>)
