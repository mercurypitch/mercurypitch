# Mercury Pitch 1.0: App Review notes for both stores (draft)

Read from main at `6ceda7782`, through git, with no checkout. The 1.0 store builds carry
Mercury Pitch Cloud, as you decided. Every paste block is plain ASCII, so its characters and bytes are
the same number; a line break counts as one. The counts were made by a script from the blocks.

## 1. For you

### What to fill in, and where

**App Store Connect, the version page, App Review Information**

- **Sign-in required:** check it.
- **User name:** the email address of the demo account you make on the website (list line
  `rev-account`). **Password:** that account's password. You type both; neither is in this file.
- **Notes:** the block in section 2. Replace `[OWNER: sample song link]` with the address first. The
  block is 3818 of 4000 bytes, so the address may add up to 207 bytes.
- Contact name, email and phone are on the same page and are not in this draft.

**Play Console, App content, Sign-in details**

Google's help pages now call this section "Sign-in details" (it was "App access"). Declare that all
or some of the app is restricted, then use "+ Add new instructions" four times, one per block in
section 3. Each set has a name, a user name, a password and "Any other instructions". Set 1 carries
the demo account. Sets 2 to 4 need no user name or password; if the form will not save without them,
put the demo account's in again. Put the review code where set 2 says
`[REVIEW CODE: the owner adds it in the form]`, and the sample song's address where set 3 says
`[OWNER: sample song link]`.

**Where a person signs in with an email and a password (the answer to `rev-account`)**

More (the fifth item in the bar), then Account. On the Account screen, the button **Sign in or create
an account** opens the **Sign in** sheet. Its first pane has Continue with Apple (iPhone only),
Continue with Google and Email me a code, and **no password field**. The link **Use a password
instead** under those buttons opens the second pane, **Sign in with a password**, with the fields
**Email** and **Password** and the button **Sign in**. So the password field shows only after one tap.
Settings, Account (the row says "Sign in" while signed out) leads to the same Account screen.

### Before you submit: the open points

1. **[OWNER: turn sandbox purchases on for production, for the review window.]** Apple's reviewer
   buys in the sandbox, and so do Play's license testers. Production grants songs and the
   subscription only for real purchases, unless the secret `REVENUECAT_SANDBOX_ON_PRODUCTION` is
   `bounded` on the production Worker and RevenueCat's production webhook sends "Production and
   Sandbox" events. Without it the reviewer pays, sees "You're subscribed", and gets no songs and no
   Merc rooms: a rejection. The order is in `workers/db-worker/src/revenuecat-sandbox.ts:27-41`: the
   secret first, then the webhook; after the review, the webhook back first, then the secret deleted.
2. **[OWNER: make the demo account and check it on a phone.]** Make it on the website with an email
   and a password. Then:
   - Confirm its email from the confirm link before you submit. A password account starts
     unconfirmed, and signing in to an unconfirmed account with Email me a code clears its password
     (`workers/db-worker/src/auth.ts:1494-1497`, `:2301-2318`). The notes ask the reviewers not to use
     the code, and a confirmed account is safe either way.
   - Keep Two-step sign-in off. With it on, the app asks for an authenticator code
     (`apps/mercurypitch/src/shell/settings/SignInSheet.tsx:301-337`), which neither store accepts.
   - Sign in to it once with the store build, by the steps in the notes.
3. **[OWNER: set up the review code before the Play submission.]** Issue it with
   `packages/purchase-kit/scripts/make-review-code.ts mercurypitch`, put the digest in the production
   Worker's secret `REVIEW_ACCESS_CODE_SHA256`, and the code in set 2. Without the secret the app says
   "Review access is not available yet." What one code allows, with the defaults (neither
   `REVIEW_ACCESS_SONGS` nor `REVIEW_ACCESS_ACCOUNTS` is set in `wrangler.jsonc`): 3 songs per account,
   once per account, 20 accounts ever (`workers/db-worker/src/review-access.ts:29-31`, `:57`). A guest on
   a fresh install is a new account each time, so each review that redeems as a guest uses one of the
   20. A review that redeems on the demo account can do it once; the next review on that account gets
   "This account has its review songs already." Make a new Play demo account for each submission, or
   leave set 2 as it is (it says a guest can redeem).
4. **[OWNER: decide whether the review code is enough for Play.]** The list line `rev-play-code` says
   "Pass when it grants access to Cloud". It grants Cloud's import (a few songs), and never the
   subscription (`review-access.ts:3-7`). So Google's reviewer gets each Merc room's free runs and then
   the offer, with no way past it: the rooms open only for a subscriber
   (`apps/mercurypitch/src/shell/free-taste-gate.ts:41-47`). Set 4 says so plainly. If that is not
   enough, it is a change to the grant, not to these notes.
5. **[OWNER: the sample song.]** Nothing in the repository will do. Its audio files are Merc's voice
   lines, the alley's ambience, drum and game samples, and `cookie-monster.wav` in the guitar assets;
   none is a song with a singing voice over music. The three example songs ship as separate voice and
   music stems, and those are not in the tree at all (only their notes and the manifest are; the native
   build stages the stems). Two ways to make one:
   - An excerpt of one example song's original mix. All three are CC BY 4.0 (the manifest's
     attribution, `apps/mercurypitch/native-only/karaoke/examples/manifest.json`), so a 60 to 90 second
     cut is allowed, with the credit the manifest gives and a note that it is an excerpt. "Goodbye to
     Spring" is the one the room cues first. The reviewer then sees the import make a second copy of a
     song the app already has, which also shows that the result is the same kind of thing as the
     examples.
   - A short recording of your own: a voice over a backing track you hold the rights to.
   Either way: an MP3, 60 to 90 seconds, under 5 MB, at a stable https address you control. Serve it
   with `Content-Disposition: attachment` if you can, so Safari and Chrome download it instead of
   playing it (the Apple notes say what to do if it plays). Put the same address in the Apple notes
   and in Play set 3.
6. **[OWNER: the subscription in both stores.]** The paywall shows the store's own price and offers
   Subscribe only with a price in view; with no plan from the store it says "Subscriptions are not
   available yet." (`src/features/karaoke-room/CloudOffer.tsx:19-28`, `:381`). So the subscription
   has to be live for review in each store: in App Store Connect, submitted with this version; in Play,
   active. The price is never in the notes: the reviewer sees the store's own (the list says 4.99 a
   month).
7. **Deleting the demo account is for good.** The notes show the reviewer where Delete account is,
   and an Apple reviewer often uses it. If they do, make the account again before the next
   submission. If you want a second account just for that, Apple's page says to put details of extra
   accounts in Notes; this draft leaves that out because it would put a password in the notes.
8. **Possible question under guideline 2.1, not covered in the notes.** The Rooms screen has three
   doors marked "Coming soon" (Piano, Drums, Guitar: `apps/mercurypitch/src/alley/alley-plate.ts`, the
   doors with `tab: null`; `alley-copy.ts:34`), while More still lists Piano and Guitar rows that open
   their tabs (`apps/mercurypitch/src/shell/MoreSheet.tsx:191-204`). The listing leaves Piano and Guitar
   out. If a reviewer asks, the plain answer is that those rooms come in a later version.

### What I could not check

- **Play's field labels and limits.** Google's help pages confirm the section's name, "+ Add new
  instructions", the "Any other instructions" field, at most five sets, and that credentials must be
  reusable, in English, and free of one-time codes and two-step checks. They did not show the labels of
  the other fields or any character limit, so the set names and the counts in section 3 are against no
  known limit. The longest block is 732 characters. If the console refuses one, split it into a
  fifth set.
- **Apple's limit** is confirmed: "The Notes field can contain up to 4000 bytes."
- **How long a separation takes.** The code says no number. "A few minutes" rests on the RunPod
  runbook (`docs/claude/RUNPOD.md:10`: about 2 to 3 minutes a song on a GPU), plus the upload the app
  itself estimates. Not timed on a phone for this draft.
- **What Manage subscription shows.** It opens RevenueCat's customer center
  (`apps/mercurypitch/src/shell/karaoke-subscription.ts:444-456`); I did not see it on a phone, so the
  notes say only "Manage or cancel".
- **The security check.** The sign-in sheet draws Cloudflare's check only when Cloudflare wants a tap
  (`SignInSheet.tsx:10-11`, `:418-426`). Whether a reviewer meets it cannot be read here, so the notes
  say "if".
- **The phone's file picker and the browser download** were not seen on a device; the steps follow the
  app's own words ("Pick a song from Files" on the iPhone, "Pick a song from your phone" on Android).
- **The version floor is not a trip for 1.0.** Production's floors are empty
  (`workers/db-worker/wrangler.jsonc:418-421`), and on main the app does not yet send its version with
  requests (nothing outside `src/lib/app-version.ts` names the header), so no build is refused. The
  notes say nothing about it.
- **Two things a reviewer could meet that the notes leave out, to stay short:** a signed-in account
  whose email is confirmed may get one free song a month, which the server can switch off, so Import may
  open Files without the offer (`src/features/karaoke-room/import-gate.ts:12-17`); and the launch gift
  is off on production. Neither changes a step.

### How the notes match the listing and the privacy answers

They use the listing's names and its Cloud facts (20 songs a month, carry over up to 50, MP3, M4A, WAV
or FLAC up to 12 minutes, free without a subscription: the Sing room, the Ear Lab drills and the example
songs), and promise no free song and no number of free runs beyond "one or three", which is what each
room's card counts. The microphone sentence is the one `privacy.md` asked the review notes to carry: the
voice stays on the phone, and the imported song is the only audio uploaded (A6). The deletion steps
show Delete account for a guest too, which is on main (PR 1529).

## 2. App Store: Notes

Paste into App Review Information, Notes. 3818 of 4000 bytes (and characters), before the sample
song's address replaces `[OWNER: sample song link]`.

```
Mercury Pitch is a singing practice app. Most of it works without an account. An account adds sync and Leagues. Mercury Pitch Cloud is an optional monthly subscription.

SIGN IN WITH THE DEMO ACCOUNT
1. Tap More, the last item in the bar, then Account.
2. Tap Sign in or create an account. The Sign in sheet opens.
3. Tap Use a password instead. The password field is on the next screen of the sheet, not the first.
4. Type the user name from the Sign-in fields into Email and the password into Password, then tap Sign in. If a security check appears under the form, tap it.
Please do not use Email me a code: the code goes to our inbox. Continue with Apple and Continue with Google are on the same sheet.

FIRST LAUNCH
The app opens on Rooms. The first time Sing opens, Merc asks for one note. Not now, top right, skips it. It may open the Mercury Pitch Cloud offer, which also has Not now.

MICROPHONE
The app asks for the microphone the first time you tap to sing. It shows your pitch as you sing. Your voice is measured on the iPhone and is not uploaded. If you refuse, tap Continue without the mic.

MERCURY PITCH CLOUD
It gives 20 songs a month to import into Karaoke (unused songs carry over, up to 50) and every Merc room as often as you like. Without it, the Sing room, the Ear Lab drills and the example songs are free, and each Merc room gives one or three free runs. The demo account has no subscription.
Subscribe: More, Settings, then See the plan under Mercury Pitch Cloud. The sheet shows the store's price, the renewal terms, Subscribe, Restore purchase, Terms and Privacy. A Merc room whose free runs are used opens the same sheet. After Subscribe, the songs arrive within a few minutes.
Restore: Settings, Mercury Pitch Cloud, Restore purchase.
Manage or cancel: Settings, Mercury Pitch Cloud, Manage subscription (shown once subscribed).
After Sign out, sign in again before you subscribe or import.

THE PAID FEATURE: IMPORT A SONG
1. On the iPhone, download our sample song: [OWNER: sample song link]. If it plays instead, press and hold the link and choose Download Linked File.
2. Tap More, then Karaoke.
3. Tap the song title at the top. Songs opens.
4. Tap Import a song and choose the file. With no songs to use, this opens the Mercury Pitch Cloud offer first.
5. Tap Separate. Keep the app open while the file is sent, about half a minute.
6. Our servers take the voice out. This can take a few minutes and carries on if you leave the app. A notice then says the song is ready to sing.
Import takes MP3, M4A, WAV or FLAC, up to 12 minutes and 50 MB. Only the chosen file is uploaded, never what the microphone hears.
The three songs under Examples in Songs come with the app and show a separated song without importing.

BACKGROUND AUDIO
A Karaoke song keeps playing when you leave the app or lock the screen, and its lyrics can stay in a small window. Both are switches in Settings, Karaoke: Keep playing in the background, and Show lyrics in a small window.

DELETE ACCOUNT
More, Settings, Delete account (under Account), then Delete account and Delete. It cannot be undone. For an account made with Sign in with Apple, Apple is told to forget the link. A guest's account can be deleted the same way. Deleting does not cancel Mercury Pitch Cloud; the screen says so.

OTHER SINGERS
Leagues and Legend (More, under Together) show the names of singers who turned on Show my name on public boards. Each name has a ... button with Report and Block. Reports reach us by email, and we read every report within a day. Names pass a word filter.

ALSO
No second device is needed. Signing in, buying and importing need a connection; singing and the example songs work offline. Mirroring to a TV is optional. Notifications are asked for only if you turn on Remind me tomorrow at 8:30 in the Ear Lab.
```

**User name field:** the demo account's email address. **Password field:** its password. You type
both in the Sign-in fields; the Notes refer to them as "the Sign-in fields".

## 3. Google Play: Sign-in details, four instruction sets

Counts are characters of "Any other instructions", which are also its bytes. Google states no limit on
its help pages (section 1).

### Set 1

- **Name:** `Demo account, password sign-in` (30 characters)
- **User name:** the demo account's email address (you type it)
- **Password:** its password (you type it)
- **Any other instructions:** 497 characters

```
Most of the app works without signing in. To sign in, tap More, the last item in the bar, then Account, then Sign in or create an account. On the Sign in sheet, tap Use a password instead. The password field is on that next screen. Type the user name into Email and the password into Password, then tap Sign in. If a security check appears under the form, tap it. No one-time code is needed. Please do not use Email me a code: the code goes to our inbox. Continue with Google is on the same sheet.
```

### Set 2

- **Name:** `Mercury Pitch Cloud review code` (31 characters)
- **User name and password:** none
- **Any other instructions:** 565 characters, before the code replaces the placeholder

```
Mercury Pitch Cloud is an optional monthly subscription. Its main feature is importing your own songs into Karaoke. This code gives a few songs to import without buying. It does not start a subscription.
1. Tap More, then Settings.
2. Under Rooms, tap Karaoke.
3. Under App review, tap Review access.
4. Type the code into Review code and tap Redeem. The app says how many songs are yours.
Code: [REVIEW CODE: the owner adds it in the form]
You can redeem it as a guest or signed in. Each account can redeem it once. After Sign out, sign in again before you redeem.
```

### Set 3

- **Name:** `Import a song` (13 characters)
- **User name and password:** none
- **Any other instructions:** 712 characters, before the address replaces the placeholder

```
Do this after the review code, without signing in or out in between.
1. On the device, download our sample song: [OWNER: sample song link]
2. Tap More, then Karaoke.
3. Tap the song title at the top. Songs opens.
4. Tap Import a song and pick the file.
5. Tap Separate. Keep the app open while the file is sent, about half a minute.
6. Our servers take the voice out. This can take a few minutes and carries on if you leave the app. A notice then says the song is ready to sing.
Import takes MP3, M4A, WAV or FLAC, up to 12 minutes and 50 MB. Only the chosen file is uploaded, never what the microphone hears. The three songs under Examples in Songs come with the app and show a separated song without importing.
```

### Set 4

- **Name:** `Merc rooms and other notes` (26 characters)
- **User name and password:** none
- **Any other instructions:** 732 characters

```
Merc rooms: in Sing, tap Exercises. Each room gives one or three free runs, then shows the Mercury Pitch Cloud offer. The review code gives songs, not the subscription, so it does not open more runs.
Microphone: asked the first time you tap to sing. It shows your pitch as you sing. Your voice is measured on the device and is not uploaded.
A Karaoke song keeps playing after you leave the app, and Android shows it in a notification. Its lyrics can stay in a small window. Both are switches in Settings, Karaoke.
Delete account: More, Settings, Delete account, then Delete account and Delete.
Names on Leagues and Legend boards have a ... button with Report and Block. We read every report within a day.
No second device is needed.
```

## 4. Claims table

Every sentence in sections 2 and 3, with what it rests on at `6ceda7782`. `app/` stands for
`apps/mercurypitch/src/`, `set/` for `apps/mercurypitch/src/shell/settings/`, `kr/` for
`src/features/karaoke-room/`, and `worker/` for `workers/db-worker/`. A sentence Play repeats from the
Apple notes points to the Apple row.

### Apple notes

| # | Sentence | Where it is true |
| --- | --- | --- |
| A1 | Mercury Pitch is a singing practice app. | `app/alley/alley-copy.ts:19-20`; `app/shell/shell-navigation.ts:58-66` (Rooms, Sing, Ear Lab, Progress, More) |
| A2 | Most of it works without an account. | `set/account-copy.ts:128-133` ("No account yet", practice kept on the phone); `kr/CloudOffer.tsx:107-108`; a guest can even buy: `app/shell/karaoke-subscription.ts:29-32` |
| A3 | An account adds sync and Leagues. | `set/account-copy.ts:24-31`; `app/shell/leagues/LeaguesScreen.tsx:11-12` (signed out, it offers sign-in) |
| A4 | Mercury Pitch Cloud is an optional monthly subscription. | `kr/karaoke-songs.ts:34-35`; `app/shell/karaoke-subscription.ts:24-27` (the monthly plan); `kr/CloudOffer.tsx:93-94` |
| A5 | Tap More, the last item in the bar, then Account. | `app/shell/shell-navigation.ts:58-66`; `app/shell/MoreSheet.tsx:253-260`; `set/AccountScreen.tsx:5-6`; title `app/shell/ShellScreens.tsx:97` |
| A6 | Tap Sign in or create an account. The Sign in sheet opens. | `set/AccountScreen.tsx:73-80`; `set/SignInSheet.tsx:38`, `:373` |
| A7 | Tap Use a password instead. The password field is on the next screen of the sheet, not the first. | `set/SignInSheet.tsx:81-147` (the first pane: no password field), `:125-132`, `:244-278` |
| A8 | Type the user name ... into Email and the password into Password, then tap Sign in. | `set/SignInSheet.tsx:254-287` (labels at `:259`, `:268`; the button at `:286`) |
| A9 | If a security check appears under the form, tap it. | `set/SignInSheet.tsx:10-11`, `:418-426` |
| A10 | Please do not use Email me a code: the code goes to our inbox. | `set/SignInSheet.tsx:114-123`, `:171-174` ("We send a six-digit code") |
| A11 | Continue with Apple and Continue with Google are on the same sheet. | `set/SignInSheet.tsx:90-113`; `src/features/account/sign-in-methods.ts:28-42` |
| A12 | The app opens on Rooms. | `app/onboarding/onboarding-layer.ts:5` ("The first run is the alley"); `app/shell/shell-navigation.ts:60` |
| A13 | The first time Sing opens, Merc asks for one note. | `app/onboarding/onboarding-layer.ts:5-8`; `app/onboarding/onboarding-copy.ts:56`, `:61` |
| A14 | Not now, top right, skips it. | `app/onboarding/onboarding-copy.ts:40-41`; `app/onboarding/onboarding-layer.ts:24-25` |
| A15 | It may open the Mercury Pitch Cloud offer, which also has Not now. | `app/onboarding/onboarding-layer.ts:20-21`, `:25-27`; `kr/CloudOffer.tsx:9-10`, `:500` |
| A16 | The app asks for the microphone the first time you tap to sing. | `app/onboarding/useFirstNote.ts:8-13`; `src/features/sing-room/SingRoomStage.tsx:1042` ("The microphone stays off until you tap.") |
| A17 | It shows your pitch as you sing. | `apps/mercurypitch/ios/App/App/Info.plist:41`; `app/onboarding/onboarding-copy.ts:70` |
| A18 | Your voice is measured on the iPhone and is not uploaded. | `apps/mercurypitch/ios/App/App/Info.plist:41`; `app/onboarding/onboarding-copy.ts:9-10` |
| A19 | If you refuse, tap Continue without the mic. | `app/onboarding/onboarding-copy.ts:97-99` |
| A20 | It gives 20 songs a month ... (unused songs carry over, up to 50) and every Merc room as often as you like. | `kr/karaoke-songs.ts:28-32`; `kr/CloudOffer.tsx:555-564`; `src/lib/free-taste.ts:152-158`; `app/shell/free-taste-gate.ts:41-47` |
| A21 | Without it, the Sing room, the Ear Lab drills and the example songs are free, and each Merc room gives one or three free runs. | `kr/CloudOffer.tsx:107-108`; `src/lib/free-taste.ts:20-31` |
| A22 | The demo account has no subscription. | Open point 2: you make it on the website, and the web sells the app nothing (`worker/src/app-songs.ts:3-8`) |
| A23 | Subscribe: More, Settings, then See the plan under Mercury Pitch Cloud. | `app/shell/MoreSheet.tsx:273-279`; `set/SettingsScreen.tsx:188`; `set/CloudGroup.tsx:90`, `:111-121` |
| A24 | The sheet shows the store's price, the renewal terms, Subscribe, Restore purchase, Terms and Privacy. | `kr/CloudOffer.tsx:565-574`, `:622-627`, `:597-610`, `:628-645`; `app/shell/karaoke-subscription.ts:26-27` |
| A25 | A Merc room whose free runs are used opens the same sheet. | `app/shell/free-taste-gate.ts:5-10`; `src/lib/free-taste.ts:145-158` |
| A26 | After Subscribe, the songs arrive within a few minutes. | `kr/CloudOffer.tsx:464-472`; true on production only with open point 1 |
| A27 | Restore: Settings, Mercury Pitch Cloud, Restore purchase. | `set/CloudGroup.tsx:132-137`; also the offer's footer, `kr/CloudOffer.tsx:628-636` |
| A28 | Manage or cancel: Settings, Mercury Pitch Cloud, Manage subscription (shown once subscribed). | `set/CloudGroup.tsx:122-131`; `set/cloud-manage.ts:21`, `:35-38`; `app/shell/karaoke-subscription.ts:444-456`; `kr/CloudOffer.tsx:93-94` |
| A29 | After Sign out, sign in again before you subscribe or import. | After a sign-out the phone makes no guest identity (`src/db/services/auth-service.ts:1388-1394`, `:636-645`); the store then gets no user (`app/shell/karaoke-import-wiring.ts:37-45`), and Subscribe fails (`app/shell/karaoke-subscription.ts:21`, `:358-359`) |
| A30 | On the iPhone, download our sample song: [link]. If it plays instead, press and hold the link and choose Download Linked File. | Open point 5. The menu item is Safari's, not the app's |
| A31 | Tap More, then Karaoke. | `app/shell/MoreSheet.tsx:183-190` |
| A32 | Tap the song title at the top. Songs opens. | `src/components/KaraokeMobileStage.tsx:808-814` ("Open the songs"); `kr/KaraokeLibrarySheet.tsx:5`, `:158` |
| A33 | Tap Import a song and choose the file. | `kr/KaraokeImport.tsx:302-313`, `:330-343`; `kr/KaraokeLibrarySheet.tsx:17-19`, `:190`; `kr/CloudOffer.tsx:162-169` |
| A34 | With no songs to use, this opens the Mercury Pitch Cloud offer first. | `kr/import-gate.ts:12-17`, `:71-82`; `kr/KaraokeImport.tsx:12-18` |
| A35 | Tap Separate. | `kr/KaraokeImport.tsx:284-285`, `:388-395` |
| A36 | Keep the app open while the file is sent, about half a minute. | `kr/KaraokeImport.tsx:73-78`, `:375-377` (for a file under about 40 MB) |
| A37 | Our servers take the voice out. | `kr/CloudOffer.tsx:172`; `kr/KaraokeImport.tsx:372` |
| A38 | This can take a few minutes and carries on if you leave the app. | Carries on: `kr/KaraokeImport.tsx:376`. A few minutes: `docs/claude/RUNPOD.md:10`, not the code (section 1) |
| A39 | A notice then says the song is ready to sing. | `kr/karaoke-import-queue.ts:536-542` |
| A40 | Import takes MP3, M4A, WAV or FLAC, up to 12 minutes and 50 MB. | `kr/karaoke-import-checks.ts:23-25`, `:29`, `:112-130`; `src/lib/audio-upload-contract.ts:30` |
| A41 | Only the chosen file is uploaded, never what the microphone hears. | `kr/KaraokeImport.tsx:372`; `apps/mercurypitch/ios/App/App/Info.plist:41` |
| A42 | The three songs under Examples in Songs come with the app and show a separated song without importing. | `src/features/karaoke-night/bundled-examples.ts:5-10`, `:24-27` (each has a voice and a music stem); `kr/KaraokeLibrarySheet.tsx:205-213` |
| A43 | A Karaoke song keeps playing when you leave the app or lock the screen, and its lyrics can stay in a small window. | `set/KaraokeSettingsScreen.tsx:104-133`; `kr/KaraokeRoomStage.tsx:31-36`, `:47-64` (both on by default); `apps/mercurypitch/ios/App/App/Info.plist:61-64` |
| A44 | Both are switches in Settings, Karaoke: Keep playing in the background, and Show lyrics in a small window. | `set/SettingsScreen.tsx:192-214`; `set/KaraokeSettingsScreen.tsx:89-133`; `app/shell/ShellScreens.tsx:109` |
| A45 | More, Settings, Delete account (under Account), then Delete account and Delete. | `set/SettingsScreen.tsx:68-97`; `app/shell/ShellScreens.tsx:101`; `set/DeleteAccountScreen.tsx:118-134`; `set/account-copy.ts:278`, `:282-286` |
| A46 | It cannot be undone. | `set/account-copy.ts:246`, `:284` |
| A47 | For an account made with Sign in with Apple, Apple is told to forget the link. | `set/account-copy.ts:261-265`; `set/DeleteAccountScreen.tsx:85-90` |
| A48 | A guest's account can be deleted the same way. | `set/SettingsScreen.tsx:84-86`; `set/account-state.ts:110-114`; `set/DeleteAccountScreen.tsx:5-7` (PR 1529) |
| A49 | Deleting does not cancel Mercury Pitch Cloud; the screen says so. | `set/DeleteAccountCloud.tsx:32-36`; `set/DeleteAccountScreen.tsx:102-105` (PR 1531) |
| A50 | Leagues and Legend (More, under Together) show the names of singers who turned on Show my name on public boards. | `app/shell/MoreSheet.tsx:213-240`; `app/shell/leagues/LeaguesScreen.tsx:18-20`; `set/AccountScreen.tsx:286-302`; off until turned on: `worker/migrations/0003_userProfiles_social.sql:6` |
| A51 | Each name has a ... button with Report and Block. | `app/shell/leagues/LeaguesScreen.tsx:22-24`; `app/shell/legend/LegendDoor.tsx:12-13`; `src/components/moderation/SingerSheet.tsx:112-130` |
| A52 | Reports reach us by email, and we read every report within a day. | `worker/src/reports.ts:5-11`; `src/components/moderation/singer-sheet-copy.ts:25` |
| A53 | Names pass a word filter. | `worker/src/name-filter.ts:4-6` |
| A54 | No second device is needed. | No step above uses one; the TV is the only second screen the app knows (`kr/KaraokeRoomStage.tsx:66-72`) |
| A55 | Signing in, buying and importing need a connection; singing and the example songs work offline. | `app/alley/alley-copy.ts:25-26`; `set/SignInSheet.tsx:58-69`; `kr/CloudOffer.tsx:135-137`; `src/features/karaoke-night/bundled-examples.ts:6-10` |
| A56 | Mirroring to a TV is optional. | `kr/KaraokeRoomStage.tsx:66-72`; `set/KaraokeSettingsScreen.tsx:19-21` |
| A57 | Notifications are asked for only if you turn on Remind me tomorrow at 8:30 in the Ear Lab. | `src/features/ear-lab/merc/merc-lines.ts:555`; `src/features/ear-lab/merc/ReminderRow.tsx:2-6`; `apps/mercurypitch/android/app/src/main/AndroidManifest.xml:73-83` (the song's notification asks nothing) |

### Play sets

| # | Sentence | Where it is true |
| --- | --- | --- |
| P1.1 | Most of the app works without signing in. | A2 |
| P1.2 | To sign in, tap More, the last item in the bar, then Account, then Sign in or create an account. | A5, A6 |
| P1.3 | On the Sign in sheet, tap Use a password instead. | A7 |
| P1.4 | The password field is on that next screen. | A7 |
| P1.5 | Type the user name into Email and the password into Password, then tap Sign in. | A8 |
| P1.6 | If a security check appears under the form, tap it. | A9 |
| P1.7 | No one-time code is needed. | A second code is asked only with Two-step sign-in on: `set/SignInSheet.tsx:301-337`; `set/account-copy.ts:170-182`. Open point 2 keeps it off |
| P1.8 | Please do not use Email me a code: the code goes to our inbox. | A10 |
| P1.9 | Continue with Google is on the same sheet. | `set/SignInSheet.tsx:102-112`; `src/features/account/sign-in-methods.ts:40-42` |
| P2.1 | Mercury Pitch Cloud is an optional monthly subscription. | A4 |
| P2.2 | Its main feature is importing your own songs into Karaoke. | `kr/CloudOffer.tsx:79`, `:162-180`; `src/lib/native-build.ts:53-63` |
| P2.3 | This code gives a few songs to import without buying. | `set/KaraokeReviewAccess.tsx:5-8`; `worker/src/review-access.ts:1-7`, `:29-31`, `:57` |
| P2.4 | It does not start a subscription. | `worker/src/review-access.ts:6-7` |
| P2.5 | 1. Tap More, then Settings. | `app/shell/MoreSheet.tsx:273-279` |
| P2.6 | 2. Under Rooms, tap Karaoke. | `set/SettingsScreen.tsx:192-214`; `app/shell/ShellScreens.tsx:109` |
| P2.7 | 3. Under App review, tap Review access. | `set/KaraokeReviewAccess.tsx:67-75`; at the top of the screen: `set/KaraokeSongsGroups.tsx:35-37`, `:64`; Android only: `set/KaraokeReviewAccess.tsx:31-39` |
| P2.8 | 4. Type the code into Review code and tap Redeem. | `set/KaraokeReviewAccess.tsx:85-113` |
| P2.9 | The app says how many songs are yours. | `kr/karaoke-review-access.ts:84-95` |
| P2.10 | Code: [REVIEW CODE: the owner adds it in the form] | Open point 3 |
| P2.11 | You can redeem it as a guest or signed in. | `kr/karaoke-review-access.ts:53-56`; `worker/src/review-access.ts:9` ("an anonymous identity is enough") |
| P2.12 | Each account can redeem it once. | `worker/src/review-access.ts:6`, `:153-191`; `kr/karaoke-review-access.ts:91-92` |
| P2.13 | After Sign out, sign in again before you redeem. | `src/db/services/auth-service.ts:1388-1394`, `:636-645`; the route needs an identity: `worker/src/review-access.ts:129-130` |
| P3.1 | Do this after the review code, without signing in or out in between. | The songs are the account's that redeemed (`worker/src/review-access.ts:153`), and Import reads that account's songs (`kr/import-gate.ts:53-66`) |
| P3.2 | 1. On the device, download our sample song: [link] | Open point 5 |
| P3.3 | 2. Tap More, then Karaoke. | A31 |
| P3.4 | 3. Tap the song title at the top. Songs opens. | A32 |
| P3.5 | 4. Tap Import a song and pick the file. | A33; with songs left it opens the picker at once: `kr/import-gate.ts:71-76`; Android's step says "Pick a song from your phone", `kr/CloudOffer.tsx:165-168` |
| P3.6 | 5. Tap Separate. Keep the app open while the file is sent, about half a minute. | A35, A36 |
| P3.7 | 6. Our servers take the voice out. This can take a few minutes and carries on if you leave the app. A notice then says the song is ready to sing. | A37, A38, A39 |
| P3.8 | Import takes MP3, M4A, WAV or FLAC, up to 12 minutes and 50 MB. | A40 |
| P3.9 | Only the chosen file is uploaded, never what the microphone hears. | A41; Android's own note: `apps/mercurypitch/android/app/src/main/AndroidManifest.xml:52` |
| P3.10 | The three songs under Examples in Songs come with the app and show a separated song without importing. | A42 |
| P4.1 | Merc rooms: in Sing, tap Exercises. | `src/features/premium-exercises/ExerciseRow.tsx:12-14`, `:95`; `src/features/premium-exercises/ExercisePicker.tsx:214`; `app/shell/shell-navigation.ts:61` |
| P4.2 | Each room gives one or three free runs, then shows the Mercury Pitch Cloud offer. | A21, A25 |
| P4.3 | The review code gives songs, not the subscription, so it does not open more runs. | `worker/src/review-access.ts:6-7`; `app/shell/free-taste-gate.ts:41-47` |
| P4.4 | Microphone: asked the first time you tap to sing. | A16 |
| P4.5 | It shows your pitch as you sing. | A17 |
| P4.6 | Your voice is measured on the device and is not uploaded. | `apps/mercurypitch/android/app/src/main/AndroidManifest.xml:52`; `app/onboarding/onboarding-copy.ts:9-10` |
| P4.7 | A Karaoke song keeps playing after you leave the app, and Android shows it in a notification. | `kr/KaraokeRoomStage.tsx:31-36`; `apps/mercurypitch/android/app/src/main/AndroidManifest.xml:63-72` |
| P4.8 | Its lyrics can stay in a small window. | `set/KaraokeSettingsScreen.tsx:54-59`, `:118-133`; `kr/KaraokeRoomStage.tsx:47-56` |
| P4.9 | Both are switches in Settings, Karaoke. | A44 |
| P4.10 | Delete account: More, Settings, Delete account, then Delete account and Delete. | A45 |
| P4.11 | Names on Leagues and Legend boards have a ... button with Report and Block. | A51 |
| P4.12 | We read every report within a day. | A52 |
| P4.13 | No second device is needed. | A54 |

### What iPhone and Android do differently, as the notes reflect it

- Sign in: Continue with Apple is on the iPhone only (`sign-in-methods.ts:28-31`); Google and a mailed
  code are on both.
- Review access: Android only, and refused by the server from any other origin
  (`set/KaraokeReviewAccess.tsx:31-39`; `worker/src/review-access.ts:123-128`).
- The import's first step: "Pick a song from Files" on the iPhone, "Pick a song from your phone" on
  Android (`kr/CloudOffer.tsx:162-169`).
- The lyrics window: on the iPhone it opens only with Keep playing in the background on
  (`set/KaraokeSettingsScreen.tsx:54-59`). Android shows a notification while a song plays
  (`AndroidManifest.xml:63-72`); Play Console may ask for its foreground service declaration (media
  playback) on its own form.
- The TV chooser: iPhone only (`kr/KaraokeRoomStage.tsx:66-72`), so the Play sets do not mention a TV.
