// ============================================================
// Break glass with your voice, the room, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). A rep is a `Runde`, one go at the exercise, and a take, the
// recording of it, an `Aufnahme`: it has its sound. The lock, the time a voice
// stays on the note, is said as what it is: `auf dem Ton`, and in the first
// readout, in six letters, `sauber`.
//
// The pronoun of a note is `ihn`, for `den Ton`. What the voice sounds in is
// `der Raumklang`: a `Raum` is a room of the app.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassRoomMessages } from './glass-room.messages'

export const MESSAGES = registerCatalog('i18n:glass-room.de', {
  // ── In a corner of every screen but the first ──
  privacyName: 'Datenschutz: was mit deinen Audiodaten passiert',
  privacy:
    'Von Grund auf privat: Deine Audiodaten bleiben immer auf diesem Gerät. Die Analyse läuft in deinem Browser. Aufnahmen, die du nicht behältst, sind weg, wenn du gehst; in den lokalen Verlauf von „Hör dir zu“ kommt eine Aufnahme nur, wenn du „Behalten“ wählst. Deine Ergebnisse bleiben auf dem\u00a0Gerät.',

  // ── At the foot of the page ──
  poweredBy: 'Läuft mit TypeGPU',
  opening: select({
    mirror: 'Voice Mirror wird geöffnet\u00a0…',
    karaoke: 'Karaoke Night wird geöffnet\u00a0…',
  }),

  // ── Finding the singer's note ──
  ceilingTitle: 'Finde deinen höchsten\u00a0Ton',
  ceilingHow:
    'Gleite mit der Stimme von tief nach hoch, wie die Sirene. Das Glas stimmt sich auf\u00a0dich\u00a0ein.',
  glideAgain:
    'Da war noch zu wenig zu hören. Versuch es noch mal, etwas länger und\u00a0lauter.',
  lowToHigh: 'tief → hoch',
  ready: 'Ich bin bereit',
  level: 'Eingangspegel des Mikrofons',
  unheardTitle: 'Es war zu wenig zu\u00a0hören',
  unheardWays:
    'Meist hilft ein leiserer Ort, oder du singst etwas\u00a0lauter.',
  startOver: 'Von vorn anfangen',

  // ── The glass has its note ──
  ringsAt: 'dieses Glas schwingt bei',
  mapped: 'Nach dem, was zu hören war: {ringsAt}',
  pour: 'Triff den Ton, halte ihn und leg deine ganze Stimme hinein. Auch ein Ton knapp daneben schwächt das\u00a0Glas.',

  // ── A rep ──
  rep: 'Runde {n}',
  reach: 'Triff {note} und halte den Ton stabil.',
  rest: 'Schone die Stimme. Stabil statt laut.',
  endSession: 'Sitzung beenden',

  coach: select({
    start: 'Sing das Glas an',
    breathe: 'Atme ein. Das Glas hört zu.',
    steady: 'Genau da. Halte ihn stabil.',
    locked: 'Auf dem Ton. Leg alles hinein.',
    up: 'Gleite hinauf zur goldenen Linie.',
    down: 'Komm herunter zur goldenen Linie.',
    flat: '{cents} zu tief. Etwas höher.',
    sharp: '{cents} zu hoch. Etwas tiefer.',
  }),

  offset: 'Abweichung',
  resonance: 'Resonanz',
  integrity: 'Intakt',
  repName: 'Runde',
  onNote: 'sauber',
  farOff: select({ low: 'tief', high: 'hoch' }),

  // ── After a rep ──
  heardTitle: 'Das warst du',
  heardHow: 'Hör dir zu: Das IST die Übung. Dreh am Klang.',
  gapTitle: 'Jetzt weißt du, wo\u00a0der\u00a0Ton\u00a0sitzt',
  gapHow: 'Hör dir zu, dreh am Klang, lass dir Zeit.',
  singAgain: 'Noch mal singen',
} satisfies Translation<GlassRoomMessages>)
