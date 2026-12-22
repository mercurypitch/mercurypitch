// ============================================================
// Merc's recorded lines in the first run
// ============================================================
//
// The lines he says aloud as his bubble shows them (merc-words.ts has when),
// by an id of their own (aloud.ts has which). ElevenLabs takes (eleven_v4,
// the "Merc V1 Gentle Whimsical D2" voice, 22 Dec 2026), checked word for
// word, trimmed and levelled to -18 LUFS, as his lines in the premium rooms
// are: placeholders until real recordings come.
//
// His recordings are English in every language: the bubble is their
// subtitle. So each one says what onboarding.messages.ts says in English,
// and aloud.test.ts holds the two together: a line reworded there needs a
// new take, or it stays silent.
//
// Not among them: a line with a note's name in it ("That's an A3."), which
// would need a take for every note; the lines shown while the mic listens;
// and what he says of a microphone that will not open, over a screen that has
// to be read.
//
// The files are named merc-onboarding-, not merc-says- as the rooms' are: a
// build without the premium rooms has the onboarding, and one without the
// onboarding has none of these (premium-asset-fold.ts, assert-bundle.mjs).

import type { SpokenLines } from '@/components/room-kit/merc-speech'
import allTen from './voice/merc-onboarding-all-ten.mp3'
import allThree from './voice/merc-onboarding-all-three.mp3'
import ask from './voice/merc-onboarding-ask.mp3'
import hello from './voice/merc-onboarding-hello.mp3'
import lineAsk from './voice/merc-onboarding-line-ask.mp3'
import lineGo from './voice/merc-onboarding-line-go.mp3'
import lineUnheard from './voice/merc-onboarding-line-unheard.mp3'
import missed from './voice/merc-onboarding-missed.mp3'
import narrow from './voice/merc-onboarding-narrow.mp3'
import nearlyFlat from './voice/merc-onboarding-nearly-flat.mp3'
import nearlyHairFlat from './voice/merc-onboarding-nearly-hair-flat.mp3'
import nearlyHairSharp from './voice/merc-onboarding-nearly-hair-sharp.mp3'
import nearlyMixed from './voice/merc-onboarding-nearly-mixed.mp3'
import nearlySharp from './voice/merc-onboarding-nearly-sharp.mp3'
import nearlyUnsung from './voice/merc-onboarding-nearly-unsung.mp3'
import next from './voice/merc-onboarding-next.mp3'
import slideDown from './voice/merc-onboarding-slide-down.mp3'
import slideUp from './voice/merc-onboarding-slide-up.mp3'
import slideUpDeep from './voice/merc-onboarding-slide-up-deep.mp3'
import startFlat from './voice/merc-onboarding-start-flat.mp3'
import startFlatLittle from './voice/merc-onboarding-start-flat-little.mp3'
import startFlatLittleOne from './voice/merc-onboarding-start-flat-little-one.mp3'
import startFlatOne from './voice/merc-onboarding-start-flat-one.mp3'
import startHighFlat from './voice/merc-onboarding-start-high-flat.mp3'
import startMixed from './voice/merc-onboarding-start-mixed.mp3'
import startSharp from './voice/merc-onboarding-start-sharp.mp3'
import startSharpLittle from './voice/merc-onboarding-start-sharp-little.mp3'
import startSharpLittleOne from './voice/merc-onboarding-start-sharp-little-one.mp3'
import startSharpOne from './voice/merc-onboarding-start-sharp-one.mp3'
import startUnsung from './voice/merc-onboarding-start-unsung.mp3'
import startUnsungOne from './voice/merc-onboarding-start-unsung-one.mp3'
import threeGo from './voice/merc-onboarding-three-go.mp3'
import unheard from './voice/merc-onboarding-unheard.mp3'
import voiceprint from './voice/merc-onboarding-voiceprint.mp3'
import warmingUp from './voice/merc-onboarding-warming-up.mp3'
import warmingUpLine from './voice/merc-onboarding-warming-up-line.mp3'

/** Each line's recording, by the id aloud.ts says it by. */
export const ONBOARDING_SPOKEN = {
  // The first note.
  hello,
  ask,
  missed,
  // The range: what to do, before he shows it, and what went short.
  'slide-down': slideDown,
  'slide-up': slideUp,
  'slide-up-deep': slideUpDeep,
  unheard,
  narrow,
  // The reveal.
  voiceprint,
  // The melody: what to do, and how it went.
  'line-ask': lineAsk,
  'line-go': lineGo,
  'three-go': threeGo,
  'line-unheard': lineUnheard,
  'all-ten': allTen,
  'all-three': allThree,
  'nearly-hair-flat': nearlyHairFlat,
  'nearly-flat': nearlyFlat,
  'nearly-hair-sharp': nearlyHairSharp,
  'nearly-sharp': nearlySharp,
  'nearly-unsung': nearlyUnsung,
  'nearly-mixed': nearlyMixed,
  'start-high-flat': startHighFlat,
  'start-flat-little-one': startFlatLittleOne,
  'start-flat-little': startFlatLittle,
  'start-flat-one': startFlatOne,
  'start-flat': startFlat,
  'start-sharp-little-one': startSharpLittleOne,
  'start-sharp-little': startSharpLittle,
  'start-sharp-one': startSharpOne,
  'start-sharp': startSharp,
  'start-unsung-one': startUnsungOne,
  'start-unsung': startUnsung,
  'start-mixed': startMixed,
  'warming-up': warmingUp,
  'warming-up-line': warmingUpLine,
  // The last step.
  next,
} as const satisfies SpokenLines

/** A line he has a recording of. */
export type SpokenId = keyof typeof ONBOARDING_SPOKEN
