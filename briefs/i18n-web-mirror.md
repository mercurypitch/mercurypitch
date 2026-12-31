# Brief: Voice Mirror in five languages

You translate the website's Voice Mirror into Spanish, German, French, Italian and Croatian: the page with its three voice tests and Free Sing
(`/mirror`, `/vocal-range-test`, `/voice-type-test`, `/which-singer-has-my-vocal-range`, `/free-sing`), Sing the Universe, the weekly Check-up's comparison,
a voiceprint that a friend sent, and the pictures it paints. Its English stands in messages; no other language does. Nothing you do shows yet: the
website offers English alone until the owner decides, and the phone app contains none of these modules.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The rules, the order of reading, the checks and the hand-back are those of `$S/briefs/i18n-web-glass.md`
("Read first", "The glossaries", "Checks", "Hand back"), with this page in place of that one. What follows is what differs.

## The files (`src/`)

| Module | Messages | What it is |
| --- | ---: | --- |
| `features/mirror/mirror-start.messages.ts` | 19 (66 texts) | the five doors, the privacy note, a voiceprint that somebody sent |
| `features/mirror/mirror-run.messages.ts` | about 28 without the microphone panel | the overview, the three tasks, Free Sing's take, the voice twin |
| `features/mirror/mirror-results.messages.ts` | 60 (69) | the results, the card's two sides and its options, Free Sing's results |
| `features/mirror/take-cues.messages.ts` | 5 (11) | what stands beside the canvas while somebody sings |
| `features/mirror/mirror-account.messages.ts` | 8 | the offer to keep the voiceprints in an account |
| `features/mirror/cosmic-melodies.messages.ts` | 12 (22) | Sing the Universe |
| `lib/voiceprint.messages.ts` | 19 (25) | the names of the readings, what is painted on a card, what goes out with it |
| `lib/check-up/then-and-now.messages.ts` | 24 (40) | the weekly Check-up's comparison and its picture |
| `lib/check-up/check-up-name.messages.ts` | 1 | the Check-up's name |

Not yours: the microphone panel's shared module and the modules every small page shares (the writer of Break a glass has them, `$S/briefs/i18n-web-glass.md`),
and the sign-in window (a part of its own, `$S/briefs/i18n-web-sign-in.md`). Read them as they come; no second wording for the same thing.

## Read besides

- `$S/web-33/HANDBACK.md`, sections 3 to 5: what stays in English, the near twins (the phone app's onboarding measures the voice with nearly the same words, in five
  languages: `apps/mercurypitch/src/onboarding/onboarding.messages.<lang>.ts`; `progress-record`, `lit-dial`, `voice-names`, the constellation), and what catches a translator out.
- The glossaries' rows for: range, voice type, voice twin, voiceprint, accuracy, steadiness, semitone, octave, a take, comfortable, hold, glide, the target tone, streak.

## What makes this one different

1. **It judges a voice.** Every line about a score is said to somebody who has just sung alone into a phone. The English is plain and kind and promises nothing: keep both. What
   it calls a broad guide stays a broad guide ("not a verdict").
2. **Voice types are names** (Tenor, Bariton, Mezzosopran ...): `src/lib/voice-names.messages.ts` has them in five languages, and they take no ending. Sentences around them must work with
   all six, man or woman, without an article that fits only some of them (`mirror-run.who`: the first four singers are men, the other three women).
3. **`headline` and `lit` are one sentence** on each door, with the lit words where the language has them. A title may take two lines at 390 px; a third pushes the
   button down.
4. **The card is a picture**: nothing on it wraps, and capitals and wide letters are set in the code. `yourTwin` is spaced out letter by letter at its plain spaces, so it holds no
   no-break space. `scoreIs` stands two side by side: 12 letters for the longest word. The change line is one line of 91 characters with everything in it.
5. **Words that go out with a card** (`VOICEPRINT.mapped`, `isMyTwin`) are said by the singer to friends: first person, short, as people write in a chat.
6. **The preview of a link stays English** (the worker writes it); the page it opens is yours.
7. **Sing the Universe**: the melodies' lines say what the data are and where they come from. Facts stay exact, names of missions and places stay as the science
   pages of your language write them.
8. **The Check-up is a measure of a voice**, never a visit to a doctor: no word that a clinic would use. No catalog and no glossary has a word for it yet:
   take one that a singer would say ("the weekly look at your voice"), use it in every module, and hand me your two best per language with a reason.
9. **Free Sing's results** describe how somebody moves through notes ("a mover", "a sustainer"): they are remarks, not a diagnosis and not a rank.
10. "1 phrases" and "1 semitones" are slips of the English with one form for all numbers: your plural forms are right in every language.
11. **"Only you can hear you."** is the owner's own sentence. The phone app has it word for word in five languages (`privacyLine` in
    `apps/mercurypitch/src/shell/settings/settings.messages.<lang>.ts`): the same words here.

## The glossaries

A new section 4.9 "Voice Mirror" in each: the page's name and why it stays, the five doors, the three tasks, the readings, the card, the Check-up, Sing the Universe, the voiceprint that is
sent, in the manner of 4.7.

## Look at it

Every state of `$S/web-33/tools/shots.mjs` (66 states and cards are steps there) in each language at 390, 360 and 320 px, on a phone on its side, and at 1280 px. The cards painted in each language are
pictures people send: open every one at full size.
