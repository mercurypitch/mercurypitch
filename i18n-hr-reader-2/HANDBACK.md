# Croatian, part 2 of 5: the singing

Done: all 47 files of the list are written, loaded and committed on `feat/native-v1-i18n-hr-2` (last commit `032636960`). Nothing is pushed, no permission was
denied, and nothing kept me from finishing.

Five things need a decision from you:

1. **`Poslušaj kako ti se pridružuju.`** ("Hear them join you") is the glossary's line and has no subject. I would write
   `Ulazak je na tonu. Poslušaj kako ti se vokal pridružuje.` (section 3, line 1).
2. **`… kad se soba zatvorila`** (four lines) is the glossary's way round "when you left", and no room closes there. I would write `… kad izađeš iz aplikacije` (section 3, line 2).
3. **The two buttons at the end of the Warm-up are cut on a phone 360 px wide**: `Odaberi pjesmu` and `Upjevaj se opet` are the glossary's, measured for 390 px. `Na pjesmu` and
   `Još jednom` would fit (section 3, line 3).
4. **`voice-rest.due`** hands over its second number bare, so Croatian writes `Odmori glas: 5 min.` in the middle of the notice (section 7).
5. **"Listening. Tap to stop"** is `Mikrofon sluša. Dodirni za kraj` in my rooms and `Mikrofon uključen. Dodirni za kraj` in part 1 (`onboarding.listening`). The glossary allows both (section 6).

Nobody has looked at these texts in a browser as they stand on `032636960`. The widths behind the two budgets were measured in Chromium, and all the others
were worked out from the app's own font files.

## 1. Commit, counts, tests

| Commit | |
| --- | --- |
| `e75885f25` | feat(i18n): First note and the Warm-up in Croatian |
| `59fa2d322` | feat(i18n): Long note in Croatian |
| `7ab20ed3a` | feat(i18n): Leap in Croatian |
| `bc496a86f` | feat(i18n): Home note in Croatian |
| `218cfca5b` | feat(i18n): Harmony in Croatian |
| `749ea97ee` | feat(i18n): Lip roll in Croatian |
| `44539809d` | feat(i18n): Ng slides in Croatian |
| `c9eafc29f` | feat(i18n): Echo in Croatian |
| `3ef8460b8` | feat(i18n): The way in to Merc's exercises in Croatian |
| `b9c4f93b9` | feat(i18n): The Sing room and the microphone in Croatian |
| `9043c0db2` | feat(i18n): The room kit and the rooms' pictures in Croatian |
| `f08c6ad47` | feat(i18n): Croatian loads in the singing surfaces |
| `032636960` | fix(i18n): The singing part, read once more in Croatian |

47 surfaces, 791 keys, 1,085 texts (every plural form counted), 47 loaders, 2 modules with a raised budget. Author and committer are aetheris007 on every commit, with no trailers.

`main` has the glossary since #1863 (`64384609f`), word for word the one this branch starts from (`8c07fca18`), with the same list of refused words. `main` has changed none of my files
since, so `git rebase --onto origin/main 8c07fca18` should leave the glossary's old commit behind and take my 13. I have not rebased.

The last lines of the two tests, run on the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  03:06:03
   Duration  3.79s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  03:06:08
   Duration  1.01s
```

## 2. Money, keeping and deleting, time limits, the server, the microphone

No-break spaces are shown as plain ones. Where a text has forms, each stands on a line of its own.

### Money and what comes with Mercury Pitch Cloud

| Key | English | Croatian |
| --- | --- | --- |
| `ear-rooms-cloud.premium` | Premium | Premium |
| `warm-up-cloud.premium` | Warm up with Premium | Upjevaj se uz Premium |
| `warm-up-cloud.freeUsed` | You've used your free warm-up. | Besplatno upjevavanje je iskorišteno. |
| `free-taste-cloud.runs` | one: {n} free run<br>other: {n} free runs | one: {n} besplatan krug<br>few: {n} besplatna kruga<br>other: {n} besplatnih krugova |
| `free-taste-cloud.runsLeft` | one: {n} free run left<br>other: {n} free runs left | one: {n} besplatan krug<br>few: {n} besplatna kruga<br>other: {n} besplatnih krugova |
| `free-taste-cloud.runsUsed` | Free runs used | 0 besplatnih krugova |
| `free-taste-cloud.warmUp` | Your free warm-up | Tvoje besplatno upjevavanje |
| `free-taste-cloud.warmUpUsed` | Free warm-up used | Besplatno upjevavanje je iskorišteno |
| `first-note-songs-cloud.splitFirst` | Split a song in the Karaoke room first | Prvo razdvoji pjesmu na vokal i matricu u sobi Karaoke |
| `first-note-songs-cloud.noSongs` | No songs of your own yet | Još nema tvojih pjesama |
| `first-note-songs-cloud.noSongsLine` | First note plays a song you have split into its voice and its band, and stops where its singer comes in. | „Prvi ton” pušta pjesmu razdvojenu na vokal i matricu, a staje gdje ulazi vokal. |
| `first-note-songs-cloud.stepPick` | Pick a song from Files | Odaberi pjesmu iz datoteka |
| `first-note-songs-cloud.stepSing` | Come in on its first note, here | Ovdje uđi na prvi ton vokala |
| `first-note-songs-cloud.ownSongs` | Sing your own songs | Pjevaj svoje pjesme |
| `first-note-songs.examplesLine` | other: {n} songs that come with the app | one: {n} pjesma dolazi uz aplikaciju<br>few: {n} pjesme dolaze uz aplikaciju<br>other: {n} pjesama dolazi uz aplikaciju |
| `room-pictures.included` | Included | Dolazi uz aplikaciju |
| `room-pictures.line` | karaoke-theatre: Included stage | karaoke-theatre: Pozornica iz aplikacije |
| `room-pictures.notSelected` | That background could not be selected. Try again. | Pozadina se nije promijenila. Pokušaj ponovo. |

Not word for word: `runsLeft` drops "left" and `runsUsed` counts zero runs. Both are the glossary's, for a chip of 23 characters.

### The server, and the voice of a song

| Key | English | Croatian |
| --- | --- | --- |
| `first-note-songs-cloud.stepSplit` | Our servers take the voice out | Naši poslužitelji uklanjaju vokal |
| `first-note-songs.split` | other: {n} split | one: {n} razdvojena pjesma<br>few: {n} razdvojene pjesme<br>other: {n} razdvojenih pjesama |
| `first-note-songs.tooLong` | phone: Left out: too long for this phone to read<br>iPad: Left out: too long for this iPad to read<br>tablet: Left out: too long for this tablet to read | phone: Izostavljeno: pjesma je preduga za analizu na ovom telefonu<br>iPad: Izostavljeno: pjesma je preduga za analizu na ovom iPadu<br>tablet: Izostavljeno: pjesma je preduga za analizu na ovom tabletu |
| `first-note-songs.noVoice` | Left out: there is no voice in it to read | Izostavljeno: nema vokala za analizu |
| `first-note-songs.unreadable` | Could not read this song | Analiza ove pjesme nije uspjela |
| `first-note-songs.whyNoNotes` | We found no notes in its voice to read. | U vokalu ove pjesme nismo našli tonove za analizu. |

### What is kept, and what is deleted

| Key | English | Croatian |
| --- | --- | --- |
| `sing-take.discard` | Discard | Odbaci |
| `sing-take.keep` | Keep | Spremi |
| `sing-take.keepWhere` | phone: Keep stores it on this phone.<br>iPad: Keep stores it on this iPad.<br>tablet: Keep stores it on this tablet. | phone: Ako je spremiš, ostaje na ovom telefonu.<br>iPad: Ako je spremiš, ostaje na ovom iPadu.<br>tablet: Ako je spremiš, ostaje na ovom tabletu. |
| `sing-take.empty` | No takes kept yet. | Još nema spremljenih izvedbi. |
| `sing-take.history` | Against your own history: on {date} you touched {low} to {high} and held within {cents}. | Za usporedbu, tvoja zadnja spremljena izvedba: {date}, od {low} do {high}, odstupanje {cents}. |
| `sing-take.historyNoRange` | Against your own history: on {date} you held within {cents}. | Za usporedbu, tvoja zadnja spremljena izvedba: {date}, odstupanje {cents}. |
| `sing-take.listTitle` | Your takes | Tvoje izvedbe |
| `sing-take.remove` | Remove | Izbriši |
| `sing-take.removeTake` | Remove the take from {when} | Izbriši izvedbu od {when} |
| `sing-room.pickerCaption` | The room is the photograph behind your line. Your choice stays on this device. | Soba je slika iza tvoje linije. Tvoj odabir ostaje na ovom uređaju. |
| `sing-room.removeSong` | Remove | Ukloni |
| `harmony.waysKept` | The room keeps your choice for next time. | Soba pamti tvoj odabir za sljedeći put. |
| `mic-latency.clear` | Clear offset | Ukloni ispravak |
| `mic-latency.cleared` | Microphone latency offset cleared. | Ispravak latencije mikrofona je uklonjen. |
| `mic-latency.clearedOnRoute` | Microphone latency offset cleared for {route}. | Uklonjen je ispravak latencije mikrofona za izlaz {route}. |
| `mic-latency.nothingRecorded` | Nothing was recorded. Check the microphone and try again. | Mikrofon ništa nije čuo. Provjeri ga i pokušaj ponovo. |
| `mic-latency.currentNotOnRoute` | Currently set to {latency} for this input, not yet measured on {route}. A run now keeps one for {route} alone. | Za ovaj ulaz sad vrijedi {latency}. Izlaz zvuka: {route}, još nije izmjereno. Ako sad izmjeriš, nova vrijednost vrijedit će samo za taj izlaz. |
| `mic-latency.tooLate` | airplay: {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner.<br>hdmi: {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Turn on the TV's game mode, if it has one, and try again.<br>bluetooth: {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Use the built-in speaker, or a wired one, instead. | airplay: {from} pušta zvuk oko {seconds} s kasnije. Uz toliko kašnjenje ne može se pjevati, pa nijedna vrijednost nije spremljena. Ako na televizor ide samo zvuk, radije uključi „Zrcaljenje zaslona”: ono šalje sliku zajedno sa zvukom, i to mnogo brže.<br>hdmi: {from} pušta zvuk oko {seconds} s kasnije. Uz toliko kašnjenje ne može se pjevati, pa nijedna vrijednost nije spremljena. Uključi na televizoru način rada za igre, ako ga ima, i pokušaj ponovo.<br>bluetooth: {from} pušta zvuk oko {seconds} s kasnije. Uz toliko kašnjenje ne može se pjevati, pa nijedna vrijednost nije spremljena. Radije koristi ugrađeni zvučnik ili vanjski na kabel. |

Not word for word: `sing-take.history` and `historyNoRange` say `tvoja zadnja spremljena izvedba`, the last *saved* take, since a take that was not kept is not there.

### Time limits, and what stops by itself

| Key | English | Croatian |
| --- | --- | --- |
| `exercises.warmUpLine` | Five stops, about four minutes, then a song. | Pet stanica, oko četiri minute, a onda pjesma. |
| `long-note-demo.twelve` | 12 seconds on the line fill it halfway. | 12 sekundi na liniji puni pola fenjera. |
| `long-note-merc.fullKeepGoing` | 12 seconds, half full. Keep going for the top. | 12 sekundi, pola fenjera. Drži do vrha. |
| `long-note-merc.resultTwelve` | Nice hold. 12 seconds on the note fill it halfway. | Lijep ton. Uz 12 sekundi na tonu fenjer je napola pun. |
| `long-note-merc.resultLonger` | Past 12 seconds on {note}. Hold on longer for the top. | Preko 12 sekundi na {note}. Za vrh drži još dulje. |
| `long-note-merc.resultSteadier` | Past 12 seconds on {note}. A steadier note fills the top. | Preko 12 sekundi na {note}. Stabilniji ton puni i vrh. |
| `long-note-merc.restQuiet` | No voice for a minute, so the mic is off. Tap it to sing. | Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i pjevaj. |
| `long-note-merc.restAgain` | Mic off after a quiet minute. Tap it to go again. | Mikrofon se isključio: minutu te nisam čuo. Dodirni ga i kreni opet. |
| `long-note-merc.leftStopped` | The note stopped when you left. Tap the mic to go again. | Ton je stao kad se soba zatvorila. Dodirni mikrofon i kreni opet. |
| `echo-merc.restOff` | No voice for a minute, so the mic is off. Tap it to sing. | Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i pjevaj. |
| `echo-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | Krug je stao kad se soba zatvorila. Dodirni mikrofon i kreni ispočetka. |
| `lip-roll-merc.restOff` | No sound for a minute, so the mic is off. Tap it to start again. | Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i kreni opet. |
| `lip-roll-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | Krug je stao kad se soba zatvorila. Dodirni mikrofon i kreni ispočetka. |
| `ng-slides-merc.restOff` | No hum for a minute, so the mic is off. Tap it to start again. | Cijelu minutu te nisam čuo, pa se mikrofon isključio. Dodirni ga i kreni opet. |
| `ng-slides-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | Krug je stao kad se soba zatvorila. Dodirni mikrofon i kreni ispočetka. |
| `echo.levelSinger` | Four notes a phrase, in the octave Merc sings. He sings each phrase again once if you ask. | Četiri tona po frazi, u oktavi u kojoj pjeva Merc. Ako zatražiš, svaku frazu otpjeva još jednom. |
| `echo.levelProfessional` | Five quick notes, with less room around each one. No repeats, and your timing counts too. | Pet brzih tonova, s manje prostora oko svakog. Nema ponavljanja, a broji se i ritam. |
| `warm-up.countdown` | other: Next: {name} in {n} seconds. Choose {stay} to wait. | one: Sljedeća stanica: {name}, za {n} sekundu. Odaberi „{stay}” ako želiš pričekati.<br>few: Sljedeća stanica: {name}, za {n} sekunde. Odaberi „{stay}” ako želiš pričekati.<br>other: Sljedeća stanica: {name}, za {n} sekundi. Odaberi „{stay}” ako želiš pričekati. |
| `first-note-songs.lead` | Where the band leads in from. Each run is up to six entries. | Pjesme u kojima te bend vodi do ulaska. Jedan krug ima najviše šest ulazaka. |
| `first-note-help.pauseLine` | The band plays alone for a moment, 1.6 seconds or more, so you can hear where you are. | Bend nakratko svira sam, najmanje 1,6 s, da čuješ gdje si u pjesmi. |
| `first-note-help.few` | other: A song needs at least {n} such places. One sung line after line, with few pauses, is also tried at shorter pauses, 0.6 seconds or more, where its synced lyrics start a line. A song that still has too few sits out: the i beside it in Songs says why. | one: Pjesma treba najmanje {n} takvo mjesto. Ako se fraze nižu gotovo bez pauza, aplikacija provjerava i kraće pauze, od najmanje 0,6 s, tamo gdje u sinkroniziranom tekstu počinje redak. Ako je mjesta i dalje premalo, pjesma se preskače, a gumb „i” uz nju, pod „Pjesme”, kaže zašto.<br>few: Pjesma treba najmanje {n} takva mjesta. Ako se fraze nižu gotovo bez pauza, aplikacija provjerava i kraće pauze, od najmanje 0,6 s, tamo gdje u sinkroniziranom tekstu počinje redak. Ako je mjesta i dalje premalo, pjesma se preskače, a gumb „i” uz nju, pod „Pjesme”, kaže zašto.<br>other: Pjesma treba najmanje {n} takvih mjesta. Ako se fraze nižu gotovo bez pauza, aplikacija provjerava i kraće pauze, od najmanje 0,6 s, tamo gdje u sinkroniziranom tekstu počinje redak. Ako je mjesta i dalje premalo, pjesma se preskače, a gumb „i” uz nju, pod „Pjesme”, kaže zašto. |
| `mic-latency.speakers` | Use speakers, not headphones: the microphone has to hear the clicks. Moderate volume, and stay quiet for the few seconds it runs. | Pusti zvuk na zvučnik, a ne na slušalice: mikrofon mora čuti klikove. Neka glasnoća bude srednja, a tih nekoliko sekundi nemoj pjevati ni govoriti. |
| `voice-rest.due` | other: {n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop. | one: {n} minuta pjevanja. Odmori glas: {rest} min. Brojač kreće kad prestaneš pjevati.<br>few: {n} minute pjevanja. Odmori glas: {rest} min. Brojač kreće kad prestaneš pjevati.<br>other: {n} minuta pjevanja. Odmori glas: {rest} min. Brojač kreće kad prestaneš pjevati. |
| `voice-rest.over` | one: Break over: your voice has had {n} minute off. Ready when you are.<br>other: Break over: your voice has had {n} minutes off. Ready when you are. | one: Odmor je gotov: tvoj glas se odmarao {n} minutu. Nastavi kad god želiš.<br>few: Odmor je gotov: tvoj glas se odmarao {n} minute. Nastavi kad god želiš.<br>other: Odmor je gotov: tvoj glas se odmarao {n} minuta. Nastavi kad god želiš. |
| `voice-rest.singing` | Singing, {time} until a break is due | Pjevanje, još {time} do odmora |
| `voice-rest.resting` | Resting your voice, {time} left | Odmor za glas, još {time} |
| `voice-rest.rest` | Rest | Odmori glas |
| `voice-rest.resume` | Resume | Nastavi |
| `voice-rest.startTip` | other: Start the {n}-minute break now | one: Odmah pokreni odmor od {n} minute<br>few: Odmah pokreni odmor od {n} minute<br>other: Odmah pokreni odmor od {n} minuta |
| `voice-rest.endTip` | End the break and go back to singing | Završi odmor i pjevaj dalje |
| `voice-rest.startName` | other: Rest: start the {n}-minute break now. {state}. | one: Odmori glas: odmah pokreni odmor od {n} minute. {state}.<br>few: Odmori glas: odmah pokreni odmor od {n} minute. {state}.<br>other: Odmori glas: odmah pokreni odmor od {n} minuta. {state}. |
| `voice-rest.endName` | Resume: end the break and go back to singing. {state}. | Nastavi: završi odmor i pjevaj dalje. {state}. |

### The microphone: when it is on, and what it hears

| Key | English | Croatian |
| --- | --- | --- |
| `sing-room.restBody` | The microphone stays off until you tap. | Mikrofon ostaje isključen dok ne dodirneš gumb. |
| `sing-room.primingBody` | Mercury Pitch listens while you sing and draws your pitch on screen. Only you can hear you. | Mercury Pitch te sluša dok pjevaš i na zaslonu crta visinu tvog tona. Nitko drugi te ne čuje. |
| `sing-room.deniedTitle` | The microphone is off, so this is a demo line, not yours. | Mikrofon je isključen, pa ovo nije tvoja linija, nego primjer. |
| `sing-room.deniedBody` | Turn on the microphone in Settings and the line becomes yours. Every room still opens without it. | Uključi mikrofon u postavkama i linija postaje tvoja. Svaka soba se otvara i bez njega. |
| `sing-room.micOff` | Mic off | Mikrofon isključen |
| `sing-room.micListening` | Listening. Tap to mute the microphone | Mikrofon uključen. Dodirni da ga isključiš |
| `sing-room.micOffListen` | Microphone off. Tap to listen again | Mikrofon isključen. Dodirni da ga opet uključiš |
| `sing-room.micOffStart` | Microphone off. Tap to sing a note | Mikrofon isključen. Dodirni i otpjevaj ton |
| `sing-options.micOnArrivalRow` | Microphone: on when the room opens | Mikrofon: uključen čim se soba otvori |
| `sing-options.micOnArrival` | Microphone on when the room opens | Mikrofon uključen čim se soba otvori |
| `room-kit.micWait` | Wait for your turn. Tap to stop | Pričekaj svoj red. Dodirni za kraj |
| `room-kit.micListening` | Listening. Tap to stop | Mikrofon sluša. Dodirni za kraj |
| `room-kit.micResult` | Your result is coming. Tap to stop | Stiže tvoj rezultat. Dodirni za kraj |
| `room-kit.micOff` | Microphone off | Mikrofon isključen |
| `room-kit.micOpening` | Opening the microphone | Uključivanje mikrofona |
| `room-kit.micSettle` | Listening for your note. Tap to stop | Mikrofon čeka tvoj ton. Dodirni za kraj |
| `room-kit.micFailed` | The microphone did not open. Check that no other app is using it, then try again. | Mikrofon se nije uključio. Provjeri koristi li ga neka druga aplikacija, pa pokušaj ponovo. |
| `room-kit.micRefused` | Merc needs the microphone to hear you. Allow it in Settings, then try again. | Merc treba mikrofon da te čuje. Dopusti ga u postavkama, pa pokušaj ponovo. |
| `room-kit.micRefusedSettings` | Merc needs the microphone to hear you. Allow it in Settings. | Merc treba mikrofon da te čuje. Dopusti ga u postavkama. |
| `mic-feedback.micOff` | Your mic is off. Turn it on to be heard and scored while you play along. | Mikrofon je isključen. Uključi ga da te aplikacija čuje i broji čiste tonove dok pjevaš uz melodiju. |
| `mic-feedback.noInput` | Your mic is on, but no usable input is reaching Mercury Pitch. Check the selected input and close other tabs or apps using it. | Mikrofon je uključen, ali do aplikacije Mercury Pitch ne stiže upotrebljiv signal. Provjeri odabrani ulaz i zatvori druge aplikacije ili kartice preglednika koje ga koriste. |
| `mic-feedback.tooQuiet` | Input is too weak for pitch tracking. Move closer, check the input gain, and close other tabs or apps using this mic. | Signal je preslab za praćenje visine tona. Priđi bliže, provjeri ulaznu glasnoću i zatvori druge aplikacije ili kartice preglednika koje koriste ovaj mikrofon. |
| `mic-feedback.nudge` | Your mic is off. Enable it so your practice is heard and scored. You can always toggle it with the mic button. | Mikrofon je isključen. Uključi ga da te aplikacija čuje i broji čiste tonove. Možeš ga uključiti i isključiti kad god želiš, gumbom s mikrofonom. |
| `mic-feedback.enableMic` | Enable mic | Uključi mikrofon |
| `mic-feedback.microphone` | Microphone | Mikrofon |
| `mic-feedback.noisy` | Background noise is triggering false notes. Try the "Noisy" setting, or move somewhere quieter. | Pozadinska buka stvara tonove koje nitko ne pjeva. Probaj postavku „Bučno” ili nađi tiše mjesto. |
| `mic-feedback.noisyStill` | Background noise is still triggering false notes. A quieter spot will score truer. | Pozadinska buka i dalje stvara tonove koje nitko ne pjeva. Na tišem mjestu rezultat će biti točniji. |
| `mic-feedback.openMicSettings` | Open mic settings | Postavke mikrofona |
| `mic-feedback.calibrating` | Calibrating. Stay quiet for a moment… | Mikrofon mjeri buku. Na trenutak nemoj pjevati… |
| `mic-feedback.calibrated` | quiet: Mic sensitivity set to "quiet" (room noise).<br>home: Mic sensitivity set to "home" (room noise).<br>noisy: Mic sensitivity set to "noisy" (room noise). | quiet: Osjetljivost mikrofona: „Tiho” (pozadinska buka).<br>home: Osjetljivost mikrofona: „Kod kuće” (pozadinska buka).<br>noisy: Osjetljivost mikrofona: „Bučno” (pozadinska buka). |
| `mic-latency.noMicrophone` | The microphone could not be opened. Allow microphone access and try again. | Mikrofon se nije uključio. Dopusti pristup mikrofonu i pokušaj ponovo. |
| `harmony.togetherLine` | You sing while he does. Headphones on, so the mic hears only you. | Pjevaš dok pjeva i Merc. Stavi slušalice da mikrofon čuje samo tebe. |
| `long-note.hearAfterTake` | Hear {note} after the take: the mic is listening. | {note} možeš poslušati kad završiš: mikrofon sada sluša. |
| `first-note-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš. |
| `harmony-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš. |
| `home-note-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš. |
| `leap-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | U ovom krugu nisam čuo glas. Dodirni mikrofon kad god želiš. |

## 3. Lines I am not sure of

| | Key | English | Croatian | The other choice | Why I doubt it |
| --- | --- | --- | --- | --- | --- |
| 1 | `first-note-merc.onEar` | You came in on the note. Hear them join you. | Točno na tonu. Poslušaj kako ti se pridružuju. | `Ulazak je na tonu. Poslušaj kako ti se vokal pridružuje.` | This is the glossary's own line (section 8). But `pridružuju` has no subject, so the singer has to guess who joins: the band has just stopped. All four sisters name the voice. The other line takes 3 rows at 320 px, as the English does, and 2 at 360 and 390. |
| 2 | `long-note-merc.leftStopped` | The note stopped when you left. Tap the mic to go again. | Ton je stao kad se soba zatvorila. Dodirni mikrofon i kreni opet. | `Ton staje kad izađeš iz aplikacije. Dodirni mikrofon i kreni opet.` | The glossary's way round `kad si izašao`. No room closes, though: the singer left the app, and the room is still there. The same words stand in Echo, Lip roll and Ng slides (`Krug je stao …`). The other line has the present, so no gender, and takes no more rows at any width. |
| 3 | `warm-up.sing` | Sing a song | Odaberi pjesmu | `Na pjesmu` | The glossary's button. 129.8 px, measured for a phone 390 px wide (137.1 px a button). At 360 px a button has 122.1 px, so the word ends in an ellipsis; `Na pjesmu` is 87.1 px. `warm-up.warmUpAgain`, `Upjevaj se opet` (126.3 px), is cut there too; `Još jednom` is 95.0 px. |
| 4 | `harmony.taskInLine` (above) | a third above | tercu više | `tercu iznad njega` | The glossary has both. `njega` would point at nobody in three of the four sentences it goes into, all for a screen reader. |
| 5 | `leap-merc.landedOn` | Landed on {note}. | Evo te na {note}. | `Uspjelo: {note}.` | `Evo te na C4.` is how someone greets a friend who has arrived. It is warm and short, and has no gender. Is it too playful for a line shown after every second leap? |
| 6 | `leap-merc.someLanded` | Hear each leap's song in your head before you leap. | Prije svakog skoka pusti si njegovu pjesmu u glavi. | `Prije skoka čuj njegovu pjesmu u glavi.` | `pusti si` is what one says of a record, and I like it for a song in the head; the other line is plainer and a row shorter at 320 px. In both, `njegovu` is the leap's. |
| 7 | `home-note-merc.missedClose` | Not quite. This is {note}, where the chords wanted to land. | Ne baš. Ovo je {note}: tu su akordi htjeli završiti. | `Ne baš. Ovo je {note}: tu su akordi htjeli stati.` | `htjeli završiti` is said of people who want to finish. Croatian chords usually `vode` to a note: `Ne baš. Akordi su vodili ovamo, na {note}.` changes the order. |
| 8 | `echo-merc.stepsSharp` | Steps down ran sharp. Let them fall a little further. | Niz ljestvicu su tonovi bili previsoki. Pusti ih da padnu malo niže. | `Niz ljestvicu su tonovi bili previsoki. Otpjevaj svaki malo niže.` | `Pusti ih da padnu` keeps the English picture, yet a tone that `padne` is one that went flat. |
| 9 | `sing-room.restTitle` | Hum. The line is you. | Pjevuši. Ta linija si ti. | `Pjevuši. Ta linija je tvoj glas.` | `Ta linija si ti.` is as bold as the English. Read coldly it is a riddle. |
| 10 | `first-note.yourLine` | Your line | Tvoj redak | `Tvoja fraza` | It stands over a line of the lyrics, so the glossary asks for `redak`. The songs sheet of the same room counts `fraze`, and a singer sings a `fraza`. |
| 11 | `first-note-help.clearLine` | The singer lands on it straight away, with no slide, rasp or growl into it. | Vokal ga uhvati odmah: ne struže, ne reži i ne klizi do njega. | `Vokal ga uhvati odmah, čisto i bez klizanja.` | `ne struže, ne reži` are my words for rasp and growl; the glossary has none. `reži` is also what a dog does. |
| 12 | `long-note-merc.lockHold` | On {note}. Hold it there. | To je {note}. Drži ga tu. | `Na tonu si: {note}. Drži ga.` | `To je {note}` may be heard as the name of the note, and not as "you are on it". |
| 13 | `echo-merc.otherLanded` | That was {sung}. I sang {target}. | Čuo sam {sung}. Ja sam otpjevao {target}. | `To je bio {sung}. Ja sam otpjevao {target}.` | `Čuo sam` is softer and names no fault. |
| 14 | `home-note-merc.quickEar` | Your ear knew that one. | Tvoj sluh je znao gdje je dom. | `Tvoj sluh je to znao.` | "Your ear knew that one." I said what it knew, since `to` has nothing to stand for. |
| 15 | `ng-slides-merc.introSing` | Hum ng, like the end of sing. Slide up and back. | Pjevaj na „ng”, kao n u „tango”. Klizi do vrha i natrag. | `Pjevaj dugo n iz riječi „tango”.` | The glossary's own example, in fewer words. Croatian has this sound only before a `g` or a `k`, so everyone says it and nobody knows it. |
| 16 | `ng-slides-demo.jump` | Jumping note to note leaves gaps. | Kad skačeš s tona na ton, ostaju praznine. | `ostaju rupe` | `praznine` is a bookish word, `rupe` the spoken one, and a little rough. |
| 17 | `long-note-demo.fills` | Stay on the line and it keeps filling. | Ostani na liniji i fenjer se puni dalje. | `Ostani na liniji i punit će se dalje.` | I named the lantern: `se puni` alone has no subject. |
| 18 | `glide.litLine` | {pct}% lit | Svjetlo: {pct} % | `Upaljeno: {pct} %` | `Upaljeno` agrees with nothing on the screen, and `Svjetlo` can be read as brightness. |
| 19 | `voice-rest.singing` | Singing, {time} until a break is due | Pjevanje, još {time} do odmora | `Još {time} do odmora` | The tip starts with a noun, `Pjevanje`, because `Pjevaš` would not be true while the microphone is closed (section 8). |
| 20 | `mic-feedback.noisy` | Background noise is triggering false notes. Try the "Noisy" setting, or move somewhere quieter. | Pozadinska buka stvara tonove koje nitko ne pjeva. Probaj postavku „Bučno” ili nađi tiše mjesto. | `stvara lažne tonove` | "False notes" are tones nobody sings; `lažni ton` could mean a wrong one. |

## 4. Budgets raised

Both were measured in Chromium with the app's own Inter, and both rows wrap on a narrower phone.

| File | Key | From | To | The text | Its width | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/harmony/harmony.messages.ts` | `notesAbove`, `notesAway` | 35 | 37 | `Čisti tonovi u terci: 18 od 18` | 235.9 px, and 243.7 px as `28 od 30` | 260.4 px at 390 px (Inter 600, 18 px); two rows at 360 px and below |
| `src/features/home-note/home-note.messages.ts` | `foundAt` | 35 | 36 | `Pronađeni tonaliteti, razina Osnovno` | 243.7 px | 256.7 px at 390 px (Inter 600, 14 px) |

Tight, within their budgets:

| Key | Text | Width | The slot |
| --- | --- | --- | --- |
| `sing-room.glassStop` (focused) | `Prigušena` | 60 to 62.5 px | 58.7 px (`7ch`), so the number beside it moves by up to 4 px |
| `voice-rest.rest` | `Odmori glas` | 67.1 px | the note says 63.6 px; the pill grows with it to about 187 px |
| `room-pictures.selected` | `Odabrana` | 46.7 px | "Selected" is 41.8 px |
| `sing-take.range` | `C♯3 do F♯4` | 136.2 px | 143 px |
| `sing-take.rowStats` | `{duration} · {range} · odstupanje: {cents}` | two rows at 360 px | wraps |
| `warm-up.next` | `Dalje: {name}` beside `Preskoči` | cut at 360 and 320 px for the longest names | an ellipsis, as in English |
| `sensitivity-names.between` | `Između {a} i {b}` | cut at half the row | the English is cut there too |

## 5. The glossary

### Rows I followed and would change

- **"when you left"** (`kad se soba zatvorila`): section 3, line 2.
- **"Hear them join you"** (`Poslušaj kako ti se pridružuju.`): section 3, line 1.
- **"Sing a song", "Warm up again"** at the end of the Warm-up (`Odaberi pjesmu`, `Upjevaj se opet`): measured for 390 px only, and cut at 360 px. Every sister text is 118.9 px or less there, though
  "Warm up again" itself is 123.0 px.
- **Row 4.6, "The first start"** has `podigni ih malo` and `spusti ih malo`, against sections 4.2 and 8 (`Otpjevaj ga malo više`: `Podigni ton` is said to someone who shouts). Echo has
  `Otpjevaj ga malo više`; part 1 has `podigni ih` and `spusti ih` in `onboarding.nearlyFlat` and `nearlySharp`.

### Rows I could not keep

- **"a third above (his line)"**, `tercu iznad njega`: in three of Harmony's four sentences for a screen reader `njega` points at nobody (`Zadatak: pjevati tercu iznad njega`). I wrote
  `tercu više`, `tercu niže`, from the glossary's own table by room in section 8.
- **Two ways out from `HARD.md`.** `{name}, gotovo` for a finished stop of the Warm-up: the glossary's `stanica gotova` stands there. `Pjesma ima {lines}, a …` for "Of its {lines}": turned round to `Od {lines} samo {n} ima jasan ulazak`, so `first-note-songs.lines` is in the genitive in all three forms and may stand
  only after `od`.

### Rows to add

| English | Croatian | Where |
| --- | --- | --- |
| rasp, growl (into a note) | `strugati`, `režati`: `ne struže, ne reži` | `first-note-help.clearLine`, `first-note-songs` |
| a touch (flat, sharp) | `za nijansu` | Echo |
| jumps up; steps down (in a phrase) | `skokovi prema gore`; `niz ljestvicu` | Echo |
| the chords lean on it; the band settles on it | `akordi se oslanjaju na njega`; `bend se vraća kući` | Home note |
| Smooth slide | `Glatka sirena` | Ng slides |
| Stay here | `Ostani ovdje` | the Warm-up |
| Sing from (which songs) | `Odabir pjesama` | First note |
| Explore the rooms | `Razgledaj sobe` | the Sing room |
| watchmaker's workshop, risers, music stand, warm glass (an amplifier's valves), practice room | `urarnica`, `praktikabli`, `notni stalak`, `cijevno pojačalo`, `vježbaonica` | the rooms' pictures |
| blue hour (a caption) | `svjetlo plavog sata`, since `plavi sat` alone is a blue clock | the rooms' pictures |
| Opening the microphone (a wait) | `Uključivanje mikrofona` | every room; the same as in part 1 |

## 6. One English text, two Croatian ones

Beside plural forms and no-break spaces:

| English | Croatian | Why |
| --- | --- | --- |
| Skip | `Preskoči primjer` (over a demo), `Preskoči` (an item of a session, a stop of the Warm-up) | The glossary's: in Leap `Preskoči` has the room's own root, and over a demo it has to say what is skipped. |
| {onNote} of {n} on the note | `Na tonu: …` on the screen, `Ulasci na tonu: …` to a screen reader | The slot on the screen is narrow, and a heading above it names the entries. |
| Your songs | `Tvoje` (one of three choices under a heading), `Tvoje pjesme` (a heading) | Room for a third of a row. |
| Again | `Još jednom` (every room), `Ponovi` (one stop of the Warm-up) | The glossary's: `Upjevaj se opet` starts the whole Warm-up over. |
| Open | `Otvori` (a button), `Puna` (the clearest step of the background's glass) | The second agrees with `pozadina`, as do `Prigušena`, `Blaga` and `Jasna`. |
| Remove | `Ukloni` (a melody leaves the room and stays in the library), `Izbriši` (a take is gone) | The glossary's difference between leaving and deleting. |
| the voices' names | a capital alone, lower case in a list | `formatList` puts them in the middle of a sentence. |
| Lip roll | `Usne` (the Warm-up's narrow stop), `Vibracija usana` everywhere else | The glossary's short name. |

Against part 1, read as it stands on `feat/native-v1-i18n-hr-1` (34 English texts in common). Three waits and counts of mine now follow it: `Uključivanje mikrofona` twice, and
`{n} pjesma je spremna`. Beside the ones in the table, two differences are left: "Clear" (`Jasna` is a glass, `Izbriši` a button), and this one:

- **Listening. Tap to stop**: `Mikrofon sluša. Dodirni za kraj` (`room-kit.micListening`, `long-note.holdListening`) and `Mikrofon uključen. Dodirni za kraj` (`onboarding.listening`). The
  glossary has `Mikrofon sluša` in a sentence and `Mikrofon uključen` on a chip or under the mic. If you want one, `Mikrofon uključen` is the one that also fits a chip.

## 7. Messages that are cut wrong for Croatian

| Key | What is wrong | What the code would have to do |
| --- | --- | --- |
| `voice-rest.due` | `{rest}` is a bare number, and the form follows `{n}` alone, so "for 5 minutes" cannot have its ending. It says `Odmori glas: 5 min.` | `src/stores/practice-timer-store.ts:114`: hand over the rest as a text of its own, with its own forms. |
| `harmony.taskInLine` | One value goes into four sentences, twice after an infinitive or an order and twice into a list. It works, since all four take the accusative. | `src/features/harmony/HarmonyRoom.tsx:120`, `:318`, `:320` and `HarmonyResult.tsx:59`: a message a sentence, with `above` and `below` as its forms. |
| `leap.size` | One value opens a row, with a capital, and also stands inside a sentence. Croatian puts it first; in `lampSaid` and `singSaid` it follows a colon and keeps its capital (`… onda skoči: Kvinta gore.`). Only a screen reader says those two, so nobody sees it. | `src/features/leap/leap-rules.ts:137`: a second message for the middle of a sentence, as `leapInLine` is one for `leap`. |
| `mic-latency.setOnRoute`, `clearedOnRoute`, `currentOnRoute`, `currentNotOnRoute` | Bluetooth, AirPlay and HDMI go into the middle of a sentence as names, where Croatian needs an ending or a noun before them. A noun stands before each. | Nothing has to change (`src/stores/mic-latency-store.ts:109`, `src/features/mic-feedback/MicLatencyWizard.tsx:221`, `:377`, `:389`). Other languages with cases will need the same noun. |
| `first-note-songs.lines` | A count that goes into `whyNone` and `whySome`. It is in the genitive, so it may stand only after `od`. | `src/features/first-note/first-note-left-out.ts:96`: nothing now; a new use needs a message of its own. |

## 8. English lines that are not true of the screen

I followed the English unless the last column says otherwise.

| Key | English | What the screen does | Croatian |
| --- | --- | --- | --- |
| `leap-merc.allLanded`, `home-note-merc.allHome`, `harmony-merc.allHarmony` | "… try the next level." | Also said at Professional, which is the last (`leap-run.ts:179`, `home-note-run.ts:128`, `harmony-run.ts:173`). | the same |
| `leap-merc.someLanded` | "Hear each leap's song in your head before you leap." | At Professional no song is named (`leap-rules.ts:97`). | the same |
| `first-note-merc.introEntry` | "The line shows once you do." | At Professional it shows when the tone is landed, not when one comes in (`first-note-rules.ts:103`). | the same |
| `long-note-merc.againTwo` | "Round two. Breathe in first." | May be said before the third round, or the tenth (`long-note/merc-lines.ts:190`). | `Još jednom. Prvo udahni.`, which is always true |
| `*-merc.leftStopped` | "… stopped when you left." | The singer left the app, and the room stays (`room-life.ts`, `useLongNoteController.ts:622`). | `kad se soba zatvorila`, which is less true (section 3, line 2) |
| `voice-rest.due` | "Rest your voice for 5." | A number without its unit. | `5 min` |
| `voice-rest.singing` | "Singing, 12:00 until a break is due" | The same words while nobody sings and the microphone is closed (`PracticeTimerPill.tsx:29`). | a noun, `Pjevanje` |
| `sing-room.primingTitle` | "Hear your voice as a line" | One sees it. | `Tvoj glas postaje linija` |
| `harmony.startTogether`, `harmony-merc.introTogether` | "you sing it with him", "we sing it together" | The singer sings a third above or below, so not the same line. | `pjevaš s njim`, `pjevamo zajedno`, without "it" |
| `warm-up.sing` | The note over it: "Open the song on top." | The button opens the Sing room's list of songs (`apps/mercurypitch/src/shell/WarmUpScreen.tsx:50`). | `Odaberi pjesmu` |
