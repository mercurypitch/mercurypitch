# Mercury Pitch 1.0: App Privacy and Data safety answers (draft)

For you to enter in App Store Connect and Play Console, and for the Privacy Notice on the landing site.
Written Sun 13 Dec 2026 from the code on main (`f7700ba51`). The published notice was read on 13 Dec; its
date line says December 3, 2026.

**Your calls of 15 Dec are applied:** the device ID is Linked (A4), Search History is declared (A10, and
G12 on Play by the same rule), Delete account will show for a guest, and Cloud ships in 1.0.

**Which build.** The store build: the `store` column of `apps/mercurypitch/store-contents.mjs`. Cloud
(`KARAOKE_IMPORT`) is on and Community is off. Cloud ships in 1.0 (your call, 15 Dec); section 4 is the fallback if it is held back.

**The headline.**

- The app collects: email address, name, an account ID, a random ID for usage counts, purchase history,
  an imported song, a report's note, practice results with usage counts, voiceprint numbers with the library list
  and settings, and the lyrics lookups and searches sent straight to LRCLIB.
- Tracking: no. The phone app carries no Google tag and no ad SDK.
- It sends data to Cloudflare, RunPod, RevenueCat, Resend, Apple and Google, all working for us or for the
  singer's own sign-in and purchase. One party is outside that: LRCLIB gets a song's title and artist for
  the lyrics lookup.

**Settled after the draft:** the advertising ID. The 0.8.60 release bundle and APK were read: neither
declares the permission. The answer is No (section 2).

**Two things the code cannot settle.** Both are in section 6.

1. The usage counts switch (`frz-usage-counts`). It is not on main yet.
2. What LRCLIB and RunPod keep. That is in their systems, not in this repository.

**Words used below.** "A guest" is a singer who never signed up. The phone still makes an anonymous account
for a guest on the server, with a random ID, and saves results under it.

---

## 1. Apple: App Privacy

First question, "Do you or your third-party partners collect data from this app?": **Yes.**

### Data types collected

No data type is used for tracking, so that column reads No in every row.

| # | Apple's data type | What it is in Mercury Pitch | Linked to the user | Tracking | Purposes |
| --- | --- | --- | --- | --- | --- |
| A1 | Contact Info: **Email Address** | The address a singer signs up or signs in with: a mailed code, a password, Apple or Google. A guest gives none. | Yes | No | App Functionality. Developer's Advertising or Marketing: only the product updates mail, and only when the singer turns it on in Account. |
| A2 | Contact Info: **Name** | The name Apple or Google sends at sign-in. The server uses it as the singer name until the singer picks another. | Yes | No | App Functionality |
| A3 | Identifiers: **User ID** | The account's random ID (a guest's anonymous account has one too), the Apple or Google account ID, and the singer name. RevenueCat gets the account ID with a purchase. | Yes | No | App Functionality |
| A4 | Identifiers: **Device ID** | A random ID made on the phone and sent with each usage count. The server never stores it with an account. | Yes | No | Analytics |
| A5 | Purchases: **Purchase History** | The Cloud subscription: its product, its period and each store transaction, from Apple through RevenueCat, kept with the account. | Yes | No | App Functionality |
| A6 | User Content: **Audio Data** | A song the singer imports. The file is uploaded to have the voice taken out. The microphone is not part of this. | Yes | No | App Functionality |
| A7 | User Content: **Other User Content** | The note a singer may type when reporting another singer, up to 500 characters. | Yes | No | App Functionality |
| A8 | Usage Data: **Product Interaction** | Two things. Results and progress saved with the account: exercise runs and scores, Ear Lab readings and levels, the Ascent, room bests, the streak, league points. And usage counts: the name of a step, with the random ID of A4. | Yes | No | App Functionality (results and progress). Analytics (usage counts). |
| A9 | Other Data: **Other Data Types** | Voiceprint numbers (lowest and highest note, range, accuracy, steadiness, the singer the range matches), the library list (song titles, lengths, sizes) and the app's settings. | Yes | No | App Functionality |
| A10 | Search History: **Search History** | A song's title and artist, or what the singer types in the lyrics search, sent from the phone straight to LRCLIB for the lyrics lookup. Mercury Pitch never receives it. | No | No | App Functionality |

**Not collected:** Phone Number, Physical Address, Other User Contact Info, Health, Fitness, Payment Info,
Credit Info, Other Financial Info, Precise Location, Coarse Location, Sensitive Info, Contacts, Emails or Text
Messages, Photos or Videos, Gameplay Content, Customer Support, Browsing History, Advertising
Data, Other Usage Data, Crash Data, Performance Data, Other Diagnostic Data, Environment Scanning, Hands, Head.

### Four readings behind those rows

Each is a judgment between two of Apple's terms. The rows use the reading given here.

- **A8 is marked Linked because of the results, not the counts.** Apple asks once per data type. The usage
  counts alone carry only the random ID.
- **A4 is marked Linked: the strict reading, your call of 15 Dec.** The server keeps the ID, the step's
  name and the time with no account column (`workers/db-worker/src/auth.ts:4207`). But the notice treats
  this counter as personal data, and Apple's page, as I remember it, counts such data as linked.
- **Search History is declared (A10): the strict reading, your call of 15 Dec.** A lyrics lookup goes from
  the phone straight to LRCLIB. Mercury Pitch never receives it, and LRCLIB has no code in the app, but
  whether LRCLIB keeps the query cannot be read here. So it is Not linked, App Functionality. Play's form
  gets the same rule (G12).
- **A9 is not Sensitive Info.** A voiceprint here is five numbers and a matched singer's name
  (`src/lib/mirror/metrics.ts:574-580`). It cannot identify a person, so it is not biometric data in
  Apple's sense. The word itself may still draw a reviewer's question.

A6 needs a sentence in the review notes. The microphone notice says "Your voice is analysed on this device and
is not uploaded" (`Info.plist:41`). That is true. The Audio Data answer is about the imported song file.

### Does this match `PrivacyInfo.xcprivacy`?

Tracking matches. The list of collected data does not, because the file has none yet.

| In the file | In these answers | Match |
| --- | --- | --- |
| `NSPrivacyTracking` is false (lines 5-6) | Tracking: No | Yes |
| `NSPrivacyTrackingDomains` is empty (lines 7-8) | No tracking domains | Yes |
| `NSPrivacyAccessedAPITypes`: UserDefaults, reason CA92.1 (lines 9-19) | Not part of App Privacy | Not compared |
| No `NSPrivacyCollectedDataTypes` key at all | Ten data types, A1 to A10 | **No: ten mismatches** |

The key is left out on purpose until these answers are final (`apps/mercurypitch/src/ios-privacy-manifest.test.ts:20-22`,
and list line `pr-w3`). The ten entries the file still needs, each with tracking false:

1. Email address: linked, App Functionality and Developer's Advertising or Marketing.
2. Name: linked, App Functionality.
3. User ID: linked, App Functionality.
4. Device ID: linked, Analytics.
5. Purchase history: linked, App Functionality.
6. Audio data: linked, App Functionality.
7. Other user content: linked, App Functionality.
8. Product interaction: linked, App Functionality and Analytics.
9. Other data types: linked, App Functionality.
10. Search history: not linked, App Functionality.

The file's key names for these types should be copied from Apple's page when it is edited. I did not look
them up. The archive also carries 11 manifests the SDKs bring (`pr-w3`). They could not be read here. Before
the answers are entered, compare them with Xcode's privacy report for the archive.

---

## 2. Google Play: Data safety

### The form's opening and security answers

| Question | Answer | Why |
| --- | --- | --- |
| Does the app collect or share any of the required user data types? | Yes | Table below |
| Is all of the user data collected encrypted in transit? | Yes | Cleartext is refused in the manifest, the network security config and the Capacitor config. Every server address in the build is https. |
| Does the app let users create an account? | Yes | Continue with Google, or a mailed code. A password signs in to an account that already has one. |
| Do you provide a way for users to request that their data is deleted? | Yes | In the app: Settings, Account, Delete account, for a signed-in account. On the web: the address below. |
| Account deletion address | `https://mercurypitch.com/delete-account` | The address the app's About screen links (`src/lib/legal-links.ts:48`, `AboutScreen.tsx:64`) |
| Can users have some data deleted without deleting the account? (optional question) | No | The phone clears its own copies in Settings, Storage. I found nothing in the phone app that deletes part of the server's copy. |

List line `play-delete-url` gives the same page with `.html` on the end. The app and the notice both link it
without. Enter the one without, so the form and the app name one address.

### Data collected

None of it is processed ephemerally: each type is stored for a day or longer.

| # | Category: type | What it is | Required or optional | Purposes |
| --- | --- | --- | --- | --- |
| G1 | Personal info: **Name** | The name on the Google account, used as the singer name until the singer picks another | Optional: only with Google sign-in | App functionality, Account management |
| G2 | Personal info: **Email address** | The address of the account | Optional: a guest gives none | App functionality, Account management, Developer communications (product updates, only when turned on), Fraud prevention, security, and compliance (one free song a month for each address) |
| G3 | Personal info: **User IDs** | The account's random ID, the Google account ID, the singer name | Required: a guest's anonymous account has an ID too | App functionality, Account management |
| G4 | Personal info: **Other info** | Voiceprint numbers: lowest and highest note, range, accuracy, steadiness, the matched singer | Optional: the voiceprint can be skipped | App functionality |
| G5 | Financial info: **Purchase history** | The Cloud subscription and its store transactions | Optional: only for a subscriber | App functionality |
| G6 | Audio files: **Music files** | A song the singer imports, uploaded to be separated | Optional: only when a song is imported | App functionality |
| G7 | Files and docs: **Files and docs** | The imported song's file name, and the library list (titles, lengths, sizes) | Optional: only with songs of the singer's own | App functionality |
| G8 | App activity: **App interactions** | Usage counts: a step's name with a random ID | Required today. Optional once the switch ships (section 6, point 1) | Analytics |
| G9 | App activity: **Other user-generated content** | The note in a report of a singer | Optional | App functionality, Fraud prevention, security, and compliance |
| G10 | App activity: **Other actions** | Results and progress: exercise runs and scores, Ear Lab readings and levels, the Ascent, room bests, the streak, league points | Required: saved when a run ends, for a guest too | App functionality |
| G11 | **Device or other IDs** | The random ID of the usage counts, the secret that ties a phone to its anonymous account, and the browser name and IP address kept for each signed-in device | Required | Analytics, App functionality, Fraud prevention, security, and compliance |
| G12 | App activity: **In-app search history** | What the singer types under "Search LRCLIB", sent from the phone straight to LRCLIB. Mercury Pitch never receives it. Not shared: a search the singer starts is a user-started action (S1 covers the lookup that runs by itself). | Optional: only when the singer searches | App functionality |

**Not collected:** Location, Address, Phone number, Race and ethnicity, Political or religious beliefs, Sexual
orientation, User payment info, Credit score, Other financial info, Health info, Fitness info, Emails, SMS or
MMS, Other in-app messages, Photos, Videos, Voice or sound recordings, Other audio files, Calendar, Contacts,
Installed apps, Web browsing, Crash logs, Diagnostics, Other app performance data.

Voice or sound recordings is "not collected" because the microphone's audio is analysed on the phone and
kept takes stay there (`settings-service.ts:56-61`). Two more things leave no record: the phone's model and
system are only shown on the phone (`device-facts.ts:1-11`), and the app's version, sent with each request
once the version floor ships, is never logged or stored (`workers/db-worker/src/app-floor.ts:20-21`).

### Data shared

By Google's rules, data sent to a company that works for us is not "shared". That covers Cloudflare
(servers, database, storage, logs), RunPod (separation), RevenueCat (subscription state), Resend (mail), and
Apple and Google for the singer's own sign-in and purchase.

One transfer is left, and it is my reading that it counts:

| # | Category: type | Shared with | What | Purpose |
| --- | --- | --- | --- | --- |
| S1 | Files and docs: **Files and docs** | LRCLIB | The title and artist of a song, read from its file name, when the song opens without lyrics | App functionality |

A search the singer starts by hand, under the button "Search LRCLIB", is a user-started action and is not
"shared" in Google's sense. The lookup that runs by itself is. LRCLIB is not under contract with us, so it is
not a service provider. This is how the form reflects your lyrics sentence (section 6).

### Advertising ID

**Answer No.** Play Console asks whether the app uses the advertising ID: No.

Read from the mp-v0.8.60 release build (run 49096381510, artifact `mercurypitch-android-release`): the merged
manifest of `app-release.aab` (`base/manifest/AndroidManifest.xml`) and of `app-release.apk` has no
`com.google.android.gms.permission.AD_ID` and no ad services permission. It has, among others, `INTERNET`,
`RECORD_AUDIO` and `com.android.vending.BILLING`. The app's code never asks for the ID either: its only calls
to RevenueCat are `configure` with the key and `logIn` with the account ID
(`packages/mobile-runtime/src/capacitor/purchases.ts:244-249, 365`).

The repository's notes say RevenueCat's library brings Google's `play-services-ads-identifier`
(`apps/mercurypitch/third-party/entries.mjs:436`), but the permission does not reach the merged manifest.
Check the 1.0 bundle the same way before submitting if a dependency changes: Play refuses a release whose
manifest has the permission while the form says No.

---

## 3. The Privacy Notice: sentences it needs

Quotes are the notice's text as published. New text follows the house rules. The notice writes the name as
one word, "MercuryPitch". N3 and N5 name the subscription "Mercury Pitch Cloud", as the stores sell it.

### N1. The lyrics lookup (section 10)

Now: "and lyrics from LRCLIB when you search (we send the song title and artist)."

New: "and lyrics from LRCLIB when a song has no lyrics, or when you search. We send LRCLIB the song title and
artist, or what you type in the search. For a song of your own, the app reads the title and artist from the
file name."

What the code does: when a song opens with no lyrics stored, the phone takes the title from the song's name,
cleans it, and asks `lrclib.net` for a match, then for the lyrics. The request carries the title, the artist
when the name has one, and the header `LrcLib-Client: MercuryPitch/1.0.0`. It goes straight from the phone,
so LRCLIB sees the IP address. The example songs ship with their lyrics and ask nothing.

### N2. Exercise and Ear Lab results (sections 6 and 11, from `frz-sync-privacy`)

Now, section 6: "your voiceprints, practice history, settings, survey answers and library list (song titles,
lengths and sizes, never the audio) are stored with it, so they follow you to another device."

New: "your voiceprints, practice history, exercise results, Ear Lab results and levels, settings, survey
answers and library list (song titles, lengths and sizes, never the audio) are stored with it, so they follow
you to another device."

Optional second sentence, if you want the caps said (`frz-sync-caps`, still open on the list): "The
account keeps the newest 100 exercise runs, 300 Ear Lab readings and 120 Mercury Index runs."

Now, section 11: "Your account, voiceprints, history, library list, settings and survey answers".
New: "Your account, voiceprints, history, exercise and Ear Lab results, library list, settings and survey answers".

### N3. Usage counts in the apps (section 4, "Our own visit counter")

The section speaks of "your browser" and "mercurypitch.com". It does not say the phone apps count too, and
its sentence about Google Analytics is not true of them.

Add after "so for Merc’s questions Google sees which options you picked too.":

"The iOS and Android apps count steps the same way. They keep the random ID on your phone and send our
server the name of each step, such as opening the app, the first run, the rooms you open, a finished
exercise, the offer for Mercury Pitch Cloud and how a purchase ended, and song imports. A step's name can
say which button you chose, or which of four bands your first sung line fell in. It carries no score and no
audio. The apps send no ad details, and nothing from them goes to Google Analytics or Google Ads. You can
turn these counts off in the app, in Settings."

The last sentence is the one `frz-usage-counts` passed. **It is true only once the switch ships.** The switch
is not on main at this commit, so its exact place in Settings is not known yet.

In the table "What your browser keeps", the row for `mirror.clientId.v1` says "mercurypitch.com". New:
"mercurypitch.com and the apps".

### N4. Names from Apple and Google (section 5)

Now: "For Google and Apple we keep the account ID they send us, and for Apple also a token it issues."

Add: "If Google or Apple sends your name, we use it as your singer name until you choose another. Other
singers see it only if you agree to be named on boards, or share something. For Google we also keep the
address of your profile picture."

The notice says nothing of this today. The server takes the name for a new account's profile, or in place of
a default handle (`workers/db-worker/src/auth.ts:2746-2751`, `1343-1369`).

### N5. When the anonymous account is made (section 5)

Now: "When you first save something, we create an anonymous account tied to a random ID on your device."

Add: "The iOS and Android apps also create it when they first offer you an account or Mercury Pitch Cloud."

With Cloud on, the account offer makes the identity as it opens, before anything is saved
(`apps/mercurypitch/src/shell/settings/account-offer.ts:114`). Leave this sentence out if 1.0 ships without
Cloud.

### N6. How long a signed-in device stays listed (sections 5 and 11)

Now, section 5: "for up to 31 days". Now, section 11: "31 days after you sign in".

The code does something else. A row goes 31 days after the device last renewed its sign-in. A device in use
renews, on the web and in the apps, for up to 180 days after signing in. So a row can stay about seven months.

New, section 5: "We keep a list of the devices you’re signed in on, with the browser, IP address and dates,
so you can see them and sign them out. A device leaves the list when you sign it out, or 31 days after it
last renewed its sign-in. A device you keep using renews for up to six months."

New, section 11: "Until you sign the device out, or 31 days after it last renewed its sign-in".

### N7. An uploaded song: its file name, and when it is deleted (sections 3, 9 and 11)

Now, section 3: "the song you choose is uploaded to RunPod, which makes the stems you asked for. Large songs
pass through our storage at Cloudflare (R2) on the way, and RunPod saves the stems there for your browser to
download."

New: "the song you choose is uploaded to RunPod with its file name, and RunPod makes the stems you asked for.
Large songs pass through our storage at Cloudflare (R2) on the way, and RunPod saves the stems there for
your browser or the app to download. We delete the uploaded song and the stems from that storage within a
day."

Now, section 9: "they record requests, and can include your IP address and, in Jam, your display name."
New: "they record requests, and can include your IP address, in Jam your display name, and the file name of a
song you send for separation."

New row for section 11: "Songs you send for separation, and their stems, in our storage" with "1 day".

**"Within a day" is true only if the lifecycle rules are set on both buckets** (`now-r2-input-expiry`, still
open). The repository says the rules should exist (`runpod/README.md:118-119`, `docs/claude/RUNPOD.md:184-189`).
It cannot show that they do. A song of 7 MB or less never touches R2: it goes to RunPod inside the job. How
long RunPod keeps a job is not in this repository.

### N8. RevenueCat's record, and deleting it (section 7, from `frz-rc-key` and `frz-delete-mail-id`)

Now: "In the iOS and Android apps, purchases go through Apple or Google, and RevenueCat tells us about
subscriptions."

Add: "RevenueCat keeps a record of your purchases under your account's random ID. We send it no name and no
email address. When you delete your account, we ask RevenueCat to delete that record. If it does not confirm,
we get an email with that ID so we can finish by hand."

**True on production only once both RevenueCat secrets are set there** (`frz-rc-key`; your note says
they are not added yet). Until then the server asks RevenueCat nothing
(`workers/db-worker/src/revenuecat-customer.ts:61-69`).

### N9. Reports and blocks (section 6)

Now: "If content is reported or an account is suspended, we keep a record of it."

Add: "A report holds what was reported, the reason, your note if you add one, and your account ID. We get an
email about it. If you block a singer, we keep that, so each of you stays hidden from the other."

### N10. Backups (section 11)

The deletion page in the repository says deleted records stay in a 30-day restore history and one backup
copy. The notice's table has no such row. New row: "Database backups" with "30 days, and one copy replaced at
each release".

### N11. The change note (section 14)

"December [day], 2026. Added what the iOS and Android apps send and keep: usage counts, names from Apple and
Google, exercise and Ear Lab results, and RevenueCat's record of purchases. Said when lyrics are looked up,
and how long uploads and the list of signed-in devices are kept (sections 3 to 7 and 9 to 11)."

### Two places where a sentence is not enough

- **A guest cannot delete from the phone.** Section 12 says "You can delete your whole account in Settings".
  On the phone, Delete account is there only for a signed-in account (`DeleteAccountScreen.tsx:5`). A guest's
  anonymous account keeps results, settings and voiceprints on the server, and Start fresh leaves that copy
  where it is (`start-fresh.ts:5-11`). I found nothing on the server that removes an old anonymous account.
  Decided 15 Dec: Delete account will show for a guest too (section 6, point 3).
- **Rows from before PR 1509.** Kept takes (times, length, notes, cents; never audio) were synced until that
  PR. The rows it stopped writing are still on the server. Section 2 says takes stay on the device. A one-time
  delete of that key would make it fully true.

Also from the list, and for the web more than the phone: the notice says "piano samples from jsDelivr" and
does not say that the code which runs the speech models loads from jsDelivr too (`frz-studio-speech`). The
phone's Speech switch is off in 1.0.

---

## 4. If 1.0 ships without Cloud

`KARAOKE_IMPORT` off takes out the import, the upload, the offer, the price and the subscription, and opens
every room (`store-contents.mjs:53-56`, `native-build.ts:53-67, 105`). The modules that reach RevenueCat are
dropped from the bundle (`vite.config.ts:81-95`), and the bundle check fails a Cloud-off build that still
carries them (`scripts/assert-bundle.mjs:262-300`). RevenueCat's two plugins stay in the binary
(`scripts/assert-native-plugins.mjs:5-12`). Nothing starts them. That is read from the code, not seen on a
phone.

### Answers that change

| Answer | With Cloud | Without Cloud |
| --- | --- | --- |
| A5, G5 Purchase history | Collected | **Not collected.** No purchase can be made, and RevenueCat is never started. |
| A6 Audio Data, G6 Music files | Collected | **Not collected.** Nothing is uploaded. |
| G7 Files and docs, collected | The file name and the library list | **Not collected** on a new install: it has no songs of the singer's own. |
| S1 Files and docs, shared with LRCLIB | The lookup that runs by itself | **Not shared.** The example songs carry their lyrics. "Data shared" becomes none. |
| A10 Search History, G12 In-app search history | The lyrics lookup and search | Stay declared, unless a check shows the lyrics search cannot be opened for the example songs. |
| A9 Other Data Types | Voiceprints, library list, settings | Stays. The library list is empty on a new install. |
| A3, G3 User ID | Also sent to RevenueCat | Stays. RevenueCat gets nothing. |
| A8, G8 usage counts | Include the offer, purchase and import steps | Stay, without those steps. |
| G2 Email address, purposes | Includes Fraud prevention (the monthly free song) | Drop Fraud prevention, security, and compliance. |
| Advertising ID | No | No. |

On list line `frz-cloud-off-consoles`, point 3: my answer is that a 1.0 without Cloud does not declare
purchases on either form. Xcode's privacy report may still list purchase history from RevenueCat's own
manifest in the archive. That describes the SDK, not what this build does.

### What else changes

- **A guest's anonymous account is made later.** The account offer no longer makes it. The first finished
  run does, because saving the result needs an identity (`src/db/adapters/hybrid-adapter.ts:203-208`). So
  A3, A8, A9 and their Play rows stay as they are, for a guest too.
- **Notice sentences:** leave out N5 and N8. N1 and N7 can stay: they are true of the web, and of the phone
  once Cloud arrives. Section 7's sentences about the monthly free song and RevenueCat then describe a later
  version of the apps.
- **One catch.** A phone that holds songs from an earlier test build with Cloud keeps them
  (`vite.config.ts:96-99`), and the lookup can still run for those. No store user has such a phone.

---

## 5. Sources

Paths are from the repository root. `app/` stands for `apps/mercurypitch/`, and `worker/` for
`workers/db-worker/`. A list line is given by its id.

| Answer | What makes it true |
| --- | --- |
| The build: Cloud on, Community off | `app/store-contents.mjs:59-103`; `src/lib/native-build.ts:64-67, 172-175` |
| Tracking: No. No Google tag in the app | `app/src/main.tsx:15-18`; `src/lib/consent.ts:204-216, 465, 496`; `app/ios/App/App/PrivacyInfo.xcprivacy:5-8`; `Info.plist` has no tracking usage string |
| A1, G2 Email address | `app/src/shell/settings/SignInSheet.tsx:5-11`; `worker/migrations/0001_baseline.sql:22-33`; `src/features/account/native-sign-in.ts:316-337` |
| A1, G2 product updates mail, opt in | `app/src/shell/settings/account-actions.ts:49`; `src/db/services/newsletter-service.ts:29-48` |
| G2 one free song a month for each address | Notice section 7; `worker/src/auth.ts:4203-4206` |
| A2, G1 Name from Apple or Google | `src/features/account/native-sign-in.ts:286-337, 375-379`; `worker/src/apple-routes.ts:71-83`; `worker/src/auth.ts:1343-1369, 2746-2751, 2765-2774`; `worker/src/name-filter.ts:440-459` |
| The name shows on boards only by consent | `worker/src/league.ts:546-561`; `worker/migrations/0003_userProfiles_social.sql:6`; `worker/src/index.ts:414-427` |
| A3, G3 account ID, for a guest too | `src/db/services/auth-service.ts:636-652`; `src/db/adapters/hybrid-adapter.ts:203-208`; `src/db/services/singer-identity.ts:5-12` |
| A3 RevenueCat gets the account ID, nothing else | `packages/mobile-runtime/src/capacitor/purchases.ts:244-249, 365`; `app/src/shell/karaoke-subscription.ts:17-19` |
| A4, G8, G11 usage counts with a random ID | `src/lib/funnel.ts:55, 116-149, 167-178, 198-216`; `src/lib/analytics.ts:32-67`; `src/features/onboarding/funnel.ts:54-63`; `src/lib/funnel-event-catalog.ts:75-200, 331-387` |
| A4 the ID is not stored with an account | `worker/src/index.ts:1633-1640`; `worker/migrations/0001_baseline.sql:360-365`; `worker/src/auth.ts:4207-4209` |
| Usage counts kept 13 months | `src/lib/retention-periods.ts:32-35`; `worker/wrangler.jsonc:44-45` |
| No usage counts switch yet | `frz-usage-counts` (passed); no switch in `src/lib/funnel.ts`, `src/lib/analytics.ts` or `app/src/shell/settings/` |
| A5, G5 Purchase history | `worker/src/revenuecat.ts:1-10, 240-242, 277`; `frz-rc-key` |
| A6, G6 the imported song is uploaded | `src/lib/uvr-api.ts:562-563, 599-640`; `src/lib/runpod-bridge.ts:21, 537-546, 562-567` |
| Not ephemeral: staged in R2, stems kept a day | `src/lib/runpod-bridge.ts:542-546`; `runpod/README.md:116-119`; `docs/claude/RUNPOD.md:171-189`; `now-r2-input-expiry` (open) |
| G7, N7 the file name goes to RunPod and into logs | `src/lib/runpod-bridge.ts:562-567, 608-610`; `wrangler.jsonc:5-12` |
| G7, A9 the library list | `src/components/UvrLibraryElsewhere.tsx:62-69`; `src/db/services/song-manifest-service.ts:159-205`; `app/src/shell/KaraokeStudioScreen.tsx:14-26` |
| A7, G9 a report's note | `worker/src/report-rules.ts:12-24`; `worker/migrations/0072_reports_and_blocks.sql:26-39`; `worker/src/reports.ts:122-134, 179-193` |
| A8, G10 results saved with the account | `src/stores/exercise-history-store.ts:232-236`; `src/db/services/session-service.ts:70-130`; `worker/migrations/0001_baseline.sql:91-111` |
| A8, G10, N2 exercise and Ear Lab results sync | `src/db/services/settings-progress.ts:99-107`; `src/lib/practice-lists.ts:35-48`; `frz-sync`, `frz-sync-ratings`, `frz-sync-privacy` |
| Settings and progress sync, for a guest too | `src/db/services/settings-service.ts:35, 102-104`; `src/db/services/settings-progress.ts:31-64` |
| A9, G4 voiceprint numbers | `src/lib/mirror/metrics.ts:574-580`; `src/db/services/voiceprint-service.ts:124-152`; `worker/migrations/0010_voiceprints.sql:9-21` |
| Voice or sound recordings: not collected | `Info.plist:40-41`; `src/db/services/settings-service.ts:56-61`; `pr-w54` |
| G11 browser name and IP for each signed-in device | `worker/migrations/0038_authSessions.sql:22-37`; `worker/src/auth.ts:1117-1122` |
| N6 how long that row stays | `worker/src/auth-sessions.ts:116, 128-142, 223-231`; `worker/src/auth.ts:371`; `src/index.tsx:119`; `app/src/main.tsx:470` |
| Encrypted in transit | `app/android/app/src/main/AndroidManifest.xml:10, 14`; `app/android/app/src/main/res/xml/network_security_config.xml:3`; `app/capacitor.config.ts:21-24`; `app/api-base.mjs:42-45, 135-138` |
| Deletion: what is erased | `worker/src/auth.ts:4192-4315, 4338-4520`; `delete-account.html` |
| Deletion address | `src/lib/legal-links.ts:48`; `app/src/shell/settings/AboutScreen.tsx:60-65`; `play-delete-url` |
| Delete account only when signed in; Start fresh | `app/src/shell/settings/DeleteAccountScreen.tsx:5`; `app/src/shell/settings/AccountScreen.tsx:427`; `app/src/shell/settings/start-fresh.ts:5-22` |
| S1, N1, A10, G12 the lyrics lookup and search | `src/lib/lyrics-service.ts:143-155, 236-253`; `src/features/stem-mixer/useStemMixerLyricsController.ts:929-964`; `src/components/StemMixer.tsx:2460-2462`; `src/components/LyricsSongPicker.tsx:97`; `frz-lyrics-lookup` |
| Advertising ID: No | The merged manifests of the mp-v0.8.60 `app-release.aab` and `app-release.apk` (run 49096381510), read 13 Dec; `app/android/app/src/main/AndroidManifest.xml:51-83` |
| Advertising ID: RevenueCat's Maven library | `@revenuecat/purchases-capacitor/android/build.gradle:61`; `app/third-party/entries.mjs:436`; `play-ad-id` |
| The Facebook SDK is left out | `app/capacitor.config.ts:39-46`; `app/third-party/entries.mjs:756-766` |
| The privacy manifest lists no collected data yet | `app/ios/App/App/PrivacyInfo.xcprivacy:1-21`; `app/src/ios-privacy-manifest.test.ts:20-22`; `pr-w3` |
| N5 the offer makes the anonymous account | `app/src/shell/settings/account-offer.ts:109-116`; `src/features/karaoke-room/cloud-offer-store.ts:286` |
| N8 RevenueCat's record is deleted with the account | `worker/src/revenuecat-customer.ts:1-21, 57-110`; `frz-rc-key`, `frz-delete-mail-id` |
| N9 blocks hide both ways | `worker/src/blocks.ts:5`; `worker/src/league.ts:563-569` |
| N10 backups | `delete-account.html`, the part "What is kept, and for how long" |
| Section 4: what Cloud off removes | `app/store-contents.mjs:53-56`; `src/lib/native-build.ts:53-67, 105`; `app/vite.config.ts:81-99`; `app/scripts/assert-bundle.mjs:262-300`; `app/scripts/assert-native-plugins.mjs:5-12`; `frz-cloud-off-consoles` |
| The notice's current text | `https://about.mercurypitch.com/privacy/`, read 13 Dec 2026 |

Two checks went beyond the source files. A native build already in the worktree (`app/dist`, made 13 Dec)
has no `googletagmanager` and no `dataLayer` in it. And the `.env` files were not opened, so "no Google tag
in the app" rests on `main.tsx` and that build, not on the variables themselves.

---

## 6. Open points for you

Each one changes an answer. The lyrics lookup is settled: you chose the sentence "when a song has no lyrics,
or when you search", so the lookup stays automatic and Play's form declares it as shared with LRCLIB (S1).

1. **The usage counts switch is not on main.** You passed `frz-usage-counts`: a switch in Settings and one
   sentence in the notice. The planning session keeps it (W44, your call of 15 Dec) and nothing has reached GitHub. Until it ships,
   G8 is Required, the last sentence of N3 is not true, and Apple's consent rule (5.1.1(ii)) is not met.
   Enter G8 as Optional only from a build that has the switch.

2. **Two answers hold only once production is set.** "Deleted within a day" (N7) needs a lifecycle rule on
   both buckets (`now-r2-input-expiry`). "We ask RevenueCat to delete it" (N8, and the deletion page) needs
   both RevenueCat secrets on production (`frz-rc-key`).

3. **A guest's delete: decided 15 Dec.** Delete account will show for a guest too. The delete endpoint takes
   any account the request is signed for, so it is a change on the phone only, and a pull request makes it.
   Until it ships, section 12 of the notice promises more than a guest can do. Once it ships, the notice
   needs no new sentence.
