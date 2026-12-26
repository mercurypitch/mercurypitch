# French, part 1 of 5: the app around its rooms

Done: all 58 files of the list are written, loaded and committed on `feat/native-v1-i18n-fr-1` (last commit `865386aa6`). Nothing is pushed.

Three things need a decision from you:

1. **The owner has to read three lines before the French ships.** The English module marks them LEGAL: they say that deleting the account does not
   cancel the subscription (`apps/mercurypitch/src/shell/settings/cloud-group.cloud.messages.ts:34`), and the website's page on
   deleting an account has to say them in the same words. In French they are:
   - If you subscribe to Mercury Pitch Cloud: `Si tu as un abonnement Mercury Pitch Cloud`
   - Deleting your account does not cancel it: `Si tu supprimes ton compte, l’abonnement continue`
   - Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. `Apple ou Google facture l’abonnement et continue de le facturer tant que tu ne l’as pas annulé chez eux. Annule donc l’abonnement avant de supprimer ton compte.`
2. **One English line promises something the app does not do.** The Legend "Amazing Grace: Pure Control" says "any key that suits your voice", and a
   Legend is never transposed (`apps/mercurypitch/src/shell/legend/legend-take.ts:8`). I left those words out in French, as Spanish and
   German do. The English, which the server sends, still has them. With them, the French would end `…, dans la tonalité qui te convient.`
3. **Two glossary rows I followed and would change**: `En cours d’utilisation` for the chip beside the microphone, and `Sans compte` as a title over a
   line about "ton compte" (section 5).

## 1. Commit, counts, tests

| Commit | |
| --- | --- |
| `3a35ffa3c` | feat(i18n): The welcome, the alley and the shell in French |
| `fc35ecbd2` | feat(i18n): Settings, the account and the TV in French |
| `2117d5dac` | feat(i18n): Song sync, blocking and the account's dialogs in French |
| `9c49afee4` | feat(i18n): The Legends, the server's answers and the notices in French |
| `a6ef1b5ad` | feat(i18n): Load the French of the app around its rooms |
| `865386aa6` | fix(i18n): Say "in the last hour" and "your internet connection" in French |

58 surfaces, 1,287 texts, 58 loaders, 4 budgets raised. Author and committer are aetheris007 on every commit, with no trailers.

The last lines of the two tests, run on the last commit:

```
src/lib/i18n/catalogs.test.ts                  Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts    Test Files  1 passed (1)   Tests  4 passed (4)
```

I checked that the first one reads the French: with a banned word put into one file for a moment, it failed and named the file and the word.

Not run, by the rules of the brief: the other tests, the typecheck, a build, a browser. No text has been seen on a screen. The widths come from a
small ruler of mine (`tools/width.py`) that sets the app's own Inter file with FreeType and HarfBuzz, since the brief's `measure.mjs` starts Chromium
and your message asked for no browsers. Of 14 widths the glossary gives, 13 came out within 0.1 px. The 14th, `Initiation` at 12 px, came out at 50.1
where the glossary has 54.3, so the glossary's number is the one I used for it.

Every text side by side is in `side-by-side.md`, next to this file.

`apps/mercurypitch/src/shell/settings/pseudo-row.messages.ts` (a test build's own words) has German and is on none of the five French lists. I left it
alone.

## 2. Money, deleting, time limits, the server

"3 devices" means that the iPad and the Android tablet have a sentence of their own, which differs from the phone's in the name of the device and
nothing else (checked by script). The plural form for millions, `{n} de chansons`, is left out here.

### Money, subscriptions, credits

| Key | English | French |
| --- | --- | --- |
| `cloud-group.seePlan` | See the plan | Voir l’abonnement |
| `cloud-group.manage` | Manage subscription | Gérer l’abonnement |
| `cloud-group.manageFailed` | The subscription page could not be opened. Try again in a moment. | La page de l’abonnement n’a pas pu s’ouvrir. Réessaie dans un instant. |
| `cloud-group.deleteTitle` | If you subscribe to Mercury Pitch Cloud | Si tu as un abonnement Mercury Pitch Cloud |
| `cloud-group.deleteLabel` | Deleting your account does not cancel it | Si tu supprimes ton compte, l’abonnement continue |
| `cloud-group.deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | Apple ou Google facture l’abonnement et continue de le facturer tant que tu ne l’as pas annulé chez eux. Annule donc l’abonnement avant de supprimer ton compte. |
| `keep-cloud.freeSong` | 1 free karaoke song every month | 1 chanson de karaoké gratuite chaque mois |
| `keep-cloud.freeSongEmail` | The free song is yours once your email is confirmed. | La chanson gratuite est à toi dès que ton adresse e-mail est confirmée. |
| `keep-cloud.gift` | Launch gift for new accounts: {songs} | Cadeau de lancement pour les nouveaux comptes : {songs} |
| `keep-cloud.giftUntil` | Launch gift for new accounts: {songs}, until {day} | Cadeau de lancement pour les nouveaux comptes : {songs}, jusqu’au {day} |
| `keep-cloud.giftSongs` `one` | {n} more song | {n} chanson de plus |
| `keep-cloud.giftSongs` `other` | {n} more songs | {n} chansons de plus |
| `delete-account.goesBoards` | Leaderboard entries and any unspent credits | Tes places dans les classements et tes crédits non utilisés |
| `device-link.asking` | {device} is asking to sign in to your account. It will have access to your library, your progress and your credits. | {device} demande à se connecter à ton compte. Cet appareil aura accès à ta bibliothèque, à tes progrès et à tes crédits. |
| `server-answers.deletion_held_for_refund` | Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through. | Le remboursement d’un pack de crédits annulé est encore en cours. Tu pourras supprimer ton compte dès que ce sera fait. |
| `server-answers.deletion_held_for_mail` | The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | L’e-mail confirmant l’annulation du pack de crédits n’est pas encore parti. Tu pourras supprimer ton compte juste après. |

### Deleting, clearing, starting fresh

| Key | English | French |
| --- | --- | --- |
| `settings.deleteAccount` | Delete account | Supprimer le compte |
| `about.accountDeletion` | Account deletion | Suppression du compte |
| `delete-account.lead` | Deleting cannot be undone. This is what happens. | Supprimer le compte est irréversible. Voici ce qui se passe. |
| `delete-account.goesTitle` | What goes | Ce qui est supprimé |
| `delete-account.goesAccount` | Your account, and each way of signing in to it | Ton compte et tous les moyens de t’y connecter |
| `delete-account.goesGuest` (3 devices) | The account saved online for this phone | Le compte gardé en ligne pour ce téléphone |
| `delete-account.goesHistory` | The history and voiceprints kept in it | L’historique et les empreintes vocales de ce compte |
| `delete-account.appleLabel` | Sign in with Apple stops for Mercury Pitch | « Se connecter avec Apple » ne fonctionne plus avec Mercury Pitch |
| `delete-account.appleSub` | Apple is told to forget the link. | Mercury Pitch demande à Apple d’oublier ce lien. |
| `delete-account.staysTitle` (3 devices) | What stays on this phone | Ce qui reste sur ce téléphone |
| `delete-account.staysLabel` | Takes and practice kept here | Tes enregistrements et tes séances |
| `delete-account.staysSub` (3 devices) | They stay, under a new identity for this phone. | Ils restent, sous un nouvel identifiant pour ce téléphone. |
| `delete-account.elsewhere` | No app to hand? The same button is in Settings at mercurypitch.com, once you sign in. | Tu n’as pas l’app sous la main ? Connecte-toi sur mercurypitch.com : le même bouton se trouve dans les réglages. |
| `delete-account.button` | Delete account | Supprimer le compte |
| `delete-account.deleting` | Deleting… | Suppression… |
| `delete-account.failed` | Could not delete account | Le compte n’a pas pu être supprimé |
| `delete-account.questionTitle` | Delete your account? | Supprimer le compte ? |
| `delete-account.questionText` | This cannot be undone. Your account and the history kept in it are erased. | Cette action est irréversible. Ton compte et l’historique qu’il contient seront supprimés. |
| `delete-account.questionConfirm` | Delete | Supprimer |
| `delete-account.deleted` (3 devices) | Your account is deleted. Practice on this phone stays here. | Ton compte est supprimé. Tes séances sur ce téléphone restent ici. |
| `account-errors.deleteFailed` | Could not delete account ({status}) | Le compte n’a pas pu être supprimé ({status}) |
| `server-answers.deletion_unavailable` | Account deletion temporarily unavailable | La suppression du compte est indisponible pour le moment |
| `account.clearTakes` (3 devices) | They are only on this phone, so they cannot come back. Your history and voiceprints stay. | Ce que tu effaces n’existe que sur ce téléphone et ne pourra pas être récupéré. Ton historique et tes empreintes vocales restent. |
| `account.clearPrintsAccount` (3 devices) | The copies on this phone go. Your account keeps the ones it holds. | Les copies sur ce téléphone seront effacées. Ton compte garde celles qu’il contient. |
| `account.clearPrintsOnline` (3 devices) | The copies on this phone go. Copies saved online with your history stay. | Les copies sur ce téléphone seront effacées. Les copies gardées en ligne avec ton historique restent. |
| `account.clearPrintsHere` (3 devices) | They are only on this phone, so they cannot come back. Your history and takes stay. | Ce que tu effaces n’existe que sur ce téléphone et ne pourra pas être récupéré. Ton historique et tes enregistrements restent. |
| `storage.clearTakesLabel` | Clear takes | Effacer les enregistrements |
| `storage.clearTakes` `one` | Clear {n} take? | Effacer {n} enregistrement ? |
| `storage.clearTakes` `other` | Clear {n} takes? | Effacer {n} enregistrements ? |
| `storage.clearTakesFailed` | Could not clear the takes. They are all still here. | Les enregistrements n’ont pas pu être effacés. Ils sont tous encore là. |
| `storage.clearVoiceprintsLabel` | Clear voiceprints | Effacer les empreintes vocales |
| `storage.clearVoiceprints` `one` | Clear {n} voiceprint? | Effacer {n} empreinte vocale ? |
| `storage.clearVoiceprints` `other` | Clear {n} voiceprints? | Effacer {n} empreintes vocales ? |
| `storage.removeSongsLabel` | Remove imported songs | Supprimer les chansons importées |
| `storage.removeSongs` `one` | Remove {n} imported song? | Supprimer {n} chanson importée ? |
| `storage.removeSongs` `other` | Remove {n} imported songs? | Supprimer {n} chansons importées ? |
| `storage.removeSongsText` (3 devices) | Their voice and music leave this phone. The originals are still in Files, and the example songs stay. | La voix et la musique seront supprimées de ce téléphone. L’original de chaque chanson est toujours dans l’app « Fichiers », et les chansons d’exemple restent. |
| `storage.songsStuckPhone` `one` | {n} song could not be removed. It is still on this phone. | {n} chanson n’a pas pu être supprimée. Elle est toujours sur ce téléphone. |
| `storage.songsStuckPhone` `other` | {n} songs could not be removed. They are still on this phone. | {n} chansons n’ont pas pu être supprimées. Elles sont toujours sur ce téléphone. |
| `storage.songsStuckIPad` `one` | {n} song could not be removed. It is still on this iPad. | {n} chanson n’a pas pu être supprimée. Elle est toujours sur cet iPad. |
| `storage.songsStuckIPad` `other` | {n} songs could not be removed. They are still on this iPad. | {n} chansons n’ont pas pu être supprimées. Elles sont toujours sur cet iPad. |
| `storage.songsStuckTablet` `one` | {n} song could not be removed. It is still on this tablet. | {n} chanson n’a pas pu être supprimée. Elle est toujours sur cette tablette. |
| `storage.songsStuckTablet` `other` | {n} songs could not be removed. They are still on this tablet. | {n} chansons n’ont pas pu être supprimées. Elles sont toujours sur cette tablette. |
| `storage.examplesNote` | The example songs are not counted here: they are part of the app, like its rooms' pictures. | Les chansons d’exemple ne sont pas comptées ici : elles font partie de l’app, comme les photos de ses salles. |
| `storage.cachedRooms` | Cached rooms | Salles gardées |
| `storage.cachedRoomsLine` | None yet: every room ships with the app | Aucune pour l’instant : toutes les salles sont incluses dans l’app |
| `storage.clearCachedRoomsLabel` | Clear cached rooms | Effacer les salles gardées |
| `storage.clear` | Clear | Effacer |
| `storage.remove` | Remove | Effacer |
| `storage.startFresh` | Start fresh | Repartir de zéro |
| `storage.startFreshLine` (3 devices) | A new identity for this phone | Un nouvel identifiant pour ce téléphone |
| `storage.startFreshTitle` (3 devices) | Start fresh on this phone? | Repartir de zéro sur ce téléphone ? |
| `storage.startFreshText` (3 devices) | This phone gets a new identity. The history made under the old one cannot be reached from this phone again. | Ce téléphone reçoit un nouvel identifiant. L’historique lié à l’ancien ne sera plus accessible depuis ce téléphone. |
| `storage.startFreshYes` | Start fresh | Repartir de zéro |
| `settings-cloud.examplesStay` | The example songs are part of the app and stay. | Les chansons d’exemple font partie de l’app et restent. |
| `crash.reset` | Reset App Data | Effacer les données |
| `crash.resetLine` | This clears your settings, melodies and practice history on this device. Karaoke songs and your sign-in stay. | Cela efface tes réglages, tes mélodies et l’historique de tes séances sur cet appareil. Tes chansons de karaoké restent, et ton compte reste actif ici. |
| `crash.resetCancel` | Cancel | Annuler |
| `crash.logClearTip` | Discard every message | Effacer tous les messages |
| `crash.logClear` | Clear | Effacer |
| `confirm-dialog.cancel` | Cancel | Annuler |
| `confirm-dialog.delete` | Delete | Supprimer |
| `confirm-dialog.typePhrase` | Type {phrase} to confirm | Saisis {phrase} pour confirmer |
| `local-progress.title` | Your earlier practice stayed here | Tes séances d’avant sont restées ici |
| `local-progress.stayed` `one` | This account was created on another device, so it starts with its own history. The {progress} you did here is still on this device, and still on screen. | Ce compte a été créé sur un autre appareil : il commence donc avec son propre historique. Ce que tu as fait ici est toujours sur cet appareil et toujours visible : {progress}. |
| `local-progress.stayed` `more` | This account was created on another device, so it starts with its own history. The {progress} you did here are still on this device, and still on screen. | Ce compte a été créé sur un autre appareil : il commence donc avec son propre historique. Ce que tu as fait ici est toujours sur cet appareil et toujours visible : {progress}. |
| `local-progress.sessions` `one` | {n} practice session | {n} séance |
| `local-progress.sessions` `other` | {n} practice sessions | {n} séances |
| `local-progress.days` `one` | {n} day of The Ascent | {n} jour d’« Ascension » |
| `local-progress.days` `other` | {n} days of The Ascent | {n} jours d’« Ascension » |
| `local-progress.both` | {sessions} and {days} | {sessions} et {days} |
| `local-progress.nothing` | your practice so far | tout ce que tu as travaillé jusqu’ici |
| `local-progress.record` | What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you. | Ce qui commence à vide, ce sont les progrès de ce compte : ta série, tes badges, tes succès et ton calendrier d’entraînement ont été gardés ici, avant ta connexion. |
| `local-progress.nothingDeleted` | Nothing was deleted. Sign out and it is all back, exactly as it was. | Rien n’a été supprimé. Déconnecte-toi, et tout revient exactement comme avant. |
| `local-progress.byHand` | Moving it onto your account is something we still do by hand. Send us a note and we will take care of it. | Nous faisons encore ce transfert vers ton compte à la main. Écris-nous, et nous nous en occupons. |
| `local-progress.ok` | Got it | Compris |
| `local-progress.ask` | Ask us to move it | Demander le transfert |
| `shell.keepTitle` | Keep this take? | Garder cette prise ? |
| `shell.keepWhere` (3 devices) | Keep stores it on this phone. | Si tu la gardes, elle reste sur ce téléphone. |
| `shell.discard` | Discard | Ne pas garder |
| `shell.keep` | Keep | Garder |
| `tv.forget` | Forget | Retirer |
| `tv.forgetTv` | Forget {tv} | Retirer « {tv} » |
| `sync-devices.clearFinished` | Clear finished | Retirer les terminées |
| `sync-reason.notRolledBack` | The failed import could not be completely rolled back. | L’importation n’est pas allée au bout, et une partie de ce qui avait été gardé n’a pas pu être effacée. |

### Time limits

| Key | English | French |
| --- | --- | --- |
| `sign-in.codeSent` | A six-digit code is on its way to {email}. It expires in 10 minutes. | Un code à six chiffres est en route vers {email}. Il expire dans 10 minutes. |
| `sign-in.codeResent` | Another code is on its way. | Un autre code est en route. |
| `sign-in.codeStillNothing` | Still nothing? Check the address and your spam folder, or try again in an hour. | Toujours rien ? Vérifie l’adresse et regarde dans tes spams, ou réessaie dans une heure. |
| `reset-password.invalid` | This reset link is invalid or has expired. Links last 2 hours and can be used once. | Ce lien n’est pas valide ou a expiré. Un lien dure 2 heures et ne sert qu’une fois. |
| `reset-password.sentText` | If an account exists for {email}, a reset link is on its way. The link expires in 2 hours. | Si un compte existe pour {email}, un lien est en route. Il expire dans 2 heures. |
| `reset-password.doneText` | For safety, every signed-in session was signed out. Sign in with your new password to pick up where you left off. | Par sécurité, tous les appareils ont été déconnectés de ton compte. Connecte-toi avec ton nouveau mot de passe pour reprendre là où tu en étais. |
| `server-answers.too_many_requests` `one` | Too many requests. Retry after {n} seconds. | Trop de demandes. Réessaie dans {n} seconde. |
| `server-answers.too_many_requests` `other` | Too many requests. Retry after {n} seconds. | Trop de demandes. Réessaie dans {n} secondes. |
| `server-answers.too_many_attempts` `one` | Too many attempts. Try again in {n} seconds. | Trop d’essais. Réessaie dans {n} seconde. |
| `server-answers.too_many_attempts` `other` | Too many attempts. Try again in {n} seconds. | Trop d’essais. Réessaie dans {n} secondes. |
| `server-answers.email_code_invalid` | That code is not valid or has expired | Ce code n’est pas valide ou a expiré |
| `server-answers.two_factor_expired` | That sign-in expired. Enter your password again. | Cette connexion a expiré. Saisis à nouveau ton mot de passe. |
| `server-answers.test_account_inactive` `expired` | Testing account expired | Le compte de test a expiré |
| `server-answers.test_account_inactive` `revoked` | Testing account revoked | Le compte de test a été fermé |
| `server-answers.signed_out` | Unauthorized | Ta connexion a expiré. Connecte-toi à nouveau. |
| `account-errors.sessionEnded` | Your session has expired. Sign in again to see everything kept in your account. | Ta connexion a expiré. Connecte-toi à nouveau pour retrouver tout ton compte. |
| `verify-email.expired` | That confirmation link has expired. Use Resend to get a fresh one | Ce lien de confirmation a expiré. Appuie sur « Renvoyer le lien » pour en recevoir un nouveau |
| `verify-email.invalid` | That confirmation link is no longer valid | Ce lien de confirmation n’est plus valide |
| `device-link.used` | That code has already been used. Ask the other device for a new one. | Ce code a déjà servi. Demandes-en un nouveau sur l’autre appareil. |
| `device-link.expired` | That code has expired. Ask the other device for a new one. | Ce code a expiré. Demandes-en un nouveau sur l’autre appareil. |
| `singer-sheet.reportLine` | Tell us what is wrong. We read every report within a day. | Dis-nous ce qui ne va pas. Nous lisons chaque signalement dans les 24 heures. |
| `singer-sheet.sent` | Thanks. We read every report within a day. | Merci. Nous lisons chaque signalement dans les 24 heures. |
| `singer-sheet.already` | Your earlier report on this is still open, so nothing new was sent. We read every report within a day. | Ton signalement précédent à ce sujet est encore ouvert : rien de nouveau n’a été envoyé. Nous lisons chaque signalement dans les 24 heures. |
| `singer-sheet.busy` `report` | You have sent a lot of reports in the last hour. Try again later. | Tu as envoyé beaucoup de signalements au cours de la dernière heure. Réessaie plus tard. |
| `singer-sheet.busy` `block` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | Tu as bloqué ou débloqué beaucoup de personnes au cours de la dernière heure. Réessaie plus tard. |
| `blocked-list.unblockBusy` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | Tu as bloqué ou débloqué beaucoup de personnes au cours de la dernière heure. Réessaie plus tard. |
| `sync-reason.idleStopped` | The sync session closed after 10 minutes with nothing moving. | La synchronisation s’est arrêtée après 10 minutes sans transfert. |
| `sync-reason.notBack` | The other device has not come back. It is still welcome on the same code. | L’autre appareil n’est pas revenu. Le même code marche toujours. |
| `sync-devices.preparing` | Being prepared. This can take a minute | En préparation. Cela peut prendre une minute |
| `onboarding-skip-ask.body` | About 20 seconds of singing gets you your range, your voiceprint and your voice twin. | Chante environ 20 secondes et tu auras ta tessiture, ton empreinte vocale et ta voix jumelle. |
| `keep.findRange` | Find your range first. About 20 seconds. | Trouver d’abord ma tessiture. Environ 20 secondes. |

### The server, the network, an answer that did not come

| Key | English | French |
| --- | --- | --- |
| `alley.offline` | You're offline. You can still sing. Signing in waits for a connection. | Tu es hors ligne, mais tu peux chanter. Pour te connecter à ton compte, il faudra du réseau. |
| `account-errors.noAnswer` | Couldn't reach Mercury Pitch's servers. Check your connection and try again. | Mercury Pitch ne répond pas. Vérifie ta connexion internet et réessaie. |
| `account-errors.unreachable` | Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update. | Mercury Pitch est injoignable depuis ce réseau. Cet appareil garde ce que tu enregistres, mais ta série n’avance pas. |
| `account-errors.suspended` | This account is suspended. Contact support if you believe this is a mistake. | Ce compte est suspendu. Si tu penses que c’est une erreur, écris-nous. |
| `account-errors.notSignedIn` | Not signed in | Aucun compte connecté |
| `account-errors.signInFailed` | Sign-in failed ({status}) | La connexion n’a pas abouti ({status}) |
| `account-errors.codeNotSent` | Could not send a code | Le code n’a pas pu être envoyé |
| `account-errors.codeNotValid` | That code is not valid | Ce code n’est pas valide |
| `account-errors.codeNotMatched` | That code did not match | Ce code ne correspond pas |
| `account-errors.resendFailed` | Resend failed ({status}) | L’e-mail n’a pas pu être renvoyé ({status}) |
| `account-errors.resetNotSent` | Could not send the reset email ({status}) | Le lien n’a pas pu être envoyé ({status}) |
| `account-errors.resetFailed` | Could not reset the password ({status}) | Le mot de passe n’a pas pu être modifié ({status}) |
| `account-errors.nameNotAllowed` | That name uses a word we don't allow. Try another. | Ce nom contient un mot qui n’est pas accepté. Choisis-en un autre. |
| `account-errors.deviceNotSignedOut` | Could not sign that device out | Cet appareil n’a pas pu être déconnecté |
| `account-errors.newsNotOn` | Could not turn product updates on | Les nouveautés par e-mail n’ont pas pu être activées |
| `account-errors.newsNotOff` | Could not turn product updates off | Les nouveautés par e-mail n’ont pas pu être désactivées |
| `server-answers.credentials_invalid` | Invalid email or password | Adresse e-mail ou mot de passe incorrect |
| `server-answers.email_invalid` | Valid email required | Saisis une adresse e-mail valide |
| `server-answers.email_reserved` | Email address is reserved | Cette adresse e-mail est réservée |
| `server-answers.captcha_failed` | CAPTCHA verification failed. Please try again. | Le CAPTCHA n’a pas abouti. Réessaie. |
| `server-answers.two_factor_unavailable` | Two-factor authentication is unavailable in this environment | La connexion en deux étapes est indisponible pour le moment |
| `server-answers.two_factor_code_invalid` | That code did not match. Check the app and try again. | Ce code ne correspond pas. Ouvre ton app d’authentification et réessaie. |
| `server-answers.account_suspended` | This account is suspended. | Ce compte est suspendu. |
| `server-answers.account_missing` | User not found | Ce compte n’existe plus |
| `server-answers.email_missing` | No email on this account | Ce compte n’a pas d’adresse e-mail |
| `server-answers.email_unavailable` | Email sending is not configured | L’envoi d’e-mails est indisponible pour le moment |
| `account.offlineTitle` | Could not reach your account just now. | Ton compte est injoignable pour l’instant. |
| `account.offlineBody` (3 devices) | You are still signed in on this phone; your practice here is safe. | Il est toujours actif sur ce téléphone, et tes séances ici sont à l’abri. |
| `account.fillFailedTitle` | Could not load your account's history just now. | L’historique de ton compte n’a pas pu être chargé. |
| `account.fillFailedBody` (3 devices) | What this phone kept is still here. | Ce que ce téléphone a gardé est toujours là. |
| `account.boardsNotSaved` | Could not save that. Try again. | Ce choix n’a pas pu être enregistré. Réessaie. |
| `sign-in.offlineTitle` | Mercury Pitch could not reach your account. | Mercury Pitch n’a pas pu accéder à ton compte. |
| `sign-in.offlineBody` (3 devices) | Check the connection and try again. You are still practicing on this phone. | Vérifie ta connexion internet et réessaie. Tu peux continuer à t’entraîner sur ce téléphone. |
| `sign-in.unavailable` (3 devices) | {provider} sign-in is not available on this phone. Choose another way. | La connexion avec {provider} n’est pas disponible sur ce téléphone. Choisis un autre moyen. |
| `sign-in.invalidToken` | Mercury Pitch could not finish signing in with {provider}. Try again, or choose another way. | Mercury Pitch n’a pas pu terminer la connexion avec {provider}. Réessaie ou choisis un autre moyen. |
| `app-notices.runNotSaved` | Your run was scored, but it could not be saved to your account. Check your connection and try another run. | Ta séance a un score, mais n’a pas pu être gardée dans ton compte. Vérifie ta connexion internet et fais une autre séance. |
| `app-notices.melodiesFull` | There is no room left: recent melody changes could not be saved. Free up space to keep your edits. | Le stockage est plein : les derniers changements de tes mélodies n’ont pas été gardés. Libère de l’espace pour les garder. |
| `app-notices.melodiesNotSaved` | Could not save melody changes on this device. | Les changements de tes mélodies n’ont pas pu être gardés sur cet appareil. |
| `app-notices.songNotSaved` | There is no room left to save this song. You can play it now, but it will be gone the next time you open Mercury Pitch. | Pas assez de place pour garder ce morceau. Tu peux le jouer maintenant, mais il aura disparu quand tu rouvriras l’app. |
| `app-notices.takeSaving` | Please wait while this take finishes saving on this device. | Un instant : l’enregistrement n’est pas encore gardé sur cet appareil. |
| `devices.failedLead` | Could not load your devices. | Tes appareils n’ont pas pu être chargés. |
| `devices.failedRest` | Check the connection and try again. | Vérifie ta connexion internet et réessaie. |
| `device-link.offline` | Could not reach Mercury Pitch. Check your connection and try again. | Mercury Pitch ne répond pas. Vérifie ta connexion internet et réessaie. |
| `blocked-list.failedTitle` | Could not load the singers you blocked. | La liste des personnes bloquées n’a pas pu être chargée. |
| `blocked-list.server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch ne répond pas en ce moment. Réessaie dans un instant. |
| `blocked-list.failed` | Check the connection and try again. | Vérifie ta connexion internet et réessaie. |
| `blocked-list.unblockServer` | Could not unblock {name}. Mercury Pitch could not answer just now. Try again in a moment. | Impossible de débloquer {name}. Mercury Pitch ne répond pas en ce moment. Réessaie dans un instant. |
| `blocked-list.unblockFailed` | Could not unblock {name}. Check the connection and try again. | Impossible de débloquer {name}. Vérifie ta connexion internet et réessaie. |
| `blocked-list.refusedTitle` | Sign in again | Connecte-toi à nouveau |
| `blocked-list.refused` | This device is no longer signed in to your account. Sign in again to see whom you blocked. | Cet appareil n’est plus connecté à ton compte. Connecte-toi à nouveau pour voir qui tu as bloqué. |
| `blocked-list.suspendedTitle` | This account is suspended | Ce compte est suspendu |
| `blocked-list.suspended` | A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form. | Avec un compte suspendu, tu ne peux ni voir ni modifier ta liste de personnes bloquées. Si tu penses que c’est une erreur, écris-nous par le formulaire de contact. |
| `singer-sheet.unreachable` | Could not reach Mercury Pitch. Check the connection and try again. | Mercury Pitch ne répond pas. Vérifie ta connexion internet et réessaie. |
| `singer-sheet.server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch ne répond pas en ce moment. Réessaie dans un instant. |
| `singer-sheet.failedTitle` `report` | Could not send the report | Le signalement n’a pas pu être envoyé |
| `singer-sheet.failedTitle` `block` | Could not block {name} | Impossible de bloquer {name} |
| `singer-sheet.refusedTitle` | Sign in again | Connecte-toi à nouveau |
| `singer-sheet.refused` | This device is no longer signed in to your account. Sign in again to report or block. | Cet appareil n’est plus connecté à ton compte. Connecte-toi à nouveau pour signaler ou bloquer. |
| `singer-sheet.suspendedTitle` | This account is suspended | Ce compte est suspendu |
| `singer-sheet.suspended` | A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form. | Un compte suspendu ne peut ni signaler ni bloquer. Si tu penses que c’est une erreur, écris-nous par le formulaire de contact. |
| `singer-sheet.invalid` | Part of this report could not be sent. Check it and try again. | Une partie de ce signalement n’a pas pu être envoyée. Vérifie-le et réessaie. |
| `turnstile.unsupported` | This browser can't run the security check. Try another browser. | Ce navigateur ne peut pas lancer la vérification de sécurité. Essaie avec un autre. |
| `turnstile.failed` | The security check didn't go through. Close this and try again. | La vérification de sécurité n’a pas abouti. Ferme cette fenêtre et réessaie. |
| `turnstile.unavailable` | The verification widget could not load. An ad blocker or a strict network can cause this. Signing in may still fail until it is allowed. | La vérification de sécurité n’a pas pu être chargée. Un bloqueur de publicités ou un réseau très filtré peut en être la cause. Tant qu’elle est bloquée, la connexion à ton compte peut ne pas aboutir. |
| `verify-email.resendFailed` | Could not resend the email | L’e-mail n’a pas pu être renvoyé |
| `sync-devices.previewBuild` | This is a preview build without the room server, so devices cannot find each other here. Device sync works on the real app, where both devices are on the same Wi-Fi. | Cette version de test n’a pas le serveur qui relie les appareils : ils ne peuvent donc pas se trouver ici. La synchronisation marche dans la vraie app, quand les deux appareils sont sur le même Wi-Fi. |
| `sync-devices.closing` | Closing this window stops nothing: the transfer keeps going behind a small chip in the corner, and the devices stay connected. | Tu peux fermer cette fenêtre : le transfert continue, avec un petit indicateur dans le coin de l’écran, et les appareils restent reliés. |
| `sync-reason.relayed` | These devices could only reach each other through a relay, and songs are too big to send that way. Put both on the same Wi-Fi and try again. | Ces appareils ne communiquent que par un serveur relais, et les chansons sont trop lourdes pour passer par là. Mets les deux appareils sur le même Wi-Fi et réessaie. |
| `sync-reason.couldNotOpen` | Could not open a sync session. Check your connection and try again. | La synchronisation n’a pas pu démarrer. Vérifie ta connexion et réessaie. |
| `sync-reason.noAnswer` | No answer for that code. Check it on the other device, then try again. | Aucun appareil ne répond à ce code. Vérifie-le sur l’autre appareil, puis réessaie. |
| `sync-reason.nobodyJoined` | No device joined with that code. Check the code on the other device, and that both are on the same Wi-Fi, then try again. | Aucun appareil ne s’est relié avec ce code. Vérifie que le code est le même sur l’autre appareil et que les deux sont sur le même Wi-Fi, puis réessaie. |
| `update-screen.text` (3 devices) | Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone. | La version {version} ne fonctionne plus avec les serveurs de Mercury Pitch. Tes enregistrements et tes chansons restent sur ce téléphone. |

### What is kept, where, and what a singer agrees to

| Key | English | French |
| --- | --- | --- |
| `account.noAccountBody` (3 devices) | Everything you practice is kept on this phone. | Toutes tes séances sont gardées sur ce téléphone. |
| `account.signedOutBody` (3 devices) | Your account's history shows again when you sign in. Everything you practice is kept on this phone. | Tu retrouveras l’historique de ton compte en te connectant. Toutes tes séances sont gardées sur ce téléphone. |
| `account.takesStay` (3 devices) | Takes stay on this phone. | Tes enregistrements restent sur ce téléphone. |
| `account.fillLead` (3 devices) | Your account's history is on this phone now: | L’historique de ton compte est maintenant sur ce téléphone : |
| `account.fillNone` | no runs or voiceprints yet. | pas encore de séance ni d’empreinte vocale. |
| `account.fillTakes` | Takes stay on the device that kept them. | Les enregistrements restent sur l’appareil qui les a gardés. |
| `account.promiseHistory` | Your practice history, kept online | L’historique de tes séances, gardé en ligne |
| `account.promiseNext` (3 devices) | On your next phone, and on the web | Sur ton prochain téléphone et sur le web |
| `account.promiseLost` (3 devices) | Still yours if this phone is lost | Toujours à toi si tu perds ce téléphone |
| `account.signOutTitle` | Sign out? | Se déconnecter ? |
| `account.signOutText` (3 devices) | Your practice stays on this phone. Sign in again any time to see your account's history. | Tes séances restent sur ce téléphone. Tu peux te reconnecter quand tu veux pour retrouver l’historique de ton compte. |
| `account.signOutConfirm` | Sign out | Se déconnecter |
| `account.nameHint` | Shown on leaderboards and shared content. | Affiché dans les classements et sur ce que tu partages. |
| `account.boards` | Show my name on public boards | Afficher mon nom en public |
| `account.boardsSub` | Leagues, Legends and the leaderboard | Dans les ligues, sur Legend et au classement |
| `account.boardsOn` | Your name shows on public boards | Ton nom apparaît dans les classements publics |
| `account.boardsOff` | Your name is off every public board, past podiums too | Ton nom n’apparaît plus dans aucun classement public, ni sur les anciens podiums |
| `account.news` | Product news by email | Nouveautés par e-mail |
| `account.newsOn` | You will hear from us when something big ships | Tu recevras un e-mail à chaque grande nouveauté |
| `account.newsOff` | You are off the product news list | Tu ne reçois plus les nouveautés par e-mail |
| `account.relayNote` | Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android. | Ton adresse privée d’Apple. Note-la bien : sur le web ou sur Android, elle te permet de te connecter avec un code reçu par e-mail. |
| `account.takesPhone` `one` | {n} take, only on this phone | {n} enregistrement, sur ce téléphone seulement |
| `account.takesPhone` `other` | {n} takes, only on this phone | {n} enregistrements, sur ce téléphone seulement |
| `account.takesIpad` `one` | {n} take, only on this iPad | {n} enregistrement, sur cet iPad seulement |
| `account.takesIpad` `other` | {n} takes, only on this iPad | {n} enregistrements, sur cet iPad seulement |
| `account.takesTablet` `one` | {n} take, only on this tablet | {n} enregistrement, sur cette tablette seulement |
| `account.takesTablet` `other` | {n} takes, only on this tablet | {n} enregistrements, sur cette tablette seulement |
| `keep.titleVoiceprint` | Keep your voiceprint | Garder mon empreinte vocale |
| `keep.titleProgress` | Save your progress | Garder mes progrès |
| `keep.fact` (3 devices) | Without an account, only this phone can open it. | Sans compte, tu ne vois tes progrès que sur ce téléphone. |
| `keep.everywhere` | Your progress on every phone and the web | Tes progrès sur tous tes appareils et sur le web |
| `voiceprint-ask.title` `one` | Keep this voiceprint on your account? | Garder cette empreinte vocale dans ton compte ? |
| `voiceprint-ask.title` `more` | Keep these voiceprints on your account? | Garder ces empreintes vocales dans ton compte ? |
| `voiceprint-ask.bodyOne` (3 devices) | A voiceprint made on this phone before signing in is not part of this account yet. | Une empreinte vocale faite sur ce téléphone avant la connexion n’est pas encore dans ce compte. |
| `voiceprint-ask.bodyPhone` `one` | {n} voiceprints made on this phone before signing in are not part of this account yet. | {n} empreinte vocale faite sur ce téléphone avant la connexion n’est pas encore dans ce compte. |
| `voiceprint-ask.bodyPhone` `other` | {n} voiceprints made on this phone before signing in are not part of this account yet. | {n} empreintes vocales faites sur ce téléphone avant la connexion ne sont pas encore dans ce compte. |
| `voiceprint-ask.bodyIpad` `one` | {n} voiceprints made on this iPad before signing in are not part of this account yet. | {n} empreinte vocale faite sur cet iPad avant la connexion n’est pas encore dans ce compte. |
| `voiceprint-ask.bodyIpad` `other` | {n} voiceprints made on this iPad before signing in are not part of this account yet. | {n} empreintes vocales faites sur cet iPad avant la connexion ne sont pas encore dans ce compte. |
| `voiceprint-ask.bodyTablet` `one` | {n} voiceprints made on this tablet before signing in are not part of this account yet. | {n} empreinte vocale faite sur cette tablette avant la connexion n’est pas encore dans ce compte. |
| `voiceprint-ask.bodyTablet` `other` | {n} voiceprints made on this tablet before signing in are not part of this account yet. | {n} empreintes vocales faites sur cette tablette avant la connexion ne sont pas encore dans ce compte. |
| `voiceprint-ask.keep` | Keep on this account | Garder dans ce compte |
| `voiceprint-ask.keptOne` | Voiceprint saved to your account. | Empreinte vocale gardée dans ton compte. |
| `voiceprint-ask.kept` `one` | {n} voiceprints saved to your account. | {n} empreinte vocale gardée dans ton compte. |
| `voiceprint-ask.kept` `other` | {n} voiceprints saved to your account. | {n} empreintes vocales gardées dans ton compte. |
| `onboarding.voicePromise` (3 devices) | Your voice stays on this phone. | Ta voix reste sur ce téléphone. |
| `settings.usageCounts` | Share anonymous counts | Partager des chiffres anonymes |
| `settings.usageCountsLine` | Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice. | Les ouvertures de l’app, les créations de compte, les séances et les étapes que tu atteins sont comptées, sous un identifiant aléatoire. Jamais ton nom ni ta voix. |
| `settings.privacyLine` | Only you can hear you. | Personne d’autre ne t’entend. |
| `storage.kept` (3 devices) | Kept by Mercury Pitch on this phone | Ce que Mercury Pitch garde sur ce téléphone |
| `device-link.warn` | Only approve this if it is your device and you started this yourself, on a screen you can see right now. | Autorise cette connexion seulement si l’appareil est à toi et que la demande vient de toi, sur un écran que tu vois en ce moment. |
| `singer-sheet.blockLine` | You will not see each other's names or posts. | Cette personne ne verra plus ton nom ni tes publications, et tu ne verras plus les siens. |
| `singer-sheet.blockWords` | You will not see each other's names or posts. You can unblock them in Settings, Blocked singers. | Cette personne ne verra plus ton nom ni tes publications, et tu ne verras plus les siens. Tu peux la débloquer dans les réglages, sous « Personnes bloquées ». |
| `blocked-list.about` | You and a singer you blocked do not see each other's names or posts. Unblock them to see each other again. | Une personne que tu bloques ne voit ni ton nom ni tes publications, et tu ne vois pas les siens. Débloque-la pour que tout redevienne visible. |
| `sign-in.accept` | By continuing you accept the {terms} and the {privacy}. | En continuant, tu acceptes les {terms} et la {privacy} (textes en anglais). |
| `sign-in.terms` | Terms | conditions d’utilisation |
| `sign-in.privacy` | Privacy policy | politique de confidentialité |
| `sign-in.everywhere` (3 devices) | Use the same way on this phone, your next one and the web. | Connecte-toi toujours de la même façon : sur ce téléphone, sur le prochain et sur le web. |
| `sign-in.newHere` | New here? Any of these sets up your account as you sign in. | C’est ta première fois ici ? N’importe laquelle de ces options crée ton compte à la connexion. |
| `sign-in.emailCaption` | We send a six-digit code. New here? The code sets up your account; there is no password to make. | Nous t’envoyons un code à six chiffres. C’est ta première fois ici ? Le code crée ton compte, sans mot de passe à choisir. |
| `about.privacyPolicy` | Privacy policy | Confidentialité (en anglais) |
| `about.terms` | Terms of use | Conditions (en anglais) |

Where the French says something other than the English, on purpose:

- `server-answers.signed_out` ("Unauthorized"), `account_missing` ("User not found"), `two_factor_unavailable` ("in this environment") and
  `email_unavailable` ("not configured") say what these answers mean to a singer. The first is a row of the glossary. Spanish and German say the other
  three the same way.
- `sign-in.accept` adds `(textes en anglais)`, and `about.privacyPolicy` and `about.terms` add `(en anglais)`: the pages behind them are in English.
- `keep.fact` is the glossary's sentence: an account changes who can open the progress, not where it is kept.
- `sync-reason` says `l’appareil qui envoie` and `l’appareil qui reçoit` where the English says "this device": both devices read the same line.

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| | Key | English | French | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `alley.headline` | Pick a room. Make a sound. | Choisis ta salle. Fais-la vibrer. | `Choisis une salle. Fais-la résonner.` | A slogan, and the first line anyone reads. `Fais-la vibrer` is about the room and the feeling at once, and leaves out the plain "make a sound". |
| 2 | `alley.offline` | You're offline. You can still sing. Signing in waits for a connection. | Tu es hors ligne, mais tu peux chanter. Pour te connecter à ton compte, il faudra du réseau. | `… Pour ton compte, il faudra du réseau.` | `se connecter` is both signing in and going online, so the line has to say `à ton compte`. It takes 3 rows on a wide phone and 4 on the narrowest, as the German does. |
| 3 | `onboarding.slideDown` | Start near your speaking voice. Glide down while it's easy. | Commence près de ta voix parlée. Fais-la glisser vers le bas sans forcer. | `tant que c’est facile` | `sans forcer` is what a French singing teacher says for "while it's easy", and tells the singer how, where the English tells them when to stop. `slideUp` has the same words. |
| 4 | `cloud-group.deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | Apple ou Google facture l’abonnement et continue de le facturer tant que tu ne l’as pas annulé chez eux. Annule donc l’abonnement avant de supprimer ton compte. | `auprès d’eux` for `chez eux` | One of the three LEGAL lines. `chez eux` is how one speaks, `auprès d’eux` how a contract does. "It" is `l’abonnement` twice, since the account stands beside it. |
| 5 | `account.signedOutTitle` | Signed out | Sans compte | `Aucun compte connecté` | The glossary's word for the state. Here it is a title, and the line under it says `Tu retrouveras l’historique de ton compte en te connectant`: "no account", then "your account". My choice would be the other one, which `account-errors.notSignedIn` has already. |
| 6 | `legends.The Long Calm` | The Long Calm | Un long souffle | `Le grand calme` | A poster title, free by the translator's note. So are `D’un bout à l’autre` (The Full Sweep), `D’un seul trait` (The Run), `Les vieilles amitiés`, `En eaux profondes` and `La nuit suspendue`. In the lines, `s’ouvre, presque immobile` stands for "opens on stillness", `la note que le public attend d’un ténor` for "the tenor money note", and `(« Ce n’est qu’un au revoir » en français)` is added after Auld Lang Syne, which France sings as a goodbye. |
| 7 | `sync-session.notReceived` | “{title}” did not arrive intact: {why} | Chanson non reçue : « {title} ». {why} | `Chanson mal reçue : …` | `mal reçue` says "not intact" but also "badly received by the public". `notSent` is `Chanson non transférée : …`. |
| 8 | `sign-in.accept` | By continuing you accept the {terms} and the {privacy}. | En continuant, tu acceptes les {terms} et la {privacy} (textes en anglais). | without `(textes en anglais)` | The two pages open in English. The glossary says so on the rows of About, and I say it here too, where the singer agrees to them. |
| 9 | `microphone.refusedRest` | Mercury Pitch cannot hear you until it is allowed in the Settings app. | Mercury Pitch ne peut pas t’entendre tant que tu ne l’autorises pas dans les réglages de l’appareil. | `dans l’app Réglages`, `dans les paramètres` | An iPhone calls it Réglages, an Android phone Paramètres, and one text serves both (section 7). |
| 10 | `tv.connected` | {tv} is connected. Your phone stays the room and the microphone. | Télé reliée : {tv}. La salle et le micro restent sur ton téléphone. | `{tv} est reliée. …` | The name of the TV may be anything, so it stands after a colon. `tv.keepMirroring` says `mon écran` for all three devices. |
| 11 | `alley.singLine` | A live stage for your voice. | Ta voix sur scène, en direct. | `Une scène pour ta voix, en direct.` | Shorter to say, but a "live stage" is a place. |
| 12 | `alley.pianoLine` | Falling notes. Play along. | Les notes tombent. Joue-les. | `Joue avec elles.` | `Joue-les` is an order to play the notes; "along" is lost. |
| 13 | `onboarding.findRangeAgain` | Find my range again | Remesurer ma tessiture | `Refaire la mesure` | Beside `Partager` it takes two rows on a phone 360 px wide. |
| 14 | `onboarding.voiceType` | You're a baritone | Voix de baryton | `Tu as une voix de baryton` | A title. "Tu es baryton" would give the singer a gender (`basse`, `ténor`, `soprano`). |
| 15 | `settings.aboutApp` | About Mercury Pitch | À propos | `À propos de l’app` | The heading over it says `À propos` as well. The longer one fits, 124 px. |
| 16 | `settings.usageCounts` | Share anonymous counts | Partager des chiffres anonymes | `Chiffres anonymes` | 226.2 px where the row has 225 at 390 px: the label goes to a second line, which the row allows. |
| 17 | `settings.privacyLine` | Only you can hear you. | Personne d’autre ne t’entend. | `Tu es la seule personne à t’entendre.` | Word for word, `Toi seul`, the line would give the singer a gender. |
| 18 | `account.saving` | Saving… | Enregistrement… | `Un instant…` | In an app with a microphone, `Enregistrement…` can also be a recording under way. `reset-password.saving` is the same. |
| 19 | `account.offlineBody` | You are still signed in on this phone; your practice here is safe. | Il est toujours actif sur ce téléphone, et tes séances ici sont à l’abri. | `Ta connexion à ce compte reste active sur ce téléphone, …` | `Il` is the account of the title above it. The way round `connecté` is the glossary's. |
| 20 | `singer-more.moreAbout` | More about {name} | Options pour {name} | `Plus sur {name}` | Spoken by a screen reader. The button opens "report" and "block", which are no information about the person. |
| 21 | `singer-sheet.reportLine` | Tell us what is wrong. We read every report within a day. | Dis-nous ce qui ne va pas. Nous lisons chaque signalement dans les 24 heures. | `en moins d’un jour` | "within a day" is a promise with a time: `dans les 24 heures` is how French says it. Also in `sent` and `already`. |
| 22 | `language.matchPhone` | Match this phone ({language}) | Langue de ce téléphone ({language}) | `Comme ce téléphone ({language})` | The appearance has `Comme le téléphone`, but beside a language `Comme ce téléphone (français)` is not clear. |
| 23 | `licenses.creditBy` | {name} by {by}, {license}. | {name} par {by}, {license}. | `de {by}` | `par` is Creative Commons' own French form, and never melts into a name. |
| 24 | `more.legendClosed` | No Legend is open right now | Aucune mélodie Legend en cours | `Aucune mélodie Legend en ce moment` | The other one is 240.4 px where the row has 240. |
| 25 | `sync-reason.sessionEnded` | The sync session ended. | La synchronisation a pris fin. | `La synchronisation est terminée.` | `terminée` reads as "it worked". |
| 26 | `server-answers.deletion_held_for_mail` | The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | L’e-mail confirmant l’annulation du pack de crédits n’est pas encore parti. Tu pourras supprimer ton compte juste après. | `… dès qu’il sera parti.` | The other one is 129 characters where 120 fit. |
| 27 | `more-community.nothing` | Nothing shared yet | Aucun partage pour l’instant | `Rien de partagé pour l’instant` | Both fit. The rows around it are nouns. |

## 4. Budgets raised

Each has its measured width in the note over `BUDGETS`.

| File | Key | From | To | Text | Width of the text, and of its place |
| --- | --- | --- | --- | --- | --- |
| `apps/mercurypitch/src/shell/screen-titles.messages.ts:110` | `lip-roll` | 13 | 16 | `Trille de lèvres` | 119.7 of 154.7 px in the bar of the room, beside its widest level, `Initiation` |
| `apps/mercurypitch/src/shell/settings/storage.messages.ts:176` | `startFreshYes` | 14 | 16 | `Repartir de zéro` | 131.0 of 139 px, which leaves 4 px on each side |
| `src/components/crash.messages.ts:116` | `time` | 4 | 5 | `Heure` | 39.3 px in capitals, where "Time" is 29.1. A French time has no AM or PM, so its row is shorter all the same |
| `src/components/sync/sync-devices.messages.ts:193` | `alreadyOut` | 23 | 25 | `Déjà sur l’autre appareil` | 138.4 of 144.4 px |

`crash.time`: the time itself comes from `toLocaleTimeString()`, which follows the region of the phone and not the language of the app. On a phone set to
a region with AM and PM, the French label may push those two letters onto a second line.

Not on one line, and harmless: `settings.usageCounts` at 390 px (226.2 of 225), `keep.titleVoiceprint` at 360 px (342.6 px), `onboarding.findRangeAgain` at
360 px. Each of these places wraps.

## 5. The glossary

### Rows to add

| English | French | Where | Why |
| --- | --- | --- | --- |
| Practice options | `Options d’entraînement` | `shell.practiceOptions` | the name of the gear |
| type, enter (a code, a password) | `saisir` | `sign-in`, `sync-devices`, `confirm-dialog` | `entrer` is for a room |
| in the background | `en arrière-plan` | `karaoke-settings` | the phone's own word |
| within a day | `dans les 24 heures` | `singer-sheet` | a promise with a time |
| in the last hour | `au cours de la dernière heure` | `singer-sheet`, `blocked-list` | `en une heure` is the time a thing takes |
| while it's easy | `sans forcer` | `onboarding` | as a singing teacher says it |
| invalid email or password | `Adresse e-mail ou mot de passe incorrect` | `server-answers` | what French sites say |
| sign out (another device) | `Déconnecter` | `devices.signOut` | `Se déconnecter` is oneself |
| a connection to wait for | `du réseau` | `alley.offline` | where `connexion` stands for signing in |
| a TV that is connected | `Télé reliée : {tv}` | `tv` | goes with `Relier` |
| no room left | `stockage plein`, `Pas assez de place` | `app-notices` |  |
| match this phone (the language) | `Langue de ce téléphone` | `language` | the appearance keeps `Comme le téléphone` |
| by (a credit) | `par` | `licenses` | Creative Commons' own form |
| did not arrive intact | `n’est pas arrivée intacte` | `sync-reason` | said of `la voix`, `la musique` |
| a song that did not arrive, did not go across | `Chanson non reçue`, `Chanson non transférée` | `sync-session` | the title follows, after a colon |
| the session ended (a sync) | `a pris fin` | `sync-reason` | `terminée` reads as "it worked" |
| try another run | `fais une autre séance` | `app-notices` |  |

Section 7 of the glossary could also say this about sung syllables: a word joiner goes behind the hyphen that closes one (`« acquain-` and then the no-break
space) as well as behind the one that opens one. Without it a line may break between the hyphen and the closing `»`.

### Rows I followed and think are wrong

- **In use: `En cours d’utilisation`** (`microphone.inUse`). The chip is 120.7 px wide where the English one is 34.7. By my count the name of the input keeps
  137 px of its row at 390 px and 107 at 360, and `iPhone Microphone` needs 150, so the name is cut on a phone up to 390 px wide. `En service` is 60.5 px, agrees with
  nothing and says the same.
- **Signed out: `Sans compte`**, where it is a title (`account.signedOutTitle`). See line 5 of section 3. As a value on a row it is right.

## 6. One English text, two French ones

The tool finds 56. These have a reason of their own:

| English | French | Reason |
| --- | --- | --- |
| Privacy policy | `Confidentialité (en anglais)`; `politique de confidentialité` | the row in About; inside the sentence one agrees to |
| Contact us | `Contact`; `Écrire à Mercury Pitch`; `Écris-nous` | a row, a button, a link in a line: the glossary's three |
| Sign in | `Connexion`; `Se connecter` | the title of the sheet; the button |
| Signed out | `Sans compte`; `Déconnexion réussie` | a state; it has just happened |
| Sign out | `Se déconnecter`; `Déconnecter` | oneself; another device in the list |
| Off | `Désactivée`; `Désactivé` | `la connexion en deux étapes`; `le micro` |
| Blocked | `Personnes bloquées`; `Personne bloquée` | the heading; a row that has no date |
| Got it | `Compris`; `C’est bon` | a button under an explanation; Merc heard the note |
| Room noise | `Bruit`; `Bruit ambiant` | a row with 11 characters; the screen's title and heading |

The other 47 are plural forms: English has one text for "2 songs" and "1,000,000 songs", French has `2 chansons` and `1 000 000 de
chansons`. In 16 of them the English has the same text for 1 as well.

Also two French words for one English word, inside longer texts: a take is a `prise` in `shell` and an `enregistrement` where its sound is meant (glossary 4.1);
voiceprints are `Empreintes` on the narrow row of Storage; "Remove" is `Effacer` on Storage's narrow button (glossary 4.4); "Check your connection" is `ta connexion
internet` on every page about the account and `ta connexion` in song sync.

## 7. English messages that are cut wrong for French

None had to be left bad. For each, what I did and what the code could do:

| Message | The trouble | What I wrote | What the code could do |
| --- | --- | --- | --- |
| `microphone.refusedRest`, `apps/mercurypitch/src/shell/settings/microphone.messages.ts:100` | "the Settings app" has two names in French: Réglages on an iPhone, Paramètres on Android | `dans les réglages de l’appareil` | a `select` of `ios` and `android`, as `update-screen.open` has for the two stores |
| `account.clearTakes`, `apps/mercurypitch/src/shell/settings/account.messages.ts:222`, `clearPrintsHere`, `apps/mercurypitch/src/shell/settings/account.messages.ts:244` | "They are only on this phone" stands under a question about 1 or many, and French agrees in number and gender | `Ce que tu effaces n’existe que sur ce téléphone…` | give the message the count, as `storage.clearTakes` has it |
| `storage.removeSongsText`, `apps/mercurypitch/src/shell/settings/storage.messages.ts:89` | the same: "Their voice and music", "The originals" | `La voix et la musique…`, `L’original de chaque chanson…` | the same |
| `sync-session.notSent`, `notReceived`, `src/lib/sync/sync-session.messages.ts:28` | the title of the song is the subject, and its verb would agree | a noun first: `Chanson non reçue : « {title} »` | nothing, this works |
| `sync-devices.selectInGroup`, `src/components/sync/sync-devices.messages.ts:85` | built out of another message, `{select}` | `{select} dans ce groupe` | two whole messages would be safer in the languages to come |

## 8. The ten open questions: where each word stands in my files

| Question | Word | Keys |
| --- | --- | --- |
| 1. The line about the letters | the line itself | `note-b.line`, which the Language screen draws as well |
| 2. Home note | `Note maison` | `screen-titles.home-note` |
| 3. Lip roll | `Trille de lèvres` | `screen-titles.lip-roll`. Another answer changes its budget too: `Trille labial` and `Lip trill` need no more than the old 13 |
| 4. The three levels | `Initiation`, `Normal`, `Pro` | in no text. The note over the budget of `screen-titles.lip-roll` measures beside `Initiation` |
| 5. A take | `prise` | `shell.keepTitle`, and `shell.keepWhere` (`Si tu la gardes`), whose pronoun agrees with it |
| | `enregistrement`, where the sound is meant | `account.takesStay`, `account.fillTakes`, `account.clearPrintsHere`, `account.takesPhone`, `account.takesIpad`, `account.takesTablet`, `delete-account.staysLabel`, `storage.barTakes`, `storage.barTakesUnread`, `storage.takes`, `storage.takesUnread`, `storage.clearTakesLabel`, `storage.clearTakes`, `storage.clearTakesFailed`, `update-screen.text`, `app-notices.takeSaving`. The `Ils` of `delete-account.staysSub` agrees with it |
| 6. The Progress tab | `Progrès` | `shell.progress`. The plain noun `progrès` is in `keep.titleProgress`, `keep.everywhere`, `keep.fact`, `device-link.asking`, `local-progress.record` |
| 7. Resolution | `Finesse` | none |
| 8. Leap's songs | the three titles | none. The exercise's own name, `Saut`, is `screen-titles.leap` |
| 9. An Ear Lab rating | `cote` | none |
| 10. Settings | `Réglages`, the app's own | `more.settings`, `screen-titles.settings`, `singer-sheet.blockWords`, `singer-sheet.full`, `delete-account.elsewhere` (the website's) |
| | `les réglages`, the phone's | `onboarding.micOff`, `onboarding.micStillOff`, `microphone.refusedRest`, `microphone.openSettings` |
| | the plain noun, which another answer need not change | `crash.resetLine` (`tes réglages`), `appearance.matchLine`, `room-noise.setByHand` (`réglage`) |

