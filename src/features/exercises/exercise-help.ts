// ── Per-exercise help text ──────────────────────────────────────
//
// Beginner-friendly explanations shown in the collapsible "?" panel inside
// each exercise (ExerciseShell.tsx). Singers new to vocal training don't know
// what "long note", "slide" or "vibrato" mean: `summary` is the one-liner in
// bold, `body` is the gentle detail. What a card of the menu says is its own
// (exercise-menu.messages.ts).
//
// A drill's words are messages, and the table reads them again each time it
// is asked, so that an open panel follows the page's language. The rooms with
// Merc stand in no such frame: their entries are drawn nowhere, and stay here
// in English.

import { DRILL_HELP } from './drill-help.messages'
import type { ExerciseType } from './types'
import { EXERCISE_ARPEGGIO_JUMPER, EXERCISE_CADENCE, EXERCISE_CALL_RESPONSE, EXERCISE_CHORD_STACKER, EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_INTERVAL_TRAINER, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_MIRROR_MELODY, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_NOTE_READING, EXERCISE_PITCH_HOLD, EXERCISE_PITCH_PURSUIT, EXERCISE_ROUTINE_RUNNER, EXERCISE_SCALE_RUNNER, EXERCISE_SIGHT_SINGING, EXERCISE_SING_IN_TIME, EXERCISE_SIREN, EXERCISE_SLIDE, EXERCISE_STACCATO, EXERCISE_VIBRATO, EXERCISE_WARM_UP_PATH, EXERCISE_WARMUP, } from './types'

export interface ExerciseHelp {
  /** One-line summary shown in bold at the head of the "?" panel. */
  summary: string
  /** Beginner-friendly detail shown in the "?" panel, as paragraphs. */
  body: string[]
}

type Text = keyof typeof DRILL_HELP

const drill = (summary: Text, ...body: readonly Text[]): ExerciseHelp => ({
  get summary() {
    return DRILL_HELP[summary]
  },
  get body() {
    return body.map((text) => DRILL_HELP[text])
  },
})

export const EXERCISE_HELP: Record<ExerciseType, ExerciseHelp> = {
  [EXERCISE_WARMUP]: drill('warmupSummary', 'warmup1', 'warmup2', 'warmup3'),
  [EXERCISE_LONG_NOTE]: drill(
    'longNoteSummary',
    'longNote1',
    'longNote2',
    'longNote3',
  ),
  [EXERCISE_LONG_NOTE_LANTERN]: {
    summary:
      'Hold one comfortable note while a glass lantern fills with light, with Merc riding it up.',
    body: [
      'You start on the note you held last time, or one from your saved range. With neither, sing any note that sits easy and Merc takes it as yours. Tap the note to hear it again, and nudge it up or down before you start.',
      'Twelve seconds on the note fill the lantern halfway. Past that, the top fills by how steady you sing, and your Accuracy Tier sets how steady the brim asks you to be. Drift off and the light waits for you: it never drains, so find the note again and carry on.',
      'The big number is how long you held it. Steadiness, out of 100, is how little the pitch wobbled; a vibrato counts as a wobble, so a straight tone scores highest.',
    ],
  },
  [EXERCISE_ECHO_STARS]: {
    summary:
      'Merc sings a short phrase. Sing it back note for note, and each note you land lights a star.',
    body: [
      'Merc sings three to five notes. When his last note ends, sing them back in the same order. Each note you hold on pitch lights a star, and the stars of a phrase join into a constellation.',
      'A run is five phrases. Your Accuracy Tier sets how many notes a phrase has, how close each one must be and how fast Merc sings. At Learning, a note sung an octave lower or higher counts too.',
      "The big number is how many notes you landed. Accuracy, out of 100, is how near the middle of each note you sang. At Professional, In time counts the notes you sang at Merc's pace.",
    ],
  },
  [EXERCISE_LIP_ROLL_BAY]: {
    summary:
      'Buzz your lips over three waves, up an octave and back, and light the bay wherever your buzz follows the dots.',
    body: [
      'Close your lips loosely and blow until they buzz, like a motorboat. Each wave starts on the note Merc plays, rises to its crest, holds it for a moment and comes back down. Take a breath between waves.',
      'The bay moves at the pace of the waves. Where your buzz follows the dots, that stretch of wave lights and stays lit. If your lips stop buzzing, the sound breaks and leaves a dark gap. If they will not buzz, a hum on "oo" works too.',
      'The big number is how much of the three waves you lit. Your Accuracy Tier sets how fast the waves go and how close you need to stay. At Professional, the crest counts too: Tops is how many waves reached their top note in tune.',
    ],
  },
  [EXERCISE_NG_SLIDES_BRIDGE]: {
    summary:
      'Hum ng and slide up a fifth and back, five times, while the glass bridge lights wherever your voice follows the line.',
    body: [
      'Close your mouth on the "ng" at the end of "sing" and hum. Each slide starts on the note Merc plays, rises a fifth along the arch, holds the top for a moment and comes back down. The five slides start a semitone apart, each one higher than the last.',
      'The bridge moves at the pace of the slides. Where your hum follows the line, that stretch of glass lights and stays lit. A hum that jumps from note to note instead of sliding leaves dark gaps. Your Accuracy Tier sets how fast the slides go and how close you need to stay.',
      'The big number is how much of the bridge you lit. At Professional, the top of each slide counts too: Tops is how many slides reached the top note in tune.',
    ],
  },
  [EXERCISE_HOME_NOTE_LIGHTHOUSE]: {
    summary:
      'The band plays a short intro and stops. Sing the note it calls home, and the lighthouse lights when your voice gets there.',
    body: [
      "Every key has a home: the note its chords lean on and settle back to. After a song's intro, it is often where the first line starts. Listen to the chords, then sing the note that feels finished, in any octave.",
      'Your voice draws a line over the water. The lighthouse beam is home: hold your voice in the band of light around it and the band plays home under you. Miss it, and Merc sings it so you hear where it was. A run is six keys.',
      'Your Accuracy Tier sets how much help the intro gives and how close you need to be. At Learning, Merc sings home after the chords and you match him. At Singer, nobody sings it first. At Professional, the band plays only two chords. The big number is how many keys you found; under it, how quickly.',
    ],
  },
  [EXERCISE_FIRST_NOTE_STAGE]: {
    summary:
      "A song plays up to where its singer comes in, then stops. Come in on the singer's first note.",
    body: [
      "After a song's intro, the hardest note is the first one: there is nobody singing it yet. The band leads in and its last four beats count you down. When it stops, sing the note the singer would sing, in any octave.",
      'Your first steady note is your entry, heard by ear alone. Then the line shows where the note is, and your voice draws a line of its own: hold it in the band of light and the song carries on with its singer back in, with you. Miss it, and Merc sings it before the singer comes in. A run is six entries from three songs.',
      'Your Accuracy Tier sets when the line shows and how close you need to be. At Learning, it shows from the start. At Singer, once you have come in. At Professional, only when you land. The big number is how many entries you came in on the note; under it, how many you found.',
    ],
  },
  [EXERCISE_LEAP_CLIFFS]: {
    summary:
      'Merc names a leap and sings its first note. Sing it, then leap to the second.',
    body: [
      'Every melody leaps: from one note to the next, a little or a lot. Merc stands on a ledge at his note and names the leap, with the song that opens on it. Sing his note, then leap to the far ledge.',
      'Your voice draws a line from his note to the next. Hold it in the band of light at the far ledge and the lantern lights. Miss it, and Merc sings both notes so you hear how far it was. A run is six leaps, each in your own range.',
      'Your Accuracy Tier sets the leaps and how close you need to be. At Learning, fourths and fifths up, and Merc sings both notes first. At Singer, sixths too, and you find the second note yourself. At Professional, thirds to the octave, up and down, named by the interval alone. The big number is how many leaps you landed; under it, how quickly.',
    ],
  },
  [EXERCISE_HARMONY_LAKE]: {
    summary:
      'Merc sings a short line, and you sing a third above it: the first harmony every duet asks.',
    body: [
      "Each note is a lamp on a line across the lake: Merc's line in teal, yours a third above it in gold, the key's own third. Sing yours and its lamps light, one by one.",
      'Take turns on the speaker: Merc sings his line, then you sing yours. Or sing together in headphones: he sings his line again and you sing with him, so the mic hears only you. Miss a note, and Merc sings his note, then the third above it. A run is six lines, each in your own range.',
      'Your Accuracy Tier sets the lines and how close you need to be. At Learning, three notes by step, and Merc sings your line first. At Singer, four notes, and the lamps show where to go. At Professional, five notes with a leap, some a third below, and the lamps light only once you sing them. The big number is how many lines you sang in harmony; under it, how many notes.',
    ],
  },
  [EXERCISE_VIBRATO]: drill(
    'vibratoSummary',
    'vibrato1',
    'vibrato2',
    'vibrato3',
  ),
  [EXERCISE_SLIDE]: drill('slideSummary', 'slide1', 'slide2', 'slide3'),
  [EXERCISE_PITCH_HOLD]: drill(
    'pitchHoldSummary',
    'pitchHold1',
    'pitchHold2',
    'pitchHold3',
  ),
  [EXERCISE_PITCH_PURSUIT]: drill(
    'pitchPursuitSummary',
    'pitchPursuit1',
    'pitchPursuit2',
    'pitchPursuit3',
  ),
  [EXERCISE_MIRROR_MELODY]: drill(
    'mirrorMelodySummary',
    'mirrorMelody1',
    'mirrorMelody2',
    'mirrorMelody3',
  ),
  [EXERCISE_INTERVAL_TRAINER]: drill(
    'intervalTrainerSummary',
    'intervalTrainer1',
    'intervalTrainer2',
    'intervalTrainer3',
  ),
  [EXERCISE_SCALE_RUNNER]: drill(
    'scaleRunnerSummary',
    'scaleRunner1',
    'scaleRunner2',
    'scaleRunner3',
  ),
  [EXERCISE_ARPEGGIO_JUMPER]: drill(
    'arpeggioJumperSummary',
    'arpeggioJumper1',
    'arpeggioJumper2',
    'arpeggioJumper3',
    'arpeggioJumper4',
    'arpeggioJumper5',
  ),
  [EXERCISE_DRONE_INTONATION]: drill(
    'droneIntonationSummary',
    'droneIntonation1',
    'droneIntonation2',
    'droneIntonation3',
    'droneIntonation4',
  ),
  [EXERCISE_SIREN]: drill('sirenSummary', 'siren1', 'siren2', 'siren3'),
  [EXERCISE_CALL_RESPONSE]: drill(
    'callResponseSummary',
    'callResponse1',
    'callResponse2',
    'callResponse3',
  ),
  [EXERCISE_DYNAMIC_SWELL]: drill(
    'dynamicSwellSummary',
    'dynamicSwell1',
    'dynamicSwell2',
    'dynamicSwell3',
  ),
  [EXERCISE_CHORD_STACKER]: drill(
    'chordStackerSummary',
    'chordStacker1',
    'chordStacker2',
    'chordStacker3',
    'chordStacker4',
  ),
  [EXERCISE_STACCATO]: drill(
    'staccatoPrecisionSummary',
    'staccatoPrecision1',
    'staccatoPrecision2',
    'staccatoPrecision3',
  ),
  [EXERCISE_ROUTINE_RUNNER]: drill(
    'routineRunnerSummary',
    'routineRunner1',
    'routineRunner2',
    'routineRunner3',
  ),
  [EXERCISE_SIGHT_SINGING]: drill(
    'sightSingingSummary',
    'sightSinging1',
    'sightSinging2',
    'sightSinging3',
    'sightSinging4',
  ),
  [EXERCISE_NOTE_READING]: drill(
    'noteReadingSummary',
    'noteReading1',
    'noteReading2',
    'noteReading3',
  ),
  [EXERCISE_CADENCE]: drill(
    'nameTheCadenceSummary',
    'nameTheCadence1',
    'nameTheCadence2',
    'nameTheCadence3',
  ),
  [EXERCISE_SING_IN_TIME]: drill(
    'singInTimeSummary',
    'singInTime1',
    'singInTime2',
    'singInTime3',
  ),
  // The Warm-up's path, the last of the rooms to join the table.
  [EXERCISE_WARM_UP_PATH]: {
    summary:
      'A few rooms one after another, each a stop on a glass path through the night, with your song at the top.',
    body: [
      'Each stop is one of the rooms, sung once: Merc gives the cue, you sing, and the room shows its result for a moment before the path comes back and lights the stop. Skip a stop you would rather not sing today.',
      'Your Accuracy Tier is set on the path and holds for every stop. Once the stops are behind you, Sing a song takes you to your songs.',
    ],
  },
}
