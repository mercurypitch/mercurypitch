# Open points, 24 December

Everything here can wait until you have time for it. Each decision comes with what I recommend.

## Decisions

1. **German: eight word choices.** They are on a page that shows each one the way the app would:
   https://claude.ai/artifact/UmyEyDYM7rD3B23aDGs1Q6 (the recommended choice is first). The German itself is written, about
   5,700 texts, each part has had a second reader, and all of it builds as one app. It goes in once these words are chosen, and
   ships only after Spanish and after you have read it. So far only the new first start has been looked at on a screen, all 16
   steps in one picture: `/tmp/claude-0/s/005646870485/scratchpad/drafts/first-start/german-first-start.png`

2. **Piano and Guitar in the store listing.** December's text names three rooms, but the store build opens all five. I
   recommend yes, if both rooms stay open in the build that goes to the stores. The texts are ready in English and Spanish:
   `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-piano-guitar.md`

3. **Two lines I added to the Spanish listing.** "Habla en inglés, con subtítulos en español." after the sentence that
   introduces Merc, and "(en inglés)" on the two legal links. I recommend keeping both: they save a Spanish singer a surprise.
   The listing: `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-es.md`

4. **Two goals nobody can get right.** "Full Set" asks for 20 badges and the app has 19. "Summit" ("Finish every week of the
   Ascent") is awarded after 6 weeks, and the Ascent has 7. I recommend 19 and 7. Both are numbers in `src/db/seed-data.json`.

5. **"Keep in Hear Yourself" on the phone.** The Karaoke score card offers it, but nothing in the phone app opens Hear
   Yourself, so a kept take cannot be played again there. I recommend taking the button off the phone's card until the app has
   that screen.

6. **Importing a MIDI song on a phone held upright.** Neither the Piano room nor the Sing room has a button for it there. I
   recommend one in the Piano room's list of songs, where imported songs are already shown.

7. **The voice rest on a phone.** The phone app has no switch for it. It can only arrive through settings sync, and then its
   readout lies under the Sing room, where it cannot be read or pressed. I recommend leaving it out of the phone app for now.

8. **The script that checks that a move keeps the English.** `scripts/i18n-english-diff.mjs` compares the English before and
   after texts move into message files. For several moves it said "not the same" although the English is the same: the old code
   put those words together while it ran, or read them from data, and the script cannot follow that. Tests hold the English
   there instead. I recommend teaching the script these cases before the website's texts move. It checks my own work, so I do
   not change it without your word.

9. **One line after the purchase can be read as more than you give.** To somebody who buys without an account the sheet says
   "20 songs a month are yours. Keep them with an account, so your subscription and your songs follow you to a new phone." The
   subscription does, and so do the songs still left of the month. The songs they have already imported do not: their sound stays
   on the phone that took them, and the Karaoke list on the new phone says so. I recommend, in English "With an account you keep
   your subscription on a new phone, and the songs you have left." and in Spanish "Con una cuenta conservas la suscripción en un
   teléfono nuevo, y las canciones que te queden." The German draft already says it so. It is about what people pay for, so I
   leave it until you say yes.

## Before Spanish can go to the stores

The change that offers Spanish in the store build waits as a draft: https://github.com/mercurypitch/mercurypitch/pull/1680 .
It is not merged before you have read the Spanish. What is left, most of it yours:

- Read the Spanish in a test build. The trial build of the release branch passed on both platforms, the signed iPhone archive
  included, so nothing stands in the way of either. The branch stands on main as of 24 December, 11:30 UTC, and so has the new
  first start (#1582):

  1. **On an iPhone, with one tag on the branch.** It puts the app on TestFlight, which takes builds from tags only. TestFlight
     0.8.63 is a build of main and in English alone, so Spanish needs the next number:

     ```
     git fetch origin feat/spanish-release
     git tag -a mp-v0.8.64 FETCH_HEAD -m "TestFlight 0.8.64: the Spanish release draft (#1680)"
     git push origin mp-v0.8.64
     ```

  2. **On an Android phone.** Open https://github.com/mercurypitch/mercurypitch/actions/runs/51537117773 , scroll to Artifacts
     and take `mercurypitch-debug-apk` (kept until 23 January). It still has the older first start, and a few lines that
     were corrected since. It installs over an earlier test APK and keeps what that one holds. Over the app from Google Play it
     does not install, and removing that one deletes its recordings. For one with the new first start, tell me to run the
     "Mercury Pitch Mobile" workflow on the branch again. That first start in Spanish, all 16 steps in one picture:
     `/tmp/claude-0/s/005646870485/scratchpad/drafts/first-start/spanish-first-start.png`

  A phone set to Spanish starts in Spanish. On any other, choose Español under Settings, Language. The build has what a Spanish
  singer would get, on the dev server. In English on purpose: Merc's voice, the legal pages, the text for support and the
  Developer screen.

- Read the lines about money, the server and deleting things first. All 178 of them stand beside their English, with a second
  reader's verdict: `/tmp/claude-0/s/005646870485/scratchpad/i18n-es-reader-5/FINDINGS.md`
- In RevenueCat, look at the Customer Center in Spanish: it is what "Manage subscription" in Settings opens. RevenueCat says its
  default texts come in 32 languages, so only what you changed there by hand may need Spanish, in its Localization tab. I told
  you before that the paywall's texts need Spanish there. That was wrong: the offer is the app's own screen and is translated.
- Give the subscription its Spanish in App Store Connect (a description) and in the Play Console (up to four benefits). The name
  stays Mercury Pitch Cloud. The lines are ready to paste, within the stores' lengths:
  `/tmp/claude-0/s/005646870485/scratchpad/drafts/store-subscription.md`. They say what the app says of Cloud. If your English
  there says something else, send it to me and I change the Spanish.
- The Spanish listing and screenshots, in both stores. The 46 screenshots are taken and in two files:
  `/tmp/claude-0/s/005646870485/scratchpad/store-shots/pack/spanish-phones.zip` and
  `/tmp/claude-0/s/005646870485/scratchpad/store-shots/pack/spanish-tablets.zip`. The Google Play phone ones are made to stand in
  a 1080 x 1920 frame with one line above. If that frame has English lines, send them to me and I write the Spanish.
- Release the worker before the first Spanish build. Until then a Spanish singer reads "it did not work" where the server
  knows why.
- One check on a real iPhone and one on a phone with Android 13 or later: the system's own language setting for the app
  should feed "Match this phone".

## Worth a try on a real device

- **A real guitar into a phone**, in the riff tracker and the tuner. Both were rebuilt in #1611 and have only heard simulated
  strings so far.
- **A TV beside a phone in Spanish, and beside an iPad.** The TV now says "your iPad" where it said "your phone".

## Security

GitHub lists 51 dependency alerts on the default branch: 2 critical, 25 high, 19 moderate, 5 low. This session is not
allowed to read them. They are under Security, Dependabot.

## Faults found while translating, all mended

These were in the English app too.

- **The crash screen** (#1633): with its log open there was no way out of it on small phones and on any phone held sideways.
  "Reset App Data" deleted a singer's melodies, best results and practice history with one tap and no question.
- **On the website, "Clear Settings & Practice History"** said melodies are kept, and deleted them (#1633).
- **Karaoke's "Remove from this phone"** deleted a song without asking (#1628).
- **A MIDI song imported in the Piano room** played once and was then in no list (#1608).
- **The Guitar's Sing mode** never heard a note, and one tap counted as two notes (#1594).
- **Sending a song to a full TV** said that the phone was the one without space (#1631).
- **A failed song in Manage songs**: Retry could use another song of the month without saying so (#1629).
- **The Karaoke score card on small phones** (#1673): on an iPhone SE its x could hardly be pressed, and on any phone held
  sideways "Keep in Hear Yourself" and "Not now" lay under the tab bar. Android's Back left the room instead of closing the
  card, and with the voice picker of Find my key open it closed the options underneath.
- **The Guitar's song bar** (#1674): with the drum machine open its time line lay over "Key" and "Scale", on the website too.
- **Progress named a finished exercise by its internal name** (#1677): "Exercise: Long Note Lantern" for the room called Long
  note.
- **Echo, Span and Echo on a song after a refused microphone** (#1678): they started a run answered by tapping, without a
  word. Now they stay at rest, say why and offer Open Settings and Use Tap instead, as Home does. And whoever left Home or
  Gravity while the microphone was still opening kept hearing the key over the bench, with the microphone left on.
- **A lyrics file that cannot be used, in Karaoke** (#1681): on phones as short as an iPhone SE it looked as if nothing had
  happened, because the line that says why stood below the edge. Now it comes into view by itself.
- **First note's countdown** ran through the credit under "I'll Be Right Behind You, Josephine", on every phone up to the size
  of an iPhone 13 mini (#1681).
- **Words and buttons over one another on phones** (#1681): a blocked singer's long name under "Unblock", the caption of Pulse
  and The Chart over two lamps, "Lost 20%" on its own line in Drift, the guide "What counts where" in a narrow column beside
  its x.
- **The Guitar's lists over the neck** (#1682): on every phone "Pentatonic Major" and "Pentatonic Minor" both read "Pentatonic M".
  And a damaged Guitar Pro file was answered with "Unexpected end of data within reader" alone. Now it says first that the
  tab did not load.
- **Without a network the account answered in the browser's words** (#1683), in the app and on the website: "Load failed" on an
  iPhone, "Failed to fetch" on Android, for signing in, a new password, signing a device out or deleting the account. Now it
  says "Couldn't reach Mercury Pitch's servers. Check your connection and try again."
- **A long song name in a playlist's editor** stopped in the middle of a letter (#1683). It ends in "…" now.
- **Karaoke's option "Beside the gear"** cut two of its four choices on every phone (#1684): "The next song by it".
- **The Guitar's drum machine on the smallest phones** (#1684): the volume sliders ran past the screen's edge with their loud
  end. And the name of a chosen picture was cut there: "Broadway T…".
- **The Guitar on a phone** (#1685): in the Practice view a note's fret lay under its name, so "5C4" ran together. The line that
  says why an imported song does not play was cut before the reason, and stayed after another song had been opened. Under
  Devices a run read "3× com…".
- **Three tests that depended on the calendar** (#1676): two of them would have failed on every pull request from 1 January.
- **Lines that were not true** (#1691): the level sheet in the app named an "Accuracy Tier from Settings", which the app's
  Settings does not have. Color, Weight and Span said the next level moves after every right answer. A full phone read "Browser
  storage is full". And voice control could not find the voice rest's button by the word on it.
- **Merc's Spanish lines in the first start** (#1692): nine were too long for the place beside him, and the melody under them
  moved down as the result came.

## Left as they are, small

- At 320 px, a long name beside a five-digit score in a league's row is cut to its first letter.
- In the sync dialog, the note beside a long song name is cut on a phone.
- On a phone the Ear Lab's page ends in a straight edge above the tab bar, and the room's wood shows behind the bar. Progress
  runs on underneath it.
- After a miss, six drills of the Ear Lab say "The gap widens." or the like. That is not true once the level is at its easiest.
  The right answers no longer say what the next level does (#1691).
- Buttons in the Guitar and the Piano still use capitals for every word. The rest of the app does not.
- In Spanish on a phone 320 px wide, four scale names over the Guitar's neck still lose their last 1 to 3 px beside the longest
  chord. In English they stand whole.

## One sentence I corrected in the German store listing

It said that a Legend can be practiced "ohne Wertung". A practice take is scored too, it only stands on no board. All four
descriptions now say "Sing sie für die Bestenliste oder übe sie einfach für dich."
`/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-de.md`

## Three things I told you that were not right

- The Guitar's Sing mode heard nobody before #1594. I also wrote that its detector would have been a tone and a half off. It
  would have been a semitone and a half.
- The button cut off beside "Matches for your singing" is the Debug button. It is on the website and in test builds only, so no
  singer in the store app sees it.
- I tried the German page's saving in a test browser with a stand-in database, not on the page itself. If an answer does not
  save, write it here in the chat instead.

## One thing you did not ask for

Every pull request this session opens ends with "Generated by Claude Code". The platform adds that line itself. Your rules in
CLAUDE.md forbid it, my own texts and commits do not hold it, and I cannot switch it off from here.
