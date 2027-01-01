// ============================================================
// What each guide voice is like, the messages
// ============================================================
//
// TRANSLATOR NOTE. Somebody who practices on the Sing page hears the melody
// from a guide, and picks one of nine in the panel at the side: small faces in
// a grid, each a character with a sound of its own (`character` in
// app-sidebar.messages.ts is the heading over them). The melody is played in
// that sound, on a piano, by strings or on an organ. None of them sings words.
//
// Their names stay as they are: Aria, Echo, Harmony, Nova, Spark, Blaze, Luna,
// Flux, Glint. {voice} is one of them. A title is two or three words about the
// sound, written like a name, and the sentence says what it is good for.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The title of each, in the order they stand in.
  title: select({
    aria: 'Loud Guide',
    echo: 'Quiet Whisper',
    harmony: 'Harmonic Blend',
    nova: 'Octave Anchor',
    spark: 'Percussive Tap',
    blaze: 'Playful Synth',
    luna: 'Lush Strings',
    flux: 'Retro Organ',
    glint: 'Pure Tone',
  }),
  // What each is like. "A matching third" is a note a third above the one to
  // sing, and "a sub-octave double" the same note an octave lower. To "pad" is
  // to fill the background softly.
  about: select({
    aria: 'Boosted piano guide to help you stay on track and hear notes clearly over your own voice.',
    echo: 'Low-volume piano backdrop that stays out of your way, perfect if you already know the melody.',
    harmony:
      'Plays a matching third on top of your target note, making singing exercises feel like a duet!',
    nova: 'Plays a sub-octave double to provide a deep harmonic foundation, ideal for lower registers.',
    spark:
      'Plays short, staccato plucked notes to help you practice rhythmic timing and precise pitch onset.',
    blaze:
      'A fun, energetic retro synthesizer voice with a lively wobble to keep practice engaging.',
    luna: 'A rich, warm ensemble that pads the background with sustained harmony.',
    flux: 'A steady, sustained organ tone that provides solid pitch guidance.',
    glint:
      'A clean, simple sine wave with no harmonics for precise, undistracted pitch matching.',
  }),

  // A face's tip: its name, {title} and {about}, both from above.
  tip: '{voice} ({title}) - {about}',
  // The small "i" on a face, to a screen reader. It opens a box with the name,
  // the title and the sentence.
  aboutVoice: 'About {voice}',
} as const

export type GuideVoicesMessages = typeof EN

export const GUIDE_VOICES = /* @__PURE__ */ defineCopy(
  'i18n:guide-voices',
  EN,
  {},
)
