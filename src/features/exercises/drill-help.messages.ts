// ============================================================
// What each of the website's drills says of itself, the messages
// ============================================================
//
// TRANSLATOR NOTE. A drill of the website's Exercises page stands in a frame
// with a "?" in its head. The "?" opens a panel: a line in bold, what one does
// in the drill, and under it three to five short paragraphs for somebody who
// has never had a singing lesson. They say what the exercise is, how to go
// about it and what its score looks at. Write them as a friendly teacher
// talks, to one person.
//
//   in tune, on pitch   on the note, neither too high nor too low
//   target              the note to sing, or the line that shows it
//   round               one of several short turns in a drill
//   to glide            to go from note to note without a step
//   octave, interval, semitone, cent, chord, scale   the usual words of a
//                       music lesson
//
// A word in quotation marks at the start of a paragraph is the one the
// paragraph explains ("long note", "drone"): the word a singing teacher says.
// Where a paragraph names a button or a switch of the same drill, the comment
// over it says so. There the words are the ones on the button.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Guided Warmup ──
  // The steps it names are those of guided-warmup.messages.ts, in the same
  // words. "brrr" is the sound of a lip trill, as your language writes it. A
  // block is one of the routines that can be picked there, and the full warmup
  // the longest of them.
  warmupSummary:
    'A coached vocal warmup: breathing, hums, lip trills, sirens, and a light scale.',
  warmup1:
    'A warmup is a gentle start: easy sounds, at about speaking volume, before anything harder. Stop immediately if anything feels uncomfortable.',
  warmup2:
    'Follow each step: breathe with the timer, then echo the short reference lines with hums, lip trills ("brrr"), sirens, and a gentle five-note scale.',
  warmup3:
    'There are no grades and no score here. The end screen just counts the steps you finished. Pick the block you need, or run the full warmup before practice.',

  // ── Long Note ──
  // An organ note is one that stays as loud as it began.
  longNoteSummary:
    'Hold a steady pitch as long as you can. Builds breath support and pitch stability.',
  longNote1:
    'A "long note" simply means singing one pitch and holding it without wavering. Pick a comfortable note, take a relaxed breath, and sustain it.',
  longNote2:
    'Try to keep the sound even, with the same loudness and the same pitch, like a held organ note. It is normal for the pitch to drift at first.',
  longNote3:
    'You are scored on how steady you stay (less wobble is better), how little you drift away from the note, and how long you hold it.',

  // ── Vibrato ──
  // "Slow & Wide" is the first of three styles to pick from, above the button
  // that starts the drill, and "Show the wave" the first words of a switch
  // under them. The guide is that wave, drawn on the screen. Rate is how fast
  // the note swings and depth how far.
  vibratoSummary:
    'Sustain a note with a gentle, even vibrato. Trains controlled pitch oscillation.',
  vibrato1:
    'Vibrato is a small, regular "wave" in your pitch: the note rises and falls a little, many times per second, centered on the target note shown as a line.',
  vibrato2:
    'New to it? Start with the "Slow & Wide" style and turn on "Show the wave". Trace the moving guide above and below the note. As it feels natural, speed up: teachers build vibrato by oscillating about a semitone slowly, then quickening until the swing narrows on its own.',
  vibrato3:
    'A healthy natural vibrato is about 5-7 pulses per second with a swing of roughly half a semitone. You are scored on rate, depth and how even it stays, judged against the style you pick.',

  // ── Slide In/Out ──
  // To scoop is to slide up into a note from below, and to overshoot is to go
  // past it. The guide dot moves on the screen.
  slideSummary:
    'Slide smoothly from one note to another. No scooping, no overshoot.',
  slide1:
    'A "slide" (or glide) means moving your voice smoothly between two pitches, like a siren going up or down, without jumping or stepping.',
  slide2:
    'Start on the first note, then glide evenly to the second and land cleanly. Avoid scooping up from below or shooting past and falling back.',
  slide3:
    'Follow the moving guide dot: it travels up or down to show the path your pitch should trace. You are scored on smoothness, where you start and land, and your speed.',

  // ── Pitch Hold ──
  // "Long Note" here is the other drill, by its name
  // (exercise-titles.messages.ts).
  pitchHoldSummary: 'Lock onto a target pitch and hold it within a tight zone.',
  pitchHold1:
    'This is like Long Note but stricter: you must keep your pitch inside a narrow band around the target the whole time.',
  pitchHold2:
    'Match the target, then hold as still as you can. Small, controlled breaths help you avoid drifting.',
  pitchHold3: 'You are scored on how long you stay inside the target zone.',

  // ── Pitch Pursuit ──
  pitchPursuitSummary: 'Follow a moving target with your voice in real time.',
  pitchPursuit1:
    'A target moves up and down over time, and your job is to chase it with your pitch, matching it as closely as you can.',
  pitchPursuit2:
    'Glide rather than jump, and watch ahead so you can anticipate where the target is going.',
  pitchPursuit3:
    'You are scored on how closely your pitch tracks the moving target.',

  // ── Mirror the Melody ──
  mirrorMelodySummary:
    'Listen to a short melody, then sing it back from memory.',
  mirrorMelody1:
    'You will hear a short sequence of notes. After it finishes, sing the same notes back in order.',
  mirrorMelody2:
    'Listen for the shape (which notes go up, which go down), not just the individual pitches.',
  mirrorMelody3:
    'You are scored on how accurately your sung melody matches the one you heard.',

  // ── Interval Trainer ──
  // The tracker is the drawing of the singer's pitch, and the draining bar one
  // that gets empty while there is still time to sing.
  intervalTrainerSummary: 'Hear two notes, then sing them back in order.',
  intervalTrainer1:
    'An "interval" is the distance between two notes (for example, a fifth). Each round plays the two notes of one interval; both stay marked on the tracker.',
  intervalTrainer2:
    'Sing them back in order, first note first. Each note has its own singing window, shown by the draining bar, and is scored on its own.',
  intervalTrainer3:
    'Anchor on the first note before you leap: the second note is always the named distance above it.',

  // ── Scale Runner ──
  // "do-re-mi-fa-so" as your language spells it.
  scaleRunnerSummary: 'Sing up and down a scale, one note at a time, in tune.',
  scaleRunner1:
    'A "scale" is a ladder of notes (like do-re-mi-fa-so...). You sing each step in order, ascending and/or descending.',
  scaleRunner2:
    'Keep an even pace and make each note land cleanly before moving to the next.',
  scaleRunner3: 'You are scored on how in-tune each scale step is.',

  // ── Arpeggio Jumper ──
  // 1-3-5-8 are the notes of the scale by number. "Note by note" and "Echo the
  // phrase" are two buttons side by side, one for each way to play. The guide
  // tone is the note the drill plays.
  arpeggioJumperSummary:
    'Leap between the notes of a chord cleanly and in tune.',
  arpeggioJumper1:
    'An "arpeggio" is a chord sung one note at a time, usually with bigger jumps than a scale (for example 1-3-5-8).',
  arpeggioJumper2:
    'Aim for each target directly instead of sliding up to it. Hearing the note in your head before you sing helps you land it.',
  arpeggioJumper3:
    'Two ways to play: "Note by note" plays one note at a time for you to copy, while "Echo the phrase" plays the whole arpeggio first and you sing it back from memory, one steady note per beat. That is the harder mode, and it trains your inner ear.',
  arpeggioJumper4:
    'Each note is scored on how close it is to its target, and your grade is the average of the note scores.',
  arpeggioJumper5:
    'If you sing the whole arpeggio an octave higher or lower than the guide tone, it is scored in that octave and the result says so. The jump to the top note still has to be sung.',

  // ── Drone Intonation ──
  // Piano tuning and Pure tuning are the two choices under "Tuning", where they
  // read "Piano" and "Pure". 3:2 and 5:4 are how the two notes' frequencies
  // relate. Two notes that are nearly the same BEAT: one hears a slow throb.
  // Harmonics are overtones.
  droneIntonationSummary:
    "Match and hold notes against a steady drone, on the piano's notes or as pure intervals.",
  droneIntonation1:
    'A "drone" is a constant background note. Each round names an interval, such as a minor 3rd, for you to sing against it and hold.',
  droneIntonation2:
    "In Piano tuning the targets are equal-tempered: they use the same twelve equal steps to the octave as the rest of the app. In Pure tuning each target is the pure interval over the drone, a 3:2 fifth or a 5:4 major third, a few cents off the piano's note. Adjust tiny amounts until your note sits on the target.",
  droneIntonation3:
    'The drone carries its own harmonics, so a fifth or a third a little out of tune beats against it.',
  droneIntonation4:
    'The exercise runs in short rounds and scores how cleanly your notes sit against the drone, in the tuning you chose.',

  // ── Siren / Range Explorer ──
  // The low and the high voice are a singer's two registers, and the gears
  // those of a car. Say it the way a teacher would who finds the change quite
  // normal.
  sirenSummary:
    'Glide up and down like a smooth siren, within an easy part of your range.',
  siren1:
    'A "siren" is a long, smooth glide, low to high and back, keeping the sound connected the whole way.',
  siren2:
    'Stay relaxed and let the pitch flow. If your voice flips between your low and high voice, let it: every voice changes gear.',
  siren3: 'Most of your score is how close you come to the second note.',

  // ── Call & Response ──
  // One voice calls, and the singer answers. "Call" and "response" are the two
  // words of the drill's name.
  callResponseSummary: 'Hear a short phrase, then echo it back accurately.',
  callResponse1:
    'You will hear a short musical "call". After it plays, sing your "response": the same phrase back.',
  callResponse2:
    'Listen carefully to the whole phrase before responding, and match both the notes and their timing.',
  callResponse3:
    'The exercise runs in rounds and scores how closely your responses match each call.',

  // ── Dynamic Swell ──
  // "messa di voce" is Italian in every language.
  dynamicSwellSummary:
    'Grow and shrink your volume on a held note while keeping pitch steady.',
  dynamicSwell1:
    'A "swell" (messa di voce) means starting soft, growing louder, then fading back, all on one steady pitch.',
  dynamicSwell2:
    'The hard part is keeping the note in tune while the volume changes.',
  dynamicSwell3:
    'It runs in short rounds, scored on staying in tune and how wide the swell is.',

  // ── Chord Stacker ──
  // Triads, seventh chords and inversions are the usual words of a music
  // lesson. The drill has a choice for the kind of chord and one for the
  // inversions.
  chordStackerSummary:
    'Hear a chord one note at a time, then sing each note back in tune.',
  chordStacker1:
    'You hear a chord one note at a time, from its bottom note up, then sing each note back on its own.',
  chordStacker2:
    'Choose triads, seventh chords or both, and whether the chords come in their inversions, turned over so another of their notes is at the bottom. Each round names its chord.',
  chordStacker3:
    'Each note is scored against the note played, in the octave it was played.',
  chordStacker4:
    'It runs in five rounds, one chord each, and scores how in tune each sung note is.',

  // ── Staccato Precision ──
  staccatoPrecisionSummary:
    'Sing short, crisp, detached notes precisely on pitch.',
  staccatoPrecision1:
    '"Staccato" means short, separated notes, quick and clean, with a tiny silence between each.',
  staccatoPrecision2:
    'Use light, controlled bursts of breath so each note starts exactly on pitch and stops cleanly.',
  staccatoPrecision3:
    'It runs in rounds and scores how in tune each note is, how close to pitch it starts, and your best round.',

  // ── Routine Runner ──
  routineRunnerSummary:
    'Run a guided warm-up routine of several drills in sequence.',
  routineRunner1:
    'This chains a few exercises together into one guided warm-up so you can run through a full routine in one go.',
  routineRunner2:
    'Follow the on-screen prompts for each step; pick a comfortable key to start.',
  routineRunner3:
    'Your overall routine performance is scored across the steps.',

  // ── Sight-Singing ──
  // Singing is a page of the website, by its name on the tabs, and its key a
  // musical one. Names is the word over a choice of what stands under the
  // notes, and "Hear it first" a button (`hearIt` in
  // exercise-shell.messages.ts). do, mi and so are notes, by their syllables.
  sightSingingSummary: 'Read a short line from the staff and sing it at sight.',
  sightSinging1:
    '"Sight-singing" means singing music you are reading for the first time, straight from the notation.',
  sightSinging2:
    "The line is written on your clef, in the Singing tab's key, with its key signature. Under each note is its letter, its do-re-mi syllable, or nothing: choose under Names.",
  sightSinging3:
    'Hear it first plays do, then do, mi, so, mi, do, so you have the key. It never plays the line.',
  sightSinging4:
    'Hold each note for about half a second to light the next. Any octave counts: you are scored on how close you sing each note, in whichever octave you sing it.',

  // ── Read the Note ──
  // The letters are those on the drill's buttons. Merc is the website's mascot,
  // and his name stays.
  noteReadingSummary: 'Name the note written on the staff, by its letter.',
  noteReading1:
    'A staff is five lines and four spaces. Each line and each space holds one letter, and the clef at the left says which: the treble clef for higher notes, the bass clef for lower ones.',
  noteReading2:
    'A note appears on the staff. Tap its letter, or its key on the piano. Nothing listens here: this drill trains reading, not singing, so it opens no microphone.',
  noteReading3:
    'Miss one and Merc names it and says where it sits. Higher levels add ledger lines, the short lines that carry a note above or below the staff.',

  // ── Name the Cadence ──
  // The four names are the words on the drill's buttons, each with the other
  // word there is for it: where your language has one word, leave the brackets
  // out. V, I, IV and vi are chords, counted from the key's home note, a small
  // letter for a minor one. "Amen" is how a hymn ends.
  nameTheCadenceSummary: 'Hear a phrase end, and name its cadence.',
  nameTheCadence1:
    'A cadence is the two chords a phrase ends on. Four have names: perfect (V to I, also called authentic), plagal (IV to I, the "Amen"), imperfect (an ending on V, also called a half cadence) and interrupted (V to vi, also called deceptive).',
  nameTheCadence2:
    "You hear the key's own chord first, then the two chords of the ending. Tap the name. Hear it again as often as you like: nothing listens here, and nothing times you.",
  nameTheCadence3:
    'Miss one and Merc names it, says its two chords, and plays it once more. The first levels ask only whether a phrase sounds finished (perfect) or not (imperfect); the plagal and the interrupted cadence join as you level up.',

  // ── Sing It in Time ──
  // The click of a metronome counts four beats before the singer comes in, and
  // "one, two, ready, sing" is how a teacher counts them. "Click while I sing"
  // is a switch. In the last sentence quarter notes, halves and eighths are
  // lengths of a note, and thirds are steps from one note to another.
  singInTimeSummary: 'Read a short tune on the staff and sing it on the beat.',
  singInTime1:
    'Merc gives you do, then the click counts one bar in: one, two, ready, sing. Sing the two bars as they are written, keeping the beat going. The notes move on with the beat, not when you find them, so if one slips, come in on the next.',
  singInTime2:
    'Your pitch is scored note by note, in any octave. Your timing is shown, early, on time or late, and counted from your first note, so a late start is never a wrong note.',
  singInTime3:
    'The click counts you in and then goes quiet while you sing, and the beat is shown instead: a microphone hears a click. Turn on "Click while I sing" to keep it. The first levels move by step in quarter notes; halves and thirds, then eighths and wider leaps, come as you level up.',
} as const

export type DrillHelpMessages = typeof EN

export const DRILL_HELP = /* @__PURE__ */ defineCopy('i18n:drill-help', EN)
