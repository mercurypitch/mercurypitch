# Italian, part 1 of 5: the app around its rooms

Done: all 58 files of the list are written, loaded and committed on `feat/native-v1-i18n-it-1` (last commit `cbf5bae16`). Nothing is pushed, and no
permission was denied.

Three things need a decision or a hand from you:

1. **The owner has to read three lines before the Italian ships.** The English module marks them LEGAL
   (`apps/mercurypitch/src/shell/settings/cloud-group.cloud.messages.ts:34`): they say that deleting the account does not cancel the subscription, and the
   website's page on deleting an account has to say them in the same words. In Italian they are:
   - If you subscribe to Mercury Pitch Cloud: `Se hai un abbonamento a Mercury Pitch Cloud`
   - Deleting your account does not cancel it: `Se elimini l’account, l’abbonamento continua` (the glossary's own sentence)
   - Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. `L’abbonamento è addebitato da Apple o da Google, e gli addebiti continuano finché non lo annulli nel loro store. Quindi annulla l’abbonamento prima di eliminare l’account.`
2. **The line about the letters is written, and no Italian singer sees it yet.** `src/lib/note-b.ts:30` lists only French among the languages that call the
   notes do, re, mi. Question 1 of the glossary needs `'it'` there, and the comment above it and two tests say the opposite today (section 7).
3. **One English line promises something the app does not do.** The Legend "Amazing Grace: Pure Control" says "any key that suits your voice", and a Legend
   is never transposed (`apps/mercurypitch/src/shell/legend/legend-take.ts:8`). I left those words out, as Spanish, German and French do. The English still
   has them.

Nobody has looked at these screens in Italian yet. Widths and rows were worked out from the app's own font files, which gives the glossary's browser widths
to a tenth of a pixel, but not in a browser.

## 1. Commit, counts, tests

| Commit | |
| --- | --- |
| `368d78a0a` | feat(i18n): The welcome, the alley and the shell in Italian |
| `76b7bd1fa` | feat(i18n): Settings, the account and the TV in Italian |
| `355f20d71` | feat(i18n): Song sync, blocking and the account's dialogs in Italian |
| `9f7c53040` | feat(i18n): The Legends, the server's answers and the notices in Italian |
| `37df49e90` | feat(i18n): Load the Italian of the app around its rooms |
| `4a3f842bc` | fix(i18n): Say who bills, what waits and what to approve in Italian |
| `9f5e7856d` | fix(i18n): Give the Italian launch gift one colon, not two |
| `cbf5bae16` | fix(i18n): Put the sign-in warning in plain word order in Italian |

58 surfaces, 1,289 texts, 58 loaders, 1 budget raised. Author and committer are aetheris007 on every commit, with no trailers.

The last lines of the two tests, run on the last commit:

```
src/lib/i18n/catalogs.test.ts                  Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts    Test Files  1 passed (1)   Tests  4 passed (4)
```

I checked that the first one reads the Italian: with one file broken for a moment, it failed on it.

## 2. Money, deleting, time limits, the server

A `*` marks a text that is there three times, for a phone, an iPad and a tablet, and differs only in that word. No-break spaces are shown as spaces. A plural
that has `di` for whole millions (`2 milioni di canzoni`) is left out. An empty English cell is a form that only Italian needs.

### The subscription (LEGAL: the last three)

| Key | English | Italian |
| --- | --- | --- |
| `cloud-group.seePlan` | See the plan | Scopri l’abbonamento |
| `cloud-group.manage` | Manage subscription | Gestisci abbonamento |
| `cloud-group.manageFailed` | The subscription page could not be opened. Try again in a moment. | La pagina dell’abbonamento non si è aperta. Riprova tra un momento. |
| `cloud-group.deleteTitle` | If you subscribe to Mercury Pitch Cloud | Se hai un abbonamento a Mercury Pitch Cloud |
| `cloud-group.deleteLabel` | Deleting your account does not cancel it | Se elimini l’account, l’abbonamento continua |
| `cloud-group.deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | L’abbonamento è addebitato da Apple o da Google, e gli addebiti continuano finché non lo annulli nel loro store. Quindi annulla l’abbonamento prima di eliminare l’account. |

### Deleting the account

| Key | English | Italian |
| --- | --- | --- |
| `delete-account.lead` | Deleting cannot be undone. This is what happens. | L’eliminazione è irreversibile. Ecco cosa succede. |
| `delete-account.goesTitle` | What goes | Cosa viene eliminato |
| `delete-account.goesAccount` | Your account, and each way of signing in to it | Il tuo account e tutti i modi per accedere |
| `delete-account.goesGuest` * | The account saved online for this phone | L’account conservato online per questo telefono |
| `delete-account.goesHistory` | The history and voiceprints kept in it | La cronologia e le impronte vocali dell’account |
| `delete-account.goesBoards` | Leaderboard entries and any unspent credits | I tuoi risultati nelle classifiche e gli eventuali crediti non usati |
| `delete-account.appleLabel` | Sign in with Apple stops for Mercury Pitch | “Accedi con Apple” non funzionerà più con Mercury Pitch |
| `delete-account.appleSub` | Apple is told to forget the link. | Chiederemo ad Apple di dimenticare il collegamento. |
| `delete-account.staysTitle` * | What stays on this phone | Cosa resta su questo telefono |
| `delete-account.staysLabel` | Takes and practice kept here | Le tue registrazioni e le tue sessioni |
| `delete-account.staysSub` * | They stay, under a new identity for this phone. | Restano, con un nuovo identificativo per questo telefono. |
| `delete-account.elsewhere` | No app to hand? The same button is in Settings at mercurypitch.com, once you sign in. | Non hai l’app con te? Accedi su mercurypitch.com: lo stesso pulsante è nelle impostazioni. |
| `delete-account.button` | Delete account | Elimina account |
| `delete-account.deleting` | Deleting… | Eliminazione… |
| `delete-account.failed` | Could not delete account | L’account non è stato eliminato |
| `delete-account.questionTitle` | Delete your account? | Eliminare l’account? |
| `delete-account.questionText` | This cannot be undone. Your account and the history kept in it are erased. | Questa azione è irreversibile. Il tuo account e la cronologia che contiene verranno eliminati. |
| `delete-account.questionConfirm` | Delete | Elimina |
| `delete-account.deleted` * | Your account is deleted. Practice on this phone stays here. | Il tuo account è stato eliminato. Le sessioni su questo telefono restano qui. |

### Free songs and the launch gift

| Key | English | Italian |
| --- | --- | --- |
| `keep-cloud.freeSong` | 1 free karaoke song every month | 1 canzone karaoke gratuita ogni mese |
| `keep-cloud.freeSongEmail` | The free song is yours once your email is confirmed. | La canzone gratuita è tua una volta confermata l’email. |
| `keep-cloud.gift` | Launch gift for new accounts: {songs} | Regalo di lancio per i nuovi account: {songs} |
| `keep-cloud.giftUntil` | Launch gift for new accounts: {songs}, until {day} | Regalo di lancio per i nuovi account: {songs} (ultimo giorno {day}) |
| `keep-cloud.giftSongs.one` | {n} more song | {n} canzone in più |
| `keep-cloud.giftSongs.other` | {n} more songs | {n} canzoni in più |

### Clearing takes, voiceprints and songs; starting fresh

| Key | English | Italian |
| --- | --- | --- |
| `storage.clearTakesLabel` | Clear takes | Elimina le registrazioni |
| `storage.clearTakes.one` | Clear {n} take? | Eliminare {n} registrazione? |
| `storage.clearTakes.other` | Clear {n} takes? | Eliminare {n} registrazioni? |
| `storage.clearTakesFailed` | Could not clear the takes. They are all still here. | Le registrazioni non sono state eliminate. Sono ancora tutte qui. |
| `account.clearTakes` * | They are only on this phone, so they cannot come back. Your history and voiceprints stay. | Quello che elimini è solo su questo telefono, quindi non si potrà recuperare. La cronologia e le impronte vocali restano. |
| `storage.clearVoiceprintsLabel` | Clear voiceprints | Elimina le impronte vocali |
| `storage.clearVoiceprints.one` | Clear {n} voiceprint? | Eliminare {n} impronta vocale? |
| `storage.clearVoiceprints.other` | Clear {n} voiceprints? | Eliminare {n} impronte vocali? |
| `account.clearPrintsAccount` * | The copies on this phone go. Your account keeps the ones it holds. | Le copie su questo telefono verranno eliminate. Il tuo account conserva quelle che contiene. |
| `account.clearPrintsOnline` * | The copies on this phone go. Copies saved online with your history stay. | Le copie su questo telefono verranno eliminate. Quelle conservate online con la tua cronologia restano. |
| `account.clearPrintsHere` * | They are only on this phone, so they cannot come back. Your history and takes stay. | Quello che elimini è solo su questo telefono, quindi non si potrà recuperare. La cronologia e le registrazioni restano. |
| `storage.clearCachedRoomsLabel` | Clear cached rooms | Elimina le stanze scaricate |
| `storage.clear` | Clear | Elimina |
| `storage.remove` | Remove | Elimina |
| `storage.removeSongsLabel` | Remove imported songs | Elimina le canzoni importate |
| `storage.removeSongs.one` | Remove {n} imported song? | Eliminare {n} canzone importata? |
| `storage.removeSongs.other` | Remove {n} imported songs? | Eliminare {n} canzoni importate? |
| `storage.removeSongsText` * | Their voice and music leave this phone. The originals are still in Files, and the example songs stay. | La voce originale e la base verranno eliminate da questo telefono. L’originale di ogni canzone è ancora nell’app “File”, e le canzoni di esempio restano. |
| `storage.songsStuckPhone.one` * | {n} song could not be removed. It is still on this phone. | {n} canzone non è stata eliminata. È ancora su questo telefono. |
| `storage.songsStuckPhone.other` * | {n} songs could not be removed. They are still on this phone. | {n} canzoni non sono state eliminate. Sono ancora su questo telefono. |
| `storage.startFresh` | Start fresh | Riparti da zero |
| `storage.startFreshLine` * | A new identity for this phone | Un nuovo identificativo per questo telefono |
| `storage.startFreshTitle` * | Start fresh on this phone? | Ripartire da zero su questo telefono? |
| `storage.startFreshText` * | This phone gets a new identity. The history made under the old one cannot be reached from this phone again. | Questo telefono riceverà un nuovo identificativo. La cronologia legata a quello vecchio non sarà più raggiungibile da questo telefono. |
| `storage.startFreshYes` | Start fresh | Riparti da zero |

### The crash screen, and the question before anything is deleted

| Key | English | Italian |
| --- | --- | --- |
| `crash.reset` | Reset App Data | Elimina i dati |
| `crash.resetLine.web` | This clears your settings, melodies, practice history, scores, voiceprints, lesson progress, practice plan, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay. | Così elimini da questo dispositivo le tue impostazioni, le melodie, la cronologia delle sessioni, i punteggi, le impronte vocali, i progressi nelle lezioni, il programma di allenamento, le scale personalizzate, le annotazioni e le sincronizzazioni dei testi ancora da finire. Restano le canzoni karaoke e l’accesso al tuo account. |
| `crash.resetLine.app` | This clears your settings, melodies, practice history, scores, voiceprints, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay. | Così elimini da questo dispositivo le tue impostazioni, le melodie, la cronologia delle sessioni, i punteggi, le impronte vocali, le scale personalizzate, le annotazioni e le sincronizzazioni dei testi ancora da finire. Restano le canzoni karaoke e l’accesso al tuo account. |
| `crash.resetAccount` | What your account keeps comes back. Settings and melodies don't. | Ritroverai quello che il tuo account conserva. Le impostazioni e le melodie, no. |
| `crash.logClear` | Clear | Elimina |
| `crash.logClearTip` | Discard every message | Elimina tutti i messaggi |
| `confirm-dialog.delete` | Delete | Elimina |
| `confirm-dialog.typePhrase` | Type {phrase} to confirm | Scrivi {phrase} per confermare |

### Signing in, signing out, codes and links that run out

| Key | English | Italian |
| --- | --- | --- |
| `sign-in.newHere` | New here? Any of these sets up your account as you sign in. | È la tua prima volta qui? Ognuna di queste opzioni crea il tuo account al primo accesso. |
| `sign-in.accept` | By continuing you accept the {terms} and the {privacy}. | Se continui, accetti i {terms} e l’{privacy} (testi in inglese). |
| `sign-in.terms` | Terms | termini di utilizzo |
| `sign-in.privacy` | Privacy policy | informativa sulla privacy |
| `sign-in.emailCaption` | We send a six-digit code. New here? The code sets up your account; there is no password to make. | Ti inviamo un codice a sei cifre. È la tua prima volta qui? Il codice crea il tuo account: non serve scegliere una password. |
| `sign-in.codeSent` | A six-digit code is on its way to {email}. It expires in 10 minutes. | Un codice a sei cifre è in arrivo all’indirizzo {email}. Scade tra 10 minuti. |
| `sign-in.codeResent` | Another code is on its way. | Un altro codice è in arrivo. |
| `sign-in.codeStillNothing` | Still nothing? Check the address and your spam folder, or try again in an hour. | Ancora niente? Controlla l’indirizzo e la cartella dello spam, oppure riprova tra un’ora. |
| `sign-in.offlineTitle` | Mercury Pitch could not reach your account. | Mercury Pitch non ha potuto raggiungere il tuo account. |
| `sign-in.offlineBody` * | Check the connection and try again. You are still practicing on this phone. | Controlla la connessione e riprova. Intanto puoi continuare a esercitarti su questo telefono. |
| `sign-in.unavailable` * | {provider} sign-in is not available on this phone. Choose another way. | L’accesso con {provider} non è disponibile su questo telefono. Scegli un altro modo. |
| `sign-in.invalidToken` | Mercury Pitch could not finish signing in with {provider}. Try again, or choose another way. | Mercury Pitch non ha potuto completare l’accesso con {provider}. Riprova o scegli un altro modo. |
| `account.signOutText` * | Your practice stays on this phone. Sign in again any time to see your account's history. | Le tue sessioni restano su questo telefono. Accedi di nuovo quando vuoi per ritrovare la cronologia del tuo account. |
| `account.signedOutBody` * | Your account's history shows again when you sign in. Everything you practice is kept on this phone. | Quando accedi, ritrovi la cronologia del tuo account. Tutte le tue sessioni sono conservate su questo telefono. |
| `account.boardsOff` | Your name is off every public board, past podiums too | Il tuo nome non compare più in nessuna classifica pubblica, nemmeno sui podi passati |
| `account.newsOff` | You are off the product news list | Non riceverai più le novità via email |
| `reset-password.invalid` | This reset link is invalid or has expired. Links last 2 hours and can be used once. | Questo link non è valido o è scaduto. Ogni link dura 2 ore e si può usare una volta sola. |
| `reset-password.requestText` | Enter your account email and we'll send you a link to choose a new password. | Inserisci l’indirizzo email del tuo account: ti invieremo un link per scegliere una nuova password. |
| `reset-password.sentText` | If an account exists for {email}, a reset link is on its way. The link expires in 2 hours. | Se esiste un account per {email}, un link è in arrivo. Scade tra 2 ore. |
| `reset-password.doneText` | For safety, every signed-in session was signed out. Sign in with your new password to pick up where you left off. | Per sicurezza, tutti i dispositivi sono stati disconnessi dall’account. Accedi con la nuova password per riprendere da dove avevi lasciato. |
| `verify-email.expired` | That confirmation link has expired. Use Resend to get a fresh one | Questo link di conferma è scaduto. Tocca “Invia di nuovo” per riceverne uno nuovo |
| `verify-email.invalid` | That confirmation link is no longer valid | Questo link di conferma non è più valido |
| `verify-email.resendFailed` | Could not resend the email | L’email non è stata inviata di nuovo |

### Letting another device in

| Key | English | Italian |
| --- | --- | --- |
| `device-link.asking` | {device} is asking to sign in to your account. It will have access to your library, your progress and your credits. | {device} chiede di accedere al tuo account. L’altro dispositivo avrà accesso alla tua libreria, ai tuoi progressi e ai tuoi crediti. |
| `device-link.warn` | Only approve this if it is your device and you started this yourself, on a screen you can see right now. | Autorizza l’accesso solo se il dispositivo è tuo e se hai fatto tu la richiesta, su uno schermo che vedi in questo momento. |
| `device-link.approved` | Approved. The other device is signing in now. You can put this away. | Accesso autorizzato. L’altro dispositivo sta accedendo al tuo account. Puoi chiudere questa finestra. |
| `device-link.signInFirst` | Sign in on this device first, then approve the request. | Prima accedi su questo dispositivo, poi autorizza la richiesta. |
| `device-link.used` | That code has already been used. Ask the other device for a new one. | Questo codice è già stato usato. Chiedine uno nuovo sull’altro dispositivo. |
| `device-link.expired` | That code has expired. Ask the other device for a new one. | Questo codice è scaduto. Chiedine uno nuovo sull’altro dispositivo. |
| `device-link.offline` | Could not reach Mercury Pitch. Check your connection and try again. | Mercury Pitch non risponde. Controlla la connessione e riprova. |

### What an account holds, and what stays on the device

| Key | English | Italian |
| --- | --- | --- |
| `local-progress.title` | Your earlier practice stayed here | Le tue sessioni di prima sono rimaste qui |
| `local-progress.stayed.one` | This account was created on another device, so it starts with its own history. The {progress} you did here is still on this device, and still on screen. | Questo account è stato creato su un altro dispositivo, quindi parte con la sua cronologia. Quello che hai fatto qui ({progress}) è ancora su questo dispositivo e continui a vederlo. |
| `local-progress.stayed.more` | This account was created on another device, so it starts with its own history. The {progress} you did here are still on this device, and still on screen. | Questo account è stato creato su un altro dispositivo, quindi parte con la sua cronologia. Quello che hai fatto qui ({progress}) è ancora su questo dispositivo e continui a vederlo. |
| `local-progress.sessions.one` | {n} practice session | {n} sessione |
| `local-progress.sessions.other` | {n} practice sessions | {n} sessioni |
| `local-progress.days.one` | {n} day of The Ascent | {n} giorno di “Ascesa” |
| `local-progress.days.other` | {n} days of The Ascent | {n} giorni di “Ascesa” |
| `local-progress.both` | {sessions} and {days} | {sessions} e {days} |
| `local-progress.nothing` | your practice so far | la tua pratica fino a oggi |
| `local-progress.record` | What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you. | Partono da zero solo i progressi dell’account: la tua serie, i badge, gli obiettivi e il calendario della tua pratica sono stati conservati qui, prima che accedessi. |
| `local-progress.nothingDeleted` | Nothing was deleted. Sign out and it is all back, exactly as it was. | Non è stato eliminato nulla. Esci dall’account e ritrovi tutto, esattamente com’era. |
| `local-progress.byHand` | Moving it onto your account is something we still do by hand. Send us a note and we will take care of it. | Per ora spostiamo noi i tuoi progressi nell’account, a mano. Scrivici e ce ne occupiamo. |
| `local-progress.ok` | Got it | Ho capito |
| `local-progress.ask` | Ask us to move it | Chiedici di spostarli |
| `voiceprint-ask.title.one` | Keep this voiceprint on your account? | Conservare questa impronta vocale nel tuo account? |
| `voiceprint-ask.title.more` | Keep these voiceprints on your account? | Conservare queste impronte vocali nel tuo account? |
| `voiceprint-ask.bodyOne` * | A voiceprint made on this phone before signing in is not part of this account yet. | Un’impronta vocale creata su questo telefono prima dell’accesso non è ancora in questo account. |
| `voiceprint-ask.bodyPhone.other` * | {n} voiceprints made on this phone before signing in are not part of this account yet. | {n} impronte vocali create su questo telefono prima dell’accesso non sono ancora in questo account. |
| `voiceprint-ask.bodyPhone.one` * |  | {n} impronta vocale creata su questo telefono prima dell’accesso non è ancora in questo account. |
| `voiceprint-ask.keep` | Keep on this account | Conserva in questo account |
| `voiceprint-ask.keptOne` | Voiceprint saved to your account. | Impronta vocale conservata nel tuo account. |
| `voiceprint-ask.kept.other` | {n} voiceprints saved to your account. | {n} impronte vocali conservate nel tuo account. |
| `voiceprint-ask.kept.one` |  | {n} impronta vocale conservata nel tuo account. |
| `update-screen.text` * | Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone. | La versione {version} non funziona più con i server di Mercury Pitch. Le tue registrazioni e le tue canzoni restano su questo telefono. |
| `settings.usageCountsLine` | Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice. | Contiamo le aperture dell’app, i nuovi account, le sessioni e i passaggi che raggiungi, con un identificativo casuale. Mai il tuo nome né la tua voce. |
| `settings.privacyLine` | Only you can hear you. | Solo tu puoi sentire la tua voce. |

### Reporting and blocking

| Key | English | Italian |
| --- | --- | --- |
| `singer-sheet.reportLine` | Tell us what is wrong. We read every report within a day. | Dicci cosa non va. Leggiamo ogni segnalazione entro 24 ore. |
| `singer-sheet.blockLine` | You will not see each other's names or posts. | Questa persona non vedrà più il tuo nome né i tuoi post, e tu non vedrai più i suoi. |
| `singer-sheet.sent` | Thanks. We read every report within a day. | Grazie. Leggiamo ogni segnalazione entro 24 ore. |
| `singer-sheet.already` | Your earlier report on this is still open, so nothing new was sent. We read every report within a day. | La tua segnalazione precedente è ancora aperta, quindi non ne è stata inviata un’altra. Leggiamo ogni segnalazione entro 24 ore. |
| `singer-sheet.blockWords` | You will not see each other's names or posts. You can unblock them in Settings, Blocked singers. | Questa persona non vedrà più il tuo nome né i tuoi post, e tu non vedrai più i suoi. Puoi sbloccarla nelle impostazioni, sotto “Persone bloccate”. |
| `singer-sheet.failedTitle.report` | Could not send the report | La segnalazione non è stata inviata |
| `singer-sheet.failedTitle.block` | Could not block {name} | Non è stato possibile bloccare {name} |
| `singer-sheet.account` | Reports and blocks are for registered singers. Sign in or create an account, or tell us about it through the contact form. | Per segnalare o bloccare qualcuno serve un account. Accedi, crea un account o scrivici con il modulo di contatto. |
| `singer-sheet.refused` | This device is no longer signed in to your account. Sign in again to report or block. | Il tuo account non è più attivo su questo dispositivo. Accedi di nuovo per segnalare o bloccare. |
| `singer-sheet.suspended` | A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form. | Con un account sospeso non puoi segnalare né bloccare. Se pensi che sia un errore, scrivici con il modulo di contatto. |
| `singer-sheet.missing.report` | This is no longer there to report. It may have been taken down already. | Quello che vuoi segnalare non c’è più. Forse è già stato rimosso. |
| `singer-sheet.missing.block` | This singer is no longer on Mercury Pitch. | Questa persona non è più su Mercury Pitch. |
| `singer-sheet.invalid` | Part of this report could not be sent. Check it and try again. | Una parte della segnalazione non è stata inviata. Controllala e riprova. |
| `singer-sheet.busy.report` | You have sent a lot of reports in the last hour. Try again later. | Nell’ultima ora hai inviato molte segnalazioni. Riprova più tardi. |
| `singer-sheet.busy.block` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | Nell’ultima ora hai bloccato o sbloccato molte persone. Riprova più tardi. |
| `singer-sheet.full` | You have blocked as many singers as you can. Unblock someone in Settings, Blocked singers, first. | Hai raggiunto il numero massimo di persone bloccate. Prima sblocca qualcuno nelle impostazioni, sotto “Persone bloccate”. |
| `singer-sheet.unreachable` | Could not reach Mercury Pitch. Check the connection and try again. | Mercury Pitch non risponde. Controlla la connessione e riprova. |
| `singer-sheet.server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch ora non risponde. Riprova tra un momento. |
| `blocked-list.about` | You and a singer you blocked do not see each other's names or posts. Unblock them to see each other again. | Una persona che hai bloccato non vede il tuo nome né i tuoi post, e tu non vedi i suoi. Se la sblocchi, tutto torna visibile. |
| `blocked-list.unblockSignIn` | Sign in again to unblock {name}. | Accedi di nuovo per sbloccare {name}. |
| `blocked-list.unblockBusy` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | Nell’ultima ora hai bloccato o sbloccato molte persone. Riprova più tardi. |
| `blocked-list.unblockServer` | Could not unblock {name}. Mercury Pitch could not answer just now. Try again in a moment. | Non è stato possibile sbloccare {name}. Mercury Pitch ora non risponde. Riprova tra un momento. |
| `blocked-list.unblockFailed` | Could not unblock {name}. Check the connection and try again. | Non è stato possibile sbloccare {name}. Controlla la connessione e riprova. |
| `blocked-list.signedOut` | Your blocks are kept with your account. | L’elenco delle persone bloccate è conservato nel tuo account. |
| `blocked-list.refused` | This device is no longer signed in to your account. Sign in again to see whom you blocked. | Il tuo account non è più attivo su questo dispositivo. Accedi di nuovo per vedere chi hai bloccato. |
| `blocked-list.suspended` | A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form. | Con un account sospeso non puoi vedere né modificare l’elenco delle persone bloccate. Se pensi che sia un errore, scrivici con il modulo di contatto. |
| `blocked-list.server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch ora non risponde. Riprova tra un momento. |
| `blocked-list.failed` | Check the connection and try again. | Controlla la connessione e riprova. |

### Sending songs between two devices

| Key | English | Italian |
| --- | --- | --- |
| `sync-devices.ownRoomLow` | That is not much: most songs need 5-15 MB, and a long one more. | È poco: la maggior parte delle canzoni occupa da 5 a 15 MB, e una canzone lunga ne occupa di più. |
| `sync-devices.nearlyFull` | That device is nearly full. Songs it cannot hold are marked below. | L’altro dispositivo è quasi pieno. Le canzoni che non ci stanno sono segnate qui sotto. |
| `sync-devices.tooMuch` | That is more than {device} has room for. Untick a few and try again. | {device}: non c’è spazio per tutte queste canzoni. Togli la spunta a qualcuna e riprova. |
| `sync-devices.clearFinished` | Clear finished | Rimuovi le completate |
| `sync-devices.closing` | Closing this window stops nothing: the transfer keeps going behind a small chip in the corner, and the devices stay connected. | Puoi chiudere questa finestra: il trasferimento continua, con un piccolo indicatore nell’angolo, e i due dispositivi restano collegati. |
| `sync-reason.relayed` | These devices could only reach each other through a relay, and songs are too big to send that way. Put both on the same Wi-Fi and try again. | Questi dispositivi comunicano solo attraverso un server intermedio, e le canzoni sono troppo grandi per passare da lì. Collega entrambi alla stessa rete Wi-Fi e riprova. |
| `sync-reason.noRoomThereRoughly` | {device} has about {free} free and this song needs roughly {needs}. Free some space over there and try again. | {device}: circa {free} di spazio libero, e questa canzone richiede circa {needs}. Libera spazio su quel dispositivo e riprova. |
| `sync-reason.noRoomThereRoughlyUnnamed` | That device has about {free} free and this song needs roughly {needs}. Free some space over there and try again. | L’altro dispositivo ha circa {free} di spazio libero, e questa canzone richiede circa {needs}. Libera spazio su quel dispositivo e riprova. |
| `sync-reason.noRoomThere` | {device} has about {free} free and this song needs {needs}. | {device}: circa {free} di spazio libero, e questa canzone richiede {needs}. |
| `sync-reason.noRoomThereUnnamed` | That device has about {free} free and this song needs {needs}. | Il dispositivo che riceve ha circa {free} di spazio libero, e questa canzone richiede {needs}. |
| `sync-reason.noRoomHere` | This device has about {free} free for the app (out of {quota}), and the song needs {needs}. | Questo dispositivo ha circa {free} di spazio libero per l’app (su {quota}), e la canzone richiede {needs}. |
| `sync-reason.noRoomForPart.stem:vocal` | There is no room on this device for the vocal part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again. | Su questo dispositivo non c’è spazio per la voce originale: l’app può usare {quota}, di cui {used} già in uso. Libera spazio o elimina una canzone che non ti serve più, poi riprova. |
| `sync-reason.noRoomForPart.stem:instrumental` | There is no room on this device for the instrumental part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again. | Su questo dispositivo non c’è spazio per la base: l’app può usare {quota}, di cui {used} già in uso. Libera spazio o elimina una canzone che non ti serve più, poi riprova. |
| `sync-reason.noRoomForPartUnsized.stem:vocal` | There is no room on this device for the vocal part. Free some space, or remove a song you no longer need, and try again. | Su questo dispositivo non c’è spazio per la voce originale. Libera spazio o elimina una canzone che non ti serve più, poi riprova. |
| `sync-reason.noRoomForPartUnsized.stem:instrumental` | There is no room on this device for the instrumental part. Free some space, or remove a song you no longer need, and try again. | Su questo dispositivo non c’è spazio per la base. Libera spazio o elimina una canzone che non ti serve più, poi riprova. |
| `sync-reason.partNotSaved.stem:vocal` | The vocal part could not be saved on this device ({detail}). | La voce originale non è stata salvata su questo dispositivo ({detail}). |
| `sync-reason.partNotSaved.stem:instrumental` | The instrumental part could not be saved on this device ({detail}). | La base non è stata salvata su questo dispositivo ({detail}). |
| `sync-reason.partNotSavedUnsaid.stem:vocal` | The vocal part could not be saved on this device. | La voce originale non è stata salvata su questo dispositivo. |
| `sync-reason.partNotSavedUnsaid.stem:instrumental` | The instrumental part could not be saved on this device. | La base non è stata salvata su questo dispositivo. |
| `sync-reason.notRolledBack` | The failed import could not be completely rolled back. | L’importazione non è stata completata, e non è stato possibile eliminare tutto quello che era già salvato. |
| `sync-reason.ranOutThere` | The other device ran out of room for this song. Free some space over there and try again. | Sull’altro dispositivo è finito lo spazio per questa canzone. Libera spazio lì e riprova. |
| `sync-reason.idleStopped` | The sync session closed after 10 minutes with nothing moving. | La sincronizzazione si è interrotta dopo 10 minuti senza trasferimenti. |

### What the servers answer

| Key | English | Italian |
| --- | --- | --- |
| `server-answers.too_many_requests.other` | Too many requests. Retry after {n} seconds. | Troppe richieste. Riprova tra {n} secondi. |
| `server-answers.too_many_requests.one` |  | Troppe richieste. Riprova tra {n} secondo. |
| `server-answers.too_many_attempts.other` | Too many attempts. Try again in {n} seconds. | Troppi tentativi. Riprova tra {n} secondi. |
| `server-answers.too_many_attempts.one` |  | Troppi tentativi. Riprova tra {n} secondo. |
| `server-answers.credentials_invalid` | Invalid email or password | Indirizzo email o password non corretti |
| `server-answers.email_invalid` | Valid email required | Inserisci un indirizzo email valido |
| `server-answers.email_reserved` | Email address is reserved | Questo indirizzo email è riservato |
| `server-answers.email_code_invalid` | That code is not valid or has expired | Questo codice non è valido o è scaduto |
| `server-answers.captcha_failed` | CAPTCHA verification failed. Please try again. | La verifica CAPTCHA non è riuscita. Riprova. |
| `server-answers.two_factor_unavailable` | Two-factor authentication is unavailable in this environment | La verifica in due passaggi non è disponibile al momento |
| `server-answers.two_factor_expired` | That sign-in expired. Enter your password again. | Questo accesso è scaduto. Inserisci di nuovo la password. |
| `server-answers.two_factor_code_invalid` | That code did not match. Check the app and try again. | Questo codice non corrisponde. Riprova con la tua app di autenticazione. |
| `server-answers.account_suspended` | This account is suspended. | Questo account è sospeso. |
| `server-answers.test_account_inactive.expired` | Testing account expired | L’account di test è scaduto |
| `server-answers.test_account_inactive.revoked` | Testing account revoked | L’account di test è stato revocato |
| `server-answers.signed_out` | Unauthorized | L’accesso è scaduto. Accedi di nuovo. |
| `server-answers.account_missing` | User not found | Questo account non esiste più |
| `server-answers.email_missing` | No email on this account | Questo account non ha un indirizzo email |
| `server-answers.email_unavailable` | Email sending is not configured | L’invio delle email non è disponibile al momento |
| `server-answers.deletion_held_for_refund` | Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through. | Il rimborso per un pacchetto di crediti annullato è ancora in corso. Potrai eliminare l’account a rimborso completato. |
| `server-answers.deletion_held_for_mail` | The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | L’email di conferma per il pacchetto di crediti annullato non è ancora partita. Potrai eliminare l’account dopo l’invio. |
| `server-answers.deletion_unavailable` | Account deletion temporarily unavailable | L’eliminazione dell’account non è disponibile al momento |
| `account-errors.noAnswer` | Couldn't reach Mercury Pitch's servers. Check your connection and try again. | Mercury Pitch non risponde. Controlla la connessione e riprova. |
| `account-errors.unreachable` | Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update. | Mercury Pitch non è raggiungibile da questa rete. Quello che registri resta su questo dispositivo, ma la tua serie non avanza. |
| `account-errors.suspended` | This account is suspended. Contact support if you believe this is a mistake. | Questo account è sospeso. Se pensi che sia un errore, scrivici. |
| `account-errors.sessionEnded` | Your session has expired. Sign in again to see everything kept in your account. | L’accesso è scaduto. Accedi di nuovo per vedere tutto quello che hai nell’account. |
| `account-errors.notSignedIn` | Not signed in | Nessun account collegato |
| `account-errors.signInFailed` | Sign-in failed ({status}) | L’accesso non è riuscito ({status}) |
| `account-errors.codeNotSent` | Could not send a code | Il codice non è stato inviato |
| `account-errors.codeNotValid` | That code is not valid | Questo codice non è valido |
| `account-errors.codeNotMatched` | That code did not match | Questo codice non corrisponde |
| `account-errors.resendFailed` | Resend failed ({status}) | L’email non è stata inviata di nuovo ({status}) |
| `account-errors.resetNotSent` | Could not send the reset email ({status}) | L’email con il link non è stata inviata ({status}) |
| `account-errors.resetFailed` | Could not reset the password ({status}) | La password non è stata reimpostata ({status}) |
| `account-errors.nameNotAllowed` | That name uses a word we don't allow. Try another. | Questo nome contiene una parola non consentita. Provane un altro. |
| `account-errors.deviceNotSignedOut` | Could not sign that device out | Il dispositivo scelto non è stato disconnesso |
| `account-errors.newsNotOn` | Could not turn product updates on | Le novità via email non sono state attivate |
| `account-errors.newsNotOff` | Could not turn product updates off | Le novità via email non sono state disattivate |
| `account-errors.deleteFailed` | Could not delete account ({status}) | L’account non è stato eliminato ({status}) |
| `turnstile.unsupported` | This browser can't run the security check. Try another browser. | Questo browser non può eseguire il controllo di sicurezza. Prova con un altro browser. |
| `turnstile.failed` | The security check didn't go through. Close this and try again. | Il controllo di sicurezza non è riuscito. Chiudi questa finestra e riprova. |
| `turnstile.unavailable` | The verification widget could not load. An ad blocker or a strict network can cause this. Signing in may still fail until it is allowed. | Il controllo di sicurezza non si è caricato. Può dipendere da un programma che blocca la pubblicità o da una rete con molte restrizioni. Finché resta bloccato, l’accesso all’account può non riuscire. |

### Notices about what was not kept

| Key | English | Italian |
| --- | --- | --- |
| `app-notices.runNotSaved` | Your run was scored, but it could not be saved to your account. Check your connection and try another run. | La tua sessione ha un punteggio, ma non è stata conservata nel tuo account. Controlla la connessione e fai un’altra sessione. |
| `app-notices.melodiesFull` | There is no room left: recent melody changes could not be saved. Free up space to keep your edits. | Lo spazio è pieno: le ultime modifiche alle melodie non sono state salvate. Libera spazio per conservarle. |
| `app-notices.melodiesNotSaved` | Could not save melody changes on this device. | Le modifiche alle melodie non sono state salvate su questo dispositivo. |
| `app-notices.songNotSaved` | There is no room left to save this song. You can play it now, but it will be gone the next time you open Mercury Pitch. | Non c’è più spazio per conservare questa canzone. Puoi suonarla ora, ma non ci sarà più quando riaprirai Mercury Pitch. |
| `app-notices.takeSaving` | Please wait while this take finishes saving on this device. | Aspetta un momento: la registrazione si sta ancora salvando su questo dispositivo. |

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| | Key | English | Italian | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `cloud-group.deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | L’abbonamento è addebitato da Apple o da Google, e gli addebiti continuano finché non lo annulli nel loro store. Quindi annulla l’abbonamento prima di eliminare l’account. | `… finché non lo annulli con loro.` | One of the three LEGAL lines. `Con loro` is "with them" word for word, and can be read as doing it together with them, so the line says where it is done: in their store. |
| 2 | `alley.headline` | Pick a room. Make a sound. | Scegli una stanza. Fai un suono. | `Scegli una stanza. Fatti sentire.` | The first line anyone reads. Mine is the plain one. The other is what one says to encourage somebody, but it also means "get in touch". |
| 3 | `onboarding.mercsTurn` | Merc's turn | Ora canta Merc | `Tocca a Merc` | The other is how Italian says whose turn it is, but `tocca` is also "tap", and it would stand under the microphone button. |
| 4 | `device-link.title` | Sign in on another device? | Autorizzare l’accesso da un altro dispositivo? | `Autorizzare l’accesso su un altro dispositivo?` | The English says where the sign-in happens, mine who asks for it. The button under it is `Autorizza`. |
| 5 | `cloud-group.seePlan` | See the plan | Scopri l’abbonamento | `Mostra l’abbonamento` | The row stands there for a singer who has no subscription. `Mostra` would show one they have. `Scopri` is what stores say, and sounds a little like an advertisement. |
| 6 | `legends.Old Acquaintance` | Old Acquaintance | Vecchie amicizie | `Gli amici di un tempo` | The other is warmer, but `amici` is on the banned list, because it is said of men. Mine sounds a little like a diary. |
| 7 | `legends.The Impossible Note: Vincerò: line` | Hold Puccini’s soaring B4 on “Vincerò”: the tenor money note. Match the rise and land it clean. | Tieni B4 su “Vincerò”, l’acuto svettante di Puccini: la nota del tenore che da sola vale il prezzo del biglietto. Segui la salita e arrivaci con un suono pulito. | `la nota che tutti aspettano` | "Money note" has no Italian word. `Vale il prezzo del biglietto` is what one says of the thing worth coming for, and keeps the money. |
| 8 | `control-names.rest` | Rest countdown | Conteggio fino alla riga successiva | `Attesa della riga successiva` | Only a screen reader says it, of the dots that fill up during a rest. `Conteggio` is also the name of the count-in, `precount`. The other never says that something counts down. |
| 9 | `local-progress.record` | What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you. | Partono da zero solo i progressi dell’account: la tua serie, i badge, gli obiettivi e il calendario della tua pratica sono stati conservati qui, prima che accedessi. | `… sono rimasti legati a questo dispositivo` | "The signed-out you" cannot be said without a gender or a riddle. Mine says it by place and time: kept here, before you signed in. |
| 10 | `settings.privacyLine` | Only you can hear you. | Solo tu puoi sentire la tua voce. | `Ti senti solo tu.` | The other is shorter, and is also "you feel lonely". Mine says the voice, which the English leaves out. |
| 11 | `onboarding.startHere` | Start here: the Sing room. | Inizia da qui: la stanza Canto. | `Parti da qui: la stanza Canto.` | The other is also "leave from here". |
| 12 | `onboarding.allClean.10` | All ten. Clean. | Tutte e dieci intonate. | `Tutte e dieci pulite.` | "Clean" is said of pitch here, and `pulite` alone says that only to somebody who sings already. |
| 13 | `onboarding.findRangeAgain` | Find my range again | Rimisura l’estensione | `Misura di nuovo` | The other names nothing on a button. `Rimisura` is right, and not a word one says often. |
| 14 | `onboarding.nextTitle` | Pitch is one part of singing | Cantare non è solo intonazione | `L’intonazione è solo una parte del canto` | The other is word for word, and flat as a title. |
| 15 | `onboarding.startSharpLittle.other` | Good start. Some notes sat sharp. Sing them a little lower. | Buon inizio. Alcune note crescenti: cantale un po’ più giù. | `… un po’ più in basso.` | Every other line says `in basso`. Here the plural would need a fourth row on a phone 360 px wide. |
| 16 | `more.legendClosed` | No Legend is open right now | Nessuna melodia Legend in corso | `Nessuna Legend aperta` | The other gives the room’s name a gender. |
| 17 | `more.leaguesSignedOut` | Sign in to climb | Accedi per salire di gradino | `Accedi per la scalata` | `La scalata` is the glossary’s word for the ladder, and says little to somebody who has not seen it. |
| 18 | `shell.pillName` | {room} {state}. Parked and silent. Return to it | {room} {state}. La sessione aspetta in silenzio. Torna alla stanza | `… In pausa e in silenzio. Torna alla stanza` | Spoken only. The other says "paused" twice, since `{state}` says it already. |
| 19 | `delete-account.goesBoards` | Leaderboard entries and any unspent credits | I tuoi risultati nelle classifiche e gli eventuali crediti non usati | `Le tue voci nelle classifiche` | `Voci` are entries, and also voices. |
| 20 | `account.on` | On | Attivata | `Attivo` | It agrees with `la verifica in due passaggi`, the only thing it is said of. Another row that wants "On" needs a text of its own. |
| 21 | `account.boardsSub` | Leagues, Legends and the leaderboard | Leghe, Legend e classifica | `Leghe, Legend e classifiche` | The English has one leaderboard, and so has mine. |
| 22 | `licenses.fonts` | Fonts | Font | `Caratteri` | The other is also characters, and tempers. |
| 23 | `keep-cloud.freeSong` | 1 free karaoke song every month | 1 canzone karaoke gratuita ogni mese | `1 canzone gratis ogni mese` | The other loses "karaoke", in a line about what is free. |
| 24 | `storage.removeSongsText` | Their voice and music leave this phone. The originals are still in Files, and the example songs stay. | La voce originale e la base verranno eliminate da questo telefono. L’originale di ogni canzone è ancora nell’app “File”, e le canzoni di esempio restano. | `La voce e la musica …` | `La voce` alone could be the singer’s own. |
| 25 | `karaoke-settings.findReadyLine` | Reads each song's singing while the room rests. Off, a song is ready once you turn its notes on. | L’app analizza la voce di tutte le canzoni quando la stanza Karaoke non è in uso, così poi le trovi cantando. Senza questa opzione, una canzone è pronta quando ne attivi le note. | without `così poi le trovi cantando` | The switch’s name, `Prepara le canzoni in anticipo`, has no room for "to find by singing" (glossary, section 6), so the line under it says that. |
| 26 | `keep.email` | Use email | Continua con l’email | `Usa l’email` | The two buttons beside it say `Continua con Apple` and `Continua con Google`. |
| 27 | `tv.keepMirroring` | Keep mirroring my phone | Continua a duplicare il mio schermo | `Continua la duplicazione` | A button that speaks for the singer says `mio`. It is the screen that is mirrored, so it is alike for the three devices. |
| 28 | `room-noise.homeLine` | Most rooms | La maggior parte dei posti | `Quasi tutti i posti` | The other is more than "most". |
| 29 | `local-progress.title` | Your earlier practice stayed here | Le tue sessioni di prima sono rimaste qui | `Le tue sessioni precedenti sono rimaste qui` | `Precedenti` fills its row at 320 px to the last pixel (272 of 272). |
| 30 | `crash.resetLine.app` | This clears your settings, melodies, practice history, scores, voiceprints, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay. | Così elimini da questo dispositivo le tue impostazioni, le melodie, la cronologia delle sessioni, i punteggi, le impronte vocali, le scale personalizzate, le annotazioni e le sincronizzazioni dei testi ancora da finire. Restano le canzoni karaoke e l’accesso al tuo account. | `Verranno eliminati …` | The other would have to agree with a list of both genders. Mine says who deletes: you. |
| 31 | `verify-email.resend` | Resend | Invia di nuovo | `Reinvia` | The other is shorter, and an office’s word. |
| 32 | `singer-more.moreAbout` | More about {name} | Opzioni per {name} | `Altro su {name}` | Spoken only. The other promises her story: the sheet reports and blocks. |
| 33 | `turnstile.unavailable` | The verification widget could not load. An ad blocker or a strict network can cause this. Signing in may still fail until it is allowed. | Il controllo di sicurezza non si è caricato. Può dipendere da un programma che blocca la pubblicità o da una rete con molte restrizioni. Finché resta bloccato, l’accesso all’account può non riuscire. | `un ad blocker` | The other is known to whoever has one, and to nobody else. |
| 34 | `singer-sheet.reason.offensive` | Offensive name or words | Nome o linguaggio offensivo | `Nome o parole offensive` | The other agrees with only one of the two. |
| 35 | `sync-devices.stopAfter` | Stop after this one | Interrompi dopo questa | `Fermati dopo questa` | The other tells the singer to stop. |
| 36 | `sync-summary.ready` | Sync ready: {device} | Collegamento attivo: {device} | `Collegamento stabilito: {device}` | The glossary’s words, which the dialog has. The chip shows a state that lasts, and has 29 characters where the other needs 32. |
| 37 | `sync-reason.sessionEnded` | The sync session ended. | La sincronizzazione si è interrotta. | `La sincronizzazione è finita.` | The other says that every song is across. |
| 38 | `sync-reason.cannotEncode` | This browser cannot encode audio, so the song cannot be shared. | Il browser del dispositivo che invia non può codificare l’audio, quindi la canzone non si può condividere. | `Questo browser non può codificare l’audio …` | Both devices read this line, so it says which browser. |
| 39 | `tv-stage.sing` | Sing along to score | Canta per fare punti | `Canta per avere un punteggio` | The other is longer, and says it like a form. |
| 40 | `legends.The Full Sweep` | The Full Sweep | Andata e ritorno | `Da un capo all’altro` | Poster titles, free by the translator’s note. So are the two below. |
| 41 | `legends.The Long Calm` | The Long Calm | Un lungo respiro | `La grande quiete` | The words of calm are on the banned list. |
| 42 | `legends.The Run` | The Run | Tutto d’un fiato | `La volata` | The other is the musician’s term, and to everybody else the end of a cycling race. |
| 43 | `account-errors.unreachable` | Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update. | Mercury Pitch non è raggiungibile da questa rete. Quello che registri resta su questo dispositivo, ma la tua serie non avanza. | `Le registrazioni restano su questo dispositivo …` | The other says it of the takes there are already. Mine has 126 of 126 characters. |
| 44 | `server-answers.captcha_failed` | CAPTCHA verification failed. Please try again. | La verifica CAPTCHA non è riuscita. Riprova. | `Il controllo di sicurezza non è riuscito.` | The other is what the app says elsewhere (`turnstile`). Here the English names the CAPTCHA. |
| 45 | `server-answers.deletion_held_for_refund` | Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through. | Il rimborso per un pacchetto di crediti annullato è ancora in corso. Potrai eliminare l’account a rimborso completato. | `… dopo il rimborso.` | The other is simpler. Mine says that the refund has to be complete. |

## 4. Budgets raised

| File | Key | From | To | Text | Width of the text, and of its place |
| --- | --- | --- | --- | --- | --- |
| `src/components/sync/sync-devices.messages.ts:194` | `alreadyOut` | 25 | 26 | `Già sull’altro dispositivo` | 138.5 of 144.4 px. The width is in the note over `BUDGETS` |

It is the only one. Every other text is within the lengths the English modules have.

## 5. The glossary

### Rows to add

| English | Italian | Where | Why |
| --- | --- | --- | --- |
| Merc's turn | `Ora canta Merc` | `onboarding` | `Tocca a Merc` can be read as "tap" |
| clean (notes, at the welcome) | `intonate` | `onboarding` | `pulite` says nothing of pitch |
| Step 1 of 4 | `Passaggio 1 di 4` | `onboarding` | |
| Find my range again | `Rimisura l’estensione` | `onboarding` | the first time it is `Trova la mia estensione` |
| go flat; a breathy voice | `calare`; `soffiata` | `legends` | a singing teacher's words, beside `calante` |
| a Legend's title with a piece in it | a comma, not a colon: `Danny Boy, fino in cima` | `legends` | the title also stands before a colon and behind one (section 7) |
| Only you can hear you | `Solo tu puoi sentire la tua voce.` | `settings` | the Sing room says it too: `src/features/sing-room/sing-room.messages.ts:53` |
| See the plan | `Scopri l’abbonamento` | `cloud-group` | for somebody who has none |
| launch gift | `il regalo di lancio` | `keep-cloud` | |
| until (a gift's last day) | `(ultimo giorno {day})` | `keep-cloud` | in parentheses, where the line has a colon already |
| karaoke song | `la canzone karaoke`, `le canzoni karaoke` | `keep-cloud`, `crash` | |
| songs on their way | `canzoni in arrivo` | `more` | |
| Use email | `Continua con l’email` | `keep` | as Apple's and Google's buttons beside it |
| six-digit code | `il codice a sei cifre` | `sign-in` | |
| New here? | `È la tua prima volta qui?` | `sign-in` | has no gender |
| Signing in… | `Accesso in corso…` | `sign-in` | `Accesso…` alone is a title |
| No app to hand? | `Non hai l’app con te?` | `sign-in`, `delete-account` | `a portata di mano` is banned |
| reset a password | `Reimposta la password` | `reset-password` | |
| request a new link; Back to the app | `Richiedi un nuovo link`; `Torna all’app` | `reset-password` | |
| Resend | `Invia di nuovo` | `verify-email` | |
| On, Off (as a value) | `Attivata`, `Disattivata` | `account`, `this-phone` | agrees with the thing: the microphone is `Disattivato` |
| Allowed; Not asked yet | `Consentito`; `Non ancora richiesto` | `this-phone` | |
| could not answer just now (our servers) | `Mercury Pitch ora non risponde.` | `singer-sheet`, `blocked-list` | with "check the connection" it is `Mercury Pitch non risponde.` |
| the reasons of a report | `Nome o linguaggio offensivo`, `Bullismo o molestie`, `Contenuti sessuali`, `Spam`, `Finge di essere un’altra persona`, `Un altro motivo` | `singer-sheet` | |
| Blocking…, Unblocking… | `Blocco…`, `Sblocco…` | `singer-sheet`, `blocked-list` | |
| an ad blocker | `un programma che blocca la pubblicità` | `turnstile` | |
| sync ready (on the chip) | `Collegamento attivo: {device}` | `sync-summary` | `stabilito`, in the dialog, says that it has just come about |
| the sync button | `il pulsante della sincronizzazione` | `sync-devices` | |
| scan a code | `inquadrare` | `sync-devices` | |
| the session was closed; ended | `è stata interrotta`; `si è interrotta` | `sync-reason` | somebody ended it; it ended by itself |
| forget (a TV) | `Rimuovi` | `tv` | |
| libraries; fonts; source code | `Librerie`; `Font`; `il codice sorgente` | `licenses` | |
| your streak won't update | `la tua serie non avanza` | `account-errors` | |
| Sing along to score | `Canta per fare punti` | `tv-stage` | |

### A row I followed and would change

- **About, `Informazioni` for the row as well** (`settings.aboutApp`, "About Mercury Pitch"). It is the only row under a heading that says `Informazioni`
  too (`settings.about`), so the word stands twice, one under the other. `Informazioni sull’app` fits: 146.0 of 169.3 px, 21 of 22 characters.

## 6. One English text, two Italian ones

The tool finds 55. Eight have a reason of their own:

| English | Italian | Reason |
| --- | --- | --- |
| Privacy policy | `Privacy (in inglese)`; `informativa sulla privacy` | the row in About; inside the sentence one agrees to |
| Contact us | `Contatti`; `Scrivi a Mercury Pitch`; `Scrivici` | a row, a button, a link in a line: the glossary's three |
| Signed out | `Nessun account collegato`; `Account scollegato` | a state, as a title; it has just happened |
| Sign out | `Esci dall’account`; `Esci`; `Disconnetti` | the row; the button under `Uscire dall’account?`; another device in the list |
| Off | `Disattivata`; `Disattivato` | `la verifica in due passaggi`; `il microfono` |
| Blocked | `Persone bloccate`; `Persona bloccata` | the heading; a row that has no date |
| Got it | `Ho capito`; `Fatto` | a button under an explanation; Merc heard the note |
| Room noise | `Rumore`; `Rumore di fondo` | a narrow row; the screen's title and heading |

The other 47 are plural forms: English has one text for "2 songs" and "1,000,000 songs", Italian has `2 canzoni` and `1.000.000 di canzoni`.

Also two Italian words for one English word, inside longer texts: a take is an `esecuzione` in `shell` and a `registrazione` where its sound is meant (glossary,
4.1); `Interrompi` is both "Stop" and the sync dialog's "Disconnect"; "Remove" and "Clear" are `Elimina` where the thing itself goes, and `Rimuovi` where only
the row does.

## 7. English messages that are cut wrong for Italian

None had to be left bad. For each, what I did and what the code could do:

| Message | The trouble | What I wrote | What the code could do |
| --- | --- | --- | --- |
| `note-b.line`, `src/lib/note-b.ts:30` | `SAYS_DO` holds only `'fr'`, so Italian never shows the line. The comment above it says that Italian has none | the glossary's line, word for word | add `'it'` and mend the comment; `src/components/NoteBLine.test.tsx:102` and `apps/mercurypitch/src/shell/note-b-notice.test.ts:185` count Italian among the languages without a line |
| `account.clearTakes`, `apps/mercurypitch/src/shell/settings/account.messages.ts:222`, and `clearPrintsHere`, line 244 | "They are only on this phone" stands under a question about 1 or many, and Italian agrees in number and gender | `Quello che elimini è solo su questo telefono, …` | give the message the count, as `storage.clearTakes` has it |
| `storage.removeSongsText`, `apps/mercurypitch/src/shell/settings/storage.messages.ts:89` | the same: "Their voice and music", "The originals" | `La voce originale e la base …`, `L’originale di ogni canzone …` | the same |
| the titles with a colon in `src/lib/legends.messages.ts` | the Legend room writes `{title}: {lit}` (`apps/mercurypitch/src/shell/legend/legend-room.messages.ts:181`) and Progress `Legend: ` and the title (`src/features/progress/run-name.ts:23`), so a line would have two colons, as the English has | a comma in the title: `Vincerò, la nota impossibile` | nothing, this works |
| `sync-devices.selectInGroup`, `src/components/sync/sync-devices.messages.ts:85` | built out of another message, `{select}` | `{select} in questo gruppo` | two whole messages would be safer in the languages to come |

One test names each language and has no Italian yet: `src/tests/reset-question.test.tsx`, `IN_WORDS`. I may change no test. The words, as `crash.resetLine` has them:

`melodies` `melodie`; `practiceHistory` `la cronologia delle sessioni`; `scores` `punteggi`; `voiceprints` `impronte vocali`; `lessonProgress` `progressi nelle lezioni`; `customScales` `scale personalizzate`; `annotations` `annotazioni`; `lyricTimings` `sincronizzazioni dei testi`; `plan` `programma di allenamento`.

## 8. English lines that are not true of the screen

| Line | What the screen does |
| --- | --- |
| `legends.Amazing Grace: Pure Control: line`, `src/lib/legends.messages.ts:100`: "any key that suits your voice" | A Legend is sung at the pitch it is written at, and never transposed (`apps/mercurypitch/src/shell/legend/legend-take.ts:8`). The Italian leaves those words out |
| `shell.keepTitle` and `shell.keepWhere`, `apps/mercurypitch/src/shell/shell.messages.ts:76`: "Keep this take?" | Not untrue, but no room asks this today (`apps/mercurypitch/src/shell/KeepAlert.tsx:5`). Both are translated |

## The eight open questions: where each word stands in my files

| Question | Word | Keys |
| --- | --- | --- |
| 1. The line about the letters | the line itself | `note-b.line`. With "nothing" as the answer, it stays unused and the code stays as it is |
| 2. The three levels | `Base`, `Normale`, `Pro` | none |
| 3. A take | `esecuzione` | `shell.keepTitle`. `shell.keepWhere` (`Se la conservi`) agrees with it, and with `la take` and `la prova` as well |
| | `registrazione`, where its sound is meant | `account.takesStay`, `account.fillTakes`, `account.clearPrintsHere`, `account.takesPhone`, `account.takesIpad`, `account.takesTablet`, `delete-account.staysLabel`, `storage.barTakes`, `storage.barTakesUnread`, `storage.takes`, `storage.takesUnread`, `storage.clearTakesLabel`, `storage.clearTakes`, `storage.clearTakesFailed`, `update-screen.text`, `app-notices.takeSaving`. Feminine all the same: `tutte` in `clearTakesFailed`, `le hai conservate` in `fillTakes`. `account-errors.unreachable` has the verb, `Quello che registri` |
| 4. First note | `Prima nota` | `screen-titles.first-note`. `onboarding.title` is `La tua prima nota`, plain words that another answer need not change |
| 5. Long note | `Nota tenuta` | `screen-titles.long-note`. `legends.The Deep End: line` says `una nota tenuta`, plain words too |
| 6. Lip roll | `Trillo di labbra` | `screen-titles.lip-roll` |
| 7. Resolution | `Finezza` | none |
| 8. An Ear Lab rating | `valutazione` | none |

## For parts 2 to 5: names to quote as they stand

| What | Italian |
| --- | --- |
| tabs and rooms | `Stanze`, `Canto`, `Karaoke`, `Piano`, `Chitarra`, `Ear Lab`, `Progressi`, `Altro`, `Leghe`, `Legend`, `Community` |
| the bar of a room | `Indietro`, `Opzioni di allenamento`, `Allenamento`, `Interrompi`, `Pausa`, `Riproduci`, `Blocca i controlli`, `Conteggio` |
| "Precount" in `src/features/sing-room/sing-options.messages.ts:51` | `Conteggio`, as in `control-names.precount` |
| "Only you can hear you." in `src/features/sing-room/sing-room.messages.ts:53` | `Solo tu puoi sentire la tua voce.` |
| the microphone | `Accendi il microfono`, `Spegni il microfono`; `Il microfono non si è acceso.`; `Il microfono è disattivato` (in the phone's settings) |
| Settings | `Impostazioni`, `Account`, `Microfono`, `Spazio`, `Aspetto`, `Privacy`, `Informazioni`; in a line, `nelle impostazioni, sotto “Persone bloccate”` |
| Storage's rows | `Registrazioni`, `Impronte vocali`, `Modelli`, `Le tue canzoni`, `Stanze scaricate` |
| another device | `iPhone`, `iPad`, `Telefono Android`, `Tablet Android`, `Computer`, `TV`, `Altro dispositivo`: alone, before a colon or after one |
| a button while it works: a noun | `Salvataggio…`, `Invio…`, `Verifica…`, `Collegamento…`, `Eliminazione…` |
| what did not work | `Riprova.`, `Riprova tra un momento.`, `Controlla la connessione e riprova.`, `… al momento` |

Every text side by side, both languages: `/tmp/claude-0/s/005646870485/scratchpad/i18n-it-1/side-by-side.md` (its column says "Spanish", and holds the Italian).
