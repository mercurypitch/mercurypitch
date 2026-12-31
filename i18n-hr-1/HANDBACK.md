# Croatian, part 1 of 5: the app around the rooms. Hand-back

Worktree `/home/user/wt/i18n-hr-1`, branch `feat/native-v1-i18n-hr-1`. Not pushed, no pull request. In the tables a no-break space is shown as a space.

## 1. The commit, the counts, the tests

- Last commit: **`4cb209d81`**, the eighth on top of `23aa424ce` (the glossary). The worktree is clean.
- **58 surfaces, 1,288 texts**, each with its `.messages.hr.ts`; 58 loaders wired; two budgets raised (section 4).
- The two tests, on the files as committed:
  - root, `src/lib/i18n/catalogs.test.ts`: `Test Files  1 passed (1)`, `Tests  3 passed (3)`
  - `apps/mercurypitch`, `src/i18n-catalogs.test.ts`: `Test Files  1 passed (1)`, `Tests  4 passed (4)`
- Prettier has nothing to change in them. No build, no typecheck, no server, and nothing of the app was opened. My ruler for widths was compared once with Chromium, on an empty page with the app's fonts: the same to 0.1 px.
- `main` has the glossary since (`64384609f`, #1863) and `20b5bb3e4` (#1862). Neither touches a file of this part, so the rebase should be clean. I did not rebase.
- No permission was denied. Nothing kept me from finishing.

The commits: `31d4fc2df` the welcome and the shell; `987071425` Settings, the TV, the update screen; `a4de7b166` the account's sheets, moderation, song sync; `2328fecf3` the notices, the legends, what the servers answer; `63d04e44d` the loaders and the two budgets; `2a9c2d784` the mends of the second reading; `5d2f309e4` and `4cb209d81` one line each (the originals of imported songs, with 21 songs; the name of the listening microphone).

## 2. Money, subscriptions, deleting, time limits, the servers

A `*` is a text that is there three times, for a phone, an iPad and a tablet. A script compared the 63 such texts: they differ in that word alone. Where the English cell says "(the third form)", Croatian has a plural form that English has not.

### The subscription (the last three are LEGAL)

| Key | English | Croatian |
| --- | --- | --- |
| `cloud-group.seePlan` | See the plan | Pogledaj pretplatu |
| `cloud-group.manage` | Manage subscription | Upravljaj pretplatom |
| `cloud-group.manageFailed` | The subscription page could not be opened. Try again in a moment. | Stranica s pretplatom nije se otvorila. Pokušaj ponovo za koji trenutak. |
| `cloud-group.deleteTitle` | If you subscribe to Mercury Pitch Cloud | Ako imaš pretplatu Mercury Pitch Cloud |
| `cloud-group.deleteLabel` | Deleting your account does not cancel it | Ako izbrišeš račun, pretplata se i dalje naplaćuje |
| `cloud-group.deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | Pretplatu naplaćuje Apple ili Google, i to sve dok je kod njih ne otkažeš. Zato otkaži pretplatu prije nego što izbrišeš račun. |

### Free songs and the launch gift

| Key | English | Croatian |
| --- | --- | --- |
| `keep-cloud.freeSong` | 1 free karaoke song every month | 1 besplatna karaoke pjesma svaki mjesec |
| `keep-cloud.freeSongEmail` | The free song is yours once your email is confirmed. | Besplatnu pjesmu dobivaš kad potvrdiš adresu e-pošte. |
| `keep-cloud.gift` | Launch gift for new accounts: {songs} | Poklon dobrodošlice za nove račune: {songs} |
| `keep-cloud.giftUntil` | Launch gift for new accounts: {songs}, until {day} | Poklon dobrodošlice za nove račune: {songs}, do {day} |
| `keep-cloud.giftSongs.one` | {n} more song | još {n} pjesma |
| `keep-cloud.giftSongs.other` | {n} more songs | još {n} pjesama |
| `keep-cloud.giftSongs.few` | (the third form) | još {n} pjesme |

### Deleting the account

| Key | English | Croatian |
| --- | --- | --- |
| `delete-account.lead` | Deleting cannot be undone. This is what happens. | Brisanje se ne može poništiti. Evo što se pritom događa. |
| `delete-account.goesTitle` | What goes | Što se briše |
| `delete-account.goesAccount` | Your account, and each way of signing in to it | Tvoj račun i svi načini prijave |
| `delete-account.goesGuest.phone` * | The account saved online for this phone | Račun spremljen na internetu za ovaj telefon |
| `delete-account.goesHistory` | The history and voiceprints kept in it | Povijest i otisci glasa spremljeni na tom računu |
| `delete-account.goesBoards` | Leaderboard entries and any unspent credits | Rezultati na tablicama i svi neiskorišteni krediti za pjesme |
| `delete-account.appleLabel` | Sign in with Apple stops for Mercury Pitch | „Prijava s Appleom” više neće raditi u aplikaciji Mercury Pitch |
| `delete-account.appleSub` | Apple is told to forget the link. | Zatražit ćemo da Apple ukloni tu vezu. |
| `delete-account.staysTitle.phone` * | What stays on this phone | Što ostaje na ovom telefonu |
| `delete-account.staysLabel` | Takes and practice kept here | Snimke i rezultati spremljeni ovdje |
| `delete-account.staysSub.phone` * | They stay, under a new identity for this phone. | Ostaju, uz novi identifikator za ovaj telefon. |
| `delete-account.elsewhere` | No app to hand? The same button is in Settings at mercurypitch.com, once you sign in. | Aplikacija nije pri ruci? Prijavi se na mercurypitch.com: isti gumb je i tamo, u postavkama. |
| `delete-account.button` | Delete account | Izbriši račun |
| `delete-account.failed` | Could not delete account | Račun nije izbrisan |
| `delete-account.questionTitle` | Delete your account? | Izbrisati račun? |
| `delete-account.questionText` | This cannot be undone. Your account and the history kept in it are erased. | Ovo se ne može poništiti. Izbrisat će se tvoj račun i povijest spremljena na njemu. |
| `delete-account.questionConfirm` | Delete | Izbriši |
| `delete-account.deleted.phone` * | Your account is deleted. Practice on this phone stays here. | Račun je izbrisan. Tvoji rezultati ostaju na ovom telefonu. |
| `about.accountDeletion` | Account deletion | Brisanje računa |
| `settings.deleteAccount` | Delete account | Brisanje računa |
| `screen-titles.delete-account` | Delete account | Brisanje računa |

### Clearing recordings, voiceprints and songs; starting fresh

| Key | English | Croatian |
| --- | --- | --- |
| `storage.kept.phone` * | Kept by Mercury Pitch on this phone | Toliko zauzima Mercury Pitch na ovom telefonu |
| `storage.takesUnread` | Could not read the takes just now | Snimke se trenutačno ne mogu pročitati |
| `storage.clearTakesLabel` | Clear takes | Izbriši snimke |
| `storage.clearTakes.one` | Clear {n} take? | Izbrisati {n} snimku? |
| `storage.clearTakes.other` | Clear {n} takes? | Izbrisati {n} snimki? |
| `storage.clearTakes.few` | (the third form) | Izbrisati {n} snimke? |
| `storage.clearTakesFailed` | Could not clear the takes. They are all still here. | Snimke nisu izbrisane. Sve su i dalje ovdje. |
| `storage.clearVoiceprintsLabel` | Clear voiceprints | Izbriši otiske glasa |
| `storage.clearVoiceprints.one` | Clear {n} voiceprint? | Izbrisati {n} otisak glasa? |
| `storage.clearVoiceprints.other` | Clear {n} voiceprints? | Izbrisati {n} otisaka glasa? |
| `storage.clearVoiceprints.few` | (the third form) | Izbrisati {n} otiska glasa? |
| `storage.songsLine.one` | {n} song. The originals are still in Files. | {n} pjesma. Izvornik je i dalje u aplikaciji „Datoteke”. |
| `storage.songsLine.other` | {n} songs. The originals are still in Files. | {n} pjesama. Izvornici su i dalje u aplikaciji „Datoteke”. |
| `storage.songsLine.few` | (the third form) | {n} pjesme. Izvornici su i dalje u aplikaciji „Datoteke”. |
| `storage.removeSongsLabel` | Remove imported songs | Izbriši uvezene pjesme |
| `storage.removeSongs.one` | Remove {n} imported song? | Izbrisati {n} uvezenu pjesmu? |
| `storage.removeSongs.other` | Remove {n} imported songs? | Izbrisati {n} uvezenih pjesama? |
| `storage.removeSongs.few` | (the third form) | Izbrisati {n} uvezene pjesme? |
| `storage.removeSongsText.phone` * | Their voice and music leave this phone. The originals are still in Files, and the example songs stay. | S ovog telefona izbrisat će se vokal i matrica svake uvezene pjesme. Izvornik je i dalje u aplikaciji „Datoteke”, a ogledne pjesme ostaju. |
| `storage.songsStuckPhone.one` * | {n} song could not be removed. It is still on this phone. | {n} pjesma nije izbrisana. I dalje je na ovom telefonu. |
| `storage.songsStuckPhone.other` * | {n} songs could not be removed. They are still on this phone. | {n} pjesama nije izbrisano. I dalje su na ovom telefonu. |
| `storage.songsStuckPhone.few` * | (the third form) | {n} pjesme nisu izbrisane. I dalje su na ovom telefonu. |
| `storage.examplesNote` | The example songs are not counted here: they are part of the app, like its rooms' pictures. | Ogledne pjesme ovdje nisu uračunate: dio su aplikacije, kao i slike soba. |
| `storage.cachedRoomsLine` | None yet: every room ships with the app | Još nijedna: sve sobe dolaze s aplikacijom |
| `storage.clearCachedRoomsLabel` | Clear cached rooms | Izbriši preuzete sobe |
| `storage.clear` | Clear | Izbriši |
| `storage.remove` | Remove | Izbriši |
| `storage.startFresh` | Start fresh | Kreni ispočetka |
| `storage.startFreshLine.phone` * | A new identity for this phone | Novi identifikator za ovaj telefon |
| `storage.startFreshTitle.phone` * | Start fresh on this phone? | Krenuti ispočetka na ovom telefonu? |
| `storage.startFreshText.phone` * | This phone gets a new identity. The history made under the old one cannot be reached from this phone again. | Ovaj telefon dobit će novi identifikator. Povijest vezana uz stari više se neće moći otvoriti s ovog telefona. |
| `storage.startFreshYes` | Start fresh | Kreni ispočetka |
| `account.clearTakes.phone` * | They are only on this phone, so they cannot come back. Your history and voiceprints stay. | Snimke su samo na ovom telefonu, pa se izbrisane ne mogu vratiti. Povijest i otisci glasa ostaju. |
| `account.clearPrintsAccount.phone` * | The copies on this phone go. Your account keeps the ones it holds. | Izbrisat će se kopije na ovom telefonu. One spremljene na tvom računu ostaju. |
| `account.clearPrintsOnline.phone` * | The copies on this phone go. Copies saved online with your history stay. | Izbrisat će se kopije na ovom telefonu. One spremljene na internetu uz tvoju povijest ostaju. |
| `account.clearPrintsHere.phone` * | They are only on this phone, so they cannot come back. Your history and takes stay. | Otisci glasa su samo na ovom telefonu, pa se izbrisani ne mogu vratiti. Povijest i snimke ostaju. |
| `account.takesPhone.one` * | {n} take, only on this phone | {n} snimka, samo na ovom telefonu |
| `account.takesPhone.other` * | {n} takes, only on this phone | {n} snimki, samo na ovom telefonu |
| `account.takesPhone.few` * | (the third form) | {n} snimke, samo na ovom telefonu |
| `settings-cloud.examplesStay` | The example songs are part of the app and stay. | Ogledne pjesme su dio aplikacije i ostaju. |

### The crash screen, the question before a deletion, what is thrown away

| Key | English | Croatian |
| --- | --- | --- |
| `crash.line` | We've encountered an unexpected issue and had to suspend the current session. | Zbog neočekivanog problema aplikacija se zaustavila. |
| `crash.reload` | Reload App | Ponovo učitaj aplikaciju |
| `crash.reset` | Reset App Data | Izbriši podatke |
| `crash.resetLine.web` | This clears your settings, melodies, practice history, scores, voiceprints, lesson progress, practice plan, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay. | S ovog uređaja izbrisat će se tvoje postavke, melodije, povijest vježbanja, rezultati, otisci glasa, napredak u lekcijama, raspored vježbanja, vlastite ljestvice, bilješke i nedovršene sinkronizacije teksta. Karaoke pjesme i tvoja prijava ostaju. |
| `crash.resetLine.app` | This clears your settings, melodies, practice history, scores, voiceprints, custom scales, annotations and unfinished lyric timings on this device. Karaoke songs and your sign-in stay. | S ovog uređaja izbrisat će se tvoje postavke, melodije, povijest vježbanja, rezultati, otisci glasa, vlastite ljestvice, bilješke i nedovršene sinkronizacije teksta. Karaoke pjesme i tvoja prijava ostaju. |
| `crash.resetAccount` | What your account keeps comes back. Settings and melodies don't. | Vratit će se ono što čuva tvoj račun. Postavke i melodije neće se vratiti. |
| `crash.logClearTip` | Discard every message | Izbriši sve poruke |
| `crash.logClear` | Clear | Izbriši |
| `confirm-dialog.delete` | Delete | Izbriši |
| `confirm-dialog.typePhrase` | Type {phrase} to confirm | Za potvrdu upiši {phrase} |
| `shell.keepTitle` | Keep this take? | Spremiti ovu izvedbu? |
| `shell.keepWhere.phone` * | Keep stores it on this phone. | Ako je spremiš, ostaje na ovom telefonu. |
| `shell.discard` | Discard | Odbaci |
| `shell.keep` | Keep | Spremi |
| `tv.forget` | Forget | Ukloni |
| `tv.forgetTv` | Forget {tv} | Ukloni: {tv} |
| `sync-devices.clearFinished` | Clear finished | Ukloni dovršene |

### Signing in and out, codes and links that run out

| Key | English | Croatian |
| --- | --- | --- |
| `sign-in.everywhere.phone` * | Use the same way on this phone, your next one and the web. | Prijavi se uvijek na isti način: na ovom telefonu, na sljedećem i na webu. |
| `sign-in.newHere` | New here? Any of these sets up your account as you sign in. | Prvi put ovdje? Koji god način odabereš, prijavom se izrađuje i tvoj račun. |
| `sign-in.accept` | By continuing you accept the {terms} and the {privacy}. | Nastavkom prihvaćaš {terms} i {privacy}, oboje na engleskom. |
| `sign-in.terms` | Terms | uvjete korištenja |
| `sign-in.privacy` | Privacy policy | obavijest o privatnosti |
| `sign-in.emailCaption` | We send a six-digit code. New here? The code sets up your account; there is no password to make. | Šaljemo ti kod od šest znamenki. Prvi put ovdje? Kodom se izrađuje i tvoj račun, pa ti lozinka ne treba. |
| `sign-in.codeSent` | A six-digit code is on its way to {email}. It expires in 10 minutes. | Kod od šest znamenki stiže na adresu {email}. Vrijedi 10 minuta. |
| `sign-in.codeResent` | Another code is on its way. | Stiže novi kod. |
| `sign-in.codeStillNothing` | Still nothing? Check the address and your spam folder, or try again in an hour. | I dalje ništa? Provjeri adresu i mapu neželjene pošte ili pokušaj ponovo za sat vremena. |
| `sign-in.twofaLead` | Open your authenticator app and enter the six-digit code. No app to hand? One of your recovery codes works here too. | Otvori aplikaciju za autentifikaciju i upiši kod od šest znamenki. Aplikacija nije pri ruci? Ovdje vrijedi i jedan od tvojih kodova za oporavak. |
| `sign-in.offlineTitle` | Mercury Pitch could not reach your account. | Mercury Pitch ne može doći do tvog računa. |
| `sign-in.offlineBody.phone` * | Check the connection and try again. You are still practicing on this phone. | Provjeri vezu i pokušaj ponovo. Na ovom telefonu i dalje možeš vježbati. |
| `sign-in.unavailable.phone` * | {provider} sign-in is not available on this phone. Choose another way. | {provider}: prijava na ovom telefonu nije dostupna. Odaberi drugi način. |
| `sign-in.invalidToken` | Mercury Pitch could not finish signing in with {provider}. Try again, or choose another way. | {provider}: aplikacija nije dovršila prijavu. Pokušaj ponovo ili odaberi drugi način. |
| `reset-password.invalid` | This reset link is invalid or has expired. Links last 2 hours and can be used once. | Ova poveznica ne vrijedi ili je istekla. Svaka vrijedi 2 sata i može se iskoristiti samo jednom. |
| `reset-password.doneText` | For safety, every signed-in session was signed out. Sign in with your new password to pick up where you left off. | Radi sigurnosti odjavljeni su svi uređaji. Prijavi se novom lozinkom i nastavi ondje gdje je stalo. |
| `reset-password.requestText` | Enter your account email and we'll send you a link to choose a new password. | Upiši adresu e-pošte svog računa i poslat ćemo ti poveznicu za novu lozinku. |
| `reset-password.sentText` | If an account exists for {email}, a reset link is on its way. The link expires in 2 hours. | Ako postoji račun s adresom {email}, poveznica za novu lozinku je na putu. Vrijedi 2 sata. |
| `verify-email.line` | Confirm your email: we sent a link to {email} | Potvrdi adresu e-pošte: poslali smo poveznicu na {email} |
| `verify-email.sent` | Sent. Check your inbox | Poslano. Provjeri pristiglu poštu |
| `verify-email.confirmed` | Email confirmed. Your account is all set | Adresa e-pošte je potvrđena. Tvoj račun je spreman. |
| `verify-email.expired` | That confirmation link has expired. Use Resend to get a fresh one | Ta poveznica za potvrdu je istekla. Dodirni „Pošalji ponovo” i stići će ti nova. |
| `verify-email.invalid` | That confirmation link is no longer valid | Ta poveznica za potvrdu više ne vrijedi |
| `verify-email.resendFailed` | Could not resend the email | Nova poveznica nije poslana |
| `account.relayNote` | Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android. | Tvoja privatna Appleova adresa. Zapiši je: njome se prijavljuješ na webu ili Androidu, a kod ti stiže e-poštom. |
| `account.twoStepOff.phone` * | Turn it on from the web. This phone asks for the code. | Uključi je na webu. Ovaj telefon onda traži kod. |
| `account.twoStepOn.phone` * | Change it from the web. This phone asks for the code. | Promijeni je na webu. Ovaj telefon traži kod. |
| `account.signOut` | Sign out | Odjavi se |
| `account.signOutTitle` | Sign out? | Odjaviti se? |
| `account.signOutText.phone` * | Your practice stays on this phone. Sign in again any time to see your account's history. | Tvoji rezultati ostaju na ovom telefonu. Prijavi se ponovo kad god želiš i vidjet ćeš povijest svog računa. |
| `account.signOutConfirm` | Sign out | Odjavi se |
| `account.signedOut` | Signed out | Odjava je uspjela |
| `about.privacyPolicy` | Privacy policy | Privatnost (na engleskom) |
| `about.terms` | Terms of use | Uvjeti korištenja (na engleskom) |
| `more.accountSignedIn` | Signed in as {name} | Račun: {name} |

### Another device: letting it in, signing it out

| Key | English | Croatian |
| --- | --- | --- |
| `device-link.title` | Sign in on another device? | Odobriti prijavu na drugom uređaju? |
| `device-link.asking` | {device} is asking to sign in to your account. It will have access to your library, your progress and your credits. | {device} traži prijavu na tvoj račun. Taj uređaj imat će pristup tvojoj zbirci, napretku i kreditima za pjesme. |
| `device-link.warn` | Only approve this if it is your device and you started this yourself, on a screen you can see right now. | Odobri prijavu samo ako je uređaj tvoj i ako je to tvoj zahtjev, na zaslonu koji upravo sad vidiš pred sobom. |
| `device-link.approved` | Approved. The other device is signing in now. You can put this away. | Prijava je odobrena. Drugi uređaj se upravo prijavljuje. Ovo možeš zatvoriti. |
| `device-link.signInFirst` | Sign in on this device first, then approve the request. | Prvo se prijavi na ovom uređaju pa odobri zahtjev. |
| `device-link.used` | That code has already been used. Ask the other device for a new one. | Taj kod je već iskorišten. Zatraži novi na drugom uređaju. |
| `device-link.expired` | That code has expired. Ask the other device for a new one. | Taj kod je istekao. Zatraži novi na drugom uređaju. |
| `device-link.offline` | Could not reach Mercury Pitch. Check your connection and try again. | Mercury Pitch ne odgovara. Provjeri vezu i pokušaj ponovo. |
| `devices.inUseNow` | {device}, in use now | {device}, sada u upotrebi |
| `devices.lastUsed` | Last used {when} | Zadnja upotreba: {when} |
| `devices.signOut` | Sign out | Odjavi |
| `devices.signedOut` | Signed out {device}. | Uređaj je odjavljen: {device}. |
| `devices.failedLead` | Could not load your devices. | Popis tvojih uređaja nije se učitao. |

### What an account holds, what stays on the device, what leaves it

| Key | English | Croatian |
| --- | --- | --- |
| `account.rowSub.phone` * | Practicing on this phone | Vježbaš na ovom telefonu |
| `account.moreSignedOut` | Sign in to keep your runs | Prijavi se i spremi svoj napredak |
| `account.noAccountBody.phone` * | Everything you practice is kept on this phone. | Sve što vježbaš sprema se na ovaj telefon. |
| `account.signedOutBody.phone` * | Your account's history shows again when you sign in. Everything you practice is kept on this phone. | Kad se prijaviš, opet ćeš vidjeti povijest svog računa. Sve što vježbaš sprema se na ovaj telefon. |
| `account.promiseHistory` | Your practice history, kept online | Tvoja povijest vježbanja, spremljena na internetu |
| `account.promiseNext.phone` * | On your next phone, and on the web | Na tvom sljedećem telefonu i na webu |
| `account.promiseLost.phone` * | Still yours if this phone is lost | Ostaje tvoja i ako izgubiš ovaj telefon |
| `account.takesStay.phone` * | Takes stay on this phone. | Snimke ostaju na ovom telefonu. |
| `account.offlineTitle` | Could not reach your account just now. | Tvoj račun trenutačno nije dostupan. |
| `account.offlineBody.phone` * | You are still signed in on this phone; your practice here is safe. | Prijava na ovom telefonu i dalje vrijedi, a tvoji rezultati su ovdje na sigurnom. |
| `account.newsOn` | You will hear from us when something big ships | Javit ćemo ti se kad izađe nešto veliko |
| `account.newsOff` | You are off the product news list | Novosti ti više neće stizati e-poštom |
| `account.boards` | Show my name on public boards | Prikaži moje ime na tablicama |
| `account.boardsSub` | Leagues, Legends and the leaderboard | Lige, Legend i opća tablica |
| `account.boardsOn` | Your name shows on public boards | Tvoje ime se vidi na javnim tablicama |
| `account.boardsOff` | Your name is off every public board, past podiums too | Tvoje ime se više ne vidi ni na jednoj javnoj tablici, pa ni na prošlim postoljima |
| `account.boardsNotSaved` | Could not save that. Try again. | Izbor nije spremljen. Pokušaj ponovo. |
| `account.fillLead.phone` * | Your account's history is on this phone now: | Povijest tvog računa sad je na ovom telefonu: |
| `account.fillNone` | no runs or voiceprints yet. | još nema krugova ni otisaka glasa. |
| `account.fillTakes` | Takes stay on the device that kept them. | Snimke ostaju na uređaju na kojem su spremljene. |
| `account.fillFailedTitle` | Could not load your account's history just now. | Povijest tvog računa trenutačno nije dostupna. |
| `account.fillFailedBody.phone` * | What this phone kept is still here. | Sve što je spremljeno na ovom telefonu i dalje je ovdje. |
| `account.nameHint` | Shown on leaderboards and shared content. | Vidi se na tablicama i uz sve što podijeliš. |
| `keep.everywhere` | Your progress on every phone and the web | Tvoj napredak na svim uređajima i na webu |
| `keep.fact.phone` * | Without an account, only this phone can open it. | Bez računa vidiš svoj napredak samo na ovom telefonu. |
| `keep.findRange` | Find your range first. About 20 seconds. | Prvo pronađi svoj raspon. Traje oko 20 sekundi. |
| `voiceprint-ask.title.one` | Keep this voiceprint on your account? | Spremiti ovaj otisak glasa na račun? |
| `voiceprint-ask.title.more` | Keep these voiceprints on your account? | Spremiti ove otiske glasa na račun? |
| `voiceprint-ask.bodyOne.phone` * | A voiceprint made on this phone before signing in is not part of this account yet. | Otisak glasa nastao na ovom telefonu prije prijave još nije na ovom računu. |
| `voiceprint-ask.bodyPhone.other` * | {n} voiceprints made on this phone before signing in are not part of this account yet. | {n} otisaka glasa nastalih na ovom telefonu prije prijave još nije na ovom računu. |
| `voiceprint-ask.bodyPhone.few` * | (the third form) | {n} otiska glasa nastala na ovom telefonu prije prijave još nisu na ovom računu. |
| `voiceprint-ask.bodyPhone.one` * | (the third form) | {n} otisak glasa nastao na ovom telefonu prije prijave još nije na ovom računu. |
| `voiceprint-ask.keep` | Keep on this account | Spremi na ovaj račun |
| `voiceprint-ask.keptOne` | Voiceprint saved to your account. | Otisak glasa je spremljen na tvoj račun. |
| `voiceprint-ask.kept.other` | {n} voiceprints saved to your account. | {n} otisaka glasa je spremljeno na tvoj račun. |
| `voiceprint-ask.kept.few` | (the third form) | {n} otiska glasa su spremljena na tvoj račun. |
| `voiceprint-ask.kept.one` | (the third form) | {n} otisak glasa je spremljen na tvoj račun. |
| `local-progress.title` | Your earlier practice stayed here | Tvoji raniji rezultati ostali su ovdje |
| `local-progress.stayed.one` | This account was created on another device, so it starts with its own history. The {progress} you did here is still on this device, and still on screen. | Ovaj račun je izrađen na drugom uređaju, pa kreće sa svojom poviješću. Sve što je nastalo ovdje i dalje je na ovom uređaju i na zaslonu: {progress}. |
| `local-progress.stayed.more` | This account was created on another device, so it starts with its own history. The {progress} you did here are still on this device, and still on screen. | Ovaj račun je izrađen na drugom uređaju, pa kreće sa svojom poviješću. Sve što je nastalo ovdje i dalje je na ovom uređaju i na zaslonu: {progress}. |
| `local-progress.record` | What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you. | Na samom računu zasad je prazno: tvoj niz, značke, postignuća i kalendar vježbanja ostali su uz ono što je spremljeno prije prijave. |
| `local-progress.nothingDeleted` | Nothing was deleted. Sign out and it is all back, exactly as it was. | Ništa nije izbrisano. Odjavi se i sve je opet tu, točno kako je bilo. |
| `local-progress.byHand` | Moving it onto your account is something we still do by hand. Send us a note and we will take care of it. | Premještanje rezultata na tvoj račun zasad radimo ručno. Piši nam i pobrinut ćemo se za to. |
| `local-progress.ask` | Ask us to move it | Zatraži premještanje |
| `settings.usageCounts` | Share anonymous counts | Dijeli anonimnu statistiku |
| `settings.usageCountsLine` | Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice. | Brojimo otvaranja aplikacije, nove račune, vježbanja i korake do kojih dođeš, uz nasumični identifikator. Nikad tvoje ime ni tvoj glas. |
| `settings.privacyLine` | Only you can hear you. | Tvoj glas čuješ samo ti. |
| `onboarding.voicePromise.phone` * | Your voice stays on this phone. | Tvoj glas ostaje na ovom telefonu. |
| `onboarding-skip-ask.title` | Skip your voiceprint? | Preskočiti otisak glasa? |
| `onboarding-skip-ask.body` | About 20 seconds of singing gets you your range, your voiceprint and your voice twin. | Pjevaj oko 20 sekundi i dobit ćeš svoj raspon, otisak glasa i glas blizanac. |
| `onboarding-skip-ask.skip` | Yes, skip | Da, preskoči |
| `alley.offline` | You're offline. You can still sing. Signing in waits for a connection. | Nema interneta. Pjevati možeš i bez njega. Za prijavu treba veza. |
| `karaoke-settings.findReadyLine` | Reads each song's singing while the Karaoke room is open and nothing plays. Off, a song is ready once you turn its notes on. | Dok je soba Karaoke otvorena, a glazba ne svira, aplikacija analizira vokal svake pjesme, pa je možeš pronaći pjevanjem. Kad je to isključeno, pjesma je spremna čim uključiš njezine note. |
| `update-screen.text.phone` * | Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone. | Verzija {version} više ne radi s poslužiteljima aplikacije Mercury Pitch. Tvoje snimke i pjesme ostaju na ovom telefonu. |
| `update-screen.updateInStore` | Open the App Store and update Mercury Pitch there. | Otvori App Store i ondje ažuriraj Mercury Pitch. |

### Reporting and blocking (times, and what a block does)

| Key | English | Croatian |
| --- | --- | --- |
| `singer-sheet.reportLine` | Tell us what is wrong. We read every report within a day. | Napiši nam što nije u redu. Svaku prijavu pročitamo u roku od 24 sata. |
| `singer-sheet.blockLine` | You will not see each other's names or posts. | Ta osoba više neće vidjeti tvoje ime ni objave, a ti nećeš vidjeti njezine. |
| `singer-sheet.sent` | Thanks. We read every report within a day. | Hvala. Svaku prijavu pročitamo u roku od 24 sata. |
| `singer-sheet.already` | Your earlier report on this is still open, so nothing new was sent. We read every report within a day. | Tvoja ranija prijava o tome i dalje je otvorena, pa nova nije poslana. Svaku prijavu pročitamo u roku od 24 sata. |
| `singer-sheet.blockWords` | You will not see each other's names or posts. You can unblock them in Settings, Blocked singers. | Ta osoba više neće vidjeti tvoje ime ni objave, a ti nećeš vidjeti njezine. Možeš je deblokirati u postavkama, pod „Blokirane osobe”. |
| `singer-sheet.account` | Reports and blocks are for registered singers. Sign in or create an account, or tell us about it through the contact form. | Prijaviti ili blokirati osobu možeš samo uz račun. Prijavi se, izradi račun ili nam piši putem obrasca za kontakt. |
| `singer-sheet.refused` | This device is no longer signed in to your account. Sign in again to report or block. | Prijava na ovom uređaju više ne vrijedi. Prijavi se ponovo pa pošalji prijavu ili blokiraj osobu. |
| `singer-sheet.suspended` | A suspended account cannot report or block. If you think this is a mistake, tell us through the contact form. | Dok je račun obustavljen, ne možeš prijaviti ni blokirati osobu. Ako misliš da je to pogreška, piši nam putem obrasca za kontakt. |
| `singer-sheet.missing.report` | This is no longer there to report. It may have been taken down already. | Toga više nema, pa se ne može prijaviti. Možda je već uklonjeno. |
| `singer-sheet.missing.block` | This singer is no longer on Mercury Pitch. | Ova osoba više nije u aplikaciji Mercury Pitch. |
| `singer-sheet.busy.report` | You have sent a lot of reports in the last hour. Try again later. | U zadnjih sat vremena s tvog računa poslano je mnogo prijava. Pokušaj ponovo kasnije. |
| `singer-sheet.busy.block` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | U zadnjih sat vremena na tvom računu bilo je mnogo blokiranja i deblokiranja. Pokušaj ponovo kasnije. |
| `singer-sheet.full` | You have blocked as many singers as you can. Unblock someone in Settings, Blocked singers, first. | Dosegnut je najveći broj blokiranih osoba. Prvo nekoga deblokiraj u postavkama, pod „Blokirane osobe”. |
| `singer-sheet.unreachable` | Could not reach Mercury Pitch. Check the connection and try again. | Mercury Pitch ne odgovara. Provjeri vezu i pokušaj ponovo. |
| `singer-sheet.server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch trenutačno ne odgovara. Pokušaj ponovo za koji trenutak. |
| `blocked-list.about` | You and a singer you blocked do not see each other's names or posts. Unblock them to see each other again. | Blokirana osoba ne vidi tvoje ime ni objave, a ti ne vidiš njezine. Deblokiraj je i sve se opet vidi. |
| `blocked-list.signedOut` | Your blocks are kept with your account. | Popis blokiranih osoba čuva se na tvom računu. |
| `blocked-list.refused` | This device is no longer signed in to your account. Sign in again to see whom you blocked. | Prijava na ovom uređaju više ne vrijedi. Prijavi se ponovo i vidi blokirane osobe. |
| `blocked-list.account` | Sign in or create an account to block a singer and see whom you blocked. | Uz račun možeš blokirati nekoga i vidjeti popis blokiranih osoba. Prijavi se ili izradi račun. |
| `blocked-list.suspended` | A suspended account cannot see or change its blocks. If you think this is a mistake, tell us through the contact form. | Dok je račun obustavljen, popis blokiranih osoba ne možeš vidjeti ni mijenjati. Ako misliš da je to pogreška, piši nam putem obrasca za kontakt. |
| `blocked-list.unblockBusy` | You have blocked or unblocked a lot of singers in the last hour. Try again later. | U zadnjih sat vremena na tvom računu bilo je mnogo blokiranja i deblokiranja. Pokušaj ponovo kasnije. |
| `blocked-list.unblockServer` | Could not unblock {name}. Mercury Pitch could not answer just now. Try again in a moment. | Deblokiranje nije uspjelo: {name}. Mercury Pitch trenutačno ne odgovara. Pokušaj ponovo za koji trenutak. |
| `blocked-list.unblockFailed` | Could not unblock {name}. Check the connection and try again. | Deblokiranje nije uspjelo: {name}. Provjeri vezu i pokušaj ponovo. |
| `blocked-list.server` | Mercury Pitch could not answer just now. Try again in a moment. | Mercury Pitch trenutačno ne odgovara. Pokušaj ponovo za koji trenutak. |
| `blocked-list.failed` | Check the connection and try again. | Provjeri vezu i pokušaj ponovo. |

### Sending songs between two devices

| Key | English | Croatian |
| --- | --- | --- |
| `sync-devices.previewBuild` | This is a preview build without the room server, so devices cannot find each other here. Device sync works on the real app, where both devices are on the same Wi-Fi. | Ovo je testna verzija bez poslužitelja koji povezuje uređaje, pa se ovdje ne mogu međusobno pronaći. Sinkronizacija radi u pravoj aplikaciji kad su oba uređaja na istoj Wi-Fi mreži. |
| `sync-devices.sameWifi` | Both devices need to be on the same Wi-Fi. | Oba uređaja moraju biti na istoj Wi-Fi mreži. |
| `sync-devices.ownRoom` | This device has {free} free for songs. | Na ovom uređaju ima {free} slobodnog prostora za pjesme. |
| `sync-devices.ownRoomOf` | This device has {free} free for songs (out of {quota}). | Na ovom uređaju ima {free} slobodnog prostora za pjesme (od ukupno {quota}). |
| `sync-devices.ownRoomLow` | That is not much: most songs need 5-15 MB, and a long one more. | To nije mnogo: većina pjesama zauzima od 5 do 15 MB, a duga pjesma i više. |
| `sync-devices.nearlyFull` | That device is nearly full. Songs it cannot hold are marked below. | Drugi uređaj je skoro pun. Pjesme za koje nema mjesta označene su u popisu ispod. |
| `sync-devices.tooBig` | About {size}, too big for that device | Oko {size}, previše za drugi uređaj |
| `sync-devices.noAudio` | Its audio is not on this device, so it cannot be sent | Zvučna datoteka ove pjesme nije na ovom uređaju, pa se pjesma ne može poslati |
| `sync-devices.tooMuch` | That is more than {device} has room for. Untick a few and try again. | {device} nema toliko slobodnog prostora. Ukloni kvačicu s nekoliko pjesama i pokušaj ponovo. |
| `sync-devices.stopAfter` | Stop after this one | Stani nakon ove |
| `sync-devices.preparing` | Being prepared. This can take a minute | Priprema se. To može potrajati koju minutu |
| `sync-devices.failed` | Did not finish | Nije dovršeno |
| `sync-devices.closing` | Closing this window stops nothing: the transfer keeps going behind a small chip in the corner, and the devices stay connected. | Ovaj prozor slobodno zatvori: prijenos se nastavlja, mala oznaka u kutu pokazuje dokle je stigao, a uređaji ostaju povezani. |
| `sync-reason.stoppedAnswering` | The other device stopped answering. Check it is awake and still on the same Wi-Fi, then try again. | Drugi uređaj više ne odgovara. Provjeri je li mu zaslon uključen i je li i dalje na istoj Wi-Fi mreži. Zatim pokušaj ponovo. |
| `sync-reason.stoppedSending` | The other device stopped sending. Check it is still awake and on the same network. | Slanje je stalo. Provjeri je li na oba uređaja zaslon uključen i jesu li i dalje na istoj mreži. |
| `sync-reason.relayed` | These devices could only reach each other through a relay, and songs are too big to send that way. Put both on the same Wi-Fi and try again. | Ovi uređaji komuniciraju samo preko posredničkog poslužitelja, a pjesme su prevelike za taj put. Spoji oba na istu Wi-Fi mrežu i pokušaj ponovo. |
| `sync-reason.routeUnknown` | Could not confirm a direct connection between these devices, so the song was not sent. Wait a moment and press Send again. | Izravna veza između ovih uređaja nije potvrđena, pa pjesma nije poslana. Pričekaj trenutak i ponovo dodirni „Pošalji”. |
| `sync-reason.noRoomThereRoughly` | {device} has about {free} free and this song needs roughly {needs}. Free some space over there and try again. | {device}: oko {free} slobodnog prostora, a ovoj pjesmi treba otprilike {needs}. Oslobodi prostor na tom uređaju i pokušaj ponovo. |
| `sync-reason.noRoomThere` | {device} has about {free} free and this song needs {needs}. | {device}: oko {free} slobodnog prostora, a ovoj pjesmi treba {needs}. |
| `sync-reason.noRoomHere` | This device has about {free} free for the app (out of {quota}), and the song needs {needs}. | Na ovom uređaju ima oko {free} slobodnog prostora za aplikaciju (od ukupno {quota}), a pjesmi treba {needs}. |
| `sync-reason.noRoomForPart.stem:vocal` | There is no room on this device for the vocal part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again. | Na ovom uređaju nema mjesta za izvorni vokal. Aplikacija smije koristiti {quota}, a već je zauzeto {used}. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj ponovo. |
| `sync-reason.noRoomForPart.stem:instrumental` | There is no room on this device for the instrumental part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again. | Na ovom uređaju nema mjesta za matricu. Aplikacija smije koristiti {quota}, a već je zauzeto {used}. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj ponovo. |
| `sync-reason.noRoomForPartUnsized.stem:vocal` | There is no room on this device for the vocal part. Free some space, or remove a song you no longer need, and try again. | Na ovom uređaju nema mjesta za izvorni vokal. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj ponovo. |
| `sync-reason.noRoomForPartUnsized.stem:instrumental` | There is no room on this device for the instrumental part. Free some space, or remove a song you no longer need, and try again. | Na ovom uređaju nema mjesta za matricu. Oslobodi prostor ili izbriši pjesmu koja ti više ne treba. Zatim pokušaj ponovo. |
| `sync-reason.partNotSaved.stem:vocal` | The vocal part could not be saved on this device ({detail}). | Izvorni vokal nije spremljen na ovaj uređaj ({detail}). |
| `sync-reason.partNotSaved.stem:instrumental` | The instrumental part could not be saved on this device ({detail}). | Matrica nije spremljena na ovaj uređaj ({detail}). |
| `sync-reason.partNotSavedUnsaid.stem:vocal` | The vocal part could not be saved on this device. | Izvorni vokal nije spremljen na ovaj uređaj. |
| `sync-reason.partNotSavedUnsaid.stem:instrumental` | The instrumental part could not be saved on this device. | Matrica nije spremljena na ovaj uređaj. |
| `sync-reason.notRolledBack` | The failed import could not be completely rolled back. | Uvoz nije dovršen, a dio onoga što je već bilo spremljeno nije izbrisan. |
| `sync-reason.ranOutThere` | The other device ran out of room for this song. Free some space over there and try again. | Na drugom uređaju više nema prostora za ovu pjesmu. Oslobodi prostor na njemu i pokušaj ponovo. |
| `sync-reason.notSavedThere` | The other device could not save this song. Its own screen says why. | Drugi uređaj nije uspio spremiti ovu pjesmu. Razlog piše na njegovom zaslonu. |
| `sync-reason.sessionClosed` | The sync session was closed. | Sinkronizacija je prekinuta. |
| `sync-reason.sessionEnded` | The sync session ended. | Sinkronizacija se prekinula. |
| `sync-reason.notBack` | The other device has not come back. It is still welcome on the same code. | Drugi uređaj se nije vratio. I dalje se može povezati istim kodom. |
| `sync-reason.songGone` | That song is no longer on this device. | Te pjesme više nema na ovom uređaju. |
| `sync-reason.restPeerGone` | The other device left, so the songs still waiting were not sent. | Drugi uređaj je napustio sinkronizaciju, pa pjesme koje čekaju nisu poslane. |
| `sync-reason.idleStopped` | The sync session closed after 10 minutes with nothing moving. | Sinkronizacija se prekinula nakon 10 minuta bez ikakvog prijenosa. |
| `sync-session.sent` | “{title}” is now on the other device. | Pjesma „{title}” sad je na drugom uređaju. |
| `sync-session.received` | “{title}” arrived. It is in your library. | Pjesma „{title}” je stigla i sad je u tvojoj zbirci. |
| `sync-session.notSent` | “{title}” did not make it across: {why} | Pjesma nije prenesena: „{title}”. {why} |
| `sync-session.notReceived` | “{title}” did not arrive intact: {why} | Pjesma nije stigla: „{title}”. {why} |

### What the servers answer, and what the app says without an answer

| Key | English | Croatian |
| --- | --- | --- |
| `server-answers.too_many_requests.other` | Too many requests. Retry after {n} seconds. | Previše zahtjeva. Pokušaj ponovo za {n} s. |
| `server-answers.too_many_requests.few` | (the third form) | Previše zahtjeva. Pokušaj ponovo za {n} s. |
| `server-answers.too_many_requests.one` | (the third form) | Previše zahtjeva. Pokušaj ponovo za {n} s. |
| `server-answers.too_many_attempts.other` | Too many attempts. Try again in {n} seconds. | Previše pokušaja. Pokušaj ponovo za {n} s. |
| `server-answers.too_many_attempts.few` | (the third form) | Previše pokušaja. Pokušaj ponovo za {n} s. |
| `server-answers.too_many_attempts.one` | (the third form) | Previše pokušaja. Pokušaj ponovo za {n} s. |
| `server-answers.credentials_invalid` | Invalid email or password | Netočna adresa e-pošte ili lozinka |
| `server-answers.email_invalid` | Valid email required | Upiši ispravnu adresu e-pošte |
| `server-answers.email_reserved` | Email address is reserved | Ta adresa e-pošte je rezervirana |
| `server-answers.email_code_invalid` | That code is not valid or has expired | Taj kod nije točan ili je istekao |
| `server-answers.captcha_failed` | CAPTCHA verification failed. Please try again. | Provjera CAPTCHA nije uspjela. Pokušaj ponovo. |
| `server-answers.two_factor_unavailable` | Two-factor authentication is unavailable in this environment | Potvrda u dva koraka trenutačno nije dostupna |
| `server-answers.two_factor_expired` | That sign-in expired. Enter your password again. | Vrijeme za tu prijavu je isteklo. Upiši lozinku ponovo. |
| `server-answers.two_factor_code_invalid` | That code did not match. Check the app and try again. | Kod se ne podudara. Provjeri ga u aplikaciji i pokušaj ponovo. |
| `server-answers.account_suspended` | This account is suspended. | Ovaj račun je obustavljen. |
| `server-answers.test_account_inactive.expired` | Testing account expired | Testni račun je istekao |
| `server-answers.test_account_inactive.revoked` | Testing account revoked | Testni račun je ukinut |
| `server-answers.signed_out` | Unauthorized | Prijava je istekla. Prijavi se ponovo. |
| `server-answers.account_missing` | User not found | Ovaj račun više ne postoji |
| `server-answers.email_missing` | No email on this account | Na ovom računu nema adrese e-pošte |
| `server-answers.email_unavailable` | Email sending is not configured | Slanje e-pošte trenutačno nije dostupno |
| `server-answers.deletion_held_for_refund` | Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through. | Povrat novca za otkazani paket kredita još je u tijeku. Račun možeš izbrisati kad povrat završi. |
| `server-answers.deletion_held_for_mail` | The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | E-pošta s potvrdom za otkazani paket kredita još nije poslana. Račun možeš izbrisati čim je pošaljemo. |
| `server-answers.deletion_unavailable` | Account deletion temporarily unavailable | Brisanje računa privremeno nije dostupno |
| `account-errors.noAnswer` | Couldn't reach Mercury Pitch's servers. Check your connection and try again. | Mercury Pitch ne odgovara. Provjeri vezu i pokušaj ponovo. |
| `account-errors.unreachable` | Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update. | Na ovoj mreži Mercury Pitch ne odgovara. Snimke se i dalje spremaju na ovaj uređaj, ali tvoj niz se ne produljuje. |
| `account-errors.suspended` | This account is suspended. Contact support if you believe this is a mistake. | Ovaj račun je obustavljen. Ako misliš da je to pogreška, piši nam. |
| `account-errors.sessionEnded` | Your session has expired. Sign in again to see everything kept in your account. | Prijava je istekla. Prijavi se ponovo i vidi sve što čuva tvoj račun. |
| `account-errors.notSignedIn` | Not signed in | Nema prijave |
| `account-errors.signInFailed` | Sign-in failed ({status}) | Prijava nije uspjela ({status}) |
| `account-errors.codeNotSent` | Could not send a code | Kod nije poslan |
| `account-errors.codeNotValid` | That code is not valid | Taj kod nije točan |
| `account-errors.codeNotMatched` | That code did not match | Kod se ne podudara |
| `account-errors.resendFailed` | Resend failed ({status}) | Nova poveznica nije poslana ({status}) |
| `account-errors.resetNotSent` | Could not send the reset email ({status}) | Poveznica za novu lozinku nije poslana ({status}) |
| `account-errors.resetFailed` | Could not reset the password ({status}) | Nova lozinka nije spremljena ({status}) |
| `account-errors.nameNotAllowed` | That name uses a word we don't allow. Try another. | U tom imenu je riječ koju ne dopuštamo. Odaberi drugo ime. |
| `account-errors.deviceNotSignedOut` | Could not sign that device out | Odabrani uređaj nije odjavljen |
| `account-errors.newsNotOn` | Could not turn product updates on | Novosti e-poštom nisu uključene |
| `account-errors.newsNotOff` | Could not turn product updates off | Novosti e-poštom nisu isključene |
| `account-errors.deleteFailed` | Could not delete account ({status}) | Račun nije izbrisan ({status}) |
| `turnstile.unsupported` | This browser can't run the security check. Try another browser. | Sigurnosna provjera ne radi u ovom pregledniku. Pokušaj u drugom pregledniku. |
| `turnstile.failed` | The security check didn't go through. Close this and try again. | Sigurnosna provjera nije uspjela. Zatvori ovaj prozor i pokušaj ponovo. |
| `turnstile.unavailable` | The verification widget could not load. An ad blocker or a strict network can cause this. Signing in may still fail until it is allowed. | Sigurnosna provjera nije se učitala. Razlog može biti program koji blokira oglase ili mreža s mnogo ograničenja. Dok je provjera blokirana, prijava na račun možda neće uspjeti. |

### Notices about what was not kept; the week of the leagues, and the time left until something closes

| Key | English | Croatian |
| --- | --- | --- |
| `app-notices.soundStuck` | The sound is not coming back. Close Mercury Pitch and open it again. | Zvuk se ne vraća. Zatvori aplikaciju Mercury Pitch i otvori je ponovo. |
| `app-notices.runNotSaved` | Your run was scored, but it could not be saved to your account. Check your connection and try another run. | Rezultat ovog kruga nije spremljen na tvoj račun. Provjeri vezu i probaj još jedan krug. |
| `app-notices.melodiesFull` | There is no room left: recent melody changes could not be saved. Free up space to keep your edits. | Nema više prostora: zadnje izmjene melodija nisu spremljene. Oslobodi prostor da ih ne izgubiš. |
| `app-notices.melodiesNotSaved` | Could not save melody changes on this device. | Izmjene melodija nisu spremljene na ovaj uređaj. |
| `app-notices.songNotSaved` | There is no room left to save this song. You can play it now, but it will be gone the next time you open Mercury Pitch. | Nema više prostora za ovu skladbu. Sad je možeš svirati, ali neće je biti kad sljedeći put otvoriš aplikaciju. |
| `app-notices.takeSaving` | Please wait while this take finishes saving on this device. | Pričekaj trenutak: snimka se još sprema na ovaj uređaj. |
| `more.leaguesIdle` | A rung higher every week | Svaki tjedan prema višoj ligi |
| `more.leaguesNoPoints` | {rung}, no points yet this week | {rung}, ovaj tjedan bez bodova |
| `duration-words.days.one` | {n} day | {n} dan |
| `duration-words.days.other` | {n} days | {n} dana |
| `duration-words.days.few` | (the third form) | {n} dana |
| `duration-words.aDay` | a day | jedan dan |
| `duration-words.hours.one` | {n} hour | {n} sat |
| `duration-words.hours.other` | {n} hours | {n} sati |
| `duration-words.hours.few` | (the third form) | {n} sata |
| `duration-words.anHour` | an hour | sat vremena |
| `duration-words.underAnHour` | less than an hour | manje od sat vremena |

## 3. The lines I am not sure of

The first ten are the ones I am least sure of.

| Key | English | Croatian | The other choice | Why |
| --- | --- | --- | --- | --- |
| `tv.remember` | Remember for {tv} | Zapamti za ovaj TV: {tv} | `Zapamti za {tv}`, with `thisTv` = `ovaj TV` | With `thisTv` (`bez imena`) a TV that gave no name reads `Zapamti za ovaj TV: bez imena`. The other choice is smooth there, and right for a model's name (`LG webOS TV OLED48C24LA`), but a name in words would need an ending (`Dnevna soba`: `za Dnevnu sobu`). I kept the way round of the start message. A message of its own would end the question (section 7). |
| `delete-account.goesBoards` | Leaderboard entries and any unspent credits | Rezultati na tablicama i svi neiskorišteni krediti za pjesme | `… i eventualni neiskorišteni krediti za pjesme`; `… i neiskorišteni krediti za pjesme` | "any unspent credits": `svi` says that none is left out, and can be read as if there were some. `Eventualni` is an office's word. `Krediti` alone are a bank's, so the songs stand beside them, as the glossary asks. |
| `onboarding-skip-ask.keep` | Keep going | Ne, nastavi | `Samo dalje` (the glossary's "Keep going") | It answers `Preskočiti otisak glasa?`, and there `Samo dalje` would read as "go ahead, skip it". German, French, Spanish and Italian all put their "No" in front for the same reason. |
| `onboarding.findRangeAgain` | Find my range again | Izmjeri raspon opet | `Ponovo izmjeri raspon`; `Opet izmjeri raspon` | The first is what one would say, but it is 161.0 px, and the row of two buttons is then 295.6 px, too wide on a phone of 320 px. Mine is 139.5 px, and `opet` stands at the end as in the glossary's `Poslušaj opet`. The second is 141.6 px; with `opet` in front it sounds like a complaint. |
| `more.leaguesNoPoints` | {rung}, no points yet this week | {rung}, ovaj tjedan bez bodova | `{rung}, ovaj tjedan još bez bodova` | "yet" is not said. With `još` the line is 236.8 px, and a phone of 360 px has 230.5. |
| `settings.privacyLine` | Only you can hear you. | Tvoj glas čuješ samo ti. | `Čuješ se samo ti.`; `Nitko osim tebe te ne čuje.` | Four words of English with two meanings. Mine names the voice, so it cannot mean "only you are heard". |
| `keep.twin` | You share a range with {twin}. | Raspon poput tvog ima {twin}. | `Tvoj raspon se preklapa s još jednim: {twin}.` | The name has to be the subject, so the range comes first. The other choice is longer and a little stiff. |
| `sync-devices.selectMissing` | Select missing | Odaberi one koje nedostaju | `Odaberi pjesme koje nedostaju` | The glossary's row, word for word. On the button no noun stands beside `one`, so the row may want the noun. |
| `crash.line` | We've encountered an unexpected issue and had to suspend the current session. | Zbog neočekivanog problema aplikacija se zaustavila. | `Zbog neočekivanog problema tvoje vježbanje je prekinuto.` | "had to suspend the current session" is a developer's sentence. Mine says what the singer sees, and leaves the session out. |
| `local-progress.stayed.one` | This account was created on another device, so it starts with its own history. The {progress} you did here is still on this device, and still on screen. | Ovaj račun je izrađen na drugom uređaju, pa kreće sa svojom poviješću. Sve što je nastalo ovdje i dalje je na ovom uređaju i na zaslonu: {progress}. | `Na ovom uređaju ostaje, i dalje na zaslonu: {progress}.` (the start message) | Mine keeps the start message's colon and says "you did here" without a past tense: `Sve što je nastalo ovdje`. |
| `cloud-group.deleteLabel` | Deleting your account does not cancel it | Ako izbrišeš račun, pretplata se i dalje naplaćuje | `Brisanje računa ne otkazuje pretplatu` (263.4 of 288 px, one row; mine is two) | LEGAL. It is the glossary's own sentence (section 8). It says what follows (the bills go on) where the English says what does not happen, and `cloud-group.deleteLine` under it says the rest. The other choice is nearer to the letter. |
| `alley.headline` | Pick a room. Make a sound. | Odaberi sobu. Neka se čuje. | `Odaberi sobu. Pusti glas.` | "Make a sound" is any sound, so mine asks for no singing yet. |
| `onboarding.startHere` | Start here: the Sing room. | Kreni odavde: soba Pjevanje. | `Kreni od sobe Pjevanje.` | The room's name stays as it is, behind a colon. |
| `onboarding.startHighFlat` | Good start. The high notes want a little more lift. | Dobar početak. Visoke tonove podigni još malo. | `Dobar početak. Visoki tonovi traže još malo zamaha.` | "want a little more lift": the English is a picture, mine is an order one can follow. `Podigni` is said of the notes here, and not of the singer's volume. |
| `onboarding-skip-ask.body` | About 20 seconds of singing gets you your range, your voiceprint and your voice twin. | Pjevaj oko 20 sekundi i dobit ćeš svoj raspon, otisak glasa i glas blizanac. | `Za oko 20 sekundi pjevanja dobivaš svoj raspon, otisak glasa i glas blizanac.` | Mine is said to the singer, as German, French and Spanish do it. |
| `keep.findRange` | Find your range first. About 20 seconds. | Prvo pronađi svoj raspon. Traje oko 20 sekundi. | `Prvo pronađi svoj raspon: oko 20 sekundi.` | The time needed its verb. |
| `more.accountSignedIn` | Signed in as {name} | Račun: {name} | `Prijava: {name}` | The glossary's row. "Signed in" itself is not said. |
| `account.addsTitle` | An account adds | Što dobivaš uz račun | `Uz račun dobivaš` | The English is the first half of a sentence that the list finishes. Mine is a heading of its own. |
| `account.boardsSub` | Leagues, Legends and the leaderboard | Lige, Legend i opća tablica | `Lige, Legend i ukupni poredak` | The glossary has no word for "the leaderboard" beside the leagues' and Legend's. `Ljestvica` is the scale. |
| `account.relayNote` | Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android. | Tvoja privatna Appleova adresa. Zapiši je: njome se prijavljuješ na webu ili Androidu, a kod ti stiže e-poštom. | `… njome i kodom iz e-pošte prijavljuješ se na webu ili Androidu.` | Two facts in one breath: which address, and where the code comes. |
| `account.clearTakes.phone` | They are only on this phone, so they cannot come back. Your history and voiceprints stay. | Snimke su samo na ovom telefonu, pa se izbrisane ne mogu vratiti. Povijest i otisci glasa ostaju. | `Samo su na ovom telefonu, pa se ne mogu vratiti.` | Mine names the takes again and says which ones cannot come back (`izbrisane`). The same in `account.clearPrintsHere`. |
| `settings.usageCountsLine` | Counts app opens, sign-ups, sessions and the steps you reach, under a random ID. Never your name or your voice. | Brojimo otvaranja aplikacije, nove račune, vježbanja i korake do kojih dođeš, uz nasumični identifikator. Nikad tvoje ime ni tvoj glas. | `vježbe` for "sessions" | `Vježbe` are the exercises; what is counted is each time somebody practices. |
| `update-screen.text.phone` | Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone. | Verzija {version} više ne radi s poslužiteljima aplikacije Mercury Pitch. Tvoje snimke i pjesme ostaju na ovom telefonu. | `… s našim poslužiteljima.` | The glossary allows `naši poslužitelji` only for splitting a song, and has no row for this. |
| `microphone.latencyIntro.phone` | Your phone takes a moment to play a sound and another to hear one. Over that gap a note you sing lands late against the melody. This plays a few clicks through the speaker, listens for them, and measures the gap. | Tvom telefonu treba trenutak da pusti zvuk i još jedan da ga čuje. Zbog toga ton koji pjevaš kasni za melodijom. Ova provjera pušta nekoliko klikova kroz zvučnik, sluša ih i mjeri to kašnjenje. | `U tom razmaku ton koji pjevaš zakasni za melodijom.` | "Over that gap" became the reason, `Zbog toga`. |
| `microphone.autoCalibrateLine` | Listens to the room for a second, then sets Room noise | Aplikacija jednu sekundu sluša zvukove oko tebe pa podesi postavku „Buka” | `Sluša prostoriju jednu sekundu, pa podešava „Buka”` | `Soba` is a room of the app, so the room is what sounds around the singer. |
| `room-noise.noisyLine` | A loud room: ignores more of it, and more of you with it | Za bučna mjesta: aplikacija zanemaruje više buke, a s njom i više tvog glasa | `Bučna prostorija: …` | The same: `mjesta` for "a room". |
| `storage.kept.phone` | Kept by Mercury Pitch on this phone | Toliko zauzima Mercury Pitch na ovom telefonu | `Mercury Pitch na ovom telefonu čuva` | The heading over a size. Mine says that it is a size. |
| `storage.songsLine.one` | {n} song. The originals are still in Files. | {n} pjesma. Izvornik je i dalje u aplikaciji „Datoteke”. | `{n} pjesma. Izvornici su i dalje u aplikaciji „Datoteke”.` | The form is for 1 song, and also for 21 and 31. The singular is exact for one and general for 21; the English has the plural for one song too. |
| `sign-in.newHere` | New here? Any of these sets up your account as you sign in. | Prvi put ovdje? Koji god način odabereš, prijavom se izrađuje i tvoj račun. | `Prvi put ovdje? Svaki od ovih načina izrađuje ti račun.` | Mine says when: with the sign-in. |
| `sign-in.accept` | By continuing you accept the {terms} and the {privacy}. | Nastavkom prihvaćaš {terms} i {privacy}, oboje na engleskom. | `… {terms} (na engleskom) i {privacy} (na engleskom).` | The glossary wants every English page announced; one `oboje na engleskom` for the two reads better. |
| `sign-in.offlineTitle` | Mercury Pitch could not reach your account. | Mercury Pitch ne može doći do tvog računa. | `Tvoj račun trenutačno nije dostupan.` (as `account.offlineTitle`) | The two English titles differ, so I kept two. |
| `voiceprint-ask.bodyOne.phone` | A voiceprint made on this phone before signing in is not part of this account yet. | Otisak glasa nastao na ovom telefonu prije prijave još nije na ovom računu. | `Otisak glasa izmjeren na ovom telefonu …` | "made": a voice is `izmjeren`, a voiceprint is what stays of it, so `nastao`. |
| `tv.showsTv` | What {tv} shows | {tv}: što prikazuje | `Što prikazuje {tv}` | Only a screen reader says it. The name comes first, as in German and French. |
| `local-progress.record` | What starts empty is the account's own record of it: your streak, badges, achievements and practice calendar were all kept under the signed-out you. | Na samom računu zasad je prazno: tvoj niz, značke, postignuća i kalendar vježbanja ostali su uz ono što je spremljeno prije prijave. | `… vode se bez prijave` | "kept under the signed-out you": the English is a joke that Croatian would have to explain. |
| `local-progress.byHand` | Moving it onto your account is something we still do by hand. Send us a note and we will take care of it. | Premještanje rezultata na tvoj račun zasad radimo ručno. Piši nam i pobrinut ćemo se za to. | `Zasad to radimo ručno.` | The noun comes from the button under it (`Zatraži premještanje`). |
| `control-names.rest` | Rest countdown | Pauza do sljedećeg retka | `Odbrojavanje pauze` | Only a screen reader says it. The row of dots fills until the next line comes, and mine says so. |
| `karaoke-settings.findReadyLine` | Reads each song's singing while the Karaoke room is open and nothing plays. Off, a song is ready once you turn its notes on. | Dok je soba Karaoke otvorena, a glazba ne svira, aplikacija analizira vokal svake pjesme, pa je možeš pronaći pjevanjem. Kad je to isključeno, pjesma je spremna čim uključiš njezine note. | `Analizira vokal svake pjesme dok je soba Karaoke otvorena, a ništa ne svira. …` | The switch is called `Pripremi pjesme za Mercury Sing`, so mine says what that means: `pa je možeš pronaći pjevanjem`. |
| `device-link.asking` | {device} is asking to sign in to your account. It will have access to your library, your progress and your credits. | {device} traži prijavu na tvoj račun. Taj uređaj imat će pristup tvojoj zbirci, napretku i kreditima za pjesme. | `… i kreditima.` | The same `krediti za pjesme` as in `delete-account.goesBoards`. |
| `singer-more.moreAbout` | More about {name} | Opcije za osobu: {name} | `Više o osobi: {name}` | Nothing "about" the singer opens, but Report and Block. A button's name for a screen reader. |
| `singer-sheet.accountTitle` | Sign in to report or block | Za prijavu osobe ili blokiranje treba račun | `Prijavi se pa prijavi ili blokiraj osobu` | The two verbs are one word in Croatian. Mine says what is needed, an account. |
| `singer-sheet.full` | You have blocked as many singers as you can. Unblock someone in Settings, Blocked singers, first. | Dosegnut je najveći broj blokiranih osoba. Prvo nekoga deblokiraj u postavkama, pod „Blokirane osobe”. | `Popis blokiranih osoba je pun.` | Shorter; mine keeps "as many as you can". |
| `sync-devices.receiveName` | Receive songs on this device | Primi pjesme na ovom uređaju | `Primi pjesme na ovaj uređaj` | Both are said. The heading and the hint that quotes it have the same form. |
| `sync-devices.thisSong` | this song | bez naslova | `ova pjesma` | It stands behind `Pošalji pjesmu:`, for a screen reader (section 7). |
| `sync-devices.sent` | Sent | Poslano | `Poslana` | A state under the song's title; it agrees with nothing, as the other states there. |
| `sync-reason.nothingEncoded` | Encoding produced no output. | Kodiranje zvuka nije uspjelo. | `Kodiranje nije dalo nikakav zvuk.` | What a singer can do with it is the same, so mine is the short one. |
| `server-answers.two_factor_expired` | That sign-in expired. Enter your password again. | Vrijeme za tu prijavu je isteklo. Upiši lozinku ponovo. | `Ta prijava je istekla.` | That would be the session. What ran out is the time for the code. |
| `server-answers.test_account_inactive.revoked` | Testing account revoked | Testni račun je ukinut | `Testni račun je opozvan` | `Opozvan` is said of an ambassador, or of a permission. |
| `account-errors.unreachable` | Can't reach Mercury Pitch's servers from this network. Recordings still save on this device, but your streak won't update. | Na ovoj mreži Mercury Pitch ne odgovara. Snimke se i dalje spremaju na ovaj uređaj, ali tvoj niz se ne produljuje. | `Mercury Pitch nije dostupan s ove mreže.` | The glossary's `nije dostupno s ove mreže` has no subject in a whole sentence, and with the app's name it would need a gender. I took its other form, `ne odgovara`. |
| `account-errors.notSignedIn` | Not signed in | Nema prijave | `Bez prijave` | The glossary's title for the state. |
| `app-notices.runNotSaved` | Your run was scored, but it could not be saved to your account. Check your connection and try another run. | Rezultat ovog kruga nije spremljen na tvoj račun. Provjeri vezu i probaj još jedan krug. | `Krug je ocijenjen, ali nije spremljen na tvoj račun. …` | "was scored" is in `Rezultat`. No `otpjevaj`: the notice also comes after an exercise that is tapped. |
| `language.inProgress` | Translation in progress. Some screens are still in English. | Prijevod je u izradi. Neke stranice su još na engleskom. | `Neke stranice su i dalje na engleskom.` | The glossary prefers `i dalje`, but here it is about to end, which is what `još` says. |
| `licenses.creditBy` | {name} by {by}, {license}. | {name}, {by}, {license}. | `{name} ({by}), {license}.` (the start message) | The glossary has a row for it, with the comma, and the glossary decides. |
| `legends.Old Acquaintance` | Old Acquaintance | Stara poznanstva | `Stari prijatelji`; `Auld Lang Syne` | The glossary: a title by what is sung, not word for word. The song has no Croatian title that everyone knows, so mine says what its words say. |
| `legends.The Long Calm` | The Long Calm | Ave Maria, u jednom dahu | `Duga tišina` | The same rule: the piece, and what it asks for. |
| `legends.The Run` | The Run | Greensleeves, ton po ton | `Niz tonova` | The same rule, and `niz` is the streak here. |
| `legends.The Deep End` | The Deep End | Duboka voda | `Na dno` | `Duboka voda` is what one is thrown into, as in English. |
| `legends.The Impossible Note: Vincerò: line` | Hold Puccini’s soaring B4 on “Vincerò”: the tenor money note. Match the rise and land it clean. | Drži Puccinijev blistavi B4 na riječi „Vincerò”: zbog tog tona tenori pune dvorane. Prati uspon melodije i pogodi taj ton čisto. | `… najslavniji tenorski ton.` | "the tenor money note": mine keeps the money, as full halls. |

## 4. Budgets raised

| File | Key | From | To | The text | Its width | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `apps/mercurypitch/src/shell/screen-titles.messages.ts` | `harmony` | 8 | 9 | `Dvoglasje` | 81.0 px (Inter 600, 17 px); 66.7 px on a phone of 320 px | 84.7 px beside its two pills; 68.7 px |
| `src/components/crash.messages.ts` | `time` | 5 | 7 | `Vrijeme` | 51.6 px (Inter 600, 11 px, capitals), its row 258 px beside a time of 24 hours | 262 px, the row on a phone of 320 px. The English is 29.1 px, beside a time with AM or PM |

Each has its line in the note over the budgets. The first is the one the start message named; the second is mine.

## 5. The glossary

### A mistake in how its widths were measured

The widths of words with `č ć đ š ž` are too small. The ruler behind them (`/tmp/claude-0/s/005646870485/scratchpad/glossary-es-2/measure.mjs`, line 23) loads the font with the letters `áéñ…`, so the second file of Inter (latin-ext) was not there yet and those letters were drawn in another face. Each `č ć š ž` is about 0.135 em wider than it says (2.3 px at 17 px), each `đ` about 0.065 em (1.1 px).

I measured every row of section 4.6 again. **All still fit but one**: `Otisak {date}` on Progress' voice card (Inter 700, 22 px, room for 222.2 px), where three dates of 1,116 are over by up to 0.6 px: `Otisak 30. ožu 2026.` 222.8, `Otisak 20. ožu 2026.` 222.5, `Otisak 30. ožu 2025.` 222.4. It belongs to another part.

| Text | In the glossary | True | Room |
| --- | --- | --- | --- |
| `Račun (row, 500)` | 48.6 | 50.9 | 240 |
| `Brisanje računa (title)` | 125.3 | 127.6 |  |
| `Zviježđe glasova (title)` | 135.2 | 138.1 |  |
| `Izvješće o slušanju (title)` | 147.8 | 155.6 |  |
| `Preskoči stanicu` | 101.7 | 103.5 | 107 |
| `Četvrti` | 64.7 | 66.4 | 70.9 |
| `Vježbaj dalje, Merc vodi` | 345.2 | 349.0 | 358 |

For the parts that are still to be written: `python3 /tmp/claude-0/s/005646870485/scratchpad/i18n-hr-1/tools/hr.py 600 17 240 "Račun"` measures with the true letters, with no browser (weight, size, room, text; `~` is a no-break space).

### Rows I propose

| English | Croatian | Why, and where |
| --- | --- | --- |
| the leaderboard (beside the leagues' and Legend's) | `opća tablica` | `account.boardsSub`. The glossary has `tablica` for a board, and nothing for the one of everybody. |
| Opening the microphone | `Uključivanje mikrofona` | The welcome, the First note and the room kit say it, and parts 1 and 2 have it alike. |
| Keep going, as the answer to "Skip …?" | `Ne, nastavi` | `Samo dalje` would mean "go ahead, skip". |
| climb (a melody, a voice) | `penjati se`, `popeti se`: `fraza se penje do B` | The row "climb (the ladder)" turns `penjati se` down. For a melody it is the word. |
| Time (when it happened) | `Vrijeme` | The name `Time` is `Ritam`, and its row turns `Vrijeme` down. On the crash screen it is the clock. |
| servers (an old version no longer works with them) | `poslužitelji aplikacije Mercury Pitch` | `update-screen.text`. The row on our servers has no place for it. |
| move (progress onto an account) | `premještanje`, `Zatraži premještanje` | `local-progress`. |
| a voiceprint made on this phone | `nastao na ovom telefonu` | `voiceprint-ask`. `Izmjeren` is the voice. |
| your practice is safe | `na sigurnom` | `account.offlineBody`. `Siguran` would need a gender. |
| could not save that (a choice) | `Izbor nije spremljen.` | `account.boardsNotSaved`. |
| spam folder; spam (a reason to report) | `mapa neželjene pošte`; `Neželjeni sadržaj` | `sign-in.codeStillNothing`, `singer-sheet`. |
| input level (what the meter shows) | `razina ulaznog zvuka` | Beside `ulazna glasnoća`, which is the gain. |
| set by hand | `Ručno podešeno` | `room-noise.setByHand`. |
| details (Copy details) | `pojedinosti` | `this-phone.copyDetails`. |
| None (of songs) | `Nijedna` | `settings-cloud.songsNone`; it agrees with `pjesma`. |
| the score (the printed music a piece comes from) | `izvorne note` | A legend's line. `Partitura` is on the list of banned words. |
| the other device left | `Drugi uređaj je napustio sinkronizaciju.` | `sync-reason.left`, `sync-reason.restPeerGone`, `sync-session.peerLeft`. |
| {n} more queued | `još {n} čeka`, `još {n} čekaju` | `sync-summary.queued`. |
| a song needs {size} | `pjesmi treba {needs}` | `sync-reason`. |
| revoked (an account) | `ukinut` | Beside `obustavljen`, which can end. |
| as many as you can | `Dosegnut je najveći broj …` | `singer-sheet.full`. It has no gender. |
| More about {name} (the button with three dots) | `Opcije za osobu: {name}` | `singer-more`. |
| a notice of two sentences | ends in a full stop | In English some end without one (`verify-email.confirmed`, `verify-email.expired`, `app-notices.audioBlocked`, `app-notices.audioInterrupted`). |

### Rows I think are wrong, or not whole

- **Section 6, "Two sentences"**: `{n} pjesma nije uklonjena. Još je na ovom telefonu.` The rules of section 8 ask for `i dalje` where a thing goes on, and Storage's button says `Izbriši`. I wrote `{n} pjesma nije izbrisana. I dalje je na ovom telefonu.`
- **"our servers (they do not answer)"**: `nije dostupno s ove mreže` cannot be the end of a sentence about `Mercury Pitch` (which gender?). I wrote `Na ovoj mreži Mercury Pitch ne odgovara.`
- **"Select missing"**: `Odaberi one koje nedostaju` is "said of `pjesme`", but the button has no `pjesme` beside it. I followed the row; `Odaberi pjesme koje nedostaju` would stand by itself.
- **"Listening"** has two rows, in 4.2 and 4.5. Parts 1 and 2 read them so: `Mikrofon uključen` on a chip or under the mic, `Mikrofon sluša. Dodirni za kraj` as the button's name for a screen reader. One row could say it.

## 6. One English text, two Croatian ones

46 English texts. 13 for a reason of their own:

| English | Croatian | Why |
| --- | --- | --- |
| Privacy policy | `Privatnost (na engleskom)` (`about.privacyPolicy`); `obavijest o privatnosti` (`sign-in.privacy`) | In About it is a row that opens an English page, and says so. In `sign-in.accept` it is a link inside a sentence, in the accusative; that sentence says `oboje na engleskom`. |
| Contact us | `Kontakt` (`about.contact`); `Piši nam` (`blocked-list.contactUs`, `singer-sheet.contactUs`) | A row in About, beside other nouns; a button under a line that says `piši nam`. |
| Sign in | `Prijavi se` (`account.rowValue`, `blocked-list.signIn`, `device-link.signIn` and more); `Prijava` (`sign-in.sheet`, `sign-in.titleMethods`) | The button is an order; the sheet's title is the noun. |
| Signed out | `Nema prijave` (`account.signedOutTitle`); `Odjava je uspjela` (`account.signedOut`) | The state, as a title; and what has just worked, as a notice. |
| Off | `Isključena` (`account.off`); `Isključen` (`settings.microphoneOff`, `this-phone.microphoneOff`) | It agrees with its row: `potvrda` (f), `mikrofon` (m). |
| Sign out | `Odjavi se` (`account.signOut`, `account.signOutConfirm`); `Odjavi` (`devices.signOut`) | Oneself, with `se`; another device in the list, without it. |
| Blocked | `Blokirane osobe` (`blocked-list.listTitle`); `Blokirana osoba` (`blocked-list.blocked`) | The heading over the list; under one singer's name, where the day cannot be read. |
| Delete account | `Izbriši račun` (`delete-account.button`); `Brisanje računa` (`screen-titles.delete-account`, `settings.deleteAccount`) | The button is an order; the row and the title name the thing. |
| Lyrics | `Tekst pjesme` (`karaoke-settings.lyrics`); `Tekst` (`tv.lyrics`) | The glossary: `tekst pjesme` where any other text is near, as in Karaoke's settings. In the TV's chooser the short word has its line under it, `Tekst preko cijelog zaslona`. |
| Got it | `U redu` (`local-progress.ok`); `To je to` (`onboarding.gotIt`) | It closes a notice; and Merc says it when a note has landed ("got it", he caught it). |
| Room noise | `Buka` (`microphone.roomNoise`); `Pozadinska buka` (`room-noise.group`, `screen-titles.room-noise`) | A row with its value beside it, where the long one does not fit; the screen's title and its group. |
| Not available | `Nije dostupan` (`microphone.notAvailable`); `Nije dostupno` (`this-phone.notAvailable`) | It agrees with its row, `Ulaz` (m); in the other list it stands on any row, so it is in the neuter. |
| About | `O aplikaciji` (`screen-titles.about`); `Informacije` (`settings.about`) | The screen's title; the group's heading in Settings, over more than the app itself. |

The other 33 are the forms of one plural (`few` beside `other`, and `one` where the English gives a language more forms):

- {n} runs: `{n} krugova`; `{n} kruga`
- {n} voiceprints: `{n} otisaka glasa`; `{n} otiska glasa`
- {n} takes, only on this phone: `{n} snimki, samo na ovom telefonu`; `{n} snimke, samo na ovom telefonu`
- {n} takes, only on this iPad: `{n} snimki, samo na ovom iPadu`; `{n} snimke, samo na ovom iPadu`
- {n} takes, only on this tablet: `{n} snimki, samo na ovom tabletu`; `{n} snimke, samo na ovom tabletu`
- Loaded "{name}" ({n} notes): `Učitano: „{name}” ({n} nota)`; `Učitano: „{name}” ({n} note)`
- Blocked {n} months ago: `Prije {n} mjeseci`; `Prije {n} mjeseca`
- {n} months ago: `prije {n} mjeseci`; `prije {n} mjeseca`
- {n} hours: `{n} sati`; `{n} sata`
- {n} more songs: `još {n} pjesama`; `još {n} pjesme`
- {n} songs on their way: `{n} pjesama na putu`; `{n} pjesme na putu`
- {n} new songs to sing: `{n} novih pjesama za pjevanje`; `{n} nove pjesme za pjevanje`
- {n} songs ready: `{n} pjesama je spremno`; `{n} pjesme su spremne`
- {n} melodies: `{n} melodija`; `{n} melodije`
- about {n} octaves: `oko {n} oktava`; `oko {n} oktave`
- about {n} and a half octaves: `oko {n} i pol oktava`; `oko {n} i pol oktave`
- All {n}. Clean.: `Svih {n} tonova je čisto.`; `Svaki od {n} tona je čist.`; `Sva {n} tona su čista.`
- {n} songs: `{n} pjesama`; `{n} pjesme`
- {n} songs · {size}: `{n} pjesama · {size}`; `{n} pjesme · {size}`
- Clear {n} takes?: `Izbrisati {n} snimki?`; `Izbrisati {n} snimke?`
- Clear {n} voiceprints?: `Izbrisati {n} otisaka glasa?`; `Izbrisati {n} otiska glasa?`
- {n} songs. The originals are still in Files.: `{n} pjesama. Izvornici su i dalje u aplikaciji „Datoteke”.`; `{n} pjesme. Izvornici su i dalje u aplikaciji „Datoteke”.`
- Remove {n} imported songs?: `Izbrisati {n} uvezenih pjesama?`; `Izbrisati {n} uvezene pjesme?`
- {n} songs could not be removed. They are still on this phone.: `{n} pjesama nije izbrisano. I dalje su na ovom telefonu.`; `{n} pjesme nisu izbrisane. I dalje su na ovom telefonu.`
- {n} songs could not be removed. They are still on this iPad.: `{n} pjesama nije izbrisano. I dalje su na ovom iPadu.`; `{n} pjesme nisu izbrisane. I dalje su na ovom iPadu.`
- {n} songs could not be removed. They are still on this tablet.: `{n} pjesama nije izbrisano. I dalje su na ovom tabletu.`; `{n} pjesme nisu izbrisane. I dalje su na ovom tabletu.`
- Send {n} songs ({size}): `Pošalji {n} pjesama ({size})`; `Pošalji {n} pjesme ({size})`
- {n} more waiting to be sent: `Još {n} pjesama čeka slanje`; `Još {n} pjesma čeka slanje`; `Još {n} pjesme čekaju slanje`
- {line} · {n} more queued: `{line} · još {n} čeka`; `{line} · još {n} čekaju`
- {n} voiceprints made on this phone before signing in are not part of this account yet.: `{n} otisaka glasa nastalih na ovom telefonu prije prijave još nije na ovom računu.`; `{n} otisak glasa nastao na ovom telefonu prije prijave još nije na ovom računu.`; `{n} otiska glasa nastala na ovom telefonu prije prijave još nisu na ovom računu.`
- {n} voiceprints made on this iPad before signing in are not part of this account yet.: `{n} otisaka glasa nastalih na ovom iPadu prije prijave još nije na ovom računu.`; `{n} otisak glasa nastao na ovom iPadu prije prijave još nije na ovom računu.`; `{n} otiska glasa nastala na ovom iPadu prije prijave još nisu na ovom računu.`
- {n} voiceprints made on this tablet before signing in are not part of this account yet.: `{n} otisaka glasa nastalih na ovom tabletu prije prijave još nije na ovom računu.`; `{n} otisak glasa nastao na ovom tabletu prije prijave još nije na ovom računu.`; `{n} otiska glasa nastala na ovom tabletu prije prijave još nisu na ovom računu.`
- {n} voiceprints saved to your account.: `{n} otisaka glasa je spremljeno na tvoj račun.`; `{n} otisak glasa je spremljen na tvoj račun.`; `{n} otiska glasa su spremljena na tvoj račun.`

## 7. Messages that are cut so that Croatian cannot say them well

None is wrong as it stands. Each would be better with what the last column says.

| Message | Where the code puts it together | What it says now | What the code would have to do |
| --- | --- | --- | --- |
| `tv.remember` + `tv.thisTv` | `apps/mercurypitch/src/shell/tv/tv-copy.ts:52` | `Zapamti za ovaj TV: bez imena` | A message of its own for a TV without a name (as `connectedUnnamed` is): `Zapamti za ovaj TV`. |
| `sync-devices.sendSong` + `thisSong` | `src/components/sync/SyncDevicesModal.tsx:734` | `Pošalji pjesmu: bez naslova` | A message of its own for a song without a title: `Pošalji ovu pjesmu`. |
| `sync-devices.connected`, `connectedFree` + `anotherDevice` | `src/components/sync/SyncDevicesModal.tsx:415`, `418`, `430` | `Veza uspostavljena: drugi uređaj` | A message for a device without a name: `Uređaji su povezani`. |
| `sync-devices.selectInGroup` + `selectAll` or `selectMissing` | `src/components/sync/SyncDevicesModal.tsx:438`, `445` | `Odaberi one koje nedostaju (u ovoj grupi)` | Two whole messages, one for each choice: `Odaberi sve u ovoj grupi`. |
| `local-progress.stayed` + `sessions`, `days`, `both`, `nothing` | `src/features/account/local-progress-notice.ts:92` to `97`, `src/components/account/LocalProgressNotice.tsx:78` | `… na zaslonu: 12 vježbanja i 3 dana vježbe „Uspon”.` | Nothing more is needed than the colon; a sentence that has the number as its subject would have to be a plural of the whole sentence. |
| `account.fillLead` + `fillNone` or `fillCounts` | `apps/mercurypitch/src/shell/settings/account-copy.ts:235`, `250`, `251` | `… na ovom telefonu: još nema krugova ni otisaka glasa.` | A whole sentence for an account with nothing in it: `Na tvom računu još nema krugova ni otisaka glasa.` |
| `sign-in.accept` + `terms`, `privacy` | `apps/mercurypitch/src/shell/settings/SignInSheet.tsx:91`, `99`, `104` | `Nastavkom prihvaćaš uvjete korištenja i obavijest o privatnosti, oboje na engleskom.` | Nothing: the two links are used only here, so they stand in the accusative. |

## 8. English lines that are not true of what the screen does

- `legends "Amazing Grace: Pure Control: line"`: "sing the opening line smooth and steady, any key that suits your voice". A Legend is never transposed (`apps/mercurypitch/src/shell/legend/legend-take.ts`, lines 8 and 193), so there is no key to choose. My line leaves it out: `Ova melodija najviše oprašta: otpjevaj prvi redak glatko i stabilno.`
- `sync-reason` (`src/lib/sync/sync-reason.messages.ts`): the note says that both devices read `stoppedSending` (line 48), `sentTooMuch` (68), `noRoomThere` (91), `noRoomThereUnnamed` (92), `notOnDevice` (100) and `cannotEncode` (108), and on one of the two "this device", "that device" or "the other device" is then the wrong one. The Croatian is true on both: `Slanje je stalo. …`, `Te pjesme nema na uređaju koji šalje.`

## 9. For whoever joins the parts

**The test of the crash question** (`src/tests/reset-question.test.tsx`, `IN_WORDS`) lists each language's words by hand, and I may not change a test. The Croatian ones, as they stand in `crash.resetLine`:

| Kind | hr |
| --- | --- |
| `melodies` | `melodije` |
| `practiceHistory` | `povijest vježbanja` |
| `scores` | `rezultati` |
| `voiceprints` | `otisci glasa` |
| `lessonProgress` | `napredak u lekcijama` |
| `plan` | `raspored vježbanja` |
| `customScales` | `vlastite ljestvice` |
| `annotations` | `bilješke` |
| `lyricTimings` | `nedovršene sinkronizacije teksta` |

**Beside part 2** (its texts read, nothing of it changed): 34 English texts stand in both parts, and 30 have the same Croatian. The other four differ for a reason: "Clear" is a backdrop's name there (`Jasna`), "Lip roll" is the short `Usne` on the Warm-up path, "Remove" takes one song out (`Ukloni`), and "Skip" over a demo is `Preskoči primjer`. Parts 3, 4 and 5 were not written yet. The script that compares two of them: `python3 /tmp/claude-0/s/005646870485/scratchpad/i18n-hr-1/tools/cross.py <side by side of one> <side by side of the other>`.

**Side by side**: `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr-1/side.md` has every text with its English (made after the last commit).
