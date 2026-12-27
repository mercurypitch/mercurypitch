# Italian, part 4 of 5: Karaoke, the Piano, the Guitar and Mercury Pitch Cloud

Done: all 33 files of the list are written, loaded and committed on `feat/native-v1-i18n-it-4` (last commit `e5597b445`). Nothing is pushed, no permission was denied,
and nothing kept me from finishing.

A key stands here as `<surface>.<key>`, with the surface as the catalog names it: `karaoke-score.keep` is `keep` in `src/lib/karaoke-score.messages.it.ts`, and
`karaoke-queue-cloud.busy` is `busy` in `src/features/karaoke-room/karaoke-queue.cloud.messages.it.ts`. No-break spaces are shown as spaces.

Four things need a decision from you:

1. **A purchase that failed** (`cloud-offer.purchaseFailed`, money). The glossary (row 845) has `Lo store non ha potuto confermare l’acquisto.`, so that is written. The English says
   "complete", and on the same sheet `conferma l’acquisto` is what one waits for while a purchase is still open (`stillWaiting`). `completare` says what the English says.
2. **Five English lines are not true of the screen** (section 8). The Italian mends two of them and follows the other three. The plainest: in the Piano and Guitar rooms "The microphone is in use elsewhere." also stands where
   no microphone was found, or where it failed for a reason the app does not know.
3. **Three notices end in an error's own English words** (section 7, line 8): `Le tracce non si sono caricate: Failed to fetch`. The cure is in the code.
4. **Five rows of the glossary look wrong to me, or say too little** (section 5). I followed them, except where one is too wide for its slot or meant for another sentence.

Nobody has looked at these commits in a browser. Widths were worked out from the app's own font files, and what stands beside what was read from the code and from the
other languages' pictures.

Worth a picture first, because Italian is tight there or takes a second row: the title of a refused song (`Questa canzone è troppo grande`, 316.1 of 302 px, two rows), of the empty month
(`Non ti restano canzoni questo mese`, 345.9 of 302 px, two rows) and of the offer after a purchase (`Il tuo abbonamento è attivo`, 275.4 px: one row at 390 px, two at 360); `Prossima canzone`
beside the gear (105.1 of 108 px); the Piano's octave row at 360 px (`Unite`, `Sinistra`, `Destra`, about 321 of 328 px); the Guitar's figures over the 3D neck (185.9 of 190 px).

## 1. Commits, counts, tests

| Commit | |
| --- | --- |
| `ae8578256` | feat(i18n): The Karaoke stage and room in Italian |
| `cea6a6bb1` | feat(i18n): The karaoke studio, playlists, finder and lyrics in Italian |
| `a617818aa` | feat(i18n): Mercury Pitch Cloud in Italian |
| `3b1ab21f3` | feat(i18n): The Piano and Guitar rooms and the shared bars in Italian |
| `9da2d1f99` | feat(i18n): Karaoke, the Piano, the Guitar and Cloud load their Italian |
| `d5a54fd81` | fix(i18n): The Piano, the Guitar and the key sheet use the glossary's Italian |
| `e5ea48e67` | fix(i18n): A track the Italian picker plays is one to make heard |
| `e5597b445` | fix(i18n): The Italian loudspeaker line no longer reads as a low battery |

33 surfaces, 919 keys, 1,150 texts (every plural and every device's form counted), 33 loaders, four budgets raised. Author and committer are aetheris007 on every commit, with no trailers.
Prettier passes on all 66 files.

The last lines of the two tests, run on the text of the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  19:01:00
   Duration  3.52s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  19:01:04
   Duration  1.18s
```

The store app's Piano is `instrument-rooms` (`src/App.tsx:4628`). `piano-room` and `piano-project-import` belong to the website's Piano page, so a walk of the app will hardly meet them.

## 2. Money, subscriptions, deleting, time limits and the server

Every line of the seven cloud files stands here, and after them the lines about deleting and keeping in the other files. The plural form for whole millions is left out. Where a line
names the device, the phone's form is shown; the iPad's and the tablet's differ in that word and its article alone.

### The subscription, the price, the purchase

| Key | English | Italian |
| --- | --- | --- |
| `cloud-offer.title` | Sing your own songs | Canta le tue canzoni |
| `cloud-offer.roomTitle` | Keep training with Merc | Continua con Merc |
| `cloud-offer.roomRuns.one` | You've had your free run of {room}. | Hai usato la tua sessione gratuita in “{room}”. |
| `cloud-offer.roomRuns.more` | You've had your free runs of {room}. | Hai usato le tue sessioni gratuite in “{room}”. |
| `cloud-offer.roomWarmUp` | You've had your free warm-up. | Hai usato il tuo riscaldamento gratuito. |
| `cloud-offer.roomOpens` | Every Merc room, as often as you like, and your own songs to sing. | Tutte le stanze di Merc, quante volte vuoi, e le tue canzoni da cantare. |
| `cloud-offer.staysFree` | The Sing room, the Ear Lab drills and the example songs are free without a subscription. | La stanza Canto, le prove dell’Ear Lab e le canzoni di esempio sono gratis senza abbonamento. |
| `cloud-offer.carryOver.other` | Unused songs carry over, up to {n} | Quelle non usate si accumulano, fino a {n} |
| `cloud-offer.carryOver.one` | (English has one form) | Quelle non usate si accumulano, fino a {n} |
| `cloud-offer.perMonth` | a month | al mese |
| `cloud-offer.askingPrice` | Asking the store for the price | Caricamento del prezzo |
| `cloud-offer.waiting.store` | Waiting for the store to confirm… | In attesa della conferma dello store… |
| `cloud-offer.waiting.appStore` | Waiting for the App Store to confirm… | In attesa della conferma dell’App Store… |
| `cloud-offer.waiting.googlePlay` | Waiting for Google Play to confirm… | In attesa della conferma di Google Play… |
| `cloud-offer.stillWaiting.store` | Still waiting for the store. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Lo store non ha ancora risposto. Con una connessione lenta ci vuole più tempo; le tue canzoni arrivano appena lo store conferma l’acquisto. |
| `cloud-offer.stillWaiting.appStore` | Still waiting for the App Store. A slow connection makes this take longer; your songs arrive as soon as it confirms. | L’App Store non ha ancora risposto. Con una connessione lenta ci vuole più tempo; le tue canzoni arrivano appena l’App Store conferma l’acquisto. |
| `cloud-offer.stillWaiting.googlePlay` | Still waiting for Google Play. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Google Play non ha ancora risposto. Con una connessione lenta ci vuole più tempo; le tue canzoni arrivano appena Google Play conferma l’acquisto. |
| `cloud-offer.notAvailable` | Subscriptions are not available yet. | Gli abbonamenti non sono ancora disponibili. |
| `cloud-offer.priceFailed` | The price could not be loaded. Check the connection and try again. | Il prezzo non si è caricato. Controlla la connessione e riprova. |
| `cloud-offer.offline` | You're offline. Connect to the internet, then try again. | Sei offline. Connettiti a internet, poi riprova. |
| `cloud-offer.heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Hai già un abbonamento, su un altro account. Tocca “Ripristina acquisti” per trasferire l’abbonamento qui. |
| `cloud-offer.pending` | The purchase is waiting for approval. The songs arrive once it is approved. | L’acquisto è in attesa di approvazione. Le canzoni arrivano appena viene approvato. |
| `cloud-offer.purchaseFailed` | The store could not complete the purchase. Try again in a moment. | Lo store non ha potuto confermare l’acquisto. Riprova tra un momento. |
| `cloud-offer.subscribe` | Subscribe | Abbonati |
| `cloud-offer.subscribing` | Subscribing… | Acquisto in corso… |
| `cloud-offer.freeAccount` | Sign up and confirm your email for 1 free song a month | Crea un account e conferma l’email per avere 1 canzone gratuita al mese |
| `cloud-offer.terms` | Renews every month until you cancel. Cancel any time in Settings. | Si rinnova ogni mese finché non lo annulli. Puoi farlo quando vuoi nelle impostazioni. |
| `cloud-offer.restorePurchase` | Restore purchase | Ripristina acquisti |
| `cloud-offer.restoring` | Restoring… | Ripristino… |
| `cloud-offer.subscribed` | You're subscribed | Il tuo abbonamento è attivo |
| `cloud-offer.songsHere.other` | {n} songs a month are yours. | Ora hai {n} canzoni al mese. |
| `cloud-offer.songsHere.one` | (English has one form) | Ora hai {n} canzone al mese. |
| `cloud-offer.songsComing` | Your songs are on their way. They arrive in a moment. | Le tue canzoni sono in arrivo. Ci vuole un momento. |
| `cloud-offer.songsLate` | Your songs arrive within a few minutes. | Le tue canzoni arrivano entro qualche minuto. |
| `cloud-offer.keepWithAccount` (iPad, tablet alike) | With an account you keep your subscription on a new phone, and the songs you have left. | Con un account conservi l’abbonamento su un nuovo telefono, insieme alle canzoni che ti restano da usare. |
| `karaoke-songs-cloud.perMonth.other` | {n} songs a month | {n} canzoni al mese |
| `karaoke-songs-cloud.perMonth.one` | (English has one form) | {n} canzone al mese |
| `karaoke-songs-cloud.notSubscribed` | Not subscribed | Nessun abbonamento |
| `karaoke-songs-cloud.subscribed` | Subscribed | Abbonamento attivo |
| `karaoke-songs-cloud.renews` | Subscribed, renews on {day} | Prossimo rinnovo: {day} |
| `karaoke-songs-cloud.restored` | Your Mercury Pitch Cloud subscription is restored. | Il tuo abbonamento a Mercury Pitch Cloud è stato ripristinato. |
| `karaoke-songs-cloud.nothingToRestore` | No Mercury Pitch Cloud subscription was found to restore. | Non è stato trovato nessun abbonamento a Mercury Pitch Cloud da ripristinare. |
| `karaoke-songs-cloud.purchasesUnavailable` | Purchases are not available yet. | Gli acquisti non sono ancora disponibili. |
| `karaoke-songs-cloud.restoreFailed` | The store could not restore purchases. Try again in a moment. | Lo store non ha potuto ripristinare gli acquisti. Riprova tra un momento. |
| `karaoke-songs-cloud.carried` | Your Mercury Pitch Cloud subscription is on this account now. | Ora il tuo abbonamento a Mercury Pitch Cloud è su questo account. |
| `karaoke-songs-cloud.confirmEmail` | Confirm your email for 1 free song a month. | Conferma la tua email per avere 1 canzone gratuita al mese. |
| `karaoke-songs-cloud.nextFree` | Your next free song comes on {day}. | La tua prossima canzone gratuita: {day}. |
| `karaoke-songs-cloud.chipFree` | Your free song this month | 1 canzone gratuita questo mese |
| `karaoke-queue-cloud.subscribe` | Subscribe | Abbonati |
| `karaoke-queue-cloud.waitingSubscribe` | Waiting: subscribe to continue | In attesa: abbonati per continuare |

### How many songs are left, and what uses one

| Key | English | Italian |
| --- | --- | --- |
| `karaoke-songs-cloud.chipOfMonth.other` | {n} of {total} songs left | Restano {n} canzoni su {total} |
| `karaoke-songs-cloud.chipOfMonth.one` | (English has one form) | Resta {n} canzone su {total} |
| `karaoke-songs-cloud.chip.one` | {n} song left | Resta {n} canzone |
| `karaoke-songs-cloud.chip.other` | {n} songs left | Restano {n} canzoni |
| `karaoke-songs-cloud.usesOfMonth.other` | Uses {n} of your {total} songs this month. | Userai {n} delle tue {total} canzoni di questo mese. |
| `karaoke-songs-cloud.usesOfMonth.one` | (English has one form) | Userai {n} delle tue {total} canzoni di questo mese. |
| `karaoke-songs-cloud.uses.other` | Uses {n} of your songs. | Userai {n} delle tue canzoni. |
| `karaoke-songs-cloud.uses.one` | (English has one form) | Userai {n} delle tue canzoni. |
| `karaoke-songs-cloud.leftAfter.other` | {n} left after this. | Poi te ne resteranno {n}. |
| `karaoke-songs-cloud.leftAfter.one` | (English has one form) | Poi te ne resterà {n}. |
| `karaoke-songs-cloud.rowOfMonth` | Songs this month | Canzoni del mese |
| `karaoke-songs-cloud.rowOfMonthLeft.other` | {n} of {total} left | Restano {n} su {total} |
| `karaoke-songs-cloud.rowOfMonthLeft.one` | (English has one form) | Resta {n} su {total} |
| `karaoke-songs-cloud.row` | Songs | Canzoni |
| `karaoke-songs-cloud.rowLeft.other` | {n} left | Ne restano {n} |
| `karaoke-songs-cloud.rowLeft.one` | (English has one form) | Ne resta {n} |
| `karaoke-songs-cloud.rowNone` | None left | Nessuna rimasta |
| `karaoke-songs-cloud.usedUp.other` | You've used all your songs this month. {n} more next month. | Hai usato tutte le canzoni del mese. Il mese prossimo ne avrai {n}. |
| `karaoke-songs-cloud.usedUp.one` | (English has one form) | Hai usato tutte le canzoni del mese. Il mese prossimo ne avrai {n}. |
| `karaoke-songs-cloud.usedUpUntil.other` | You've used all your songs this month. {n} more on {day}. | Hai usato tutte le canzoni del mese. Le prossime {n} canzoni: {day}. |
| `karaoke-songs-cloud.usedUpUntil.one` | (English has one form) | Hai usato tutte le canzoni del mese. Prossimo rinnovo, con {n} canzone: {day}. |
| `karaoke-import-cloud.noneLeft` | No songs left for it | Non ti restano abbastanza canzoni |
| `karaoke-import-cloud.usedUp` | No songs left this month | Non ti restano canzoni questo mese |
| `karaoke-import-cloud.leftOut` | Left out: {title}. {why}. | Esclusa: “{title}”. {why}. |
| `karaoke-queue-cloud.emptyText` | Choose {title} again from Files. Nothing was used. | Scegli di nuovo “{title}” da “File”. Nessuna canzone usata. |
| `karaoke-queue-cloud.notASongText` | Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used. | Una canzone può essere in MP3, M4A, WAV o FLAC. “{title}” non è in nessuno di questi formati. Nessuna canzone usata. |
| `karaoke-queue-cloud.tooBigText` | Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used. | Si possono separare canzoni fino a 50 MB. “{title}” è di {mb} MB. Nessuna canzone usata. |
| `karaoke-queue-cloud.tooLongText` | Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used. | Si possono separare canzoni fino a 12 minuti. “{title}” dura {length}. Nessuna canzone usata. |
| `karaoke-queue-cloud.noRoomText` | Free up about {mb} MB and try again. Nothing was used. | Libera circa {mb} MB e riprova. Nessuna canzone usata. |
| `karaoke-queue-cloud.noRoomForCopyText` | Free up some space and try again. Nothing was used. | Libera un po’ di spazio e riprova. Nessuna canzone usata. |
| `karaoke-queue-cloud.onItsWayText` | It is in your songs as soon as it is ready. Nothing was used. | La canzone comparirà in “Le tue canzoni” appena sarà pronta. Nessuna canzone usata. |
| `karaoke-queue-cloud.alreadyYoursText` | Nothing was used. | Nessuna canzone usata. |
| `karaoke-queue-cloud.queueFullText` | Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | Possono aspettare al massimo 15 canzoni alla volta. Importa questa quando qualcuna sarà pronta. Nessuna canzone usata. |
| `karaoke-queue-cloud.notSent` | This song could not be sent. Nothing was used. | Non è stato possibile inviare questa canzone. Nessuna canzone usata. |
| `karaoke-queue-cloud.notSeparated` | This song could not be separated. It was given back. | Non è stato possibile separare questa canzone. Non conta tra quelle usate. |
| `karaoke-queue-cloud.againUses` | Separating it again uses a song. | Se la separi di nuovo, userai 1 canzone. |
| `karaoke-queue-cloud.againFree` | The server keeps it for about a day, and trying again uses no song. | Il nostro server conserva la canzone per circa un giorno. Se riprovi, non userai nessuna canzone. |
| `karaoke-queue-cloud.waitingSongs` | Waiting for your songs to come back | In attesa delle canzoni del mese prossimo |
| `karaoke-room-cloud.onServer` | The server still has it, and downloading it again uses no song. | Il nostro server ha ancora la canzone. Se la scarichi di nuovo, non userai nessuna canzone. |
| `karaoke-room-cloud.importAgain` | Remove it, then import it again from Files. Separating it again uses a song. | Rimuovi la canzone, poi importala di nuovo da “File”. Se la separi di nuovo, userai 1 canzone. |

### What goes to our server, and what stays on the phone

| Key | English | Italian |
| --- | --- | --- |
| `cloud-offer.pickFromFiles` | Pick a song from Files | Scegli una canzone da “File” |
| `cloud-offer.pickFromDevice` (iPad, tablet alike) | Pick a song from your phone | Scegli una canzone dal telefono |
| `cloud-offer.pickDetail` | MP3, M4A, WAV or FLAC, up to 12 minutes | MP3, M4A, WAV o FLAC, max 12 minuti |
| `cloud-offer.split` | Our servers take the voice out | I nostri server tolgono la voce |
| `cloud-offer.splitDetail` | Keep it as a quiet guide, or switch it off | Tienila bassa come guida, o spegnila |
| `cloud-offer.sing` (iPad, tablet alike) | Sing it on this phone | Canta su questo telefono |
| `cloud-offer.singDetail` | Saved here. Plays offline. | La canzone resta qui, anche offline |
| `karaoke-import-cloud.separateOne` | Separate this song? | Separare questa canzone? |
| `karaoke-import-cloud.separateMore.other` | Separate {n} songs? | Separare {n} canzoni? |
| `karaoke-import-cloud.separateMore.one` | (English has one form) | Separare {n} canzone? |
| `karaoke-import-cloud.sends.one` | Sends: this song to our server, which splits it into voice and music. | Questa canzone verrà inviata al nostro server, che separerà la voce dalla base. |
| `karaoke-import-cloud.sends.more` | Sends: these songs to our server, which splits them into voice and music. | Queste canzoni verranno inviate al nostro server, che separerà la voce dalla base. |
| `karaoke-import-cloud.carriesOn` | The separating carries on if you leave. | Poi la separazione continua anche se esci dall’app. |
| `karaoke-import-cloud.stillPlay` (iPad, tablet alike) | The songs you imported stay on this phone and still play. | Le canzoni che hai importato restano su questo telefono e puoi cantarle come prima. |
| `karaoke-import-cloud.separate` | Separate | Separa |
| `karaoke-songs-cloud.importWithCloud` (iPad, tablet alike) | Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription. | Qualsiasi canzone da “File”. Il nostro server separa la voce dalla base, poi la canzone resta su questo telefono. Fa parte dell’abbonamento. |
| `karaoke-songs-cloud.importFiles` | Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes. | Canzoni da “File”: MP3, M4A, WAV o FLAC, fino a 12 minuti. |
| `karaoke-queue-cloud.empty` | This file is empty | Questo file è vuoto |
| `karaoke-queue-cloud.notASong` | This file cannot be separated | Questo file non si può separare |
| `karaoke-queue-cloud.tooBig` | This song is too big | Questa canzone è troppo grande |
| `karaoke-queue-cloud.tooLong` | This song is too long | Questa canzone è troppo lunga |
| `karaoke-queue-cloud.noRoom` (iPad, tablet alike) | Not enough space on this phone | Non c’è abbastanza spazio su questo telefono |
| `karaoke-queue-cloud.onItsWay` | {title} is already on its way | “{title}” è già in arrivo |
| `karaoke-queue-cloud.alreadyYours` | {title} is already in your songs | “{title}” è già tra le tue canzoni |
| `karaoke-queue-cloud.queueFull` | The queue is full | La coda è piena |
| `karaoke-queue-cloud.waitingTurn` | Waiting to be sent | In attesa di invio |
| `karaoke-queue-cloud.waitingNetwork` (iPad, tablet alike) | Waiting for a connection. It is sent when the phone is back online. | In attesa della connessione. La canzone viene inviata appena il telefono è di nuovo online. |
| `karaoke-queue-cloud.sending` | Sending · {percent} | Invio · {percent} |
| `karaoke-queue-cloud.sendingAgain` | Sending again · {percent} | Nuovo invio · {percent} |
| `karaoke-queue-cloud.sendingAgainClosed` | Sending again · {percent}. The app closed before it finished. | Nuovo invio · {percent}. L’app si è chiusa prima della fine. |
| `karaoke-queue-cloud.queued` | Waiting for a studio slot | In coda sul nostro server |
| `karaoke-queue-cloud.separating` | Separating · {percent} | Separazione · {percent} |
| `karaoke-queue-cloud.saving` (iPad, tablet alike) | Saving to this phone | Download su questo telefono |
| `karaoke-queue-cloud.storageFull` (iPad, tablet alike) | Not enough space on this phone. Free up about 20 MB. | Non c’è abbastanza spazio su questo telefono. Libera circa 20 MB. |
| `karaoke-queue-cloud.notSaved` (iPad, tablet alike) | The song could not be saved to this phone. | Non è stato possibile salvare la canzone su questo telefono. |
| `karaoke-queue-cloud.copyGone` (iPad, tablet alike) | The copy of this song on this phone is gone. Choose it again from Files. | La copia di questa canzone non è più su questo telefono. Scegli di nuovo la canzone da “File”. |
| `karaoke-queue-cloud.separateAgain` | Separate again | Separa di nuovo |
| `karaoke-queue-cloud.keepOpen` | Keep Mercury Pitch open until {title} is sent. | Lascia Mercury Pitch sullo schermo finché la canzone “{title}” non è stata inviata. |
| `karaoke-queue-cloud.ready` | {title} is ready to sing. | La canzone “{title}” è pronta. |
| `karaoke-room-cloud.separating.other` | Separating {n} | Separazione: {n} |
| `karaoke-room-cloud.separating.one` | (English has one form) | Separazione: {n} |
| `karaoke-room-cloud.importsAppear` | Songs you import appear here. | Le canzoni che importi compaiono qui. |
| `karaoke-room-cloud.downloadAgain` | Download again | Scarica di nuovo |
| `karaoke-room-cloud.turnsSong` | It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | La stanza trasforma {song} in una canzone karaoke: la voce originale e la base vengono separate in due tracce. Puoi quindi spegnere la voce originale e tenere la band, mentre l’app confronta la tua intonazione con la vera melodia e ti dà un punteggio. |
| `karaoke-room-cloud.bringYourOwn` | Bring your own MP3, M4A, WAV or FLAC | I tuoi file MP3, M4A, WAV o FLAC |
| `karaoke-room-cloud.nothingStreamed` | Nothing is streamed or downloaded for you. | Niente streaming, nessun download. |
| `karaoke-room-cloud.youSupply` | You supply the audio, and our server separates it. | Il file lo metti tu, e il nostro server separa la voce dalla base. |
| `karaoke-room-cloud.tapImportText` | Above the songs here, and in the Karaoke room’s Songs list. | Il pulsante è sopra le canzoni, qui e nell’elenco “Canzoni” della stanza Karaoke. |
| `karaoke-room-cloud.pickFromFilesText` | MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate. | MP3, M4A, WAV o FLAC, fino a 12 minuti ognuna. Prima vedi quante canzoni userai, e non viene inviato niente finché non tocchi “Separa”. |
| `karaoke-room-cloud.tapSeparate` | Tap Separate | Tocca “Separa” |
| `karaoke-room-cloud.tapSeparateText` | Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got. | Il nostro server separa ogni canzone in voce e base. Nella stanza Karaoke, l’elenco “Le tue canzoni” mostra a che punto è ognuna. |
| `karaoke-room-cloud.findsYourSong` | {name} finds one of your songs when you sing or hum it. In the studio it’s called {sing}, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room. | {name} trova una delle tue canzoni quando la canti o la canticchi. Nello studio si chiama {sing} ed è tra le opzioni dell’ingranaggio, sotto “Vista”. Conosce ogni canzone che separi nello studio, a meno che tu non disattivi “Prepara le canzoni in anticipo” nelle impostazioni. E quando apri Mercury Sing nella stanza Karaoke, l’app impara a riconoscere anche le canzoni con le note già pronte. |
| `karaoke-studio-cloud.interrupted` | Interrupted. Please retry. | Interrotta. Riprova. |
| `karaoke-studio-cloud.looking` | Looking for the original | Ricerca dell’originale… |
| `karaoke-studio-cloud.lookingText` | It is kept until the song is ready. | L’originale viene conservato finché la canzone non è pronta. |
| `karaoke-studio-cloud.kept` | Original song kept | L’originale c’è ancora |
| `karaoke-studio-cloud.keptText` | Process it again to finish creating karaoke stems. | Elabora di nuovo la canzone per completare le tracce karaoke. |
| `karaoke-studio-cloud.gone` | The original is gone | L’originale non c’è più |
| `karaoke-studio-cloud.goneText` | Delete this card, or import the song again. | Elimina questa scheda o importa di nuovo la canzone. |

### Time limits

| Key | English | Italian |
| --- | --- | --- |
| `karaoke-import-cloud.keepOpenOne.halfMinute` | Keep Mercury Pitch open while it is sent, about half a minute. | Lascia Mercury Pitch sullo schermo durante l’invio, per circa mezzo minuto. |
| `karaoke-import-cloud.keepOpenOne.minute` | Keep Mercury Pitch open while it is sent, about a minute. | Lascia Mercury Pitch sullo schermo durante l’invio, per circa un minuto. |
| `karaoke-import-cloud.keepOpenMore.halfMinute` | Keep Mercury Pitch open while they are sent, about half a minute. | Lascia Mercury Pitch sullo schermo durante l’invio, per circa mezzo minuto. |
| `karaoke-import-cloud.keepOpenMore.minute` | Keep Mercury Pitch open while they are sent, about a minute. | Lascia Mercury Pitch sullo schermo durante l’invio, per circa un minuto. |
| `karaoke-import-cloud.keepOpenMinutes.other` | Keep Mercury Pitch open while they are sent, about {n} minutes. | Lascia Mercury Pitch sullo schermo durante l’invio, per circa {n} minuti. |
| `karaoke-import-cloud.keepOpenMinutes.one` | (English has one form) | Lascia Mercury Pitch sullo schermo durante l’invio, per circa {n} minuto. |
| `karaoke-songs-cloud.collectOne` (iPad, tablet alike) | Open Mercury Pitch within about a day to save it to this phone. | Apri Mercury Pitch entro un giorno circa per scaricare la canzone su questo telefono. |
| `karaoke-songs-cloud.collectMore` (iPad, tablet alike) | Open Mercury Pitch within about a day to save them to this phone. | Apri Mercury Pitch entro un giorno circa per scaricare le canzoni su questo telefono. |
| `karaoke-queue-cloud.expired` (iPad, tablet alike) | This song expired on the server before it reached your phone. | Questa canzone è scaduta sul nostro server prima di arrivare sul tuo telefono. |
| `karaoke-queue-cloud.busy` | The studio is busy. Trying again in a minute. | Il nostro server è molto occupato. L’app riprova tra un minuto. |

### The code for Google Play's reviewers

| Key | English | Italian |
| --- | --- | --- |
| `review-access-cloud.group` | App review | Revisione dell’app |
| `review-access-cloud.row` | Review access | Accesso per la revisione |
| `review-access-cloud.rowNote` | For Google Play's reviewers | Per la revisione di Google Play |
| `review-access-cloud.code` | Review code | Codice di accesso |
| `review-access-cloud.redeem` | Redeem | Usa il codice |
| `review-access-cloud.checking` | Checking… | Verifica del codice… |
| `review-access-cloud.granted.one` | {n} song is yours. | Hai {n} canzone in più. |
| `review-access-cloud.granted.other` | {n} songs are yours. | Hai {n} canzoni in più. |
| `review-access-cloud.already` | This account has its review songs already. | Questo account ha già ricevuto le sue canzoni per la revisione. |
| `review-access-cloud.wrongCode` | That code is not right. | Non è il codice giusto. |
| `review-access-cloud.tooManyTries` | Too many tries. Try again in an hour. | Troppi tentativi. Riprova tra un’ora. |
| `review-access-cloud.usedUp` | Review access is used up. | Questo codice è già stato usato il numero di volte previsto. |
| `review-access-cloud.notAvailable` | Review access is not available yet. | L’accesso per la revisione non è ancora disponibile. |
| `review-access-cloud.notChecked` | The code could not be checked. Try again. | Non è stato possibile verificare il codice. Riprova. |
| `review-access-cloud.noAnswer` | The server could not be reached. Try again. | Mercury Pitch non risponde. Riprova. |

### Deleting, and what is kept, in the queue and in the other files

| Key | English | Italian |
| --- | --- | --- |
| `karaoke-queue-cloud.remove` | Remove | Elimina |
| `karaoke-room.gone` (iPad, tablet alike) | {title} is no longer on this phone. | “{title}” non è più su questo telefono. |
| `karaoke-room.remove` | Remove | Rimuovi |
| `karaoke-room.removeFrom` (iPad, tablet alike) | Remove from this phone | Elimina da questo telefono |
| `karaoke-song-card.deleteSong` | Delete this song | Elimina questa canzone |
| `karaoke-song-card.deleteTitle` | Delete this song? | Eliminare questa canzone? |
| `karaoke-song-card.deleteText` (iPad, tablet alike) | It leaves this phone, with everything made from it. This cannot be undone. | Verrà eliminata da questo telefono, con tutto quello che ne è stato ricavato. Questa azione è irreversibile. |
| `karaoke-song-card.delete` | Delete | Elimina |
| `karaoke-song-card.deleteCard` | Delete this card. | Elimina questa scheda. |
| `karaoke-song-card.deleted` | Song deleted | Canzone eliminata |
| `karaoke-song-card.notFullyDeleted` | This song did not fully delete: it can come back after a reload. Delete it again. | Questa canzone non è stata eliminata del tutto: può ricomparire quando riapri l’app. Eliminala di nuovo. |
| `karaoke-song-card.leaveGroup` | Remove from group | Rimuovi dal gruppo |
| `karaoke-song-card.compactCopyTip` | Received from another device at travel quality. The full-quality original stays on the device that separated it. | Ricevuta da un altro dispositivo, in qualità standard. L’originale, in qualità piena, resta sul dispositivo che l’ha separato. |
| `karaoke-studio.deleteAll` | Delete all | Elimina tutte |
| `karaoke-studio.deleteAllTip` | Delete all songs | Elimina tutte le canzoni |
| `karaoke-studio.deleteAllTitle` | Delete all songs? | Eliminare tutte le canzoni? |
| `karaoke-studio.deleteAllText` (iPad, tablet alike) | Everything you imported leaves this phone. The example songs stay in the Karaoke room. This cannot be undone. | Tutto quello che hai importato verrà eliminato da questo telefono. Le canzoni di esempio restano nella stanza Karaoke. Questa azione è irreversibile. |
| `karaoke-studio.allDeleted` | All songs deleted | Tutte le canzoni sono state eliminate |
| `karaoke-studio.deleteGroup` | Delete group | Elimina il gruppo |
| `karaoke-studio.deleteGroupAndSongs` | Delete group and its songs | Elimina il gruppo e le sue canzoni |
| `karaoke-studio.deleteGroupTitle` | Delete "{group}"? | Eliminare “{group}”? |
| `karaoke-studio.groupSongsGo.one` | {n} song and its saved stems will be permanently deleted. | {n} canzone e le sue tracce conservate verranno eliminate definitivamente. |
| `karaoke-studio.groupSongsGo.other` | {n} songs and their saved stems will be permanently deleted. | {n} canzoni e le loro tracce conservate verranno eliminate definitivamente. |
| `karaoke-studio.emptyGroupGoes` | The empty group will be removed. | Questo gruppo è vuoto e verrà eliminato. |
| `karaoke-studio.cannotUndo` | This cannot be undone. | Questa azione è irreversibile. |
| `karaoke-studio.deletingGroup` | Deleting… | Eliminazione… |
| `karaoke-studio.groupNotDeleted` | Could not delete the group. Your songs are still available. | Il gruppo non è stato eliminato. Le tue canzoni ci sono ancora. |
| `karaoke-studio.elsewhereText` (iPad, tablet alike) | Their audio is not on this phone, so they play only where they were separated. | L’audio non è su questo telefono: una canzone si apre solo sul dispositivo che l’ha separata. |
| `karaoke-playlists.delete` | Delete playlist | Elimina la playlist |
| `karaoke-playlists.deleteTitle` | Delete playlist? | Eliminare la playlist? |
| `karaoke-playlists.deleteText` | Delete {playlist}? This only removes the playlist. Your songs and recordings stay in the library. | Eliminare “{playlist}”? Verrà eliminata solo la playlist. Le tue canzoni e le tue registrazioni restano nella libreria. |
| `karaoke-playlists.remove` | Remove | Rimuovi |
| `karaoke-score.replayPreparing` | Preparing your private microphone replay on this device. | L’app prepara la registrazione privata della tua voce, su questo dispositivo. |
| `karaoke-score.replayReady` | Dry microphone audio is ready. Nothing is saved until you keep it. | La registrazione della tua voce, senza effetti, è pronta. Non viene conservato niente finché non lo decidi tu. |
| `karaoke-score.replayKeeping` | Keeping this take in Hear Yourself on this device. | La registrazione viene aggiunta a “Ascolta la tua voce”, su questo dispositivo. |
| `karaoke-score.replayKept` | Kept in Hear Yourself. The song audio was not stored. | La registrazione è in “Ascolta la tua voce”. L’audio della canzone non è stato conservato. |
| `karaoke-score.takeKept` | Voice take kept in Hear Yourself on this device. | Registrazione conservata in “Ascolta la tua voce”, su questo dispositivo. |
| `karaoke-score.replayNotKept` | The take could not be kept. Your temporary replay is still ready. | La registrazione non è stata conservata. Per ora è ancora disponibile. |
| `karaoke-score.replayNoSpace` | This device does not have enough local space for the take. | Su questo dispositivo non c’è abbastanza spazio per la registrazione. |
| `karaoke-guide.nothingStreamed` | Nothing is streamed or downloaded. | Niente streaming, nessun download. |
| `instrument-rooms.sends` (iPad, tablet alike) | Sends: nothing. The file stays on the phone. | Non viene inviato niente. Il file resta sul telefono. |
| `instrument-rooms.notKept` | No space left to keep {song}. It plays now and is gone afterwards. | Non c’è più spazio per conservare il brano “{song}”. Puoi suonarlo ora, ma poi non ci sarà più. |
| `instrument-rooms.remove` | Remove from the room | Rimuovi dalla stanza |
| `piano-room.songNotRemoved` | {song} could not be removed. Try again. | Non è stato possibile eliminare “{song}”. Riprova. |
| `piano-room.backingNotSaved` | Backing-track choice changed for this session but could not be saved. Try again. | La tua scelta delle tracce di accompagnamento vale per questa volta, ma non è stata salvata. Riprova. |
| `midi-picker.removeSong` | Remove imported song | Elimina la canzone importata |
| `piano-project-import.invalid` | The imported Piano project failed validation and was not saved. | Il progetto Piano importato non è valido e non è stato salvato. |
| `piano-project-import.noRoom` | The Piano project was not saved because device storage is full. | Il progetto Piano non è stato salvato perché sul dispositivo non c’è più spazio. |
| `piano-project-import.notSaved` | The Piano project could not be saved on this device. | Non è stato possibile salvare il progetto Piano su questo dispositivo. |

### The buttons and headings of the seven files that say none of this

| Key | English | Italian |
| --- | --- | --- |
| `cloud-offer.notNow` | Not now | Non ora |
| `cloud-offer.retry` | Retry | Riprova |
| `cloud-offer.termsLink` | Terms | Termini |
| `cloud-offer.privacyLink` | Privacy | Privacy |
| `cloud-offer.close` | Close | Chiudi |
| `cloud-offer.signIn` | Sign in | Accedi |
| `cloud-offer.later` | Later | Più tardi |
| `cloud-offer.done` | Done | Fine |
| `karaoke-import-cloud.importSong` | Import a song | Importa una canzone |
| `karaoke-import-cloud.cancel` | Cancel | Annulla |
| `karaoke-import-cloud.ok` | OK | OK |
| `karaoke-queue-cloud.askSupport` | Ask support | Scrivici |
| `karaoke-queue-cloud.tryAgain` | Try again | Riprova |
| `karaoke-queue-cloud.open` | Open | Apri |
| `karaoke-queue-cloud.newSong` | New | Nuova canzone |
| `karaoke-queue-cloud.untitled` | Untitled song | Senza titolo |
| `karaoke-room-cloud.importInstead` | Import a song instead | Oppure importa una canzone |
| `karaoke-room-cloud.songFile` | a song file you own | un tuo file audio |
| `karaoke-room-cloud.addSong` | Add a song | Aggiungi una canzone |
| `karaoke-room-cloud.importSong` | Import a song | Importa una canzone |
| `karaoke-room-cloud.tapImport` | Tap Import a song | Tocca “Importa una canzone” |
| `karaoke-room-cloud.pickFromFiles` | Pick songs from Files | Scegli le canzoni da “File” |

## 3. Lines I am not sure of

The ten I am least sure of come first.

| | Key | English | Italian | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `cloud-offer.purchaseFailed` | The store could not complete the purchase. Try again in a moment. | Lo store non ha potuto confermare l’acquisto. Riprova tra un momento. | `Lo store non ha potuto completare l’acquisto. Riprova tra un momento.` | Money. The glossary has `confermare`. The line shows when the store answered with an error, or the purchase never began (`CloudOffer.tsx:437`). `confermare` is the word of the wait on the same sheet, so somebody may think that the purchase is still open. |
| 2 | `midi-picker.score`, `.hear`, `.preserved` | Score / Hear / Preserved | Valutata / Fai sentire / Conservata | `Valuta`; `Si sente`; `Resta` | Each word is a bold word in the legend and the label of a box. `Valuta` alone is a currency. `Si sente` is not true of the scored track, whose box is empty though it plays. So the first and third speak of the track, and the second is an order. |
| 3 | `karaoke-score.keeping` | Keeping take | Aggiunta in corso… | `Aggiunta a “Ascolta la tua voce”…`, 33 characters of 32, 244.0 of 255.8 px | The other names the place, as the button before and after it does. It needs one character more. |
| 4 | `karaoke-sing.openBest` | Auto-select best match | Apri subito la più simile a quello che canti | `Scegli in automatico la più simile` | It says what the switch does: the song opens by itself. The other is closer to the English and leaves open what is chosen. |
| 5 | `add-lyrics.closest` | Closest match | La più probabile | `La più simile` | The lyrics are looked up by the file's name. `La più simile` is what Mercury Sing finds by the voice. |
| 6 | `karaoke-guide.muteVocalText` | Tap the stage mic on the right to mute the vocal … | Tocca il microfono da palco, a destra, per spegnere la voce originale … | `Tocca il microfono grande, a destra` | There are two microphones on the stage. `Da palco` is what musicians call the hand-held one that this button shows; whoever has never held one must look for it. |
| 7 | `instrument-rooms.playFrom` | Play from {bar} | Suona da battuta {bar} | `Riprendi da {bar}` | With an article (`dalla battuta 12`) it is over the 22 characters. Without one it is how a band says it, as in the glossary's `In pausa a battuta 12`. |
| 8 | `guitar-3d.timing.*` | perfect / great / good / miss | perfetta / ottima / buona / mancata | `perfetto`, `ottimo`, `buono`, `mancato` | They stand beside `Ultima nota`. The glossary's four (row 597) are said of `il colpo`. |
| 9 | `review-access-cloud.usedUp` | Review access is used up. | Questo codice è già stato usato il numero di volte previsto. | `L’accesso per la revisione è esaurito.` | The server says so when every account that the code is for has had its songs. Nobody calls an access `esaurito`. |
| 10 | `karaoke-song-card.finishing` | Finishing up… {percent}, still working | Quasi pronta… {percent}, in corso | `Quasi pronta… {percent}, ci vuole ancora un po’` | "Still working" is there so that nobody thinks it hangs. The other says that better and is over the 38 characters. |
| 11 | `instrument-rooms.speaker.drums` | Speaker: drums only | Altoparlante: percussioni | `Altoparlante: solo percussioni`, 30 characters of 28 | The glossary's. It loses "only", as the French does. |
| 12 | `instrument-rooms.stop` (to a screen reader) | Stop and see the run | Interrompi e guarda com’è andata | `Interrompi e guarda il risultato` | `Il risultato` is an ear's reading in the glossary. |
| 13 | `instrument-rooms.cable`, and `pianoReads.cable` | Keyboard on a cable | Tastiera via cavo | `Tastiera collegata con un cavo`, 215 of 210 px | The glossary's words do not fit beside `Collega`, and the door's line would take a third row. |
| 14 | `instrument-rooms.caughtCount` | {landed} of {asked} notes | Note: {landed} su {asked} | `Note giuste: {landed} su {asked}` | The other says which notes are counted, and is too wide (140.1 px). |
| 15 | `karaoke-songs-cloud.rowNone` | None left | Nessuna rimasta | `Nessuna` | True in both cases of section 8, line 2, if you want it so. |
| 16 | `karaoke-songs-cloud.chipFree` | Your free song this month | 1 canzone gratuita questo mese | `La tua canzone gratuita di questo mese` | The chips beside it are counts. |
| 17 | `karaoke-queue-cloud.waitingSongs` | Waiting for your songs to come back | In attesa delle canzoni del mese prossimo | `In attesa delle tue prossime canzoni` | It says what is waited for. The other was heard as the next import in French. |
| 18 | `karaoke-stage.reaching` | Reaching the song library | Apertura della libreria delle canzoni | `Collegamento alla libreria delle canzoni` | In the store app the songs lie on the phone, so nothing is contacted. |
| 19 | `karaoke-find.turnNotesOn` | Turn its notes on once to find it by singing | Attiva una volta le sue note per trovarla cantando | `Mostra una volta le sue note …` | Part 1's settings line has this verb (`quando ne attivi le note`). The switch itself says `Mostra le note sopra il testo`, and the French sentences take their switch's verb. Change both lines or none. |
| 20 | `piano-room.guide` | Piano guide | Guida al piano | `Piano guidato` | The heading of what the room can do. The other is a lesson. |
| 21 | `guitar-3d.toPlayhead` | Set to playhead | Sposta alla testina di riproduzione | see section 7, line 6 | |
| 22 | `loop-rail.position` | Timeline position | Posizione nel brano | `Posizione sulla linea temporale` | An editor's word. |

## 4. Budgets raised

| File | Key | From | To | Text | Width | Slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/instrument-rooms/instrument-rooms.messages.ts` | `left` | 6 | 8 | `Sinistra` | 47.5 px, beside `Unite` 33.1 and `Destra` 41.3 | the three take 187 px, and with `C4-C5` and its two arrows the row takes about 321 of 328 px at 360 and 350 of 358 at 390 |
| `src/lib/karaoke-score.messages.ts` | `keep` | 32 | 33 | `Conserva in “Ascolta la tua voce”` | 239.8 px | 255.8 px |
| `src/lib/karaoke-song-card.messages.ts` | `yourSong` | 10 | 14 | `La tua canzone` | 80.5 px; 149.2 beside `Completata` | 222 px; with `Copia leggera` as well 223.1, so the last mark takes a second line |
| `src/components/key-shift/key-shift.messages.ts` | `findMyKey` | 20 | 21 | `Trova la mia tonalità` | 143.1 px | 154.8 px |

At their limit, for whoever changes a word there: `piano-room.hits` (31 of 31 characters, 111.8 of 116 px), `instrument-rooms.playFrom` and `.playBar` (22 of 22), `guitar-3d.monitor` (18 of
18, 169.8 of 174 px), `guitar-3d.shift` (8 of 8), `midi-picker-status.loadedWithBacking` (55 of 55), `midi-picker-status.scoredNotes` (11 of 11), `karaoke-room-cloud.downloadAgain` (16 of 16),
`karaoke-sing.results` (32 of 32), `saved-names.ofBeats` (24 of 24), `cloud-offer.subscribed` (27 of 28), and `Nessun ingresso MIDI` in the Piano's menu (125.4 of 128 px).

## 5. The glossary

### Rows I think are wrong, or say too little

- **row 845, the store: `Lo store non ha potuto confermare l’acquisto.`** "Complete" is `completare`; `confermare` is what the app waits for while a purchase is still open (section 3, line 1).
- **row 584, a drum track that is preserved: `resta nel brano`.** The list of files that Sing and Piano share keeps `la canzone` (row 366), and these lines are in it: I wrote `resta nella canzone`.
- **row 568, a keyboard on a cable: `la tastiera collegata con un cavo`.** Too wide for the row beside `Collega` (215 of 210 px) and a third row in the door's line. There `via cavo` (section 3, line 13).
- **row 597, `PERFETTO`, `OTTIMO`, `BUONO`, `MANCATO`.** Add that beside `Ultima nota` they are `perfetta`, `ottima`, `buona`, `mancata`.
- **row 556, play mode: `Modalità`, not `Modalità di riproduzione`.** Right in the sheet, under its heading. As the spoken name of the two buttons on the Piano's bar (`instrument-bar.playMode`)
  `Modalità` alone says nothing, so there it is written in full.

### Rows I propose

| English | Italian | Note |
| --- | --- | --- |
| the stage mic (the big button on the Karaoke stage) | `il microfono da palco` | Beside the small one that switches the phone's microphone on. |
| closest match (lyrics, by the file's name) | `La più probabile` | `La più simile` is Mercury Sing's. |
| Later (put off, after a purchase) | `Più tardi` | `Non ora` is "Not now". |
| OK (a button that only closes) | `OK` | The same in both languages, so on `sameAsEnglish`. |
| Score, Hear, Preserved (a track's row in the picker) | `Valutata`, `Fai sentire`, `Conservata` | Section 3, line 2. |
| accompaniment tracks; Backing (their heading) | `le tracce di accompagnamento`; `Accompagnamento` | In the Piano and the picker. In Karaoke it is `la base`. |
| Finishing up…, still working | `Quasi pronta…, in corso` | |
| Adding to {group} | `Aggiunta al gruppo: {group}` | No article leans on the name. |
| Zoom {n}% (a value beside its buttons) | `Ingrandimento {n}%` | 146.3 of 156 px. |
| rotate, reset (a view in 3D) | `ruotare la vista`; `Reimposta la vista` | |
| Scrub (a button's name) | `Scorri` | |
| Set to playhead | `Sposta alla testina di riproduzione` | |
| Complete (a run in the Piano) | `Sessione completata` | It has no goal to be `superata`. |
| the Compose page, in a sentence | `nella scheda Composizione` | |
| the picture behind a room, in a sentence | `la fotografia` | `La stanza è la fotografia dietro le tue canzoni.` |
| private voice history | `Le tue registrazioni private` | |
| Allow it (the microphone, in a sentence) | `Consentilo nelle impostazioni`; `Controlla che l’accesso sia consentito` | |

## 6. English texts with two Italian ones

Between my files and the rest of the app, 35 English sentences have two Italian ones or more:

| English | Italian | Reason |
| --- | --- | --- |
| All | `Tutte le canzoni` (the studio's groups), `Tutto` (the ear report's period) | The first counts songs, and nothing on the bar says so. |
| Checking… | `Verifica del codice…` (the review code), `Verifica…` (sign-in) | A name for what is checked, where there is room. |
| Choose another song | `Un’altra canzone` (a button of 21 characters), `Scegli un’altra canzone.` (a sentence) | |
| Done | `Fine` (a button), `Fatta` (a drill of the day) | |
| Up; Down | `Aumenta`, `Diminuisci` (the Guitar's steppers), `Su`, `Giù`, `Una salita`, `Una discesa` (the Ear Lab) | A button that changes a number, and a melody's direction. |
| High; Medium; Low | `Forte`, `Media`, `Debole` (how like a song is), `Alta`, `Bassa` (graphics), `Medio` (the text's size), `Bassi` (a band of the desk) | Each agrees with its own noun. |
| Kept in Hear Yourself | `È in “Ascolta la tua voce”` (the button), `La registrazione è in “Ascolta la tua voce”.` (the line under it) | The button has 32 characters. |
| Listen again | `Canta di nuovo` (Mercury Sing), `Ascolta di nuovo` (the Ear Lab) | In the first it is Merc who listens. |
| Microphone unavailable | `Il microfono non è disponibile.` (a sentence, advice after it), `Microfono non disponibile` (a notice) | |
| New | `Nuova` (a playlist), `Nuova canzone` (a mark in the queue), `Novità` (More) | |
| No songs yet | `Ancora nessuna canzone`, `Nessuna canzone` (a station's card) | The card is too narrow. |
| Open | `Apri` (a button), `Pieno` (how much of the room shows) | |
| Pick a song | `Scegli un brano` (Piano, Guitar), `Scegli una canzone` (Sing) | The glossary's two words for a song. |
| Songs | `Brani` (Piano, Guitar), `Canzoni` | The same. |
| The room is the picture behind your songs. | `… dietro i tuoi brani` (Piano, Guitar), `… dietro le tue canzoni` (Karaoke) | The same. |
| Play | `Riproduci` (beside Pause), `Suona` (Piano, Guitar: the hands), `Avvia` (a song that was found) | The glossary's three. |
| Play again | `Ricomincia` (the Guitar's card), `Riproduci di nuovo` (a song the app plays) | |
| Play mode | `Modalità di riproduzione` (a name alone), `Modalità` (under its heading) | Section 5. |
| Playing | `Riproduzione` (a heading), `In corso` (Home note) | |
| Practice | `Allenamento` (a heading, a run), `Pratica` (a station's card) | The glossary's two. |
| Remove | `Rimuovi` (from a list), `Elimina` (gone for good) | The glossary's two. |
| Right | `Destra` (the hand), `Sì` (an answer) | |
| Score | `Punti` (over the Guitar's figures), `Valutata` (a track's box) | A noun and a verb. |
| Sing | `Canta` (the studio's view), `Canto` (the room) | |
| Singer | `Chi canta?` (a field), `Normale` (the level) | |
| Terms | `Termini` (a link of the offer), `termini di utilizzo` (in a sentence at sign-in) | |
| The sound stopped | `L’audio si è fermato` (the phone's), `Il suono si è interrotto` (a drill's tone) | |
| Try another | `Prova con un altro` (a file), `Provane un altro` (a name) | |
| Unknown | `Senza titolo` (a song), `Artista sconosciuto` | |
| Your song | `La tua canzone`, `Canzone` (the Warm-up's last stop) | |
| {from} to {to} | `{from}-{to}` (the octave's chip), `da {from} a {to}` (a movement of the bass) | The start message's. |
| … as soon as it confirms. | once for each store | Italian names the store again. |

Two more differ by a no-break space alone. And 13 messages have a form for one, and for whole millions, where the English has a single form.

The other way round, one Italian text for two English ones: "separate stems" and "voice and music" are both `voce` and `base`; "saved", "kept" and "preserved" `conservata`; "track", "stem" and "part"
`la traccia`. All three are the glossary's.

## 7. English messages that cannot be said well in Italian as they are cut

| | Message | What Italian says now | What the code would have to do |
| --- | --- | --- | --- |
| 1 | `karaoke-songs-cloud.usedUpUntil`, `.nextFree` ("on {day}") | `Le prossime 20 canzoni: 1º gennaio.` | Hand over the day with its article (`il 1º gennaio`, `l’8 gennaio`), as a second placeholder: `Il 1º gennaio ne avrai 20.` `src/features/karaoke-room/karaoke-songs.ts:269`, `287`. |
| 2 | `instrument-rooms.partsAdded`, `.sameAs`, `.sinceAt` ("added {date}", "your run of {date}") | `3 tracce · aggiunto: 12 dicembre 2026`; `Come nella tua sessione (12 dicembre)` | The same. `ui/SongSheet.tsx:107`, `ui/RunResult.tsx:108`, `112`. |
| 3 | `karaoke-studio.elsewhereText` ("Their audio …, so they play only where …") | `… una canzone si apre solo sul dispositivo che l’ha separata.` | It stands under one song as under twenty, and does not get the count: `src/components/karaoke-studio-lines.ts:24`. |
| 4 | `lyrics-pick.*`, whose `{song}` comes ready-made | `LRCLIB non ha il testo di “Titolo”, Artista. Scegli …` | Hand over `{title}` and `{artist}`, so that each sentence can place them: `src/lib/lrclib-record.ts:178`. |
| 5 | `midi-picker.score`, `.hear`: one word for the legend and for a box | `Valutata: la traccia che suoni …` and a box `Valutata` | A message for each: `src/components/shared/MidiTrackPickerModal.tsx:58-70`, `89`, `120`. |
| 6 | `guitar-3d.toPlayhead`: one name for two buttons | `Sposta alla testina di riproduzione`, twice | One for A and one for B (`Porta A alla testina`): `src/features/guitar-tab-3d/ui/Tab3DHud.tsx:563`. |
| 7 | `midi-picker-status.loaded`, for whole millions | `1.000.000 note`, without its `di` | Nothing: no file has so many, and the form has no room for more. |
| 8 | `karaoke-stage.loadFailedWhy`, `midi-picker-status.importFailed`, `.trackNotSaved`: `{reason}` is the error's own text | `Le tracce non si sono caricate: Failed to fetch`; `File non importato: …` | A message for each reason, or the notice without one. `src/features/stem-mixer/useStemMixerAudioController.ts:1499-1504` (the card shows the bare reason, line 1500), `src/lib/use-midi-song-picker.ts:116`, `297`, `424`. On the website's Piano page the reasons come from `src/workers/piano-project-import.worker.ts:73` and `src/features/piano-project/import-piano-project-for-legacy.ts:61`, `76`, `122`, `146` as well. |

English typed into `src/components/KaraokeMobileStage.tsx` (`889`, `896-930`: "Up next", "Playlist", "Now singing", "Last up") shows only while a playlist runs. In the store app none does: the studio
hands its first song to the room and ends the playlist (`src/components/UvrPanel.tsx:936-940`). "Karaoke audio settings" (line `1470`) is a test build's.

## 8. English lines that are not true of what the screen does

The Italian follows the English in each, except the third and fourth.

| | Key | English | What the screen does |
| --- | --- | --- | --- |
| 1 | `instrument-rooms.micBusy` | The microphone is in use elsewhere. | It stands for every failure but a refusal: also where no microphone was found, and where the cause is unknown (`src/features/instrument-rooms/ui/Listening.tsx:55`; the kinds are in `src/lib/mic-errors.ts:10`). Mine says `in un’altra app`, as the note over it does. |
| 2 | `karaoke-songs-cloud.rowNone` | None left | The Options row says it to anybody with no songs, also to a singer who has never had any (`src/features/karaoke-room/karaoke-songs.ts:231-239`). |
| 3 | `karaoke-guide.whatItDoes` | What the Karaoke tab does | In the app Karaoke is a room, and none of the five tabs. Written as `la stanza Karaoke`. |
| 4 | `karaoke-room.musicLevelHint` | The pill on the stage sets it while you sing | At rest it is a round button beside the microphone, and it takes a pill's shape only while it is held. `karaoke-stage.micQuietens` calls the same control "the music button next to the mic". Written as `il pulsante accanto al microfono`. |
| 5 | `midi-picker.preserved` | Preserved | The box of a drum track is always empty and cannot be ticked, so the row reads "not preserved" (`src/components/shared/MidiTrackPickerModal.tsx:107-121`). |
