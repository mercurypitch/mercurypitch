// ============================================================
// A station's sheet, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A drill's name that opens a sentence stands in quotes: `Haarscharf` is an
// adverb and `Zuhause` a place. The names a line is given come after a colon,
// so one name and three read alike.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StationSheetMessages } from './station-sheet.messages'

export const MESSAGES = registerCatalog('i18n:ear-station-sheet.de', {
  // ── What a station measures, under its name ──
  measures: select({
    resolution: 'Wie kleine Unterschiede dein Gehör noch wahrnimmt.',
    function: 'Wo ein Ton in seiner Tonart sitzt und wohin er will.',
    shape: 'Abstand und Richtung zwischen den Tönen.',
    colour:
      'Wie Akkorde klingen, allein und nacheinander, und was ein Mix bewirkt.',
    time: 'Wo die Schläge liegen und wie gleichmäßig sie kommen.',
    wild: 'Dieselben Übungen, nur mit den Songs, die du singst.',
  }),

  // ── Merc's line ──
  line: select({
    resolution:
      '„Haarscharf“ ist das feinste Maß auf der Werkbank. Fang dort an.',
    function: '„Zuhause“ hilft dir in echten Songs. Fang dort an.',
    shape: '„Sprung“ benennt den Abstand. „Kontur“ fragt nur, wohin es geht.',
    colour:
      'Bei „Akkorde“ hörst du einen, bei „Kadenz“ ein paar nacheinander. Das Mischpult nimmt einen der Beispielsongs.',
    time: 'Bei „Puls“ und „Vom Blatt“ tippst du selbst. Bei den anderen hörst du nur zu.',
    wild: 'Die Beispielsongs, analysiert nach den Tönen, auf denen deine Stimme landet.',
  }),

  // ── Tap, or sing or play ──
  answerBy: 'Antworten mit',
  takeVoice: select({
    one: 'Auch mit deiner Stimme: {drills}.',
    more: 'Auch mit deiner Stimme: {drills}.',
  }),
  stayTapped: select({
    one: 'Nur mit Tippen: {drills}.',
    more: 'Nur mit Tippen: {drills}.',
  }),

  // ── The rows ──
  // Short: on a phone 320 px wide a row leaves a task about 60 px, and a longer
  // one ran to six lines.
  instruments: 'Übungen',
  task: select({
    hairline: 'Welcher Ton höher ist',
    'beat-hunt': 'Welches Paar Schwebungen hat',
    home: 'Nenne die Stufe',
    gravity: 'Alle zwölf Töne über einer Tonart',
    'the-pull': 'Welcher Ton stärker strebt',
    cadence: 'Nenne die Akkordfolge',
    bassline: 'Tippe die Grundtöne nach',
    'the-grid': 'Welcher Klick danebenlag',
    drift: 'Ob das Tempo stabil bleibt',
    pulse: 'Tippe den Rhythmus nach',
    chart: 'Tippe einen notierten Takt vom Blatt',
    subdivide: 'Nenne die Taktart',
    leap: 'Nenne das Intervall',
    contour: 'Höher, tiefer oder gleich hoch',
    echo: 'Tippe die Phrase nach',
    span: 'Wie viele Töne du behältst',
    stack: 'Nenne den Akkordtyp',
    'desk-colour': 'Das Mischpult, mit einem Song',
  }),
  sungTask: select({
    echo: 'Sing die Phrase nach',
    home: 'Sing die Stufe',
  }),
  // No full stop at the end: after a rating it would make an ordinal of the
  // number (`Wertung 1480.`).
  rowStarts: '{drill} starten: {task}. {reading}',
  rowStartsSung: '{drill} starten, gesungen: {task}. {reading}',
  rowSays: select({
    rating: 'Wertung {reading}',
    ratingSettling: 'Wertung {reading}, vorläufig',
    readingSettling: '{reading}, vorläufig',
  }),

  // ── The Field Book, on Wild's sheet ──
  noSongs: 'Noch keine Songs.',
  openKaraoke: 'Karaoke-Raum öffnen',
  yourSongs: 'Deine Songs',
} satisfies Translation<StationSheetMessages>)
