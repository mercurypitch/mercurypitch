# Croatian, part 4 of 5: Karaoke, the Piano and Guitar rooms, Mercury Pitch Cloud. Hand-back

Done: all 33 files of the list are written, loaded, tested and committed on `feat/native-v1-i18n-hr-4`, last commit `fb4588ddb`. Nothing is pushed, no permission was denied, and nothing kept me from finishing.

I have not seen these texts in a browser. The widths were worked out from the app's own font files, with the second file (latin-ext), so `č ć đ š ž` count as they are drawn.

Five things are yours to decide:

1. **The terms over the button that subscribes** (`cloud-offer.terms`) follow the glossary and name no noun: `Obnavlja se svaki mjesec dok je ne otkažeš.` On a device without an account they stand right under `… za 1 besplatnu pjesmu mjesečno`, so `je` can be heard as that song. I would write `Pretplata se obnavlja svaki mjesec dok je ne otkažeš u postavkama, kad god želiš.` It fits (section 5, first row).
2. **The option "The next song by itself"** (`karaoke-room.pinned`, `play-next`) is `Sljedeća pjesma`, as in the glossary. On its own that reads as a button that skips to the next song. The option puts the switch for autoplay beside the gear. `Automatska reprodukcija` says so, and fits (section 5).
3. **A bend beside a guitar string** (`guitar-3d.semitones`) is a bare figure, as in the glossary. A guitarist reads `3,0` beside a string as whole tones. It needs a message of its own (section 7).
4. **"Nothing is streamed or downloaded."** (`karaoke-guide.nothingStreamed`) is `Ništa se ne preuzima s interneta.`, as in the glossary. The streaming is not said (section 5).
5. **"Subscribed, renews on {day}"** also seems to stand for a subscription that was cancelled and runs to the end of its paid month. That is a question about the English and the server, not about the Croatian (section 8, line 1).

## 1. The commit, the counts, the tests

| Commit |  |
| --- | --- |
| `29b950249` | feat(i18n): The Karaoke stage and room in Croatian |
| `9603538a8` | feat(i18n): The Karaoke studio, its playlists, the finder and the lyrics in Croatian |
| `95fd4f2bf` | feat(i18n): Mercury Pitch Cloud in Croatian |
| `ece11e2fa` | feat(i18n): The Piano and Guitar rooms and their song picker in Croatian |
| `92d5332a9` | feat(i18n): The guitar in 3D, the sheet music and the key of a song in Croatian |
| `ad94a29fe` | feat(i18n): Croatian loads in the singing surfaces |
| `b9348784c` | fix(i18n): The singing part, read once more in Croatian |
| `fb4588ddb` | fix(i18n): The empty group's line says no more than the English, in Croatian |

33 surfaces, 919 keys, 1150 texts (every form counted), 33 loaders, 2 modules with a raised budget. Author and committer are aetheris007 on every commit, with no trailers. The branch stands on `64384609f`; no file of mine has changed on `main` since, as this repository last fetched it, and it merges there without a conflict. I have not rebased it.

The four files of the website (`guitar-modes`, `guitar-room`, `guitar-tools`, `practice-view`) have no Croatian and no loader, as the start message says.

The last lines of the two tests, on the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  04:22:41
   Duration  3.33s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  04:22:45
   Duration  1.10s
```

Every text side by side with its English: `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr-4/side-by-side.md` (its third column is headed "Spanish", and holds the Croatian).

## 2. Money, subscriptions, deleting, time limits, the server

All texts of the seven Cloud files stand here, then the lines of the other files about deleting, keeping, sending and the internet. No-break spaces are shown as plain ones. Where a text has forms, what they share is written once and what differs stands in square brackets, in the order named after the key.

### The offer (the sheet that subscribes): `cloud-offer`

| Key | English | Croatian |
| --- | --- | --- |
| `notNow` | Not now | Ne sada |
| `title` | Sing your own songs | Pjevaj svoje pjesme |
| `roomTitle` | Keep training with Merc | Vježbaj dalje, Merc vodi |
| `roomRuns` (one, more) | You've had your free [run / runs] of {room}. | Besplatni [krug je iskorišten / krugovi su iskorišteni]: {room}. |
| `roomWarmUp` | You've had your free warm-up. | Besplatno upjevavanje je iskorišteno. |
| `roomOpens` | Every Merc room, as often as you like, and your own songs to sing. | S pretplatom vježbaš u svim sobama koje vodi Merc, koliko god želiš, i pjevaš svoje pjesme. |
| `pickFromFiles` | Pick a song from Files | Odaberi pjesmu iz datoteka |
| `pickFromDevice` (phone, iPad, tablet) | Pick a song from your [phone / iPad / tablet] | Odaberi pjesmu s [telefona / iPada / tableta] |
| `pickDetail` | MP3, M4A, WAV or FLAC, up to 12 minutes | MP3, M4A, WAV ili FLAC, do 12 minuta |
| `split` | Our servers take the voice out | Naši poslužitelji uklanjaju vokal |
| `splitDetail` | Keep it as a quiet guide, or switch it off | Ostavi ga kao tihi oslonac ili ga isključi |
| `sing` (phone, iPad, tablet) | Sing it on this [phone / iPad / tablet] | Otpjevaj je na ovom [telefonu / iPadu / tabletu] |
| `singDetail` | Saved here. Plays offline. | Ostaje ovdje i svira bez interneta |
| `staysFree` | The Sing room, the Ear Lab drills and the example songs are free without a subscription. | Soba Pjevanje, vježbe u sobi Ear Lab i ogledne pjesme besplatne su i bez pretplate. |
| `carryOver` (one, few, other) | Unused songs carry over, up to {n} | Neiskorištene se prenose, najviše {n} |
| `perMonth` | a month | mjesečno |
| `askingPrice` | Asking the store for the price | Učitavanje cijene |
| `retry` | Retry | Ponovo |
| `waiting` (store, appStore, googlePlay) | Waiting for [the store / the App Store / Google Play] to confirm… | Čeka se potvrda [trgovine… / trgovine App Store… / trgovine Google Play…] |
| `stillWaiting` (store, appStore, googlePlay) | Still waiting for [the store / the App Store / Google Play]. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Još se čeka potvrda [trgovine / trgovine App Store / trgovine Google Play]. Uz sporu vezu to traje dulje, a tvoje pjesme stižu čim trgovina potvrdi kupnju. |
| `notAvailable` | Subscriptions are not available yet. | Pretplate još nisu dostupne. |
| `priceFailed` | The price could not be loaded. Check the connection and try again. | Cijena se nije učitala. Provjeri vezu i pokušaj ponovo. |
| `offline` | You're offline. Connect to the internet, then try again. | Nema interneta. Poveži se pa pokušaj ponovo. |
| `heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Već imaš pretplatu, na drugom računu. Dodirni „Obnovi kupnje” da je prebaciš ovamo. |
| `pending` | The purchase is waiting for approval. The songs arrive once it is approved. | Kupnja čeka odobrenje. Pjesme stižu kad kupnja bude odobrena. |
| `purchaseFailed` | The store could not complete the purchase. Try again in a moment. | Trgovina nije potvrdila kupnju. Pokušaj ponovo za koji trenutak. |
| `subscribe` | Subscribe | Pretplati se |
| `subscribing` | Subscribing… | Kupnja u tijeku… |
| `freeAccount` | Sign up and confirm your email for 1 free song a month | Izradi račun i potvrdi adresu e-pošte za 1 besplatnu pjesmu mjesečno |
| `terms` | Renews every month until you cancel. Cancel any time in Settings. | Obnavlja se svaki mjesec dok je ne otkažeš. To možeš kad god želiš, u postavkama. |
| `restorePurchase` | Restore purchase | Obnovi kupnje |
| `restoring` | Restoring… | Obnavljanje… |
| `termsLink` | Terms | Uvjeti |
| `privacyLink` | Privacy | Privatnost |
| `subscribed` | You're subscribed | Pretplata je aktivna |
| `close` | Close | Zatvori |
| `songsHere` (one, few, other) | {n} songs a month are yours. | Sad imaš {n} [pjesmu / pjesme / pjesama] mjesečno. |
| `songsComing` | Your songs are on their way. They arrive in a moment. | Tvoje pjesme su na putu. Stižu za koji trenutak. |
| `songsLate` | Your songs arrive within a few minutes. | Tvoje pjesme stižu u roku od nekoliko minuta. |
| `keepWithAccount` (phone, iPad, tablet) | With an account you keep your subscription on a new [phone / iPad / tablet], and the songs you have left. | Ako izradiš račun ili se prijaviš, pretplatu i neiskorištene pjesme zadržavaš i na novom [telefonu / iPadu / tabletu]. |
| `signIn` | Sign in | Prijavi se |
| `later` | Later | Kasnije |
| `done` | Done | Gotovo |

### The songs that are left, the status, restoring: `karaoke-songs-cloud`

| Key | English | Croatian |
| --- | --- | --- |
| `perMonth` (one, few, other) | {n} songs a month | {n} [pjesma / pjesme / pjesama] mjesečno |
| `chipOfMonth` (one, few, other) | {n} of {total} songs left | Još {n} od {total} pjesama |
| `chip` (one, few, other) | {n} [song / songs] left | Ostala je {n} pjesma / Ostale su {n} pjesme / Ostalo je {n} pjesama |
| `chipFree` | Your free song this month | 1 besplatna pjesma ovaj mjesec |
| `importWithCloud` (phone, iPad, tablet) | Any song from Files. Our server separates the voice from the music, and the song then lives on this [phone / iPad / tablet]. Part of the subscription. | Bilo koja pjesma iz datoteka. Naš poslužitelj razdvaja vokal i matricu, a pjesma zatim ostaje na ovom [telefonu / iPadu / tabletu]. Uključeno u pretplatu. |
| `importFiles` | Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes. | Pjesme iz datoteka: MP3, M4A, WAV ili FLAC, do 12 minuta. |
| `usesOfMonth` (one, few, other) | Uses {n} of your {total} songs this month. | Iskoristit ćeš {n} od {total} pjesama za ovaj mjesec. |
| `uses` (one, few, other) | Uses {n} of your songs. | Iskoristit ćeš {n} od svojih pjesama. |
| `leftAfter` (one, few, other) | {n} left after this. | Nakon toga [ostaje {n} pjesma / ostaju {n} pjesme / ostaje {n} pjesama]. |
| `collectOne` (phone, iPad, tablet) | Open Mercury Pitch within about a day to save it to this [phone / iPad / tablet]. | Otvori Mercury Pitch u roku od 24 sata da se pjesma preuzme na ovaj [telefon / iPad / tablet]. |
| `collectMore` (phone, iPad, tablet) | Open Mercury Pitch within about a day to save them to this [phone / iPad / tablet]. | Otvori Mercury Pitch u roku od 24 sata da se pjesme preuzmu na ovaj [telefon / iPad / tablet]. |
| `rowOfMonth` | Songs this month | Ovaj mjesec |
| `rowOfMonthLeft` (one, few, other) | {n} of {total} left | Još {n} od {total} pjesama |
| `row` | Songs | Pjesme |
| `rowLeft` (one, few, other) | {n} left | [Ostala je / Ostale su / Ostalo je] {n} |
| `rowNone` | None left | Nema više pjesama |
| `usedUp` (one, few, other) | You've used all your songs this month. {n} more next month. | Sve pjesme za ovaj mjesec su iskorištene. Sljedeći mjesec [stiže {n} nova / stižu {n} nove / stiže {n} novih]. |
| `usedUpUntil` (one, few, other) | You've used all your songs this month. {n} more on {day}. | Sve pjesme za ovaj mjesec su iskorištene. {day} [stiže {n} nova / stižu {n} nove / stiže {n} novih]. |
| `nextFree` | Your next free song comes on {day}. | Sljedeća besplatna pjesma stiže {day}. |
| `confirmEmail` | Confirm your email for 1 free song a month. | Potvrdi adresu e-pošte za 1 besplatnu pjesmu mjesečno. |
| `notSubscribed` | Not subscribed | Bez pretplate |
| `subscribed` | Subscribed | Pretplata je aktivna |
| `renews` | Subscribed, renews on {day} | Obnavlja se {day} |
| `restored` | Your Mercury Pitch Cloud subscription is restored. | Kupnje su obnovljene i tvoja pretplata Mercury Pitch Cloud je aktivna. |
| `nothingToRestore` | No Mercury Pitch Cloud subscription was found to restore. | Nije pronađena nijedna pretplata Mercury Pitch Cloud. |
| `purchasesUnavailable` | Purchases are not available yet. | Kupnja još nije dostupna. |
| `restoreFailed` | The store could not restore purchases. Try again in a moment. | Trgovina nije obnovila kupnje. Pokušaj ponovo za koji trenutak. |
| `carried` | Your Mercury Pitch Cloud subscription is on this account now. | Tvoja pretplata Mercury Pitch Cloud sad je na ovom računu. |

### The question before a song is sent: `karaoke-import-cloud`

| Key | English | Croatian |
| --- | --- | --- |
| `importSong` | Import a song | Uvezi pjesmu |
| `separateOne` | Separate this song? | Razdvojiti ovu pjesmu? |
| `separateMore` (one, few, other) | Separate {n} songs? | Razdvojiti {n} [pjesmu / pjesme / pjesama]? |
| `sends` (one, more) | Sends: this song to our server, which splits it into voice and music. / Sends: these songs to our server, which splits them into voice and music. | Ova pjesma će se poslati na naš poslužitelj, koji će je razdvojiti na vokal i matricu. / Ove pjesme će se poslati na naš poslužitelj, koji će ih razdvojiti na vokal i matricu. |
| `keepOpenOne` (halfMinute, minute) | Keep Mercury Pitch open while it is sent, about half a minute. / Keep Mercury Pitch open while it is sent, about a minute. | Ostavi Mercury Pitch na zaslonu dok se pjesma šalje, oko [pola / jedne] minute. |
| `keepOpenMore` (halfMinute, minute) | Keep Mercury Pitch open while they are sent, about half a minute. / Keep Mercury Pitch open while they are sent, about a minute. | Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko [pola / jedne] minute. |
| `keepOpenMinutes` (one, few, other) | Keep Mercury Pitch open while they are sent, about {n} minutes. | Ostavi Mercury Pitch na zaslonu dok se pjesme šalju, oko {n} [minute / minute / minuta]. |
| `carriesOn` | The separating carries on if you leave. | Nakon toga se razdvajanje nastavlja i kad izađeš iz aplikacije. |
| `leftOut` | Left out: {title}. {why}. | Izostavljeno: „{title}”. {why}. |
| `noneLeft` | No songs left for it | Nije ostalo dovoljno pjesama |
| `separate` | Separate | Razdvoji |
| `cancel` | Cancel | Odustani |
| `usedUp` | No songs left this month | Ovaj mjesec nema više pjesama |
| `stillPlay` (phone, iPad, tablet) | The songs you imported stay on this [phone / iPad / tablet] and still play. | Uvezene pjesme ostaju na ovom [telefonu / iPadu / tabletu] i možeš ih i dalje pjevati. |
| `ok` | OK | U redu |

### The songs on their way, and what went wrong: `karaoke-queue-cloud`

| Key | English | Croatian |
| --- | --- | --- |
| `empty` | This file is empty | Ova datoteka je prazna |
| `emptyText` | Choose {title} again from Files. Nothing was used. | Ponovo odaberi pjesmu „{title}” iz datoteka. Nijedna pjesma nije iskorištena. |
| `notASong` | This file cannot be separated | Ova datoteka se ne može razdvojiti |
| `notASongText` | Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used. | Pjesma može biti u formatu MP3, M4A, WAV ili FLAC. Datoteka „{title}” nije ni u jednom od njih. Nijedna pjesma nije iskorištena. |
| `tooBig` | This song is too big | Ova pjesma je prevelika |
| `tooBigText` | Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used. | Razdvojiti se mogu pjesme do 50 MB. Pjesma „{title}” ima {mb} MB. Nijedna pjesma nije iskorištena. |
| `tooLong` | This song is too long | Ova pjesma je preduga |
| `tooLongText` | Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used. | Razdvojiti se mogu pjesme do 12 minuta. Pjesma „{title}” traje {length}. Nijedna pjesma nije iskorištena. |
| `noRoom` (phone, iPad, tablet) | Not enough space on this [phone / iPad / tablet] | Nema dovoljno prostora na ovom [telefonu / iPadu / tabletu] |
| `noRoomText` | Free up about {mb} MB and try again. Nothing was used. | Oslobodi oko {mb} MB i pokušaj ponovo. Nijedna pjesma nije iskorištena. |
| `noRoomForCopyText` | Free up some space and try again. Nothing was used. | Oslobodi malo prostora i pokušaj ponovo. Nijedna pjesma nije iskorištena. |
| `onItsWay` | {title} is already on its way | Pjesma „{title}” je već na putu |
| `onItsWayText` | It is in your songs as soon as it is ready. Nothing was used. | Čim bude spremna, pojavit će se na popisu „Tvoje pjesme”. Nijedna pjesma nije iskorištena. |
| `alreadyYours` | {title} is already in your songs | Pjesma „{title}” je već među tvojim pjesmama |
| `alreadyYoursText` | Nothing was used. | Nijedna pjesma nije iskorištena. |
| `queueFull` | The queue is full | Red je pun |
| `queueFullText` | Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | U redu može čekati najviše 15 pjesama. Ovu uvezi kad neke od njih budu spremne. Nijedna pjesma nije iskorištena. |
| `waitingTurn` | Waiting to be sent | Čeka slanje |
| `waitingNetwork` (phone, iPad, tablet) | Waiting for a connection. It is sent when the [phone / iPad / tablet] is back online. | Čeka vezu. Pjesma će se poslati čim se [telefon / iPad / tablet] opet poveže s internetom. |
| `waitingSongs` | Waiting for your songs to come back | Čeka dok se pjesme ne obnove |
| `waitingSubscribe` | Waiting: subscribe to continue | Čeka: pretplati se za nastavak |
| `sending` | Sending · {percent} | Slanje · {percent} |
| `sendingAgain` | Sending again · {percent} | Ponovno slanje · {percent} |
| `sendingAgainClosed` | Sending again · {percent}. The app closed before it finished. | Ponovno slanje · {percent}. Aplikacija se zatvorila prije nego što je pjesma poslana. |
| `busy` | The studio is busy. Trying again in a minute. | Naš poslužitelj je zauzet. Aplikacija će pokušati ponovo za minutu. |
| `queued` | Waiting for a studio slot | Čeka na red na našem poslužitelju |
| `separating` | Separating · {percent} | Razdvajanje · {percent} |
| `saving` (phone, iPad, tablet) | Saving to this [phone / iPad / tablet] | Preuzimanje na ovaj [telefon / iPad / tablet] |
| `notSeparated` | This song could not be separated. It was given back. | Ova pjesma se nije mogla razdvojiti. Ne ubraja se u iskorištene. |
| `expired` (phone, iPad, tablet) | This song expired on the server before it reached your [phone / iPad / tablet]. | Rok za ovu pjesmu na našem poslužitelju istekao je prije nego što je stigla na tvoj [telefon / iPad / tablet]. |
| `storageFull` (phone, iPad, tablet) | Not enough space on this [phone / iPad / tablet]. Free up about 20 MB. | Nema dovoljno prostora na ovom [telefonu / iPadu / tabletu]. Oslobodi oko 20 MB. |
| `notSaved` (phone, iPad, tablet) | The song could not be saved to this [phone / iPad / tablet]. | Pjesma nije spremljena na ovaj [telefon / iPad / tablet]. |
| `notSent` | This song could not be sent. Nothing was used. | Ova pjesma nije poslana. Nijedna pjesma nije iskorištena. |
| `copyGone` (phone, iPad, tablet) | The copy of this song on this [phone / iPad / tablet] is gone. Choose it again from Files. | Kopije ove pjesme više nema na ovom [telefonu / iPadu / tabletu]. Ponovo odaberi pjesmu iz datoteka. |
| `againUses` | Separating it again uses a song. | Ako je ponovo razdvojiš, iskoristit ćeš još 1 pjesmu. |
| `againFree` | The server keeps it for about a day, and trying again uses no song. | Naš poslužitelj čuva pjesmu oko 24 sata. Ako pokušaš ponovo, nećeš iskoristiti nijednu pjesmu. |
| `separateAgain` | Separate again | Razdvoji ponovo |
| `askSupport` | Ask support | Piši nam |
| `tryAgain` | Try again | Pokušaj ponovo |
| `subscribe` | Subscribe | Pretplati se |
| `remove` | Remove | Izbriši |
| `keepOpen` | Keep Mercury Pitch open until {title} is sent. | Ostavi Mercury Pitch na zaslonu dok se pjesma „{title}” ne pošalje. |
| `ready` | {title} is ready to sing. | Pjesma „{title}” je spremna. |
| `open` | Open | Otvori |
| `newSong` | New | Nova pjesma |
| `untitled` | Untitled song | Bez naslova |

### The room and its guide, with Cloud: `karaoke-room-cloud`

| Key | English | Croatian |
| --- | --- | --- |
| `separating` (one, few, other) | Separating {n} | {n} na putu |
| `importsAppear` | Songs you import appear here. | Ovdje se pojavljuju pjesme koje uvezeš. |
| `onServer` | The server still has it, and downloading it again uses no song. | Još je na našem poslužitelju. Ako je ponovo preuzmeš, nećeš iskoristiti nijednu pjesmu. |
| `downloadAgain` | Download again | Preuzmi ponovo |
| `importAgain` | Remove it, then import it again from Files. Separating it again uses a song. | Ukloni je pa je ponovo uvezi iz datoteka. Ako je ponovo razdvojiš, iskoristit ćeš još 1 pjesmu. |
| `importInstead` | Import a song instead | Ili uvezi pjesmu |
| `turnsSong` | It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | U sobi Karaoke pjevaš {song}. Vokal i matrica se razdvajaju na dvije trake, pa možeš isključiti izvorni vokal i zadržati bend. Aplikacija uspoređuje tvoje tonove s pravom melodijom i daje ti rezultat. |
| `songFile` | a song file you own | pjesmu iz vlastite datoteke |
| `bringYourOwn` | Bring your own MP3, M4A, WAV or FLAC | Donesi svoj MP3, M4A, WAV ili FLAC |
| `nothingStreamed` | Nothing is streamed or downloaded for you. | Mercury Pitch ne pušta glazbu s interneta niti je preuzima za tebe. |
| `youSupply` | You supply the audio, and our server separates it. | Pjesme donosiš ti, a naš poslužitelj ih razdvaja. |
| `addSong` | Add a song | Dodaj pjesmu |
| `importSong` | Import a song | Uvezi pjesmu |
| `tapImport` | Tap Import a song | Dodirni „Uvezi pjesmu” |
| `tapImportText` | Above the songs here, and in the Karaoke room’s Songs list. | Gumb je iznad pjesama, ovdje i na popisu „Pjesme” u sobi Karaoke. |
| `pickFromFiles` | Pick songs from Files | Odaberi pjesme iz datoteka |
| `pickFromFilesText` | MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate. | MP3, M4A, WAV ili FLAC, svaka do 12 minuta. Prvo vidiš koliko ćeš pjesama iskoristiti, a ništa se ne šalje dok ne dodirneš „Razdvoji”. |
| `tapSeparate` | Tap Separate | Dodirni „Razdvoji” |
| `tapSeparateText` | Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got. | Naš poslužitelj razdvaja svaku pjesmu na vokal i matricu. Dokle je koja stigla, vidiš na popisu „Tvoje pjesme” u sobi Karaoke. |
| `findsYourSong` | {name} finds one of your songs when you sing or hum it. In the studio it’s called {sing}, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room. | {name} pronalazi tvoju pjesmu kad je pjevaš ili pjevušiš. U studiju se zove {sing}, pod „Prikaz” u opcijama koje otvara zupčanik. Poznaje svaku pjesmu koju razdvojiš u studiju, osim ako u postavkama isključiš „Pripremi pjesme za Mercury Sing”. Dok je Mercury Sing otvoren u sobi Karaoke, uči prepoznavati i svaku pjesmu čije su note spremne. |

### A song whose splitting broke off: `karaoke-studio-cloud`

| Key | English | Croatian |
| --- | --- | --- |
| `interrupted` | Interrupted. Please retry. | Prekinuta. Pokušaj ponovo. |
| `looking` | Looking for the original | Traženje izvornika… |
| `lookingText` | It is kept until the song is ready. | Izvornik se čuva dok pjesma ne bude spremna. |
| `kept` | Original song kept | Izvornik je sačuvan |
| `keptText` | Process it again to finish creating karaoke stems. | Obradi pjesmu ponovo i trake za karaoke bit će dovršene. |
| `gone` | The original is gone | Izvornika više nema |
| `goneText` | Delete this card, or import the song again. | Izbriši ovu karticu ili ponovo uvezi pjesmu. |

### The code for the stores' reviewers: `review-access-cloud`

| Key | English | Croatian |
| --- | --- | --- |
| `group` | App review | Pregled aplikacije |
| `row` | Review access | Pristup za pregled aplikacije |
| `rowNote` | For Google Play's reviewers | Samo za tim koji pregledava aplikaciju za Google Play |
| `code` | Review code | Pristupni kod |
| `redeem` | Redeem | Iskoristi kod |
| `checking` | Checking… | Provjera… |
| `granted` (one, few, other) | {n} [song is / songs are] yours. | Dobivaš {n} [pjesmu / pjesme / pjesama]. |
| `already` | This account has its review songs already. | Ovaj račun je već dobio pjesme za pregled aplikacije. |
| `wrongCode` | That code is not right. | To nije pravi kod. |
| `tooManyTries` | Too many tries. Try again in an hour. | Previše pokušaja. Pokušaj ponovo za sat vremena. |
| `usedUp` | Review access is used up. | Svi računi predviđeni za ovaj kod već su dobili pjesme. |
| `notAvailable` | Review access is not available yet. | Pristup za pregled aplikacije još nije dostupan. |
| `notChecked` | The code could not be checked. Try again. | Kod nije provjeren. Pokušaj ponovo. |
| `noAnswer` | The server could not be reached. Try again. | Mercury Pitch ne odgovara. Pokušaj ponovo. |

### Deleting

| Key | English | Croatian |
| --- | --- | --- |
| `karaoke-studio.deleteAllTip` | Delete all songs | Izbriši sve pjesme |
| `karaoke-studio.deleteAllTitle` | Delete all songs? | Izbrisati sve pjesme? |
| `karaoke-studio.deleteAllText` (phone, iPad, tablet) | Everything you imported leaves this [phone / iPad / tablet]. The example songs stay in the Karaoke room. This cannot be undone. | S ovog [telefona / iPada / tableta] izbrisat će se sve što je uvezeno. Ogledne pjesme ostaju u sobi Karaoke. Ovo se ne može poništiti. |
| `karaoke-studio.deleteAll` | Delete all | Izbriši sve |
| `karaoke-studio.allDeleted` | All songs deleted | Sve pjesme su izbrisane |
| `karaoke-studio.deleteGroup` | Delete group | Izbriši grupu |
| `karaoke-studio.deleteGroupAndSongs` | Delete group and its songs | Izbriši grupu i njezine pjesme |
| `karaoke-studio.deleteGroupTitle` | Delete "{group}"? | Izbrisati grupu „{group}”? |
| `karaoke-studio.emptyGroupGoes` | The empty group will be removed. | Prazna grupa će se izbrisati. |
| `karaoke-studio.groupSongsGo` (one, few, other) | {n} [song and its / songs and their] saved stems will be permanently deleted. | {n} [pjesma i njezine / pjesme i njihove / pjesama i njihove] spremljene trake trajno će se izbrisati. |
| `karaoke-studio.cannotUndo` | This cannot be undone. | Ovo se ne može poništiti. |
| `karaoke-studio.deletingGroup` | Deleting… | Brisanje… |
| `karaoke-studio.groupNotDeleted` | Could not delete the group. Your songs are still available. | Grupa nije izbrisana. Tvoje pjesme su i dalje ovdje. |
| `karaoke-song-card.deleteSong` | Delete this song | Izbriši ovu pjesmu |
| `karaoke-song-card.deleteTitle` | Delete this song? | Izbrisati ovu pjesmu? |
| `karaoke-song-card.deleteText` (phone, iPad, tablet) | It leaves this [phone / iPad / tablet], with everything made from it. This cannot be undone. | S ovog [telefona / iPada / tableta] izbrisat će se pjesma i sve što je iz nje nastalo. Ovo se ne može poništiti. |
| `karaoke-song-card.delete` | Delete | Izbriši |
| `karaoke-song-card.deleted` | Song deleted | Pjesma je izbrisana |
| `karaoke-song-card.notFullyDeleted` | This song did not fully delete: it can come back after a reload. Delete it again. | Pjesma nije izbrisana do kraja: može se vratiti kad ponovo otvoriš aplikaciju. Izbriši je još jednom. |
| `karaoke-song-card.deleteCard` | Delete this card. | Izbriši ovu karticu. |
| `karaoke-song-card.leaveGroup` | Remove from group | Ukloni iz grupe |
| `karaoke-song-card.groupNotLeft` | Could not remove the song from its group. | Pjesma nije uklonjena iz grupe. |
| `karaoke-playlists.delete` | Delete playlist | Izbriši playlistu |
| `karaoke-playlists.deleteTitle` | Delete playlist? | Izbrisati playlistu? |
| `karaoke-playlists.deleteText` | Delete {playlist}? This only removes the playlist. Your songs and recordings stay in the library. | Izbrisati „{playlist}”? Izbrisat će se samo playlista. Tvoje pjesme i snimke ostaju u zbirci. |
| `karaoke-playlists.remove` | Remove | Ukloni |
| `karaoke-room.removeFrom` (phone, iPad, tablet) | Remove from this [phone / iPad / tablet] | Izbriši s ovog [telefona / iPada / tableta] |
| `karaoke-room.remove` | Remove | Ukloni |
| `karaoke-room.gone` (phone, iPad, tablet) | {title} is no longer on this [phone / iPad / tablet]. | Pjesma „{title}” više nije na ovom [telefonu / iPadu / tabletu]. |
| `midi-picker.removeSong` | Remove imported song | Izbriši uvezenu pjesmu |
| `piano-room.songNotRemoved` | {song} could not be removed. Try again. | Pjesma „{song}” nije izbrisana. Pokušaj ponovo. |
| `instrument-rooms.remove` | Remove from the room | Ukloni iz sobe |

### What is kept on the device, and what is not

| Key | English | Croatian |
| --- | --- | --- |
| `karaoke-score.keep` | Keep in Hear Yourself | Spremi u „Poslušaj svoj glas” |
| `karaoke-score.keeping` | Keeping take | Spremanje snimke… |
| `karaoke-score.kept` | Kept in Hear Yourself | Spremljeno u „Poslušaj svoj glas” |
| `karaoke-score.replayHeading` | Private voice history | Tvoje snimke, samo za tebe |
| `karaoke-score.replayPreparing` | Preparing your private microphone replay on this device. | Priprema se snimka tvog glasa, samo za tebe, na ovom uređaju. |
| `karaoke-score.replayReady` | Dry microphone audio is ready. Nothing is saved until you keep it. | Snimka tvog glasa je gotova, bez efekata. Ništa se ne sprema dok je ti ne spremiš. |
| `karaoke-score.replayKeeping` | Keeping this take in Hear Yourself on this device. | Snimka se sprema u „Poslušaj svoj glas”, na ovaj uređaj. |
| `karaoke-score.replayKept` | Kept in Hear Yourself. The song audio was not stored. | Snimka je spremljena u „Poslušaj svoj glas”. Zvuk pjesme nije spremljen. |
| `karaoke-score.replayNotKept` | The take could not be kept. Your temporary replay is still ready. | Snimka nije spremljena. I dalje je tu, ali samo privremeno. |
| `karaoke-score.replayNoSpace` | This device does not have enough local space for the take. | Na ovom uređaju nema dovoljno prostora za snimku. |
| `karaoke-score.replayUnsupported` (phone, iPad, tablet) | Pitch scoring worked, but this [phone / iPad / tablet] cannot prepare an audio replay. | Rezultat vrijedi, ali ovaj [telefon / iPad / tablet] ne može pripremiti snimku za slušanje. |
| `karaoke-score.replayNotStarted` | The microphone replay could not start. Your score still works. | Snimanje tvog glasa nije krenulo. Rezultat se svejedno računa. |
| `karaoke-score.replayEmpty` | Your score is safe, but no replay audio was captured. Check the selected microphone and try again. | Rezultat vrijedi, ali tvoj glas nije snimljen. Provjeri odabrani mikrofon i pokušaj ponovo. |
| `karaoke-score.replayUnreadable` (phone, iPad, tablet) | Your score is safe, but the replay could not be prepared on this [phone / iPad / tablet]. | Rezultat vrijedi, ali snimka se na ovom [telefonu / iPadu / tabletu] nije mogla pripremiti. |
| `karaoke-score.takeKept` | Voice take kept in Hear Yourself on this device. | Snimka tvog glasa je spremljena u „Poslušaj svoj glas”, na ovom uređaju. |
| `karaoke-room.examplesNote` (phone, iPad, tablet) | Part of the app: they play with the [phone / iPad / tablet] offline. | Dio aplikacije: sviraju i kad je [telefon / iPad / tablet] bez interneta. |
| `karaoke-room.lyricsStay` (phone, iPad, tablet) | The lyrics stay on this [phone / iPad / tablet]. | Tekst ostaje na ovom [telefonu / iPadu / tabletu]. |
| `karaoke-room.pickerCaption` (phone, iPad, tablet) | The room is the picture behind your songs. Your choice stays on this [phone / iPad / tablet]. | Soba je slika iza tvojih pjesama. Tvoj odabir ostaje na ovom [telefonu / iPadu / tabletu]. |
| `karaoke-playlists.autoSave` | Changes save automatically | Izmjene se spremaju automatski |
| `karaoke-studio.elsewhere` (one, few, other) | {n} [song / songs] on your other devices | {n} [pjesma / pjesme / pjesama] na tvojim drugim uređajima |
| `karaoke-studio.elsewhereText` (phone, iPad, tablet) | Their audio is not on this [phone / iPad / tablet], so they play only where they were separated. | Njihov zvuk nije na ovom [telefonu / iPadu / tabletu], pa sviraju samo ondje gdje su razdvojene. |
| `karaoke-song-card.compactCopyTip` | Received from another device at travel quality. The full-quality original stays on the device that separated it. | Stigla je s drugog uređaja, u standardnoj kvaliteti. Izvornik u punoj kvaliteti ostaje na uređaju koji ga je razdvojio. |
| `karaoke-song-card.onDevice` | On this device | Na ovom uređaju |
| `karaoke-stage.stemsLost` | Stems could not be loaded. The audio may no longer be on this device. | Trake pjesme se nisu učitale. Možda više nisu na ovom uređaju. |
| `instrument-rooms.sends` (phone, iPad, tablet) | Sends: nothing. The file stays on the [phone / iPad / tablet]. | Ništa se ne šalje. Datoteka ostaje na [telefonu / iPadu / tabletu]. |
| `instrument-rooms.notKept` | No space left to keep {song}. It plays now and is gone afterwards. | Nema više prostora za skladbu „{song}”. Sad je možeš svirati, ali poslije je više neće biti. |
| `piano-room.backingNotSaved` | Backing-track choice changed for this session but could not be saved. Try again. | Novi izbor traka za pratnju zasad vrijedi, ali nije spremljen. Pokušaj ponovo. |
| `midi-picker-status.importFailed` | Import failed: {reason} | Datoteka nije uvezena: {reason} |
| `piano-project-import.invalid` | The imported Piano project failed validation and was not saved. | pjesma nije prošla provjeru, pa nije spremljena. |
| `piano-project-import.noRoom` | The Piano project was not saved because device storage is full. | pjesma nije spremljena jer na uređaju više nema prostora. |
| `piano-project-import.notSaved` | The Piano project could not be saved on this device. | pjesma nije spremljena na ovaj uređaj. |
| `midi-picker-status.trackNotSaved` | Track choice not saved: {reason} | Izbor trake nije spremljen: {reason} |

`piano-project-import` gives the reason after `Datoteka nije uvezena: `, so its three lines begin with a small letter.

### The internet, and what answers from it

| Key | English | Croatian |
| --- | --- | --- |
| `karaoke-guide.nothingStreamed` | Nothing is streamed or downloaded. | Ništa se ne preuzima s interneta. |
| `karaoke-guide.playOffline` | The example songs play offline. | Ogledne pjesme sviraju i bez interneta. |
| `karaoke-stage.downloading` | Downloading | Preuzimanje |
| `karaoke-stage.downloaded` | {loaded} of {total} | {loaded} od {total} |
| `karaoke-stage.updateSystem` | {system} 26 or later streams it: update {system} in Settings, General, Software Update. Or choose another song. | Od verzije {system} 26 pjesma se učitava dok svira. Otvori „Postavke”, „Općenito”, „Ažuriranje softvera” i ažuriraj {system}. Ili odaberi drugu pjesmu. |
| `karaoke-stage.updateWebView` | An updated Android System WebView streams it: update it in Google Play. Or choose another song. | S novijom verzijom aplikacije Android System WebView pjesma se učitava dok svira. Ažuriraj tu aplikaciju u trgovini Google Play. Ili odaberi drugu pjesmu. |
| `lyrics-pick.empty` | LRCLIB has no lyrics for {song}. Pick another version, or add your own. | LRCLIB nema tekst pjesme {song}. Odaberi drugu verziju ili dodaj svoj tekst. |
| `lyrics-pick.instrumental` | LRCLIB lists {song} as instrumental, with no lyrics. Pick another version, or add your own. | LRCLIB kaže da je ovo skladba bez teksta: {song}. Odaberi drugu verziju ili dodaj svoj tekst. |
| `lyrics-pick.unreadable` | LRCLIB sent something that is not lyrics for {song}. Pick another version, or add your own. | LRCLIB je poslao nešto što nije tekst pjesme {song}. Odaberi drugu verziju ili dodaj svoj tekst. |
| `lyrics-pick.http` | LRCLIB could not send the lyrics for {song} (error {status}). Try again in a moment, or pick another version. | LRCLIB nije poslao tekst pjesme {song} (pogreška {status}). Pokušaj ponovo za koji trenutak ili odaberi drugu verziju. |
| `lyrics-pick.timeout` | LRCLIB took too long to answer. Check the connection, then pick the song again. | LRCLIB predugo ne odgovara. Provjeri vezu pa ponovo odaberi pjesmu. |
| `lyrics-pick.offline` | LRCLIB could not be reached. Check the connection, then pick the song again. | LRCLIB nije dostupan. Provjeri vezu pa ponovo odaberi pjesmu. |

## 3. The lines I am not sure of

### The ten I am least sure of

| | Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `cloud-offer.terms` | Renews every month until you cancel. Cancel any time in Settings. | Obnavlja se svaki mjesec dok je ne otkažeš. To možeš kad god želiš, u postavkama. | `Pretplata se obnavlja svaki mjesec dok je ne otkažeš u postavkama, kad god želiš.` | MONEY. The glossary's line has no noun. On a device without an account it stands right under `… za 1 besplatnu pjesmu mjesečno`, and `je` can be heard as the free song. The Italian was mended for the same reason. |
| 2 | `karaoke-room.pinned.play-next` | The next song by itself | Sljedeća pjesma | `Automatska reprodukcija` for `play-next` | The glossary's `Sljedeća pjesma` reads as a button that skips, and "by itself" is not said. The option is about autoplay. |
| 3 | `guitar-3d.semitones` | {n} st | {n} | `{n} pt`, which few would know; better, a message of its own for bends (section 7) | The glossary's bare figure is right in the readout headed `Polutoni`. Beside a bent string nothing says what is counted. |
| 4 | `cloud-offer.heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Već imaš pretplatu, na drugom računu. Dodirni „Obnovi kupnje” da je prebaciš ovamo. | `Već imaš pretplatu, ali na drugom računu. …` | MONEY. The glossary's row, with the comma alone. One would say `ali`. |
| 5 | `karaoke-songs-cloud.collectOne` | Open Mercury Pitch within about a day to save it to this [phone / iPad / tablet]. | Otvori Mercury Pitch u roku od 24 sata da se pjesma preuzme na ovaj [telefon / iPad / tablet]. | `… u roku od otprilike jednog dana …` | TIME LIMIT; the same in `collectMore`. The English says "within about a day", and its note that no more than a day may be promised. The glossary's `u roku od 24 sata` is firmer than "about". |
| 6 | `cloud-offer.roomOpens` | Every Merc room, as often as you like, and your own songs to sing. | S pretplatom vježbaš u svim sobama koje vodi Merc, koliko god želiš, i pjevaš svoje pjesme. | `Sve sobe koje vodi Merc, koliko god želiš, i tvoje pjesme za pjevanje.` | MONEY. Mine begins with `S pretplatom`, which the English leaves to the screen. Without it the line under `Besplatni krug je iskorišten` would give the rooms away with no condition. |
| 7 | `review-access-cloud.usedUp` | Review access is used up. | Svi računi predviđeni za ovaj kod već su dobili pjesme. | `Kod je iskorišten.` | "Used up" is said of the access, once as many accounts as may have had their songs. `Iskorišten` alone would sound as if this singer had used it. Mine gives the reason, which the English does not. |
| 8 | `karaoke-studio.viewSing` | Sing | Pronađi pjevanjem | `Pjevaj` | One of two buttons side by side, beside `Pjesme`. `Pjevaj` would promise a place to sing in. This one finds a song by a bit that is sung, which the glossary calls `Pronađi pjevanjem`. |
| 9 | `karaoke-score.replayNotKept` | The take could not be kept. Your temporary replay is still ready. | Snimka nije spremljena. I dalje je tu, ali samo privremeno. | `Snimka nije spremljena. Još je možeš poslušati i pokušati ponovo.` | "Your temporary replay is still ready": mine says that it is there and that it will not stay, but not what to do with it. |
| 10 | `instrument-rooms.whichHands` | Which hands? | Koja ruka svira? | `Kojom rukom sviraš?`; `Koje ruke?` | The sheet's heading, over `Lijeva`, `Obje`, `Desna`. The first of the two sounds like a question about being left-handed, the second is no whole question. Mine asks in the singular, and the answer may be both. |

### Cloud

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `cloud-offer.purchaseFailed` | The store could not complete the purchase. Try again in a moment. | Trgovina nije potvrdila kupnju. Pokušaj ponovo za koji trenutak. | `Trgovina nije dovršila kupnju. …` | MONEY. "could not complete": the glossary's sentence says that the store did not confirm. It continues `Čeka se potvrda trgovine…`, but is not to the letter. |
| `cloud-offer.keepWithAccount` | With an account you keep your subscription on a new [phone / iPad / tablet], and the songs you have left. | Ako izradiš račun ili se prijaviš, pretplatu i neiskorištene pjesme zadržavaš i na novom [telefonu / iPadu / tabletu]. | `S računom zadržavaš pretplatu …` | MONEY. Right after a purchase `s računom` is heard as "with the receipt", so the account has its verb. |
| `cloud-offer.stillWaiting` | Still waiting for [the store / the App Store / Google Play]. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Još se čeka potvrda [trgovine / trgovine App Store / trgovine Google Play]. Uz sporu vezu to traje dulje, a tvoje pjesme stižu čim trgovina potvrdi kupnju. | `… čim trgovina potvrdi.` | "as soon as it confirms": mine adds `kupnju`, because the verb wants an object. |
| `cloud-offer.askingPrice` | Asking the store for the price | Učitavanje cijene | `Trgovina javlja cijenu` | Only a screen reader says it. The store is left out. |
| `karaoke-songs-cloud.restored` | Your Mercury Pitch Cloud subscription is restored. | Kupnje su obnovljene i tvoja pretplata Mercury Pitch Cloud je aktivna. | `Tvoja pretplata Mercury Pitch Cloud je obnovljena.` | MONEY. A subscription that is `obnovljena` has been renewed, and paid again. So the purchases are `obnovljene`, as on the button `Obnovi kupnje`, and the subscription is active. |
| `karaoke-songs-cloud.nothingToRestore` | No Mercury Pitch Cloud subscription was found to restore. | Nije pronađena nijedna pretplata Mercury Pitch Cloud. | `… koju bi trebalo obnoviti` | The same: "to restore" is not said, because it would sound like a renewal. |
| `karaoke-songs-cloud.chipFree` | Your free song this month | 1 besplatna pjesma ovaj mjesec | `Tvoja besplatna pjesma za ovaj mjesec` | MONEY. Mine gives the number, as the offer does (`1 besplatnu pjesmu mjesečno`). |
| `karaoke-songs-cloud.rowLeft` | {n} left | [Ostala je / Ostale su / Ostalo je] {n} | `Još {n}` | It stands beside `Pjesme`. The verb agrees with the figure, as in the glossary's `Ostalo je {n} pjesama`. |
| `karaoke-queue-cloud.againUses` | Separating it again uses a song. | Ako je ponovo razdvojiš, iskoristit ćeš još 1 pjesmu. | `Ako je ponovo razdvojiš, iskoristit ćeš 1 pjesmu.` | MONEY; the same words in `karaoke-room-cloud.importAgain`. "uses a song": `još` says that it is one more, which the English note says. |
| `karaoke-queue-cloud.againFree` | The server keeps it for about a day, and trying again uses no song. | Naš poslužitelj čuva pjesmu oko 24 sata. Ako pokušaš ponovo, nećeš iskoristiti nijednu pjesmu. | `… oko jednog dana …` | TIME LIMIT. "about a day": `oko 24 sata`, so that it does not clash with `u roku od 24 sata`. |
| `karaoke-queue-cloud.queued` | Waiting for a studio slot | Čeka na red na našem poslužitelju | `Čeka slobodno mjesto na našem poslužitelju` | "a studio slot": the glossary calls this studio `naš poslužitelj`. |
| `karaoke-queue-cloud.waitingSubscribe` | Waiting: subscribe to continue | Čeka: pretplati se za nastavak | `Čeka pretplatu` | MONEY. Beside the button `Pretplati se`. `Čeka:` is said of the song, `pretplati se` to the singer. |
| `karaoke-queue-cloud.notSeparated` | This song could not be separated. It was given back. | Ova pjesma se nije mogla razdvojiti. Ne ubraja se u iskorištene. | `… Opet je možeš iskoristiti.` | MONEY. "It was given back." The glossary's sentence says that the song is not counted among the used ones. |
| `karaoke-import-cloud.noneLeft` | No songs left for it | Nije ostalo dovoljno pjesama | `Za nju nema više pjesama` | MONEY. The reason after a title: "No songs left for it". Mine says that there were not enough songs left for all that were picked. |
| `karaoke-import-cloud.carriesOn` | The separating carries on if you leave. | Nakon toga se razdvajanje nastavlja i kad izađeš iz aplikacije. | `Razdvajanje se nastavlja i ako izađeš.` | Mine begins with `Nakon toga`: the line before it asks the singer to stay until the song is sent. |
| `karaoke-room-cloud.turnsSong` | It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | U sobi Karaoke pjevaš {song}. Vokal i matrica se razdvajaju na dvije trake, pa možeš isključiti izvorni vokal i zadržati bend. Aplikacija uspoređuje tvoje tonove s pravom melodijom i daje ti rezultat. | `Pretvara {song} u karaoke: …` | `{song}` is `songFile`, in bold. "It turns a song file into a karaoke track" would be an engineer's sentence, so mine says what the singer does. |
| `karaoke-room-cloud.importInstead` | Import a song instead | Ili uvezi pjesmu | `Radije uvezi pjesmu` | "instead" became `Ili`, as after a choice. |
| `karaoke-studio-cloud.kept` | Original song kept | Izvornik je sačuvan | `Izvornik je spremljen` | `Spremljen` would mean that it was saved just now. It was never thrown away. |
| `karaoke-studio-cloud.keptText` | Process it again to finish creating karaoke stems. | Obradi pjesmu ponovo i trake za karaoke bit će dovršene. | `Ponovo je obradi da dovršiš trake za karaoke.` | The app finishes the stems, not the singer. |
| `review-access-cloud.rowNote` | For Google Play's reviewers | Samo za tim koji pregledava aplikaciju za Google Play | `Za recenzente trgovine Google Play` | A `recenzent` writes about books. Mine says `Samo za`, so that nobody else types a code. |

### The Karaoke room and stage

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `karaoke-room.besideGearHint` | One option, a tap away | Do jedne opcije jednim dodirom | `Jedna opcija, na jedan dodir` | The line under `Uz zupčanik`. "A tap away" has no close Croatian, so mine says how one gets to it. |
| `karaoke-room.stoppedOnAirPlay` | The sound went over AirPlay and stopped. | Zvuk je išao preko značajke AirPlay i stao. | `Zvuk je stao dok je išao preko značajke AirPlay.` | Two facts in one breath: where the sound went, and that it stopped. `Preko značajke AirPlay` is the glossary's. |
| `karaoke-guide.whatItDoes` | What Karaoke does | Čemu služi soba Karaoke | `Što radi soba Karaoke` | A heading: what the room is for. |
| `karaoke-score.title` | Karaoke score | Rezultat pjesme | `Rezultat u sobi Karaoke` | Only a screen reader says it. |
| `karaoke-score.replayReady` | Dry microphone audio is ready. Nothing is saved until you keep it. | Snimka tvog glasa je gotova, bez efekata. Ništa se ne sprema dok je ti ne spremiš. | `Snimka mikrofona je gotova, bez efekata. …` | "Dry microphone audio": the singer's own voice, without effects. |
| `karaoke-score.replayEmpty` | Your score is safe, but no replay audio was captured. Check the selected microphone and try again. | Rezultat vrijedi, ali tvoj glas nije snimljen. Provjeri odabrani mikrofon i pokušaj ponovo. | `Tvoj rezultat je siguran, ali …` | "Your score is safe": it counts, whatever happened to the recording. The same in `replayUnsupported` and `replayUnreadable`. `Spremljen` would promise more. |

### Mercury Sing (finding a song by singing)

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `karaoke-sing.singing` | Singing... | Mikrofon uključen | `Pjevaš…` | "Singing..." stands under the view while the microphone listens. The glossary says `Mikrofon uključen` for that. |
| `karaoke-sing.stems` | Stems | Pjesme | `Trake` | What is looked through: the songs in the studio, beside the melodies. `Traka` is a part of a song. |
| `karaoke-find.quiet` | Stopped listening when the singing stopped. | Pjevanje je stalo, pa se mikrofon isključio. | `Slušanje je stalo zajedno s pjevanjem.` | Mine says what happened to the microphone, and why. |
| `karaoke-find.listeningFor` | Listening for | Merc traži među ovim pjesmama | `Pjesme koje se mogu pronaći` | The heading over the list. Merc is named, because he is the one who listens there (`micDenied`). |
| `karaoke-find.readyNext` | Ready to find when you listen again | Spremna: pronaći ćeš je kad opet zapjevaš | `Spremna za sljedeće slušanje` | "Ready to find when you listen again": the song has its notes by now, but this round does not know it yet. Mine says it to the singer. |
| `karaoke-find.noSinging` | No singing found in it to find it by | Nema vokala po kojem bi se pronašla | `Nema pjevanja po kojem bi se pronašla` | `Vokal` is the part of the song, `pjevanje` what the singer does. |
| `karaoke-find.thisOne` | This one? | Je li to ta? | `Ova?` | At the end of the row that is about to play by itself. |

### The studio, playlists, lyrics

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `karaoke-studio.guide` | Guide | Upute | `Kratki vodič` | The glossary keeps `vodič` for Merc. It has no word for a guide to read. |
| `karaoke-playlists.noneText` | Create a playlist to line up songs for a karaoke set. | Izradi playlistu i složi pjesme za karaoke večer. | `… za nastup` | "a karaoke set": `karaoke večer` is what people go to. |
| `karaoke-playlists.pickHint` | Pick a group above to add songs to it | Gore odaberi grupu i dodaj joj pjesme | `Odaberi grupu gore da joj dodaš pjesme` | Small print beside the second list. |
| `karaoke-song-card.groupNotMade` | Could not create and assign the group. | Dodavanje pjesme u novu grupu nije uspjelo. | `Nova grupa nije izrađena, a pjesma nije dodana.` | Two things in one failure. It is not known which of them failed. |
| `add-lyrics.readClipboard` | Read clipboard | Zalijepi kopirano | `Zalijepi` | The button fills the box with what was copied last. `Međuspremnik` is a word few people know. |
| `add-lyrics.chooseFileHint` | Timed .lrc syncs to the beat · .txt shows the words | Sinkronizirani tekst (.lrc) · samo tekst (.txt) | `Sinkronizirani tekst (.lrc) prati pjesmu · .txt samo prikazuje riječi` | Mine names the two kinds and leaves out what they do. |
| `lyrics-pick.instrumental` | LRCLIB lists {song} as instrumental, with no lyrics. Pick another version, or add your own. | LRCLIB kaže da je ovo skladba bez teksta: {song}. Odaberi drugu verziju ili dodaj svoj tekst. | `… vodi {song} kao instrumentalnu` | `{song}` comes with its quotes and its artist, so it stands after a colon. |

### The Piano and Guitar rooms, the picker, the shared controls

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `instrument-rooms.sinceAt` | {by} on your run of {date}, at [full / three quarter / half] speed | {by} u odnosu na krug {date}, tada na [izvornoj brzini / tri četvrtine izvorne brzine / pola izvorne brzine] | `… tada na izvornoj brzini` without `tada` | The speed is that of the earlier run. Without `tada` it could be this one's. |
| `instrument-rooms.whatItIs` | It is a MIDI file, which names no strings or frets. / None of its parts is written on strings. / It broke off partway. The file may be damaged. | Ovo je datoteka MIDI. U njoj ne piše na kojoj se žici i polju svira. / U njoj nema nijedne trake napisane po žicama i poljima. / Datoteka nije potpuna. Možda je oštećena. | `U njoj nema žica ni polja.` (`midi`); `Prekinuta je na pola.` (`damaged`) | What is wrong with a file, in plain words. A guitarist should read `midi` and `no-strings`. |
| `instrument-rooms.noSound` | No sound came out. Press play again. | Nema zvuka. Ponovo pokreni skladbu. | `Zvuk nije izašao. …` | The first half says what one notices, the second what to do. The English "Press play again" names the button, mine the song. |
| `instrument-rooms.fromTheTop` | Start again from the top | Sviraj ispočetka | `Ispočetka` | On the plate over the paused stage, beside `Sviraj`. |
| `piano-room.guide` | Piano guide | Soba Klavir | `Vodič za klavir` | The English note says that it is the room's name, over what the view shows. |
| `piano-room.singNotes` | Sing the notes | Pjevaj note | `Otpjevaj note` | The microphone's button. It goes on, so the verb does too. |
| `piano-room.backingNotSaved` | Backing-track choice changed for this session but could not be saved. Try again. | Novi izbor traka za pratnju zasad vrijedi, ali nije spremljen. Pokušaj ponovo. | `Izbor traka za pratnju promijenjen je za ovaj put …` | "for this session": `zasad vrijedi`. |
| `midi-picker.hear` | Hear | Čuje se | `U pratnji` | The glossary's word. Section 5 says where it is not true. |
| `piano-project-import.invalid` | The imported Piano project failed validation and was not saved. | pjesma nije prošla provjeru, pa nije spremljena. | `pjesma je oštećena, pa nije spremljena.` | "failed validation": it is not known that the file is damaged. |
| `loop-rail.seek` | Seek | Prijeđi na mjesto u skladbi | `Pomakni se kroz skladbu` | A tip over the rail. |
| `guitar-3d.viewKeys` | Use the arrow keys to orbit the view, Shift plus the arrow keys to pan, plus or minus to zoom, and R, zero, or Home to reset it. | Strelice okreću prikaz, uz tipku Shift ga pomiču, plus i minus ga povećavaju i smanjuju, a R, nula i Home vraćaju početni prikaz. | two sentences, the arrows in the first | Only a screen reader says it: five things in one sentence. A person who uses one should hear it. |
| `instrument-bar.zoomIn` | Zoom in | Povećaj prikaz | `Povećaj` | The glossary has the bare verb for two buttons side by side. Here only a screen reader says it, one at a time, so it has its object. The same in `zoomOut`. |
| `key-shift.fits` | {n} [semitone fits / semitones fit] your voice | Pomak za {n} [poluton / polutona / polutonova] odgovara tvom glasu | `{n} poluton odgovara tvom glasu` | A semitone does not fit a voice, a shift does. The same in `fitsLower` and `fitsHigher`. |

## 4. Budgets raised

| File | Key | From | To | The text | Its width, and the slot's |
| --- | --- | --- | --- | --- | --- |
| `src/lib/karaoke-score.messages.ts` | `kept` | 32 | 33 | `Spremljeno u „Poslušaj svoj glas”` | 240.6 of 255.8 px, Inter 700 at 14.72 px |
| `src/features/guitar-tab-3d/guitar-3d.messages.ts` | `inputMode` | 9 | 10 | `tipkovnica` | 62.3 px, with `Ulazni signal` beside it 140.5 of 174 px, Inter 700 at 9 px in capitals |

Both widths stand in the note over `BUDGETS`, in one line each.

## 5. The glossary

### Rows I followed and think are wrong, or not whole

| Row | What it says | What is wrong with it | What I would write |
| --- | --- | --- | --- |
| "Mercury Pitch Cloud, the terms over its button" | `Obnavlja se svaki mjesec dok je ne otkažeš. To možeš kad god želiš, u postavkama.` | It names no noun, for want of room: with `Pretplata` in front it would take a third row. That holds for the sentence with `Možeš je otkazati` behind it, and not for a shorter one. And `TAUGHT.md`, section 2, asks for the noun in this very line. | `Pretplata se obnavlja svaki mjesec dok je ne otkažeš u postavkama, kad god želiš.` 81 characters of 108, 504.7 px in 400 at 13 px, two rows at 288, 328 and 358 px. Its first half is the store listing's own sentence. With a colon, `… dok je ne otkažeš: kad god želiš, u postavkama.` is 508.5 px, two rows as well. |
| "Karaoke, beside the gear": Next song | `Sljedeća pjesma`, 92.1 of 108 px | On its own it reads as a button that skips, and the stage's button that skips has that very name (`karaoke-stage.nextSong`, to a screen reader). The option puts the switch for autoplay beside the gear (`src/features/karaoke-room/karaoke-pinned-toggle.ts:42-50`), and its English is "The next song by itself". The width is out of date: the list has had 148 px for its words since #1684. | `Automatska reprodukcija`, 143.0 of 148 px in 500 at 12 px |
| "shift; transpose", and "st; pts" | the bare figure | Right under a label that names the unit. The same message is also drawn beside a bent string, where nothing names it, and a guitarist counts bends in whole tones. | a message of its own for bends (section 7) |
| "stream, download" | `Ništa se ne preuzima s interneta.`: "One verb covers the two" | The English says two things, and the guide of the build with Cloud says both (`ne pušta glazbu s interneta niti je preuzima`). | `Ništa se ne pušta niti preuzima s interneta.` |
| "You're already subscribed, on another account." | `Već imaš pretplatu, na drugom računu.` | A comma alone is English. | `Već imaš pretplatu, ali na drugom računu.` |
| "Score, Hear, Preserved" | `Čuje se: svira kao pratnja` | The scored track always sounds too, and its box under `Čuje se` stands empty and greyed. So the row says of it that it is not heard. The English "Hear" has the same fault. | `U pratnji`, true of every track that has the box ticked, and never untrue of the scored one |

### A row that does not fit

"Karaoke, a song that did not load" gives `Pokušaj ponovo` and `Druga pjesma`, measured on the stage's card, where the two fit (197.6 of 237.6 px). The same message, `karaoke-stage.tryAgain`, also stands beside `Odustani` on the Sing view's card, where the two have 149 px and would need 164.3. So it is `Ponovo` in both places, the short form the glossary allows.

### Rows to add

| English | Croatian | Why, and what not to write |
| --- | --- | --- |
| guide (a text to read) | `upute` (f, plural) | `Vodič` is Merc. |
| autoplay (the next song by itself) | `automatska reprodukcija` | In a sentence, `Automatski pusti sljedeću pjesmu`. |
| karaoke night, a karaoke set | `karaoke večer` | |
| create (a group, a playlist) | `izraditi`: `Izradi playlistu` | As in the glossary's `izraditi račun`. `Stvoriti` is what an artist does, `kreirati` a computer. |
| clear search | `Izbriši upisano` | What goes is what was typed, and no song. |
| read (a file) | `učitati`, `Učitavanje datoteke…` | The glossary has it for "load". To the singer the wait is the same, and `čitanje` is what a person does. |
| failed validation | `nije prošla provjeru` | |
| a MIDI file; MIDI input | `datoteka MIDI`, noun first; `MIDI ulaz`, `MIDI klavijatura` | The kind of a file stands behind its noun. In front it stands for `klavijatura` and `ulaz`, as in the glossary's `MIDI klavijatura`. |
| {n} percent, to a screen reader | `{n} posto` | The sign `%` stays on the screen. |
| below, above (on the screen) | `dolje`, `gore`; `na popisu ispod` | `Niže` before a noun is heard as "lower": `niže pjesme`. |
| Zoom in, Zoom out, to a screen reader | `Povećaj prikaz`, `Smanji prikaz` | One is heard without the other. |
| shift by {n} semitones | `pomak za {n} polutona` | The figure takes the plural of the noun, and what fits a voice is the shift. |
| which hands | `Koja ruka svira?` | `Kojom rukom sviraš?` asks a left-handed person. |
| restored (a subscription) | the purchases are `obnovljene`, the subscription is `aktivna` | `Obnovljena pretplata` has been renewed, and paid. |
| an account, right after a purchase | `ako izradiš račun ili se prijaviš` | `S računom` is "with the receipt". |
| New (a song that just came), to a screen reader | `Nova pjesma` | The badge that is seen is `Novo`. |

### Widths

As parts 1 and 2 found: a width in the glossary is 1 to 2 px too small wherever the text has `č`, `ć`, `đ`, `š` or `ž`. Nothing of mine is near enough to its edge for that to matter.

## 6. One English text, two Croatian ones

Beside the forms of a plural, and the words for a phone, an iPad and a tablet. 97 of my texts have the same English as one of parts 1, 2 or 3, and the same Croatian. These have another.

### Within my part

| English | Croatian, and where | The reason |
| --- | --- | --- |
| Try again | `Pokušaj ponovo` everywhere; `Ponovo` in `karaoke-stage.tryAgain` | Room: it stands beside `Odustani` too, 149 px for the two (section 5). |
| Retry | `Pokušaj ponovo` (`karaoke-song-card`); `Ponovo` (`cloud-offer`) | Room: 10 characters. |
| Play | `Pusti` (the stage); `Pokreni` (a song that was found); `Sviraj` (the Piano and Guitar rooms, `instrument-bar`) | The glossary's three: the app plays, a song starts, the singer plays. |
| Play again | `Pusti ponovo` (`karaoke-room`); `Ponovi krug` (`guitar-3d`) | The first goes on after the sound stopped, so `ispočetka` would be untrue. The second is a whole run. Part 2 has `Pusti ispočetka` for its melody. |
| Play mode | `Način` (`piano-room`); `Način reprodukcije` (`instrument-bar`) | The glossary's two: under the heading `Reprodukcija`, and with no heading over it. |
| Score | `Bodovi` (`guitar-3d`); `Boduje se` (`midi-picker`) | The points of a game; the track that is scored. |
| Songs | `Skladbe` (`instrument-rooms`); `Pjesme` (Karaoke, Cloud) | The glossary: what one plays on an instrument is a `skladba`. |
| Stems | `Pjesme` (`karaoke-sing.stems`); `Traka`, `Trake` elsewhere | There it means the songs that are looked through, not the parts of one. |
| Remove | `Ukloni` (`karaoke-room`, `karaoke-playlists`); `Izbriši` (`karaoke-queue-cloud`) | The glossary: what is gone for good is deleted. |
| New | `Nova` (`karaoke-playlists`); `Nova pjesma` (`karaoke-queue-cloud`) | A new playlist to make; a song that just came, to a screen reader. Part 1's badge is `Novo`. |
| Your song | `Tvoja pjesma` (`karaoke-stage`); `Tvoja` (`karaoke-song-card`) | A title; a small label on a card, beside its pair `Ogledna`. Part 2's last Warm-up stop is `Pjesma`. |
| Unknown | `Bez naslova`; `Nepoznati izvođač` (`saved-names`) | A song; an artist. |
| Medium | `Srednja` (`karaoke-sing`); `Srednji` (`lyrics-size`) | It agrees with `sličnost` (f); with `tekst` (m). |
| lyrics, Lyrics | `tekst` (`karaoke-studio`); `Tekst pjesme` (`karaoke-room`) | A chip on a song; a heading, as in part 1's Settings. Part 1's TV has `Tekst`. |

### Against parts 1, 2 and 3

| English | Mine | Theirs | The reason |
| --- | --- | --- | --- |
| Pick a song | `Odaberi skladbu` (`instrument-rooms`, `piano-room`) | `Odaberi pjesmu` (`sing-room`) | The glossary's `skladba`. |
| Sing | `Pronađi pjevanjem` (`karaoke-studio.viewSing`) | `Pjevanje` (the tab) | It finds a song (section 3, line 8). |
| Example | `Ogledna` (`karaoke-song-card`) | `Primjer` (`onboarding`) | A song that comes with the app; a picture of what will come. |
| All | `Sve pjesme` (`karaoke-studio`) | `Sve` (`ear-report`) | A filter over songs; a span of time. |
| Down, Up | `Smanji`, `Povećaj` (`guitar-3d`) | `Dolje`, `Gore` (`ear-contour`) | They change a number; there a melody moves. |
| High, Low | `Jaka`, `Slaba` (`karaoke-sing`) | `Visoka`, `Niska` (`this-phone`) | How alike two melodies are, in the glossary's words; the quality of the picture. |
| {from} to {to} | `{from}-{to}` (`instrument-rooms`) | `od {from} do {to}` (`ear-wild`) | Two keys, in a narrow place; two degrees in a sentence. |
| Playing | `Reprodukcija` (`karaoke-room`) | `upravo zvuči` (`home-note`) | A heading over options; a chord's state. |
| The sound stopped. | `Zvuk je stao.` (`karaoke-room`) | `Zvuk je prekinut` (`ear-merc-lines`) | Part 2 has `Zvuk je stao` too. Mine is a notice about a song that went quiet; part 3's is Merc's, about a question. |
| Terms | `Uvjeti` (`cloud-offer`) | `uvjete korištenja` (`sign-in`) | A link of its own beside `Privatnost`; there inside a sentence. |
| That code is not right. | `To nije pravi kod.` (`review-access-cloud`) | `Taj kod nije točan` (`account-errors`) | The glossary has both. |
| Singer… | `Tko pjeva?` (`karaoke-playlists`) | `Srednje` (`exercise-level`) | A field for a name; a level of difficulty. |

## 7. Messages that are cut so that Croatian cannot say them well

| | Message, and where | What goes wrong | What the code would have to do |
| --- | --- | --- | --- |
| 1 | `guitar-3d.semitones`, in `src/features/guitar-tab-3d/renderer/canvas2d/technique-facts.ts:14` | One message is the readout under `Polutoni` and the size of a bend beside its string. A bend of three semitones reads `3,0`. | A message of its own for bends, or the sign tablature has for it, as the three lines above already draw `¼`, `½` and a full bend: `1½` for three semitones. |
| 2 | `guitar-3d.toPlayhead`, in `src/features/guitar-tab-3d/ui/Tab3DHud.tsx:563-564` | The buttons for A and for B have one name to a screen reader, and one tip. The same in English. | Hand over the point: `Postavi točku A na pokazivač reprodukcije`. |
| 3 | `karaoke-songs-cloud.chipOfMonth`, `.rowOfMonthLeft`, `.usesOfMonth`, in `src/features/karaoke-room/karaoke-songs.ts:205`, `:228` and `:246` | The noun follows `{total}`, and the form is chosen by `{n}`. With 20 songs a month `od 20 pjesama` is right; with 21, 22 or 24 it would have to be `od 21 pjesme`, `od 22 pjesme`. | Nothing while the plan has 20. If it changes, choose the form by `{total}` too, or hand over the noun. |
| 4 | `karaoke-stage.tryAgain`, on the stage's card and on the Sing view's | The narrow card decides for both (section 5). | Two messages, so that the stage can say `Pokušaj ponovo`. |
| 5 | `karaoke-import-cloud.leftOut`, in `src/features/karaoke-room/KaraokeImport.tsx:363-366` | `{why}` may name the title again: `Izostavljeno: „{title}”. Pjesma „{title}” je već na putu.` The same in English. | Reasons without a title for this list. |

## 8. English lines that are not true of what the screen does

| | Key, English | What happens | Mine |
| --- | --- | --- | --- |
| 1 | `karaoke-songs-cloud.renews`: Subscribed, renews on {day} | A question for you. The server sends the end of the paid month as `renewsAt` whenever the subscription is active (`workers/db-worker/src/songs-allowance.ts:711`). A cancellation only stops the renewal (`workers/db-worker/src/revenuecat.ts:24-31`) and is not stored, so I think that a cancelled subscription still says "renews on". | `Obnavlja se {day}`, as the English. The same holds for `usedUpUntil`, which promises the next songs on that day. |
| 2 | `karaoke-room-cloud.separating`: Separating {n} | It also counts songs that wait or are still being sent (`src/features/karaoke-room/karaoke-import-queue.ts:577-590`). | `{n} na putu`, the glossary's, which is true of all of them |
| 3 | `midi-picker.hear`: Hear | The scored track sounds as well, and its box under "Hear" is empty and greyed. | `Čuje se`, the glossary's (section 5) |
| 4 | `karaoke-sing.openBest`: Auto-select best match | It opens the song or the melody at once. | `Odmah otvori najsličniju pjesmu ili melodiju` |
| 5 | `piano-room.songNotRemoved`: {song} could not be removed. | It is deleted from the device, not taken off a list (`src/pages/PianoPage.tsx:133-147`). | `Pjesma „{song}” nije izbrisana. Pokušaj ponovo.` |
| 6 | `instrument-rooms.whatItIs`, `too-big`: It is larger than any song this room knows. | The limit is 16 MB (`src/features/instrument-rooms/reading/song-file.ts:46-47`). | `Datoteka je prevelika za ovu sobu.` |
| 7 | `karaoke-stage.downloading`: Downloading | The phase begins with the first bytes, and then their number is shown (`src/components/KaraokeMobileStage.tsx:366-376`), so the word is hardly ever seen. The same bar counts a song that is read from the device. | `Preuzimanje` |

## 9. For whoever joins the parts

- **`Poslušaj svoj glas`** (Hear Yourself) is the glossary's name for the room of kept takes. Five of my lines send the singer there: `karaoke-score.keep`, `.kept`, `.replayKeeping`, `.replayKept`, `.takeKept`. The place itself is still English in the code (`src/components/AppNavTabs.tsx:278`, `src/features/piano-night/PianoNightApp.tsx:1845`, `src/features/mic-check/check-copy.ts:50`). Whoever translates it has to call it exactly that.
- **Names my lines quote.** They have to stay as the other parts have them: `Pripremi pjesme za Mercury Sing` (the switch in Settings, quoted in `karaoke-room-cloud.findsYourSong`), and within my part `Tvoje pjesme`, `Pjesme`, `Prikaz`, `Uvezi pjesmu`, `Razdvoji`, `Obnovi kupnje`, `Pronađi moj tonalitet`. I checked every quoted name against the button or the heading it stands for. `Općenito`, `Ažuriranje softvera` and `Zrcaljenje zaslona` are Apple's.
- **A comma before `pa`** that only means "then", which the glossary's row on commas leaves out, still stands in five lines of other parts, on `main` too (they are not in my worktree): `src/components/room-kit/room-kit.messages.hr.ts:31` and `:33`, `src/features/long-note/merc-lines.messages.hr.ts:55` and `:56`, `src/features/harmony/merc-lines.messages.hr.ts:53`. I have not touched them.
