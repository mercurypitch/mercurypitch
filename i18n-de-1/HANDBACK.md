# Hand-back: German, part 1, the app around the rooms

Worktree `/home/user/wt/i18n-de-1`, branch `feat/native-v1-i18n-de-1`. Not pushed, not rebased, no pull request.

## 1. What is there

**53 surfaces, 1163 texts** (every plural form and every case counted), one `.messages.de.ts` beside each English file of the list,
its loader in the English module. The branch ends at **`a40a79dea`**; it starts at the glossary, `b905d50d3`.

| Commit | What |
| --- | --- |
| `dbef0a949` | the welcome and the shell (10 files), and the Progress tab's budget |
| `966647699` | Settings, the account in it, the sign-in sheet, the TV chooser (20) |
| `ddcb8149a` | `src/components/`: the account pages, reporting and blocking, the crash screen, song sync (13), and the crash screen's budget |
| `285f5e8be` | `src/lib/` and `src/stores/`: the servers' answers, the account's failures, the notices, what sync says, the themes (10) |
| `c9281f8a1` | 13 lines said better, after a first reading of all 53 |
| `3b8124bbc` | six lines, after the second reading: who waits, what appears and what stands on the boards now has its name, and one of the welcome's nudges begins with its verb |
| `8b7fe35f9` | eight lines, after measuring how many lines each text takes beside the English and the Spanish: six of the welcome, the sync sheet's title, the latency sheet's paragraph |
| `a40a79dea` | the three first lines anybody reads, over and under the doors: the headline, the line under it and Merc's, each in the width the street gives it |

The loaders went in with each group, so that no commit holds German that nothing loads.

The two tests, last run on the text of `a40a79dea`:

```
src/lib/i18n/catalogs.test.ts                     Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts       Test Files  1 passed (1)   Tests  4 passed (4)
```

Prettier is clean on all 106 files. In the English modules only the loader, two budgets and their two notes changed.
`side.md` in this folder has every text beside its English, made from the last commit. In it and here `⍽` stands for a no-break space.

**For whoever puts this on `main`.** Lay on only what follows `b905d50d3`:
`git rebase --onto <new base> b905d50d3 feat/native-v1-i18n-de-1`. Tried without writing to a branch (`git merge-tree`, against `main` at
`8f29bbc93`, as this clone knows it): no file conflicts. Three things to know:

- `b905d50d3` itself (the glossary) is not on `main` yet and should go in first, as part 2's hand-back says too.
- **`account.messages.ts` changed on `main`: `promiseHistory` is one text there and three device forms here.** Nothing conflicts, but the types will
  not agree until the German is one text as well. A draft is in section 9.
- No file of mine is in part 2's commits or part 3's.

## 2. Money, subscriptions, deleting, time limits, the server

Where a line has a form each for a phone, an iPad and a tablet, the phone's stands here. The other two were compared by a script: in all
127 pairs only the device's name differs (`Handy`, `iPad` and `Tablet` are all `das`).

### Money, the subscription, credits and what is free

| Key | English | German |
| --- | --- | --- |
| `cloud-group` `deleteTitle` | If you subscribe to Mercury Pitch Cloud | Wenn du Mercury Pitch Cloud abonniert hast |
| `cloud-group` `deleteLabel` | Deleting your account does not cancel it | Wenn du dein Konto löschst, läuft dein Abo weiter |
| `cloud-group` `deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | Apple oder Google rechnet das Abo weiter ab, bis du es dort kündigst. Kündige das Abo, bevor du dein Konto löschst. |
| `cloud-group` `seePlan` | See the plan | Abo ansehen |
| `cloud-group` `manage` | Manage subscription | Abo verwalten |
| `cloud-group` `manageFailed` | The subscription page could not be opened. Try again in a moment. | Die Seite mit deinem Abo konnte nicht geöffnet werden. Versuch es in einem Moment noch mal. |
| `keep-cloud` `freeSong` | 1 free karaoke song every month | Jeden Monat 1 kostenloser Karaoke-Song |
| `keep-cloud` `freeSongEmail` | The free song is yours once your email is confirmed. | Den kostenlosen Song bekommst du, sobald deine E-Mail-Adresse bestätigt ist. |
| `keep-cloud` `gift` | Launch gift for new accounts: {songs} | Geschenk zum Start für neue Konten: {songs} |
| `keep-cloud` `giftUntil` | Launch gift for new accounts: {songs}, until {day} | Geschenk zum Start für neue Konten: {songs}, bis zum {day} |
| `keep-cloud` `giftSongs.one` | {n} more song | {n} weiterer Song |
| `keep-cloud` `giftSongs.other` | {n} more songs | {n} weitere Songs |
| `delete-account` `goesBoards` | Leaderboard entries and any unspent credits | Einträge auf Bestenlisten und noch nicht verbrauchtes Guthaben |
| `device-link` `asking` | {device} is asking to sign in to your account. It will have access to your library, your progress and your credits. | {device} möchte sich in deinem Konto anmelden. Das Gerät bekommt dann Zugriff auf deine Bibliothek, deinen Fortschritt und dein Guthaben. |
| `server-answers` `deletion_held_for_refund` | Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through. | Die Erstattung für ein storniertes Guthabenpaket läuft noch. Sobald sie durch ist, kannst du dein Konto löschen. |
| `server-answers` `deletion_held_for_mail` | The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | Die E-Mail zu deinem stornierten Guthabenpaket steht noch aus. Sobald sie verschickt ist, kannst du dein Konto löschen. |

The most important of them is `deleteLabel` with `deleteLine`: whoever deletes the account goes on paying. The German turns the
English round: first the account goes, then the subscription runs on. The literal order (`Dein Konto zu löschen kündigt das Abo nicht`)
is hard to read, and this is the one line that must not be read past.

### Deleting

`Löschen` is for good. `Entfernen` takes a thing off a list and it stays elsewhere (`Fertige entfernen` in the sync sheet: the songs stay).
`Zurücksetzen` is only the password's. In Storage both `Clear` and `Remove` are `Löschen`, because both are for good.

| Key | English | German |
| --- | --- | --- |
| `settings` `deleteAccount` | Delete account | Konto löschen |
| `about` `accountDeletion` | Account deletion | Löschung des Kontos |
| `delete-account` `lead` | Deleting cannot be undone. This is what happens. | Das Löschen lässt sich nicht rückgängig machen. Das passiert dabei. |
| `delete-account` `goesTitle` | What goes | Was gelöscht wird |
| `delete-account` `goesAccount` | Your account, and each way of signing in to it | Dein Konto und jede Art, dich dort anzumelden |
| `delete-account` `goesGuest.phone` | The account saved online for this phone | Das Konto, das online für dieses Handy gespeichert ist |
| `delete-account` `goesHistory` | The history and voiceprints kept in it | Der Verlauf und die Stimmabdrücke in diesem Konto |
| `delete-account` `appleLabel` | Sign in with Apple stops for Mercury Pitch | „Mit Apple anmelden“ funktioniert für Mercury Pitch nicht mehr |
| `delete-account` `appleSub` | Apple is told to forget the link. | Apple bekommt den Auftrag, die Verknüpfung zu löschen. |
| `delete-account` `staysTitle.phone` | What stays on this phone | Was auf diesem Handy bleibt |
| `delete-account` `staysLabel` | Takes and practice kept here | Aufnahmen und was du hier geübt hast |
| `delete-account` `staysSub.phone` | They stay, under a new identity for this phone. | Beides bleibt, unter einer neuen Kennung für dieses Handy. |
| `delete-account` `elsewhere` | No app to hand? The same button is in Settings at mercurypitch.com, once you sign in. | Die App nicht zur Hand? Derselbe Knopf steht auf mercurypitch.com in den Einstellungen, sobald du dich angemeldet hast. |
| `delete-account` `button` | Delete account | Konto löschen |
| `delete-account` `deleting` | Deleting… | Wird gelöscht⍽… |
| `delete-account` `questionTitle` | Delete your account? | Konto löschen? |
| `delete-account` `questionText` | This cannot be undone. Your account and the history kept in it are erased. | Das lässt sich nicht rückgängig machen. Dein Konto und der Verlauf darin werden gelöscht. |
| `delete-account` `questionConfirm` | Delete | Löschen |
| `delete-account` `deleted.phone` | Your account is deleted. Practice on this phone stays here. | Dein Konto ist gelöscht. Was du auf diesem Handy geübt hast, bleibt hier. |
| `delete-account` `failed` | Could not delete account | Das Konto konnte nicht gelöscht werden |
| `account-errors` `deleteFailed` | Could not delete account ({status}) | Das Konto konnte nicht gelöscht werden ({status}) |
| `server-answers` `deletion_unavailable` | Account deletion temporarily unavailable | Das Konto lässt sich gerade nicht löschen |
| `account` `clearTakes.phone` | They are only on this phone, so they cannot come back. Your history and voiceprints stay. | Was du löschst, ist nur auf diesem Handy und lässt sich nicht zurückholen. Dein Verlauf und deine Stimmabdrücke bleiben. |
| `account` `clearPrintsAccount.phone` | The copies on this phone go. Your account keeps the ones it holds. | Die Kopien auf diesem Handy werden gelöscht. Was in deinem Konto gespeichert ist, bleibt. |
| `account` `clearPrintsOnline.phone` | The copies on this phone go. Copies saved online with your history stay. | Die Kopien auf diesem Handy werden gelöscht. Was online bei deinem Verlauf gespeichert ist, bleibt. |
| `account` `clearPrintsHere.phone` | They are only on this phone, so they cannot come back. Your history and takes stay. | Was du löschst, ist nur auf diesem Handy und lässt sich nicht zurückholen. Dein Verlauf und deine Aufnahmen bleiben. |
| `storage` `clear` | Clear | Löschen |
| `storage` `remove` | Remove | Löschen |
| `storage` `clearTakesLabel` | Clear takes | Aufnahmen löschen |
| `storage` `clearTakes.one` | Clear {n} take? | {n} Aufnahme löschen? |
| `storage` `clearTakes.other` | Clear {n} takes? | {n} Aufnahmen löschen? |
| `storage` `clearTakesFailed` | Could not clear the takes. They are all still here. | Die Aufnahmen konnten nicht gelöscht werden. Es sind noch alle hier. |
| `storage` `clearVoiceprintsLabel` | Clear voiceprints | Stimmabdrücke löschen |
| `storage` `clearVoiceprints.one` | Clear {n} voiceprint? | {n} Stimmabdruck löschen? |
| `storage` `clearVoiceprints.other` | Clear {n} voiceprints? | {n} Stimmabdrücke löschen? |
| `storage` `removeSongsLabel` | Remove imported songs | Importierte Songs löschen |
| `storage` `removeSongs.one` | Remove {n} imported song? | {n} importierten Song löschen? |
| `storage` `removeSongs.other` | Remove {n} imported songs? | {n} importierte Songs löschen? |
| `storage` `removeSongsText.phone` | Their voice and music leave this phone. The originals are still in Files, and the example songs stay. | Gesang und Musik werden von diesem Handy gelöscht. Die Originale liegen noch in „Dateien“, und die Beispielsongs bleiben. |
| `storage` `songsStuckPhone.one` | {n} song could not be removed. It is still on this phone. | {n} Song konnte nicht gelöscht werden und ist noch auf diesem Handy. |
| `storage` `songsStuckPhone.other` | {n} songs could not be removed. They are still on this phone. | {n} Songs konnten nicht gelöscht werden und sind noch auf diesem Handy. |
| `storage` `examplesNote` | The example songs are not counted here: they are part of the app, like its rooms' pictures. | Die Beispielsongs zählen hier nicht mit: Wie die Bilder der Räume gehören sie zur App. |
| `storage` `clearCachedRoomsLabel` | Clear cached rooms | Geladene Räume löschen |
| `storage` `startFresh` | Start fresh | Neu anfangen |
| `storage` `startFreshLine.phone` | A new identity for this phone | Eine neue Kennung für dieses Handy |
| `storage` `startFreshTitle.phone` | Start fresh on this phone? | Auf diesem Handy neu anfangen? |
| `storage` `startFreshText.phone` | This phone gets a new identity. The history made under the old one cannot be reached from this phone again. | Dieses Handy bekommt eine neue Kennung. Den Verlauf unter der alten kannst du von diesem Handy aus nicht mehr erreichen. |
| `storage` `startFreshYes` | Start fresh | Neu anfangen |
| `settings-cloud` `examplesStay` | The example songs are part of the app and stay. | Die Beispielsongs gehören zur App und bleiben. |
| `crash` `reset` | Reset App Data | App-Daten löschen |
| `crash` `resetLine` | This clears your settings, melodies and practice history on this device. Karaoke songs and your sign-in stay. | Auf diesem Gerät werden deine Einstellungen, deine Melodien und dein Verlauf gelöscht. Deine Karaoke-Songs bleiben, und du bleibst angemeldet. |
| `crash` `resetCancel` | Cancel | Abbrechen |
| `crash` `logClear` | Clear | Löschen |
| `crash` `logClearTip` | Discard every message | Alle Meldungen verwerfen |
| `confirm-dialog` `delete` | Delete | Löschen |
| `confirm-dialog` `cancel` | Cancel | Abbrechen |
| `confirm-dialog` `typePhrase` | Type {phrase} to confirm | Gib zur Bestätigung {phrase} ein |
| `local-progress` `stayed.more` | This account was created on another device, so it starts with its own history. The {progress} you did here are still on this device, and still on screen. | Dieses Konto wurde auf einem anderen Gerät erstellt und beginnt deshalb mit seinem eigenen Verlauf. Was du hier gemacht hast, ist noch auf diesem Gerät und weiterhin zu sehen: {progress}. |
| `local-progress` `record` | What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you. | Nur die Übersicht im Konto fängt leer an: Deine Serie, deine Abzeichen, deine Erfolge und dein Übungskalender wurden hier gespeichert, bevor du dich angemeldet hast. |
| `local-progress` `nothingDeleted` | Nothing was deleted. Sign out and it is all back, exactly as it was. | Es wurde nichts gelöscht. Melde dich ab, und alles ist wieder da, genau wie vorher. |
| `local-progress` `byHand` | Moving it onto your account is something we still do by hand. Send us a note and we will take care of it. | In dein Konto übertragen wir das noch von Hand. Schreib uns, und wir kümmern uns darum. |
| `shell` `keepTitle` | Keep this take? | Durchgang behalten? |
| `shell` `keepWhere.phone` | Keep stores it on this phone. | „Behalten“ speichert ihn auf diesem Handy. |
| `shell` `discard` | Discard | Verwerfen |
| `shell` `keep` | Keep | Behalten |
| `tv` `forget` | Forget | Vergessen |
| `tv` `forgetTv` | Forget {tv} | {tv} vergessen |
| `sync-devices` `clearFinished` | Clear finished | Fertige entfernen |
| `sync-reason` `notRolledBack` | The failed import could not be completely rolled back. | Der Import wurde nicht fertig, und ein Teil davon ließ sich nicht wieder löschen. |

### Time limits, and how long something takes

| Key | English | German |
| --- | --- | --- |
| `sign-in` `codeSent` | A six-digit code is on its way to {email}. It expires in 10 minutes. | Ein sechsstelliger Code ist unterwegs an {email}. Er läuft in 10 Minuten ab. |
| `sign-in` `codeStillNothing` | Still nothing? Check the address and your spam folder, or try again in an hour. | Immer noch nichts? Prüfe die Adresse und deinen Spam-Ordner, oder versuch es in einer Stunde noch mal. |
| `reset-password` `invalid` | This reset link is invalid or has expired. Links last 2 hours and can be used once. | Dieser Link ist ungültig oder abgelaufen. Ein Link gilt 2 Stunden und funktioniert nur einmal. |
| `reset-password` `sentText` | If an account exists for {email}, a reset link is on its way. The link expires in 2 hours. | Wenn es ein Konto für {email} gibt, ist ein Link unterwegs. Er läuft in 2 Stunden ab. |
| `server-answers` `too_many_requests.other` | Too many requests. Retry after {n} seconds. | Zu viele Anfragen. Versuch es in {n} Sekunden noch mal. |
| `server-answers` `too_many_requests.one` | (English has this form only in the plural) | Zu viele Anfragen. Versuch es in {n} Sekunde noch mal. |
| `server-answers` `too_many_attempts.other` | Too many attempts. Try again in {n} seconds. | Zu viele Versuche. Versuch es in {n} Sekunden noch mal. |
| `server-answers` `too_many_attempts.one` | (English has this form only in the plural) | Zu viele Versuche. Versuch es in {n} Sekunde noch mal. |
| `server-answers` `email_code_invalid` | That code is not valid or has expired | Dieser Code ist ungültig oder abgelaufen |
| `server-answers` `two_factor_expired` | That sign-in expired. Enter your password again. | Diese Anmeldung ist abgelaufen. Gib dein Passwort noch mal ein. |
| `server-answers` `test_account_inactive.expired` | Testing account expired | Das Testkonto ist abgelaufen |
| `server-answers` `test_account_inactive.revoked` | Testing account revoked | Das Testkonto wurde geschlossen |
| `server-answers` `signed_out` | Unauthorized | Deine Anmeldung ist abgelaufen. Melde dich noch mal an. |
| `account-errors` `sessionEnded` | Your session has expired. Sign in again to see everything kept in your account. | Deine Anmeldung ist abgelaufen. Melde dich an, um alles in deinem Konto zu sehen. |
| `verify-email` `expired` | That confirmation link has expired. Use Resend to get a fresh one | Dieser Bestätigungslink ist abgelaufen. Mit „Noch mal senden“ bekommst du einen neuen |
| `verify-email` `invalid` | That confirmation link is no longer valid | Dieser Bestätigungslink gilt nicht mehr |
| `device-link` `used` | That code has already been used. Ask the other device for a new one. | Dieser Code wurde schon benutzt. Hol dir auf dem anderen Gerät einen neuen. |
| `device-link` `expired` | That code has expired. Ask the other device for a new one. | Dieser Code ist abgelaufen. Hol dir auf dem anderen Gerät einen neuen. |
| `singer-sheet` `reportLine` | Tell us what is wrong. We read every report within a day. | Sag uns, was nicht stimmt. Wir lesen jede Meldung innerhalb eines Tages. |
| `singer-sheet` `sent` | Thanks. We read every report within a day. | Danke. Wir lesen jede Meldung innerhalb eines Tages. |
| `singer-sheet` `already` | Your earlier report on this is still open, so nothing new was sent. We read every report within a day. | Deine frühere Meldung dazu ist noch offen, deshalb wurde nichts Neues gesendet. Wir lesen jede Meldung innerhalb eines Tages. |
| `singer-sheet` `busy.report` | You have sent a lot of reports in the last hour. Try again later. | Du hast in der letzten Stunde viele Meldungen gesendet. Versuch es später noch mal. |
| `singer-sheet` `busy.block` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | Du hast in der letzten Stunde viele Personen blockiert oder entblockt. Versuch es später noch mal. |
| `blocked-list` `unblockBusy` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | Du hast in der letzten Stunde viele Personen blockiert oder entblockt. Versuch es später noch mal. |
| `sync-reason` `idleStopped` | The sync session closed after 10 minutes with nothing moving. | Die Synchronisierung wurde beendet, weil 10 Minuten lang nichts übertragen wurde. |
| `sync-reason` `notBack` | The other device has not come back. It is still welcome on the same code. | Das andere Gerät ist noch nicht zurück. Der Code gilt weiter. |
| `sync-devices` `preparing` | Being prepared. This can take a minute | Wird vorbereitet. Das kann eine Minute dauern |
| `onboarding` `findRangeHow` | Down low, then up high. About 20 seconds. | Erst tief, dann hoch. Etwa 20 Sekunden. |
| `onboarding-skip-ask` `body` | About 20 seconds of singing gets you your range, your voiceprint and your voice twin. | Sing etwa 20 Sekunden, und du hast deinen Stimmumfang, deinen Stimmabdruck und deinen Stimmzwilling. |
| `keep` `findRange` | Find your range first. About 20 seconds. | Finde zuerst deinen Stimmumfang. Etwa 20 Sekunden. |

### The server, and what a failure says

What happened, then what to do. No `leider`, no `ups`, nobody's fault. `Mercury Pitch antwortet nicht` where nothing came back,
`Mercury Pitch antwortet gerade nicht` where the server had trouble.

| Key | English | German |
| --- | --- | --- |
| `alley` `offline` | You're offline. You can still sing. Signing in waits for a connection. | Du bist offline. Singen kannst du trotzdem. Zum Anmelden brauchst du eine Verbindung. |
| `account-errors` `noAnswer` | Couldn't reach Mercury Pitch's servers. Check your connection and try again. | Mercury Pitch antwortet nicht. Prüfe deine Verbindung und versuch es noch mal. |
| `account-errors` `unreachable` | Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update. | Aus diesem Netz ist Mercury Pitch nicht erreichbar. Aufnahmen bleiben auf diesem Gerät, aber deine Serie zählt nicht weiter. |
| `account-errors` `suspended` | This account is suspended. Contact support if you believe this is a mistake. | Dieses Konto ist gesperrt. Wenn du das für einen Irrtum hältst, schreib uns. |
| `account-errors` `notSignedIn` | Not signed in | Nicht angemeldet |
| `account-errors` `signInFailed` | Sign-in failed ({status}) | Die Anmeldung hat nicht geklappt ({status}) |
| `account-errors` `codeNotSent` | Could not send a code | Der Code konnte nicht gesendet werden |
| `account-errors` `codeNotValid` | That code is not valid | Dieser Code ist ungültig |
| `account-errors` `codeNotMatched` | That code did not match | Dieser Code stimmt nicht |
| `account-errors` `resendFailed` | Resend failed ({status}) | Die neue E-Mail konnte nicht gesendet werden ({status}) |
| `account-errors` `resetNotSent` | Could not send the reset email ({status}) | Der Link konnte nicht gesendet werden ({status}) |
| `account-errors` `resetFailed` | Could not reset the password ({status}) | Das Passwort konnte nicht geändert werden ({status}) |
| `account-errors` `nameNotAllowed` | That name uses a word we don't allow. Try another. | Der Name enthält ein Wort, das nicht erlaubt ist. Nimm einen anderen. |
| `account-errors` `deviceNotSignedOut` | Could not sign that device out | Das Gerät konnte nicht abgemeldet werden |
| `account-errors` `newsNotOn` | Could not turn product updates on | Neuigkeiten per E-Mail konnten nicht eingeschaltet werden |
| `account-errors` `newsNotOff` | Could not turn product updates off | Neuigkeiten per E-Mail konnten nicht ausgeschaltet werden |
| `server-answers` `credentials_invalid` | Invalid email or password | E-Mail-Adresse oder Passwort stimmt nicht |
| `server-answers` `email_invalid` | Valid email required | Gib eine gültige E-Mail-Adresse ein |
| `server-answers` `email_reserved` | Email address is reserved | Diese E-Mail-Adresse ist reserviert |
| `server-answers` `captcha_failed` | CAPTCHA verification failed. Please try again. | Das CAPTCHA hat nicht geklappt. Versuch es noch mal. |
| `server-answers` `two_factor_unavailable` | Two-factor authentication is unavailable in this environment | Die Anmeldung in zwei Schritten ist gerade nicht verfügbar |
| `server-answers` `two_factor_code_invalid` | That code did not match. Check the app and try again. | Dieser Code stimmt nicht. Sieh in der App nach und versuch es noch mal. |
| `server-answers` `account_suspended` | This account is suspended. | Dieses Konto ist gesperrt. |
| `server-answers` `account_missing` | User not found | Dieses Konto gibt es nicht mehr |
| `server-answers` `email_missing` | No email on this account | Dieses Konto hat keine E-Mail-Adresse |
| `server-answers` `email_unavailable` | Email sending is not configured | E-Mails lassen sich gerade nicht senden |
| `account` `offlineTitle` | Could not reach your account just now. | Dein Konto ist gerade nicht erreichbar. |
| `account` `offlineBody.phone` | You are still signed in on this phone; your practice here is safe. | Du bist auf diesem Handy weiterhin angemeldet, und was du hier geübt hast, ist sicher. |
| `account` `fillFailedTitle` | Could not load your account's history just now. | Der Verlauf deines Kontos konnte gerade nicht geladen werden. |
| `account` `fillFailedBody.phone` | What this phone kept is still here. | Was dieses Handy gespeichert hat, ist noch hier. |
| `account` `boardsNotSaved` | Could not save that. Try again. | Das konnte nicht gespeichert werden. Versuch es noch mal. |
| `sign-in` `offlineTitle` | Mercury Pitch could not reach your account. | Mercury Pitch konnte dein Konto nicht erreichen. |
| `sign-in` `offlineBody.phone` | Check the connection and try again. You are still practicing on this phone. | Prüfe deine Verbindung und versuch es noch mal. Üben kannst du auf diesem Handy auch so. |
| `sign-in` `unavailable.phone` | {provider} sign-in is not available on this phone. Choose another way. | Anmelden mit {provider} geht auf diesem Handy nicht. Wähle einen anderen Weg. |
| `sign-in` `invalidToken` | Mercury Pitch could not finish signing in with {provider}. Try again, or choose another way. | Mercury Pitch konnte die Anmeldung mit {provider} nicht abschließen. Versuch es noch mal oder wähle einen anderen Weg. |
| `app-notices` `runNotSaved` | Your run was scored, but it could not be saved to your account. Check your connection and try another run. | Deine Runde wurde gewertet, aber nicht in deinem Konto gespeichert. Prüfe deine Verbindung und sing noch eine. |
| `app-notices` `melodiesFull` | Browser storage is full: recent melody changes could not be saved. Free up space to keep your edits. | Der Speicher ist voll: Deine letzten Änderungen an Melodien sind nicht gespeichert. Mach Platz, um sie zu behalten. |
| `app-notices` `melodiesNotSaved` | Could not save melody changes to browser storage. | Die Änderungen an deinen Melodien konnten nicht gespeichert werden. |
| `app-notices` `takeSaving` | Please wait while this take finishes saving on this device. | Warte kurz: Die Aufnahme wird noch auf diesem Gerät gespeichert. |
| `devices` `failedLead` | Could not load your devices. | Deine Geräte konnten nicht geladen werden. |
| `devices` `failedRest` | Check the connection and try again. | Prüfe deine Verbindung und versuch es noch mal. |
| `device-link` `offline` | Could not reach Mercury Pitch. Check your connection and try again. | Mercury Pitch antwortet nicht. Prüfe deine Verbindung und versuch es noch mal. |
| `blocked-list` `failedTitle` | Could not load the singers you blocked. | Die blockierten Personen konnten nicht geladen werden. |
| `blocked-list` `server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch antwortet gerade nicht. Versuch es in einem Moment noch mal. |
| `blocked-list` `failed` | Check the connection and try again. | Prüfe deine Verbindung und versuch es noch mal. |
| `blocked-list` `unblockServer` | Could not unblock {name}. Mercury Pitch could not answer just now. Try again in a moment. | Die Blockierung von {name} konnte nicht aufgehoben werden. Mercury Pitch antwortet gerade nicht. Versuch es in einem Moment noch mal. |
| `blocked-list` `unblockFailed` | Could not unblock {name}. Check the connection and try again. | Die Blockierung von {name} konnte nicht aufgehoben werden. Prüfe deine Verbindung und versuch es noch mal. |
| `blocked-list` `refused` | This device is no longer signed in to your account. Sign in again to see whom you blocked. | Dieses Gerät ist nicht mehr in deinem Konto angemeldet. Melde dich noch mal an, um zu sehen, wen du blockiert hast. |
| `blocked-list` `suspended` | A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form. | Mit einem gesperrten Konto kannst du deine Blockierungen weder sehen noch ändern. Wenn du das für einen Irrtum hältst, schreib uns über das Kontaktformular. |
| `singer-sheet` `unreachable` | Could not reach Mercury Pitch. Check the connection and try again. | Mercury Pitch antwortet nicht. Prüfe deine Verbindung und versuch es noch mal. |
| `singer-sheet` `server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch antwortet gerade nicht. Versuch es in einem Moment noch mal. |
| `singer-sheet` `failedTitle.report` | Could not send the report | Die Meldung konnte nicht gesendet werden |
| `singer-sheet` `failedTitle.block` | Could not block {name} | {name} konnte nicht blockiert werden |
| `singer-sheet` `refused` | This device is no longer signed in to your account. Sign in again to report or block. | Dieses Gerät ist nicht mehr in deinem Konto angemeldet. Melde dich noch mal an, um jemanden zu melden oder zu blockieren. |
| `singer-sheet` `suspended` | A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form. | Mit einem gesperrten Konto kannst du niemanden melden oder blockieren. Wenn du das für einen Irrtum hältst, schreib uns über das Kontaktformular. |
| `singer-sheet` `invalid` | Part of this report could not be sent. Check it and try again. | Ein Teil dieser Meldung konnte nicht gesendet werden. Prüfe die Meldung und versuch es noch mal. |
| `turnstile` `unsupported` | This browser can't run the security check. Try another browser. | Dieser Browser kann die Sicherheitsprüfung nicht ausführen. Versuch es mit einem anderen. |
| `turnstile` `failed` | The security check didn't go through. Close this and try again. | Die Sicherheitsprüfung hat nicht geklappt. Schließ das hier und versuch es noch mal. |
| `turnstile` `unavailable` | The verification widget could not load. An ad blocker or a strict network can cause this. Signing in may still fail until it is allowed. | Die Sicherheitsprüfung konnte nicht geladen werden. Das kann an einem Werbeblocker oder an einem streng gefilterten Netz liegen. Solange sie blockiert ist, klappt das Anmelden vielleicht nicht. |
| `verify-email` `resendFailed` | Could not resend the email | Die neue E-Mail konnte nicht gesendet werden |
| `sync-devices` `previewBuild` | This is a preview build without the room server, so devices cannot find each other here. Device sync works on the real app, where both devices are on the same Wi-Fi. | Das ist eine Testversion ohne den Server, über den sich Geräte finden, deshalb klappt es hier nicht. In der echten App funktioniert die Synchronisierung, wenn beide Geräte im selben WLAN sind. |
| `sync-reason` `relayed` | These devices could only reach each other through a relay, and songs are too big to send that way. Put both on the same Wi-Fi and try again. | Diese Geräte erreichen sich nur über einen Server dazwischen, und dafür sind Songs zu groß. Verbinde beide mit demselben WLAN und versuch es noch mal. |
| `sync-reason` `couldNotOpen` | Could not open a sync session. Check your connection and try again. | Die Synchronisierung konnte nicht gestartet werden. Prüfe deine Verbindung und versuch es noch mal. |
| `sync-reason` `noAnswer` | No answer for that code. Check it on the other device, then try again. | Auf diesen Code antwortet kein Gerät. Prüfe ihn auf dem anderen Gerät und versuch es noch mal. |
| `sync-reason` `nobodyJoined` | No device joined with that code. Check the code on the other device, and that both are on the same Wi-Fi, then try again. | Mit diesem Code hat sich kein Gerät verbunden. Prüfe den Code auf dem anderen Gerät und ob beide im selben WLAN sind, und versuch es noch mal. |

### What is kept, where, and who sees it; the legal words

| Key | English | German |
| --- | --- | --- |
| `account` `noAccountBody.phone` | Everything you practice is kept on this phone. | Alles, was du übst, wird auf diesem Handy gespeichert. |
| `account` `signedOutBody.phone` | Your account's history shows again when you sign in. Everything you practice is kept on this phone. | Den Verlauf deines Kontos siehst du wieder, wenn du dich anmeldest. Alles, was du übst, wird auf diesem Handy gespeichert. |
| `account` `takesStay.phone` | Takes stay on this phone. | Aufnahmen bleiben auf diesem Handy. |
| `account` `fillTakes` | Takes stay on the device that kept them. | Aufnahmen bleiben auf dem Gerät, das sie gespeichert hat. |
| `account` `promiseHistory.phone` | Your whole history, not only what this phone keeps | Dein ganzer Verlauf, nicht nur der auf diesem Handy |
| `account` `promiseNext.phone` | On your next phone, and on the web | Auf deinem nächsten Handy und im Web |
| `account` `promiseLost.phone` | Still yours if this phone is lost | Bleibt dir auch, wenn dieses Handy verloren geht |
| `account` `signOutText.phone` | Your practice stays on this phone. Sign in again any time to see your account's history. | Was du geübt hast, bleibt auf diesem Handy. Melde dich jederzeit wieder an, um den Verlauf deines Kontos zu sehen. |
| `account` `nameHint` | Shown on leaderboards and shared content. | Der Name steht auf Bestenlisten und bei allem, was du teilst. |
| `account` `boards` | Show my name on public boards | Meinen Namen öffentlich zeigen |
| `account` `boardsSub` | Leagues, Legends and the leaderboard | Ligen, Legend und die Bestenliste |
| `account` `boardsOn` | Your name shows on public boards | Dein Name steht auf den öffentlichen Bestenlisten |
| `account` `boardsOff` | Your name is off every public board, past podiums too | Dein Name steht auf keiner öffentlichen Bestenliste mehr, auch nicht auf früheren Podien |
| `account` `newsOn` | You will hear from us when something big ships | Wir schreiben dir, wenn etwas Großes erscheint |
| `account` `newsOff` | You are off the product news list | Du bekommst keine Neuigkeiten mehr per E-Mail |
| `keep` `fact.phone` | Without an account, only this phone can open it. | Ohne Konto gibt es deinen Fortschritt nur auf diesem Handy. |
| `keep` `everywhere` | Your progress on every phone and the web | Dein Fortschritt auf all deinen Geräten und im Web |
| `voiceprint-ask` `title.one` | Keep this voiceprint on your account? | Diesen Stimmabdruck in deinem Konto speichern? |
| `voiceprint-ask` `bodyOne.phone` | A voiceprint made on this phone before signing in is not part of this account yet. | Ein Stimmabdruck, der vor dem Anmelden auf diesem Handy entstanden ist, gehört noch nicht zu diesem Konto. |
| `voiceprint-ask` `keep` | Keep on this account | In diesem Konto speichern |
| `onboarding` `voicePromise.phone` | Your voice stays on this phone. | Deine Stimme bleibt auf diesem Handy. |
| `settings` `usageCounts` | Share anonymous counts | Anonyme Nutzungszahlen teilen |
| `settings` `usageCountsLine` | Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice. | Gezählt werden App-Starts, neue Konten, Übungssitzungen und die Schritte, die du erreichst, unter einer zufälligen Kennung. Dein Name und deine Stimme sind nie dabei. |
| `settings` `privacyLine` | Only you can hear you. | Nur du kannst dich hören. |
| `storage` `kept.phone` | Kept by Mercury Pitch on this phone | Von Mercury Pitch auf diesem Handy gespeichert |
| `device-link` `warn` | Only approve this if it is your device and you started this yourself, on a screen you can see right now. | Erlaube das nur, wenn es dein Gerät ist und du die Anmeldung selbst gestartet hast, auf einem Bildschirm, den du gerade vor dir siehst. |
| `singer-sheet` `blockLine` | You will not see each other's names or posts. | Du siehst den Namen und die Beiträge dieser Person nicht mehr, und umgekehrt. |
| `singer-sheet` `blockWords` | You will not see each other's names or posts. You can unblock them in Settings, Blocked singers. | Du siehst den Namen und die Beiträge dieser Person nicht mehr, und umgekehrt. Aufheben kannst du das in den Einstellungen unter „Blockierte Personen“. |
| `blocked-list` `about` | You and a singer you blocked do not see each other's names or posts. Unblock them to see each other again. | Blockierte Personen sehen deinen Namen und deine Beiträge nicht, und du siehst ihre auch nicht. Hebst du eine Blockierung auf, ist beides wieder zu sehen. |
| `sign-in` `accept` | By continuing you accept the {terms} and the {privacy}. | Wenn du weitermachst, akzeptierst du die {terms} und die {privacy}, beide auf Englisch. |
| `sign-in` `terms` | Terms | Nutzungsbedingungen |
| `sign-in` `privacy` | Privacy policy | Datenschutzhinweise |
| `about` `privacyPolicy` | Privacy policy | Datenschutzhinweise (auf Englisch) |
| `about` `terms` | Terms of use | Nutzungsbedingungen (auf Englisch) |

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| Key | English | German | The other choice | Why |
| --- | --- | --- | --- | --- |
| `alley` `headline` | Pick a room. Make a sound. | Wähle eine Tür. Lass es klingen. | Wähle einen Raum. Lass es klingen. | The first line anybody reads, and it says `Tür` where the English says `room`. With the phone on its side the welcome is 236 px wide and wants one sentence a line: `Wähle einen Raum.` is 283.7 px and breaks after `einen`, `Wähle eine Tür.` is 224.9 px. A door is also what one sees there and taps. `Mach ein Geräusch` would be a noise, and `Sing einen Ton` leaves out the piano and the guitar; `Lass es klingen` holds for all five doors and is a little more festive than the English. |
| `voiceprint-ask` `keep` | Keep on this account | In diesem Konto speichern | In diesem Konto behalten | `behalten` would say that the voiceprint is in the account already, and the sheet asks whether to put it there. So `speichern`, while the sign-in sheet's title keeps `Stimmabdruck behalten`. Two words for one `keep`. |
| `onboarding-skip-ask` `keep` | Keep going | Nein, weitermachen | Weitermachen | It answers `Stimmabdruck auslassen?` beside `Ja, auslassen`. `Weitermachen` alone can be read as "go on without it", which is the other button. Everywhere else `keep going` is `Weitermachen`. |
| `onboarding` `unheard` | I couldn't follow that one. Tap the mic and glide on 'ooo'. | Da kam ich nicht mit. Tippe auf das Mikrofon und gleite auf „uuu“. | Das habe ich nicht mitbekommen. | Merc could not follow the glide. The other choice is what he says one step earlier (`missed`), after two takes with no steady note. `Da kam ich nicht mit` is what one says of a too quick explanation, and here of a voice. |
| `karaoke-settings` `findReadyLine` | Reads each song's singing while the room rests. Off, a song is ready once you turn its notes on. | Wenn im Raum gerade nichts läuft, analysiert die App den Gesang jedes Songs. Ist der Schalter aus, ist ein Song bereit, sobald du seine Noten einschaltest. | Analysiert den Gesang jedes Songs, während der Raum ruht. … | The English says `while the room rests`; a German room does not rest, so the line says when: when nothing is playing in it. It is the longest line on that screen. |
| `local-progress` `sessions.other`, `sessions.one` | {n} practice sessions | {n}-mal geübt | {n} Übungssitzungen | It stands after a colon, joined to the days: `12-mal geübt und 3 Tage „Anstieg“`. `Übungssitzung` is exact and stiff. Settings has it once (`usageCountsLine`), where things are counted. |
| `this-phone` `sessionAmbient` | Ambient | Begleitend | Ambient | A kind of audio session of the iPhone's, for support to read. `Begleitend` says what it does (it plays along with other apps' sound) and nobody will know it from anywhere. The same goes for `Vorübergehend` and `Vorübergehend, allein`. |
| `tv` `forget`, `forgetTv` | Forget | Vergessen | Entfernen | As far as I know, a German iPhone says `Ignorieren` for a Bluetooth device and Android says `Entfernen`. `Entfernen` is safe and a little less clear about what is lost (the choice, not the TV). |
| `singer-sheet` `accountTitle` | Sign in to report or block | Zum Melden oder Blockieren anmelden | Melde dich an, um zu melden oder zu blockieren | The other choice says `melden` twice in two senses (sign in, report). A title in the infinitive avoids it, but its neighbour `refusedTitle` addresses the singer. |
| `crash` `log`, `showLogs`, `hideLogs` | Developer Console | Protokoll | Entwicklerkonsole | The English has two names for one thing: `View Logs` opens the `Developer Console`. German uses one, `Protokoll`, which says what a singer finds there. In a talk with support somebody may look for the console. |
| `keep` `everywhere` | Your progress on every phone and the web | Dein Fortschritt auf all deinen Geräten und im Web | Dein Fortschritt auf jedem Handy und im Web | `on every phone` reads in German like everybody's phone, so `auf all deinen Geräten`. It promises a little more: a tablet and a computer too, which is true. |
| `shell` `pillName` | {room} {state}. Parked and silent. Return to it | {room} {state}. Der Raum wartet ohne Ton. Zurück dorthin | {room} {state}. Der Raum wartet ohne Ton. Zurück zum Raum | For a screen reader. `Geparkt und still` belongs to a car. The first version (`Wartet ohne Ton`) read like an order to several people. |
| `app-notices` `micLost` | Microphone disconnected. It may have been unplugged or taken by another app. | Das Mikrofon ist weg. Ist es ausgesteckt, oder benutzt es eine andere App? | Das Mikrofon wurde getrennt. Vielleicht … | As a question the line tells the singer what to look at, in 74 of 84 characters. `Das Mikrofon ist weg` is spoken language. |
| `tv` `showsTv` | What {tv} shows | {tv}: was zu sehen ist | Was {tv} zeigt | For a screen reader, with the TV's own name. `Was LG webOS TV OLED48C24LA zeigt` would do, `Was Fernseher ohne Namen zeigt` would not. |
| `sync-devices` `selectInGroup` | {select} in this group | {select} (in dieser Gruppe) | Alle in dieser Gruppe auswählen | The better sentence needs two messages, see section 7. |
| `storage` `modelsLine` | The pitch model and its runtime, part of the app | Das Tonhöhenmodell und seine Laufzeitumgebung, Teil der App | Das Tonhöhenmodell und was es zum Laufen braucht, Teil der App | `Laufzeitumgebung` is the right word for `runtime` and an engineer's. |
| `sync-session` `notReceived` | “{title}” did not arrive intact: {why} | „{title}“ ist nicht richtig angekommen: {why} | „{title}“ ist nicht heil angekommen: {why} | The song came and is broken, or came in part. `nicht richtig` covers both and is a little vague. The one for sending is `nicht angekommen`. |
| `server-answers` `deletion_held_for_mail` | The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | Die E-Mail zu deinem stornierten Guthabenpaket steht noch aus. Sobald sie verschickt ist, kannst du dein Konto löschen. | Die Bestätigungsmail zu deinem stornierten Guthabenpaket ist noch nicht raus. … | 119 of 120 characters, so the mail is not called a confirmation. `steht noch aus` is a little like an office. |
| `more` `guitarSongs.other`, `guitarSongs.one` | {n} songs of yours | Deine Songs: {n} | {n} eigene Songs | `{n} songs of yours`: the number after a colon needs no plural and cannot be read as "songs by you". `eigene Songs` would be songs one wrote. |
| `alley` `subline` | Open tonight: Sing, Karaoke, Ear Lab, Piano and Guitar. | Heute Abend offen: Singen, Karaoke, Ear⍽Lab, Klavier und Gitarre. | Heute Abend geöffnet: … | `Geöffnet` is what a sign says. With `offen` it stays at two lines in the welcome's 300 px, as the English does; a third line would push the doors down. |
| `onboarding` `startHere` | Start here: the Sing room. | Fang im Sing-Raum an. | Fang hier an: im Sing-Raum. | Nearer to the English, and 215.2 px: Merc's line over the street has 206 px in one line. The colon went with it. |
| `onboarding` `slideDown` | Sing 'ooo' and glide down until it gets hard. | Sing „uuu“ und gleite nach unten, bis es schwer wird. | Sing „uuu“ und gleite mit der Stimme nach unten, bis es schwer wird. | The glossary's movement is `mit der Stimme gleiten`. With those three words the bubble takes three lines, and the ladder under it would jump as the second glide begins (`slideUp` takes two). `Sing „uuu“` in front says what glides, and the line keeps Merc's order and length. |
| `sync-devices` `title` | Sync with another device | Geräte synchronisieren | Mit einem anderen Gerät synchronisieren | The exact one is 318.7 px: two lines at 390 px, and three beside `Verbindung trennen`. |
| `onboarding` `skippedToKeep` | It's here when you want it. | Das kannst du hier jederzeit nachholen. | Er wartet hier auf dich. | It is said of the voiceprint that was left out. `It` has no noun in sight, so the line says what one can do. |
| `onboarding` `spanAndHalfMany.other` | about {n} and a half octaves | etwa {n},5 Oktaven | etwa {n} und eine halbe Oktave | Only for a range of more than ten octaves, which nobody has. The words for one to ten are written out (`etwa zweieinhalb Oktaven`). |
| `account` `addsTitle` | An account adds | Das bringt dir ein Konto | Mit einem Konto | The heading over three promises, in capitals. `Mit einem Konto` is what the Spanish says; the lines under it read a little better after `Das bringt dir ein Konto`. |
| `verify-email` `dismissTip` | Dismiss for this session | Vorerst ausblenden | Für diese Sitzung ausblenden | The banner comes back when the app is opened again. `Vorerst` says that without a `Sitzung`, which is longer and a word of offices and browsers. |

## 4. Budgets raised

| File | Key | From | To | The German | Its width | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `apps/mercurypitch/src/shell/shell.messages.ts` | `progress` | 10 | 11 | `Fortschritt` | 64.1 px (Inter 500 at 13 px) | 71 px at 390 px |
| `src/components/crash.messages.ts` | `logNotCopied` | 12 | 13 | `Nicht kopiert` | 72.6 px (Inter 400 at 12 px) | as wide as the English `No clipboard` (72.7 px), which takes two lines in the same button; its longer word is 39.4 px beside the 53.1 px of `clipboard` |

The first is the one your message names. The second it does not foresee; the note over the budgets says what I measured.

**Close to the edge, within the budgets, left as they are** (most are the glossary's words, and nothing is lost but in the last row):

| Key | German | Width | The slot | What happens |
| --- | --- | --- | --- | --- |
| `about` `terms` | Nutzungsbedingungen (auf Englisch) | 263.5 px | 258 px | The row takes two lines at 390 px. See section 5. |
| `account` `boards` | Meinen Namen öffentlich zeigen | 229.1 px | 225 px | Two lines, as the English does (231.3 px). |
| `settings` `usageCounts` | Anonyme Nutzungszahlen teilen | 229.0 px | 225 px | Two lines. |
| `storage` `clear`, `remove` | Löschen | 61.8 px | 61 px | The button grows by 0.8 px. |
| `shell` `progress` | Fortschritt | 64.1 px | 63.5 px at 360 px, 56.5 at 320 | The owner's question 6. |
| `more` `settingsIdle` | Mikrofon, Speicher, Erscheinungsbild | 228.5 px | 240 px at 390 px; 225 at 375, 210 at 360 | Cut with `…` on the two narrower phones, as the Spanish is (227.2 px). `Mikrofon, Speicher und mehr` would fit everywhere (178.6 px) and leaves the third thing out. |

**Where German takes a line more than both the English and the Spanish.** I measured every text in the app's font, and the welcome slot by
slot, in the width its style sheet gives it. Nothing is cut in these places; the box grows by a line.

| Where | At 390 px | At 320 px too |
| --- | --- | --- |
| The line under the headline, `alley` `subline` | | three lines for two |
| Merc's bubble, `onboarding` | `missed`, `micStillFailed`: three lines for two | `micOff`, `micStillOff` three for two, `micFailed` four for three |
| Merc's bubble beside the sung line | `micStillOff` three for two, `micFailed` four for three | `lineAsk`, `lineUnheard`, `nearlyHairFlat`, `nearlyHairSharp`, `startMixed`, `warmingUp`, `micStillFailed` |
| The reveal's card | `voiceType.Soprano`: two lines for one, which the longer types take in English too | |
| The small print | | `lineHow` two for one, `rangeMeaning` three for two |

## 5. The glossary

**Rows I propose.** I looked each up first; the glossary has none of them.

| English | German | Where |
| --- | --- | --- |
| a device that waits (for the other one) | it is named: `Dieses Gerät wartet auf das andere`. `Wartet …` alone reads as an order to several people | sync-summary, sync-devices, shell |
| door (of a room, on the first screen) | `die Tür` | alley |
| open (a room, tonight) | `offen` | alley |
| to hear (a device, the sound it has just played) | `hören`; `aufnehmen` is to record | microphone, and part 2's `mic-latency` |
| log, logs, Developer Console (the crash screen's) | `das Protokoll` | crash |
| message (in a log) | `die Meldung` | crash |
| report (to us, about a person or a post) | `die Meldung`; `melden`; `Meldung senden` | singer-sheet |
| post (on a public board) | `der Beitrag`, plural `die Beiträge` | singer-sheet, blocked-list |
| clipboard | `die Zwischenablage` | crash |
| security check (the CAPTCHA's box) | `die Sicherheitsprüfung`; `das CAPTCHA` only where the English says it | turnstile, server-answers |
| contact form | `das Kontaktformular`: `schreib uns über das Kontaktformular` | singer-sheet, blocked-list |
| confirmation link | `der Bestätigungslink` | verify-email |
| request (another device asks to sign in) | `die Anfrage`; `erlauben` | device-link |
| to keep something in an account that is not there yet | `speichern`: `In deinem Konto speichern` | voiceprint-ask |
| practice session, where sessions are counted | `die Übungssitzung`; in a sentence `{n}-mal geübt` | settings, local-progress |
| practice calendar | `der Übungskalender` | local-progress |
| Level check | `der Pegeltest`; the button `Pegel prüfen` | microphone |
| preview build | `die Testversion` | sync-devices |
| Select all; Select missing | `Alle auswählen`; `Fehlende auswählen` | sync-devices |
| Skip to main content | `Zum Hauptinhalt springen` | control-names |
| audio session: Ambient, Transient, Transient solo | `Begleitend`, `Vorübergehend`, `Vorübergehend, allein` | this-phone |
| its runtime (the pitch model's) | `die Laufzeitumgebung` | storage |

**Rows I think are wrong or too wide**

- `Nutzungsbedingungen (auf Englisch)` on a one-line row: 263.5 px of 258, so About's row takes two lines at 390 px. `(Englisch)` fits:
  `Nutzungsbedingungen (Englisch)` 236.4 px, `Datenschutzhinweise (Englisch)` 226.3 px. I wrote the glossary's.
- Nothing else. `Anonyme Nutzungszahlen teilen` is 4 px too wide for one line, and the shorter `Anonyme Zahlen teilen` (162 px) does not say
  what is shared, so I would keep the row.

## 6. One English text, two German ones

Besides these, 14 more are only the plural's two forms (`Vor {n} Tag blockiert`, `Vor {n} Tagen blockiert`), where the English has one.

| English | German | Why |
| --- | --- | --- |
| Privacy policy | `Datenschutzhinweise (auf Englisch)` (`about` `privacyPolicy`), `Datenschutzhinweise` (`sign-in` `privacy`) | The sentence on the sign-in sheet says `beide auf Englisch` at its end. |
| Contact us | `Kontakt` (`about` `contact`), `An Mercury Pitch schreiben` (`blocked-list` `contactUs`), `Schreib uns` (`singer-sheet` `contactUs`) | The glossary's three: a row, a button, a link. |
| Lyrics | `Songtext` (`karaoke-settings` `lyrics`), `Text` (`tv` `lyrics`) | A heading, and one of three short choices beside `Bühne` and `Spiegeln`. |
| Room noise | `Umgebung` (`microphone` `roomNoise`), `Umgebungsgeräusche` (`room-noise` `group`, `screen-titles` `room-noise`) | The slider's name has 86 px. |
| About | `Über Mercury Pitch` (`screen-titles` `about`), `Über die App` (`settings` `about`) | A screen's title, and the heading over the row that opens it, which would say the same twice. |
| TV | `Fernseher` (`tv` `group`), `dem Fernseher` (`sync-device` `device.tv`) | A heading, and a name that stands after `mit` or `auf`. |

**The same English in parts 2 and 3 with another German** (compared by a script with both branches as they stand now): eight.
Seven differ in meaning: Clear (`Löschen`; the glass is `Klar`), Keep going (`Nein, weitermachen`; `Weitermachen`), Low (graphics `Niedrig`; the
band `Bässe`), Practice (`Üben`; `beim Üben`, `Übungsrunde`), Remove (`Löschen`; `Entfernen` where the song stays), Time (the clock `Zeit`; the
faculty `Rhythmus`), Together (`Gemeinsam`; `Im Duett`, `Duett`).
The eighth differs by its place: `Listening. Tap to stop`. The welcome draws it under the microphone, so it is `Mikrofon an. Zum Stoppen tippen` here (273.7 px);
the rooms of part 2 only give it to a screen reader, as `Das Mikrofon hört zu. Zum Stoppen tippen`. That one is 347.3 px, takes two lines from 375 px
down and would push the microphone up as the take starts.

The latency sheet's first paragraph is nearly the same text in part 2 (`mic-latency` `intro`). The English there says `capture` and here `hear`, so part 2
has `um ihn aufzunehmen` and I have `um ihn zu hören`. If the two should be alike, I would take `hören`: nothing is recorded there.

One place where two rooms must stay alike: `shell` `keepTitle` and `keepWhere` say what `sing-take` says in part 2 (`„Behalten“ speichert ihn auf …`).

## 7. English messages that German cannot say well as they are cut

- **`devices` `inUseNow`, `signedOut` and `device-link` `asking`: the device's name comes from the server in English.** `deviceLabel` in
  `workers/db-worker/src/auth-sessions.ts` stores `Chrome on Mac` or `Unknown device`, and Settings, Devices draws it as it is, so German says
  `Chrome on Mac, gerade in Benutzung`. Spanish has it too. The app can take the label apart at ` on ` (`onComputer` in
  `DevicesScreen.tsx` reads its end already) and put the two names into a message of its own: `{browser} on {platform}`, in German
  `{browser} ({platform})`, which needs neither article nor preposition; and one for `Unknown device`, `Unbekanntes Gerät`.
- `sync-devices` `selectInGroup`: `{select} in this group` takes another whole label in. German has its verb at the end, so the words belong
  in the middle (`Alle in dieser Gruppe auswählen`). Written as `Alle auswählen (in dieser Gruppe)`. Two messages would mend it
  (`selectAllInGroup`, `selectMissingInGroup`; `SyncDevicesModal.tsx`, line 421).
- `sync-device` `device` is in the dative (`dem iPhone`), as the note asks: all seven lines that take it have `mit` or `auf`. A new line in
  which the device does something needs a second message in the nominative. Until then it can say `Das andere Gerät`.
- `duration-words` is in the dative too (`3 Tagen`, `einer Stunde`), after `in`. Part 5 writes the two sentences that take it: `leagues`
  `nextCut` and `legend-card` `endsIn`. Both must have `in {time}`; `noch {time}` would be wrong (`noch 3 Tagen`).
- `local-progress` `stayed`: the English changes its verb with the number (`is`, `are`), which is why it has two forms. In German the count stands after a
  colon, so both are the same text. It works; nothing to mend.
- `microphone` `refusedRest`: its `ihn` is the `Zugriff` of `refusedLead`. The two must stay side by side.
- `singer-sheet` and `blocked-list` say `Person` where the English says `singer`: a German singer has a gender.
- **Merc's line over the street** (`LINE_MAX` in `apps/mercurypitch/src/onboarding/alley-guide-place.ts`: 236 px with its padding, 206 for the words) is made for
  the English in one line. The German fits now (176.8 px). The Spanish does not (`Empieza aquí: la sala de canto.`, 234.9 px): it takes two lines in a box
  kept for one. A width of its own for each language, or a shorter Spanish line, would mend it.
- **The tab bar**: `Fortschritt` is 0.6 px too wide at 360 px and 7.6 px at 320. `flex: 1 1 auto` on the tabs mends it (no. 1 on your list).
- **Cloud's words** (`CLOUD_WORDS_BY_LANGUAGE.de` in `apps/mercurypitch/scripts/cloud-words.mjs`): for my four Cloud catalogs the list needs, beside
  `Abo`, `/\babonnier/iu`, `/\bkostenlose[nrs]? (?:Karaoke-)?Songs?\b/iu` and `/\bGeschenk zum Start\b/u`. I ran the old list and these three over all 53
  files: every hit is in a Cloud catalog, none outside.

## 8. The eight open questions: every key where their word stands

| Question | Keys |
| --- | --- |
| 1. `B` and `H` | No text of mine says it, and no text of mine would have to change. Where a `B4` or a `B♭3` shows: `onboarding` `heard` (2), `noteMeaning`, `rangeLine`, `rangeSubline`, `shareRange`. If the line of the first option is wanted in Settings, it is a new message (`settings.messages.ts`). |
| 2. `Zuhause-Ton` | `screen-titles` `home-note` (13 characters allowed, `Zuhause-Ton` has 11) |
| 3. `Feingehör` | none |
| 4. `Einstieg`, `Mittel`, `Profi` | none |
| 5. `Durchgang` | `shell` `keepTitle` and `keepWhere` (3; its `ihn` is the `Durchgang`, and stays with `Take` or `Versuch`, which are masculine too) |
| 5. `Aufnahme`, the recording, which the question does not touch | `account` `takesStay` (3), `fillTakes`, `clearPrintsHere` (3), `takesPhone` (2), `takesIpad` (2), `takesTablet` (2); `account-errors` `unreachable`; `app-notices` `takeSaving`; `delete-account` `staysLabel`; `storage` `barTakes`, `barTakesUnread`, `takes`, `takesUnread`, `clearTakesLabel`, `clearTakes` (2), `clearTakesFailed` |
| 6. `Fortschritt` | the tab: `shell` `progress`. The word in a sentence, which can stay whatever the tab is called: `keep` `titleProgress`, `everywhere`, `fact` (3); `device-link` `asking` |
| 7. Leap's three songs | none |
| 8. `Kraftfeld` | none |

If the tab became `Verlauf`: my files say `der Verlauf` for the history an account keeps, in `account` (`signedOutBody`, `promiseHistory`, `signOutText`, `fillLead`,
`fillFailedTitle`, `clearTakes`, `clearPrintsOnline`, `clearPrintsHere`), `delete-account` (`goesHistory`, `questionText`), `storage` `startFreshText`, `crash`
`resetLine` and `local-progress` `stayed`. The two would meet.

## 9. What came to `main` after my base

You said that these are yours to add. Drafts in the words of the other 53 files, not in the branch and not tested:

| Key | English | German |
| --- | --- | --- |
| `account` `promiseHistory` | Your practice history, kept online | Dein Verlauf, online gespeichert |
| `alley-three-doors` `subline` | Open tonight: Sing, Karaoke and Ear Lab. | Heute Abend offen: Singen, Karaoke und Ear Lab. (with `Ear\u00a0Lab`, as in `alley` `subline`) |
| `update-screen` `title` | Update Mercury Pitch | Aktualisiere Mercury Pitch |
| `update-screen` `text` (iPad and tablet alike) | Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone. | Version {version} funktioniert nicht mehr mit den Servern von Mercury Pitch. Deine Aufnahmen und Songs bleiben auf diesem Handy. |
| `update-screen` `open.appStore` | Open the App Store | App Store öffnen |
| `update-screen` `open.googlePlay` | Open Google Play | Google Play öffnen |
| `update-screen` `updateInStore` | Open the App Store and update Mercury Pitch there. | Öffne den App Store und aktualisiere Mercury Pitch dort. |

`Google Play öffnen` is 155.8 px of the button's 240 at 320 px. `Dein Verlauf, online gespeichert` is 226 px at 15 px.

## What I did not do

Nobody has seen these lines on a screen. The widths are measured in the app's font, slot by slot, from the notes over the budgets and, where
there is no budget, from the style sheets. What wants a walk first: the street on a first visit, upright and on its side; the welcome (Merc's
bubble with the longer lines); the sign-in sheet; Settings and its account at 390 and 360 px; the delete page; the TV chooser; the crash
screen's two buttons. No permission was denied, and nothing else kept me from finishing.
