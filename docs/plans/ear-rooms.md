# Ear rooms — Merc-led ear training in the native app

**Status:** in progress. Four rooms are built: **Home note** (Room 1) and **First note** (Room 2),
on TestFlight, **Leap** (Room 3, 1 Nov 2026) and **Harmony** (Room 4, 2 Nov 2026), both painted
on 3 Nov 2026 as Home note is. The owner tried the first two on 28 Oct 2026 ("fun and work well"). The second round, on
`feat/ear-rooms-own-songs`, brings First note the singer's own songs, an optional words hint and a
way on to the Karaoke room, and gives Home note its painted harbour. Leap and Harmony have a "How it
works" demo (2 Nov 2026), and Home note and First note have one too (3 Nov 2026). The owner's design
canvas ("Ear rooms", 27 Oct 2026) has phone mock-ups of all four and of the Ear Lab's way in.

**The owner's decision of 15 Nov 2026**, which takes the place of two below (29 Oct and 3 Nov).

- Decided: the web's exercises are to be as good as the native app's, with Merc and his voice, and
  nothing is held back for the native app, which has its own selling points beyond the exercises.
  So the rooms open on the web too, free: Home note, Leap and Harmony from its Exercises tab, with
  Long note, Echo, Lip roll and Ng slides (`docs/plans/web-rooms.md`). First note follows; its
  songs are the native Karaoke's. The native app's own gates are unchanged.
- Done on 16 Nov 2026: the web's Ear Lab is the Ear Lab with Merc too, and its Ear rooms row lists
  the three the web opens, with no Premium tag, and opens them over the Ear Lab
  (`src/pages/EarLabPage.tsx`).

**The owner's decision and requests of 28 Oct 2026.**

- Decided: the free taste is three runs per room, then the paywall. The gate comes with the V1 flip.
  Built on 5 Nov 2026 and off until that flip (see "The free taste", under How they earn).
- Asked for: the singer's own songs, imported and split in the Karaoke room, as First note's songs
  too.
- Asked for: an optional hint with the words of the line the singer comes in on. It ships off by
  default, which is our choice rather than the owner's, so the room stays ear first.
- Asked for: a way to go on and sing the whole song in the Karaoke room from where the singer came
  in. It is offered after a landing and from the result.

**The owner's word of 29 Oct 2026**, after trying the second round on TestFlight (mp-v0.8.45).

- Reported: First note's read of the singer's own songs was quick but found good passages in only
  one of three songs, all of which have a clear tune. The third round fixes what made that so (see
  "What the read of a song of your own found", under Room 2).
- Decided: there is no native release yet. When there is, the Ear rooms ship in it as they are on
  TestFlight now. The web keeps its own interface; this work is the native app's. (The web's part
  of this was superseded on 15 Nov 2026: see below.)
- For the Ear Lab with Merc: Pulse's and the Chart's round-trip check stays where it is, in their
  "?" sheet. The three extras are approved: Compare after a miss, "Remind me tomorrow" on Today
  done, and Hairline's loupe turned vertical.

**The owner's answers of 1 Nov 2026**, with Leap's mock-ups approved.

- Confirmed: the free taste, three runs per room, then the paywall. It comes with the V1 flip.
- Decided: a room's best shows on its card in the Ear Lab tab's Ear rooms row, at the singer's
  level ("Best 5 of 6"), as the picker's card shows it. Built (`EarRoomsRow.tsx`).
- Decided: Harmony (Room 4) is sung both ways, taking turns on the speaker and together in
  headphones.
- Merc's voice: real recordings later. Until then, a few of his lines in his ElevenLabs voice, for
  the owner to hear on the next TestFlight. Built: each Ear room's opening lines, nine in all,
  said aloud as the room opens and after a run is stopped (room kit `merc-speech.ts`, each room's
  `merc-spoken.ts`). He says nothing aloud during a run, where the bubble's lines stay silent.
- Asked for, the same day: the rest of the Ear rooms' lines at rest, and the other rooms' opening
  lines. Built: each Ear room's result lines aloud as a run ends, and Echo's opening lines. The
  result lines no longer carry the run's counts, which the result card shows, so a recording can
  say them ("A good run. Tap a leap below to hear it again."). Long note, Lip roll and Ng slides
  named the singer's note in their opening line ("Hold {note} for as long as it feels easy"), which
  a recording cannot say.
- Asked, 2 Nov 2026, to carry on with the follow-ups: the recommended way was taken for those three
  rooms. Their opening lines leave the note to the scene, which already names it (Long note's tag
  and picker, the tops under Lip roll's crests and Ng slides' arches), and Merc says them aloud as
  the room opens and after a run is stopped, the Warm-up's cue included: "Hold your note for as
  long as it feels easy", "Roll your lips, brrr, and ride the wave up and back". Thirteen takes;
  "Hum ng" is recorded with a pause after "Hum", where a take without one ran the two together.
  A tap that asks for a note (Long note's arrows and its tag) hushes him. The shell starts the
  clock on the tap that opens each of them, as for the others: every premium room now speaks as
  it opens. If the name should sound as well, a recording per note is the other way, and the
  scene's names stay either way.

**The owner's answers of 3 Nov 2026**, after the last two demos.

- Decided: First note, and the other Ear rooms with it, stay in the native app for now; none goes
  to the web version yet. (Superseded on 15 Nov 2026: see below.)
- Asked to carry on with the smaller follow-ups. Built: each Ear room's bests follow the account,
  as Long note's and Echo's do. They sync under `pitchperfect_home_note_bests`,
  `pitchperfect_first_note_bests`, `pitchperfect_leap_bests` and `pitchperfect_harmony_bests`; a
  pull keeps the better best at each level by the room's own rule, never the newest phone's table
  (`src/lib/ear-room-bests.ts`, on `src/lib/level-bests.ts`). A phone that kept its bests before
  (the old `mp_` keys, this device only) brings them along on the room's first read, and the
  account learns them. Harmony's way of singing stays on the phone, which has the headphones.
- Asked for First note in the Warm-up ("for warmup, we can add first note why not, but we didn't
  have that already there?"). It was not there: the owner's routine of 18 Oct was Lip roll, Ng
  slides, Long note and Echo, then the song. Built: First note is the Warm-up's fifth stop, the
  last before the song, so coming in on a song's first note leads into singing one (see First
  note, "In the Warm-up").

## Why

The native app sells one subscription, Mercury Pitch Cloud. It covers the Karaoke imports and five
Merc rooms: Long note, Echo, Lip roll, Ng slides and the Warm-up.

The Ear Lab is the other half of the native rail (Rooms · Sing · Ear Lab · Progress). It is a
measurement bench: honest, precise, and built for people who already care about cents. It has no
Merc, nothing guides a beginner through a first session, and nothing on it is part of what the
subscription buys.

An Ear room fills that gap. It is a premium room in the same grammar as Long note and Echo: a
full-bleed world, Merc, one clear task, a result card with Again and Done, and the level pill. It
trains the ear a singer uses inside a song, and every one ends in the voice. The bench stays free.

## What the evidence says to build

Research for this plan (27 Oct 2026, sources in the session report) found two things that decide
which ear skills belong in a paid room.

- **Training the ear alone does not carry over to the voice.** Two weeks of practice at hearing
  small pitch differences improved that skill and left singing accuracy unchanged (Zarate et al.
  2010). Most poor-pitch singers hear pitch normally; the problem is mapping what they hear onto the
  voice (Pfordresher and Brown 2007).
- **Matching with the voice while seeing it does carry over.** Real-time visual feedback while
  matching notes gave retained gains of about 105 cents; practising by ear alone did not (Blanco et
  al. 2021).

People also pay little for ear training on its own: dedicated ear trainers sell for one-off $5 to
$20 or about $50 a year.

So an Ear room produces pitch with the voice and shows it live. Tap-only identification drills and
threshold tests stay on the free bench. "In tune", a tap room where Merc sings slightly off and the
singer says high or low, was drafted first and set aside for this reason. It trains discrimination
only. If it is built at all, it belongs on the free bench beside Hairline.

## Where they open

- The Sing room's exercise picker, under the **Ear** heading.
- The Ear Lab bench on the native app: a "With Merc" row under the bench's headline, one card per
  room in the catalogue's Ear group (`src/features/premium-exercises/EarMercRow.tsx`). Compiled out
  of every build without the premium exercises, as the Sing room's row is
  (`apps/mercurypitch/scripts/assert-bundle.mjs` holds the store build to it).

## Room 1: Home note

**The skill.** Finding the first note of a line from the music itself: the moment a karaoke intro
ends and the singer has to come in on the right note. Musically it is the tonal centre: the note a
key's chords lean on and settle back to. It is the Ear Lab's Home drill, sung instead of tapped.

**The task.** The band plays a short intro in a key and stops. The singer sings the note that feels
like home, in any octave. The voice draws a trail of light over the sea against the lighthouse's
beam, which is home's line. When the voice holds inside the band of light around the beam for the
level's land time, the round lands. The band then plays home's chord under the voice, the lamp
lights and Merc cheers. After a miss, Merc sings home over that chord so the singer hears where it
was. A run is six keys, each in the singer's own range.

**Levels** (the shared accuracy tier, `src/stores/exercise-level.ts`):

| Level        | Intro                      | Merc sings home first | Band around home | Turn |
| ------------ | -------------------------- | --------------------- | ---------------- | ---- |
| Learning     | I IV V I                   | Yes: match him        | ±50 cents        | 9 s  |
| Singer       | I IV V (ends leaning on V) | No                    | ±35 cents        | 8 s  |
| Professional | IV V only                  | No                    | ±25 cents        | 7 s  |

"Hear the band again" is offered at any time at Learning, once a round at Singer, and never at
Professional. Every level folds the voice to home's nearest octave.

**The result.** Keys found out of six, and the mean time to find them ("Found in 1.4 s on average").
The best is kept per level. A run in which no voice was heard keeps nothing.

**Built from.** The room kit (`src/components/room-kit/`), the sequence engine that judges Echo's
notes (`src/lib/sequence/sequence-engine.ts`, a one-note phrase per round), and Merc's sampled voice,
which the native screen hands in. The band is a small organ synth in the room
(`src/features/home-note/home-note-band.ts`) on the house pop-free envelope.

**The lamps, from the canvas (1 Nov 2026).** While the band plays, the intro's chords stand as
small lamps under the chip, as the level plays them (I IV V I, I IV V, or IV V): each lights as its
chord reaches the speaker and keeps a warm outline once it has passed. They go when the singer's
turn opens. At the result, the run's six keys stand under the numbers as lamps, lit for a home
found and an empty ring for one missed, each named by its home. A tap plays that key again: its
intro as the run played it, then home's chord with Merc singing home, at every level. Another lamp,
Again or leaving cuts it short. (`home-note-lamps.ts`, `HomeNoteLamps.tsx`, and the replay in
`home-note-replay.ts`.)

**How it works** (3 Nov 2026). A first visit opens on a demo, as Leap's and Harmony's do, and "?"
plays it again at rest or from a result; a singer who has kept a run already finds it under "?".
The band plays its intro, I IV V in the middle of the singer's window, and the voice sings back
through the room's own engine, twice, at Singer (the level a first visit starts at, where no one
sings home first): "Not like this" sings the last chord's note, the fifth under home, held and let
go, so the lamp stays dark and Merc sings home over home's chord; "Like this" scoops into home and
holds it in the band of light, and the lamp lights. Singing the last thing heard instead of where
the chords rest is the first thing the room asks a singer not to do. Four tooltips, each on the
moment it explains: the band's chords as their lamps light, the turn on the beam, "the last chord's
note, not home" as Merc sings home, and the lamp lit. Its words are the demo kit's; it never opens
the mic, fires a haptic or keeps a result, and his opening line waits, unsaid, while it plays
(`src/features/home-note/demo/`).

### The harbour's painting

The room paints its harbour (`src/features/home-note/HarbourScene.tsx`): `harbour-portrait.webp`,
and `harbour-landscape.webp` on a screen held on its side, both in `src/features/home-note/art/`. It
shows the painting once it has loaded and keeps the drawing until then. The beam (home's line), the
band of light around it, the singer's trail, the lamp's glow and Merc are drawn over it by the app,
so the painting must leave them out. The app pins the picture at the lantern, so the lantern has to
sit at **84% across and 44% down** in both files; a taller or wider screen crops around that point.

**Made** on 28 Oct 2026 on Higgsfield with GPT Image 2.5 (high, 4K), from the prompt below: four
portraits, the best cropped so its lantern sits exactly at 84% / 44%. Its pier stopped where Merc's
feet fall on a phone (the room crops the painting to the screen around the lantern, so his 20%
across lands near 31% of the painting), so Nano Banana 2 lengthened it in a masked edit and only the
pier was blended back. The landscape was made from the portrait (GPT Image 2.5, the portrait as
its reference) and given the same jetty. The room stands Merc on each plate's own planks
(`harbour-layout.ts`): his feet on a spot of the plate and his size a share of it, carried through
the same crop as the picture, so a new plate needs its spot read off again.

The prompt, in the house style of the other room paintings (Echo's rooftops, Lip roll's
bay, the Karaoke room's theatre: painted, cinematic, deep navy with warm gold light, a quiet sky):

> A quiet harbour at dusk, a cinematic digital matte painting with soft film-like light and fine
> painterly texture, like a hand-painted background from an animated feature. Deep indigo and navy
> sky overhead, warming to a last band of amber and rose along the horizon behind low dark hills.
> A white lighthouse with two deep red bands stands on dark wet rocks near the right edge; its
> lantern room glows warm gold, a soft round glow with no beam, centred 84% across and 44% down
> the frame. A calm, glassy sea fills the frame below a horizon 60% down, long gentle swells with
> faint gold and violet reflections. At the lower left a weathered wooden pier runs in from the left
> edge to a third of the way across, its deck 73% down, empty, wide enough for a small character to
> stand on at 20% across. A few tiny harbour lights low on the far shore at the left. The top fifth
> of the sky is calm and nearly empty, a few faint first stars; the bottom sixth is dark water,
> nearly black. No beam of light, no people, no boats, no birds, no text, no logos, no frame.
> Portrait, 9:16.

For the landscape twin, the same prompt ending instead: "Landscape, 16:9: the same harbour, wider,
with more sea and sky to the left; the lantern still 84% across and 44% down, the horizon 60% down,
the pier from the left edge to a third of the way across with its deck 73% down."

Keep clear for the exercise: the band from 25% to 63% down across the left two-thirds (the trail's
reach either side of the beam) has no bright stars, lights or boats; the lower left above the pier
is open for Merc; the top and bottom edges stay dark enough for the chip and the mic.

It ships as WebP at q90, 1440 x 2560 and 2048 x 1152 (the theatre's sizes), imported by the room,
so it rides the room's chunk: in a build without the premium exercises both files fold away with
the room (`apps/mercurypitch/vite.config.ts`, `PREMIUM_IMAGES`), and `assert-bundle.mjs` finds them
by name if they ever reach a store build.

## Room 2: First note

**The skill.** Coming in on the right note when a song's intro ends, from the band alone: the
karaoke moment itself, on real songs.

**The task.** A run is up to six entries, two from each of the three example songs the app ships
(Josh Woodward, CC BY 4.0, credited under the chip while they play), or shared out over the
singer's own songs or a mix (see "Your songs" below). In each, the song's band plays the
eight seconds before its singer comes in, with the singer's voice muted and the last four beats
counted down, and stops there. The singer sings the singer's first note, in any octave. Their
**entry** is the first note their voice sits on (200 ms, steady within 40 cents,
`firstSteadyNote` in `src/lib/sequence/steady-note.ts`), and the chip says how it came in: "On the
note", "Came in low" or "Came in high". Then the voice finds the note against its line and lands
when it holds in the band around it. The song carries on from the entry with its singer back in,
the reward and the check at once. After a miss, Merc sings the note, then the singer comes in.

**Ear first.** The note's line hides until the singer has come in, so the entry is judged by ear
alone (owner, 27 Oct 2026). Each round places the line at a new height, so a hidden line's place
says nothing about the note.

| Level        | The note's line shows       | Band around the note | Turn | Hear the band again |
| ------------ | --------------------------- | -------------------- | ---- | ------------------- |
| Learning     | From the start              | ±50 cents            | 9 s  | Any time            |
| Singer       | Once the singer has come in | ±35 cents            | 8 s  | Once a round        |
| Professional | Only when the voice lands   | ±25 cents            | 7 s  | Never               |

**The result.** Entries sung on the note at the first try, out of six ("Came in on the note"), and
under it the notes found by the end of the turn and the level. The best is kept per level: more
entries on the note, then more found, then closer entries. A run with no voice keeps nothing.

**The entries.** The rules live in one module that the script and the phone both run
(`src/features/first-note/entry-rules.ts`; it imports nothing, so Node runs it as it is), and the
beats in another beside it (`band-beats.ts`). An entry is a line of the song that follows a breath
on the vocal stem. Its note is the voice's first steady stretch, read by YIN, and is kept only when
the song's stored notes (the mixer's, another tracker) name the same note, the singer sat within 30
cents of it, and it is near the song's middle note. The stored notes alone were not enough: the
same chorus line reads as F5, C5 and D5 in its three choruses. The beats come from the band stem's
onsets, and an entry whose lead-in shows no clear grid gets none.

The examples' entries are read once from the stems and committed
(`src/features/first-note/first-note-entries.json`, made by
`apps/mercurypitch/scripts/generate-first-note-entries.mjs`), with each line's words. Twenty-two
entries pass, from D3 to D4. Each song records the sha256 of the vocal it was read from, and
`apps/mercurypitch/src/first-note-entries.test.ts` fails when a stem's pin changes and the entries
were not made again. Moving the rules into the shared module changed none of them: the script wrote
the same entries again, the words added.

**Your songs** (the owner's request, 28 Oct 2026). A song the singer imported and split in the
Karaoke room is a song here too. The pill over the mic at rest names where a run's songs come from
and opens the Songs sheet (`FirstNoteSongs.tsx`): the examples, your songs, or a mix, and each of
your songs with what the phone knows of it, as the canvas's C1 draws it. With none split yet, the
sheet says how one comes to be here, and on the phone "Sing your own songs" opens the Karaoke
room's songs, where Import is (A2).

The phone reads each song once, by the same rules (`own-song-read.ts`). Its notes are the Karaoke
room's own read; a song the room has not read is read here the same way, and the notes are kept for
the room too. The vocal is walked chunk by chunk where the phone streams, as the mixer walks it, and
a song too long for the walk to hold sits out ("Left out: too long for this phone to read"). Where
the phone cannot stream, a stem is decoded whole only within the walk's ceiling (about six minutes),
and the vocal is let go before the band is read, so the phone never holds two decoded stems. The
lines are where the voice comes in after a breath, and the song's synced lyrics moved onto this
recording first, with their words (below). Only the band's lead-ins are read for the beats, never
the whole band. The rules' work runs in steps, and the read lets the screen draw after every line
and lead-in, and inside one every 8 ms.

The entries are kept on the phone (`mp_first_note_own_entries`) under the song and its stems, so a
stem replaced in the studio is read again (`first-note-own-songs.ts`); a read is let go only when
its song is gone from the phone. Songs are read one at a time, only while the room is at rest with
your songs chosen, a song that turns up meanwhile included; a run lets go of the read, so it never
competes with the microphone. A song with fewer than two clean entries sits out and says so ("Left
out: only 1 clear entry, it needs 2"); a read that fails says "Could not read this song", and the
cause goes to the log. A run shares up to six entries over the chosen songs in turn: three songs
give two each, four give two, two, one and one. A song gives no more than it has, so a run on one
song with four entries is four rounds; a run shorter than six is kept in the history, scored
against the entries it had, and never counts as a best.

**What the read of a song of your own found** (29 Oct 2026). The owner's own songs gave good
passages in one of three. The rules had been made on the three examples, whose lyrics are synced to
those very stems and whose recordings sit at A440, and a song of the singer's own brings neither. A
harness (`entry-rules.ts` on the examples' stems, changed the way a singer's song differs) showed
three causes, in order of harm:

- **Lyrics synced to another recording.** The phone's lyrics come from LRCLIB, synced to whichever
  release the syncer had, often half a second to two seconds out of the file on the phone. A line
  starts in the breath before the voice, so a line half a second late starts inside the voice before
  it: no breath, no entry. Lyrics half a second late left the examples 0, 2 and 1 entries of 6, 10
  and 3. Now the lines come from the voice itself (where it comes in after a breath), and the lyrics
  only lend their words, after `lyricsShift` finds how far out they are (the shift that lands most
  of their lines where the voice comes in, within three seconds, over what any shift lands by
  chance). A lyric line synced early, in the breath before its phrase, lends that phrase its words;
  an empty one marking a break lends nothing. With lyrics up to two seconds out either way the
  examples keep every entry.
- **A recording tuned off A440.** In tune was within 30 cents of A440's note, so a song a third of a
  semitone sharp had nearly every note out of tune: 0, 4 and 0 entries. Now the song's tuning is
  read from its lines' notes (`songTuning`, used from 10 cents out), the lines are judged in it,
  and the entry carries it (`cents`), so the room asks for the note as the band plays it and Merc
  sings it there.
- **Two trackers an octave apart, or a moment apart.** The stored notes (the room's own read) often
  name the voice's note an octave out, or start it a moment after the other tracker settles. Both
  now agree with it: the room hears a note in any octave, and the octave kept is the one nearest
  the song's middle. A stored note that ended before the voice settled vouches for nothing. This
  brought Nothing in the Dark from 3 entries to 6, each one checked against the song: lines that
  open as the kept ones do.

Separated stems were tried too: the examples' stems mixed back together and split again with
Demucs, as a singer's song would be. They read about as well as the clean stems (5, 11 and 3
entries by the old rules, 6, 13 and 6 now), so the separation itself was not the cause.

Each read now tells the console what it looked at: how many lines, how far the lyrics were moved
(or that no shift fit them), the tuning, and why each line was left. A test build shows the console
on the phone, with a Copy button. A read by rules the room has moved on from
(`entry-rules-version.ts`) is read again. A line sung with you now ends before the next entry's
voice, which it had run into by a moment.

**A song sung line after line** (1 Nov 2026). The owner's "Shadow of the Gods" gave no entry from
58 lines. Its log said why: 42 lines followed the one before after 0.3 to 1.4 s, short of the 1.6 s
breath, and of the 16 with one, 10 had no steady note, 3 settled late, 2 had a note the two trackers
disagreed on and 1 was out of tune. The band plays without the voice, so a singer hears the band
alone before any line; the breath is what says a line starts there, and a synced lyric line starting
there says so too. So a song that gives fewer than two entries (`FEW_ENTRIES`, the fewest a song of
the singer's own plays with) is looked at again: its lyric lines after a breath of at least 0.6 s
(`SHORT_BREATH_SEC`) are read too (`shortBreathLines`). A song that gives two or more is read as it
always was, the examples' committed entries among them (7, 10 and 6), so a phone reads again only
the songs that sat out: a read by rules 3 that plays still stands (`PLAYING_READS_STAND_FROM`).
The log marks a line read that way ("entry C4, after a 0.8 s breath"), and a line with no steady
note says how much of its look heard a pitch: little for a voice YIN cannot follow (a rasp, a
growl), most of it for one that never held still (a slide, a wide wobble).

The room's "?" opens a sheet that says what a round is and what a place to come in needs, in plain
words (`FirstNoteHelp.tsx`), with "See how it works" to play the room's demo again. A song that sits
out with too few entries has an "i" on its row in the Songs sheet that says why with its own counts
(`first-note-left-out.ts`): how many lines came straight after the one before, how many started with
no clear note, and so on.

**How it works** (3 Nov 2026). A first visit opens on a demo, as the other Ear rooms' do; at rest or
from a result, "?" opens the help sheet first (the shell's `helpFirst`), and its "See how it works"
plays the demo again. The band is Josephine's own, the first entry's eight seconds of lead-in, which
ship with the app as a clip (`demo/demo-band-josephine.mp3`, 97 KB, the owner's choice of 3 Nov
2026), so a first visit plays offline and the demo starts it on the take's clock, where the
countdown counts its beats. Then the voice comes in through the room's own entry rule and engine,
twice, at Singer (the line shows once the singer has come in): "Not like this" comes in a whole
step under the singer's first note, holds it and lets go, so the line stays dark, the silence after
it decides the round and Merc sings the note; "Like this" scoops into the note and holds it in the
band of light, and it lands. Five tooltips, each on the moment it explains: the countdown as the
band plays, the turn at the mic, "a step under" while take 1 still sings it (the chip that names an
entry in a run is not up in a demo), "Merc sings it" as he does, and the landing on the line. It is
the longest of the demos, about 28 seconds, since a song leads in twice; it never opens the mic,
fires a haptic or keeps a result, and his opening line waits, unsaid, while it plays
(`src/features/first-note/demo/`). The turn's ears (the engine, the entry and the trail) are their
own module (`first-note-turn.ts`), shared by a run and the demo.

**Show the words.** The owner asked for an optional hint (28 Oct 2026); it ships off by default, our
choice, so the room stays ear first. It is a switch in the Songs sheet, kept on the phone
(`mp_first_note_words`). On, the words of the line the singer comes in on show in Merc's place over
his head while the band counts in and in the turn, gold-edged so they never read as his, and the
pill over the mic says "Words". The examples' words come from their word-timed lyrics; a song of
the singer's own has them when its lyrics are synced.

**Sing on in Karaoke** (the owner's request, 28 Oct 2026). After a landing, "Sing on in Karaoke"
stands over the mic while the song carries on; at the result each song has a row with how its
entries went and "Sing on" (canvas C4). Either opens the Karaoke room with that song playing from
the first beat counted before the entry (or three seconds ahead where there are no beats), so the
singer comes in again with the rest of the song after it. The seam is the room's own song request,
which now carries a place to start (`requestKaraokeSong(id, { seekSec })`); only the shell changes
the tab, so `FirstNoteScreen` hands the way in.

**Playback.** The stems stream from the phone's files through two `<audio>` elements routed into the
room's audio context (`src/features/first-note/song-player.ts`), on the house envelopes. Decoding a
whole song for eight seconds of it would cost tens of megabytes a stem. The world is the Karaoke
room's painted theatre (`/karaoke/broadway-theater-portrait.webp`), which the native app ships.

**In the Warm-up** (the owner's request, 3 Nov 2026). First note is the stop before the song
(`src/features/warm-up/warm-up-plan.ts`), in the room kit's warm-up mode as the other stops are:
"Warm-up 5 of 5" on the chip, Merc's cue (the first opening line: "I'll play a song and stop the
band where the singer comes in. Sing their first note."), "Skip stop" where the level was, and a
demo that never plays by itself (its "?" still plays it). A stop is two entries
(`WARM_UP_ENTRIES`), from the songs chosen as a run's are, at the path's level. Its result goes
to the path as "2 of 2 on the note" once Merc's cheer is done; the run is kept in the history and
never as a best, which is a whole run's. "Sing on in Karaoke" waits for First note on its own:
mid-routine it would leave the Warm-up. With it the routine reads "4 min" on the path's chip
("3 min" at Professional, from about 15 s an entry: a lead-in, the entry and the song carrying on).

**Not yet, said plainly.**

- No account sync of the reads of the singer's songs, which belong to the phone that has the
  songs. The best follows the account (`pitchperfect_first_note_bests`).
- A song of the singer's own is read again only when its stems or the rules change: lyrics synced
  after the read bring their words at the next read, not before.
- No paywall of its own yet. Like every premium room it rides `PREMIUM_EXERCISES` until the V1
  flip, which turns the free taste on: three runs per room, then the paywall (built, see "The free
  taste").

## Room 3: Leap

**The skill.** Hearing how far the next note is from this one: a leap, which every melody asks of a
singer, from a fourth that opens a wedding march to an octave. It is the Ear Lab's Leap drill, sung
instead of tapped, and the practice partner for lesson 9, "Landing a leap".

**The task.** Merc stands on a ledge at his note's height and names the leap ("Up a fifth: the leap
that opens Twinkle, Twinkle"). He sings his note; at Learning, the target too. The singer sings his
note, then leaps to the far ledge: the voice draws its trail from his line (teal) to the target's
(gold), and lands when it holds in the band of light there for the level's land time. The lantern on
the far ledge warms while the voice holds and lights when it lands; its beam becomes the line. After
a miss, Merc sings both notes, his line drawn as he sings. A run is six leaps, each in the singer's
own range; a voice that goes straight to the target without his note has still found it by ear, and
lands. Never folded to an octave: a fourth down is a fifth up an octave away.

**Levels**, approved with the mock-ups (owner, 1 Nov 2026,
[Leap Native Room](https://claude.ai/artifact/DmZT3GvguZFkPEFqbTSLCV)):

| Level        | Leaps                             | Merc gives                        | Band      |
| ------------ | --------------------------------- | --------------------------------- | --------- |
| Learning     | Fourths and fifths up             | Both notes, and the song          | ±50 cents |
| Singer       | Fourths, fifths and sixths up     | His note, and the song            | ±35 cents |
| Professional | Thirds to the octave, up and down | His note, and the interval's name | ±25 cents |

The songs, all public domain: Here Comes the Bride (a fourth), Twinkle, Twinkle, Little Star (a
fifth), My Bonnie Lies over the Ocean (a sixth). "Hear Merc again" is offered at any time at
Learning, once a leap at Singer, and never at Professional.

**The result.** Leaps landed out of six, and the mean time from Merc's note to the target ("Landed in
0.6 s on average"). Under them, each leap the run asked for, with its song and a lamp a try; a tap on
a row plays that leap again. The best is kept per level (`pitchperfect_leap_bests`, which follows the account);
a run with no voice keeps nothing.

**Built from.** The room kit, the sequence engine as a two-note phrase in free time (Echo's), and
Merc's sampled voice, which the native screen hands in. `src/features/leap/`.

**How it works** (2 Nov 2026). A first visit opens on a demo, as Echo's and the Warm-up rooms' do,
and "?" plays it again at rest or from a result. Merc sings his note, then sings the leap back
himself through the room's own engine, twice, at Singer (the level a first visit starts at, where
he sings his note alone): "Not like this" leaps a fifth up but falls 70 cents short, so the lantern
stays dark and he sings both notes; "Like this" leaps into the band of light and holds, and the
lantern lights. Four tooltips, each on the moment it explains: his note first, sing it back and
leap, short, and landed. Its words are the demo kit's; it never opens the mic, fires a haptic or
keeps a result, and his opening line waits, unsaid, while it plays (`src/features/leap/demo/`).

### The cliffs' painting

The room paints its valley (`src/features/leap/CliffScene.tsx`): `cliffs-portrait.webp`, and
`cliffs-landscape.webp` on a screen held on its side, both in `src/features/leap/art/`, pinned at
their moon (76% across, 21% down). The ledges move with every leap, so the two cliffs cannot be
part of the plate: each is a painted column of its own (`cliffs-near.webp`, `cliffs-far.webp`),
placed in the group its drawn cliff moved in, from the room's edge to the cliff's edge with its flat
top on the ledge (`columnBoxes` in `cliff-layout.ts`). Each runs on below its rock into the dark, so
it reaches the floor from the highest ledge on any screen. The room shows the painting once the
plate and both columns have loaded, and keeps the drawing until then, or for good if a part fails.
The lines, the band, the trail and the lantern are drawn over it: they are the exercise.

**Made** on 3 Nov 2026 on Higgsfield with GPT Image 2.5 (high), from the prompts below: two upright
valleys at 4K with Home note's harbour as the style reference, and one landscape from the chosen
upright. The columns were made apart, two at 2K on a flat chroma green with the chosen valley as
reference, keyed off it, trimmed, and lengthened downward by their own lowest rock, darkening.
Their tops are level to within a few pixels, so Merc's feet and the lantern stand on them anywhere.

> A deep mountain valley at night seen from high up, a cinematic digital matte painting with soft
> film-like light and fine painterly texture, like a hand-painted background from an animated
> feature. Deep indigo and navy night sky with a few faint first stars, calm and darker toward the
> top. A thin pale gold crescent moon with a soft round glow, centred 77% across and 19% down the
> frame. Two ranges of distant mountain ridges cross the whole frame between 45% and 60% down: the
> far range pale blue-violet in the moonlight with a faint silver rim, the nearer range darker
> indigo. A soft river of pale mist lies in the valley below the ridges, between 55% and 70% down.
> Below the mist the frame falls away into deep dark shadow and is nearly black across the bottom
> quarter. Nothing in the foreground: no cliffs, no rocks, no trees and no ground near the viewer,
> only open air in front of the distant ridges. No people, no buildings, no lights, no birds, no
> text, no logos, no frame. Portrait, 9:16.

The harbour reference brought its dusk with it, the last amber and rose along the horizon; it is
kept, as the house style has it. The columns' prompt asked for two tall columns of dark weathered
stone facing each other across an empty gap, from the left edge to 38% across and from 60% to the
right edge, each with "a flat, level, bare stone top like a ledge wide enough to stand on", the
left one's inner face rim-lit silver-blue by the moon at the upper right and the right one's in
indigo shadow with a faint amber glow, bare stone only, on one flat chroma-key green (#00FF00).

**Next.** Lesson 9's Practise card opening the room, once the lessons reach the native app.

## Room 4: Harmony

**The skill.** Holding a line of one's own a third from another voice: the first harmony a singer
learns, and what every duet asks. Duets are what karaoke apps sell, and the lamps make the target
visible.

**The task.** Merc stands on a jetty and sings a short line; the singer sings it a third above, the
key's own third, major or minor as the line goes (G A B A in C under B C D C). Each note is a lamp on a
line across a lake at night: his line in teal, the harmony in gold, so the singer sees where to go
before singing. His lamps light as he sings them; the harmony's light gold as the voice holds each
note. After a missed note, Merc sings his note, then the third from it, the pair drawn as he sings.

It is sung two ways (owner, 1 Nov 2026), chosen from the first chip ("How to sing it") and kept for
next time:

- **Take turns**, on the speaker: Merc sings his line (at Learning the harmony after it), then the
  singer sings the harmony on their own, heard by the sequence engine as Echo hears a phrase, in
  free time.
- **Together**, in headphones: after his call Merc sings his line again and the singer sings with
  him, each harmony note heard in its time on his clock (the engine's timed mode, with room for
  headphones that run late). The headphones keep his voice out of the mic, so the judge follows one
  voice, the singer's: the two-voice judge the proposal named is not needed (the room's mock-ups,
  1 Nov 2026). The sheet asks; the room does not read the phone's audio route.

**Levels**, approved with the mock-ups (owner, 2 Nov 2026,
[Harmony Native Room](https://claude.ai/artifact/3F1646iCX6Y7ETbNvicCX1)):

| Level        | Lines                                           | Merc gives                                | Band      |
| ------------ | ----------------------------------------------- | ----------------------------------------- | --------- |
| Learning     | Three notes by step                             | His line, then the harmony                | ±50 cents |
| Singer       | Four notes by step                              | His line; the gold lamps show where to go | ±35 cents |
| Professional | Five notes with a leap, two lines a third below | His line; the lamps unlit until sung      | ±25 cents |

A run is six lines, each placed so the harmony sits in the singer's window (the voiceprint's range,
else the voice type's), each in a key of its own where it can be. "Hear Merc again" is offered at any
time at Learning, once a line at Singer, and never at Professional, taking turns only.

**The result.** Lines sung in harmony (every note landed) out of six, and the notes a third above out
of all; the best per level (`pitchperfect_harmony_bests`, which follows the account). Under them, each line by
its harmony's notes, with a lamp a note; a tap plays it in two voices, his and the harmony. A run with
no voice keeps nothing.

**Built from.** The room kit, the sequence engine (free time taking turns, timed together), Merc's
sampled voice through the room kit's singer (`merc-singer.ts`, shared with Leap), and lib's sung
window (`sung-window.ts`, shared with Leap). `src/features/harmony/`. Merc says its opening and
result lines aloud, ElevenLabs takes in its `voice/` folder (2 Nov 2026), as the other Ear rooms'
are; his calls, cheers and the missed note's pair name notes, and stay in his bubble.

**How it works** (2 Nov 2026). A first visit opens on a demo, as Leap's does, and "?" plays it again
at rest or from a result. Merc sings his line, G A B in the singer's key, and the harmony is sung
back after him through the room's own engine, twice, at Singer, taking turns (the level and the way
a first visit starts on): "Not like this" sings the first note a third above, then Merc's own second
note instead of the third over it, so that gold lamp stays dark and he sings his note, then the third
from it; "Like this" sings every note a third above, and every gold lamp lights. Singing the tune
instead of the part is the first thing harmony asks a singer not to do. Four tooltips, each on the
moment it explains: his line first, yours a third above, my note not yours, and every lamp lit. Its
words are the demo kit's; it never opens the mic, fires a haptic or keeps a result, and his opening
line waits, unsaid, while it plays (`src/features/harmony/demo/`).

### The lake's painting

The room paints its lake (`src/features/harmony/LakeScene.tsx`): `lake-portrait.webp`, and
`lake-landscape.webp` on a screen held on its side, both in `src/features/harmony/art/`. The lamps
must stand on the water on every screen, so both plates put the far shore exactly 51% down, where
the layout's is, and the room pins them there (61% across, 51% down: their moon stands over its
light on the water at 61%). The jetty moves to the dock at the result, so it is painted apart
(`lake-jetty.webp`) and placed in the group the drawn deck moved in, its deck from the room's edge
to the jetty's end (`jettyBox` in `lake-layout.ts`), its posts fading into the water. The room
shows the painting once the plate and the jetty have loaded, keeps the drawing until then, and
dims the painting behind the numbers at the result, as the drawn moon and its light step back.

**Made** on 3 Nov 2026 on Higgsfield with GPT Image 2.5 (high), as the cliffs were: two upright
lakes at 4K with Home note's harbour as the style reference, one landscape from the chosen upright,
and two jetties at 2K on chroma green with the lake as reference. Each plate was cropped from the
top so its shore sits at 51%. The model hung each moon away from its own light on the water, so it
was moved by hand over its reflection, and lowered under the room's chips.

> A still mountain lake at night, a cinematic digital matte painting with soft film-like light and
> fine painterly texture, like a hand-painted background from an animated feature. Deep indigo and
> navy night sky with a few faint first stars, calm and darker toward the top. A thin pale gold
> crescent moon with a soft round glow, centred 77% across and 18% down the frame. Along the far
> shore, low dark rounded hills and a soft line of pine silhouettes; the far shore meets the water in
> one level line exactly 51% down the frame, with two or three very faint warm cabin lights tiny and
> low at the left. Below that line the lake is calm and glassy, a deep blue-black, with a soft, faint
> path of moonlight on the water under the moon, fading downward, and faint violet and gold
> reflections of the hills. The water darkens toward the bottom of the frame and is nearly black
> across the bottom quarter. The water between 52% and 76% down is calm and quiet, with no bright
> highlights except the soft moon path. No jetty, no pier, no dock, no boats, no lanterns, no
> people, no birds, no text, no logos, no frame. Portrait, 9:16.

The jetty's prompt asked for a short weathered wooden jetty seen straight from the side, its level
plank deck running in from the left edge to 62% across, its top a straight level line, four rough
posts ending in a straight line, old dark wood only, on one flat chroma-key green (#00FF00).

**Next.** Prove Together on phones: Bluetooth headphones' delay (the windows allow 0.35 to 0.45 s
late), and a wired pair's leak into the mic.

## How they earn

The "With Merc" row is the first thing on the Ear Lab tab, so a singer who only uses the free bench
meets Merc's rooms on every visit. First note is the room that leads to imports: every song a
singer brings becomes practice, and a singer with none is shown the way to Cloud from the Songs
sheet, which is what Cloud sells. A free taste lets the rooms show their worth: three runs per
room, then the paywall (owner, 28 Oct 2026). The gate comes with the V1 flip (`PREMIUM_EXERCISES`
in `src/lib/native-build.ts`). Measure the chain per room: row taps, room starts, offer views,
trials.

### The free taste (5 Nov 2026)

Built, and on wherever the rooms and Cloud both are, the store build among them (`PREMIUM_GATE`
in `src/lib/native-build.ts`, since 11 Dec 2026). The store build without Cloud has no gate either
([cloud-off-fallback.md](mobile-native/cloud-off-fallback.md)). A build with the Developer screen
waives it from the screen's **Free taste** section: "Open every room" opens every room on that phone
and counts no run, each room's runs used against its free ones are listed, and "Give every room its
free runs again" resets them.

- **How many.** The four Ear rooms give three runs each (owner, 28 Oct, confirmed 1 Nov). Long
  note, Echo, Lip roll and Ng slides give one each, as `PREMIUM_EXERCISES` recorded, and the
  Warm-up one run of its own (pw-free "own"). One table, `FREE_RUNS` in `src/lib/free-taste.ts`.
- **What counts.** A run that reached its end and kept a result (`recordExerciseResult`); a run
  stopped early never does. A room sung as a Warm-up stop counts for the Warm-up, not the room,
  and a Warm-up run counts as it lands at its end with a stop finished. Runs count only while the
  gate is on, so the taste starts when the gate does. The counts stay on the phone
  (`mp:free-taste-runs`); the Karaoke import's free song is the server's.
- **The gate.** A room's card (the Sing room's picker and row, the Ear Lab's Ear rooms row) opens
  the room while runs are left. After the last, it opens the Cloud offer in the room's place:
  "Keep training with Merc", with a line naming the room ("You've had your free runs of Leap.
  Every Merc room, as often as you like, and your own songs to sing."), over the same plan and
  steps. Inside a room, Start and Again ask the same before each new run (the room kit's dock),
  so staying in the room does not run on past the taste. The Warm-up's path, its run used, shows
  its padlocked "Warm up with Premium", which opens the offer. Before an offer opens the phone
  asks the server and the store, as the import does: a subscriber goes straight in, and one the
  store knows of before the server sees "You're subscribed" while it hears.
- **The cards say it.** While the gate is on and the singer has no subscription, each card's last
  line counts the taste: "3 free runs", "1 free run left", "Free runs used", "Your free warm-up".
- **Measured, per room** (events carry no metrics, so the room is in the name): `room_tap_*` (a
  card tapped), `room_open_*` (the room opened by it), `room_offer_*` (the offer in its place) and
  `room_trial_*` (a subscription bought from that offer), beside `cloud_view_room`. The worker's
  allowlist follows the catalogue, so it deploys before the client, as the catalogue asks.
- **Not yet.** The counts do not follow the account: a reinstall gives the taste again. The
  offer's art and steps are the Karaoke import's; only its title and line speak of the rooms.

Practice on the device can be paid on the phone. `docs/plans/premium.md`, which said everything
that runs on the device stays free, is marked outdated (owner, 27 Oct 2026).

## Open questions for the owner

- Merc's voice is the development sample set (Echo's, `merc-voice-set.ts`) for his singing, and
  ElevenLabs takes for his lines at rest (each room's `voice/` folder). The real recordings
  replace both without a change to the rooms. Which other lines he should say aloud, if any, once
  the owner has heard these on TestFlight.
