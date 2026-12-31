# Croatian, part 3 of 5: the Ear Lab. Hand-back

Done: all 66 files of the list are written, loaded, tested and committed on `feat/native-v1-i18n-hr-3`, last commit `9842c52ad`. Nothing is pushed by me, no permission was denied, and nothing kept me from finishing.

I have not seen these texts in a browser. The widths were worked out from the app's own font files (with the second file, latin-ext, so `č ć đ š ž` count as they are drawn).

Four things are yours to decide:

1. **A Span reading has no noun** (`5 u nizu`, `5 u nizu, napamet`), because one word has to follow 2 to 16 and Croatian has `3 tona` but `5 tonova`. A plural with `{n}` would give `5 tonova` (section 7, line 1).
2. **`Samo dalje`** answers "End the run?". It is the glossary's row. Part 1 found `Ne, nastavi` for the question that asks to skip. If the app should have one of the two, it is `merc-lines.keepGoing` (section 3, line 14).
3. **The Desk's row** says `u miksu pjesme`, not "your songs": a phone's build without Cloud plays an example song there (section 8, line 1).
4. **"The Grid is pure listening. Pulse and The Chart want your taps."** leaves out Drift and Subdivide. The Croatian says it of all five (section 8, line 2).

## 1. Commit, counts, tests

| Commit |  |
| --- | --- |
| `4f8426e59` | feat(i18n): The Ear Lab's drills in Croatian (33 files) |
| `94ffc566d` | fix(i18n): The Ear Lab names what was asked for as the singing rooms do, in Croatian |
| `ee8d43790` | feat(i18n): Merc's side of the Ear Lab in Croatian (10 files) |
| `26bae8e59` | feat(i18n): The Ear Lab's instruments in Croatian (15 files) |
| `e2fdc8907` | feat(i18n): The Ear Lab's names, units and path in Croatian (8 files) |
| `ca07a4327` | feat(i18n): Croatian loads in the Ear Lab (66 loaders, 4 budgets) |
| `f7a3af67c` | fix(i18n): The second reading of Croatian's Ear Lab |
| `9842c52ad` | fix(i18n): Two lines of Croatian's Ear Lab that hold in every build |

66 surfaces, 887 keys, 1,557 texts (every plural form counted), 66 loaders, 3 modules with raised budgets. Author and committer are aetheris007 on every commit, with no trailers. The branch stands on `64384609f`; I have not rebased it. `src/lib/ear/quiz-offer.messages.ts` is not in my list and has no Croatian from me.

The last lines of the two tests, on the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  04:07:10
   Duration  2.95s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  04:07:13
   Duration  870ms
```

## 2. Money, keeping and deleting, time limits, the server

No line of this part names a price, a subscription, a deletion or a server. What it says of time, of what is kept, and of the device stands here; no-break spaces are shown as plain ones.

### How long a thing takes

| Key | English | Croatian |
| --- | --- | --- |
| `threshold-drill.practiceSub` | about a minute | oko jedne minute |
| `threshold-drill.calibrationSub` | about 50 questions | oko 50 pitanja |
| `threshold-drill.ritualSub` | about 50 questions · marks the glass | oko 50 pitanja · ostavlja crtu |
| `bench.ahead` | {n} of {total} · about 3 min | {n} od {total} · oko 3 min |
| `merc-lines.staircasesLine` | About 50 questions, about three minutes | Oko 50 pitanja, oko tri minute |
| `report.noSealLine` | The mercury moves only when a calibration says so: about 50 questions, about three minutes. | Živa se pomiče samo kad to kaže kalibracija: oko 50 pitanja, oko tri minute. |
| `plate.calibrateName` | Calibrate: a sealed run, about 50 questions | Kalibriraj: zapečaćen krug, oko 50 pitanja |
| `headline.nothingNext` | Two minutes on Hairline is a first reading. | Jedan krug vježbe „Za dlaku” daje ti prvo očitanje. |
| `day-done.remind` | Remind me tomorrow at 8:30 | Podsjeti me sutra u 8:30 |

### What is kept, and what is not

| Key | English | Croatian |
| --- | --- | --- |
| `merc-lines.nothingKept` | Nothing from this run is kept, and Today stays as it was. | Ništa iz ovog kruga se ne sprema, a kartica „Danas” ostaje kakva je bila. |
| `merc-lines.nothingKeptYet` | Nothing kept. Start again when you like. | Ništa nije spremljeno. Kreni opet kad god želiš. |
| `merc-lines.stopLine` | Nothing is kept until the end. The glass stays unmarked. | Do kraja se ništa ne sprema. Stupac ostaje bez oznake. |
| `merc-lines.stopLineAt` | Nothing is kept until the end. The glass stays at {index}. | Do kraja se ništa ne sprema. Crta na {index} ostaje gdje je. |
| `merc-lines.answersKept` | Your answers so far are kept. | Dosadašnji odgovori ostaju. |
| `merc-lines.waiting.kept` | I'll wait. Nothing was lost. | Čekam te. Ništa nije izgubljeno. |
| `merc-lines.waiting.pair` | I'll wait. This pair plays again from the start. | Čekam te. Ovaj par čuješ opet, od početka. |
| `merc-lines.sealedSmallPrint` | Practice moves the faint line. This mark stays until you calibrate again. | Vježbanje pomiče blijedu crtu. Ova ostaje do sljedeće kalibracije. |
| `threshold-drill.stoppedTracks` | Stopped before the tracks could finish. A calibration only counts when all three run to the end, so nothing was marked. | Krug je prekinut prije kraja. Kalibracija vrijedi tek kad sve tri trake dođu do kraja, pa na stupcu nema nove crte. |
| `threshold-drill.stoppedStaircase` | Stopped before the staircase turned. Nothing to read yet, and nothing marked. | Krug je prekinut prije nego što su stepenice promijenile smjer. Još nema očitanja ni nove crte. |
| `threshold-drill.ritualNote` | No hints, no retries, no adaptation beyond the staircase itself. Stopping it marks nothing. | Bez pomoći i bez druge prilike. Samo se stepenice prilagođavaju tvojim odgovorima. Ako kalibraciju prekineš, ne ostavlja crtu. |
| `plate.stoppedEarly` | Stopped before the first answer. Nothing marked. | Krug je prekinut prije prvog odgovora. Ništa nije zabilježeno. |
| `home-drill.skipped` | No clear take. That was {degree}. Round skipped, rating untouched. | Nisam čuo jasan ton. Traženi stupanj je {degree}. Pitanje se preskače, a rejting se ne mijenja. |
| `merc-lines.untouched` | Nothing rated: {drill} rating stays {rating} | Rejting ostaje isti: {drill}, {rating} |
| `subsets.ratingApart` | Rated on their own: your {drill} rating stays as it is. | Imaju zaseban rejting, a onaj u vježbi „{drill}” ostaje isti. |
| `room.roomNote` | The room is visual only. It never changes a sound or a reading, and your choice stays on this device. | Soba je samo slika: nikad ne mijenja ni zvuk ni očitanje, a tvoj odabir ostaje na ovom uređaju. |

### The connection, the songs, the notifications, the microphone

| Key | English | Croatian |
| --- | --- | --- |
| `song-reading.unreachable` | The song could not be loaded. Check your connection, then open this page again. | Pjesma se nije učitala. Provjeri vezu i ponovo otvori ovu stranicu. |
| `song-reading.noStems` | This song has no vocal and instrumental stems yet. | Ova pjesma još nije razdvojena na vokal i matricu. |
| `song-reading.unreadable` | The song could not be read. | Analiza ove pjesme nije uspjela. |
| `lab-cloud.noSongs` | No songs yet. Import one in the Karaoke room and its page appears here. | Još nema pjesama. Uvezi jednu u sobi Karaoke i ovdje će se pojaviti njezina stranica. |
| `desk-view.note` | Every trial is a slice of the source rendered through the fault under test, on this device, with nothing prerecorded. The desk reads on its own plate. | Svako pitanje je isječak izvorne pjesme s promjenom koju treba čuti. Nastaje na ovom uređaju, bez ičega unaprijed snimljenog. Mikseta ima svoja očitanja. |
| `desk-view.failed` | The desk could not render its source. | Priprema miksa nije uspjela. |
| `day-done.reminder` | Today's three are waiting in the Ear Lab. | Današnje tri vježbe čekaju te u sobi Ear Lab. |
| `day-done.refused` | Notifications are off for Mercury Pitch in Settings. | Obavijesti za Mercury Pitch isključene su u postavkama. |
| `day-done.unavailable` | This device can't show reminders from Mercury Pitch. | Ovaj uređaj ne može prikazivati podsjetnike aplikacije Mercury Pitch. |
| `day-done.failed` | The reminders couldn't be set. Try again. | Podsjetnici nisu postavljeni. Pokušaj ponovo. |
| `mic-refused.refused` | The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping. | Mikrofon je isključen za Mercury Pitch, pa se ništa nije pokrenulo. Uključi ga u postavkama i kreni ispočetka ili odgovaraj na tipkama. |
| `phrase-answer.waitingNote` | the mic opens after the phrase | mikrofon se uključuje kad fraza utihne |
| `home-drill.micWaiting` | Waiting for the microphone… | Uključivanje mikrofona… |
| `merc-lines.onSpeaker` | Resume plays through the speaker; headphones give a truer reading. | „Nastavi” pušta zvuk na zvučnik; sa slušalicama je očitanje vjernije. |
| `merc-lines.stopCause.headphones` | Headphones disconnected | Slušalice više nisu povezane |
| `merc-lines.stopCause.route` | The sound moved to another output | Zvuk je prešao na drugi izlaz |
| `merc-lines.stopCause.away` | Mercury Pitch went to the background | Mercury Pitch je bio u pozadini |
| `merc-lines.stopCause.interrupted` | Another sound took over | Uključio se drugi zvuk |

## 3. Lines I am not sure of

The first ten are the ones I would have a second reader look at.

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `drills.shortNotes` | notes | u nizu | `tona`, `tonova` | The figure before it is 2 to 16. `U nizu` is right after each, but it leaves out what is in a row. The same word stands in `1 promašaj, na 6 u nizu`. |
| `drills.unitNotesHeld` | notes held | u nizu, napamet | the glossary's `zapamćenih tonova` | Under the number, and in Merc's line behind it: `5 u nizu, napamet. Prvo očitanje.` After 2, 3 and 4 the glossary's words would be a mistake. |
| `drills.unitCents` | cents | ¢ razlike | `centi`, `centi razlike` | `9,4 centi` and `9,4 centa` are both said and both sound wrong to somebody; the sign has no ending. So with `ms odstupanja`, `% tempa`, `dB pojačanja`. |
| `wild-drills.basslineAnswer` | The root moved from {numeral}. To which degree? | Temeljni ton se pomaknuo od {numeral} do kojeg stupnja? | `Temeljni ton bio je {numeral}. Na koji se stupanj pomaknuo?` | The two sentences are plainer, but a numeral before a full stop reads as "the first". So it is one spoken question. |
| `merc-lines.read.worse` | {reading}. One run is weather; the trend is what counts. | {reading}. Jedan krug govori malo, važan je trend. | `Jedan krug je kao vrijeme` (the weather) | `Vrijeme` is also the time, so the picture would not be seen. The thought stays, the weather goes. |
| `desk.faultInLine.box` | Box | kutijast zvuk | the glossary's `zvuk kao iz kutije` | It stands behind `zvuči kao`: `Mutno: dvaput zvuči kao zvuk kao iz kutije.` In the long line after a miss the glossary's words stand. |
| `pull-drill.aloneLeaning.first` | The first, {leaning} | Prvi ton, jer {leaning} | `Prvi ton: {leaning}` | With the names of the degrees it reads `Prvi ton, jer Ti teži prema Do′`, and `Ti` is also "you". |
| `report.mapOf.items` | what you answer as what | što ti kako zvuči | `što zamjenjuješ` | Said as one says it. On paper it looks bare. |
| `chart-drill.setLineWithout.3/15` | Only three of the fifteen charts this time, none with {values}. | Ovaj put samo tri od petnaest taktova, a u njima se ne pojavljuju {values}. | `…, bez {values}` | `Bez` asks for a genitive, and the list comes in the nominative (section 7). |
| `merc-lines.turnsIn.2` | You are two turns in. | Stepenice su dosad dvaput promijenile smjer. | `Iza tebe su dva obrata.` | The other counts of this sheet begin `Iza tebe`. `Obrat` alone, with no staircase named, says little; the summary under the plate has it (`{n} obrata`). |
| `identification-drill.ratingSource` | {drill} rating | Rejting: {drill} | the glossary's `Rejting u vježbi „{drill}”` | Home hands over its faculty's name, `Funkcija`, and that is no drill (section 7). |
| `home-drill.rightOff.sharp` | Yes. {degree}, {cents}¢ sharp. | Točno. {degree}, {cents} ¢ previsoko. | `Da. {degree}, …` | `Točno` is "right" and also "exactly", and `previsoko` follows it. The glossary has `Točno.` for every right answer. |
| `stack-drill.description` | One chord, roved root. Name its quality. Color hearing starts here: major and minor first, then the qualities that take years by accident and weeks on purpose. | Jedan akord, svaki put na drugom temeljnom tonu. Imenuj njegovu vrstu. Ovdje počinje sluh za boju akorda: prvo dur i mol, a zatim vrste koje se slučajno nauče za nekoliko godina, a namjerno za nekoliko tjedana. |  | The joke of "by accident … on purpose": `koje se slučajno nauče za nekoliko godina, a namjerno za nekoliko tjedana`. |
| `merc-lines.keepGoing` | Keep going | Samo dalje | part 1's `Ne, nastavi` | The glossary's row. The question over it is `Završiti krug?`, beside `Završi krug`. |
| `merc-lines.glassMarked` | The glass is marked: {index}. | Na {index} stoji nova crta. | `Nova crta na stupcu: {index}.` | A figure before a full stop reads as "the 640th". |
| `merc-lines.marksLine` | This seals where you are now. | Pečat pokazuje gdje si sada. | `Ovim se zapečaćuje gdje si sada.` | The seal is the subject, and the verb is a plain one. |
| `merc-lines.untouched` | Nothing rated: {drill} rating stays {rating} | Rejting ostaje isti: {drill}, {rating} | `Bez rejtinga: „{drill}” ostaje na {rating}` |  |
| `merc-lines.slipped.2` | {expected} slipped to {answered} twice. | {expected}: dvaput zvuči kao {answered}. | `{expected} ti je dvaput zvučalo kao {answered}.` | The past would need the gender of the sound that was asked. The present does not. |
| `report.mixUps` | What your ear mixes up | Što ti se miješa | `Što tvoj sluh zamjenjuje` | `Miješa ti se` is what one says; the list under it has the glossary's `zamjene`. |
| `pulse-drill.measures` | {faculty} · rhythm | {faculty} · takt po sluhu | `{faculty} · ritam` | The faculty is `Ritam` already: `Ritam · takt po sluhu`. |
| `stage.useTap` | Use Tap instead | Radije na tipke | `Odgovori na tipkama` | Beside the refused microphone. `Radije` is "I would rather". |
| `phrase-answer.sing` | Sing or play it back at your own pace, then take a breath. | Otpjevaj je ili odsviraj svojim tempom pa udahni. | `… pa zastani na trenutak.` | The breath is the English's, and it is what closes the answer. |
| `rhythm-drills.noTake` | No take. The bar came and went untapped. | Nijedan udarac. Takt je prošao prazan. | `Nijedan udarac. Takt je ostao prazan.` |  |
| `station-sheet.takeVoice.more` | {drills} take your voice. | Može i na mikrofon: {drills}. | `Na mikrofon: {drills}.` |  |
| `bench.nextMilestone` | Next milestone: {orb}. {note} | Sljedeće svjetlo: {orb}. {note} | `Sljedeća postaja na stazi` | The path has lamps (`svjetla`), and a milestone is one of them. `Postaja` is a station of the bench. |
| `path.sealed.function` | Function sealed | Funkcija zapečaćena | `Zapečaćeno: Funkcija` | It has to agree with each station, so it is five texts. |
| `path.regulation` | Thirty days of regulation | Trideset dana ugađanja | `Trideset dana vježbanja` | `Ugađanje` is the glossary's for "regulation", a piano's. |
| `subsets.ratingApart` | Rated on their own: your {drill} rating stays as it is. | Imaju zaseban rejting, a onaj u vježbi „{drill}” ostaje isti. | `Boduju se zasebno: …` |  |
| `lit-rhythm.atRest` | A bar of rhythm, nothing played yet | Takt ritma, još nije počeo | `Ritam, jedan takt` | Spoken only. `Takt ritma` for "a bar of rhythm". |
| `lit-field-book.read` | Read: {key} | Analizirana: {key} | `Analiza gotova: {key}` | Feminine, of `pjesma`, which is not beside it. |

## 4. Budgets raised

| File | Key | From | To | Text | Width, and the slot's |
| --- | --- | --- | --- | --- | --- |
| `src/features/ear-lab/merc/stations.messages.ts` | `lowerIsFiner` | 22 | 23 | `manji broj, finiji sluh` | 123.3 of 144 px |
| `src/features/ear-lab/merc/stations.messages.ts` | `higherIsStronger` | 22 | 25 | `veći broj, sigurniji sluh` | 138.7 of 144 px |
| `src/lib/ear/drills.messages.ts` | `gravity` | 9 | 11 | `Gravitacija` | 82.5 of 87.4 px, beside `2000 · glas 2000` |
| `src/lib/ear/desk.messages.ts` | `bandWord` | 13 | 14 | `visoke sredine` | the line `+24,0 dB · visoke sredine` 183.0 of 298 px; on Color's pad 89.9 of 104 px |

Each has its line in the note over `BUDGETS`. The tightest that fit without a raise: `Pumpanje` 57.2 of 60 px under its strip and 96.6 of 104 on its pad, `m. sekunda` 71.8 of 77.5, `pet ravnomjernih klikova` 140.4 of 147 (24 of 24 characters).

## 5. The glossary

### Rows I could not keep

| Row | It says | Why not |
| --- | --- | --- |
| held (a phrase) | `zapamćenih tonova` under the number | Wrong after 2, 3 and 4 (`3 zapamćena tona`), and the drill begins at 3. I wrote `u nizu, napamet`. |
| box, in a line | `zvuk kao iz kutije` | Good after `To je …`, not after `zvuči kao …`. There it is `kutijast zvuk`. |
| rating | `Rejting u vježbi „Skok”` | On a plate the name can be a faculty's. I wrote `Rejting: Skok`, and with a lesson's set `Rejting: Skok, ovaj izbor`. In a sentence of a "?" sheet the row stands (`rejting vježbe „Gravitacija”`). |

### Widths that are too small

Part 1 has found the reason (the ruler drew `č ć đ š ž` in another font). In the rows of the Ear Lab: `Četvrti` 66.4 of 70.9 px (the glossary has 64.7), `veći broj, sigurniji sluh` 138.7 of 144 (137.0), `Bilježnica` on the card 59.4 of 98 (57.9). All fit.

### Rows to add

| English | Croatian | Why, and where |
| --- | --- | --- |
| mix up (two sounds) | `ti se miješa`, `ti se miješaju`: `Koji ti se zvukovi miješaju`; one of them, `zamjena` | The ear does it, so nobody is blamed. |
| X slips to Y | `„Kvarta” ti najčešće zvuči kao kvinta.`; with a count, `Kvarta: dvaput zvuči kao kvinta.` | In the present: no gender. |
| sealed at {index}; up {by} since {date} | `Na {index} je prvi pečat.`; `Za {by} više nego {date}.` | `{date}` is a genitive, as it is: `nego 3. prosinca`. |
| last time (a month, a reading) | `Prošli put: {index} ({month}).`; the first of all, `Prvi put: …` | `U {month}` would need another case. |
| milestone, orb (of the Ear Path) | `svjetlo` (n): `Sljedeće svjetlo: {orb}.`, `Prvo svjetlo je upaljeno: {orb}.` |  |
| Merc waits (the sound was cut off) | `Čekam te. Ovaj par čuješ opet, od početka.` |  |
| your answers so far are kept | `Dosadašnji odgovori ostaju.` | `Spremljeni` would promise a thing that ending the run then takes back. |
| three tracks, shuffled | `Tri mjerenja, s izmiješanim pitanjima` |  |
| notes in a row (Span) | `u nizu` | See above. |
| a round of a rhythm drill | `ritam` in Pulse, `takt` in The Chart | `Iza tebe su dva ritma.`, `Iza tebe su dva takta.` |

Part 1's new rows of 31 December (`f3beb86b8`) change nothing here. I have checked each against this part.

## 6. One English text, two Croatian ones

Forms of a count are left out. The whole list, by key, is at the end of `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr-3/side-by-side.md`.

| English | Croatian | Why |
| --- | --- | --- |
| Sealed | `Zapečaćena kalibracija` (over a run); `Zapečaćen` (the Index) | It agrees with what it is said of. |
| practice | `vježbanje` (a station's card); `vježba` (the day's close) | The glossary's: the close has less room. On the plate `Vježbanje`. |
| Listening | `Slušaj` (the drill room); `Mikrofon uključen` (Home's microphone) | In the first a sound plays for the singer, in the second the microphone is on. Parts 1 and 2 have the second. |
| Tap | `Na tipke` (how to answer); `Kuckaj` (the drum) | Pads to press, a rhythm to tap. |
| Color | `Boja zvuka` (the station); `Boja` (the Desk's drill) | The glossary's names. |
| Drift | `Tempo` (the drill); `Promjena tempa` (the caption over its size) |  |
| Chart | `Iz nota` (the drill's rating); `Zapis` (the row of written notes) |  |
| Yours | `Ti` (the row); `Ti si na redu` (it is your turn) |  |
| Soft | `Blaga` (the room behind); `Meki` (the click) | Gender. Part 2 has `Blaga` too. |
| root | `niži ton` (Leap's dial); `temeljni` (Stack's discs) | An interval has a lower tone, a chord a root. |
| Major, Minor, … | `Durski` (a pad); `durski akord` (in a sentence) | Part 2's `Dur` is a key. |
| Minor 2nd, … | `m. sekunda` (a pad); `mala sekunda` (in a sentence) | The pad has 77.5 px. |
| Mud, Box, … | `Mutno` (a pad); `mutan zvuk` (in a sentence) | The glossary's. |
| Mud: a build-up around 250 Hz, … | `Mutno (previše energije oko 250 Hz)`; `mutan zvuk, previše energije oko 250 Hz` | The first stands behind a colon of the plate, so it can have none. |

Shared with the other parts, and not the same there:

| English | Here | There | Why |
| --- | --- | --- | --- |
| Keep going | `Samo dalje` | 1: `Ne, nastavi` | Section 3, line 14. |
| Time | `Ritam` (the station) | 1: `Vrijeme` (the crash screen) | There it is a clock. |
| Home | `Dom` (the drill) | 2: `Kod kuće` (the microphone's setting) |  |
| Up, Down | `Gore`, `Dolje` (the direction) | 4: `Povećaj`, `Smanji` |  |
| All | `Sve` (of the time) | 4: `Sve pjesme` |  |
| Octave | `oktava` | 2: `Oktava` | All the intervals of Leap's pads are in small letters, as `m. sekunda` is. |
| {from} to {to} | `od {from} do {to}` (a root that moves) | 4: `{from}-{to}` (a range of keys) |  |

Parts 1, 2 and 4 share 49 English texts with this one. 26 are word for word the same here (`Zatvori`, `Gotovo`, `Dalje`, `Nastavi`, `Ne sada`, `Poslušaj opet`, `Tvoje pjesme`, `Još nema pjesama`, `Još nije analizirana`, `Tonalitet`, `Vidljivost pozadine`, `{note}-dur`), 10 differ in the capital letter alone (the intervals), and 13 in the words: those of this table, and `Soft`, `Listening` and `Major` of the one above.

## 7. Messages that are cut so that Croatian cannot say them well

| Message | What is the matter | What the code would have to do |
| --- | --- | --- |
| `drills.shortNotes`, `drills.unitNotesHeld` | One word follows every number: `3 tona`, `5 tonova`. | `src/features/ear-lab/SpanDrill.tsx:195, 273, 274`, `src/lib/ear/drills.ts:180, 183`: a plural with `{n}` for "{n} notes", and under the big number a plural's word alone, chosen by the same number. |
| `drills.unitCents`, `unitCentsDetune`, `unitMilliseconds`, `unitTempo`, `unitBoost`, `desk.unitShelf` | The same word stands alone under the number and behind it in Merc's line, mostly after a decimal, where no form is right for every number. | `src/features/ear-lab/merc/merc-lines.ts:541`: use the plate's short unit there (`withUnit(args.shown, args.unitShort.trim())`), as lines 407 and 500 do. Then the unit under the number could be a word again. |
| `chart-drill.setLineWithout` | `{values}` is a list in the nominative, the one of `asks`. `Bez` needs a genitive. | `src/features/ear-lab/ChartDrill.tsx:102 to 105`: a second list, in a `select` of its own. |
| `identification-drill.ratingSource` | `{drill}` is a drill's name everywhere but in Home, where it is the faculty's. | `src/features/ear-lab/HomeDrill.tsx:326 to 333`: a message of Home's own for its rating, as its voice rating has. |
| `lit-staircase.threeTracks` | Code joins the readings with a comma, and Croatian decimals have one: `A 9,4 ¢, B 8,1 ¢, C 10,2 ¢`. | `src/features/ear-lab/merc/lit/LitStaircase.tsx:204`: join with a semicolon, or with `Intl.ListFormat`. |

## 8. English lines that are not true of what the screen does

| Key | English | What is the matter |
| --- | --- | --- |
| `station-sheet.task.desk-colour` | The mixing desk, on your songs | In a phone's build without Cloud the Desk plays an example song, and the line on top of the same sheet says so. The Croatian is true in both: `Čuti promjene u miksu pjesme`. The sisters say "your songs". |
| `station-sheet.line.time` | The Grid is pure listening. Pulse and The Chart want your taps. | Drift and Subdivide are pure listening too. The Croatian: `U vježbama „Puls” i „Iz nota” kuckaš. U ostalima samo slušaš.` |
| `headline.nothingNext` | Two minutes on Hairline is a first reading. | The button of a practice run says "about a minute" (`threshold-drill.practiceSub`). The Croatian names one run and no time. |
| `day-done.merc` | Three readings in. Same time tomorrow? | A drill of the day can leave no reading (its row then says "done"). The Croatian says the same as the English. |

Drawn nowhere today: `identification-drill.answered.tapped` and `.sang` (their note says so), `chart-drill.setLineWithoutMany`.
