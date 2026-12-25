# The Ear Quiz: three minutes that end with your ear in numbers

Status: built on `feat/ear-quiz`, 22 Dec 2026, and reviewed on the 23rd, when
what the plan had left open was settled. Section 7 has the answers.

**The ask.** A fun ear-hearing quiz that works as a way into the app, finite
the way [The Music Lab's pitch quiz](https://www.themusiclab.org/quizzes/td)
is finite, built from what the Ear Lab already has.

**The answer.** `/ear-quiz`: no microphone, no account, 26 questions in three
rounds. Two tones (which is higher), six clicks (which is off the beat), a tune
played twice (which note moved). It ends with the player's ear in cents,
milliseconds and notes, a card to share, a link that challenges a friend, and a
door to the Ear Lab drill for the round with the most room.

## 1. What the Ear Lab has, and what a light page can take

Audited at `526022e91`.

| Part                                                             | Reused?    | Why                                                                                                        |
| ---------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| `merc/lit/LitRods.tsx`                                           | Yes, as is | The Grid's rods. One optional prop: how far the off rod slides                                             |
| `merc/lit/kit.tsx`, `clock.ts`, `draw.ts`, `lit.module.css`      | Yes        | The room's glass, orbs, light and timing. The other two instruments are drawn with them                    |
| `lib/ear/grid-pattern.ts`, `lib/ear/phrase.ts`                   | Yes        | Pure. The same clicks and the same tunes as the Grid and Span                                              |
| `lib/ear/drills.ts` scales, `scoreReading`                       | Yes        | Puts cents, milliseconds and notes on one scale, to say which round was strongest                          |
| `click-synth.ts`, `lib/reference-tone.ts`, `lib/audio-unlock.ts` | Yes        | The sounds, without the audio engine                                                                       |
| `room-kit/MercPresence.tsx` and his stills                       | Yes        | Merc live where the device can draw him, his still elsewhere                                               |
| `lib/funnel.ts`, the Mirror's share helpers, the entry model     | Yes        | Counting, sharing, and a crawlable page. The helpers moved out of its card renderer to `lib/card-share.ts` |
| `/exercises/<slug>` addresses                                    | Yes        | Three new ones open Hairline, the Grid and Span on their stage                                             |
| `merc/RoomLoupe.tsx`, `merc/lit/LitChain.tsx`                    | No         | Tried first. Two lines on one lens read as the answer to a newcomer, and one row cannot show two playings  |
| `lib/ear/staircase.ts` (2-down-1-up)                             | No         | Too slow for 12 questions; see section 3                                                                   |
| `EarStage`, `skin.tsx`, `use-threshold-run.ts`, `MercDrillRoom`  | No         | They bring the engine, the stores and the 5.4 MB studio                                                    |
| The Mercury Index and its column                                 | No         | Only a sealed Calibration may move them                                                                    |
| `merc/room.module.css`                                           | No         | 1839 lines of the whole room. The quiz has its own small sheet with the same colors and pad states         |

Two rules shape the code. Nothing outside `ear-lab/merc/` may import that
folder statically (`merc/fold.test.ts`), so one new file there,
`QuizStage.tsx`, is the quiz's door, and the page loads it with `import()`. And
the eye never sees an answer before the ear has given one: the instruments lie
level until the reveal.

The page weighs 243 KB of JavaScript before its first paint, against 445 for the
Voice Mirror.

## 2. What the research says

**What The Music Lab shows.** Its index puts its pitch quiz at 2.5
minutes on average with 2,132,491 plays, and Musical IQ at 21 minutes with
3,071,940 (read 22 Dec 2026). The quiz itself sits behind a consent form. We
did not play it with a robot: that would put fake data in a study.

**What makes people share a result.** Huber, Reinecke and Gajos (2017) changed
only the sentence that reported a score, for 6,011 people:

| The sentence                                        | Shared |
| --------------------------------------------------- | ------ |
| "Your score is lower than XX% of all participants"  | 0.7%   |
| "Your score is higher than YY% of all participants" | 1.5%   |
| "Your score is equal or higher than ZZ% ..."        | 2.0%   |

In their first study (75,120 people) higher scores were shared more. So the
result names a strength, and the player compares themself with a friend through
the link. An ear that found all three rounds hard gets a joke, "a cat's ear",
and no praise its numbers would contradict. Expect a share rate near 2%, not
20%.

**Why people take part at all.** Reinecke and Gajos (2015): to learn about
themselves and compare themselves with others. Their tests run 5 to 15 minutes
and need no sign-up.

**What a pitch reading should look like.** Smith et al. (2017) measured 918
adults with a 1 kHz tone: the middle listener heard a gap of 14.5 cents, "the
best 5%" 6.2 and "the worst 5%" only 77. We read those two as cut-offs; the
paper does not say. People with formal music training had a median of 12.9, the
rest 19.5. Their criterion is 79% of a three-way choice. At the Ear Lab's
(70.7% of a two-way choice) that is about 7, 3 and 37 cents (ratio 0.48, from
signal detection theory).

Not confirmed, and so not used: the timing thresholds of Friberg and Sundberg
(1995) and the musician gap of Micheyl et al. (2006). Neither text could be
read.

Sources:

- [Huber, Reinecke, Gajos 2017](https://iis.seas.harvard.edu/papers/huber17effect.pdf)
- [Reinecke, Gajos 2015](https://www.eecs.harvard.edu/~kgajos/papers/2015/reinecke15labinthewild.pdf)
- [Smith et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5705722)

## 3. How a short quiz can give an honest number

The lab's staircase needs reversals before it can read anything. Over 12 pitch
questions from Hairline's own start, 50 cents, it gave no reading in 40% of
simulated runs of a 3 cent ear and 11% of a 12 cent ear, and its middle reading
was 3 and 1.7 times too high. So the quiz places questions with a Bayesian
estimate instead (QUEST, Watson and Pelli 1983): it keeps a probability for each
possible threshold, asks at the size this player should catch 80% of the time
(75% for the clicks, where a guess is right less often), and never moves by more
than a factor of two.

Before the first question it expects 12 cents, give or take a factor of 3.5.
That is higher and less sure than the figures above, about 7 cents and a factor
of 2, so that a few answers can move it. Simulated through the shipped code,
3,000 runs each:

| True gap (cents)                | 3   | 6   | 12  | 25  | 50  | 100 |
| ------------------------------- | --- | --- | --- | --- | --- | --- |
| Middle reading                  | 4.2 | 6.8 | 12  | 21  | 37  | 62  |
| The quiz's band holds the truth | 87% | 84% | 86% | 80% | 75% | 65% |
| Questions answered right        | 92% | 87% | 82% | 76% | 71% | 65% |

The clicks read the same way in 8 questions: 6, 15, 25 and 60 ms come out at
6.6, 16, 25 and 51, and the band holds 75 to 90% of the time. Where people's
timing sits is our assumption (the Ear Lab's scale), not a study's.

So the pitch and timing readings say "about" and show their band, which runs from
about half the number to about double, and nothing claims a percentile. (In a match
the friend's mark stands on the track instead of the band.) An ear that misses even
the widest gap asked reads "200 ms or more". That is also the honest
reason to go on. A Calibration in the Ear Lab pools three staircases: 60 to 75
questions in our simulation of today's protocol (its pad says about 50), good to
a factor of about 1.2 to 1.3.

The tune round is a plain ladder: one note longer after a catch, one shorter
after a miss, from 4 notes. The reading is the longest tune caught.

The note that moves is picked evenly, except that the same one never moves three
times running. An even pick does that in 8% of rounds without a miss and in 11% with one miss in
five, counted exactly, and it reads as a fault. A blind guess is right as often as
before. The other two rounds keep their even picks: their readings count on them.

## 4. Ways to build it

| Approach                                      | For                                                             | Against                                                                    |
| --------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| A. A guided run inside the Ear Lab            | Least new code                                                  | A stranger from a link downloads the studio first                          |
| **B. A light page that borrows the drawings** | Opens fast, is a page search engines can read, has its own card | A new entry page touches many lists; needs an estimator for short runs     |
| C. One quiz per skill, as The Music Lab does  | Three landing pages                                             | Each is thin on its own, and the best part (which ear do you have) is lost |

**B.** It is the shape that already works for the Voice Mirror.

## 5. The quiz

1. **Landing.** "How sharp is your ear?", Start, what the three rounds ask, that
   headphones help. A challenge link shows the friend's ear here instead.
2. **Round 1, two tones** (12). Two strings side by side in Hairline's glass
   (`lit/LitPair.tsx`). Starts a piano step apart and closes in.
3. **Round 2, six clicks** (8). The Grid's rods. One of the last four is early or
   late.
4. **Round 3, a tune twice** (6). Two rows of Span's orbs, one a playing
   (`lit/LitTune.tsx`). One note moves by two or three steps the second time.
5. **Result.** The ear's name, its card, share and copy the link, the match
   against the friend, the Ear Lab drill for the hardest round, and the three
   readings in the order they were made. Coming back to it, from the drill or by
   a reload, finds it again: the tab keeps the 26 answers for the address they
   were given at (`quiz-keep.ts`).

Each pad stands right under the sound it answers for. After each round its
reading shows at once, so there is a reward every minute. "Hear it again" works
once before an answer, and once after a miss with the answer up, which is when a
player can hear what got past them. The landing says it plainly: it gets harder
until you miss.

**The sound.** A call, Siri or another app can stop the audio clock while the
page stays in sight. The question is taken off it, Merc says that no sound is
coming out, and the question starts over once the sound is back, so nothing
unheard is scored. iOS can also leave a clock that says it runs and stands
still, and a new way out for the sound can hold it up for a while, so a question
watches its own all the way through. One that stands is stopped and started, and
the question played again: what sounds after a halt comes late. One that is only
slow is waited for, since the pads open when the clock has come to the end of
the sound, not when a timer has. One that goes in long steps, as a phone's can
with a Bluetooth speaker, is judged over a longer stretch, so it is not taken
for one that stands. A page that was out of sight plays its question again, one
already heard out included, since the ear no longer holds it. The pads of a click question open the same
moment after the sixth beat wherever the off click was, or the wait would tell.

**The cookie bar** is up on a first visit, and on a small phone it would stand
over the pads: a round needs 555 px of height and the bar takes 155. Between the
rounds it would stand over the way on. So on a screen under 710 px high it steps
aside from Start to the result. Nobody has said yes meanwhile, so nothing it
asks about runs.

**Units.** Pitch is told in parts of a piano step and timing in thousandths of a
second, since cents and milliseconds mean little to most people. The number
stands beside each. The player's own readings say "you", since in a match one
stands under "Their round".

**The ear's name** comes from the strongest round on the Ear Lab's own scales: a
piano tuner's, a drummer's or a mockingbird's ear, a bandleader's when the three are
close, a cat's when all three were hard. In simulated crowds a tuner is 28 to
42% of players, a drummer 31 to 48%, a mockingbird 17 to 28%, a bandleader 7 to
8% and a cat about 1%. Random tapping makes a cat 86% of the time.

**The link** is `/ear-quiz?ear=12c-18ms-6n`, with `utm_source=ear-quiz` and
`utm_medium=share` behind it: units in the link, so it can be read by a person and
cannot change meaning later. It holds three rounded numbers and nothing about who
sent it. A match goes to whoever wins more rounds, and says it
was close when one near round would have turned it.

**The doors.** `/exercises/which-tone-is-higher`, `/exercises/which-click-is-off`
and `/exercises/tap-the-tune-back` open their drill ready to run. First Light,
the app's first-run welcome, stays shut on them as it does on `/ear-lab`
(`lib/first-light-landing.ts`): a new visitor who tapped "Practice two tones" met
the welcome instead of the drill before that. It opens on their next visit to
the home page. The plan and What's New stay off these drills too, on every visit,
as they stay off a lesson's practice link (`App.tsx`): somebody who plays the quiz
twice taps two drills. The drill leaves `/ear-lab` in the address bar, so a reload
is a visit to the Ear Lab.

**Counted** (the shared anonymous funnel): view, challenge view, start, each
round finished, result (cents, ms, notes), card shared, link copied, again, and
the two doors, the drill and the whole Ear Lab. The share rate and the doors
decide whether to buy traffic for it.

## 6. Left out on purpose

- A percentile. We have no data of our own yet; the counted results will give
  it honestly later.
- A link preview per score. It needs the Worker to write the document's head,
  as `/mirror` does for a voiceprint. Every link shows one picture, with no
  number on it for a friend to take for the sender's.
- `/tone-deaf-test`. It keeps leading to `/mirror`, and the quiz's page never
  uses the word (settled 23 Dec 2026). A three-minute game diagnoses nothing,
  and its questions say so.
- The native app.

## 7. Settled on 23 December 2026

1. The name is Ear Quiz, at `/ear-quiz`. The page never says "deaf".
2. The five ear names stay, the cat included.
3. The cookie bar steps aside during a round on a short screen. (Since the
   review it stays aside between the rounds too, where it covered the button to
   the next one.)
4. The three numbers are stored with the anonymous result event, as the Voice
   Mirror's are. The privacy notice names them before a production release.
5. The first-run welcome stays shut on the way from the quiz to a drill.

Smaller choices made while building, open to change at any time: three rounds of
12, 8 and 6 questions, and "Hear it again" once before the answer and once after
a miss.

## 8. Offered inside the app (25 December 2026)

maff asked for the quiz to be offered in the Ear Lab and to people whose plan
holds an ear or a voice exercise. Three places, all on the web alone (the phone
app has no quiz, and gets no link out of itself):

| Where                | What                                                | Until                                        |
| -------------------- | --------------------------------------------------- | -------------------------------------------- |
| The Ear Lab's bench  | A row under Today                                   | A calibration, the quiz played, or its Close |
| The plan             | A card beside an ear exercise, a line under a voice | The same; the plan has no Close of its own   |
| A finished run's end | The bench's row, under the reading                  | It has come once on this device              |

- An ear exercise is the Ear Lab's stop. A voice exercise is Sing, a drill in
  Exercises or today's session. The Ascent is a course and not an exercise, and
  a guitarist's or a pianist's plan gets nothing.
- The plan's is an offer on a screen that was there: the questions are four, as
  before. It is no stop, so Home's card does not list it.
- After a run it waits for a moment with nothing next: never between two of
  today's three, and not after a run that left no reading.
- The word only moves on, from shown to closed to played, and every open tab
  follows it: the quiz is a link, so it can be played in a tab of its own.
- Every offer is a real link, and what it is on stays drawn until the quiz is
  there. The first build closed the first run before it left, and the link
  landed on Home (maff, 25 December). Reproduced in WebKit: it drops the loads
  under way as a page is left, and the app took that for a stale build and
  reloaded. Both reloads the app makes by itself now ask `src/lib/page-leave.ts`
  first (`chunk-load-recovery.ts` and `StaleBuildRecovery`). Back is the app,
  not the plan.
- The device keeps one word (`mercurypitch_ear_quiz_offer`: shown, closed or
  played) and no result. The privacy notice covers it: "which tips and offers
  you've seen".
- Each place counts its taps by a name of its own: `quiz_offer_lab`,
  `quiz_offer_plan`, `quiz_offer_run`.
