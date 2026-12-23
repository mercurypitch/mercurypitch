# Hand-back: German, part 2, the singing half

Worktree `/home/user/wt/i18n-de-2`, branch `feat/native-v1-i18n-de-2`. Not pushed, not rebased, no pull request.

## 1. What is there

**47 surfaces, 979 texts** (every plural form and every case counted), one `.messages.de.ts` beside each English file of the list.
The branch ends at **`6a5f134ab`**; it starts at `8918712ba`.

| Commit | What |
| --- | --- |
| `a6948a0c1` | First note and the Warm-up (8 files) |
| `f504358dc` | Merc's exercises (24 files), and one line of First note's songs |
| `a9e215a52` | the Sing room and the microphone (5) |
| `14b341129` | the loaders of those 37, and eight budgets |
| `86a12d7e0` | the shared kits, the lists and the voice rest (10) |
| `35d3c1d4a` | the loaders of those ten, and one budget |
| `0deb5d022` | seven lines said better, after reading all 47 one after the other |
| `6a5f134ab` | three lines more: one of Ng slides', one of Home note's, First note's line in the list |

The two tests, last run on the text of `6a5f134ab`:

```
src/lib/i18n/catalogs.test.ts                     Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts       Test Files  1 passed (1)   Tests  4 passed (4)
```

Prettier is clean on all 94 files. In the English modules only the loader, nine budgets and their notes changed; the `EN` object of
each of the 47 is byte for byte what it was.

**The 37 files that were not committed when I was stopped** were not missing German. They were the loader lines in the English
modules of the first three groups, kept back for the last commit; their German, Leap's too, was in commits already. I raised the
budgets that belong to them and committed them first (`14b341129`), so the loaders now stand in two commits and not in one.

**For whoever puts this on `main`.** `main` has moved (#1632 to #1635). Tried without writing anything: my commits alone, laid on
`main`, conflict in three files and on one line each, the loader, because `main` now has their Spanish:
`src/features/backgrounds/room-pictures.messages.ts`, `src/lib/sensitivity-names.messages.ts`, `src/stores/voice-rest.messages.ts`.
Keep both languages (`{ es: …, de: … }`). Lay on only what follows `8918712ba` (`--onto`): what is before it came into `main`
squashed, and would conflict in more files. The English of all 47 modules is the same on `main`. `8918712ba` itself is not there yet:
it holds the glossary and the full German list of banned words. `main` has only a short seed of that list, so without it the tests would
hold these files to much less. It should go in first.

## 2. Money, deleting, time limits, the server

### Money and what comes with the app

| Key | English | German |
| --- | --- | --- |
| `free-taste-cloud` `runs.one` | {n} free run | {n} Gratisrunde |
| `free-taste-cloud` `runs.other` | {n} free runs | {n} Gratisrunden |
| `free-taste-cloud` `runsLeft.one` | {n} free run left | Noch {n} Gratisrunde |
| `free-taste-cloud` `runsLeft.other` | {n} free runs left | Noch {n} Gratisrunden |
| `free-taste-cloud` `runsUsed` | Free runs used | Gratisrunden genutzt |
| `free-taste-cloud` `warmUp` | Your free warm-up | Dein kostenloses Einsingen |
| `free-taste-cloud` `warmUpUsed` | Free warm-up used | Kostenloses Einsingen genutzt |
| `warm-up-cloud` `premium` | Warm up with Premium | Mit Premium einsingen |
| `warm-up-cloud` `freeUsed` | You've used your free warm-up. | Du hast dein kostenloses Einsingen genutzt. |
| `ear-rooms-cloud` `premium` | Premium | Premium |
| `room-pictures` `line.karaoke-theatre` | Included stage | Bühne inklusive |
| `room-pictures` `included` | Included | Inklusive |
| `first-note-songs` `examplesLine.other` | {n} songs that come with the app | {n} Songs, die zur App gehören |

### Our server, and what a phone cannot do

| Key | English | German |
| --- | --- | --- |
| `first-note-songs-cloud` `splitFirst` | Split a song in the Karaoke room first | Trenne zuerst einen Song im Karaoke-Raum |
| `first-note-songs-cloud` `noSongsLine` | First note plays a song you have split into its voice and its band, and stops where its singer comes in. | „Erster Ton“ spielt einen Song, den du in Gesang und Musik getrennt hast, und stoppt dort, wo der Gesang einsetzt. |
| `first-note-songs-cloud` `stepPick` | Pick a song from Files | Wähle einen Song aus „Dateien“ |
| `first-note-songs-cloud` `stepSplit` | Our servers take the voice out | Unser Server nimmt den Gesang heraus |
| `first-note-songs-cloud` `stepSing` | Come in on its first note, here | Setz hier auf dem ersten Ton des Gesangs ein |
| `first-note-songs` `tooLong.phone` | Left out: too long for this phone to read | Nicht dabei: zu lang zum Analysieren auf diesem Handy |
| `first-note-songs` `unreadable` | Could not read this song | Dieser Song konnte nicht analysiert werden |

### Keeping and deleting

`Löschen` is for good. `Entfernen` takes a thing off a place, and it stays elsewhere.

| Key | English | German |
| --- | --- | --- |
| `sing-take` `discard` | Discard | Verwerfen |
| `sing-take` `keep` | Keep | Behalten |
| `sing-take` `keepWhere.phone` | Keep stores it on this phone. | „Behalten“ speichert ihn auf diesem Handy. |
| `sing-take` `keepWhere.iPad` | Keep stores it on this iPad. | „Behalten“ speichert ihn auf diesem iPad. |
| `sing-take` `keepWhere.tablet` | Keep stores it on this tablet. | „Behalten“ speichert ihn auf diesem Tablet. |
| `sing-take` `empty` | No takes kept yet. | Du hast noch keinen Durchgang behalten. |
| `sing-take` `remove` | Remove | Löschen |
| `sing-take` `removeTake` | Remove the take from {when} | Durchgang vom {when} löschen |
| `sing-room` `removeSong` | Remove | Entfernen |
| `mic-latency` `clear` | Clear offset | Ausgleich löschen |
| `mic-latency` `cleared` | Microphone latency offset cleared. | Ausgleich der Mikrofonlatenz gelöscht. |
| `mic-latency` `clearedOnRoute` | Microphone latency offset cleared for {route}. | Ausgleich der Mikrofonlatenz für {route} gelöscht. |

### Time limits and the rest

| Key | English | German |
| --- | --- | --- |
| `echo-merc` `restOff` | No voice for a minute, so the mic is off. Tap it to sing. | Eine Minute lang keine Stimme, deshalb ist das Mikrofon aus. Tippe darauf, um zu singen. |
| `lip-roll-merc` `restOff` | No sound for a minute, so the mic is off. Tap it to start again. | Eine Minute lang kein Ton, deshalb ist das Mikrofon aus. Tippe darauf, um noch mal anzufangen. |
| `ng-slides-merc` `restOff` | No hum for a minute, so the mic is off. Tap it to start again. | Eine Minute lang kein Summen, deshalb ist das Mikrofon aus. Tippe darauf, um noch mal anzufangen. |
| `long-note-merc` `restQuiet` | No voice for a minute, so the mic is off. Tap it to sing. | Eine Minute lang keine Stimme, deshalb ist das Mikrofon aus. Tippe darauf, um zu singen. |
| `long-note-merc` `restAgain` | Mic off after a quiet minute. Tap it to go again. | Nach einer Minute ohne Stimme ist das Mikrofon aus. Tippe darauf, um noch mal anzufangen. |
| `long-note-merc` `leftStopped` | The note stopped when you left. Tap the mic to go again. | Der Ton brach ab, als du die App verlassen hast. Tippe auf das Mikrofon, um noch mal anzufangen. |
| `echo-merc` `leftStopped` | That run stopped when you left. Tap the mic to start again. | Die Runde brach ab, als du die App verlassen hast. Tippe auf das Mikrofon, um noch mal anzufangen. |
| `echo` `levelSinger` | Four notes a phrase, in the octave Merc sings. He sings each phrase again once if you ask. | Vier Töne pro Phrase, in der Oktave, in der Merc singt. Auf Wunsch singt er jede Phrase ein zweites Mal. |
| `echo` `levelProfessional` | Five quick notes, with less room around each one. No repeats, and your timing counts too. | Fünf schnelle Töne, jeder mit weniger Spielraum. Keine Wiederholung, und es zählt auch, ob du im Takt bist. |
| `warm-up` `countdown.other` | Next: {name} in {n} seconds. Choose {stay} to wait. | Als Nächstes: {name}, in {n} Sekunden. Wähle „{stay}“, um zu warten. |
| `voice-rest` `due.other` | {n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop. | {n} Minuten gesungen. Zeit für {rest}⍽min Pause. Die Uhr läuft, sobald du aufhörst. |
| `voice-rest` `over.other` | Break over: your voice has had {n} minutes off. Ready when you are. | Pause vorbei: Deine Stimme hatte {n} Minuten frei. Sing weiter, wann du willst. |
| `voice-rest` `singing` | Singing, {time} until a break is due | Du singst, noch {time}⍽min bis zur Pause |
| `voice-rest` `resting` | Resting your voice, {time} left | Deine Stimme macht Pause, noch {time}⍽min |
| `voice-rest` `rest` | Rest | Pause |
| `voice-rest` `resume` | Resume | Fortsetzen |
| `voice-rest` `startTip.other` | Start the {n}-minute break now | Jetzt {n} Minuten Pause machen |
| `voice-rest` `endTip` | End the break and go back to singing | Pause beenden und weitersingen |

### The microphone and what stays on the device

| Key | English | German |
| --- | --- | --- |
| `sing-room` `restBody` | The microphone stays off until you tap. | Das Mikrofon bleibt aus, bis du tippst. |
| `sing-room` `primingBody` | Mercury Pitch listens while you sing and draws your pitch on screen. Only you can hear you. | Mercury Pitch hört zu, während du singst, und zeichnet deine Tonhöhe auf den Bildschirm. Nur du kannst dich hören. |
| `sing-room` `deniedBody` | Turn on the microphone in Settings and the line becomes yours. Every room still opens without it. | Schalte das Mikrofon in den Einstellungen ein, dann ist es deine Linie. Auch ohne Mikrofon öffnet sich jeder Raum. |
| `sing-room` `pickerCaption` | The room is the photograph behind your line. Your choice stays on this device. | Der Raum ist das Foto hinter deiner Linie. Deine Wahl bleibt auf diesem Gerät. |
| `room-kit` `micRefused` | Merc needs the microphone to hear you. Allow it in Settings, then try again. | Merc braucht das Mikrofon, um dich zu hören. Erlaube es in den Einstellungen und versuch es noch mal. |
| `room-kit` `micRefusedSettings` | Merc needs the microphone to hear you. Allow it in Settings. | Merc braucht das Mikrofon, um dich zu hören. Erlaube es in den Einstellungen. |

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| Key | English | German | The other choice | Why |
| --- | --- | --- | --- | --- |
| `sing-room` `listening` | Listening | Mikrofon an | Hört zu | On the chip, alone, `Hört zu` is an order to several people. `Mikrofon an` is true and pairs with `Mikrofon aus`, but it says that the mic is on, not that somebody listens. |
| `exercises` `firstNoteLine` | A song plays up to the singer. Come in on their first note. | Ein Song läuft bis zum Gesang. Setz auf dem ersten Ton des Gesangs ein. | Ein Song läuft, bis der Gesang einsetzt. Sing seinen ersten Ton. | The second half is your start message's wording. `Gesang` stands twice; the other choice reads better on a card and loses "come in". |
| `demo-words` `again` | Watch again | Noch mal sehen | Noch mal ansehen (the glossary's) | The glossary's is 152.1 px, the note gives 148. Drawn from its CSS it just fits at 390 px and takes two lines at 360. |
| `home-note` `homeWas`, and in Merc's lines `missedHere`, `silentSing` | Home was {note} | Das Zuhause war {note} | Der Zuhause-Ton war {note} | Without the article it reads "at home it was D4". The noun for the note is longer and plainer. |
| `harmony` `linesAt` | Lines in harmony at {level} | Zweistimmig auf Level {level} | Phrasen zweistimmig auf Level {level} | The noun is left out: with it, 267 px of 256.7. It stands under `4 von 6`. |
| `exercises` `earRooms` | Ear rooms | Räume fürs Gehör | Gehör-Räume | The glossary has no row for the heading. |
| `home-note` `chord.I`, `IV`, `V` | the one, the four, the five | die erste Stufe, die vierte Stufe, die fünfte Stufe | Akkord eins, vier, fünf | How a German music lesson says it, and only a screen reader says it here. |
| `voice-rest` `due` | {n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop. | {n} Minuten gesungen. Zeit für {rest} min Pause. Die Uhr läuft, sobald du aufhörst. | … Gönn deiner Stimme {rest} min Pause. … | The voice is not named: with it the notice takes three lines of 304 px, and it has two. |
| `sing-room` `coachBody` | How far off you are, in cents. Tap it for your takes. | So viele Cent liegst du daneben. Tippe für deine Durchgänge. | Wie weit du danebenliegst, in Cent. Tippe für deine Durchgänge. | The nearer one takes three lines of 204 px. `Tippe für` is short and a little English. |
| `sensitivity-names` `between` | Between {a} and {b} | {a} bis {b} | Zwischen {a} und {b} | `Zu Hause bis Laut` is a range, not a place between two. The other is 192.5 to 198.8 px of 160 and would be cut. |
| `demo-words` `skip` | Skip | Auslassen | Überspringen | The glossary's word. For a film that is running, everybody knows `Überspringen` (99.4 of 151 px). See section 5. |
| `long-note` `steadinessSaid`, `echo` `accuracySaid` | Steadiness {steadiness}. | Stabilität {steadiness} erreicht. | Stabilität: {steadiness} | A digit before the full stop is read as an ordinal, so a word follows it. |
| `sing-take` `history`, `historyNoRange` | Against your own history: on {date} … | Im Vergleich mit dir selbst: Am {date} … | Dein letzter Durchgang: Am {date} … | The first is close to the English and a little solemn. |
| `long-note-demo` `score` | Steadier holds score higher. | Stabilere Töne zählen mehr. | Je stabiler, desto mehr Punkte. | There are no points in the room. |
| `first-note-songs` `sources` | Sing from | Songauswahl | Songs aus | The heading over the three choices; a preposition cannot stand alone. |
| `ng-slides-merc` `routineSlide` | Hum ng and slide over the arch. | Gleite auf „ng“ über den Bogen. | Summ „ng“ und gleite über den Bogen. | So that not four lines in a row begin with `Summ`. It turns the order of the voice around. |
| `room-pictures` `line` | after hours; one pendant; gilded | spätabends, am Abend; left out; goldenes | nach Feierabend; eine Lampe über dem Mischpult; vergoldetes | Each line now stands whole in two lines at 390 and at 320 px. Four of the English ones lose their last word at 320. |

## 4. Budgets raised

| File | Key | From | To | The longest German | Its width | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/harmony/harmony.messages.ts` | `rowCount` | 15 | 16 | `4 von 4` | 47.1 px | no fixed room: 10.3 px more than `4 of 4`, which the row's name gives up |
| `src/features/leap/leap.messages.ts` | `rowCount` | 15 | 16 | `4 von 4` | 47.1 px | the same; the longest names of leaps leave 31.7 px or more |
| `src/features/leap/leap.messages.ts` | `detail` | 33 | 35 | `Getroffen in 10,0 s im Schnitt` | 249.5 px | 260.4 px |
| `src/features/leap/leap.messages.ts` | `landedAt` | 31 | 35 | `Sprünge getroffen auf Level Einstieg` | 246.2 px | 256.7 px |
| `src/features/home-note/home-note.messages.ts` | `detail` | 33 | 34 | `Gefunden in 10,0 s im Schnitt` | 252.9 px | 260.4 px |
| `src/features/home-note/home-note.messages.ts` | `foundAt` | 31 | 35 | `Tonarten gefunden auf Level Einstieg` | 252.0 px | 256.7 px |
| `src/features/premium-exercises/exercises.messages.ts` | `bestOf` | 20 | 23 | `Bestwert 18 von 20` | 120.2 px | 134 px |
| `src/features/sing-room/sing-options.messages.ts` | `melodyVolume` | 27 | 28 | `Melodielautstärke 100 %` | 171.0 px | 198 px |
| `src/components/room-kit/room-kit.messages.ts` | `openSettings` | 19 | 20 | `Einstellungen öffnen` | 169.2 px | 356 px alone, 171.5 px side by side |

**The last one is the only one your start message did not foresee, and it needs a look.** The old note gives 167 px side by side.
I drew the two buttons from their own CSS (scratch: `boxes.mjs`): at 390 px each gives its words 171.5 to 172 px, and
`Einstellungen öffnen` and `Noch mal versuchen` (168.6 px) stand on one line. On a phone 360 px wide both take two lines, whole
inside the button. By the code (`RoomControls.tsx`) `Try again` joins only when the phone would not open its settings; the note in
`room-kit.messages.ts` says "once a trip to Settings changed nothing", which is older than the code. I left that sentence as it was.

## 5. The glossary

**Rows I propose.** I looked each up first. The last three add to a row that is there.

| English | German | Where |
| --- | --- | --- |
| listening (what the microphone does) | in a sentence or a name `Das Mikrofon hört zu`, `Die App hört zu`; on a chip `Mikrofon an`. Never `Hört zu` or `Wartet` alone: an order to several people | room-kit, long-note, mic-latency, sing-room |
| in any octave | `egal in welcher Oktave` | first-note-merc, home-note, home-note-merc |
| a phrase (three notes a phrase) | `pro Phrase` | echo, warm-up |
| the dots (Lip roll); the arch (Ng slides) | `die gepunktete Linie`; `der Bogen` | lip-roll, ng-slides |
| Ear rooms | `Räume fürs Gehör`, 148.5 of 233 px | exercises |
| voice rest; its clock | `die Pause`, `Deine Stimme macht Pause`; `die Uhr` | voice-rest |
| to `Durations`: minutes and seconds in a sentence | `noch 4:59 min`, with the unit, so that no digit stands before a full stop | voice-rest |
| to `Quiet, Home, Noisy`: a setting between two | `{a} bis {b}` | sensitivity-names |
| to `breath; breathe`: a fresh breath | `ein neuer Atemzug` | long-note, lip-roll, ng-slides |

**Rows I think are wrong or too wide**

- `Watch again`: `Noch mal ansehen` is 152.1 px where the card's note gives 148. I wrote `Noch mal sehen` (131.9 px).
- `Skip`: `Auslassen` everywhere. Its two reasons (12 characters of 10 in the Warm-up, and Leap's verb) do not hold for the pill of
  the running demo, where `Überspringen` is what a German knows from any video. I kept `Auslassen`, since the glossary decides.

## 6. One English text, two German ones

Besides these, 19 more are only the plural's forms (`1 Ton`, `3 Töne`).

| English | German | Why |
| --- | --- | --- |
| Warmed up today | `Eingesungen` (`exercises` `warmedUpToday`), `Heute eingesungen` (`warm-up` `warmedUpToday`) | On the pill beside the week's dots `Heute eingesungen` is 110.5 px of 109.1. |
| Together | `Im Duett` (`harmony` `togetherTag`, `togetherName`), `Duett` (`togetherChip`) | The glossary's: the chips say `Wechsel` and `Duett`. |
| Open | `Öffnen` (`sing-options` `open`), `Offen` (`sing-room` `glassStop.open`) | A button, and a stop on a scale. |
| Remove | `Entfernen` (`sing-room` `removeSong`), `Löschen` (`sing-take` `remove`) | The song stays in the library; the take is gone. |
| Listening, inside longer texts | `Mikrofon an` (`sing-room`), `Das Mikrofon hört zu` (`room-kit`, `long-note`), `Die App hört zu` (`mic-latency`) | A chip has no room for a sentence, and the name of the Sing room's chip begins with the chip's words. |

## 7. English messages that German cannot say well as they are cut

- `voice-rest` `startName`, `endName`: `{state}.` puts a full stop behind another message that ends on a time. German had to put
  `min` behind `{time}`, or `4:59.` would end the sentence.
- `sing-take` `takes`: one message for the card's number and for the line. `3 Durchgänge` is wider than the slot, so it is the number
  alone, and the noun moved to the label (`Durchgänge der Sitzung`) and into the line (`Durchgänge: 3`). A key for each would let both
  say it.
- `first-note-help` `needsLead` with `pauseName`, `clearName`, `sureName`: the three headings finish the sentence `Jede Stelle
  braucht:`, so they are in the accusative (`Einen klaren ersten Ton`). As headings of their own they would not be.
- `first-note-songs` `whyNone`, `whySome`: `{lines}` is a message set into a sentence, in the dative. It works because `Phrasen` has
  the same form in both cases.
- `mic-latency` `tooLate`: `{from}` brings its article (`Der Fernseher`), so it works only as the first word of the sentence.
- **Cents are still English in the code, on `main` too**: `formatCents` and `formatCentsValue` (`hud-signals.ts`, `take-summary.ts`) write
  `2 cents`, so the Sing room will say `2 cents zu tief` and `höchstens 12 cents neben dem Ton` until they write `Cent`. It touches
  `sing-room` `pitchWords` and `pill`, and seven lines of `sing-take` (`sentence`, `history`, `rowStats`, `rowSpoken` and their twins).
- `sing-take` `{duration}`: on `main` since #1634 it comes from `formatUnit`, which writes `3 Min.` and `12 Sek.` in German where the
  glossary has `3 min` and `12 s`. No line of mine ends on it, so no full stop is doubled.
- `voice-rest` `endName`: the button shows `Fortsetzen`, and its name for a screen reader does not have the word. The English is the same
  (`Resume`, and "End the break and go back to singing"), so voice control cannot press it by what it shows.

## 8. The eight open questions: every key where their word stands

| Question | Keys |
| --- | --- |
| 1. `B` and `H` | No text of mine says it. Where a `B-Dur` shows: `sing-room` `keyName` (all 13 cases) and every `{note}`. |
| 2. `Zuhause-Ton` | `home-note` `start`, `singSaid`, `keysSaid`, `levelLearning`, `levelProfessional`; `home-note-merc` `introMatch`, `landedHome` |
| 2. `Zuhause`, `nach Hause`, where the word would change with it | `exercises` `homeNoteLine`; `home-note` `home`, `homeWas`, `keySaid` (2), `levelSinger`; `home-note-demo` `turn`, `chord`, `home`; `home-note-merc` `introFeels`, `introKaraoke`, `quickStraight`, `missedHere`, `silentSing`, `allHome`, `mostHome`, `someHome`, `noneLearning` |
| 3. `Feingehör` | none |
| 4. `Einstieg`, `Mittel`, `Profi` | `exercise-level` (3). `Einstieg` is also written out in `noneLearning` of `first-note-merc`, `harmony-merc`, `home-note-merc` and `leap-merc`. A longer word than `Einstieg` needs `leap` `landedAt` and `home-note` `foundAt` measured again. |
| 5. `Durchgang` | `sing-take` `title`, `thisSession`, `sentence`, `sentenceNoRange`, `listTitle`, `empty`, `removeTake`, and `keepWhere` (3, its `ihn` is the `Durchgang`); `sing-room` `coachBody`, `pill` |
| 6. `Fortschritt` | none |
| 7. Leap's three songs | `leap` `songTitle` (3), `songShort` (3) |
| 8. `Kraftfeld` | none |

## What I did not do

Nobody has seen these lines on a screen: the widths are measured in the app's font, and the two pairs of buttons drawn from their
CSS. The rooms with German in them still need a walk, first of all the demo's end card, the result cards of Harmony, Leap and Home
note, and the voice rest's two notices. No permission was denied.
