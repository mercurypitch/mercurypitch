// ============================================================
// Voice Mirror's tasks, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). A sung or heard note is `der Ton`, and the voice glides with
// its name in the sentence, `Gleite mit der Stimme`: a finger on a phone
// `wischt`. The button that ends a take is `Fertig`: `Ich bin fertig` says
// that one is worn out.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { MirrorRunMessages } from './mirror-run.messages'

export const MESSAGES = registerCatalog('i18n:mirror-run.de', {
  // ── The overview, before the first run ──
  overviewTitle: 'Drei kleine Aufgaben, ein Stimmabdruck',
  overviewLede:
    'Sieh dir an, was zu tun ist. Das Singen selbst dauert etwa eine Minute, und jede Aufgabe beginnt erst, wenn du so weit\u00a0bist.',
  holdCard: 'Halte einen Ton',
  matchCard: 'Sing den Ton nach',
  overviewSays: select({
    'glide-down':
      'Dann gleite wieder nach unten, vom höchsten bis zum tiefsten Ton. Dieselbe Sirene, nur\u00a0umgekehrt.',
    hold: 'Such dir einen bequemen Ton aus und halte ihn stabil. Dabei wird der Ring immer\u00a0enger.',
    match:
      'Hör dir einen Ton an und sing ihn nach, egal in welcher\u00a0Oktave.',
  }),
  demo: 'Animierte Demo: {instruction}',
  showingStep: 'Schritt {n} von {all} wird gezeigt',
  letsGo: 'Loslegen',
  back: 'Zurück',

  // ── The microphone ──
  quietAdvice:
    'Schließ andere Apps, die das Mikrofon vielleicht benutzen, prüfe in den Einstellungen deines Browsers die Erlaubnis für das Mikrofon und teste dann noch\u00a0mal.',

  // ── A task ──
  taskOf: 'Aufgabe {n} von 3',
  task: select({
    'glide-up': 'Gleite nach oben',
    'glide-down': 'Gleite nach unten',
    hold: 'Halte den Ton',
    match: 'Sing den Ton nach',
  }),
  says: select({
    'glide-up':
      'Gleite mit der Stimme wie eine Sirene, vom tiefsten bis zum höchsten Ton, den du bequem singen\u00a0kannst.',
    'glide-down':
      'Gleite jetzt wieder nach unten, vom höchsten bis zum tiefsten Ton. Dieselbe Sirene, nur\u00a0umgekehrt.',
    hold: 'Such dir einen bequemen Ton aus und halte ihn stabil. Je länger du ihn hältst, desto enger wird der\u00a0Ring.',
    match: 'Hör dir den Ton an und sing ihn nach, egal in welcher\u00a0Oktave.',
  }),
  noteOf: 'Ton {n} von {all}',
  noteAgain:
    'Ton {n} von {all}: Es war nichts zu hören. Noch ein\u00a0Versuch!',
  imReady: 'Ich bin bereit',
  countIn: select({
    breath: 'Atme ein.',
    first: 'Jetzt kommt der erste Ton.',
    keep: 'Behalte den Ton im Kopf.',
  }),
  done: 'Fertig',
  weKeep: 'Was du schon gesungen hast, zählt.',

  // ── Free Sing ──
  freeTitle: 'Freies Singen',
  freeSays:
    '40\u00a0Sekunden lang, was du willst. Auch der Song aus der Dusche zählt. Keine Zieltöne, kein Urteil: Wir messen, was deine Stimme wirklich\u00a0macht.',

  // ── The voice twin, after the second task ──
  twin: '{singer}: {who}. Mit dieser Stimmlage überschneidet sich dein Stimmumfang am stärksten. Eine grobe Orientierung, kein\u00a0Urteil.',
  twinNoType:
    '{singer}: eine berühmte Stimme der Stimmlage, mit der sich dein Stimmumfang am stärksten überschneidet. Eine grobe Orientierung, kein\u00a0Urteil.',
  who: select({
    bass: 'eine berühmte Bassstimme',
    'bass-baritone': 'eine berühmte Bassbaritonstimme',
    baritone: 'eine berühmte Baritonstimme',
    tenor: 'eine berühmte Tenorstimme',
    alto: 'eine berühmte Altstimme',
    'mezzo-soprano': 'eine berühmte Mezzosopranstimme',
    soprano: 'eine berühmte Sopranstimme',
  }),
  addAccuracy: 'Meine Genauigkeit messen',
  fiveNotes: 'Fünf kurze Töne zum Nachsingen (etwa\u00a0eine\u00a0Minute).',
  copyLink: 'Link zu meinem Stimmzwilling kopieren',
} satisfies Translation<MirrorRunMessages>)
