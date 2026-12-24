// ============================================================
// First note's songs, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FirstNoteSongsMessages } from './first-note-songs.messages'

export const MESSAGES = registerCatalog(
  'i18n:first-note-songs.de',
  {
    // ── The three choices, by name, on the pill and in the sheet ──
    examples: 'Beispielsongs',
    yours: 'Deine Songs',
    mix: 'Ein Mix',
    examplesLine: plural({
      one: '{n} Song, der zur App gehört',
      other: '{n} Songs, die zur App gehören',
    }),
    mixLine: 'Die Beispielsongs und deine Songs zusammen',
    readingYours: 'Deine Songs werden analysiert: {progress}\u00a0%',
    ready: plural({ one: '{n} Song bereit', other: '{n} Songs bereit' }),

    // ── The pill over the mic, to a screen reader ──
    pill: 'Songs: {source}',
    pillWords: 'Songs: {source}. Der Text wird angezeigt',
    pillReading: 'Songs: {source}. {title} wird analysiert: {progress}\u00a0%',
    pillWordsReading:
      'Songs: {source}. Der Text wird angezeigt. {title} wird analysiert: {progress}\u00a0%',
    pillWordsMark: 'Text',
    progress: '{progress}\u00a0%',

    // ── The sheet ──
    title: 'Songs',
    lead: 'Mit diesen Songs führt dich die Band zu deinem Einsatz. Jede Runde hat bis zu sechs Einsätze.',
    close: 'Schließen',
    sources: 'Songauswahl',
    yourSongs: 'Deine Songs',
    split: plural({ one: '{n} getrennt', other: '{n} getrennt' }),
    whileYouSing: 'Beim Singen',
    showWords: 'Text anzeigen',
    showWordsLine: 'Zeigt den Songtext, den du singst, wenn die Musik stoppt.',

    // ── A song of the singer's own, on its row ──
    notRead: 'Noch nicht analysiert',
    reading: 'Song wird analysiert',
    readingTitle: '{title} wird analysiert',
    entries: plural({ one: '{n} Einsatz', other: '{n} Einsätze' }),
    noClearEntries: 'Nicht dabei: keine klaren Einsätze',
    fewEntries: plural({
      one: 'Nicht dabei: nur {n} klarer Einsatz, nötig sind {min}',
      other: 'Nicht dabei: nur {n} klare Einsätze, nötig sind {min}',
    }),
    tooLong: select({
      phone: 'Nicht dabei: zu lang zum Analysieren auf diesem Handy',
      iPad: 'Nicht dabei: zu lang zum Analysieren auf diesem iPad',
      tablet: 'Nicht dabei: zu lang zum Analysieren auf diesem Tablet',
    }),
    noVoice: 'Nicht dabei: kein Gesang zum Analysieren',
    unreadable: 'Dieser Song konnte nicht analysiert werden',
    why: 'Warum {title} nicht dabei ist',
    readAgain: '{title} noch mal analysieren',

    // ── Why a song sits out, under its row ──
    whyTip:
      'Am besten eignen sich Songs mit einer Pause vor jeder Phrase und einem klaren ersten Ton.',
    whyNoNotes: 'Im Gesang haben wir keine Töne zum Analysieren gefunden.',
    // Every line below counts phrases, so `keine` and `ihrem` are theirs.
    lines: plural({ one: '{n} Phrase', other: '{n} Phrasen' }),
    whyNone:
      'Von {lines} bietet keine einen klaren Einsatz. Ein Song braucht mindestens {min} davon.',
    whySome: plural({
      one: 'Von {lines} bietet nur {n} einen klaren Einsatz. Ein Song braucht mindestens {min} davon.',
      other:
        'Von {lines} bieten nur {n} einen klaren Einsatz. Ein Song braucht mindestens {min} davon.',
    }),
    breathless: plural({
      one: '{n} folgt direkt auf die Phrase davor, ohne Pause, in der die Band allein spielt.',
      other:
        '{n} folgen direkt auf die Phrase davor, ohne Pause, in der die Band allein spielt.',
    }),
    unsteady: plural({
      one: '{n} beginnt ohne klaren Ton: Der Gesang gleitet, kratzt oder schwankt am Anfang.',
      other:
        '{n} beginnen ohne klaren Ton: Der Gesang gleitet, kratzt oder schwankt am Anfang.',
    }),
    late: plural({
      one: '{n} kommt nach dem Einsatz zu spät auf ihrem Ton an.',
      other: '{n} kommen nach dem Einsatz zu spät auf ihrem Ton an.',
    }),
    disagree: plural({
      one: '{n} hat einen ersten Ton, der sich nicht sicher bestimmen ließ: Zwei Verfahren hören verschiedene Töne.',
      other:
        '{n} haben einen ersten Ton, der sich nicht sicher bestimmen ließ: Zwei Verfahren hören verschiedene Töne.',
    }),
    offKey: plural({
      one: '{n} ist etwas unsauber gesungen.',
      other: '{n} sind etwas unsauber gesungen.',
    }),
    farOff: plural({
      one: '{n} beginnt weit weg von den übrigen Tönen des Songs.',
      other: '{n} beginnen weit weg von den übrigen Tönen des Songs.',
    }),
  } satisfies Translation<FirstNoteSongsMessages>,
  // The same words in both languages.
  { sameAsEnglish: ['pill', 'title'] },
)
