# Hand-back: German, part 4, Karaoke, the Piano, the Guitar and Mercury Pitch Cloud

Worktree `/home/user/wt/i18n-de-4`, branch `feat/native-v1-i18n-de-4`. Not pushed, not rebased, no pull request.

## 1. What is there

**36 surfaces, 1201 texts** (every plural form and every case counted), one `.messages.de.ts` beside each English file of the list,
its loader in the English module. The branch ends at **`9609c97c2`**; it starts at the glossary, `d7c339104`.

| Commit | What |
| --- | --- |
| `a05977ed9` | Karaoke's stage, room, guide, score, singing search, key and loop (7 files), and the budget of `karaoke-room` `pinned` |
| `60d1384aa` | the studio, a song's card, the playlists, the finder, the lyrics, LRCLIB's answers, the names the app saves (8), and the budget of `lrclib-record` `http` |
| `31b5c10b7` | Mercury Pitch Cloud in Karaoke (7) |
| `9306ea2c7` | the Piano, its sheet music and its imports (4) |
| `ae8a756eb` | the Guitar's four and the bars and pickers it shares with the Piano (10), and the budget of `guitar-modes` `found` |
| `ff65cd24d` | after a last reading of all 36: `cloud-offer` `songsComing` said without its repetition, and the figure in the note over the `guitar-modes` budget of `found` |
| `9609c97c2` | `docs/agent/INDEX.md`, regenerated (three sizes changed) |

The loaders went in with each group, so that no commit holds German that nothing loads.

The two tests, on `9609c97c2`:

```
src/lib/i18n/catalogs.test.ts                     Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts       Test Files  1 passed (1)   Tests  4 passed (4)
```

`node scripts/gen-agent-index.mjs --check` says up to date, and `git status` is empty. Beside the two tests I ran the type checker, ESLint and Prettier
over my 72 files alone (not over the repository): all clean. In the English modules only the loader, three budgets and their three notes changed.
`side.md` in this folder has every text beside its English, made from the last commit. In it and here `⍽` stands for a no-break space.

**For whoever puts this on `main`.** `git rebase --onto <new base> d7c339104 feat/native-v1-i18n-de-4` lays on only what is mine.
`docs/agent/INDEX.md` will conflict with the other parts' copies: regenerate it instead of merging it.

## 2. Money, subscriptions, deleting, time limits, the server

Where a line has a form each for a phone, an iPad and a tablet, the phone's stands here, marked `(3)`. A script compared the others: in all
30 lines only the device's name differs. Every line of the seven Cloud catalogs is here, the harmless ones too.

### The offer and the subscription: `cloud-offer.cloud`

| Key | English | German |
| --- | --- | --- |
| `cloud-offer` `notNow` | Not now | Nicht jetzt |
| `cloud-offer` `title` | Sing your own songs | Sing deine Songs |
| `cloud-offer` `roomTitle` | Keep training with Merc | Übe weiter mit Merc |
| `cloud-offer` `roomRuns.one` | You've had your free run of {room}. | Du hast deine Gratisrunde in „{room}“ genutzt. |
| `cloud-offer` `roomRuns.more` | You've had your free runs of {room}. | Du hast deine Gratisrunden in „{room}“ genutzt. |
| `cloud-offer` `roomWarmUp` | You've had your free warm-up. | Du hast dein kostenloses Einsingen genutzt. |
| `cloud-offer` `roomOpens` | Every Merc room, as often as you like, and your own songs to sing. | Alle Räume von Merc, so oft du willst, und deine eigenen Songs zum Singen. |
| `cloud-offer` `pickFromFiles` | Pick a song from Files | Wähle einen Song aus „Dateien“ |
| `cloud-offer` `pickFromDevice` (3) | Pick a song from your phone | Wähle einen Song von deinem Handy |
| `cloud-offer` `pickDetail` | MP3, M4A, WAV or FLAC, up to 12 minutes | MP3, M4A, WAV oder FLAC, bis zu 12 Minuten |
| `cloud-offer` `split` | Our servers take the voice out | Unser Server nimmt den Gesang heraus |
| `cloud-offer` `splitDetail` | Keep it as a quiet guide, or switch it off | Lass ihn leise mitlaufen oder schalte ihn aus |
| `cloud-offer` `sing` (3) | Sing it on this phone | Sing den Song auf diesem Handy |
| `cloud-offer` `singDetail` | Saved here. Plays offline. | Hier gespeichert. Läuft offline. |
| `cloud-offer` `staysFree` | The Sing room, the Ear Lab drills and the example songs are free without a subscription. | Der Sing-Raum, die Übungen im Ear Lab und die Beispielsongs sind ohne Abo kostenlos. |
| `cloud-offer` `carryOver.other` | Unused songs carry over, up to⍽{n} | Ungenutzte bleiben dir erhalten, bis zu⍽{n} |
| `cloud-offer` `carryOver.one` | (the other number's form) | Ungenutzte bleiben dir erhalten, bis zu⍽{n} |
| `cloud-offer` `perMonth` | a month | im Monat |
| `cloud-offer` `askingPrice` | Asking the store for the price | Der Store wird nach dem Preis gefragt |
| `cloud-offer` `retry` | Retry | Noch mal |
| `cloud-offer` `waiting.store` | Waiting for the store to confirm… | Die App wartet auf die Bestätigung vom Store⍽… |
| `cloud-offer` `waiting.appStore` | Waiting for the App Store to confirm… | Die App wartet auf die Bestätigung vom App Store⍽… |
| `cloud-offer` `waiting.googlePlay` | Waiting for Google Play to confirm… | Die App wartet auf die Bestätigung von Google Play⍽… |
| `cloud-offer` `stillWaiting.store` | Still waiting for the store. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Die App wartet noch auf den Store. Bei langsamer Verbindung dauert es länger; deine Songs kommen, sobald die Bestätigung da ist. |
| `cloud-offer` `stillWaiting.appStore` | Still waiting for the App Store. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Die App wartet noch auf den App Store. Bei langsamer Verbindung dauert es länger; deine Songs kommen, sobald die Bestätigung da ist. |
| `cloud-offer` `stillWaiting.googlePlay` | Still waiting for Google Play. A slow connection makes this take longer; your songs arrive as soon as it confirms. | Die App wartet noch auf Google Play. Bei langsamer Verbindung dauert es länger; deine Songs kommen, sobald die Bestätigung da ist. |
| `cloud-offer` `notAvailable` | Subscriptions are not available yet. | Abos sind noch nicht verfügbar. |
| `cloud-offer` `priceFailed` | The price could not be loaded. Check the connection and try again. | Der Preis konnte nicht geladen werden. Prüfe deine Verbindung und versuch es noch mal. |
| `cloud-offer` `offline` | You're offline. Connect to the internet, then try again. | Du bist offline. Verbinde dich mit dem Internet und versuch es noch mal. |
| `cloud-offer` `heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Du hast schon ein Abo, aber es gehört zu einem anderen Konto. Tippe auf „Käufe wiederherstellen“, um das Abo hierher zu holen. |
| `cloud-offer` `pending` | The purchase is waiting for approval. The songs arrive once it is approved. | Der Kauf wartet auf Genehmigung. Die Songs kommen, sobald er genehmigt ist. |
| `cloud-offer` `purchaseFailed` | The store could not complete the purchase. Try again in a moment. | Der Store konnte den Kauf nicht abschließen. Versuch es in einem Moment noch mal. |
| `cloud-offer` `subscribe` | Subscribe | Abonnieren |
| `cloud-offer` `subscribing` | Subscribing… | Wird abonniert⍽… |
| `cloud-offer` `freeAccount` | Sign up and confirm your email for 1 free song a month | Konto erstellen und E-Mail-Adresse bestätigen, um 1 kostenlosen Song im Monat zu bekommen |
| `cloud-offer` `terms` | Renews every month until you cancel. Cancel any time in Settings. | Verlängert sich jeden Monat, bis du kündigst. Das geht jederzeit in den Einstellungen. |
| `cloud-offer` `restorePurchase` | Restore purchase | Käufe wiederherstellen |
| `cloud-offer` `restoring` | Restoring… | Wiederherstellen⍽… |
| `cloud-offer` `termsLink` | Terms | AGB |
| `cloud-offer` `privacyLink` | Privacy | Datenschutz |
| `cloud-offer` `subscribed` | You're subscribed | Dein Abo ist aktiv |
| `cloud-offer` `close` | Close | Schließen |
| `cloud-offer` `songsHere.other` | {n} songs a month are yours. | {n} Songs im Monat gehören dir. |
| `cloud-offer` `songsHere.one` | (the other number's form) | {n} Song im Monat gehört dir. |
| `cloud-offer` `songsComing` | Your songs are on their way. They arrive in a moment. | Deine Songs sind unterwegs und gleich da. |
| `cloud-offer` `songsLate` | Your songs arrive within a few minutes. | Deine Songs kommen innerhalb weniger Minuten. |
| `cloud-offer` `keepWithAccount` (3) | Keep them with an account, so your subscription and your songs follow you to a new phone. | Behalte sie mit einem Konto, damit dein Abo und deine Songs mit auf ein neues Handy kommen. |
| `cloud-offer` `signIn` | Sign in | Anmelden |
| `cloud-offer` `later` | Later | Später |
| `cloud-offer` `done` | Done | Fertig |

Three words stand for the whole part: a song that is used is `verbraucht`, one that comes back `zurückbekommen`, and what the English calls
`our servers` is `unser Server`, as the glossary has it (`split` is the one line where the English has the plural).

### Songs of the month, in Karaoke and in Settings: `karaoke-songs.cloud`

| Key | English | German |
| --- | --- | --- |
| `karaoke-songs-cloud` `perMonth.other` | {n} songs a month | {n} Songs im Monat |
| `karaoke-songs-cloud` `perMonth.one` | (the other number's form) | {n} Song im Monat |
| `karaoke-songs-cloud` `chipOfMonth.other` | {n} of {total} songs left | Noch {n} von {total} Songs |
| `karaoke-songs-cloud` `chipOfMonth.one` | (the other number's form) | Noch {n} von {total} Songs |
| `karaoke-songs-cloud` `chip.one` | {n} song left | Noch {n} Song |
| `karaoke-songs-cloud` `chip.other` | {n} songs left | Noch {n} Songs |
| `karaoke-songs-cloud` `chipFree` | Your free song this month | Dein kostenloser Song diesen Monat |
| `karaoke-songs-cloud` `importWithCloud` (3) | Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription. | Ein beliebiger Song aus „Dateien“. Unser Server trennt den Gesang von der Musik, und danach bleibt der Song auf diesem Handy. Teil des Abos. |
| `karaoke-songs-cloud` `importFiles` | Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes. | Songs aus „Dateien“: MP3, M4A, WAV oder FLAC, bis zu 12 Minuten. |
| `karaoke-songs-cloud` `usesOfMonth.other` | Uses {n} of your {total} songs this month. | Verbraucht {n} von deinen {total} Songs in diesem Monat. |
| `karaoke-songs-cloud` `usesOfMonth.one` | (the other number's form) | Verbraucht {n} von deinen {total} Songs in diesem Monat. |
| `karaoke-songs-cloud` `uses.other` | Uses {n} of your songs. | Verbraucht {n} von deinen Songs. |
| `karaoke-songs-cloud` `uses.one` | (the other number's form) | Verbraucht {n} von deinen Songs. |
| `karaoke-songs-cloud` `leftAfter.other` | {n} left after this. | Danach hast du noch {n} übrig. |
| `karaoke-songs-cloud` `leftAfter.one` | (the other number's form) | Danach hast du noch {n} übrig. |
| `karaoke-songs-cloud` `collectOne` (3) | Open Mercury Pitch within about a day to save it to this phone. | Öffne Mercury Pitch innerhalb von etwa einem Tag, um den Song auf diesem Handy zu speichern. |
| `karaoke-songs-cloud` `collectMore` (3) | Open Mercury Pitch within about a day to save them to this phone. | Öffne Mercury Pitch innerhalb von etwa einem Tag, um die Songs auf diesem Handy zu speichern. |
| `karaoke-songs-cloud` `rowOfMonth` | Songs this month | Songs diesen Monat |
| `karaoke-songs-cloud` `rowOfMonthLeft.other` | {n} of {total} left | Noch {n} von {total} |
| `karaoke-songs-cloud` `rowOfMonthLeft.one` | (the other number's form) | Noch {n} von {total} |
| `karaoke-songs-cloud` `row` | Songs | Songs |
| `karaoke-songs-cloud` `rowLeft.other` | {n} left | Noch {n} |
| `karaoke-songs-cloud` `rowLeft.one` | (the other number's form) | Noch {n} |
| `karaoke-songs-cloud` `rowNone` | None left | Keine mehr übrig |
| `karaoke-songs-cloud` `usedUp.other` | You've used all your songs this month. {n} more next month. | Du hast diesen Monat alle deine Songs verbraucht. Nächsten Monat kommen {n} neue. |
| `karaoke-songs-cloud` `usedUp.one` | (the other number's form) | Du hast diesen Monat alle deine Songs verbraucht. Nächsten Monat kommt {n} neuer. |
| `karaoke-songs-cloud` `usedUpUntil.other` | You've used all your songs this month. {n} more on {day}. | Du hast diesen Monat alle deine Songs verbraucht. Am {day} kommen {n} neue. |
| `karaoke-songs-cloud` `usedUpUntil.one` | (the other number's form) | Du hast diesen Monat alle deine Songs verbraucht. Am {day} kommt {n} neuer. |
| `karaoke-songs-cloud` `nextFree` | Your next free song comes on {day}. | Am {day} kommt dein nächster kostenloser Song. |
| `karaoke-songs-cloud` `confirmEmail` | Confirm your email for 1 free song a month. | Bestätige deine E-Mail-Adresse, um 1 kostenlosen Song im Monat zu bekommen. |
| `karaoke-songs-cloud` `notSubscribed` | Not subscribed | Kein Abo |
| `karaoke-songs-cloud` `subscribed` | Subscribed | Abo aktiv |
| `karaoke-songs-cloud` `renews` | Subscribed, renews on {day} | Verlängert sich am {day} |
| `karaoke-songs-cloud` `restored` | Your Mercury Pitch Cloud subscription is restored. | Dein Abo von Mercury Pitch Cloud ist wiederhergestellt. |
| `karaoke-songs-cloud` `nothingToRestore` | No Mercury Pitch Cloud subscription was found to restore. | Es wurde kein Abo von Mercury Pitch Cloud zum Wiederherstellen gefunden. |
| `karaoke-songs-cloud` `purchasesUnavailable` | Purchases are not available yet. | Käufe sind noch nicht verfügbar. |
| `karaoke-songs-cloud` `restoreFailed` | The store could not restore purchases. Try again in a moment. | Der Store konnte die Käufe nicht wiederherstellen. Versuch es in einem Moment noch mal. |
| `karaoke-songs-cloud` `carried` | Your Mercury Pitch Cloud subscription is on this account now. | Dein Abo von Mercury Pitch Cloud gehört jetzt zu diesem Konto. |

### The import sheet: `karaoke-import.cloud`

| Key | English | German |
| --- | --- | --- |
| `karaoke-import-cloud` `importSong` | Import a song | Song importieren |
| `karaoke-import-cloud` `separateOne` | Separate this song? | Diesen Song trennen? |
| `karaoke-import-cloud` `separateMore.other` | Separate {n} songs? | {n} Songs trennen? |
| `karaoke-import-cloud` `separateMore.one` | (the other number's form) | {n} Song trennen? |
| `karaoke-import-cloud` `sends.one` | Sends: this song to our server, which splits it into voice and music. | Dieser Song wird an unseren Server gesendet, der ihn in Gesang und Musik trennt. |
| `karaoke-import-cloud` `sends.more` | Sends: these songs to our server, which splits them into voice and music. | Diese Songs werden an unseren Server gesendet, der sie in Gesang und Musik trennt. |
| `karaoke-import-cloud` `keepOpenOne.halfMinute` | Keep Mercury Pitch open while it is sent, about half a minute. | Lass Mercury Pitch geöffnet, während der Song gesendet wird, etwa eine halbe Minute. |
| `karaoke-import-cloud` `keepOpenOne.minute` | Keep Mercury Pitch open while it is sent, about a minute. | Lass Mercury Pitch geöffnet, während der Song gesendet wird, etwa eine Minute. |
| `karaoke-import-cloud` `keepOpenMore.halfMinute` | Keep Mercury Pitch open while they are sent, about half a minute. | Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa eine halbe Minute. |
| `karaoke-import-cloud` `keepOpenMore.minute` | Keep Mercury Pitch open while they are sent, about a minute. | Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa eine Minute. |
| `karaoke-import-cloud` `keepOpenMinutes.other` | Keep Mercury Pitch open while they are sent, about {n} minutes. | Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa {n}⍽Minuten. |
| `karaoke-import-cloud` `keepOpenMinutes.one` | (the other number's form) | Lass Mercury Pitch geöffnet, während die Songs gesendet werden, etwa {n}⍽Minute. |
| `karaoke-import-cloud` `carriesOn` | The separating carries on if you leave. | Das Trennen läuft weiter, auch wenn du die App verlässt. |
| `karaoke-import-cloud` `leftOut` | Left out: {title}. {why}. | Nicht dabei: „{title}“. {why}. |
| `karaoke-import-cloud` `noneLeft` | No songs left for it | Dafür ist kein Song mehr übrig |
| `karaoke-import-cloud` `separate` | Separate | Trennen |
| `karaoke-import-cloud` `cancel` | Cancel | Abbrechen |
| `karaoke-import-cloud` `usedUp` | No songs left this month | Diesen Monat sind keine Songs mehr übrig |
| `karaoke-import-cloud` `stillPlay` (3) | The songs you imported stay on this phone and still play. | Deine importierten Songs bleiben auf diesem Handy und laufen weiterhin. |
| `karaoke-import-cloud` `ok` | OK | OK |

`leftOut` takes a whole sentence from the queue's catalog as its `{why}`: `Nicht dabei: „Canon“. Dieser Song ist zu groß.`

### The queue, and what goes wrong in it: `karaoke-queue.cloud`

| Key | English | German |
| --- | --- | --- |
| `karaoke-queue-cloud` `empty` | This file is empty | Diese Datei ist leer |
| `karaoke-queue-cloud` `emptyText` | Choose {title} again from Files. Nothing was used. | Wähle „{title}“ noch mal aus „Dateien“. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `notASong` | This file cannot be separated | Diese Datei lässt sich nicht trennen |
| `karaoke-queue-cloud` `notASongText` | Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used. | Songs können MP3, M4A, WAV oder FLAC sein. „{title}“ ist nichts davon. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `tooBig` | This song is too big | Dieser Song ist zu groß |
| `karaoke-queue-cloud` `tooBigText` | Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used. | Songs bis zu 50⍽MB lassen sich trennen. „{title}“ hat {mb}⍽MB. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `tooLong` | This song is too long | Dieser Song ist zu lang |
| `karaoke-queue-cloud` `tooLongText` | Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used. | Songs bis zu 12 Minuten lassen sich trennen. „{title}“ dauert {length}⍽Minuten. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `noRoom` (3) | Not enough space on this phone | Nicht genug Platz auf diesem Handy |
| `karaoke-queue-cloud` `noRoomText` | Free up about {mb} MB and try again. Nothing was used. | Mach etwa {mb}⍽MB frei und versuch es noch mal. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `noRoomForCopyText` | Free up some space and try again. Nothing was used. | Mach etwas Platz frei und versuch es noch mal. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `onItsWay` | {title} is already on its way | „{title}“ ist schon unterwegs |
| `karaoke-queue-cloud` `onItsWayText` | It is in your songs as soon as it is ready. Nothing was used. | Sobald der Song fertig ist, steht er unter deinen Songs. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `alreadyYours` | {title} is already in your songs | „{title}“ steht schon unter deinen Songs |
| `karaoke-queue-cloud` `alreadyYoursText` | Nothing was used. | Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `queueFull` | The queue is full | Die Warteschlange ist voll |
| `karaoke-queue-cloud` `queueFullText` | Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | Es können bis zu 15 Songs gleichzeitig warten. Importiere diesen, sobald ein paar fertig sind. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `waitingTurn` | Waiting to be sent | Wartet auf Versand |
| `karaoke-queue-cloud` `waitingNetwork` (3) | Waiting for a connection. It is sent when the phone is back online. | Wartet auf eine Verbindung. Der Song wird gesendet, sobald das Handy wieder online ist. |
| `karaoke-queue-cloud` `waitingSongs` | Waiting for your songs to come back | Wartet, bis du wieder Songs hast |
| `karaoke-queue-cloud` `waitingSubscribe` | Waiting: subscribe to continue | Wartet: Mit einem Abo geht es weiter |
| `karaoke-queue-cloud` `sending` | Sending · {percent} | Wird gesendet · {percent} |
| `karaoke-queue-cloud` `sendingAgain` | Sending again · {percent} | Wird noch mal gesendet · {percent} |
| `karaoke-queue-cloud` `sendingAgainClosed` | Sending again · {percent}. The app closed before it finished. | Wird noch mal gesendet · {percent}. Die App wurde geschlossen, bevor alles gesendet war. |
| `karaoke-queue-cloud` `busy` | The studio is busy. Trying again in a minute. | Unser Server ist ausgelastet. In einer Minute versucht es die App noch mal. |
| `karaoke-queue-cloud` `queued` | Waiting for a studio slot | Wartet, bis unser Server frei ist |
| `karaoke-queue-cloud` `separating` | Separating · {percent} | Wird getrennt · {percent} |
| `karaoke-queue-cloud` `saving` (3) | Saving to this phone | Wird auf diesem Handy gespeichert |
| `karaoke-queue-cloud` `notSeparated` | This song could not be separated. It was given back. | Dieser Song konnte nicht getrennt werden. Du hast den Song zurückbekommen. |
| `karaoke-queue-cloud` `expired` (3) | This song expired on the server before it reached your phone. | Dieser Song ist auf unserem Server abgelaufen, bevor er auf deinem Handy ankam. |
| `karaoke-queue-cloud` `storageFull` (3) | Not enough space on this phone. Free up about 20 MB. | Nicht genug Platz auf diesem Handy. Mach etwa 20⍽MB frei. |
| `karaoke-queue-cloud` `notSaved` (3) | The song could not be saved to this phone. | Der Song konnte nicht auf diesem Handy gespeichert werden. |
| `karaoke-queue-cloud` `notSent` | This song could not be sent. Nothing was used. | Dieser Song konnte nicht gesendet werden. Es wurde kein Song verbraucht. |
| `karaoke-queue-cloud` `copyGone` (3) | The copy of this song on this phone is gone. Choose it again from Files. | Die Kopie dieses Songs auf diesem Handy ist weg. Wähle den Song noch mal aus „Dateien“. |
| `karaoke-queue-cloud` `againUses` | Separating it again uses a song. | Noch mal trennen verbraucht einen Song. |
| `karaoke-queue-cloud` `separateAgain` | Separate again | Noch mal trennen |
| `karaoke-queue-cloud` `askSupport` | Ask support | Hilfe holen |
| `karaoke-queue-cloud` `tryAgain` | Try again | Noch mal |
| `karaoke-queue-cloud` `subscribe` | Subscribe | Abonnieren |
| `karaoke-queue-cloud` `remove` | Remove | Löschen |
| `karaoke-queue-cloud` `keepOpen` | Keep Mercury Pitch open until {title} is sent. | Lass Mercury Pitch geöffnet, bis „{title}“ gesendet ist. |
| `karaoke-queue-cloud` `ready` | {title} is ready to sing. | „{title}“ ist bereit zum Singen. |
| `karaoke-queue-cloud` `open` | Open | Öffnen |
| `karaoke-queue-cloud` `newSong` | New | Neu |
| `karaoke-queue-cloud` `untitled` | Untitled song | Ohne Titel |

`remove` is `Löschen`, because the button also deletes the copy the app has made (`removeImport` in `karaoke-import-queue.ts`). See section 5.

### Cloud's lines in the room and the studio: `karaoke-room.cloud`, `karaoke-studio.cloud`

| Key | English | German |
| --- | --- | --- |
| `karaoke-room-cloud` `separating.other` | Separating {n} | {n} werden getrennt |
| `karaoke-room-cloud` `separating.one` | (the other number's form) | {n} wird getrennt |
| `karaoke-room-cloud` `importsAppear` | Songs you import appear here. | Hier erscheinen die Songs, die du importierst. |
| `karaoke-room-cloud` `onServer` | The server still has it, and downloading it again uses no song. | Unser Server hat den Song noch. Noch mal laden verbraucht keinen Song. |
| `karaoke-room-cloud` `downloadAgain` | Download again | Noch mal laden |
| `karaoke-room-cloud` `importAgain` | Remove it, then import it again from Files. Separating it again uses a song. | Entferne den Song und importiere ihn noch mal aus „Dateien“. Noch mal trennen verbraucht einen Song. |
| `karaoke-room-cloud` `importInstead` | Import a song instead | Lieber einen Song importieren |
| `karaoke-room-cloud` `turnsSong` | It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | Hier wird aus {song} Karaoke: Gesang und Musik werden in eigene Spuren getrennt. So kannst du den Originalgesang stummschalten und die Band behalten, und die App wertet deine Tonhöhe anhand der echten Melodie. |
| `karaoke-room-cloud` `songFile` | a song file you own | deiner eigenen Songdatei |
| `karaoke-room-cloud` `bringYourOwn` | Bring your own MP3, M4A, WAV or FLAC | Eigene Dateien: MP3, M4A, WAV oder FLAC |
| `karaoke-room-cloud` `nothingStreamed` | Nothing is streamed or downloaded for you. | Es wird nichts für dich gestreamt oder heruntergeladen. |
| `karaoke-room-cloud` `youSupply` | You supply the audio, and our server separates it. | Du bringst das Audio mit, und unser Server trennt es. |
| `karaoke-room-cloud` `addSong` | Add a song | Füge einen Song hinzu |
| `karaoke-room-cloud` `importSong` | Import a song | Song importieren |
| `karaoke-room-cloud` `tapImport` | Tap Import a song | Tippe auf „Song importieren“ |
| `karaoke-room-cloud` `tapImportText` | Above the songs here, and in the Karaoke room's Songs list. | Der Knopf steht hier über den Songs und im Karaoke-Raum in der Liste „Songs“. |
| `karaoke-room-cloud` `pickFromFiles` | Pick songs from Files | Wähle Songs aus „Dateien“ |
| `karaoke-room-cloud` `pickFromFilesText` | MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate. | MP3, M4A, WAV oder FLAC, jeweils bis zu 12 Minuten. Du siehst vorher, wie viele Songs das verbraucht, und gesendet wird erst, wenn du auf „Trennen“ tippst. |
| `karaoke-room-cloud` `tapSeparate` | Tap Separate | Tippe auf „Trennen“ |
| `karaoke-room-cloud` `tapSeparateText` | Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got. | Unser Server trennt jeden Song in Gesang und Musik. Im Karaoke-Raum zeigt seine Zeile unter „Deine Songs“, wie weit er ist. |
| `karaoke-room-cloud` `findsYourSong` | {name} finds one of your songs when you sing or hum it. In the studio it's called {sing}, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room. | {name} findet einen deiner Songs, wenn du ihn singst oder summst. Im Studio heißt es {sing} und steht hinter dem Zahnrad unter „Ansicht“. Es kennt jeden Song, den du im Studio trennst, es sei denn, du schaltest das in den Einstellungen aus. Außerdem lernt es jeden Song mit Noten kennen, solange Mercury Sing im Karaoke-Raum geöffnet ist. |
| `karaoke-studio-cloud` `interrupted` | Interrupted. Please retry. | Unterbrochen. Noch mal starten. |
| `karaoke-studio-cloud` `looking` | Looking for the original | Das Original wird gesucht |
| `karaoke-studio-cloud` `lookingText` | It is kept until the song is ready. | Es bleibt gespeichert, bis der Song fertig ist. |
| `karaoke-studio-cloud` `kept` | Original song kept | Das Original ist noch da |
| `karaoke-studio-cloud` `keptText` | Process it again to finish creating karaoke stems. | Verarbeite den Song neu, um die Karaoke-Spuren fertigzustellen. |
| `karaoke-studio-cloud` `gone` | The original is gone | Das Original ist weg |
| `karaoke-studio-cloud` `goneText` | Delete this card, or import the song again. | Lösche diese Karte oder importiere den Song noch mal. |

### For Google Play's reviewers: `review-access.cloud`

| Key | English | German |
| --- | --- | --- |
| `review-access-cloud` `group` | App review | App-Prüfung |
| `review-access-cloud` `row` | Review access | Zugang für die App-Prüfung |
| `review-access-cloud` `rowNote` | For Google Play's reviewers | Für die Prüfung durch Google Play |
| `review-access-cloud` `code` | Review code | Prüfcode |
| `review-access-cloud` `redeem` | Redeem | Einlösen |
| `review-access-cloud` `checking` | Checking… | Wird geprüft⍽… |
| `review-access-cloud` `granted.one` | {n} song is yours. | {n} Song gehört dir. |
| `review-access-cloud` `granted.other` | {n} songs are yours. | {n} Songs gehören dir. |
| `review-access-cloud` `already` | This account has its review songs already. | Dieses Konto hat seine Songs für die App-Prüfung schon. |
| `review-access-cloud` `wrongCode` | That code is not right. | Dieser Code stimmt nicht. |
| `review-access-cloud` `tooManyTries` | Too many tries. Try again in an hour. | Zu viele Versuche. Versuch es in einer Stunde noch mal. |
| `review-access-cloud` `usedUp` | Review access is used up. | Der Zugang für die App-Prüfung ist aufgebraucht. |
| `review-access-cloud` `notAvailable` | Review access is not available yet. | Der Zugang für die App-Prüfung ist noch nicht verfügbar. |
| `review-access-cloud` `notChecked` | The code could not be checked. Try again. | Der Code konnte nicht geprüft werden. Versuch es noch mal. |
| `review-access-cloud` `noAnswer` | The server could not be reached. Try again. | Mercury Pitch antwortet nicht. Versuch es noch mal. |

### Deleting, outside Cloud

| Key | English | German |
| --- | --- | --- |
| `karaoke-room` `removeFrom` (3) | Remove from this phone | Von diesem Handy löschen |
| `karaoke-room` `gone` (3) | {title} is no longer on this phone. | „{title}“ ist nicht mehr auf diesem Handy. |
| `karaoke-room` `remove` | Remove | Entfernen |
| `karaoke-song-card` `deleteCard` | Delete this card. | Lösche diese Karte. |
| `karaoke-song-card` `deleteSong` | Delete this song | Diesen Song löschen |
| `karaoke-song-card` `deleteTitle` | Delete this song? | Diesen Song löschen? |
| `karaoke-song-card` `deleteText` (3) | It leaves this phone, with everything made from it. This cannot be undone. | Der Song wird von diesem Handy gelöscht, mit allem, was daraus entstanden ist. Das lässt sich nicht rückgängig machen. |
| `karaoke-song-card` `delete` | Delete | Löschen |
| `karaoke-song-card` `cancel` | Cancel | Abbrechen |
| `karaoke-song-card` `deleted` | Song deleted | Song gelöscht |
| `karaoke-song-card` `notFullyDeleted` | This song did not fully delete: it can come back after a reload. Delete it again. | Dieser Song wurde nicht ganz gelöscht: Nach einem Neustart der App kann er wieder auftauchen. Lösche ihn noch mal. |
| `karaoke-song-card` `leaveGroup` | Remove from group | Aus der Gruppe nehmen |
| `karaoke-studio` `deleteAllTip` | Delete all songs | Alle Songs löschen |
| `karaoke-studio` `deleteAllTitle` | Delete all songs? | Alle Songs löschen? |
| `karaoke-studio` `deleteAllText` (3) | Everything you imported leaves this phone. The example songs stay in the Karaoke room. This cannot be undone. | Alles, was du importiert hast, wird von diesem Handy gelöscht. Die Beispielsongs bleiben im Karaoke-Raum. Das lässt sich nicht rückgängig machen. |
| `karaoke-studio` `deleteAll` | Delete all | Alle löschen |
| `karaoke-studio` `allDeleted` | All songs deleted | Alle Songs gelöscht |
| `karaoke-studio` `deleteGroupAndSongs` | Delete group and its songs | Gruppe und ihre Songs löschen |
| `karaoke-studio` `deleteGroup` | Delete group | Gruppe löschen |
| `karaoke-studio` `deleteGroupTitle` | Delete "{group}"? | „{group}“ löschen? |
| `karaoke-studio` `emptyGroupGoes` | The empty group will be removed. | Die leere Gruppe wird gelöscht. |
| `karaoke-studio` `groupSongsGo.one` | {n} song and its saved stems will be permanently deleted. | {n} Song und seine gespeicherten Spuren werden endgültig gelöscht. |
| `karaoke-studio` `groupSongsGo.other` | {n} songs and their saved stems will be permanently deleted. | {n} Songs und ihre gespeicherten Spuren werden endgültig gelöscht. |
| `karaoke-studio` `cannotUndo` | This cannot be undone. | Das lässt sich nicht rückgängig machen. |
| `karaoke-studio` `deletingGroup` | Deleting… | Wird gelöscht⍽… |
| `karaoke-studio` `groupNotDeleted` | Could not delete the group. Your songs are still available. | Die Gruppe konnte nicht gelöscht werden. Deine Songs sind noch da. |
| `karaoke-playlists` `delete` | Delete playlist | Playlist löschen |
| `karaoke-playlists` `deleteTitle` | Delete playlist? | Playlist löschen? |
| `karaoke-playlists` `deleteText` | Delete {playlist}? This only removes the playlist. Your songs and recordings stay in the library. | „{playlist}“ löschen? Gelöscht wird nur die Playlist. Deine Songs und Aufnahmen bleiben in der Bibliothek. |
| `karaoke-playlists` `remove` | Remove | Entfernen |
| `piano-room` `songNotRemoved` | {song} could not be removed. Try again. | „{song}“ konnte nicht gelöscht werden. Versuch es noch mal. |
| `midi-picker` `removeSong` | Remove imported song | Importierten Song löschen |
| `guitar-tools` `clear` | Clear | Löschen |
| `guitar-modes` `clearNotes` | Clear Notes | Töne löschen |
| `control-bar` `clearLoop` | Clear loop points | Anfang und Ende des Loops löschen |

`gone` stands over `remove`: the song has left the phone already, and the button only takes its row away, so it is `Entfernen` there.

### What is kept, and where

| Key | English | German |
| --- | --- | --- |
| `karaoke-score` `keep` | Keep in Hear Yourself | In „Hör dir zu“ behalten |
| `karaoke-score` `keeping` | Keeping take | Aufnahme wird gespeichert |
| `karaoke-score` `kept` | Kept in Hear Yourself | In „Hör dir zu“ gespeichert |
| `karaoke-score` `replayPreparing` | Preparing your private microphone replay on this device. | Deine private Mikrofonaufnahme wird auf diesem Gerät vorbereitet. |
| `karaoke-score` `replayReady` | Dry microphone audio is ready. Nothing is saved until you keep it. | Die Mikrofonaufnahme ohne Effekte ist bereit. Es wird nichts gespeichert, bis du sie behältst. |
| `karaoke-score` `replayKeeping` | Keeping this take in Hear Yourself on this device. | Die Aufnahme wird auf diesem Gerät in „Hör dir zu“ gespeichert. |
| `karaoke-score` `replayKept` | Kept in Hear Yourself. The song audio was not stored. | In „Hör dir zu“ gespeichert. Der Song selbst wurde nicht mitgespeichert. |
| `karaoke-score` `replayNotKept` | The take could not be kept. Your temporary replay is still ready. | Die Aufnahme konnte nicht gespeichert werden. Vorübergehend ist sie aber noch verfügbar. |
| `karaoke-score` `replayNoSpace` | This device does not have enough local space for the take. | Auf diesem Gerät ist nicht genug Platz für die Aufnahme. |
| `karaoke-score` `replayEmpty` | Your score is safe, but no replay audio was captured. Check the selected microphone and try again. | Dein Ergebnis bleibt erhalten, aber es wurde kein Ton aufgenommen. Prüfe das gewählte Mikrofon und versuch es noch mal. |
| `karaoke-score` `replayUnreadable` (3) | Your score is safe, but the replay could not be prepared on this phone. | Dein Ergebnis bleibt erhalten, aber die Aufnahme konnte auf diesem Handy nicht vorbereitet werden. |
| `karaoke-score` `takeKept` | Voice take kept in Hear Yourself on this device. | Die Aufnahme deiner Stimme ist auf diesem Gerät in „Hör dir zu“ gespeichert. |
| `karaoke-playlists` `autoSave` | Changes save automatically | Änderungen werden automatisch gespeichert |
| `karaoke-song-card` `compactCopyTip` | Received from another device at travel quality. The full-quality original stays on the device that separated it. | Von einem anderen Gerät empfangen, in Standardqualität. Das Original in voller Qualität bleibt auf dem Gerät, das den Song getrennt hat. |
| `karaoke-song-card` `saving` | Saving stems… | Spuren werden gespeichert⍽… |
| `karaoke-song-card` `cancelled` | Canceled before completion | Vor dem Ende abgebrochen |
| `karaoke-song-card` `interrupted` | Interrupted before completion | Vor dem Ende unterbrochen |
| `karaoke-studio` `elsewhereText` (3) | Their audio is not on this phone, so they play only where they were separated. | Das Audio ist nicht auf diesem Handy, deshalb laufen diese Songs nur dort, wo sie getrennt wurden. |
| `karaoke-studio` `standardCopy` | synced copy, standard quality | Kopie in Standardqualität |
| `karaoke-studio` `highCopy` | synced copy, high quality | Kopie in hoher Qualität |
| `karaoke-room` `examplesNote` (3) | Part of the app: they play with the phone offline. | Teil der App: Die Songs laufen auch, wenn dein Handy offline ist. |
| `karaoke-room` `pickerCaption` (3) | The room is the picture behind your songs. Your choice stays on this phone. | Der Raum ist das Bild hinter deinen Songs. Deine Wahl bleibt auf diesem Handy. |
| `karaoke-room` `unreadable` (3) | {title} could not be read from this phone. Try it again in a moment. | „{title}“ konnte auf diesem Handy nicht gelesen werden. Versuch es in einem Moment noch mal. |
| `karaoke-guide` `nothingStreamed` | Nothing is streamed or downloaded. | Es wird nichts gestreamt und nichts heruntergeladen. |
| `karaoke-guide` `playOffline` | The example songs play offline. | Die Beispielsongs laufen offline. |
| `karaoke-stage` `stemsLost` | Stems could not be loaded. Audio data may have been lost after a page reload. | Die Spuren konnten nicht geladen werden. Vielleicht sind die Audiodaten beim Neuladen der Seite verloren gegangen. |
| `piano-room` `backingNotSaved` | Backing-track choice changed for this session but could not be saved. Try again. | Die neue Auswahl der Begleitspuren gilt für diese Sitzung, konnte aber nicht gespeichert werden. Versuch es noch mal. |
| `piano-project-import` `invalid` | The imported Piano project failed validation and was not saved. | Das importierte Klavierprojekt ist ungültig und wurde nicht gespeichert. |
| `piano-project-import` `noRoom` | The Piano project was not saved because device storage is full. | Das Klavierprojekt wurde nicht gespeichert, weil der Speicher voll ist. |
| `piano-project-import` `notSaved` | The Piano project could not be saved on this device. | Das Klavierprojekt konnte auf diesem Gerät nicht gespeichert werden. |
| `midi-picker-status` `trackNotSaved` | Track choice not saved: {reason} | Auswahl der Spur nicht gespeichert: {reason} |

### Somebody else's server, and what takes time

| Key | English | German |
| --- | --- | --- |
| `lyrics-pick` `empty` | LRCLIB has no lyrics for {song}. Pick another version, or add your own. | LRCLIB hat keinen Songtext zu {song}. Wähle eine andere Version oder füge selbst einen hinzu. |
| `lyrics-pick` `instrumental` | LRCLIB lists {song} as instrumental, with no lyrics. Pick another version, or add your own. | LRCLIB führt {song} als Instrumental. Wähle eine andere Version oder füge selbst einen Text hinzu. |
| `lyrics-pick` `unreadable` | LRCLIB sent something that is not lyrics for {song}. Pick another version, or add your own. | Was LRCLIB zu {song} schickt, ist kein Text. Wähle eine andere Version oder füge selbst einen hinzu. |
| `lyrics-pick` `http` | LRCLIB could not send the lyrics for {song} (error {status}). Try again in a moment, or pick another version. | LRCLIB konnte den Text zu {song} nicht liefern (Fehler {status}). Versuch es in einem Moment noch mal oder wähle eine andere Version. |
| `lyrics-pick` `timeout` | LRCLIB took too long to answer. Check the connection, then pick the song again. | LRCLIB antwortet zu langsam. Prüfe deine Verbindung und wähle den Song noch mal. |
| `lyrics-pick` `offline` | LRCLIB could not be reached. Check the connection, then pick the song again. | LRCLIB ist nicht erreichbar. Prüfe deine Verbindung und wähle den Song noch mal. |
| `karaoke-stage` `updateSystem` | {system} 26 or later streams it: update {system} in Settings, General, Software Update. Or choose another song. | Ab {system} 26 lädt der Song weiter, während er läuft: Aktualisiere {system} unter „Einstellungen“, „Allgemein“, „Softwareupdate“. Oder wähle einen anderen Song. |
| `karaoke-stage` `updateWebView` | An updated Android System WebView streams it: update it in Google Play. Or choose another song. | Mit einer neueren Version von Android System WebView lädt der Song weiter, während er läuft: Hol dir das Update bei Google Play. Oder wähle einen anderen Song. |
| `karaoke-stage` `tooLong` (3) | This song is too long for this phone to find its notes. The music and the lyrics still play. | Dieser Song ist so lang, dass dieses Handy seine Noten nicht finden kann. Musik und Songtext laufen trotzdem. |
| `key-shift` `finding` | Finding the melody first. This takes a moment. | Zuerst wird die Melodie gesucht. Das dauert einen Moment. |
| `key-shift` `stillLoading` | The song is still loading. Press Find my key again once it plays. | Der Song lädt noch. Tippe noch mal auf „Meine Tonart finden“, sobald er läuft. |

(`lyrics-pick` is the catalog in `src/lib/lrclib-record.messages.ts`.)

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| Key | English | German | The other choice | Why |
| --- | --- | --- | --- | --- |
| `cloud-offer` `pending` | The purchase is waiting for approval. The songs arrive once it is approved. | Der Kauf wartet auf Genehmigung. Die Songs kommen, sobald er genehmigt ist. | `Der Kauf muss noch erlaubt werden. Die Songs kommen danach.` | The purchase a parent or a bank has to approve. The glossary keeps `genehmigen` out of the sign-in; for a purchase it is the exact word, and an official one. I did not see what the two stores call it on a German phone. |
| `karaoke-queue-cloud` `remove` | Remove | Löschen | `Entfernen` | Two rows of the glossary disagree (section 5). It deletes the copy the app has made, and the singer's file stays where it was. |
| `karaoke-score` `replayHeading` | Private voice history | Deine privaten Aufnahmen | `Dein privater Verlauf` | The English says "voice history", the page says "Hear Yourself", and what lies there are recordings. I named what lies there. |
| `karaoke-sing` `singing` | Singing... | Das Mikrofon hört zu⍽… | `Du singst⍽…` | The English says what the singer does. The line shows from the first second, before anybody sings, so I say what the app does, in the glossary's words. |
| `guitar-modes` `callPhase.responseImprov` | Improvise your reply! | Jetzt improvisierst du! | `Improvisiere die Antwort!` | It would fit (160.4 px), but the line before it is `Hör dir die Antwort an`, so `die Antwort` could be the one just heard. `deine Antwort` is 27 characters of 25 and too wide by 5 px. |
| `piano-room` `guide` | Piano guide | Klavier zum Mitspielen | `Klavierraum` | The room's name, over the notes or the sheet music, whichever is open. "Guide" has no short German word here, so I said what the piano is for. |
| `sheet-music` `scrub` | Scrub | Spulen | `Ziehen` | `Spulen` is a tape recorder's word that Germans still use for video. `Ziehen` says the gesture and not what it does. |
| `guitar-tools` `locked` | Locked | Sitzt | `Gehalten` | The string has stood in tune for a moment. `Sitzt` is what a guitarist says; alone in a pill it is terse. |
| `run-score` `grade.perfect` | Pitch Perfect! | Perfekt getroffen! | `Perfekte Tonhöhe!` | "Pitch perfect" is a pun German does not have. The same in `guitar-3d`. |
| `guitar-tools` `presetName.basic-rock` | Basic Rock | Rock | `Einfacher Rock` | `Rock` drops "basic". With the adjective it is also a plain skirt. |

And these, with less doubt:

| Key | English | German | The other choice | Why |
| --- | --- | --- | --- | --- |
| `guitar-modes` `modeName.noteQuiz` | Note Quiz | Tonquiz | `Notenquiz` | The quiz asks for places on the neck, not for written notes, and the glossary keeps `Ton` for what sounds. |
| `guitar-modes` `hud.singToFretboard` | Sing to fretboard | Vom Singen aufs Griffbrett | `Singen auf dem Griffbrett` | That would say one sings on the neck. |
| `guitar-modes` `callPhase.feedback` | Round feedback | So war die Runde | `Auswertung der Runde` | Friendlier, and the row shows the score beside it. |
| `cloud-offer` `splitDetail` | Keep it as a quiet guide, or switch it off | Lass ihn leise mitlaufen oder schalte ihn aus | `Als leise Hilfe behalten oder ausschalten` | The glossary writer's trial line; 45 of 47 characters. |
| `cloud-offer` `restoring` | Restoring… | Wiederherstellen⍽… | `Wird wiederhergestellt⍽…` | The glossary's own choice (row 811). It is the button's verb and reads a little like an order. |
| `cloud-offer` `songsHere.other` | {n} songs a month are yours. | {n} Songs im Monat gehören dir. | `Du hast jetzt {n} Songs im Monat.` | `gehören dir` is close to the English and a little grand for something that comes anew each month. |
| `karaoke-queue-cloud` `waitingSubscribe` | Waiting: subscribe to continue | Wartet: Mit einem Abo geht es weiter | `Wartet auf dein Abo` | The shorter one sounds as if the singer owed something. |
| `karaoke-queue-cloud` `askSupport` | Ask support | Hilfe holen | `Support fragen` | `Hilfe holen` is the glossary's. |
| `lyrics-pick` `instrumental` | LRCLIB lists {song} as instrumental, with no lyrics. Pick another version, or add your own. | LRCLIB führt {song} als Instrumental. Wähle eine andere Version oder füge selbst einen Text hinzu. | `LRCLIB führt {song} als Instrumental ohne Text.` | `Instrumental` says "no lyrics" to a German, and the second sentence asks for a `Text`. With both, the notice has a line more than the English. |
| `karaoke-stage` `musicStopped` | The music stopped playing. Press play to carry on. | Die Musik hat aufgehört. Starte den Song wieder, um weiterzumachen. | `Die Wiedergabe wurde gestoppt. Tippe auf „Abspielen“, um weiterzumachen.` | The button is a sign without a word, so I did not quote one. |
| `karaoke-find` `quiet` | Stopped listening when the singing stopped. | Du singst gerade nicht, deshalb hört die App nicht mehr zu. | `Das Mikrofon ist aus, weil du nicht mehr singst.` | True as well: the app lets go of the microphone then (`mercury-sing-engine.ts`). I kept to the English, which speaks of listening. |
| `karaoke-find` `listeningFor` | Listening for | Gesucht wird unter diesen Songs | `Gesucht wird` | A heading over the songs the search can find. "Listening for" word for word (`Es wird gehorcht auf`) is not German. |
| `karaoke-find` `listenAgain` | Listen again | Noch mal singen | `Noch mal zuhören` | For the singer it means: sing again. |
| `karaoke-studio` `options` | Studio options | Studio-Optionen | `Optionen im Studio` | The glossary's pattern `Karaoke-Optionen`. |
| `karaoke-guide` `readySetting` | Getting songs ready is a setting. | Das Vorbereiten der Songs lässt sich einstellen. | `Du entscheidest, ob Songs vorbereitet werden.` | The English is a sentence about a setting. Mine says that it can be set, and the next one where. |
| `karaoke-song-card` `compactCopy` | Compact copy | Kompakte Kopie | `Kleine Kopie` | Word for word, as in Spanish. A German would perhaps say `Platzsparende Kopie`, 20 characters of 14. |
| `karaoke-song-card` `indexAgain` | Re-index for Mercury Sing | Song noch mal für Mercury Sing analysieren | `Für Mercury Sing neu erfassen` | `erfassen` is a clerk's word. What the app does is listen to the song again. |
| `key-shift` `stretched` | Beyond ±4 semitones the backing can sound processed | Über ±4 Halbtöne hinaus kann die Musik künstlich klingen | `… kann die Musik bearbeitet klingen` | `bearbeitet` leaves open by whom; `künstlich` says what one hears. |
| `practice-view` `lanes` | Live pitch lanes and timing feedback | Tonhöhenspuren live, mit Rückmeldung zum Timing | `Tonhöhe live, mit Hinweisen zum Timing` | The English names the lanes. 47 of 70 characters. |
| `guitar-3d` `pan` | Pan (drag the dial to move) | Verschieben (dazu am Achsenkreuz ziehen) | `Bewegen (am Achsenkreuz ziehen)` | `verschieben` is used in the other two lines about the same gesture. |
| `guitar-3d` `bend.hold` | hold {amount} | hold {amount} | `halten {amount}` | The three marks (`pre`, `rel`, `hold`) are a tab's own signs and stay, as `full` does. |
| `midi-picker` `scoredVisible` | Scored track is always visible | Die gewertete Spur ist immer zu sehen | `Die gewertete Spur wird immer angezeigt` | No doubt about the sense, only about which is shorter to grasp. |

## 4. Budgets raised

| File | Key | From | To | Text | Its width | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/karaoke-room/karaoke-room.messages.ts` | `pinned` | 23 | 24 | Nächster Song von selbst | 147.0 px (Inter 500, 12 px) | 148 px |
| `src/lib/lrclib-record.messages.ts` | `http` | 109 | 133 | LRCLIB konnte den Text zu {song} nicht liefern (Fehler {status}). Versuch es in einem Moment noch mal oder wähle eine andere Version. | four lines of 304 px with a title of 30 letters (Inter 600, 14 px) | four lines, as the English takes |
| `src/components/guitar/guitar-modes.messages.ts` | `found` | 17 | 18 | {n}/{all} gefunden | `10/12 gefunden` 89.3 px (Inter 400, 11.52 px); its whole row 346.4 px with a score of `1.240` | 348 to 352 px |

Each has its line in the note over the budgets.

### Close, but inside

Measured in the Inter the app bundles, with its figures of one width.

- `karaoke-room` `reset` `Zurücksetzen`: 91.9 px of 88. The glossary accepts it (section 4.6).
- `cloud-offer` `carryOver`: 257 px of 228, so it takes two even lines beside the price; the row is made for that (`text-wrap: balance`).
- `cloud-offer` `freeAccount`: two lines (701 px in all), as its budget allows.
- `karaoke-studio.cloud` `interrupted`: `Unterbrochen. Noch mal versuchen.` is 215.1 px of 205.8, hence `Noch mal starten.` (194.3).
- The Piano's canvas: `Mach dich bereit` 115.0 of 116 px, and `128/240  Fehlt: 12` 116.1 of 116. The combo beside it leaves another 11 px, so nothing touches. A score of four
  digits is drawn at 18 px where the English has 19: the canvas brings score and combo down together.
- **The four lists over the Guitar's neck.** I drew them with the app's own style sheets on a static page, in all 1,968 combinations of key, scale, mode (Explore and Jam)
  and chord:

  | Phone | English cuts | German cuts | The worst in German |
  | --- | --- | --- | --- |
  | 390 px | none | none | |
  | 360 px | none | 60, by up to 7 px | `Harmonisches Moll`, `Entdecken`, `VII (C# vermindert)` |
  | 320 px | 10, by up to 3 px | 306, by up to 22 px | the same |

  With no chord picked nothing is cut at any width, which is what `src/e2e/guitar.spec.ts` asks of the English. `verm.` and `überm.` for `vermindert` and `übermäßig` in
  `chordChoice` would end it at 360 px. I kept the whole words, because the opened list shows them too.

  **On an iPhone before iOS 26.2** a list is as wide as its longest entry and the four give way in proportion, as the English note over the budgets says. There German loses more, with or without a chord:

  | iPhone | English cuts | German cuts |
  | --- | --- | --- |
  | 430 px | none | none |
  | 402 px | none | `Harmonisches Moll` by 11 px, `Melodisches Moll` by 2 |
  | 390 px | none | `Harmonisches Moll` by 17 px, `Melodisches Moll` by 8, `Natürliches Moll` by 1 |
  | 375 px | `Pentatonic Minor` and `Pentatonic Major` by 5 px | `Harmonisches Moll` by 25 px, `Melodisches Moll` by 16, `Natürliches Moll` by 9, `Moll-Pentatonik` by 7, `Dur-Pentatonik` by 3 |

  It is the end that goes, and in each of these the word that tells it apart comes first. The label `Tonart` has a part in it: it holds the list of keys at 46 px, where the English takes 30.
- **The Guitar's practice rows**, drawn in the same way: at 390 px each is as tall as in English and nothing breaks. At 360 px five of them take the second line their style sheet keeps for
  narrow phones, where the English still has one: Call and Response while the singer plays (2), Progressions, Transcribe before and after a recording is loaded.

## 5. The glossary

### Rows I think are wrong, or that disagree

- **Remove, in the queue.** Section 4.4 says that the queue deletes and is `löschen`; section 4.5 (`Remove (a song and its sound)`) gives `Entfernen` for a row in a queue. I followed 4.4 and the code.
- **Thousands (section 5).** The row wants no mark in four digits (`1240`) and says that only a number which can reach five digits goes through `formatNumber`. In the app nearly every count goes
  through `formatPlain`, and that writes `1.240` in German. Either the row or the code has to give: section 7 has the one line that would mend the code.
- **Combo.** The row in 4.2 is `Combo x12!`, for the falling notes; your message of 24 December has `{n}× Combo`. I wrote the first in the Piano (its English is `12x Combo!`) and the second in the Guitar, so the two rooms
  differ as their English does.

### Rows I propose

| English | German | Where |
| --- | --- | --- |
| control bar | `die Bedienleiste`; hide and show it: `Bedienung ausblenden`, `Bedienung einblenden` | `control-bar`, `guitar-3d` |
| controls (sliders) | `die Regler` | `instrument-bar` |
| the dial of the 3D view | `das Achsenkreuz`; an axis is `die X-Achse` | `guitar-3d` |
| to scrub; to seek | `spulen`; `an eine Stelle springen` | `sheet-music`, `loop-rail` |
| playhead | `die aktuelle Stelle` | `guitar-3d` |
| loop close-up (a loop, drawn large) | `die Nahansicht` | `loop-rail` |
| a drum track that is preserved | `bleibt erhalten` | `midi-picker`, `midi-picker-status`, `guitar-room` |
| engraving font, notation font | `die Schriftart für die Noten`, not `Notenschrift`, which is the notation itself | `sheet-music` |
| drop a file here; drop one on the canvas | `hier ablegen`; `auf diesen Bildschirm ziehen` | `piano-room`, `guitar-room`, `midi-picker` |
| a run's five grades | `Perfekt getroffen!`, `Ausgezeichnet!`, `Gut!`, `Ganz okay!`, `Übe weiter!` | `run-score`, `guitar-3d` |
| sounds processed | `klingt künstlich` | `key-shift` |
| a purchase that waits for approval | `Genehmigung`, `genehmigt`; a sign-in stays `erlauben` | `cloud-offer` |
| clipboard | `die Zwischenablage` | `add-lyrics` |
| Home (the key on a keyboard); Shift | `Pos1`; `die Umschalttaste` | `guitar-3d` |

## 6. One English text, two German ones

### Inside my files

| English | German | Why |
| --- | --- | --- |
| Retry | `Noch mal` (`cloud-offer`), `Noch mal versuchen` (`karaoke-song-card`) | 10 characters allowed, and 44 |
| Remove | `Entfernen` (`karaoke-room`, `karaoke-playlists`), `Löschen` (`karaoke-queue.cloud`) | the song stays elsewhere; the app's copy goes |
| Text size | `Größe` and `Textgröße` (`karaoke-room`) | under the heading `Songtext`; alone in the list beside the gear |
| Score | `Punkte`, `Ergebnis`, `Werten` | the running count; what stands at the end; the button that does it |
| Speed | `Tempo` (Guitar), `Geschwindigkeit` (Piano) | the slot; your message |
| Play | `Abspielen`, `Hören` (`guitar-modes`) | 8 characters among four buttons that share 173 px |
| Play again | `Noch mal spielen`, `Noch mal abspielen` (`karaoke-room`) | the singer plays; the song plays |
| Playing | `Läuft` (the drum machine), `Wiedergabe` (a heading) | a state; a group of settings |
| {n} notes | `{n} Töne`, `{n} Noten` | what is played by ear; what stands in a file |
| Close | `Schließen`, `Fast` (`guitar-tools` `tuned`) | a button; nearly in tune |
| Unknown | `Ohne Titel`, `Interpret unbekannt` (`saved-names`) | a song; an artist |

The other pairs in `side.md` are the two forms of a plural, which the English writes alike.

### Between my files and parts 1 to 3

I compared every English text of mine with theirs. What a singer could notice:

| English | Mine | Theirs |
| --- | --- | --- |
| Untitled song | `Ohne Titel` (your message of 24 December) | part 1, `sync-devices` and `sync-session` `untitled`: `Song ohne Titel` |
| Terms | `AGB` (`cloud-offer`, 10 characters; the glossary's word for a short slot) | part 1, `sign-in` `terms`: `Nutzungsbedingungen`, for the same page |
| lyrics | `Songtext` as a heading, `Text` beside a song | part 1: `Text` on the TV, `Songtext` in Settings |
| Dismiss | `Schließen` (the 3D view's card) | part 1, `verify-email`: `Ausblenden` (a notice that comes back) |
| In Tune | `Stimmt` (a string) | part 2 `auf dem Ton` (a voice), part 3 `Rein` (a chord) |
| Skip | `Weiter` (6 characters) | part 2 `Überspringen` (a demo), `Auslassen` (a stop) |

The rest (`Major`, `Up`, `Open`, `Clear`, `Low`, `All`, `None`) are different things with one English name.

## 7. English messages that German cannot say well as they are cut

- **`Key {key}` with a number (`key-shift` `fromOriginal`, `voiceFits`, `moved`, `already`, `kept`, `atOriginal`; the pill's `tryKey`).** In English "Key +2" is a setting. In German `Tonart` is the name of a key
  (`C-Dur`), so `Tonart +2 passt zu deiner Stimme` is understood and nobody would say it. What a German says is `Zwei Halbtöne höher passt zu deiner Stimme`. A `select` with `higher` and `lower` and a
  plural `{n}` instead of the signed `{key}` would let each language choose (`formatKeyShift` in `KeyShiftControl.tsx`, `VoiceTypePicker.tsx` and `useStemMixerKeyController.ts`).
- **Figures of four digits.** `localizeFigures` in `src/lib/i18n/format.ts` hands every figure of more than three digits to `formatNumber`, and German groups from four: `Punkte 1.240`,
  `1.240 Noten`. Spanish does not, so nobody has met it. `formatNumber(Number(whole), { useGrouping: whole.length > 4 })` gives German `1240` and `12.400`, and changes nothing in Spanish.
  It reaches every count that can pass 999: in my files `score`, `combo`, `hits`, `points`, `facts`, `notes`, `trackNotes`, `trackHits`, `loaded`, `scoredNotes`, `backingNotes`.
- **`guitar-modes` `density` (`2,7⍽n/s`).** The unit is English shorthand for notes a second, and in a German school book `N/s` is a force by a time. `2,7⍽Töne/s` is 58.6 px where the English has 38.2, beside the chords the
  jam has played, and 16 characters of 13. More room there would mend it, or a name for screen readers.
- **`guitar-modes` `score` and `streak` side by side**: `Punkte 1240` has no colon and `Serie: 12` has one, because `Punkte: {score}` is 15 characters of 14. The glossary has it so; one character more would make them alike.
- **`karaoke-song-card`: the pill says `Musik` (8 characters), its hint `Instrumental zum Mischen wählen`.** The English has `Inst` and `Instrumental`. `Instr.` would tie the two, and is a worse word.
- **`cloud-offer` `carryOver`** has no noun (`Ungenutzte bleiben dir erhalten, bis zu⍽40`). It takes `Songs` from the price line over it, so the two must stay together.
- **`karaoke-import-cloud` `leftOut`** says the title twice when its reason names it too (`Nicht dabei: „Canon“. „Canon“ ist schon unterwegs.`). So does the English.
- **The names of instruments are the app's own English, and no catalog has them.** `{instrument}` in `midi-picker` `trackNotes` and `trackHits` comes from the 128 names of `GM_INSTRUMENTS` in `src/lib/midi-song.ts`, so a German
  reads `Acoustic Grand Piano · 1.240 Noten`. So do `Unknown Instrument`, `Program {n}`, `General MIDI Drum Kit`, and the names of tracks that have none, `Drums` and `Track {n}` (`src/lib/midi-song-from-project.ts`). They are kept with the
  song, and `src/features/guitar-night/reference-port.ts` looks for `bass` in them, so they would have to be said in German where they are shown, not where they are made. Spanish has the same English there.
- **Reasons that stay English**, as your message leaves them: `{reason}` in `midi-picker-status` `importFailed` and `guitar-room` `failedBecause`, when it is the parser's.
- **Sentences that stand together and must stay so**: `cloud-offer` `keepWithAccount` begins `Behalte sie …`, and its `sie` are the `Songs` of `songsHere`, `songsComing` or `songsLate`, one of which always comes first (`doneLine` in
  `CloudOffer.tsx`); `karaoke-room` `musicLevelHint` says `sie` of the `Lautstärke` over it.

### Cloud's words, for `CLOUD_WORDS_BY_LANGUAGE.de`

The list in `apps/mercurypitch/scripts/cloud-words.mjs` has two German patterns, `Abo` and `Songs importieren`. I tried the ones below on every German text of parts 1 to 4: the two find 25 of the 270 texts
in Cloud's catalogs, all of them together 113, and **not one of the 4,541 texts outside**. They follow the Spanish list, idea by idea.

```js
/\babonnier/iu,
/\bKäufe (?:nicht )?wiederherstellen\b/iu,
/\bSongs, die du importier|\bimportierten Songs\b/iu,
/\bSongs? im Monat\b/iu,
/\bSongs? (?:diesen|in diesem) Monat\b/iu,
/\bNoch (?:\{n\}|\d+) (?:von (?:\{total\}|\d+) )?Songs?\b/iu,
/\bSongs? mehr übrig\b/iu,
/\bverbraucht (?:einen|keinen) Song\b|\bSongs? verbraucht\b/iu,
/\bverbraucht (?:\{n\}|\d+) von deinen\b/iu,
/\bkostenlose[nrs]? (?:Karaoke-)?Songs?\b/iu,
/\bGratisrunden?\b|\bkostenloses Einsingen\b/iu,
/\bGeschenk zum Start\b/iu,
/\bSongs? trennen\b|\bNoch mal trennen\b/iu,
/\beigenen Songs?\b|\beigenen Songdatei\b/iu,
/\baus „Dateien“/u,
/\bunser(?:e[mnrs]?)? Servern?\b/iu,
```

## 8. The eight open questions: every key where their word stands

| Question | Keys |
| --- | --- |
| 1. `B` and `H` | No text of mine says it. **The name of a key with its letter**, where the line of the first option matters most: `key-shift` `keyName` (2); `saved-names` `majorScale`, `majorScaleAt`, `minorScale`, `pentatonic`, `dorian`; `sheet-music` `kicker`, `keyName` (15), `ownScale`; `midi-picker` `melodyFacts`; `guitar-modes` `chordChoice` (4), `shapeChord`. **A note**: `guitar-modes` `findAll`, `singPhase.locked`; `guitar-tools` `ofTwo` (2), `tuneString`, `toneOf` (the guitar's own B string), `noteTip`. The Guitar and the Piano also draw bare letters that are in no catalog (the neck, the keys, the list of keys). If the one line is wanted in these rooms, it is a new message, for instance under `noteLabels` in `piano-room`. |
| 2. `Zuhause-Ton` | none |
| 3. `Feingehör` | none |
| 4. `Einstieg`, `Mittel`, `Profi` | None of the three levels is in my files. But the Guitar's ear training has a difficulty of its own, `guitar-modes` `difficultyName` (3): `Leicht (Bünde 0 bis 3)`, `Mittel (Bünde 0 bis 7)`, `Schwer (ganzer Hals)`. Those are the words of the second option: if the owner takes it, both would say the same, which would suit them. |
| 5. `Durchgang` | `karaoke-score` `verdict.A`, `verdict.B`. With `Take` or `Versuch`, which are masculine too, the endings stay: `Starker Take`, `Guter Take`. |
| 5. `Aufnahme`, the recording, which the question does not touch | `karaoke-score` `preparing`, `keeping`, `replayHeading`, `replayPreparing`, `replayReady`, `replayKeeping`, `replayNotKept`, `replayNoSpace`, `replayUnsupported` (3), `replayNotStarted`, `replayUnreadable` (3), `takeKept`; `karaoke-guide` `turnMicOnText`; `karaoke-playlists` `deleteText`. The Guitar's `Aufnahme` is any recording: `guitar-modes` `loadToStart`, `loadAudio`; `guitar-tools` `riffPhase.recording`, `stopRecordingName`. |
| 6. `Fortschritt` | none |
| 7. Leap's three songs | none |
| 8. `Kraftfeld` | none |

Below the eight, section 11 says that the caption of Karaoke's key button moves out of its circle into a pill. That caption is `key-shift` `key`, `Tonart`.

## What I did not do

Nobody has seen these lines on a screen. The widths are measured in the app's font, slot by slot, and the Guitar's rows and lists are drawn with the app's style sheets, but on a static page in Chromium, not on a phone. What wants a walk first:
the offer and the import sheet of Mercury Pitch Cloud at 390 and 360 px; the queue's rows with a long title; Karaoke's options and the list beside the gear; the score sheet; the Guitar's lists at 360 px in
harmonic minor with a chord picked, and at 390 px on an iPhone before iOS 26.2; the 3D view's bar and card; the Piano's canvas during the countdown.

I did not run `pnpm check`, which `CLAUDE.md` asks for after a change: your message rules out a type check of the whole repository. It is still to be run where the parts come together.

No permission was denied, and nothing kept me from finishing.
