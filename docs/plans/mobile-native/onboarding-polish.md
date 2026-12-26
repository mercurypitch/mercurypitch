# The native onboarding, from one TestFlight run to a first run worth keeping

**Status**: phases 1 to 5 built on one branch, a commit a phase, and Merc's
spoken lines with them. Phase 6 is the wider app and is not started. The owner
answered what was open on 22 December 2026 (at the end). The device checks are
open.

One run of TestFlight 0.8.61 on an iPhone said the first run is too long, does
not hear the first note, and asks for too many taps. This plan takes every
point from that run, says what was found behind it, and orders the fixes.

The build that was run and `main` hold the same onboarding: since the tag only
strings moved into messages files. So everything here is about the latest one.

Read with: [ios-audio-handoff.md](ios-audio-handoff.md) (what may start sound
without a tap), [TESTING.md](../../agent/TESTING.md), and in
[MISTAKES.md](../../agent/MISTAKES.md) the entries on scoring captured frames
and on unlocking the audio clock.

## What the run said, and what was behind it

Measured on the built app at 390 by 844 in Chromium, with a synthetic voice fed
to the microphone. A phone was not measured.

| What the run said                                  | What was behind it                                                                                                                                                                                                                                                                                                                            | Phase |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| It misses my note though the chart shows it        | Two rules. The chart drew any voice over 0.006 RMS. The take began only over a bar set at 3.5 times the loudest sound of its first 0.6 s, so a singer already singing as the mic opened set the bar with their own voice. A voice at 0.02 RMS was drawn for 14 s and never counted; stopped and started after a pause, it was caught in 3.3 s | 1     |
| It takes about three seconds, then stops by itself | The take was a fixed 3 s with nothing on screen counting it                                                                                                                                                                                                                                                                                   | 1     |
| The mic says stop while I sing                     | "Listening. Tap to stop" was the caption under the mic for the whole take                                                                                                                                                                                                                                                                     | 1     |
| Range and voiceprint is a half offer               | A button, a line under it, Skip for now under that, and Not now at the top: two ways out and one way on                                                                                                                                                                                                                                       | 2     |
| Why a step to enter the voiceprint at all          | Nothing needs it. Apple's rule is about the screen before the system's microphone alert only (below)                                                                                                                                                                                                                                          | 2     |
| Let me find my range again after the reveal        | There was no way back from the reveal                                                                                                                                                                                                                                                                                                         | 2     |
| Next buttons, and plain transitions                | 9 taps on the shortest walk, two of them in the alley. See my voice and Continue asked for nothing                                                                                                                                                                                                                                            | 2     |
| Merc is staccato on the range                      | The slide was 8 notes a semitone apart, 0.1 s each. Rendered offline: the pitch stands still about half the time and jumps the rest, and the loudness swings 5 to 8 dB                                                                                                                                                                        | 3     |
| Do we say to stay in the speaking voice            | No. "Glide down until it gets hard" was the whole instruction                                                                                                                                                                                                                                                                                 | 3     |
| The melody is hard for a beginner                  | Ten notes over 7.7 s after one hearing                                                                                                                                                                                                                                                                                                        | 4     |
| Count-in and mic must be clear                     | The count-in was 2 s of silence under "Your turn.", with the mic already saying it was listening                                                                                                                                                                                                                                              | 4     |
| Say that pitch is not everything                   | Nothing in the first run said so                                                                                                                                                                                                                                                                                                              | 5     |
| Too long with the warm-up                          | About 50 s of taps and takes for a perfect singer, then it landed on a 4 minute, five stop warm-up                                                                                                                                                                                                                                            | 2, 5  |

### Two questions from the run

**Is the voiceprint step there because of Apple?** No. Apple's
[privacy guidance](https://developer.apple.com/design/human-interface-guidelines/privacy)
covers a screen of our own shown before the system alert: one button, no way
past it. That is the first note's screen, and it already follows it: Skip is
away until the alert has been answered. Nothing after the alert is covered, so
the step between the note and the range can go.

**Can Merc sing it with ElevenLabs, and was it planned?** His voice in the app
already is ElevenLabs: ten recorded "ooh" notes, tuned. The lesson films use
the same voice for what he says and these notes, or a synth, for what he sings.
Having ElevenLabs sing a known melody was tried for the Glassworks game and
failed the pitch check, so the house rule is not to, in the films either. No
sung glide was planned. What was missing was a way to bend his notes, which
phase 3 adds from the recordings we have, at no cost.

He can sing words, by the way that did work for
[that game's songbook](../../../art/glass-adventure/voice/v7-songbook/README.md):
a singer's take turned into his voice, its pitch put back afterwards. Three takes
meant to be copied were turned down there, for unclear words, so the melody sung
that way would need the owner's ear: it is in phase 6. What he says is in the app
now ([below](#merc-says-his-lines)).

## The first run, before and after

| Step          | Before                                                     | After                                                                                                                          |
| ------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| First note    | Tap the mic. Up to 3 s after the note is noticed           | Tap the mic. Named after about a second, with a ring filling round the mic                                                     |
| To the range  | Find my range, or Skip for now, or Not now                 | By itself. Skip, small, top right                                                                                              |
| Range         | Merc's steps, then down and up                             | Merc glides, from the note just sung, then down and up                                                                         |
| To the reveal | See my voice                                               | By itself                                                                                                                      |
| Reveal        | Continue. No way back                                      | Keep my voiceprint. A small button to find it again, and Share                                                                 |
| Melody        | One tap plays Merc and then counts the singer in, silently | Merc sings it on arrival. Three notes or the whole line. Hear it as often as wanted. A tap means "I sing now", counted 3, 2, 1 |
| The end       | Lands on the warm-up                                       | "Pitch is one part of singing", with three doors: warm up, train your ear, sing karaoke                                        |

Both builds walked by the same script, with the same synthetic singer:

| Measured                                                 | Before                                 | After                              |
| -------------------------------------------------------- | -------------------------------------- | ---------------------------------- |
| Singing softly (0.02 RMS) as the mic opens, from the tap | Missed for 14 s                        | Named in 1.4 s                     |
| The same voice, starting once the mic is open            | Named in 3.1 s                         | Named in 1.1 s                     |
| Singing very softly (0.008 RMS), the mic open            | Missed                                 | Named in 1.1 s                     |
| Singing at a phone's usual level (0.05 RMS)              | Named in 3.1 to 3.7 s                  | Named in 1.1 to 1.4 s              |
| Taps from the first screen to the end, without the offer | 7                                      | 5                                  |
| Time to the end, 2 s of reading before each tap          | About 50 s, then a four minute warm-up | About 52 s, then three doors       |
| The same, every line of Merc's heard to its end          | He said nothing                        | About 62 s, then three doors       |
| Merc's slide, on its way: time the pitch stands still    | 35 to 56%                              | None, an even 9 semitones a second |
| Merc's slide, on its way: how far the loudness swings    | 4.6 to 8.0 dB                          | 1.0 to 1.8 dB                      |

So the run is no shorter by the clock. It is two taps lighter, and nothing
follows it unless the singer picks it. The time the first note gave back went to
Merc: he now shows the second slide too, and sings the melody once before the mic
opens. What he says adds ten seconds for a singer who hears him out, most of it
before the two slides; a tap on the mic cuts him off and starts the singer's
turn. If the run still feels long on a phone, shorten those two lines first, then
the three seconds the note stays up (`MOMENT_MS` in `moment.ts`), then the
account step.

## Phases

Each phase is one commit and leaves the app working.

### 1. Hear the singer the first time

One rule: **if the chart draws it, it counts.**

- The chart, the first note and the range's slides ask one function whether a
  frame is a voice. The bar learned from the room goes.
- The note is named once it has been held for a second, or let go of after half
  a second when that note was two thirds of what was sung: the rest is the way
  up to it. A voice that will not settle is named after 2.5 s when it stays near
  one note, and after 5 s whatever it does, so nobody who is drawn goes
  unanswered.
- Talk is not a note. The range starts by itself after this one, so a voice in
  the room that is taken for the singer runs on into it. What counts is the time
  spent on a note, not the gaps between syllables. On 73 clips of a man reading
  aloud (LibriSpeech), at the level of a voice at arm's length, `main` names a
  note in 57, the first version of this rule did in 38, and this one does in 3.
- A gap the sound kept its level through is not one the singer left. The detector
  loses a bass or a baritone as the vibrato sweeps, and every lost reading costs
  twice as long on a phone that draws 30 frames a second (Low Power Mode).
  Without this, a low note with vibrato took up to 2.6 s to name. It takes about
  one second, as any other does.
- The ring round the mic fills while the note is held. The words under it say
  "Listening" and "Hold it", never "stop". A tap while a note is held long
  enough finishes it; it does not throw it away.
- A short note gets "Hold it a little longer", not a new take. Sound with no
  note in it gets "Come a little closer" after 5 s, and silence gets an easier
  ask. After 30 s of neither, the mic shuts and Continue without the mic shows.
- The web's First Light has the same bar, with a button beside it that starts the
  take by hand. It is left as it is: this work changes nothing in the website's
  first run, and a fix there wants a pull request of its own.

Left out on purpose: telling a loud, steady hum from a voice. A hum over the
chart's level with a clear pitch would be drawn, and so counted.

### 2. One flow

- The named note stays up for a moment, then the range begins by itself on the
  mic that is already open. If the mic was lost meanwhile, the range waits for
  a tap, as it did before.
- The range's result stays up for a moment, then the reveal.
- One small button at the top right: Skip. It goes past the step the singer is
  on, to the next, and never out of the run. A named note goes to the range at
  once; the range is left for later, with a word from Merc, and the melody
  comes; the card goes to the melody, and the account is asked for after it;
  the melody goes to the last screen. Only a first note nobody has sung yet has
  no next step, so there it leaves, and asks first; on a phone that keeps a
  range already, it goes to the melody. Steps come up by themselves, so a tap in
  the moment after one has is passed over: it was meant for the step before.
- Skip is away until the microphone has been answered, as Apple's rule asks
  (above). Back on Android still means "not now", with its question.
- Bars at the top show how far along the run is.
- The note sung travels into the ladder as its first rung, and the ladder's
  range travels into the card.
- The reveal gets a small button to find the range again. A second try replaces
  the first only once it has measured one.

### 3. Merc glides, and says where to sing

- His recorded notes are bent into one continuous "ooo" from the note the singer
  just sang: down before the singer's slide down, up before the slide up. The
  ladder follows him while he does, so the exercise is shown before it is asked
  for. A tap in his turn hands it over early.
- The words say where to start and when to stop: near the speaking voice, and
  while it is easy.
- "Stop before it turns thin or cracks" is said only to a voice whose slide down
  reached C3 or lower. The bands the voice type is read from include head voice
  from alto up, so a woman told to stop where her voice flips would be called a
  tenor.

### 4. A melody for beginners

- Two sizes: three notes, or the whole line. "New to singing? Hear it a few
  times, or start with three notes."
- Hearing it and singing it are two buttons. Merc sings it by himself as the
  step comes up, with the mic off; the mic opens only on the singer's tap.
- The count is four beats, 4 to 1, a number on screen and a soft tone on each,
  on the note the tune starts on. The last tone is gone before the first note is
  scored.
- A poor take leads to three notes, a fair one to another go, a good one on.
  Each result waits for a tap, because there is something to choose.

### 5. Singing is more than pitch

- The last screen is titled "Pitch is one part of singing", and Merc names the
  rest: "Breath, tone, timing and feeling shape how you sound too. Exercises and
  songs build them all."
- Three doors, none bigger than another: Warm up, with its minutes on it; Train
  your ear; Sing karaoke, which says what the app does with songs the singer
  owns, or, in a build without Cloud, with its own songs. See all the rooms goes to
  the alley. The run no longer ends inside a warm-up nobody asked for.

### Merc says his lines

Asked for by the owner on 22 December 2026 and built with the phases above. His
bubble showed every line and he said none of them. Now 36 are recorded, in the
voice of the premium rooms, and a singer hears about eight in a run. The words
are in `onboarding.messages.ts`, the recordings in `src/onboarding/voice/`, and a
test holds one to the other.

| When                           | What he says                                                                                                                  | The run waits |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------- |
| The first note's screen        | "Sing me one note, any note."                                                                                                 | No            |
| The same, not met in the alley | "Hi, I'm Merc." first                                                                                                         | No            |
| No note heard, the mic shut    | "I didn't hear a note. Tap the mic to try again."                                                                             | No            |
| Before his slide down          | "Start near your speaking voice. Glide down while it's easy."                                                                 | 4 s           |
| Before his slide up            | "Now glide up while it's easy."                                                                                               | 2 s           |
| The same, to a deep voice      | "Now glide up, and stop before it turns thin or cracks."                                                                      | 4 s           |
| No slide heard                 | "I couldn't follow that one. Tap the mic and glide on 'ooo'."                                                                 | No            |
| The slides stayed on one note  | "That stayed close to one note. Tap the mic and glide further."                                                               | No            |
| The voiceprint card            | "That's your voiceprint. It changes as you practice."                                                                         | No            |
| The melody comes up            | "Listen first, then sing it back."                                                                                            | 3 s           |
| He has sung it                 | "New to singing? Hear it a few times, or start with three notes."                                                             | No            |
| He has sung the three notes    | "Three notes, each a step lower. Hear them as often as you like."                                                             | No            |
| No melody heard                | "I couldn't hear that one. Tap the mic and sing it back."                                                                     | No            |
| The melody scored              | One of 22, from "All ten. Clean." to "Your voice is still warming up. Try three notes first."                                 | No            |
| The last screen                | "Pitch is one part of singing. Breath, tone, timing and feeling shape how you sound too. Exercises and songs build them all." | No            |

- He never talks while the singer sings. The mic hears whatever the phone plays,
  so a take waits until the speaker has been clear of him.
- What he asks and explains he says once. What he answers he says every time.
- A tap cuts him off and goes on. So does leaving the app.
- A line with a note's name in it ("That's an E3.") is not recorded, and stays
  silent.
- His recordings are English. In Spanish the bubble is their subtitle, as in the
  premium rooms.
- They add 1.2 MB to the app, and a build without the onboarding carries none.

### The mic looks like it is listening

Asked for by the owner on 24 December 2026, after the next run on an iPhone: the
words under the mic said "Listening", but the mic did not look it, and off was not
clearly off. Several looks were mocked up, and this is the one picked.

- Listening: circles leave the mic one after another, voice or none, and fade as
  they go out. A voice sends more of them, brighter and further. The ring that
  fills with the first note sits inside them.
- Opening, or not the singer's turn: hollow, dimmed and still. A mic lights only
  once it is open, never while the phone or the browser is still asking.
- Off: a hollow disc with a thin rim in the app's colours, completely still. An
  off mic used to breathe.
- One drawing, in `src/components/mic/`, for every mic that listens to a singer:
  the onboarding, the premium rooms, the Ear Lab, the Legend, the exercises'
  headers, the control bars, the phone's Sing and Piano stages, and the chip of
  the app's Sing room. The website's exercises have it too. Karaoke, the jam and
  the song search keep icons of their own.
- With reduced motion the circles stand still, and light one by one with the
  voice.

### 6. The wider app (not started)

Found while walking the app around the onboarding, in the order they matter to
a new singer:

1. Warm-ups and exercises have no door on the alley or in More, only a small
   pill in the Sing room. They need one in both.
2. The alley a new singer comes back to has no suggestion. One line: what to do
   next, from what they have done.
3. The Sing room opens already listening, with "No voice" and a tip in cents.
   It wants a first line for somebody who has not sung yet.
4. Ear Lab greets a beginner with "Mercury Index", "Not sealed", "Unmarked" and
   "Calibrate". It wants one plain sentence and one button.
5. The first warm-up stop asks for an easy note again. After the onboarding it
   can start from the note just sung.
6. No link to the video lessons was found in the native app.
7. Progress prints the text of an error when it cannot load.
8. The melody sung by Merc with its words, by the way that worked for the
   songbook (above). It costs credits and wants the owner's ear.

## What the owner decided

Asked with the first version of this work, answered on 22 December 2026:

1. **The account ask stays on the reveal**, behind Keep my voiceprint. Somebody
   who skips it is asked once more after the melody, as somebody who skipped the
   range already was.
2. **The Cloud offer keeps its rules and its place**: after the melody, once an
   install, with one install in ten held out. A singer who skipped the range or
   the card may meet two sheets in a row there, Save your progress and then the
   offer. That is fine.
3. **The warm-up is a door, not the landing.** Three doors on what to do next:
   warm up, train your ear, sing karaoke.
4. **A run whose melody was skipped is not finished.** It counts as "not now", as
   it did before this work, and only a singer who sang the melody counts as done.
   Continue without the mic, which counted as done before, is a "not now" for the
   same reason. The onboarding does not come back either way. Which door was
   taken is not counted yet: the server refuses names it does not know, so that
   waits for it.
5. **Merc speaks.** His lines are above. The melody sung with its words is still
   open, in phase 6.

## To check on a phone

Nothing here can be checked from a browser:

1. The range starting by itself on the open mic, with sound, on iOS.
2. The first note caught on the first try: singing as the mic opens, singing
   softly at arm's length, and in a noisy room.
3. How Merc's glide and the count's tones sound through the phone's speaker,
   and that the mic does not hear them as the singer.
4. His spoken lines: that the first is heard on the first run, straight from the
   Sing door; that they are as loud as his singing, with the mic open and with it
   shut; and that a take after one of them does not start on the end of it.
5. The mic: that it looks like it is listening in a quiet room, that off looks
   off, and that the circles run evenly in Low Power Mode, which draws half as
   many frames.
