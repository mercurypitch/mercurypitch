# Open points, 31 December

Everything here can wait until you have time for it. Each decision comes with what I recommend.

## Where things stand

- **Spanish** is in the app. On your word I merged the change that turns it on (#1680) on 27 December, and your tag `mp-v0.8.67` brought it to
  TestFlight the same evening. You tried it on the tablet: all 17 points of the checklist's Android part are good, and your one note is mended (#1762, #1763).
- **German** is with you to try: the APK and its checklist page, both under "Reading the German". The change that turns it on is a draft pull
  request, #1827. Its tests, a look through the store build, 46 store pictures and the store listing are done. It is merged when you say
  that the German is fine. Until then main, the dev server and TestFlight have no German.
- **French** is written: about 6,050 texts, all on main since 26 December, in five parts (#1787, #1791, #1798, #1805, #1808). Each part was read by
  a second reader (another agent of mine) and corrected, and every screen was walked on phones 320 and 360 px wide, upright and sideways, and on tablets. The change that turns it on, its tests, a look through
  the store build, 46 store pictures and the store listing are done too. On your word of 27 December it went to main that evening (#1834). Your ten answers are in (https://claude.ai/artifact/Pj47pDM2QeWmW3oXfMvocD): every recommended word
  stays, so the texts and the store pictures stay as they are. No French speaker has read it yet.
- **Italian** is written: about 6,050 texts, all on main since 27 December, in five parts (#1816, #1818, #1821, #1831, #1832), after its glossary (#1813) and what
  it asks of the code (#1812: `1º gennaio`, numbers of four digits together on every phone). Second readers, other agents of mine, read the glossary and
  every part, and I walked every screen on phones 320 and 360 px wide. Your eight answers are in (https://claude.ai/artifact/A6yFcHX4QZPdUuXJ67cCxG): every
  recommended word stays. The change that turns it on is on main since 31 December (#1835), on the same word of yours. The 46 store pictures and
  the store listing are done too. No Italian singer has read it yet.
- **Croatian** is written: about 6,050 texts, all on main since 31 December, in five parts (#1864, #1865, #1867, #1868, #1869), after its glossary (#1863) and what it
  asks of the code (#1820, #1860, #1862). Second readers, other agents of mine, read the glossary and every part, and I walked every screen on phones 320 and
  360 px wide, upright and sideways. The change that turns it on is a draft pull request, #1871, green and complete with 46 store pictures and the store listing.
  It waits for you. **The page with nine questions**: https://claude.ai/artifact/TjxH7Q7UtRyrL8fTGsLX8R . What you choose differently I change.
- **The one line that says what the note letters mean** (C = do, D = re ...) is in Spanish and Italian too now, as you chose on the French page (#1829, on main).
  Your TestFlight build 0.8.67 is older and does not have it; the next tag does, with French and Italian.
- **Your new Piano and Guitar rooms** (#1732) are in the "all" builds only, not in the store build. I walked them in Spanish and German on
  small phones, upright and sideways. Nine of their eleven pictures were missing from every phone build, so the list showed broken images
  and the room stood in front of nothing. #1773 (merged) packs them and mends what was cut. Nobody but me has read their Spanish and German yet.
- **The website's languages**: the groundwork is under way. The English moves out of the code, group by group, and visitors see no difference. On main: signing in
  (#1876), the page around every room (#1881), and three places of the phone app that still spoke English (#1882). Faults found on the way and mended: Voice
  Mirror and Break a glass load a third less (#1873), icons squeezed beside long words (#1878), Compose's "Session Editor" tab under the microphone button
  (#1880), and the tour's offer on top of a button on the Exercises page on a tablet (#1883, in its checks).

## What waits for you

1. **The German, in its test build** (links under "Reading the German"). Tell me when it is fine: then I merge it.
2. **The French and the Italian, in one test build** (links under "Reading the French and the Italian"). They are on main already, so your notes become
   corrections. Read the German first: that APK is older, and Android does not go back to an older build.
3. **The nine Croatian questions**, two or three minutes: https://claude.ai/artifact/TjxH7Q7UtRyrL8fTGsLX8R . Then the draft #1871 can go to main on your word. One
   APK with all six languages, for reading the Croatian, takes about 15 minutes to build; it needs your yes.
4. The Spanish on an iPhone: build 0.8.67 is in TestFlight (uploaded on 27 December, 18:43 UTC). The Android part of **its checklist** is done.
   The iPhone part starts with two new points, the iPhone's own language setting and the microphone question in Spanish. The 268 lines to read
   and four questions are still there too: https://claude.ai/artifact/An6ufYugfQ9f7jqj9ru3iR . Both pages keep your marks and notes, and I read
   them from here.
5. The store entries for Spanish, the look at RevenueCat and two checks on real phones. The section after it. (The worker is out, with 0.9.39.)
6. Eight decisions, under "Decisions still open". They are about no language, so I did not read your "use recommended" of 24 December as an answer to them.
   The first four stand in the Spanish checklist too, as "Four small questions"; two are of 27 December, and the last, about cancelled subscriptions, is of 31 December.
7. Before any store version from today's main, since French and Italian are in it: three lines on the page where a singer deletes the account. They are about money, so please read them. The second readers, two other agents of mine, call them exact, and the website's own page about
   deleting an account has to say the same in each language:

   | English | French | Italian |
   | --- | --- | --- |
   | If you subscribe to Mercury Pitch Cloud | Si tu as un abonnement Mercury Pitch Cloud | Se hai un abbonamento a Mercury Pitch Cloud |
   | Deleting your account does not cancel it | Si tu supprimes ton compte, l’abonnement continue | Se elimini l’account, l’abbonamento continua |
   | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | Apple ou Google facture l’abonnement et continue de le facturer tant que tu ne l’as pas annulé chez eux. Annule donc l’abonnement avant de supprimer ton compte. | L’abbonamento è addebitato da Apple o da Google, e gli addebiti continuano finché non lo annulli tramite Apple o Google. Quindi annulla l’abbonamento prima di eliminare l’account. |

## Reading the Spanish

A phone set to Spanish starts in Spanish. On any other, choose Español under Settings, Language. The build has what a Spanish
singer would get, on the dev server, so Piano and Guitar are not in it (#1716). In English on purpose: Merc's voice, the legal
pages, the text for support and the Developer screen.

- **On an Android phone**, with the APK of 25 December, 20:10 UTC, kept until 24 January:
  https://github.com/mercurypitch/mercurypitch/actions/runs/51840423335/artifacts/17870272645 . The page asks for a GitHub
  sign-in and gives the APK itself, 130 MB, no zip. Piano and Guitar are out, as in the store build. It installs over an earlier
  test APK and keeps what that one holds. Over the app from Google Play it does not install, and removing that one deletes its
  recordings.

  Not in it yet: Merc's first line that stays until you have read it (#1763), "Idioma (Language)" in Settings (#1762), and what
  was merged after them (the end of "Faults found while translating").

- **On an iPhone** it comes with your tag `mp-v0.8.67`. 0.8.66 and the four before it are in English alone. The next free name is `mp-v0.8.68`.
  Look at the newest tag before you name one.

  **If a build does not arrive in TestFlight**: a tag asks GitHub for one Mac now, not two, and needs it for about ten minutes
  (#1759). If GitHub has none, the run starts again by itself, up to 16 times, which is about four hours. 0.8.67 was the first
  real case: it got no Mac at 17:58 UTC, asked again by itself at 18:13, and that second try uploaded it at 18:43. If the tag's run stays red, open it and press "Re-run failed jobs", or tell me and I do it. A tag uses the
  workflow of the commit it stands on, so this holds for every tag on today's main.

Read the lines about money, the server and deleting things first. The checklist has them beside their English, 268 lines in ten
groups. For 178 of them a second reader's verdict stands in
`/tmp/claude-0/s/005646870485/scratchpad/i18n-es-reader-5/FINDINGS.md`

## Reading the German

- **The APK** of 27 December, kept until 26 January:
  https://github.com/mercurypitch/mercurypitch/actions/runs/52148559662/artifacts/17991748116 . It holds English, Spanish and German, and installs
  over the Spanish test APK. A phone set to German starts in German; on any other, choose Deutsch under Settings, Language.
- **The checklist**: https://claude.ai/artifact/CQ6pcTRQmsLvkjKhU3C8h8 , 18 points to try on the phone and 268 lines beside their English, the ones
  about money, the server and deleting things first.

## Reading the French and the Italian

- **One APK for both**, of 31 December, kept until 30 January: https://github.com/mercurypitch/mercurypitch/actions/runs/52878697541/artifacts/18293244713 . It is main's own build. It holds
  English, Spanish, French and Italian, on the dev server. It has no German.
- **The checklists**, 18 points to try on the phone and 268 lines beside their English each, the three lines about money first:
  French https://claude.ai/artifact/NK3bq66juZnbsHtY6cHgVS , Italian https://claude.ai/artifact/2S4xddLDNnvfAWUhBsWcYc .
- **On an iPhone** both come with your next tag from main. The next free name is `mp-v0.8.68`.

## What main builds since 25 December

- **An APK for Android** at every merge that changes the app.
- **For iPhone only when the iPhone project itself changed** (#1759): its Xcode project, its native packages or the workflow. Before,
  every merge asked for a Mac. In the week before the change that was 148 times, all 83 that got one passed, and the asking took the
  Macs your tags were waiting for. The full build on a Mac still runs at every tag.
- **The look at the app on an iPad simulator** runs with a store build and on request (`ipad-check` in "Run workflow"), no longer
  at every tag.
- **Each app keeps its own downloaded libraries** (#1766). Both shared one store that lacked some of Mercury Pitch's, so every Android
  build fetched those again from Maven Central, and about one build in forty was refused there and ended red.

## Before Spanish can go to the stores

- In RevenueCat, look at the Customer Center in Spanish: it is what "Manage subscription" in Settings opens. RevenueCat says its
  default texts come in 32 languages, so only what you changed there by hand may need Spanish, in its Localization tab.
- Give the subscription its Spanish in App Store Connect (a description) and in the Play Console (up to four benefits). The name
  stays Mercury Pitch Cloud. The lines are ready to paste, within the stores' lengths:
  `/tmp/claude-0/s/005646870485/scratchpad/drafts/store-subscription.md`. They say what the app says of Cloud. If your English
  there says something else, send it to me and I change the Spanish.
- The Spanish listing and screenshots, in both stores. The 46 screenshots were taken again on 26 December, because Settings says
  "Idioma (Language)" now. They replace the ones of 24 December:
  `/tmp/claude-0/s/005646870485/scratchpad/store-shots/pack-release/spanish-phones.zip` and
  `/tmp/claude-0/s/005646870485/scratchpad/store-shots/pack-release/spanish-tablets.zip`. The Google Play phone ones are made to stand in
  a 1080 x 1920 frame with one line above. If that frame has English lines, send them to me and I write the Spanish.
- Done: the worker that tells the app why something was refused went live with your website release 0.9.39 (27 December), so a
  Spanish singer reads the reason in Spanish.
- One check on a real iPhone and one on a phone with Android 13 or later: the system's own language setting for the app
  should feed "Match this phone".

## Before German can go to the stores

The same steps as for Spanish: RevenueCat's Customer Center in German, the subscription's German in both stores
(`/tmp/claude-0/s/005646870485/scratchpad/drafts/store-subscription.md`), the listing
(`/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-de.md`) and the 46 screenshots:
`/tmp/claude-0/s/005646870485/scratchpad/german-release/pack/german-phones.zip` and
`/tmp/claude-0/s/005646870485/scratchpad/german-release/pack/german-tablets.zip`.

I changed three things in the listing of December, so that it fits a build in German: Merc speaks English with German subtitles
("Er spricht Englisch, mit deutschen Untertiteln."), "(Englisch)" on the two legal links, and "sing einen Ton" where it said "gib
einen Ton von dir".

## Before French can go to the stores

The three lines about money (above), the French as you tried it, and then the same steps as for Spanish and German:
RevenueCat's Customer Center in French, the subscription's French in both stores
(`/tmp/claude-0/s/005646870485/scratchpad/drafts/store-subscription.md`), the listing
(`/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-fr-release.md`) and the 46 screenshots, taken on 26 December:
`/tmp/claude-0/s/005646870485/scratchpad/french-release/pack/french-phones.zip` and
`/tmp/claude-0/s/005646870485/scratchpad/french-release/pack/french-tablets.zip`. They show the names as you chose them.

## Before Italian can go to the stores

The same: the three lines about money, RevenueCat's Customer Center in Italian, the subscription's Italian in both stores
(`/tmp/claude-0/s/005646870485/scratchpad/drafts/store-subscription.md`), the listing
(`/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-it-release.md`) and the 46 screenshots:
`/tmp/claude-0/s/005646870485/scratchpad/italian-release/pack/italian-phones.zip` and
`/tmp/claude-0/s/005646870485/scratchpad/italian-release/pack/italian-tablets.zip`.

## Decisions still open

1. **Two goals nobody can get right.** "Full Set" asks for 20 badges and the app has 19. "Summit" ("Finish every week of the
   Ascent") is awarded after 6 weeks, and the Ascent has 7. I recommend 19 and 7. Both are numbers in `src/db/seed-data.json`.
   A third line there is not quite true: "Perfect Run" says "Get 100% accuracy on a run", and the app wants a score of 100. I recommend
   "Score 100% on a run".

2. **Importing a MIDI song on a phone held upright.** The Sing room has no button for it there. The new Piano room opens MIDI and Guitar
   Pro files itself ("Open a file" in its list of songs), so I recommend leaving it at that. The Piano room is out of the store build
   for now, so until it comes back a phone held upright has no button for it at all.

3. **The voice rest on a phone.** The phone app has no switch for it. It can only arrive through settings sync, and then its
   readout lies under the Sing room, where it cannot be read or pressed. I recommend leaving it out of the phone app for now.

4. **The script that checks that a move keeps the English.** `scripts/i18n-english-diff.mjs` compares the English before and
   after texts move into message files. For several moves it said "not the same" although the English is the same: the old code
   put those words together while it ran, or read them from data, and the script cannot follow that. Tests hold the English
   there instead. I recommend teaching the script these cases before the website's texts move. It checks my own work, so I do
   not change it without your word.

5. **Goals about many days that a busy singer never reaches.** (Tried on 31 December with the real engine, 120 days of singing: at 5 runs a day "Fifty Days" stays at 80% and "Hundred Days" at 40%, at 10 a day "Regular" (20 days) stays at 80%, and 14,400 notes sung give 48% of "Ten Thousand Notes".) "Fifty Days", "Hundred Days" and "Ten Thousand Notes" are counted over the
   newest 200 runs alone, on the server and in the app. Somebody who sings five runs a day has 40 days in those 200, however many months
   they go on. Found on 27 December, while the Italian was written; It is in the code (`workers/db-worker/src/grants.ts`,
   `src/db/services/badge-grant-engine.ts`). I recommend that the server counts days and notes over everything a singer has
   sung. That is a change of the worker, with a release of yours, so I have not started it.

6. **A singer who skips the measuring in the welcome cannot measure their voice later on the phone.** The voice constellation then says "Make a Voice
   Mirror print to reveal your first personal twin", but Voice Mirror is a page of the website, and the phone shows no button there. Found on 27 December, read in the
   code and not tried. I recommend a button on that page that opens the measuring of the welcome again. Until then only its lines change, so that they are true on a
   phone (#1833, on main).

7. **A cancelled subscription still says that it renews** (31 December; tried in the server's own tests: after a plain cancellation it answers `subscribed: true` with the period's end as `renewsAt`). When a singer cancels in the App Store or
   Google Play, the paid month runs on to its end. Until then Settings and the Karaoke options say "Subscribed, renews on January 3", and with
   no songs left "20 more on January 3". Neither is true any more, and it is about money. The server gets the store's word of the cancellation
   and does not keep it (`workers/db-worker/src/revenuecat.ts:533`). I recommend that the server keeps it and the app then says "Subscribed
   until January 3", before the first store version. It takes a change to the worker, which goes out with your next website tag, and one line in
   each language. Say yes and I write it.
8. **Do exercises count on the leaderboard?** (31 December; read in the code). The sheet "What counts where" on Progress says that exercises are
   "Not ranked", because an exercise is one you repeat as often as you like. The server's own default counts them on the general leaderboard, the
   website's, for a singer who shows their name (`DEFAULT_LEADERBOARD_CONFIG` in `workers/db-worker/src/index.ts`, `migrations/0004_leaderboardConfig.sql`).
   What the live database says I cannot see. My recommendation: take `exercise` out of `eligibleSources` in the table `leaderboardConfig`. That makes
   the sheet true in every language, and needs no release, only your admin key. The other way is to change the sheet.

## Answered on 24 December

You wrote "use recommended for all Spanish/german". This is how I read it:

- **The eight German words** are as recommended on the page, and in the app's code. The page now says so and still takes a
  change: https://claude.ai/artifact/UmyEyDYM7rD3B23aDGs1Q6
- **The two lines in the Spanish listing** ("Habla en inglés, con subtítulos en español." and "(en inglés)" on the legal
  links) stay.
- **The line after a purchase without an account** now says, in all three languages, that an account keeps the subscription and
  the songs that are left (#1699).
- Two more points were settled by other sessions. The app no longer offers "Keep in Hear Yourself". And the store build leaves
  Piano and Guitar out until they have a design of their own on the phone (#1716), so the listing stays without them. The texts
  for the day they come back: `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-piano-guitar.md`

## Worth a try on a real device

- **A real guitar into a phone**, in the riff tracker and the tuner. Both were rebuilt in #1611 and have only heard simulated
  strings so far.
- **A TV beside a phone in Spanish, and beside an iPad.** The TV now says "your iPad" where it said "your phone".

## Security

GitHub had listed 51 dependency alerts on the default branch. Since another session's update of the packages (#1769, merged) it
says 4, all moderate. This session is not allowed to read them. They are under Security, Dependabot.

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
- **Settings on the smallest phones** (#1711): four values ended in "…", such as "Between Quiet and Home".
- **Words cut or covered on a phone** (#1712): in Echo, Span and Bassline the label that names the first slip ran past the
  screen's edge and lost its number. In Karaoke "Use these lyrics" opened half behind the round sing button. Held sideways, the
  Piano's line on what to do when the notes do not load was cut. And the Guitar's strings showed a computer's keys, "1/A", which
  read like the names of notes, wrong ones at that.
- **More lines that were not true** (#1714): a Karaoke song the phone had no room for read like a song lost, or used twice. It now
  says that the server keeps it for about a day and that trying again uses no song. The Legend's room said "You are on the
  board now" before a first take, and Karaoke's stage blamed "a page reload" in an app that has no page.
- **A song deleted while it was being separated** (#1715): "Delete all songs" says everything you imported leaves the phone, but
  that song's voice and music were still downloaded and saved afterwards, listed nowhere. Now nothing of it is kept.
- **The Sing room on a short phone** (#1720): the row with the key and the microphone was squeezed and lost its lower edge. Where the
  microphone was refused the cut went into the words, in German by 14 of 32 px.
- **An icon beside a long line** (#1722): on small phones the voiceprint's icon, in the card that offers an account, shrank from 24
  to about 17 px in English and 14 px in German. The icons of the app's shell keep their size now.
- **The bar over a room on a small phone** (#1724): with an option pinned beside the gear in the Karaoke room, Back was squeezed and
  the room's icon was gone. My own fix #1722 then kept the icon but cost "Broadway Theater" its last letter for about an hour.
  Now the name is whole and Back is round, and a name too long for the bar ends in "…" instead of in the middle of a letter.
- **Long note's note picker on narrow phones** (#1725): in Spanish the words "Cualquier nota cómoda" broke into two tight lines on
  phones 360 px wide, a common size on Android, and the round minus and plus beside them were drawn oval. Now they stand on one line
  there and the buttons are round.
- **Lines that broke in the wrong place on narrow phones** (#1733), most of them on phones 360 px wide: one short word left
  alone under a heading, a number parted from its word ("8 / cents", "13.5 / dB"), a second line that began with a dot on the Ear
  Lab's start button, and in Spanish two buttons on two lines ("Otra ronda", "Explorar la constelación"). And once the day's
  warm-up was sung, the Sing screen said "Warmed up …" and no more. No word changed.
- **A size or a number cut from its word** (#1735), found on the German walk: in the sync dialog "1486,0 / MB frei", in the sign-in
  sheet "in 10 / Minuten". Both could happen in every language. The dialog's line on this phone's own room also spoke of what "the
  browser allows", in an app that has none. In German a few titles no longer end in one short word.
- **A phone held sideways** (#1736). In a Legend take every note stood on one line while you sang, because the microphone took
  the melody's height; it stands beside the melody now, and each note has its own row. In the Ear Lab, "Next" was below the
  screen's edge after a wrong answer; it stays in sight now. In Manage songs the songs had a strip about as high as one line of
  text; the screen scrolls as one page now. The sheet after a purchase cut its second button in half; sheets may use the whole
  height now. The Sing room on its side is in another session's pull request (#1727).
- **The Ear Lab on a phone held sideways, the rest** (#1738), found on the German walk. After a refused microphone the link that
  lets you answer by tapping was past the screen's edge, in every language; it comes into view now. The stations' sheets began so
  low that their first exercise was cut. In German the small names of Leap's last answers were half under the row with "Next".
- **The microphone, when it does not open** (#1739, #1740). On the website a refused microphone sent people to "Settings", which is
  the phone's; it names the browser now. In the Ear Lab the app said "The microphone is off for Mercury Pitch" also when another
  app held it, and sent you to Settings, where it stood on; now it says that it did not open and what to check.
- **The Legend's card in the Sing room** (#1752): on phones 320 px wide a long title broke inside a word, "Amazin / g Grace", because
  the end of the Legend beside it never gives way. The end goes under such a title now.
- **The hint for a new password** (#1741) was cut at "a letter and a numb", and on the website's sign-up form at every width. It
  says "At least 8 characters" now; the three rules stand under the field as before.

- **Merc's first line in a room** (#1763), from your note of 25 December. On a first visit it was gone after 1.2 seconds in all eight
  rooms, because his demonstration took its place, and he did not say it either. Now it stands until it can be read and he has
  said it, 4 to 8 seconds. "Watch me first" stands for 1.6 seconds in every room; in seven of them it was 0.9.
- **Long note on a phone held sideways** (#1764): during the demonstration "Skip" and the note's name were drawn over each other.
  That was the website in a phone's browser. The app holds a phone upright in Merc's rooms.
- **Two devices** (#1781): a phone cut off the reason why a song cannot be sent, or that it is there already. The line stands under
  the song's name now.
- **Room names in the bar** (#1784): the website cut "Harmony" to "Har..." on phones up to 390 px wide. In Spanish "Primera nota"
  lost its end beside "Profesional" on the smallest phones.
- **The size of a song in Manage songs** (#1785) is written in the app's language, and it is right from 1 GB on.
- **Small finds of the French walk that were true in every language** (#1803, #1807, #1809). The Ear Lab listed an answer in which it
  heard no note among your mix-ups, said "The gap widens." when it did not, and called Drift and Subdivide drills that you tap.
  Before a song in the Piano or Guitar room, Play lay below the edge of a small phone; it stays in sight now. What "Find my key"
  said last stayed when you moved the key by hand. On phones 320 px wide some words were cut or broken: Leap's answers, the two
  buttons under "Add lyrics", and in Spanish and German the field for a playlist's singer.
- **The sheet that offers an account, on a phone held sideways** (#1810). Its ways in left a strip of 9 to 35 px for what an account
  keeps, which is the reason to make one. Now that stands on the left, over the whole height, and the ways in beside it. Merc's
  first line on the start screen went a little under the tab bar there in Spanish, German and French; it stands on one line now.
- **The Karaoke studio's guide, on a phone held sideways** (#1811). The step's name, the dots and Next left its text two or three
  lines. They stand beside it now, and the text has the whole height. And in every size a step opened as far down as you had read
  the one before; each opens at its top now. The website in a phone's browser gets the same.
- **The website's Voice Mirror on small phones** (#1814). As a take began, the drawing jumped down 16 px on a phone 320 px wide whose system font is a wide one,
  because "Your turn. Sing anything." took two lines there. It stays on one line now. A new browser test found it, and main's browser tests were red for
  it on 26 December from 13:26 UTC until this fix.

## Left as they are, small

- At 320 px, a long name beside a five-digit score in a league's row is cut to its first letter.
- On phones 320 and 340 px wide the Sing screen still says "Warmed up …" once the day's warm-up is sung.
- On a phone the Ear Lab's page ends in a straight edge above the tab bar, and the room's wood shows behind the bar. Progress
  runs on underneath it.
- Buttons in the Guitar and the Piano still use capitals for every word. The rest of the app does not.
- Settings, About calls the app "MercuryPitch", in one word. Under its icon on the phone it is "Mercury Pitch".
- In Spanish on a phone 320 px wide, four scale names over the Guitar's neck still lose their last 1 to 3 px beside the longest
  chord. In English they stand whole.
- **An Android phone set to larger text** enlarges the app's text as well; an iPhone's setting does not. I looked at ten screens at 130 % and at the first
  start at 160 % too. Everything can be read and pressed. A few second lines end in "…", Long note's name in its bar as well, "13,4 MB" breaks before its
  last letter in Settings, and in the Cloud offer the line on how the subscription renews begins just under the edge of a phone 360 px wide, right under
  Subscribe. I recommend leaving it so for the first version.

## One sentence I corrected in the German store listing

It said that a Legend can be practiced "ohne Wertung". A practice take is scored too, it only stands on no board. All four
descriptions now say "Sing sie für die Bestenliste oder übe sie einfach für dich."
`/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-de.md`

## Things I told you that were not right

- I listed a Legend (#1736) and Long note (#1764) held sideways as faults a singer meets on a phone. The app holds a phone upright
  in both, as you decided on 13 October, so nobody met them there. Long note's was real on the website; the Legend's screen is in
  the app alone, so that part of #1736 changes nothing a singer sees today. Its other parts (Ear Lab, Manage songs, sheets) do.
- I said that RevenueCat's paywall needs Spanish texts. It does not: the offer is the app's own screen and is translated.
- I gave you the tag names mp-v0.8.63, mp-v0.8.64 and mp-v0.8.65 for the Spanish. All three were taken by tags on main, so all
  three are in English alone, and so is mp-v0.8.66, the name I had planned next. 
- I said that a build started between 1:00 and 8:00 UTC gets a Mac at GitHub. That was so on 24 December. In the night after it
  three builds in a row got none, and then three got one.
- The Guitar's Sing mode heard nobody before #1594. I also wrote that its detector would have been a tone and a half off. It
  would have been a semitone and a half.
- The button cut off beside "Matches for your singing" is the Debug button. It is on the website and in test builds only, so no
  singer in the store app sees it.
- I tried the German page's saving in a test browser with a stand-in database, not on the page itself. If a change does not
  save, write it here in the chat instead.

## One thing you did not ask for

Every pull request this session opens ends with "Generated by Claude Code". The platform adds that line itself. Your rules in
CLAUDE.md forbid it, my own texts and commits do not hold it, and I cannot switch it off from here.


## The website's languages: six decisions for later (31 Dec, from `i18n/web-parts.md`, section 4; not in the morning message of 31 Dec)

1. Which pages first: my advice the ten addresses a stranger finds first (Voice Mirror with its three tests, Ear Quiz, Break a glass), about 4,200 words a language.
2. May the app on the web be offered while some tabs are still English: my advice no, only when everything in its menus is whole (Studio, lessons and tours excepted).
3. Addresses of their own for translated pages: my advice the browser's language first, then `/es/...` for the six pages people search for; no parameter.
4. How far: my advice everything but the tours (10,200 words) and the Night rooms (3,800 texts), which wait for real visitors.
5. Money and legal words: my advice translate prices, credits and gifts; the sentences about the right to cancel and the legal pages stay English, marked so, until the lawyer has read a translation (`withdrawal-wording.ts` says "pending the lawyer" itself).
6. The party games: my advice leave them alone; they start in Croatian and are linked from nowhere a visitor looks.
Also theirs: What's New: English for good, or in all languages from a day on. The older twins of the exercises beside the new rooms: if some are to go, up to 125 texts need no translation.

**The website's language choice is built (31 December, #1891).** Every page still offers English alone. A page is switched on with one line of a table. The privacy page of about.mercurypitch.com could name the kept choice (`mp_language` on the visitor's own device) once a page has languages.

**Before the first page of the website speaks another language (31 December, from the writers of Break a glass and of signing in; for the message that goes with the preview of the three test pages):**

7. ANSWERED BY ANOTHER CHANGE (1 January): the box for news by email is now one of two on a row, "Mail me: my practice week, product updates", in six languages (#1822). The question whether it speaks in the first person is gone.
8. The words of a yes to product updates. With a yes to the practice mails the server keeps the words the person read (`practiceMailOptInWords`, migration 0080); with a yes to product updates only when and where. My advice: one more column the same way, with their release. On the page "Website in five languages" as its only question.
9. Lines of a legal kind to read before the switch-on, each in five languages: the cookie banner (all of `consent-banner`), the legal row (`legal-links`), the line under a sign-up (`sign-up-legal`), what Break a glass and Voice Mirror promise about the recording (`glass-landing.trust`, `glass-room.privacy`, `mirror-start`), what stays when one signs out (`header-account.questionText`). The banner says in the five languages that the cookies measure the SUCCESS of our ads ("medir el rendimiento de nuestros anuncios"), where the English says "measure our ads": a word-for-word translation would speak of the size of the ads. The final texts side by side: `python3 -I i18n-next/tools/legal-lines.py <worktree>`.

**From the menus, Home and the account (31 December; nothing here blocks the groundwork, all of it before those pages speak another language):**

10. About 27 answers of the server come without a code (passkeys, two-step verification, friends; list in `$S/web-5/HANDBACK.md`, section 2, point 1). In another language a visitor would read the screen's own line without the reason. My advice: a code for each in `workers/db-worker/src/answer-codes.ts` and its line in `server-answers.messages.ts`. A change of the worker, so it goes out with your release. The same for every refusal about money (the keys of `BILLING_REFUSALS` and `WITHDRAWAL_REFUSALS` in the website's prices), with `retryAfter` beside "Too many payment attempts. Try again in {n} seconds.": until then a translated page finds its line by the English sentence.
11. Sentences with a long dash: settled with one pull request of 1 January ("What the website says does without long dashes"): about 190 sentences in Settings, sync, Jam, the exercises, What's New, the Path, Analysis and the Night rooms, all with the same words. Still with a dash, and the owner's call: 73 titles, descriptions and questions of the pages a search engine reads (`src/seo`). Changing a title can move a page in the results for a while, so my advice is to do it together with the addresses for other languages (parts 44 and 45), not before. Our own pages (admin, lab) keep theirs.
12. Two names for one thing: "Two-step verification" on the label, "two-factor authentication" in two red lines; "Delete Account" on the row, "Delete account" in its question. My advice: two-step verification, and "Delete account" in both.
13. The native app still carries the website's Leaderboard, Community and Challenges pages, though no door in the app leads there (`App.tsx`, about line 4067 to 4080). My advice: leave them out of the app's build. Smaller, and nothing to translate for the app.
14. One word for a list of songs (setlist or playlist), and one for the scale ("Minor (Natural)" or "Natural Minor"): the English uses both. My advice: setlist, and Natural Minor.
15. Canceling a purchase in another language (1 January, from the prices' move). The lawyer's own texts (`withdrawal-wording.ts`) are English; the lines around them are two modules of their own and get no translation before those texts have the language. That is point 5 carried through, nothing new to decide, only to know: on a German page this one part stays English.
16. What the database calls a plan ("song", "Popular", "Best value", the plan's name and its perks) is English in every language. My advice: the unit and the two badges become texts of the app later; the names stay.
17. `BeatSky`, a screen of the welcome, is drawn nowhere, though another session still worked on it on 30 December (#1852). Does it come back, or may it go? My advice: leave it until that session's author says; it costs nothing but a few texts that get no translation.
18. "Find Your Pitch", the name of the free course, stays English in the other languages, with its lessons (their films are English). My advice: keep the name; say beside it that the lessons are in English, once the page speaks another language.
19. The row of pages at the top of the website shows pictures instead of names when the names do not fit beside the sign-in button. Measured on 1 January: English has names from a window of 1,911 px on, Croatian 1,949, Spanish 1,957, Italian 2,006, French 2,016, German 2,078. So on the common screen of 1,920 px only English shows names. My advice: before the website's app speaks another language, let the row sit tighter (3 to 5 px less beside each name) before it drops the names. It would help English on smaller screens too. A visible change, so yours to say.
