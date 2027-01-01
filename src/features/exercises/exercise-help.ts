// ── Per-exercise help text ──────────────────────────────────────
//
// Beginner-friendly explanations shown in the collapsible "?" panel inside
// each exercise, and reused as the short card description in the menu.
// Singers new to vocal training don't know what "long note", "slide" or
// "vibrato" mean — `summary` is the one-liner, `body` is the gentle detail.

import type { ExerciseType } from './types'
import { EXERCISE_ARPEGGIO_JUMPER, EXERCISE_CADENCE, EXERCISE_CALL_RESPONSE, EXERCISE_CHORD_STACKER, EXERCISE_DRONE_INTONATION, EXERCISE_DYNAMIC_SWELL, EXERCISE_ECHO_STARS, EXERCISE_FIRST_NOTE_STAGE, EXERCISE_HARMONY_LAKE, EXERCISE_HOME_NOTE_LIGHTHOUSE, EXERCISE_INTERVAL_TRAINER, EXERCISE_LEAP_CLIFFS, EXERCISE_LIP_ROLL_BAY, EXERCISE_LONG_NOTE, EXERCISE_LONG_NOTE_LANTERN, EXERCISE_MIRROR_MELODY, EXERCISE_NG_SLIDES_BRIDGE, EXERCISE_NOTE_READING, EXERCISE_PITCH_HOLD, EXERCISE_PITCH_PURSUIT, EXERCISE_ROUTINE_RUNNER, EXERCISE_SCALE_RUNNER, EXERCISE_SIGHT_SINGING, EXERCISE_SING_IN_TIME, EXERCISE_SIREN, EXERCISE_SLIDE, EXERCISE_STACCATO, EXERCISE_VIBRATO, EXERCISE_WARM_UP_PATH, EXERCISE_WARMUP, } from './types'

export interface ExerciseHelp {
  /** One-line summary shown in the idle area and the menu card. */
  summary: string
  /** Beginner-friendly detail shown in the "?" panel, as paragraphs. */
  body: string[]
}

export const EXERCISE_HELP: Record<ExerciseType, ExerciseHelp> = {
  [EXERCISE_WARMUP]: {
    summary:
      'A coached vocal warmup: breathing, hums, lip trills, sirens, and a light scale.',
    body: [
      'A warmup is a gentle start: easy sounds, at about speaking volume, before anything harder. Stop immediately if anything feels uncomfortable.',
      'Follow each step: breathe with the timer, then echo the short reference lines with hums, lip trills ("brrr"), sirens, and a gentle five-note scale.',
      'There are no grades and no score here. The end screen just counts the steps you finished. Pick the block you need, or run the full warmup before practice.',
    ],
  },
  [EXERCISE_LONG_NOTE]: {
    summary:
      'Hold a steady pitch as long as you can. Builds breath support and pitch stability.',
    body: [
      'A "long note" simply means singing one pitch and holding it without wavering. Pick a comfortable note, take a relaxed breath, and sustain it.',
      'Try to keep the sound even, with the same loudness and the same pitch, like a held organ note. It is normal for the pitch to drift at first.',
      'You are scored on how steady you stay (less wobble is better), how little you drift away from the note, and how long you hold it.',
    ],
  },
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
  [EXERCISE_VIBRATO]: {
    summary:
      'Sustain a note with a gentle, even vibrato. Trains controlled pitch oscillation.',
    body: [
      'Vibrato is a small, regular "wave" in your pitch: the note rises and falls a little, many times per second, centered on the target note shown as a line.',
      'New to it? Start with the "Slow & Wide" style and turn on "Show the wave". Trace the moving guide above and below the note. As it feels natural, speed up: teachers build vibrato by oscillating about a semitone slowly, then quickening until the swing narrows on its own.',
      'A healthy natural vibrato is about 5-7 pulses per second with a swing of roughly half a semitone. You are scored on rate, depth and how even it stays, judged against the style you pick.',
    ],
  },
  [EXERCISE_SLIDE]: {
    summary:
      'Slide smoothly from one note to another. No scooping, no overshoot.',
    body: [
      'A "slide" (or glide) means moving your voice smoothly between two pitches, like a siren going up or down, without jumping or stepping.',
      'Start on the first note, then glide evenly to the second and land cleanly. Avoid scooping up from below or shooting past and falling back.',
      'Follow the moving guide dot: it travels up or down to show the path your pitch should trace. You are scored on smoothness, where you start and land, and your speed.',
    ],
  },
  [EXERCISE_PITCH_HOLD]: {
    summary: 'Lock onto a target pitch and hold it within a tight zone.',
    body: [
      'This is like Long Note but stricter: you must keep your pitch inside a narrow band around the target the whole time.',
      'Match the target, then hold as still as you can. Small, controlled breaths help you avoid drifting.',
      'You are scored on how long you stay inside the target zone.',
    ],
  },
  [EXERCISE_PITCH_PURSUIT]: {
    summary: 'Follow a moving target with your voice in real time.',
    body: [
      'A target moves up and down over time, and your job is to chase it with your pitch, matching it as closely as you can.',
      'Glide rather than jump, and watch ahead so you can anticipate where the target is going.',
      'You are scored on how closely your pitch tracks the moving target.',
    ],
  },
  [EXERCISE_MIRROR_MELODY]: {
    summary: 'Listen to a short melody, then sing it back from memory.',
    body: [
      'You will hear a short sequence of notes. After it finishes, sing the same notes back in order.',
      'Listen for the shape (which notes go up, which go down), not just the individual pitches.',
      'You are scored on how accurately your sung melody matches the one you heard.',
    ],
  },
  [EXERCISE_INTERVAL_TRAINER]: {
    summary: 'Hear two notes, then sing them back in order.',
    body: [
      'An "interval" is the distance between two notes (for example, a fifth). Each round plays the two notes of one interval; both stay marked on the tracker.',
      'Sing them back in order, first note first. Each note has its own singing window, shown by the draining bar, and is scored on its own.',
      'Anchor on the first note before you leap: the second note is always the named distance above it.',
    ],
  },
  [EXERCISE_SCALE_RUNNER]: {
    summary: 'Sing up and down a scale, one note at a time, in tune.',
    body: [
      'A "scale" is a ladder of notes (like do-re-mi-fa-so...). You sing each step in order, ascending and/or descending.',
      'Keep an even pace and make each note land cleanly before moving to the next.',
      'You are scored on how in-tune each scale step is.',
    ],
  },
  [EXERCISE_ARPEGGIO_JUMPER]: {
    summary: 'Leap between the notes of a chord cleanly and in tune.',
    body: [
      'An "arpeggio" is a chord sung one note at a time, usually with bigger jumps than a scale (for example 1-3-5-8).',
      'Aim for each target directly instead of sliding up to it. Hearing the note in your head before you sing helps you land it.',
      'Two ways to play: "Note by note" plays one note at a time for you to copy, while "Echo the phrase" plays the whole arpeggio first and you sing it back from memory, one steady note per beat. That is the harder mode, and it trains your inner ear.',
      'Each note is scored on how close it is to its target, and your grade is the average of the note scores.',
      'If you sing the whole arpeggio an octave higher or lower than the guide tone, it is scored in that octave and the result says so. The jump to the top note still has to be sung.',
    ],
  },
  [EXERCISE_DRONE_INTONATION]: {
    summary:
      "Match and hold notes against a steady drone, on the piano's notes or as pure intervals.",
    body: [
      'A "drone" is a constant background note. Each round names an interval, such as a minor 3rd, for you to sing against it and hold.',
      "In Piano tuning the targets are equal-tempered: they use the same twelve equal steps to the octave as the rest of the app. In Pure tuning each target is the pure interval over the drone, a 3:2 fifth or a 5:4 major third, a few cents off the piano's note. Adjust tiny amounts until your note sits on the target.",
      'The drone carries its own harmonics, so a fifth or a third a little out of tune beats against it.',
      'The exercise runs in short rounds and scores how cleanly your notes sit against the drone, in the tuning you chose.',
    ],
  },
  [EXERCISE_SIREN]: {
    summary:
      'Glide up and down like a smooth siren, within an easy part of your range.',
    body: [
      'A "siren" is a long, smooth glide, low to high and back, keeping the sound connected the whole way.',
      'Stay relaxed and let the pitch flow. If your voice flips between your low and high voice, let it: every voice changes gear.',
      'Most of your score is how close you come to the second note.',
    ],
  },
  [EXERCISE_CALL_RESPONSE]: {
    summary: 'Hear a short phrase, then echo it back accurately.',
    body: [
      'You will hear a short musical "call". After it plays, sing your "response": the same phrase back.',
      'Listen carefully to the whole phrase before responding, and match both the notes and their timing.',
      'The exercise runs in rounds and scores how closely your responses match each call.',
    ],
  },
  [EXERCISE_DYNAMIC_SWELL]: {
    summary:
      'Grow and shrink your volume on a held note while keeping pitch steady.',
    body: [
      'A "swell" (messa di voce) means starting soft, growing louder, then fading back, all on one steady pitch.',
      'The hard part is keeping the note in tune while the volume changes.',
      'It runs in short rounds, scored on staying in tune and how wide the swell is.',
    ],
  },
  [EXERCISE_CHORD_STACKER]: {
    summary:
      'Hear a chord one note at a time, then sing each note back in tune.',
    body: [
      'You hear a chord one note at a time, from its bottom note up, then sing each note back on its own.',
      'Choose triads, seventh chords or both, and whether the chords come in their inversions, turned over so another of their notes is at the bottom. Each round names its chord.',
      'Each note is scored against the note played, in the octave it was played.',
      'It runs in five rounds, one chord each, and scores how in tune each sung note is.',
    ],
  },
  [EXERCISE_STACCATO]: {
    summary: 'Sing short, crisp, detached notes precisely on pitch.',
    body: [
      '"Staccato" means short, separated notes, quick and clean, with a tiny silence between each.',
      'Use light, controlled bursts of breath so each note starts exactly on pitch and stops cleanly.',
      'It runs in rounds and scores how in tune each note is, how close to pitch it starts, and your best round.',
    ],
  },
  [EXERCISE_ROUTINE_RUNNER]: {
    summary: 'Run a guided warm-up routine of several drills in sequence.',
    body: [
      'This chains a few exercises together into one guided warm-up so you can run through a full routine in one go.',
      'Follow the on-screen prompts for each step; pick a comfortable key to start.',
      'Your overall routine performance is scored across the steps.',
    ],
  },
  [EXERCISE_SIGHT_SINGING]: {
    summary: 'Read a short line from the staff and sing it at sight.',
    body: [
      '"Sight-singing" means singing music you are reading for the first time, straight from the notation.',
      "The line is written on your clef, in the Singing tab's key, with its key signature. Under each note is its letter, its do-re-mi syllable, or nothing: choose under Names.",
      'Hear it first plays do, then do, mi, so, mi, do, so you have the key. It never plays the line.',
      'Hold each note for about half a second to light the next. Any octave counts: you are scored on how close you sing each note, in whichever octave you sing it.',
    ],
  },
  [EXERCISE_NOTE_READING]: {
    summary: 'Name the note written on the staff, by its letter.',
    body: [
      'A staff is five lines and four spaces. Each line and each space holds one letter, and the clef at the left says which: the treble clef for higher notes, the bass clef for lower ones.',
      'A note appears on the staff. Tap its letter, or its key on the piano. Nothing listens here: this drill trains reading, not singing, so it opens no microphone.',
      'Miss one and Merc names it and says where it sits. Higher levels add ledger lines, the short lines that carry a note above or below the staff.',
    ],
  },
  [EXERCISE_CADENCE]: {
    summary: 'Hear a phrase end, and name its cadence.',
    body: [
      'A cadence is the two chords a phrase ends on. Four have names: perfect (V to I, also called authentic), plagal (IV to I, the "Amen"), imperfect (an ending on V, also called a half cadence) and interrupted (V to vi, also called deceptive).',
      "You hear the key's own chord first, then the two chords of the ending. Tap the name. Hear it again as often as you like: nothing listens here, and nothing times you.",
      'Miss one and Merc names it, says its two chords, and plays it once more. The first levels ask only whether a phrase sounds finished (perfect) or not (imperfect); the plagal and the interrupted cadence join as you level up.',
    ],
  },
  [EXERCISE_SING_IN_TIME]: {
    summary: 'Read a short tune on the staff and sing it on the beat.',
    body: [
      'Merc gives you do, then the click counts one bar in: one, two, ready, sing. Sing the two bars as they are written, keeping the beat going. The notes move on with the beat, not when you find them, so if one slips, come in on the next.',
      'Your pitch is scored note by note, in any octave. Your timing is shown, early, on time or late, and counted from your first note, so a late start is never a wrong note.',
      'The click counts you in and then goes quiet while you sing, and the beat is shown instead: a microphone hears a click. Turn on "Click while I sing" to keep it. The first levels move by step in quarter notes; halves and thirds, then eighths and wider leaps, come as you level up.',
    ],
  },
  // The Warm-up's path, the last of the rooms to join the table. It stands
  // at the end, and not among the rooms above, so that no line above it
  // moves: the lessons' documents cite this file by line.
  [EXERCISE_WARM_UP_PATH]: {
    summary:
      'A few rooms one after another, each a stop on a glass path through the night, with your song at the top.',
    body: [
      'Each stop is one of the rooms, sung once: Merc gives the cue, you sing, and the room shows its result for a moment before the path comes back and lights the stop. Skip a stop you would rather not sing today.',
      'Your Accuracy Tier is set on the path and holds for every stop. Once the stops are behind you, Sing a song takes you to your songs.',
    ],
  },
}
