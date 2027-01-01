// ============================================================
// What each exercise says of itself behind its "?", in English
// ============================================================
//
// Every drill of the website with its help open, word for word: the line in
// bold, which says what one does, and the paragraphs under it.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./exercise-voice-take', () => ({ keepExerciseVoiceTake: vi.fn() }))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))

import { saidIn } from '@/tests/helpers/said-in'
import type { Drill } from './exercise-help.fixture'
import { DRILLS, helpOf } from './exercise-help.fixture'

afterEach(cleanup)

const SAID: Record<Drill, string[]> = {
  warmup: [
    'A coached vocal warmup: breathing, hums, lip trills, sirens, and a light scale.',
    'A warmup is a gentle start: easy sounds, at about speaking volume, before anything harder. Stop immediately if anything feels uncomfortable.',
    'Follow each step: breathe with the timer, then echo the short reference lines with hums, lip trills ("brrr"), sirens, and a gentle five-note scale.',
    'There are no grades and no score here. The end screen just counts the steps you finished. Pick the block you need, or run the full warmup before practice.',
  ],
  'long-note': [
    'Hold a steady pitch as long as you can. Builds breath support and pitch stability.',
    'A "long note" simply means singing one pitch and holding it without wavering. Pick a comfortable note, take a relaxed breath, and sustain it.',
    'Try to keep the sound even, with the same loudness and the same pitch, like a held organ note. It is normal for the pitch to drift at first.',
    'You are scored on how steady you stay (less wobble is better), how little you drift away from the note, and how long you hold it.',
  ],
  vibrato: [
    'Sustain a note with a gentle, even vibrato. Trains controlled pitch oscillation.',
    'Vibrato is a small, regular "wave" in your pitch: the note rises and falls a little, many times per second, centered on the target note shown as a line.',
    'New to it? Start with the "Slow & Wide" style and turn on "Show the wave". Trace the moving guide above and below the note. As it feels natural, speed up: teachers build vibrato by oscillating about a semitone slowly, then quickening until the swing narrows on its own.',
    'A healthy natural vibrato is about 5-7 pulses per second with a swing of roughly half a semitone. You are scored on rate, depth and how even it stays, judged against the style you pick.',
  ],
  slide: [
    'Slide smoothly from one note to another. No scooping, no overshoot.',
    'A "slide" (or glide) means moving your voice smoothly between two pitches, like a siren going up or down, without jumping or stepping.',
    'Start on the first note, then glide evenly to the second and land cleanly. Avoid scooping up from below or shooting past and falling back.',
    'Follow the moving guide dot: it travels up or down to show the path your pitch should trace. You are scored on smoothness, where you start and land, and your speed.',
  ],
  'pitch-pursuit': [
    'Follow a moving target with your voice in real time.',
    'A target moves up and down over time, and your job is to chase it with your pitch, matching it as closely as you can.',
    'Glide rather than jump, and watch ahead so you can anticipate where the target is going.',
    'You are scored on how closely your pitch tracks the moving target.',
  ],
  'mirror-melody': [
    'Listen to a short melody, then sing it back from memory.',
    'You will hear a short sequence of notes. After it finishes, sing the same notes back in order.',
    'Listen for the shape (which notes go up, which go down), not just the individual pitches.',
    'You are scored on how accurately your sung melody matches the one you heard.',
  ],
  'pitch-hold': [
    'Lock onto a target pitch and hold it within a tight zone.',
    'This is like Long Note but stricter: you must keep your pitch inside a narrow band around the target the whole time.',
    'Match the target, then hold as still as you can. Small, controlled breaths help you avoid drifting.',
    'You are scored on how long you stay inside the target zone.',
  ],
  'interval-trainer': [
    'Hear two notes, then sing them back in order.',
    'An "interval" is the distance between two notes (for example, a fifth). Each round plays the two notes of one interval; both stay marked on the tracker.',
    'Sing them back in order, first note first. Each note has its own singing window, shown by the draining bar, and is scored on its own.',
    'Anchor on the first note before you leap: the second note is always the named distance above it.',
  ],
  'scale-runner': [
    'Sing up and down a scale, one note at a time, in tune.',
    'A "scale" is a ladder of notes (like do-re-mi-fa-so...). You sing each step in order, ascending and/or descending.',
    'Keep an even pace and make each note land cleanly before moving to the next.',
    'You are scored on how in-tune each scale step is.',
  ],
  'arpeggio-jumper': [
    'Leap between the notes of a chord cleanly and in tune.',
    'An "arpeggio" is a chord sung one note at a time, usually with bigger jumps than a scale (for example 1-3-5-8).',
    'Aim for each target directly instead of sliding up to it. Hearing the note in your head before you sing helps you land it.',
    'Two ways to play: "Note by note" plays one note at a time for you to copy, while "Echo the phrase" plays the whole arpeggio first and you sing it back from memory, one steady note per beat. That is the harder mode, and it trains your inner ear.',
    'Each note is scored on how close it is to its target, and your grade is the average of the note scores.',
    'If you sing the whole arpeggio an octave higher or lower than the guide tone, it is scored in that octave and the result says so. The jump to the top note still has to be sung.',
  ],
  'drone-intonation': [
    "Match and hold notes against a steady drone, on the piano's notes or as pure intervals.",
    'A "drone" is a constant background note. Each round names an interval, such as a minor 3rd, for you to sing against it and hold.',
    "In Piano tuning the targets are equal-tempered: they use the same twelve equal steps to the octave as the rest of the app. In Pure tuning each target is the pure interval over the drone, a 3:2 fifth or a 5:4 major third, a few cents off the piano's note. Adjust tiny amounts until your note sits on the target.",
    'The drone carries its own harmonics, so a fifth or a third a little out of tune beats against it.',
    'The exercise runs in short rounds and scores how cleanly your notes sit against the drone, in the tuning you chose.',
  ],
  siren: [
    'Glide up and down like a smooth siren, within an easy part of your range.',
    'A "siren" is a long, smooth glide, low to high and back, keeping the sound connected the whole way.',
    'Stay relaxed and let the pitch flow. If your voice flips between your low and high voice, let it: every voice changes gear.',
    'Most of your score is how close you come to the second note.',
  ],
  'call-response': [
    'Hear a short phrase, then echo it back accurately.',
    'You will hear a short musical "call". After it plays, sing your "response": the same phrase back.',
    'Listen carefully to the whole phrase before responding, and match both the notes and their timing.',
    'The exercise runs in rounds and scores how closely your responses match each call.',
  ],
  'dynamic-swell': [
    'Grow and shrink your volume on a held note while keeping pitch steady.',
    'A "swell" (messa di voce) means starting soft, growing louder, then fading back, all on one steady pitch.',
    'The hard part is keeping the note in tune while the volume changes.',
    'It runs in short rounds, scored on staying in tune and how wide the swell is.',
  ],
  'chord-stacker': [
    'Hear a chord one note at a time, then sing each note back in tune.',
    'You hear a chord one note at a time, from its bottom note up, then sing each note back on its own.',
    'Choose triads, seventh chords or both, and whether the chords come in their inversions, turned over so another of their notes is at the bottom. Each round names its chord.',
    'Each note is scored against the note played, in the octave it was played.',
    'It runs in five rounds, one chord each, and scores how in tune each sung note is.',
  ],
  'staccato-precision': [
    'Sing short, crisp, detached notes precisely on pitch.',
    '"Staccato" means short, separated notes, quick and clean, with a tiny silence between each.',
    'Use light, controlled bursts of breath so each note starts exactly on pitch and stops cleanly.',
    'It runs in rounds and scores how in tune each note is, how close to pitch it starts, and your best round.',
  ],
  'routine-runner': [
    'Run a guided warm-up routine of several drills in sequence.',
    'This chains a few exercises together into one guided warm-up so you can run through a full routine in one go.',
    'Follow the on-screen prompts for each step; pick a comfortable key to start.',
    'Your overall routine performance is scored across the steps.',
  ],
  'sight-singing': [
    'Read a short line from the staff and sing it at sight.',
    '"Sight-singing" means singing music you are reading for the first time, straight from the notation.',
    "The line is written on your clef, in the Singing tab's key, with its key signature. Under each note is its letter, its do-re-mi syllable, or nothing: choose under Names.",
    'Hear it first plays do, then do, mi, so, mi, do, so you have the key. It never plays the line.',
    'Hold each note for about half a second to light the next. Any octave counts: you are scored on how close you sing each note, in whichever octave you sing it.',
  ],
  'note-reading': [
    'Name the note written on the staff, by its letter.',
    'A staff is five lines and four spaces. Each line and each space holds one letter, and the clef at the left says which: the treble clef for higher notes, the bass clef for lower ones.',
    'A note appears on the staff. Tap its letter, or its key on the piano. Nothing listens here: this drill trains reading, not singing, so it opens no microphone.',
    'Miss one and Merc names it and says where it sits. Higher levels add ledger lines, the short lines that carry a note above or below the staff.',
  ],
  'name-the-cadence': [
    'Hear a phrase end, and name its cadence.',
    'A cadence is the two chords a phrase ends on. Four have names: perfect (V to I, also called authentic), plagal (IV to I, the "Amen"), imperfect (an ending on V, also called a half cadence) and interrupted (V to vi, also called deceptive).',
    "You hear the key's own chord first, then the two chords of the ending. Tap the name. Hear it again as often as you like: nothing listens here, and nothing times you.",
    'Miss one and Merc names it, says its two chords, and plays it once more. The first levels ask only whether a phrase sounds finished (perfect) or not (imperfect); the plagal and the interrupted cadence join as you level up.',
  ],
  'sing-in-time': [
    'Read a short tune on the staff and sing it on the beat.',
    'Merc gives you do, then the click counts one bar in: one, two, ready, sing. Sing the two bars as they are written, keeping the beat going. The notes move on with the beat, not when you find them, so if one slips, come in on the next.',
    'Your pitch is scored note by note, in any octave. Your timing is shown, early, on time or late, and counted from your first note, so a late start is never a wrong note.',
    'The click counts you in and then goes quiet while you sing, and the beat is shown instead: a microphone hears a click. Turn on "Click while I sing" to keep it. The first levels move by step in quarter notes; halves and thirds, then eighths and wider leaps, come as you level up.',
  ],
}

describe('the help of every exercise, in English', () => {
  it.each(DRILLS)('explains %s', (drill) => {
    const panel = helpOf(drill)
    expect(saidIn(panel)).toEqual(SAID[drill])
    expect(panel.querySelector('.exercise-help-summary')?.textContent).toBe(
      SAID[drill][0],
    )
  })

  it('has every drill of the page', () => {
    expect([...DRILLS].sort()).toEqual(Object.keys(SAID).sort())
  })
})
