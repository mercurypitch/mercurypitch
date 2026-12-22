# Phase 6, what every room shares: the parts

The English move of the words no room owns: what the servers answer, the sync between two devices, the notices, the
names many screens read, and the badges. Then one change of its own: how numbers, dates and lists are written. Five
parts of one pull request each. Builders follow
`/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` in full; this file adds each part's files and
notes. Where this file and the code differ, the code is the truth.

Names: worktree `/home/user/wt/i18n-shared-<n>`, branch `feat/native-v1-i18n-shared-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-<n>/`. Ports are the lead's.

## What this split stands on

- **Base.** `origin/main` at `1c241e1b7` (#1571). Every string of each file was listed with
  `/tmp/claude-0/s/005646870485/scratchpad/i18n/shared-work/tools/words.mjs <commit> <file>...` (run it again on your
  own base). The sources were read; no build and no test was run.
- **Only what a phone draws.** What the website alone draws waits for phase 8. The list of what was looked at and left
  for the web is at the end: do not look again, and do not move it "while you are there".
- **Many of these files are shared with the web's first paint and with Drum Night**, whose first paint has about 576
  bytes left of its ceiling. A messages module costs its English on every page that loads it. Before a shared file
  (`api-fetch.ts`, `no-answer-copy.ts`, `audio-engine.ts`, `theme-store.ts`, `password-policy.ts`) imports one, run
  `scripts/assert-drum-night-bundle.mjs` and read the first-paint report before and after, and say both numbers.
  `no-answer-copy.ts` says in its own comment that it imports nothing so as to add nothing to a page: keep that true,
  with the words given to it from outside, as `sayApiUnreachable` in `api-fetch.ts` already does.
- **A notice is drawn once, in the language of the moment it is raised.** `showNotification` takes text. A message
  read when the notice is raised is right; nothing has to follow a change of language while a notice stands.

## The parts at a glance

| Part | Name | Files | Strings, about | Depends on | Can run beside |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | What the servers answer, and the account's own errors | 14, five of them the worker's | 85 | nothing | everything but 3 (the notices of `api-fetch.ts`) |
| 2 | Two devices: the sync session and the TV's stage | 9 | 75 | nothing | everything |
| 3 | The notices, the crash screen, and small names many screens read | 20 | 110 | nothing | 2, 4 |
| 4 | Badges, achievements and the week's days | 6 | 175 | Progress 2 and 3 (they read the names) | 1, 2, 3 |
| 5 | Numbers, percents, seconds, dates and lists | about 45 | no new words | every other move | nothing |

**Message ids** (none taken on main; check each against every `defineCopy('i18n:...')` on your base first): part 1
`i18n:server-answers`, `i18n:account-errors`, `i18n:password-rules`; part 2 `i18n:sync-session`, `i18n:tv-stage`; part 3
`i18n:app-notices`, `i18n:mic-errors`, `i18n:voice-rest`, `i18n:crash`, `i18n:room-pictures`, `i18n:shared-names`; part 4
`i18n:badges`, `i18n:achievements`, `i18n:unlocks`, `i18n:warm-up-days`.

---

## Part 1: What the servers answer, and the account's own errors

`failureText(error, fallback)` (`src/lib/no-answer-copy.ts`) draws the server's `error` sentence as it comes. On a
phone that happens on: Account name, Account, Delete account, Devices, and the sign-in flow
(`AccountNameScreen.tsx`, `AccountScreen.tsx`, `DeleteAccountScreen.tsx`, `DevicesScreen.tsx`, `sign-in-flow.ts`), and
in `account-actions.ts` for the newsletter. Blocking and reporting have their own fallbacks and draw the server's
sentence where it gives one.

**The design (settled, decision D11):**

1. **The worker says a `code` beside `error`.** Three answers have one today (`display_name_refused`,
   `test_account_inactive`, `account_suspended`). Give one to every answer a phone can meet, in `snake_case`, named
   after the reason and not after the sentence. The English sentence stays, character for character: older apps and the
   website keep drawing it. A number inside a sentence ("Retry after {n} seconds.") goes beside the code as a field of
   its own, so that the client writes the sentence.
2. **The client draws its own message for a code it knows** (`src/lib/server-answers.messages.ts`), keyed by code.
3. **An unknown code, or none** (an older server): in English the server's sentence, as today; in any other language the
   screen's own fallback, which is translated. A singer never reads an English sentence in the middle of a Spanish
   screen, and never loses a reason in English.
4. **The worker ships with the website's tag, which is the owner's call.** So the client must be right against a server
   without codes, and an older client against a server with them: test both, in the worker's tests and the client's.

| File | Strings | Note |
| --- | ---: | --- |
| `workers/db-worker/src/auth.ts` | about 25 answers | "Valid email required", "Email already registered", "Email address is reserved", "That code is not valid or has expired", "Invalid email or password", "Account deletion temporarily unavailable", "Choose another display name", "Too many requests. Retry after {n} seconds." and the rest a phone's calls can meet |
| `workers/db-worker/src/twofa-routes.ts` | about 6 | "That code did not match ...", "That sign-in expired ..." |
| `workers/db-worker/src/blocks.ts`, `reports.ts` | about 10 | "You have blocked as many singers as you can. Unblock someone first.", "You can't block yourself", "No such singer", "Nothing to report there", "You can't report yourself" |
| `workers/db-worker/src/newsletter.ts` | about 4 | only what a signed-in phone meets |
| `src/db/services/auth-service.ts` (1,495 lines) | 12 | "Sign-in failed ({status})", "Not signed in", "Resend failed", "Could not send the reset email", "Could not check the reset link", "Could not reset the password", "Could not delete account", "This account needs a second factor. ...", the suspended and the session-ended lines. The two Google return lines are the web's |
| `src/db/services/newsletter-service.ts` | 2 | "Could not turn product updates on", "... off" |
| `src/lib/no-answer-copy.ts`, `src/db/api-fetch.ts` | 2 | one sentence each; `sayApiUnreachable` is the seam |
| `src/lib/password-policy.ts` | 3 | "{n}+ characters", "a letter", "a number": the ticks under a new password on a phone too |
| `src/components/account/PasswordRequirements.tsx` | 1 | what a reader hears of the ticks |
| `src/components/moderation/SingerMoreButton.tsx` | 1 | "More about {name}"; Leagues and Legend draw it beside a name |

**Notes for the builder**

- Read `workers/db-worker/src` for the answers of the routes the native app calls, and only those. The list above came
  from reading; make yours by following each call in `src/db/services/` that a phone screen makes.
- The pins are taken at the screen: for each code, the sentence drawn before and after is the same in English.
- "Password" rows: the same three ticks stand on the web's sign-up, whose words wait for phase 8; the module is shared,
  so check the web's pages keep their English and their first paint.
- `AccountOffer.tsx` reads `offerDay` (a date) from `launch-gift-copy.ts`: part 5's. The rest of that file is the web's.
- Emails stay in English (D11). So does everything Copy details copies.
- Budgets: the line under a field at 320 px holds two lines of about 34 characters; a notice about 90.

## Part 2: Two devices: the sync session and the TV's stage

**The sync session.** `SyncDevicesModal.tsx`, its chip and its sheet are messages on main already; what they show of the
session itself is not.

| File | Strings | Note |
| --- | ---: | --- |
| `src/stores/sync-store.ts` (1,240 lines) | 33 | the session's lines and its 13 notices |
| `src/stores/sync-ui-store.ts` | 8 | `syncSummaryLabel`: "Packing", "Preparing", "Sending", "Receiving", "· {n} more queued", "Sync ready: {device}", "another device" |
| `src/lib/sync/sync-protocol.ts` | 10 | why a transfer stopped, thrown as an error's message and drawn as it is |
| `src/lib/sync/sync-peer.ts` | 2 | "Another device", "The connection between the devices was lost." |
| `src/lib/device-label.ts` | 3 | "Android phone", "Android tablet", "Computer" (iPhone, iPad and Mac are names) |

- **An error's message is drawn.** `sync-protocol.ts` throws sentences and `sync-store.ts` puts them after "“{title}” did
  not make it across: ". Give the errors a `reason` of their own and write the sentence where it is drawn: "“{title}” did
  not make it across: {why}" becomes one message with the reason's sentence as its value, and the note says so. The
  console keeps the English.
- `syncPeerLabel() ?? 'That device'` stands at the start of a sentence, "another device" in the middle of one: two
  messages, each a whole sentence with and without a name, not one word put in a hole.
- "This device has about {free} free for the app (out of {quota}), and ..." and "{device} has about {free} free and this
  song needs roughly {need}": the sizes are values; how they are written is part 5's.
- "Reconnected to {device}." and "The other device left." say the same as two lines of `sync-devices.messages.ts`? Look,
  and read one message where the slot is the same.
- **A label sent to the other device stays data.** `device-label.ts` names this phone for the other one, which may show
  another language: send the kind (`android-phone`, `android-tablet`, `computer`) beside the English label, so the other
  end writes the words of its own language, and an older app still gets a label. It is a new field that an older version
  ignores: prove both directions.
- Pseudo walk: a session between two pages of one build, as `$S/i18n-settings-3/` did (its hand-back says how).

**The TV's stage.** `src/lib/tv-stage/pause-paint.ts` ("Paused", "Ready to sing", "Next line", "Press play on your phone to
start") and `renderer.ts` ("Choose a song on your phone", "Sing along to score") are painted by the page on the TV
(`apps/mercurypitch/src/stage/main.ts` over AirPlay, `src/cast-receiver/main.ts` on a Chromecast), which does not know
the phone's language.

- **The phone sends the words.** `TvStageMessage` (`src/lib/tv-stage/protocol.ts`) gets an optional `words` field with
  the six lines, sent with the first message and again when the language changes. The page paints them, or its own
  English where the field is missing. The protocol's number does not change: an older receiver ignores the field and an
  older phone sends none. Test each side against the other's older shape.
- "Mercury Pitch" is a name. The receiver's diagnostics stay English.
- Budgets: painted on a canvas at the TV's size: measure each line's room in `layout.ts` and say it in the note. "Press
  play on your phone to start" says phone on an iPad too: a `select` by device, decided by the phone that sends it.
- The Chromecast page ships with the website's tag: the phone must look right against today's page (English) too.

## Part 3: The notices, the crash screen, and small names many screens read

| File | Strings | Note |
| --- | ---: | --- |
| `src/lib/mic-errors.ts` | 7 | see below |
| `src/lib/practice-engine.ts` | 3 | "Microphone disconnected. ...", "The microphone could not start. ...", "Audio interrupted. ..." The grades at the foot have no reader |
| `src/lib/audio-engine.ts` | 1 | "Audio playback blocked. Tap or click anywhere to enable sound", three times |
| `src/db/services/session-service.ts` | 1 | the run that could not be saved |
| `src/stores/melody-store.ts` | 2 | storage full, could not save. The seeded names: see below |
| `src/db/persistent-storage.ts` | 1 | "Stems saved! ...": check that a phone's Karaoke raises it |
| `src/stores/uvr-store.ts` | 5 | "Session group no longer exists", "Could not save the session group", "... delete ...", "Interrupted: the app was reloaded while this was processing." |
| `src/lib/lrclib-record.ts` | 7 | what LRCLIB answered, drawn in the lyrics search; `"{title}" by {artist}` |
| `src/features/practice-timer/PracticeTimerPill.tsx`, `practice-timer-store.ts` | 10 | the voice-rest timer: its setting syncs from the website, so a phone draws it |
| `src/App.tsx` (over 5,000 lines) | 8 | "Skip to main content"; the constellation's curtain and its failure (197 to 252); "Please wait while this take finishes saving on this device." |
| `src/components/CrashModal.tsx` | 16 | a phone can show it. "Report Bug" opens the contact page |
| `src/stores/theme-store.ts` | 3 | "Dark", "Light" and the day-and-night label that Appearance draws |
| `src/lib/sensitivity-scale.ts` | 4 | "Quiet", "Home", "Noisy", "Between {a} and {b}" |
| `src/lib/device-tier.ts` | 3 | "Automatic", "Full quality", "Balanced" on This phone |
| `src/lib/legal-links.ts` | 2 | "Privacy", "Terms": in other languages they say the page is in English |
| `src/features/backgrounds/PremiumBackgroundPicker.tsx` | 14 | the karaoke, ear and sing rows of `PICKER_COPY`, "Selected", "Included", "Available backgrounds", "Close background picker", "That background could not be selected. Try again.", "Stage" |
| `src/lib/backgrounds/background-surface.ts`, `background-catalog.ts` | 9 | the eight rooms' one line each, and "Included stage" |
| `src/features/karaoke-room/KaraokeRoomPicker.tsx` | 4 | unless Karaoke part 1 or 2 has moved it |
| `src/components/RestCountdownDots.tsx`, `PrecCountButton.tsx`, `QrCode.tsx` | 6 | "Rest countdown", "Seek to {n} seconds"; "Precount" on, off; "QR code" |
| `src/components/MicButton.tsx` | 2 | "Enable microphone", "Disable microphone": the control bars of Piano and Guitar draw it on a phone (seen in Spanish in the walk of part seven). The room kit has a button of its own by the same name |
| `src/db/services/voice-take-service.ts` | 1 | "Untitled take" is saved with the take: see below |

**Notes for the builder**

- **The microphone's errors.** `mic-errors.ts` maps a browser's error to a kind and a sentence, and the sentences say
  "browser" and "browser tab" on a phone too. Every room maps the kind to words of its own. A phone reads these only
  through the practice engine's notice (`usePracticeController.ts:170`) and in the Karaoke stage. **On a phone the
  words are the room kit's by kind** (`ROOM_KIT.micRefusedSettings`, `micFailed`): no new English. The one change of
  English here, for the native app alone: say so in the PR, with both texts. On the web the sentences stay, and become
  messages with phase 8. Never test the English of a message to know the kind (`MixerCapsule.tsx:59` does, for the
  web: leave a note there, do not change it).
- **A name saved with an item is data once the singer can change it.** `melody-store.ts` seeds "C Major Scale (C4)" and
  its like, and a take is saved as "Untitled take". Draw the translation where the saved text is still the seed's own
  (a table from the English name), and the saved text otherwise. The saved text never changes. Same for "New Melody {n}"
  only if a phone can make one: check.
- **The eight rooms a phone lists**: Mercury Theatre, Tokyo Cyber, Broadway Theater (Karaoke); Regulator Room,
  Glasshouse Bench (Ear Lab); Retro Analog Studio, Rehearsal Attic, Choir Room (Sing). Their names are venue names and stay
  English in every language (D3). Their one line is copy ("Rain-slick neon, three floors up"). Key it by the room's id;
  the other 80 rooms are the web's and stay where they are.
- **The run's result card** (App.tsx 4789 and 4987) and **the web's Path page** opened by "Open Ascent" are not moved:
  both leave the phone in a small fix of the lead's own.
- `DatabaseLifecycleNotice`, `MicHandoffPrompt` and `StaleBuildRecovery` speak of other tabs and newer builds of a page:
  a phone never shows them. Leave them.
- App.tsx is at its size limit by a rule of its own in the metrics: the moved words must not add lines.
- **App.tsx has one notice more than the table says**: `Loaded "{name}" ({n} notes)` (line 2630), drawn over the app's
  Sing room when a song is picked there (seen in Spanish in the walk of part six). Its neighbors stay English: the
  drop zone (2652), Compose on a small screen (2385) and "Enable your mic to auto-calibrate." (2800) are the
  website's, and "That page is hidden by your App Mode settings" cannot come up in the app, whose tabs are never
  hidden (check).
- Budgets: a notice's pill holds two lines (`notice-pill.css`); the timer's pill, the picker's cards at 320 px, Settings' rows.

## Part 4: Badges, achievements and the week's days

The names and the lines of 19 badges and 59 achievements come from the server's tables, seeded from
`src/db/seed-data.json` (names 78, lines 78, about 560 words). The website's admin can add more.

- **A table in the client, by the English name**, which is what the grant engine keys on already
  (`badge-grant-engine.ts` `buildMeasures`): `badgeWords(name, line)` gives the message's name and line where it knows the
  name, and the server's own text where it does not. In English both are the server's, always: never two sources of
  English. A test holds the table to `seed-data.json`: the same 78 names, none missing, none extra.
- Where they are drawn on a phone: the cabinet and its tiles (`cabinet-view.ts`), the record (`model.ts` 641 to 707 and
  855, `progress-view-model.ts` 936), the moment and its share card (Progress part 3), the unlock's pill and chip
  (`src/lib/unlock-copy.ts`, 9 strings), and Community (not in the store).
- `unlockNames` joins names with ", ": part 5's `formatList`. "{a} and {b}" of badges with achievements is a message with
  two counts: one `plural` for each half, joined as the English joins them.
- The toast of the web, "Badge unlocked: {name}", is the engine's own text: a phone draws `unlock` beside it. Check that
  the text never reaches a phone, and leave it.
- **Names are coined names, translated by meaning, in the style of the app's other names** ("Set List", "Night Owl"). Give
  each a note that says what earns it, so a translator does not guess. The kept names in a line stay (Legend, the
  Ascent if the glossary keeps it: look in section 2).
- Tier words ("gold badge", in lowercase today) are Progress part 3's.
- `src/lib/warm-up-days.ts` (9): the days' names come from `formatDate` with `weekday: 'long'`, so only "Warmed up this week:
  {days}" is a message.
- Budgets: a cabinet tile is narrow: measure it at 320 px with the longest name.

## Part 5: How numbers, dates and lists are written

**Its dates and lists are merged (#1579, 22 Dec).** What is left is numbers, percents and seconds: alone, last, and
with no new words. It changes what English singers on a phone set to another region read, so its pull request says
so. `src/lib/i18n/format.ts` has every function needed (`formatNumber`, `formatPercent`, `formatUnit`; `formatDate`,
`formatDay` and `formatList` have readers now).

Left out of #1579 on purpose, each with the part that owns the file: `offerDay` in `launch-gift-copy.ts` and
`karaoke-songs.ts` 233 and 258 (cloud-1), `progress-share-model.ts:45` (progress-3), `UvrSessionResult.tsx:165`
(karaoke-3), the weekdays of `warm-up-days.ts` (shared-4), `community-lines.ts` (off in the store),
`EarLabDashboard.tsx:73` and every place only the website draws.

- **Decimals and seconds** written with `toFixed` and drawn: `long-note-entry.ts`, `LongNoteRoom.tsx`, `leap-run.ts`,
  `home-note-run.ts`, `lip-run.ts`, `ng-run.ts`, `glide/GlideRoomScreen.tsx`; `storage-facts.ts`, `level-check.ts`,
  `ThisPhoneScreen.tsx`, `SyncDevicesModal.tsx` (47, 92, 93), `sync-store.ts` (`formatBytes`), `fetch-progress.ts:152`,
  `latency-route-copy.ts`, `LoopSeekRail.tsx`, `UvrLibraryElsewhere.tsx:30`, `MidiMelodyNotes.tsx:43`; in the Ear Lab
  `reveal-pacing.ts:117`, `drills.ts` 342 to 346, `BeatHuntDrill.tsx`, `ColourDrill.tsx`, `DriftDrill.tsx`, `HairlineDrill.tsx`,
  `WeightDrill.tsx`, `VernierLoupe.tsx`, `merc/RoomLoupe.tsx`; the guitar's tuner and riffs. Round first as the code does
  today and format the rounded number with fixed digits: 0.35 and 1.25 must read as they do now (pin both).
- **Percents**: `GlideRoomScreen.tsx:169`, `ear-sound.ts:32`, `ear-glass.ts:60`, `merc/lit/LitFieldBook.tsx`, `LitPendulum.tsx`,
  the Legend's tiles and rows (`LegendDoor.tsx` 256, 361, 408 to 420), Progress' `percentage()`, the leagues. Where the sign is drawn
  in a span of its own (`mp-legend-result__unit`), the number and the sign come from `formatToParts`.
- **Dates** (done but for the files named above): `latency-measured.ts`, `progress-view-model.ts` 113 to 123, `progress-share-model.ts:45` (a shared card is read by
  others: keep the language of the singer who shares), `instruments.ts:315`, `EarLabDashboard.tsx:73`,
  `VoiceConstellationMap.tsx:34`, the Legend's closing day, a take's card, `launch-gift-copy.ts:56`, `karaoke-songs.ts` 233
  and 258, `mirror/card-renderer.ts`, "Sealed Dec 17".
- **Lists** (done but for `warm-up-days.ts` and `unlockNames`): `useVoiceConstellation.ts:50`, `warm-up-days.ts:186`, `unlockNames`, chords. No list in Spanish needs `e` for `y`
  today; if one does, it is a message.
- **Capitals made by code** (`toUpperCase()` on a translated word): `share-card.ts:376`, `Regulator.tsx:279`,
  `mirror/card-renderer.ts` take the language's own rule (`toLocaleUpperCase`). A first letter raised by code
  (`report-lines.ts:59`, `report-data.ts:72`, `LitRhythm.tsx:54`, `IdentificationDrillView.tsx:117`, `device-facts.ts:55`) belongs to the
  part that owns the file and should be gone by then.
- Drum Night and the web's first paint: `format.ts` is small, but check both reports.
- The "values" that stand in messages today have notes that say a number in the app's form stands there. After this
  part the Spanish catalogs need no change: `{score}` arrives as `74` with the sign in the message, as now. Look for
  the messages whose placeholder brings its own `%` or `s`.

---

## Looked at, and left for the website (phase 8)

The header, `AppSidebar`, `LibraryTab`, `HomePage` with `ReturningSignIn` and `last-sign-in.ts`, `SettingsPage`, `AuthModal`, the web's
`Notifications`, First Light, the tours, voice control and its help, `ScaleBuilder`, `SessionBrowser` and `data/sessions.ts`,
`SessionLibraryModal`, `LibraryModal`, `FocusMode`, the compose tools, billing and its returns, the Google redirect, shared links and
their notices, the App Mode notice, `KeyboardShortcutOverlay` (an iPad with a keyboard can open it with "?": the lead's small
fix keeps it off), `CHARACTER_INFO`, `PITCH_BUFFER_DESCRIPTIONS`, the survey, routines, `MicTroubleshooting`, `MicInsightHint`,
`PitchCanvasToolbar`, `SessionMiniTimeline`, `MicLevelMeter`, `useWhisperTranscription`, the jam files, `SessionExportDialog` and
`PlaylistExportDialog` (mounted in `UvrPanel` with no way to open them on a phone), `UvrStemUploadControl`, `FingerprintInspector`,
`piano-roll`, the zen exercises, `path-content.ts`, `seed.ts`, consent, `og-tags.ts`, practice sessions
(`usePlaybackController`, `useSessionSequencer`, `practice-session-store`: a phone never starts one), `showCelebration` (never
called), `difficulty-store.ts` and `enter-stop.ts`.

Purchase errors of `packages/mobile-runtime` are read by code and never drawn: `cloud-offer-store.ts` has its own words
(cloud part 1). Parser details and General MIDI names are data.

## Small fixes of the lead's own that came out of this

1. The run's result card on a phone whose settings came from the website (`pitchperfect_show_practice_result_popup`): leave
   it out in the native build; the Sing room has its own take card.
2. "Open Ascent" on a phone opens the website's Path page: leave the action out there.
3. "?" on an iPad's keyboard opens the website's shortcut sheet.

## Added on 22 December, for shared-3

- **"Examples" is saved data that a singer reads.** `EXAMPLES_GROUP_NAME` (`src/features/karaoke-night/examples-library.ts:33`)
  names the group the example songs are put in. The code finds the group by that name, so the stored word stays. The Karaoke
  studio draws it: in the group list, over an example's card ("EXAMPLES"), in the playlist editor and in "Delete ...?". Draw
  it as the built-in melodies' names are drawn: a message read where the stored name is exactly the seed's own, the stored
  name otherwise (a group the singer called "Examples" on purpose reads the same, which is right). "Unknown", the name of a
  song that came without one, is the same case.

## Added on 22 December, for part 5 (numbers, percents, seconds): the places the later moves met

Each hand-back named the numbers it left as the code writes them. By area, on main unless said otherwise:

- **Progress 2**: joined lists and " · ". **Progress 3**: `number()`, `percentage()`, `signed()`, `scored`, `latestScored`, `#{rank}`, `toUpperCase()` in `spacedKicker`, joins ", ", ". ", "  ·  ", `dayOf`'s `Intl`; `88%` on the share card.
- **Instruments 1 (Piano)**: `{zoomPercent}%`, `{pct}%` (the score's "55%"), speeds "0.5x" and "0.5×", cycles "2/4", times "0:05", `tempoChip`, `volume`, `zoom`, `combo`, `facts`, `hits` "37/40"; the loop rail's "1.00 beats".
- **Instruments 2 (Guitar)**: `{pct}%`, `{combo}x`, `time` ("1.4s / 30.0s"), `speed` ("1.00x"), `density` ("2.7 n/s"), `timeLeft` ("12s"), `found`, `noteOf`, `echoed`, `loadedWithDrums`' "; ".
- **Instruments 3 (Guitar's tools)**: `%` in the run's card and the riff's score, "4×", "1.00×", `¢`, " Hz", signs "+2" and "-7.9", "2.6s" (`GUITAR_TOOLS.seconds`), `noteTip` "220.0Hz", "+2 st", "1.5 st", "3.2" (bar and beat), "E4 (64)", the riff's count and time joined with " · ".
- **Karaoke 1**: `findingNotes`' `{percent}`, "{n} percent", the score's number and "%", `formatBytes`, "128/140", "±23¢", `formatKeyShift`.
- **Karaoke 2**: `{percent}` of the finder (`${notes.percent}%`) and of `notesRowSub`, the options' `{percent()}%`, the Sing view's `{autoThreshold()}%` and a match's percent, "Reset the music level to 100%", the finder's and the list's `m:ss`, "Separating 2", "1 / 4".
- **Karaoke 3**: `{percent}` in `processing` and `finishing`, `formatFileSize` ("17 MB", "0 Bytes"), "13 MB" in `UvrLibraryElsewhere.tsx`, the size tip's " · ", a song's day and time (`toLocaleDateString`, `toLocaleTimeString`: "12/17/2026 12:00 PM"), "184s", durations "3:05", `${name} (${n})`.
- **Cloud 1**: plain digits in every count, and the store's own price text ("€4.99", which stays the store's). **Cloud 2** (in #1613): `{mb}`, "50 MB", "20 MB", "14:05", counts. Its percentages go through `formatPercent` already.
- **Ear Lab 2, 4, 7, 8**: Drift's "2.4%" (`toFixed`, `EAR_DRILLS.shortTempo`), "+31", "−4", a value and its unit ("9.4 ¢"), a unit that is a word (Span's "notes"), `formatEarVolume`, "ms", `--`; "12.5¢" (Hairline's gap, Beat Hunt's detune, the loupe's "+50¢"), beat rates "5.6" and "1.4 s", "100¢" on Contour's trace; "3.3 dB", "+6.0 dB", "24%", `run.level().toFixed(1)` on the desk.
- **Exercises**: "0.9 s", "24.3 s", "21%", "13 sec". **Storage and sync**: "71.2 MB", "30.0 MB". **The cabinet**: "10000 / 10000", "19 / 19" (Spanish writes `10.000`).
- **In Settings** the row of the imported songs has half a row at 320 px: "3 canciones · 71,2 MB" is cut there.

Decide first, for the whole part: what `intlTag` gives (the app's language with the device's region where the device speaks that language), and that `formatNumber`, `formatPercent`, `formatUnit` take the bare language, so English reads the same on every device ("45%", never "45 %").
