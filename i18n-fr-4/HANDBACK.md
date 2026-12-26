# French, part 4 of 5: Karaoke, Mercury Pitch Cloud, the Piano and the Guitar

All 33 files of the list are written, loaded and committed on `feat/native-v1-i18n-fr-4`. The last commit is `c689df03d`. Nothing kept me from finishing, and no permission was denied. I pushed nothing.

**One line has to go when the branch is rebased.** Main took `turnIt` ("Turned sideways, the neck fills the screen.") out of the rooms' English after my base, in `be45f8d16`. Git merges the two without a conflict, and the French would then have a key too many, which the typecheck refuses. Delete it, line 155 of `src/features/instrument-rooms/instrument-rooms.messages.fr.ts`:

```ts
    turnIt: 'À l’horizontale, le manche remplit\u00a0l’écran.',
```

No other English file of mine has changed on main (looked at `d3b013837`).

**Four rows of the glossary I followed and would change** (section 5): `Relancer` for "Separate again", `chanté juste` behind a fraction, `ton` or `mon` on a button, and two words for the track that is scored. The first is about money, so please look at it first.

**I left the glossary in two places**, because of what the screen shows: `midi-picker.mixerToggle` says `Afficher ou masquer les pistes`, where the row "mixer" has `les volumes`; and `karaoke-room-cloud.downloadAgain` says `Télécharger`, where the row that reached main with part 5 has `Télécharger à nouveau`, 155.5 px on a button with room for 120.

In the tables below a no-break space is written as a plain space. A key is the catalog's id and the message's name. Where a text has one form for each count or each device, the table shows one of them, and the others say the same.

## 1. Commits, counts, tests

| Commit | |
| --- | --- |
| `00f662526` | feat(i18n): French for the Karaoke stage and room |
| `c156e7b87` | feat(i18n): French for the Karaoke studio, playlists, finder and lyrics |
| `e2aa5e6e2` | feat(i18n): French for Mercury Pitch Cloud |
| `c64d3c408` | feat(i18n): French for the Piano and Guitar rooms and the shared bars |
| `99703c496` | feat(i18n): Load the French of Karaoke, Cloud, the Piano and the Guitar |
| `c689df03d` | fix(i18n): Say a few French lines of Karaoke, Cloud and the rooms more clearly |

33 surfaces, 919 messages; counting each form, 1,086 English texts and 1,150 French ones. 33 loaders, five budgets raised. Author and committer are aetheris007 on every commit, with no trailers.

The two tests, run on what the last commit holds:

```
src/lib/i18n/catalogs.test.ts                  Test Files 1 passed (1)   Tests 3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts    Test Files 1 passed (1)   Tests 4 passed (4)
```

Prettier passes on all 66 files. Not run, by the brief's rules: the other tests, the typecheck, a build, a browser walk. **No text has been seen on a screen of the app.** The widths below come from the app's own Inter file.

Every French text of the branch beside its English: `/tmp/claude-0/s/005646870485/scratchpad/i18n-fr-4/side-by-side.md` (its third column is headed Spanish and holds the French).

## 2. Money, the subscription, deleting, limits, the server

### The subscription, its price, and the store

| Key | English | French |
| --- | --- | --- |
| `cloud-offer.roomRuns` `one` | You've had your free run of {room}. | Tu as utilisé ta séance gratuite dans « {room} ». |
| `cloud-offer.roomRuns` `more` | You've had your free runs of {room}. | Tu as utilisé tes séances gratuites dans « {room} ». |
| `cloud-offer.roomWarmUp` | You've had your free warm-up. | Tu as utilisé ton échauffement gratuit. |
| `cloud-offer.roomOpens` | Every Merc room, as often as you like, and your own songs to sing. | Toutes les salles de Merc, aussi souvent que tu veux, et tes propres chansons à chanter. |
| `cloud-offer.staysFree` | The Sing room, the Ear Lab drills and the example songs are free without a subscription. | La salle de chant, les exercices de l’Ear Lab et les chansons d’exemple sont gratuits sans abonnement. |
| `cloud-offer.carryOver` | Unused songs carry over, up to {n} | Celles non utilisées se reportent, jusqu’à {n} |
| `cloud-offer.perMonth` | a month | par mois |
| `cloud-offer.askingPrice` | Asking the store for the price | Chargement du prix |
| `cloud-offer.priceFailed` | The price could not be loaded. Check the connection and try again. | Le prix n’a pas pu être chargé. Vérifie ta connexion et réessaie. |
| `cloud-offer.subscribe` | Subscribe | S’abonner |
| `cloud-offer.subscribing` | Subscribing… | Achat en cours… |
| `cloud-offer.terms` | Renews every month until you cancel. Cancel any time in Settings. | L’abonnement se renouvelle chaque mois jusqu’à annulation, possible à tout moment dans les réglages. |
| `cloud-offer.freeAccount` | Sign up and confirm your email for 1 free song a month | Créer un compte et confirmer ton adresse e-mail pour avoir 1 chanson gratuite par mois |
| `cloud-offer.restorePurchase` | Restore purchase | Restaurer les achats |
| `cloud-offer.restoring` | Restoring… | Restauration… |
| `cloud-offer.notAvailable` | Subscriptions are not available yet. | Les abonnements ne sont pas encore disponibles. |
| `cloud-offer.waiting` `appStore` | Waiting for the App Store to confirm… | En attente de la confirmation de l’App Store… |
| `cloud-offer.stillWaiting` `appStore` | Still waiting for the App Store. A slow connection makes this take longer; your songs arrive as soon as it confirms. | L’App Store n’a pas encore répondu. Avec une connexion lente, c’est plus long ; tes chansons arrivent dès que l’App Store confirme l’achat. |
| `cloud-offer.pending` | The purchase is waiting for approval. The songs arrive once it is approved. | L’achat est en attente d’approbation. Les chansons arrivent dès qu’il est approuvé. |
| `cloud-offer.purchaseFailed` | The store could not complete the purchase. Try again in a moment. | La boutique n’a pas pu effectuer l’achat. Réessaie dans un instant. |
| `cloud-offer.heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Tu as déjà un abonnement, sur un autre compte. Appuie sur « Restaurer les achats » pour transférer l’abonnement ici. |
| `cloud-offer.subscribed` | You're subscribed | Tu as Cloud |
| `cloud-offer.songsHere` | {n} songs a month are yours. | Tu as maintenant {n} chansons par mois. |
| `cloud-offer.songsComing` | Your songs are on their way. They arrive in a moment. | Tes chansons sont en route. Elles arrivent dans un instant. |
| `cloud-offer.songsLate` | Your songs arrive within a few minutes. | Tes chansons arrivent d’ici quelques minutes. |
| `cloud-offer.keepWithAccount` `phone` | With an account you keep your subscription on a new phone, and the songs you have left. | Avec un compte, tu gardes ton abonnement sur un nouveau téléphone, ainsi que les chansons qu’il te reste à utiliser. |
| `karaoke-songs-cloud.perMonth` | {n} songs a month | {n} chansons par mois |
| `karaoke-songs-cloud.notSubscribed` | Not subscribed | Sans abonnement |
| `karaoke-songs-cloud.subscribed` | Subscribed | Abonnement actif |
| `karaoke-songs-cloud.renews` | Subscribed, renews on {day} | Se renouvelle le {day} |
| `karaoke-songs-cloud.restored` | Your Mercury Pitch Cloud subscription is restored. | Ton abonnement Mercury Pitch Cloud est restauré. |
| `karaoke-songs-cloud.nothingToRestore` | No Mercury Pitch Cloud subscription was found to restore. | Aucun abonnement Mercury Pitch Cloud à restaurer n’a été trouvé. |
| `karaoke-songs-cloud.purchasesUnavailable` | Purchases are not available yet. | Les achats ne sont pas encore disponibles. |
| `karaoke-songs-cloud.restoreFailed` | The store could not restore purchases. Try again in a moment. | La boutique n’a pas pu restaurer les achats. Réessaie dans un instant. |
| `karaoke-songs-cloud.carried` | Your Mercury Pitch Cloud subscription is on this account now. | Ton abonnement Mercury Pitch Cloud est maintenant sur ce compte. |
| `karaoke-songs-cloud.confirmEmail` | Confirm your email for 1 free song a month. | Confirme ton adresse e-mail pour avoir 1 chanson gratuite par mois. |

`staysFree` is the sentence of the French store listing (`/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-fr-release.md`), word for word. `terms` is the listing's sentence too, with `dans les réglages` at the end, where the listing names each store. If the listing changes, these two have to follow.

Not to the letter:

- `renews` leaves out "Subscribed": the glossary's short form (4.6), because the whole line is 40 characters of 27.
- `subscribed` in the sheet says "You have Cloud" (the glossary's, so that it has no gender).
- `subscribing` says "Purchase under way…", and `askingPrice` "The price is loading".
- `stillWaiting` says "has not answered yet" for "Still waiting for", and what is confirmed: "the purchase".
- `terms` is one sentence where the English has two.

### How many songs are left, what counts as one, when more come

| Key | English | French |
| --- | --- | --- |
| `karaoke-songs-cloud.chipOfMonth` | {n} of {total} songs left | Il reste {n} chansons sur {total} |
| `karaoke-songs-cloud.chip` | {n} songs left | Il reste {n} chansons |
| `karaoke-songs-cloud.chipFree` | Your free song this month | Ta chanson gratuite du mois |
| `karaoke-songs-cloud.usesOfMonth` | Uses {n} of your {total} songs this month. | {n} de tes {total} chansons du mois seront décomptées. |
| `karaoke-songs-cloud.uses` | Uses {n} of your songs. | {n} de tes chansons seront décomptées. |
| `karaoke-songs-cloud.leftAfter` | {n} left after this. | Il t’en restera {n}. |
| `karaoke-songs-cloud.rowOfMonth` | Songs this month | Chansons du mois |
| `karaoke-songs-cloud.rowOfMonthLeft` | {n} of {total} left | Il en reste {n} sur {total} |
| `karaoke-songs-cloud.row` | Songs | Chansons |
| `karaoke-songs-cloud.rowLeft` | {n} left | Il en reste {n} |
| `karaoke-songs-cloud.rowNone` | None left | Plus aucune |
| `karaoke-songs-cloud.usedUp` | You've used all your songs this month. {n} more next month. | Tu as utilisé toutes tes chansons du mois. Le mois prochain, tu auras {n} chansons de plus. |
| `karaoke-songs-cloud.usedUpUntil` | You've used all your songs this month. {n} more on {day}. | Tu as utilisé toutes tes chansons du mois. Le {day}, tu auras {n} chansons de plus. |
| `karaoke-songs-cloud.nextFree` | Your next free song comes on {day}. | Le {day}, tu auras ta prochaine chanson gratuite. |
| `karaoke-import-cloud.noneLeft` | No songs left for it | Il ne te reste pas assez de chansons |
| `karaoke-import-cloud.usedUp` | No songs left this month | Il ne te reste aucune chanson ce mois-ci |
| `karaoke-import-cloud.stillPlay` `phone` | The songs you imported stay on this phone and still play. | Les chansons que tu as importées restent sur ce téléphone, et tu peux toujours les chanter. |
| `karaoke-queue-cloud.alreadyYoursText` | Nothing was used. | Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.notSeparated` | This song could not be separated. It was given back. | Cette chanson n’a pas pu être séparée. Elle n’est pas décomptée. |
| `karaoke-queue-cloud.notSent` | This song could not be sent. Nothing was used. | Cette chanson n’a pas pu être envoyée. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.againUses` | Separating it again uses a song. | Si tu la sépares à nouveau, 1 chanson est décomptée. |
| `karaoke-queue-cloud.againFree` | The server keeps it for about a day, and trying again uses no song. | Notre serveur garde la chanson environ un jour. Si tu réessaies, aucune chanson n’est décomptée. |
| `karaoke-queue-cloud.separateAgain` | Separate again | Relancer |
| `karaoke-queue-cloud.waitingSongs` | Waiting for your songs to come back | En attente de tes prochaines chansons |
| `karaoke-queue-cloud.waitingSubscribe` | Waiting: subscribe to continue | En attente : abonne-toi pour continuer |
| `karaoke-queue-cloud.subscribe` | Subscribe | S’abonner |
| `karaoke-room-cloud.onServer` | The server still has it, and downloading it again uses no song. | Notre serveur a encore la chanson. Si tu la télécharges à nouveau, aucune chanson n’est décomptée. |
| `karaoke-room-cloud.downloadAgain` | Download again | Télécharger |
| `karaoke-room-cloud.importAgain` | Remove it, then import it again from Files. Separating it again uses a song. | Retire la chanson, puis importe-la à nouveau depuis « Fichiers ». Si tu la sépares à nouveau, 1 chanson est décomptée. |
| `karaoke-room-cloud.pickFromFilesText` | MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate. | MP3, M4A, WAV ou FLAC, 12 minutes au plus chacune. Une page te dit combien de chansons seront décomptées, et rien n’est envoyé tant que tu n’as pas appuyé sur « Séparer ». |

"Nothing was used." is `Aucune chanson n’a été décomptée.` in each of its ten places (glossary): two are here, eight under the limits.

Not to the letter:

- `karaoke-queue-cloud.notSeparated` says "It is not counted" for "It was given back" (the glossary's words).
- `karaoke-import-cloud.noneLeft` says "You do not have enough songs left" for "No songs left for it". It stands behind the title of a song that was left out.
- `karaoke-songs-cloud.uses` and `usesOfMonth` say what will be counted: nothing is taken before "Separate".
- `karaoke-room-cloud.downloadAgain` loses "again": `Télécharger à nouveau` is 155.5 of 120 px. The line above it says `Si tu la télécharges à nouveau`.

### The limits of a file, of the queue, of the device

| Key | English | French |
| --- | --- | --- |
| `cloud-offer.pickDetail` | MP3, M4A, WAV or FLAC, up to 12 minutes | MP3, M4A, WAV ou FLAC, 12 minutes au plus |
| `karaoke-songs-cloud.importFiles` | Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes. | Chansons de « Fichiers » : MP3, M4A, WAV ou FLAC, 12 minutes au plus. |
| `karaoke-queue-cloud.emptyText` | Choose {title} again from Files. Nothing was used. | Choisis à nouveau « {title} » dans « Fichiers ». Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.notASongText` | Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used. | Une chanson peut être en MP3, M4A, WAV ou FLAC. « {title} » n’est dans aucun de ces formats. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.tooBigText` | Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used. | Pour être séparée, une chanson peut faire 50 Mo au plus. « {title} » fait {mb} Mo. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.tooLongText` | Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used. | Pour être séparée, une chanson peut durer 12 minutes au plus. « {title} » dure {length}. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.noRoomText` | Free up about {mb} MB and try again. Nothing was used. | Libère environ {mb} Mo et réessaie. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.noRoomForCopyText` | Free up some space and try again. Nothing was used. | Libère de l’espace et réessaie. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.onItsWayText` | It is in your songs as soon as it is ready. Nothing was used. | Elle apparaît dans tes chansons dès qu’elle est prête. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.queueFullText` | Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | 15 chansons au plus peuvent attendre en même temps. Importe celle-ci quand quelques-unes seront prêtes. Aucune chanson n’a été décomptée. |
| `karaoke-queue-cloud.storageFull` `phone` | Not enough space on this phone. Free up about 20 MB. | Pas assez de place sur ce téléphone. Libère environ 20 Mo. |
| `karaoke-stage.tooBig` `phone` | This song is too big for this phone to play in one piece. | Cette chanson est trop lourde pour que ce téléphone la charge en une fois. |
| `karaoke-stage.tooLong` `phone` | This song is too long for this phone to find its notes. The music and the lyrics still play. | Cette chanson est trop longue pour que ce téléphone trouve ses notes. Tu gardes la musique et les paroles. |
| `review-access-cloud.tooManyTries` | Too many tries. Try again in an hour. | Trop d’essais. Réessaie dans une heure. |
| `review-access-cloud.usedUp` | Review access is used up. | Ce code a déjà servi le nombre de fois prévu. |
| `review-access-cloud.granted` | {n} songs are yours. | Tu as {n} chansons de plus. |
| `review-access-cloud.already` | This account has its review songs already. | Ce compte a déjà reçu ses chansons pour la vérification. |
| `review-access-cloud.notAvailable` | Review access is not available yet. | L’accès pour la vérification n’est pas encore disponible. |

`review-access-cloud.usedUp` says "This code has already served as many times as planned" for "Review access is used up", and `granted` says "{n} more songs". `Épuisé` is said of a stock, not of a code.

### The server: what is sent, how long it is kept, what happens there

| Key | English | French |
| --- | --- | --- |
| `cloud-offer.split` | Our servers take the voice out | Notre serveur sépare la voix |
| `cloud-offer.splitDetail` | Keep it as a quiet guide, or switch it off | Garde-la en guide discret, ou coupe-la |
| `cloud-offer.singDetail` | Saved here. Plays offline. | Gardée ici, elle se chante sans connexion. |
| `karaoke-import-cloud.sends` `one` | Sends: this song to our server, which splits it into voice and music. | Cette chanson est envoyée à notre serveur, qui sépare la voix et la musique. |
| `karaoke-import-cloud.keepOpenOne` `halfMinute` | Keep Mercury Pitch open while it is sent, about half a minute. | Laisse Mercury Pitch à l’écran pendant l’envoi, environ une demi-minute. |
| `karaoke-import-cloud.keepOpenOne` `minute` | Keep Mercury Pitch open while it is sent, about a minute. | Laisse Mercury Pitch à l’écran pendant l’envoi, environ une minute. |
| `karaoke-import-cloud.keepOpenMinutes` | Keep Mercury Pitch open while they are sent, about {n} minutes. | Laisse Mercury Pitch à l’écran pendant l’envoi, environ {n} minutes. |
| `karaoke-import-cloud.carriesOn` | The separating carries on if you leave. | Ensuite, la séparation continue même si tu quittes l’app. |
| `karaoke-songs-cloud.importWithCloud` `phone` | Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription. | N’importe quelle chanson de « Fichiers ». Notre serveur sépare la voix et la musique, puis la chanson reste sur ce téléphone. C’est inclus dans l’abonnement. |
| `karaoke-songs-cloud.collectOne` `phone` | Open Mercury Pitch within about a day to save it to this phone. | Ouvre Mercury Pitch d’ici un jour environ pour garder la chanson sur ce téléphone. |
| `karaoke-songs-cloud.collectMore` `phone` | Open Mercury Pitch within about a day to save them to this phone. | Ouvre Mercury Pitch d’ici un jour environ pour garder les chansons sur ce téléphone. |
| `karaoke-queue-cloud.waitingTurn` | Waiting to be sent | En attente d’envoi |
| `karaoke-queue-cloud.waitingNetwork` `phone` | Waiting for a connection. It is sent when the phone is back online. | En attente de connexion. La chanson est envoyée dès que le téléphone est à nouveau en ligne. |
| `karaoke-queue-cloud.sendingAgainClosed` | Sending again · {percent}. The app closed before it finished. | Nouvel envoi · {percent}. L’app s’est fermée avant la fin. |
| `karaoke-queue-cloud.busy` | The studio is busy. Trying again in a minute. | Notre serveur est très demandé. L’app réessaie dans une minute. |
| `karaoke-queue-cloud.queued` | Waiting for a studio slot | En attente de son tour sur notre serveur |
| `karaoke-queue-cloud.saving` `phone` | Saving to this phone | Stockage sur ce téléphone |
| `karaoke-queue-cloud.expired` `phone` | This song expired on the server before it reached your phone. | Cette chanson a expiré sur notre serveur avant d’arriver sur ton téléphone. |
| `karaoke-queue-cloud.notSaved` `phone` | The song could not be saved to this phone. | La chanson n’a pas pu être gardée sur ce téléphone. |
| `karaoke-queue-cloud.copyGone` `phone` | The copy of this song on this phone is gone. Choose it again from Files. | La copie de cette chanson n’est plus sur ce téléphone. Choisis-la à nouveau dans « Fichiers ». |
| `karaoke-queue-cloud.keepOpen` | Keep Mercury Pitch open until {title} is sent. | Laisse Mercury Pitch à l’écran jusqu’à ce que la chanson « {title} » soit envoyée. |
| `karaoke-room-cloud.nothingStreamed` | Nothing is streamed or downloaded for you. | Ni streaming ni téléchargement. |
| `karaoke-room-cloud.youSupply` | You supply the audio, and our server separates it. | Tu fournis le fichier, et notre serveur sépare la voix et la musique. |
| `karaoke-room-cloud.tapSeparateText` | Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got. | Notre serveur sépare la voix et la musique de chaque chanson. Dans la salle Karaoke, sa ligne sous « Tes chansons » montre où elle en est. |
| `karaoke-guide.nothingStreamed` | Nothing is streamed or downloaded. | Ni streaming ni téléchargement. |
| `karaoke-guide.playOffline` | The example songs play offline. | Tu peux chanter les chansons d’exemple sans connexion. |
| `review-access-cloud.noAnswer` | The server could not be reached. Try again. | Mercury Pitch ne répond pas. Réessaie. |
| `review-access-cloud.notChecked` | The code could not be checked. Try again. | Le code n’a pas pu être vérifié. Réessaie. |

`split` says "our server" in the singular, as the glossary has it, and is the same text as `first-note-songs-cloud.stepSplit` on main. "The studio" of the English is `notre serveur` in `busy` and `queued` (glossary): the studio is a screen of the app.

### Deleting and removing

| Key | English | French |
| --- | --- | --- |
| `karaoke-song-card.deleteSong` | Delete this song | Supprimer cette chanson |
| `karaoke-song-card.deleteText` `phone` | It leaves this phone, with everything made from it. This cannot be undone. | Elle est supprimée de ce téléphone, avec tout ce qui en a été tiré. Cette action est irréversible. |
| `karaoke-song-card.notFullyDeleted` | This song did not fully delete: it can come back after a reload. Delete it again. | Cette chanson n’est pas entièrement supprimée : elle peut réapparaître à la réouverture de l’app. Supprime-la à nouveau. |
| `karaoke-studio.deleteAllText` `phone` | Everything you imported leaves this phone. The example songs stay in the Karaoke room. This cannot be undone. | Tout ce que tu as importé est supprimé de ce téléphone. Les chansons d’exemple restent dans la salle Karaoke. Cette action est irréversible. |
| `karaoke-studio.emptyGroupGoes` | The empty group will be removed. | Ce groupe est vide et sera supprimé. |
| `karaoke-studio.groupSongsGo` | {n} songs and their saved stems will be permanently deleted. | {n} chansons et leurs pistes gardées seront supprimées définitivement. |
| `karaoke-studio.cannotUndo` | This cannot be undone. | Cette action est irréversible. |
| `karaoke-studio.groupNotDeleted` | Could not delete the group. Your songs are still available. | Le groupe n’a pas pu être supprimé. Tes chansons sont toujours là. |
| `karaoke-playlists.deleteText` | Delete {playlist}? This only removes the playlist. Your songs and recordings stay in the library. | Supprimer « {playlist} » ? Seule la playlist est supprimée. Tes chansons et tes enregistrements restent dans la bibliothèque. |
| `karaoke-room.removeFrom` `phone` | Remove from this phone | Supprimer de ce téléphone |
| `karaoke-room.gone` `phone` | {title} is no longer on this phone. | « {title} » n’est plus sur ce téléphone. |
| `karaoke-queue-cloud.remove` | Remove | Supprimer |
| `karaoke-studio-cloud.lookingText` | It is kept until the song is ready. | Il est gardé jusqu’à ce que la chanson soit prête. |
| `karaoke-studio-cloud.keptText` | Process it again to finish creating karaoke stems. | Traite à nouveau la chanson pour terminer les pistes de karaoké. |
| `karaoke-studio-cloud.goneText` | Delete this card, or import the song again. | Supprime cette carte ou importe à nouveau la chanson. |
| `midi-picker.removeSong` | Remove imported song | Supprimer la chanson importée |
| `instrument-rooms.remove` | Remove from the room | Retirer de la salle |
| `instrument-rooms.notKept` | No space left to keep {song}. It plays now and is gone afterwards. | Pas assez de place pour garder le morceau « {song} ». Tu peux le jouer maintenant, mais il disparaîtra ensuite. |
| `piano-room.songNotRemoved` | {song} could not be removed. Try again. | Le morceau « {song} » n’a pas pu être supprimé. Réessaie. |
| `control-bar.clearLoop` | Clear loop points | Effacer les points A et B |

"Remove" is `Supprimer` where the sound goes for good (`karaoke-room.removeFrom`, `karaoke-queue-cloud.remove`) and `Retirer` where it stays (a playlist, a group, the list of a room).

### What is kept on the device, and what is not

| Key | English | French |
| --- | --- | --- |
| `karaoke-score.replayHeading` | Private voice history | Tes enregistrements privés |
| `karaoke-score.replayPreparing` | Preparing your private microphone replay on this device. | L’enregistrement privé de ta voix se prépare sur cet appareil. |
| `karaoke-score.replayReady` | Dry microphone audio is ready. Nothing is saved until you keep it. | L’enregistrement de ta voix, sans effets, est prêt. Rien n’est gardé tant que tu ne l’as pas décidé. |
| `karaoke-score.replayKeeping` | Keeping this take in Hear Yourself on this device. | L’enregistrement s’ajoute à « Écoute-toi », sur cet appareil. |
| `karaoke-score.replayKept` | Kept in Hear Yourself. The song audio was not stored. | Gardé dans « Écoute-toi ». Le son de la chanson n’a pas été gardé. |
| `karaoke-score.replayNotKept` | The take could not be kept. Your temporary replay is still ready. | L’enregistrement n’a pas pu être gardé. Pour le moment, il reste disponible. |
| `karaoke-score.replayNoSpace` | This device does not have enough local space for the take. | Cet appareil n’a pas assez de place pour cet enregistrement. |
| `karaoke-score.replayUnsupported` `phone` | Pitch scoring worked, but this phone cannot prepare an audio replay. | Ton score a bien été calculé, mais ce téléphone ne peut pas préparer d’enregistrement à écouter. |
| `karaoke-score.replayNotStarted` | The microphone replay could not start. Your score still works. | L’enregistrement du micro n’a pas pu commencer. Ton score est calculé quand même. |
| `karaoke-score.replayEmpty` | Your score is safe, but no replay audio was captured. Check the selected microphone and try again. | Ton score est bien là, mais aucun son n’a été enregistré. Vérifie le micro choisi et réessaie. |
| `karaoke-score.replayUnreadable` `phone` | Your score is safe, but the replay could not be prepared on this phone. | Ton score est bien là, mais l’enregistrement n’a pas pu être préparé sur ce téléphone. |
| `karaoke-score.takeKept` | Voice take kept in Hear Yourself on this device. | Enregistrement gardé dans « Écoute-toi », sur cet appareil. |
| `instrument-rooms.sends` `phone` | Sends: nothing. The file stays on the phone. | Rien n’est envoyé. Le fichier reste sur le téléphone. |
| `karaoke-room.pickerCaption` `phone` | The room is the picture behind your songs. Your choice stays on this phone. | La salle, c’est la photo derrière tes chansons. Ton choix reste sur ce téléphone. |
| `karaoke-room.examplesNote` `phone` | Part of the app: they play with the phone offline. | Ces chansons font partie de l’app : tu peux les chanter même si ton téléphone est hors ligne. |
| `karaoke-studio.elsewhereText` `phone` | Their audio is not on this phone, so they play only where they were separated. | Le son n’est pas sur ce téléphone : une chanson ne s’ouvre que sur l’appareil qui l’a séparée. |
| `karaoke-song-card.compactCopyTip` | Received from another device at travel quality. The full-quality original stays on the device that separated it. | Reçue d’un autre appareil, en qualité standard. L’original, en pleine qualité, reste sur l’appareil qui l’a séparé. |
| `piano-project-import.invalid` | The imported Piano project failed validation and was not saved. | Le projet Piano importé n’est pas valide et n’a pas été gardé. |
| `piano-project-import.noRoom` | The Piano project was not saved because device storage is full. | Le projet Piano n’a pas été gardé, car le stockage de l’appareil est plein. |
| `piano-project-import.notSaved` | The Piano project could not be saved on this device. | Le projet Piano n’a pas pu être gardé sur cet appareil. |
| `piano-room.backingNotSaved` | Backing-track choice changed for this session but could not be saved. Try again. | Ton choix des pistes d’accompagnement vaut pour cette fois, mais il n’a pas pu être gardé. Réessaie. |
| `midi-picker-status.trackNotSaved` | Track choice not saved: {reason} | Choix de la piste non gardé : {reason} |

### The other lines of the seven Cloud files

So that every line of theirs stands in this list. Left out are only the buttons `Pas maintenant`, `Réessayer`, `Fermer`, `Se connecter`, `Plus tard`, `Terminé`, `Annuler`, `OK`, `Ouvrir`, and `Sans titre`.

| Key | English | French |
| --- | --- | --- |
| `cloud-offer.title` | Sing your own songs | Chante tes chansons |
| `cloud-offer.roomTitle` | Keep training with Merc | Continue avec Merc |
| `cloud-offer.pickFromFiles` | Pick a song from Files | Choisis une chanson dans « Fichiers » |
| `cloud-offer.pickFromDevice` `phone` | Pick a song from your phone | Choisis une chanson sur ton téléphone |
| `cloud-offer.sing` `phone` | Sing it on this phone | Chante la chanson sur ce téléphone |
| `cloud-offer.offline` | You're offline. Connect to the internet, then try again. | Tu es hors ligne. Connecte-toi à internet, puis réessaie. |
| `cloud-offer.termsLink` | Terms | Conditions |
| `cloud-offer.privacyLink` | Privacy | Confidentialité |
| `karaoke-import-cloud.importSong` | Import a song | Importer une chanson |
| `karaoke-import-cloud.separateOne` | Separate this song? | Séparer cette chanson ? |
| `karaoke-import-cloud.separateMore` | Separate {n} songs? | Séparer {n} chansons ? |
| `karaoke-import-cloud.keepOpenMore` `minute` | Keep Mercury Pitch open while they are sent, about a minute. | Laisse Mercury Pitch à l’écran pendant l’envoi, environ une minute. |
| `karaoke-import-cloud.leftOut` | Left out: {title}. {why}. | De côté : « {title} ». {why}. |
| `karaoke-import-cloud.separate` | Separate | Séparer |
| `karaoke-queue-cloud.empty` | This file is empty | Ce fichier est vide |
| `karaoke-queue-cloud.notASong` | This file cannot be separated | Ce fichier ne peut pas être séparé |
| `karaoke-queue-cloud.tooBig` | This song is too big | Cette chanson est trop lourde |
| `karaoke-queue-cloud.tooLong` | This song is too long | Cette chanson est trop longue |
| `karaoke-queue-cloud.noRoom` `phone` | Not enough space on this phone | Pas assez de place sur ce téléphone |
| `karaoke-queue-cloud.onItsWay` | {title} is already on its way | « {title} » est déjà en route |
| `karaoke-queue-cloud.alreadyYours` | {title} is already in your songs | « {title} » est déjà dans tes chansons |
| `karaoke-queue-cloud.queueFull` | The queue is full | La file d’attente est pleine |
| `karaoke-queue-cloud.sending` | Sending · {percent} | Envoi · {percent} |
| `karaoke-queue-cloud.sendingAgain` | Sending again · {percent} | Nouvel envoi · {percent} |
| `karaoke-queue-cloud.separating` | Separating · {percent} | Séparation · {percent} |
| `karaoke-queue-cloud.askSupport` | Ask support | Nous écrire |
| `karaoke-queue-cloud.ready` | {title} is ready to sing. | La chanson « {title} » est prête. |
| `karaoke-queue-cloud.newSong` | New | Nouvelle chanson |
| `karaoke-room-cloud.separating` | Separating {n} | Séparation : {n} |
| `karaoke-room-cloud.importsAppear` | Songs you import appear here. | Les chansons que tu importes apparaissent ici. |
| `karaoke-room-cloud.importInstead` | Import a song instead | Importer plutôt une chanson |
| `karaoke-room-cloud.turnsSong` | It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody. | La salle transforme {song} en karaoké : la voix et la musique sont séparées sur deux pistes. Tu peux donc couper la voix d’origine et garder le groupe, et l’app compte tes notes justes d’après la vraie mélodie. |
| `karaoke-room-cloud.songFile` | a song file you own | un de tes fichiers audio |
| `karaoke-room-cloud.bringYourOwn` | Bring your own MP3, M4A, WAV or FLAC | Tes fichiers MP3, M4A, WAV ou FLAC |
| `karaoke-room-cloud.addSong` | Add a song | Ajoute une chanson |
| `karaoke-room-cloud.importSong` | Import a song | Importer une chanson |
| `karaoke-room-cloud.tapImport` | Tap Import a song | Appuie sur « Importer une chanson » |
| `karaoke-room-cloud.tapImportText` | Above the songs here, and in the Karaoke room’s Songs list. | Le bouton est au-dessus des chansons, ici et dans la liste « Chansons » de la salle Karaoke. |
| `karaoke-room-cloud.pickFromFiles` | Pick songs from Files | Choisis des chansons dans « Fichiers » |
| `karaoke-room-cloud.tapSeparate` | Tap Separate | Appuie sur « Séparer » |
| `karaoke-room-cloud.findsYourSong` | {name} finds one of your songs when you sing or hum it. In the studio it’s called {sing}, under View in the gear. It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room. | {name} trouve une de tes chansons quand tu la chantes ou la fredonnes. Dans le studio, il s’appelle {sing} et se trouve derrière la roue dentée, sous « Affichage ». Il connaît chaque chanson que tu sépares dans le studio, sauf si tu désactives cette option dans les réglages. Et tant que Mercury Sing est ouvert dans la salle Karaoke, il apprend aussi à reconnaître chaque chanson qui a ses notes. |
| `karaoke-studio-cloud.interrupted` | Interrupted. Please retry. | Interrompue. Réessaie. |
| `karaoke-studio-cloud.looking` | Looking for the original | Recherche de l’original… |
| `karaoke-studio-cloud.kept` | Original song kept | L’original est gardé |
| `karaoke-studio-cloud.gone` | The original is gone | L’original n’est plus là |
| `review-access-cloud.group` | App review | Vérification de l’app |
| `review-access-cloud.row` | Review access | Accès pour la vérification |
| `review-access-cloud.rowNote` | For Google Play's reviewers | Pour la vérification par Google Play |
| `review-access-cloud.code` | Review code | Code d’accès |
| `review-access-cloud.redeem` | Redeem | Utiliser le code |
| `review-access-cloud.checking` | Checking… | Vérification… |
| `review-access-cloud.wrongCode` | That code is not right. | Ce n’est pas le bon code. |

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| No. | Key | English | French | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `karaoke-queue-cloud.separateAgain` | Separate again | Relancer | Séparer à nouveau | The glossary’s word (4.6), and a button that takes a song from the month. The line above it says `Si tu la sépares à nouveau, 1 chanson est décomptée.`, and `Relancer` does not say that it is this button. In the same room `Relancer la chanson` plays a song again. The other choice fits: 126.0 px and 77.5 for `Nous écrire`, of 224; the limit would go from 16 to 17. |
| 2 | `karaoke-score.inTune` | samples in tune | chanté juste | instants justes | The glossary’s words, made for `82 % chanté juste`. The screen writes a fraction in front, `980/1240 chanté juste`, and a fraction wants a noun. |
| 3 | `cloud-offer.freeAccount` | Sign up and confirm your email for 1 free song a month | Créer un compte et confirmer ton adresse e-mail pour avoir 1 chanson gratuite par mois | …confirmer mon adresse e-mail… | The glossary gives this button as its example with `ton` (4.5), and says ten lines later that a button which speaks for the singer has `mon`. I took the example. |
| 4 | `karaoke-import-cloud.noneLeft` | No songs left for it | Il ne te reste pas assez de chansons | Plus de chansons disponibles | It is the `{why}` of `De côté : « … ». {why}.`: three files were picked and the month has two songs left. The English "for it" is what the French has to say another way. |
| 5 | `karaoke-songs-cloud.collectOne` `phone` | Open Mercury Pitch within about a day to save it to this phone. | Ouvre Mercury Pitch d’ici un jour environ pour garder la chanson sur ce téléphone. | Rouvre Mercury Pitch dans la journée… | "Within about a day" is a limit, so I kept both words, `d’ici` and `environ`. `Dans la journée` is what one says, and it means before tonight. |
| 6 | `karaoke-song-card.created` | Created | Ajoutée le | Créée le | In front of a date on a song’s card. A singer does not create a song by importing it, so `Ajoutée`, which agrees with `la chanson`. |
| 7 | `instrument-rooms.pianoReads` `keys` | Reads: the keys here, or your piano through the microphone. | La salle suit les touches à l’écran, ou ton piano par le micro. | Écoute : les touches à l’écran, ou ton piano par le micro. | A label ("Reads:") made into a sentence. `Lit :` is no French here, and the keys on the screen are not listened to. `La salle suit …` is said of the guitar as well. |
| 8 | `midi-picker.hear` | Hear | Entendre | Écouter | The label of a switch: this track is played along. `Écouter` would say that a tap plays it now. Beside it `Score` stands alone for "score this track". |
| 9 | `sheet-music.kicker` | Live score · {key} | Partition animée · {key} | Partition en direct · {key} | "Live score" over the staff that follows the melody. `En direct` is a broadcast. |
| 10 | `piano-room.guide` | Piano guide | Piano guidé | Guide de piano | On a wide screen, the name of the view over the falling notes. `Guide de piano` is a book, or a person in a museum. |
| 11 | `cloud-offer.subscribing` | Subscribing… | Achat en cours… | Abonnement en cours… | On the large button while the store works. The other choice reads as "you have a subscription at the moment". |
| 12 | `cloud-offer.purchaseFailed` | The store could not complete the purchase. Try again in a moment. | La boutique n’a pas pu effectuer l’achat. Réessaie dans un instant. | Le magasin n’a pas pu… | The store without its name, where the app does not know which one it is. `La boutique` is Google Play’s word for itself; Apple says `App Store`. The glossary has no row. |
| 13 | `karaoke-queue-cloud.queued` | Waiting for a studio slot | En attente de son tour sur notre serveur | En file d’attente sur notre serveur | The song has left the phone and waits for its turn on the server. `File d’attente` is the phone’s own queue (`La file d’attente est pleine`). |
| 14 | `karaoke-studio.view` | View | Affichage | Vue | The heading over "Sing" and "Songs" in the studio’s gear. Two texts send the singer there by its name (`karaoke-guide.findsSong`, `karaoke-room-cloud.findsYourSong`), so all three go together. |
| 15 | `karaoke-find.quiet` | Stopped listening when the singing stopped. | Merc n’écoute plus : tu as arrêté de chanter. | Merc a arrêté d’écouter quand tu as arrêté de chanter. | Merc’s line when the singing stops. The other choice says `arrêter` twice. |
| 16 | `karaoke-find.willReady` | Getting ready to find | Préparation pour Mercury Sing | Bientôt prête à être trouvée | A song’s row while its notes are read. It names Mercury Sing, which the English does not, because `trouver` alone does not say how. |
| 17 | `karaoke-playlists.pickHint` | Pick a group above to add songs to it | Choisis un groupe ci-dessus pour les y ajouter | Choisis un groupe ci-dessus pour y ajouter des chansons | Beside the heading `Chansons`, with 239.2 px for it. `Les` stands for the songs of the heading; the whole sentence is 295.9 px. |
| 18 | `review-access-cloud.usedUp` | Review access is used up. | Ce code a déjà servi le nombre de fois prévu. | L’accès pour la vérification est épuisé. | Only the store’s reviewer reads it. `Épuisé` is said of a stock. |
| 19 | `lyrics-pick.unreadable` | LRCLIB sent something that is not lyrics for {song}. Pick another version, or add your own. | Pas de paroles dans la réponse de LRCLIB : {song}. Choisis une autre version ou ajoute les tiennes. | LRCLIB n’a pas renvoyé de paroles pour {song}. … | The site answered with something else. The song stands behind a colon because its name comes with its quotes and its artist. The other choice is nearly the line for a song that LRCLIB does not have (`LRCLIB n’a pas de paroles pour …`). |
| 20 | `instrument-rooms.allOf` | all {n} | {n} sur {n} | toutes les {n} | Behind `Le plus propre : mesures 5 à 8`: all its notes were landed. `8 sur 8` says it without a gender. |
| 21 | `instrument-rooms.playFrom` | Play from {bar} | Reprendre à la {bar} | Jouer à partir de la {bar} | On a button with 22 characters. `Reprendre à la 12` leaves `mesure` out, which the title above has just said (`En pause à la mesure 12`). |
| 22 | `instrument-rooms.listen` | Listen to me play | Laisser la salle m’écouter | M’écouter jouer | What a screen reader says of the microphone. The other choice is shorter, and one could take it for a recording. |
| 23 | `midi-picker.mixerToggle` | Show or hide the track mixer | Afficher ou masquer les pistes | Afficher ou masquer les volumes | **Leaves the glossary** (section 5): the panel has no volumes, and its chip says `Pistes`. |
| 24 | `karaoke-room.picked` | {room} selected. | Salle choisie : {room}. | Décor choisi : {room}. | `HARD.md` has the other choice. I took the text that the Sing room has on main (part 2), and it stands under `Choisis ta salle de karaoké`. The same in `instrument-rooms.picked`. |
| 25 | `karaoke-studio-cloud.keptText` | Process it again to finish creating karaoke stems. | Traite à nouveau la chanson pour terminer les pistes de karaoké. | Relance le traitement pour terminer les pistes de karaoké. | `Traiter` for "process" is the glossary’s; of a song it sounds like a doctor. |

One word for the reader's ear: a song the singer brings is `une chanson` in Karaoke and `un morceau` in the Piano and Guitar rooms, by the glossary. The MIDI picker opens in three rooms, one of them the Sing room, and says `chanson` everywhere, so in the Piano room one taps `Choisir un morceau` and reads `Choisis une chanson`.

## 4. Budgets raised

Each French text fits its place; only the count of characters stopped it. The width is in the note over each `BUDGETS`.

| File | Key | From | To | French | Its width (px) | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/karaoke-room/cloud-offer.cloud.messages.ts` | `privacyLink` | 11 | 15 | `Confidentialité` | 88.9; the three links 279.4 | 294 for the three. On a phone 360 px wide they take two rows, and nothing moves |
| `src/features/karaoke-room/karaoke-songs.cloud.messages.ts` | `rowOfMonthLeft` | 25 | 27 | `Il en reste {n} sur {total}` | 133.6 at most, beside `Chansons du mois`, 131.0 | 276 for the two |
| `src/features/karaoke-room/karaoke-room.messages.ts` | `reset` | 12 | 13 | `Réinitialiser` | 77.1 | 88 |
| `src/components/karaoke-studio.messages.ts` | `hasLyrics` | 6 | 7 | `paroles` | 42.0, beside `copie en qualité standard`, 143.2 | 217 for the two |
| `src/components/add-lyrics.messages.ts` | `chooseFileHint` | 51 | 52 | `.lrc : paroles synchronisées · .txt : paroles seules` | 264.8 | 283 |

These five, their notes and the 33 loaders are all I changed in the English modules.

Two things to look at on a phone 360 px wide, both harmless by my numbers: the row of the hands in the rooms (`Gauche`, `Les 2`, `Droite`) is about 8 px wider than its column and goes that far into the margin of 16; and `instrument-rooms.sends` takes a second line.

## 5. The glossary

### Rows I followed and think wrong

| Row | What | I would write |
| --- | --- | --- |
| 4.6, Karaoke studio, "Separate again" | `Relancer` does not say that the button takes a song, and in the same room `Relancer la chanson` plays one again. `Séparer à nouveau` fits (section 3, row 1). | `Séparer à nouveau`; limit 17 |
| samples in tune | `82 % chanté juste` is not what the screen writes. It writes `980/1240`, and then the words. | `instants justes`: `980/1240 instants justes` |
| 4.5, the account button | Its example has `ton adresse e-mail`, and the rule below it wants `mon` on a button that speaks for the singer. | one of the two; `mon` with the rule |
| the track that is scored (two rows) | `la piste du score` in one, `Piste évaluée : {track}` in the other. Each is followed where it says. | one of the two |

### A row I did not follow

| Row | What | I would write |
| --- | --- | --- |
| mixer; backing | `les volumes` is what a mixer's sliders set. The panel that `midi-picker.mixerToggle` opens has a name, an eye and a loudspeaker for each track, and no slider (`src/components/shared/status-bar/MidiSongStatusBar.tsx:192-255`); the chip that opens it says `Pistes`. | add: where it has no sliders, `les pistes` |

### Rows to add

| English | French | Avoid |
| --- | --- | --- |
| the store (its name unknown) | `la boutique`: `La boutique n’a pas pu effectuer l’achat.` | `le magasin` (a shop one walks into) |
| Subscribing… | `Achat en cours…` | `Abonnement en cours` (it runs already) |
| View (a menu's heading); Display | `Affichage` | `Vue` |
| search (a list, lyrics); {n} found | `Chercher`; `{n} trouvées` | `Rechercher` beside `Chercher` |
| add to a group, to a playlist | `Ajouter à un groupe`, `Ajouter à la playlist` | `Assigner` |
| Created, added (before a date) | `Ajoutée le` (a song), `ajouté le` (a file) | `Créée le` |
| getting ready to find | `Préparation pour Mercury Sing` | |
| Touch and hold | `Garde le doigt appuyé sur …` | `Touche et maintiens` |
| saving to this phone (while it runs) | `Stockage sur ce téléphone` | `Enregistrement` (near a voice, a recording) |
| hear (a track, on a switch) | `Entendre` | `Écouter` (a tap that plays it) |
| score (a track, on a radio button) | `Score` | |
| loop points; a loop marker | `les points A et B`; `la marque de début`, `de fin` | |
| increase, decrease | `Augmenter`, `Diminuer` | `Plus`, `Moins` |
| mute, unmute (a track) | `Couper le son`, `Rétablir le son` | `Activer le son` |
| as written; at full speed | `la vitesse d’origine` | `la vitesse normale` |
| live score (the staff that follows) | `Partition animée` | `Partition en direct` (a broadcast) |
| Import failed: {reason} | `Fichier non importé : {reason}` | `Échec de l’import` |
| Reads: …; Sends: nothing. | sentences: `La salle suit ta guitare par le micro.`, `Rien n’est envoyé.` | labels with a colon |
| stayed shut (a file) | `n’a pas pu s’ouvrir` | |
| landed, of all asked | `{n} sur {n}` | `toutes` (a gender) |

## 6. English texts with two French ones

Over the five parts (6,050 texts) there are 31 where one of the two is mine: the first 29 rows, with Up and Down in one, and High and Low. The last five rows are sentences that stand inside longer texts.

| English | French | Why |
| --- | --- | --- |
| All | `Toutes` / `Tout` | the songs of the studio / all time (Progress, the ear report) |
| All songs | `Toutes les chansons` / `Toutes` | the studio's heading / one of the choices of what to sync |
| Choose another song | `Autre chanson` / `Choisis une autre chanson.` | a button with 21 characters / a sentence |
| Choose the room | `Choisis ta salle` / `Choisis le décor` | the Piano and Guitar rooms, as in the Sing room and Karaoke / the Ear Lab, which has one room and changes its picture |
| Connect | `Connecter` / `Relier` | a keyboard / two devices |
| Up, Down | `Augmenter`, `Diminuer` / `Haut`, `Bas` / `une montée`, `une descente` | plus and minus of the transposing / the answers of Contour / the same inside a line |
| Download again | `Télécharger` / `Télécharger à nouveau` | a button of 120 px, where the other is 155.5 / the share sheet |
| High, Low | `Forte`, `Faible` / `Haute`, `Basse` / `graves` | how close a match is / the quality of the pictures / a band of the mix |
| New | `Nouvelle` / `Nouvelle chanson` / `Nouveau` | a playlist / said of a song by a screen reader / the badge on More |
| No songs yet | `Aucune chanson pour l’instant` / `Aucune chanson` | the studio, a sheet / a tile of 144 px |
| Not now | `Pas maintenant` / `Plus tard` | seven places / the share sheet, by the glossary (4.6) |
| Open | `Ouvrir` / `Entier` | a button / a stop of the décor's glass |
| Pick a song | `Choisir un morceau` / `Choisir une chanson` | the Piano and Guitar rooms / the Sing room |
| Play | `Lecture` / `Jouer` | a player's button / play an instrument |
| Play again | `Recommencer` / `Relancer la chanson` | a run / a song whose sound had stopped |
| playing | `Lecture` / `en cours` | a heading in Karaoke's options / the chord of Home note |
| Practice | `Entraînement` / `S’entraîner` / `Chant` / `Chant libre` / `exercice` | mine is `Entraînement`, with four others of the same; the rest are Legend's button, the history's pill and name, the Ear Lab's drill |
| Remove | `Retirer` / `Supprimer` / `Effacer` | off a list / with its sound / a line of Storage |
| Select a Song | `Choisis une chanson` / `Choisir une chanson…` | the sheet's title / the chip that opens it |
| Sign in | `Se connecter` / `Connexion` | the button / the page's title |
| Sing | `Chanter` / `Chant` | a view of the studio, beside `Chansons` / the Sing room |
| Sing it | `Chante la chanson` / `Chanter` | a step of the guide / Legend's button |
| Sing your own songs | `Chante tes chansons` / `Chanter mes chansons` | a title / a button that speaks for the singer |
| Singer… | `Qui chante ?` / `Normal` | who sings this song of a playlist / a level |
| Singing... | `Le micro écoute…` / `Chant` | the microphone is open / a kind of run |
| Songs | `Chansons` / `Morceaux` | Karaoke / the Piano and Guitar rooms, by the glossary |
| Terms | `Conditions` / `conditions d’utilisation` | a link of 10 characters / inside a sentence |
| Unknown | `Sans titre` / `Artiste inconnu` | a song / its singer. Both are in one file |
| {from} to {to} | `{from} à {to}` / `de {from} à {to}` | the keys on the screen / a movement of the root |
| Check the connection and try again. | `Vérifie ta connexion et réessaie.` / `Vérifie ta connexion internet et réessaie.` | the glossary's words / the account's pages |
| Microphone unavailable | `Micro indisponible` / `Le micro est indisponible.` | a state / the first of two sentences |
| The room is the picture behind your songs. | `… derrière tes chansons.` / `… derrière tes morceaux.` | Karaoke / the Piano and Guitar rooms |
| Try another. | `Essaie avec un autre.` / `Choisis-en un autre.` | a file / a name |
| all {n} | `{n} sur {n}` / `Les {n} notes.` | a column of figures / a sentence of the first start |

Left out: `Try again`, which is `Réessayer` on a button and `Réessaie.` in a sentence.

The other way round: `control-bar.moveBarHow` and `guitar-3d.moveBarHow` say one thing in two English wordings, and have one French text.

## 7. English messages that French cannot say well as they are cut

| Where | What happens | What the code would have to do |
| --- | --- | --- |
| `src/components/StemMixerScoreModal.tsx:106-110` (`karaoke-score.inTune`) | The fraction is drawn by the code, and the message is the words behind it. `980/1240 chanté juste` needs a noun, or a share. | hand `{landed}` and `{total}` to the message, or write the share, `79 % chanté juste` |
| `src/lib/lrclib-record.ts:178-181` (`lyrics-pick`, `{song}`) | The song comes ready-made, `« Titre », Artiste`, so nothing may stand right before it: `les paroles de {song}` would be `de « Titre », Artiste`. Three of the six lines are built round a colon or the word `chanson`. | hand over `{title}` and `{artist}` |
| `src/components/karaoke-studio-lines.ts:24` (`karaoke-studio.elsewhereText`) | "Their audio", "they play": the line does not know whether the heading above counts one song or several. The French speaks of one, for all of them. | hand over the count |
| `src/components/shared/MidiTrackPickerModal.tsx:58-70, 89, 120` (`midi-picker.score`, `hear`) | One word is a bold word in an explanation, the label of a radio button and the label of a switch. | nothing now; new texts should have one message for each |
| `src/features/instrument-rooms/piano/PianoStage.tsx:232` (`instrument-rooms.pianoStill`) | "Play on the keys below": the keys stand above this line. The French says `les touches à l’écran`. | mend the English |

## 8. Where the words of the open questions stand (glossary, section 11)

| Question | Keys |
| --- | --- |
| 5, `prise` | `karaoke-guide.turnMicOnText` |
| 5, `enregistrement`, a take that has its sound | `karaoke-score`: `replayHeading`, `replayPreparing`, `replayReady`, `replayKeeping`, `replayNotKept`, `replayNoSpace`, `replayUnsupported` (3), `replayNotStarted`, `replayUnreadable` (3), `takeKept`; the verb in `replayEmpty` (`enregistré`); `kept` and `replayKept` agree with it (`Gardé`). `karaoke-playlists.deleteText`. "Great take" and "Good take" are `Très bien chanté`, `Bien chanté`, with no noun |
| 10, `Réglages`, the app's | `karaoke-studio.settings`, `instrument-rooms.settings`, `karaoke-room.allSettings`, `openAllSettings`, `karaoke-guide.readySettingText`, `karaoke-room-cloud.findsYourSong`, `cloud-offer.terms` |
| 10, the phone's | `karaoke-stage.updateSystem` (`« Réglages », « Général », « Mise à jour logicielle »`, the iPhone's own labels), `karaoke-sing.trouble` `microphone` |
| 10, one setting, `un réglage` | `karaoke-guide.readySetting`, `karaoke-room.keyHint` |
| 1, 2, 3, 4, 6, 7, 8, 9 | none (searched for each word) |
