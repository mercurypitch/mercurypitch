# The next small copy fix (after both last Italian parts are on main): one pull request, English and all translations

## 1. Six lines that credit Voice Mirror on a phone, which has none

On a phone the voiceprint comes from the app's own welcome (`saveRangeVoiceprint`), on the website from Voice Mirror. "Voiceprint" is true of both. The same words on both, so no new code.
Files: `src/features/voice-constellation/voice-constellation.messages*.ts`, `src/features/progress/progress-record.messages*.ts` (voiceNoneText). The English transcript stands in
`voice-constellation-english.test.tsx`; check `grep -rn "Voice Mirror print\|saved Voice Mirror"` in tests and browser specs. The website's curtain (`constellation-curtain.restoring`) and the
gallery's text stay: they are the website's.

| Key | en | es | de | fr | it |
| --- | --- | --- | --- | --- | --- |
| emptyText | Your first voiceprint reveals your first personal twin. | Tu primera huella vocal descubre tu primera voz gemela. | Dein erster Stimmabdruck enthüllt deinen ersten Stimmzwilling. | Ta première empreinte vocale dévoile ta première voix⍽jumelle. | La tua prima impronta vocale svela la tua prima voce⍽gemella. |
| privacy (2nd sentence) | Your saved voiceprints, not a new guess, decide what is revealed. | Lo que se muestra lo deciden tus huellas vocales guardadas, no una nueva suposición. | Was enthüllt wird, entscheiden deine gespeicherten Stimmabdrücke, keine neue Vermutung. | Ce sont tes empreintes vocales qui décident de ce qui est dévoilé, pas une nouvelle⍽supposition. | A decidere che cosa si svela sono le tue impronte vocali, non una nuova⍽ipotesi. |
| hidden.unmatched | Revealed when a saved voiceprint matches. | Se descubre con una huella vocal guardada. | Wird enthüllt, wenn ein Stimmabdruck zu diesem Zwilling passt. | Se dévoile avec une empreinte⍽vocale. | Si svela con un’impronta⍽vocale. |
| matchStory.current | This is the match from your latest voiceprint. | Es la voz gemela de tu última huella vocal. | Das ist der Stimmzwilling zu deinem neuesten Stimmabdruck. | C’est la voix jumelle de ta dernière empreinte⍽vocale. | È la voce gemella della tua ultima impronta⍽vocale. |
| matchStory.past | This portrait remains revealed from an earlier voiceprint. | Este retrato sigue a la vista gracias a una huella vocal anterior. | Dieses Porträt bleibt enthüllt, weil ein früherer Stimmabdruck zu diesem Zwilling passte. | Ce portrait reste dévoilé grâce à une empreinte vocale⍽précédente. | Questo ritratto resta svelato grazie a un’impronta vocale⍽precedente. |
| voiceNoneText | A saved voiceprint can place measured range, accuracy, and steadiness beside practice history. | Una huella vocal guardada puede poner, junto a tu historial de práctica, el rango, la precisión y la estabilidad que ha medido. | Mit einem gespeicherten Stimmabdruck können hier Stimmumfang, Genauigkeit und Stabilität neben deinem Verlauf stehen. | Avec une empreinte vocale, ta tessiture, ta précision et ta stabilité peuvent s’afficher à côté de ton⍽historique. | Con un’impronta vocale, la tua estensione, la tua precisione e la tua stabilità possono comparire accanto alla tua⍽cronologia. |

Check before: a voiceprint from the welcome has a range alone (`summarize({ range, accuracy: null, steadiness: null })`), so `voiceNoneText` promises more than the welcome measures: say "can place your range, and with it accuracy and steadiness"? Look at what the tile shows then.

## 2. `progress-record.leagueZone.hold` on the lowest rung

`leagueZoneOf` answers `hold` where nobody can drop (Mercling: `relegateCount` 0). es `Zona de permanencia`?, de, fr, it `Zona salvezza` promise a safety from nothing. A case of its own ("Holding your rung")?

## 2b. The better way for `leagueZone.hold` (27 Dec)

Italian says `Resti sul tuo gradino` (as `leagues.holding`), true on every rung: no code. en "You stay on your rung", es, de, fr with the words their Leagues page has for `holding`.

## 3. From Italian part 4 (its hand-back, section 7): lines that are not true of the screen. Check each in the code first

- `instrument-rooms.micBusy` "The microphone is in use elsewhere." stands for every failure but a refusal (`src/features/instrument-rooms/ui/Listening.tsx:55`; kinds in `src/lib/mic-errors.ts:10`).
- `karaoke-songs-cloud.rowNone` "None left" also to a singer who never had any (`src/features/karaoke-room/karaoke-songs.ts:231-239`).
- `karaoke-guide.whatItDoes` "What the Karaoke tab does": in the app Karaoke is a room, not a tab.
- `karaoke-room.musicLevelHint` "The pill on the stage": a round button at rest.
- `midi-picker.preserved`: the box of a drum track is always empty (`src/components/shared/MidiTrackPickerModal.tsx:107-121`).
- Three notices end in the error's own English: `karaoke-stage.loadFailedWhy` (`src/features/stem-mixer/useStemMixerAudioController.ts:1499-1504`), `midi-picker-status.importFailed`, `.trackNotSaved` (`src/lib/use-midi-song-picker.ts:116,297,424`).
- `instrument-rooms` file sheet, broken file: it `Forse è\u00a0danneggiato.` stands in the middle of a paragraph, so its tie only leaves a short row (seen at 320 px): drop the tie with part 4's own changes.


## 4. French, found by the Italian reader (27 Dec)

- `karaoke-queue-cloud.waitingSongs` 'En attente de tes chansons du mois prochain' names a month in which the songs may not come (a plan renews on any day; a free song comes on the 1st): `En attente de tes prochaines chansons`.
- `karaoke-room-cloud.nothingStreamed` 'Ni streaming ni téléchargement.' where Cloud is: the English says "for you"; the room itself says `Télécharger`. Something like `L’app ne diffuse pas de musique depuis internet et n’en télécharge pas pour toi.` German and Spanish say it.
- The stage's mark `separating` ("Separating 2") counts the songs that are still being sent too, in en, es, de, fr. Italian says `2 in arrivo`. English "2 on the way"? Look at the width first (21 characters, beside the song's title).
- `partsAdded` in fr/es: does the participle stand beside a noun of the other gender? Look.

## 5. From Croatian part 2 (its hand-back, section 8): Merc's lines that are not true at Professional. Every language; checked by its writer in the code, not yet by me

- "… When it feels easy, try the next level." is also said after a full run at Professional, the last level: `leap-merc.allLanded` (`leap-run.ts:179`), `home-note-merc.allHome` (`home-note-run.ts:128`), `harmony-merc.allHarmony` (`harmony-run.ts:173`). Each needs a second line for the last level.
- `first-note-merc.introEntry` "The line shows once you do." At Professional it shows when the tone is landed (`first-note-rules.ts:103`). It is a line with a recording: its English words stay; another line for Professional.
- `leap-merc.someLanded` "Hear each leap's song in your head before you leap.": at Professional no song is named (`leap-rules.ts:97`).

## 6. Found while Croatian's Ear Lab was written (31 December), for a small fix after Croatian's parts are on main
- `ear-station-sheet.task.desk-colour` "The mixing desk, on your songs": in a phone's build without Cloud, and for a singer without songs of their own, the Desk plays an example song, and the line on top of the same sheet says so. Croatian has "a song". English and the four sisters: "The mixing desk, on a song".
- `ear-station-sheet.line.time` "The Grid is pure listening. Pulse and The Chart want your taps.": Drift and Subdivide are pure listening too. Croatian covers all five. English: "Pulse and The Chart want your taps. The others are pure listening."
- `ear-merc-lines.slipped` puts the pad's label at the head of a sentence ("Minor 3rd slipped to ..."): in Italian and French it begins with a small letter or a figure (“3ª min.”). Harmless in quotes; Croatian says the count first.
- `legends` "Amazing Grace: Pure Control" says "any key that suits your voice"; a Legend is scored as written. Croatian leaves it out.
- **Bends** (`src/features/guitar-tab-3d/renderer/canvas2d/technique-facts.ts:9-15`): `¼`, `½` and `full` count whole tones, and a bend of three semitones is then drawn as `3.0`, which a guitarist reads as three whole tones. Tablature writes `1½`, `2`. For every language, before the Croatian Piano and Guitar rooms ship.
- `guitar-3d.toPlayhead`: one name for the buttons A and B.
- `karaoke-songs-cloud`: counts whose noun follows `{total}` are right only while a month has 20 songs.
- `karaoke-import-cloud.leftOut` names a title twice.
- `instrument-rooms.whatItIs`, `too-big`: "larger than any song this room knows"; the limit is 16 MB (`src/features/instrument-rooms/reading/song-file.ts:46-47`).
- `karaoke-room-cloud.separating` also counts the songs that wait or are still being sent.
- **Points with a tenth on Progress**: the page rounds two scores and not their difference (88.7 and 84.3 read 89 %, 84 % and "4.4 points"). Round in `tenths` (`progress-view-model.ts:115`), `toTenth` (`model.ts:782`) and for `pointsOver` (`progress-share-model.ts:174`); Croatian has no ending for a tenth that everybody accepts.
- `progress-share.longestStreak`, `longestLoaded` (`progress-share-model.ts:250-257`): hand over the number, so the label can agree with it.
- `leagues.highest` "The highest rung there is: hold it." is said on the sixth rung, and the ladder on the same screen draws a seventh above it, the mystery league (`league-lines.ts:67`).
- `legend-result.line.beat-founder` "The top of the mountain just changed hands." is said to everybody who beats the Founder's score, also to somebody who is fifth (`weekly-attempt.ts:100-114`).
- **Two icons squeezed beside a label of two rows** (found in Croatian at 320 px, `list.py … icons` "proportions"): the cloud beside "3 songs on your other devices" (`.uvr-elsewhere-head` in `src/styles/uvr.css:5603`) and the play sign of the playlist editor's start button (`.startBtn`). `flex-shrink: 0` on both icons, as #1807 did elsewhere.
- **A word breaks before its last letters in Progress' tiles** (`.mp-prog-tile`, `apps/mercurypitch/src/shell/progress/progress.css:535-560`): at 320 px the tile has 90 px, and at 17 px bold `Achievement` takes 109.8, `Postignuće` 93.7, `polutonova` 93.4 (at 360 px 110 px, `Achievement` 109.8). Cure for every language: under 375 px `padding-inline: 10px` (98 px and 118 px), under 345 px `[data-long]` at 15 px (`Achievement` 96.9). Widths: `$S/narrow/tiles.py`.
- **The word beside the points on the share card is picked from the number before it is rounded** (`progress-share-model.ts:174-178`): 1.04 reads "+1 points over your best", 3.96 in Croatian `+4 bodova`. Count the rounded number, as `toTenth` does in `model.ts:782`.
- `progress-share.handleOff` "Off by default. Your name stays private." stays under the switch when it is on, beside a handle that is on the card. Croatian says "It is not on the card until you turn this on. Your name stays private."
- `what-counts.comparedText` and the chip `Not ranked` beside Exercise (`run-kinds.ts:71`): by the code's default the general leaderboard takes exercise scores too (`workers/db-worker/src/index.ts:1145`, `migrations/0004_leaderboardConfig.sql:16`). The live setting is in the database: the owner's word first.

## 7. Found on 31 December after the ten mends (#1870), every language

- **The Legend's list shines through its foot** (`.mp-legend-dock`, `apps/mercurypitch/src/shell/legend/legend.css:621-636`): the ground is 92 % solid from 22 % of its height on, so behind the outlined second button ("Practice") the words of the past Legends stand faintly at rest (brightness 21 of 255 on a ground of 8; seen at 390 px in Croatian, the same in every language). Cure: solid from there on (`#05081a 22%`). One line of CSS; look at the door, the result and the sung page after it (they share the dock).

## 8. The website's English, found by the moves (31 December; each changes what a visitor reads, so for a small copy change of its own)

- Part 4, signing in: the toast "Account created — progress is now synced" (a dash, still in the code, `AuthModal.tsx`): say "Account created. Your progress is in it now." and move it into `auth-modal.messages.ts`.
- `webauthn.cancelled` "That was cancelled.": US spelling is "canceled".
- "MercuryPitch" in one word in `auth-modal.newHere` and `phone-sign-in.unreachable`; running text says "Mercury Pitch" elsewhere (the mark is the owner's).
- `email-confirmation.sent` "Sent. Check your inbox." is fine as it is.
- A passkey pressed with no network shows the browser's own "Failed to fetch": `NO_ANSWER_TEXT` for a `TypeError` in `describeWebAuthnError`.

## 9. Found by part 2, the page around every room (31 December)

- **Layout, on main in English too: Compose's row on a desktop between 1,541 and about 1,663 px.** The transport covers "Session Editor"; the row changes its shape at 1,240 px of its own width and needs about 1,363. At 769 px the four tabs stand 6 px outside the row on each side. A longer language makes both worse. Worth a small fix of its own before Compose gets a language (`src/components/compose/ComposeToolbar.tsx` after part 2).
- 'Donation cancelled.' (`billing-return`) is never said: a donation called off comes back to `#/pricing`, which always says 'Checkout cancelled.'. A shared link that names no exercise is turned away by `decodeSharePayload` before its own notice.
- After "in use in another tab" the notice and the dialog say nearly the same thing at once.
- Two texts with a dash stay in the code: the mascot's name for a screen reader, the version's tip.
- 'cancelled' (British) in two notices; "MercuryPitch" in one word in several (the owner's word).
- `SignUpLegalLine` is handed on by `LegalLinks.tsx`: `AuthModal.tsx` and `KaraokeAccount.tsx` can import it straight with their next change (two tests mock the old path).
- Google's two notices stand once more in Voice Mirror, Karaoke, Guitar and Drum Night: they can read `google-return.messages.ts` when those rooms move. Their `{reason}` is half a sentence written in English by `auth-service.ts`: it should become a kind with a whole sentence each before a language comes.
- `shareOutcomeStatus` and `copyOutcomeStatus` for Cosmic (`CosmicMode.tsx`) and First Light (`FirstLight.tsx`), which keep a shared card's sentence in a signal (Glass is in part 38's message).
- Four names `cloud-words.mjs` allows (`WHATS_NEW`) are not in the app's bundle any more.

## 10. Found by the icons' change (31 December)

- 136 one-place rules in 86 sheets hold the width of one place's svg (`$S/web-icons/needless.txt`): no longer needed where the svg is a shared icon; they can go when a sheet is touched.
- The play button of a playlist in the karaoke sidebar draws a 24 px icon in a circle of 24.
- "Practice this phrase" (Piano Night) and Studio's "Saved in this browser" have no room at 320 px for a label twice as long.
- `ear-quiz.spec.ts`, "a small phone keeps its pads still": fails 1 of 12 on main, 2 of 12 there: it can read the first pad's size while the last tap still holds it pressed. A test to mend at its cause.

### Found on 31 December: Home moves by one row after it is drawn (website)

`src/pages/HomePage.tsx`, the streak card: the row "2 freezes banked" (`streakMeta`, 25 px) comes only when the streak has been read from the
browser's database, 1.6 to 5.7 s after the first drawing on a busy machine, and pushes "Today's session" and everything under it down. For part 3
(Home): keep the row's room while the streak loads, or give it a text at none.

## 11. Found while Break a glass's English was moved (part 38, 31 Dec), not touched

- `.glass-take-notice` has no rule in any stylesheet: on a phone "Still saving: ..." stands in a column of 100 px beside the take's card, in ten rows, and stretches the card to 260 px.
- `font: 600 10px/1.2 inherit` in `.glass-take-keep` is not valid CSS, so the Keep button is drawn in the browser's Arial, 13.3 px; `.glass-textbtn` ("How it works", "End session") names no family and is Arial too. `standalone-control-fonts.spec.ts` holds four rooms to their own font, Glass is not among them.
- "SHATTERED" on a take's card runs under its cross in a window of 880 px and more. "Hear yourself live off" and "I'm wearing headphones" take two lines beside the glass.
- `heardHow` is cut on a phone in English: 76 characters where about 50 stand.
- The painted card prints cents above 999 as they are, the results stop at 999. The last visit writes a fall with a hyphen ("lock -1.2s"), the readout with a real minus.
- The three notices after Keep are never drawn on this page (`<Notifications />` is not mounted there); the card's button says the same.
- One small pull request for the first two and the fourth would be visible in English today.

## 12. Found while Voice Mirror's English was moved (part 33, 31 Dec), not touched

- "1 phrases: median 3.2 s, ..." (Free Sing with one phrase) and "RANGE · 1 SEMITONES" on a card: a plural with one form (`mirror-results.messages.ts`, `voiceprint.messages.ts` `spans`). The right form is one word each; it changes English, so it goes into a copy fix.
- The options sheet, the reveal card and the twin's screen say "tap" on a desk as well.
- `THEN_AND_NOW.aboutTheSame`: no screen asks for it; it can go with its branch in `changeWords`.

## 13. Found while the Guitar tab was translated (31 Dec), English not touched

- "Try again" in the ear training (`guitar-modes.messages.ts` `tryAgain`, drawn by `src/features/guitar-practice/EarTrainingPanel.tsx`): a new note comes 1.2 s later, so there is no trying the same one again. A verdict is true: "Not quite". es (`Prueba otra`), fr, it, hr are true already; the German `Noch mal` has the same fault (mended with the Guitar tab's pull request).
- English in the code still, part 39's: "Options", "Guitar Night", "Open" with their tips and busy words (`src/pages/GuitarPage.tsx`), "Piano Night" (`src/pages/PianoPage.tsx`), `'Input'` for an unknown source (`src/components/guitar/GuitarSignalFlow.tsx`), "Don't show again" (`src/components/MicInsightHint.tsx`, part 14's); `src/lib/web-shell.messages.ts` ("Vocal guide") has no translation yet.
- `clickToSeek` in `sheet-music.messages.ts` is cut at 800 px in French and Italian.
- At 320 px the Croatian Adaptive Jam with A#maj7 passes its box by 10 px.
- "Echo Done" and "Improv Done" (`guitar-modes.messages.ts`) are buttons that read like states, in English too (`Écho fini` beside `Écho : 0/4`). Plainer: "Done", `Terminé`, `Fine`, `Gotovo`.
- The first time, a notice at the foot of Singing, Piano and Guitar says the same as the hint over the notes ("Enable mic"); on a small phone both stand on the screen.

## 14. Voice Mirror's English, seen by its translator (31 December)

Each of these is English on main; the translations already say it right.

- `saved` (`mirror-account.messages.ts`): "Come back any time to see your delta." A visitor has no delta. Say "to see what has changed".
- `weKeep` (`mirror-run`): "We keep what we've heard." stands beside "Only you can hear you." and can read as a stored sound. Say "What you've sung counts."
- `quietAdvice`: "your phone's browser settings" is read on a computer too; "tap to meet your voice twin" as well.
- `says['glide-up']` (`take-cues`): "comfy" and "comfortable" in one sentence.
- `firstStep`: "like the one above" also stands where nobody is above (a sent voiceprint without a twin).
- `lede['voice-mirror']`: "a couple of short tasks" are three; "Three little tasks" stands over four cards, and a screen reader hears "Showing step 2 of 4".
- The Perseus melody's text says B flat and its page shows A#3.
- `yourRange`: plain spaces round the dash between two notes: the second note can stand alone on a second line.
- `RevealCard.tsx` keeps two English lines in the code for `?mode=lenticular`.
- A take kept from before keeps its change line as a finished sentence, in the language of its day (it is stored so).


## 11b. Break a glass's English, seen by its translator (31 December), not touched

- `glass-room.heardHow` "Getting used to your voice IS the exercise. Shape the room with the sliders." has one row and is cut on every phone; `gapHow` and `rest` are cut at 360 and 320 px. Shorter English would cure all three.
- `glass-room.rest` "Rest your voice a moment" stands on the screen from round 7 on WHILE one sings, so nobody can follow it there. The languages say "take care of your voice". If a real break is meant, it belongs in the pause.
- `glass-landing.lead` "This mirror rings …" and `hearHow` "dances in the mirror": the room has a glass, the mirror is the next page.
- `glass-results.precision` "Precision" over `±10 ¢`: more precision is better, more cents are worse. "Average offset" would be true.
- `glass-since` writes a loss as `-1.2 s` with a hyphen, beside `−69 ¢` with a minus sign. "Since Tue" names a weekday though the last visit may be weeks ago.
- `glass-takes.notKept` "before leaving Glass": a name nobody has read yet. `glass-takes.play` "Pause take": the second tap stops the take and sets it back to its start (`stopTakePlayback`).
- `mic-errors.switched` "The input changed before it opened.": "input" is a word of the settings.
- The badge on a take's small card runs under the card's cross on a wide screen ("Shattered" by 29 px). `slowSave` beside the card runs over the edge at 320 px. Both need a style.
- The store buttons are pictures with English words (`public/stores`): each language needs its own when the shops open.

## 15. Signing in's English, seen by its translator (31 December), not touched

- `EMAIL_CONFIRMATION.sent` ends with a period and `VERIFY_EMAIL.sent` does not. "That was cancelled." (`WEBAUTHN.cancelled`) is British beside "Google sign-in was canceled.".
- At 320 px the notice "Can't reach Mercury Pitch's servers from this network" covers the sign-in window's own error.
- **"Google sign-in failed: access_denied"** still stands in the Night rooms after a Cancel on Google's page (`DrumNightAccount.tsx:54`, `GuitarNightAccount.tsx:51`, `KaraokeAccount.tsx:34`). The app's page and the small pages say "Google sign-in was canceled." with my change of the five small gaps: `googleReturnLine` of `src/lib/google-return-line.ts` can take these three places too.

## 16. Left out of batch 3 (one name for each drill, 1 January)

- The daily routine's panel says "Warmup" and "Challenge Prep", Home says "Warm-up" and "Challenge".
- The heatmap on Progress writes a day as 2026-05-08 (part 19).
- "Try Again" on some results, "Try again" on others.
- Progress names older drills by the words they were stored under (`run-name.ts`).
- "Siren / Range Explorer" takes four rows in the routine's row in hand at 320 px when a run count stands beside it. Nothing is cut: accepted.

## 17. Left out of batch 4 (no long dashes, 1 January)

- `src/seo` (titles, descriptions and questions of the pages a search engine reads): 73 texts with a long dash. They go with parts 44 and 45 and the owner's word.
- `VoiceRangeTestModal.tsx`, `VoiceTypeDetectorModal.tsx`, `lib/audio-input/level-health.ts`: with part 14, then their three lines leave the list NOT_READ in `src/tests/visible-copy-em-dash.test.ts`.
- `src/features/onboarding` and `src/features/plan` hold none in the code today; parts 7 and 8 move them as they are.
- Our own pages (admin, lab, the pitch bench, the weekly Legend's admin page) keep theirs.

## 18. The glossaries and the sign-up row of #1822

- "Mail me:", "my practice week", "product updates" have their words in all five catalogs but no row in section 4.10. The older row "product updates by email; unsubscribe" is still needed for the switch in Settings ("Email me product updates"). Add the three with the app group's glossary round.

## 19. Batch 5, ready to start after batch 4: US spelling, and two words of the house rules (1 January)

- 54 British spellings in the code (39 files) and 15 in message modules (8 files) that a visitor can see: cancelled, centre, analyse, catalogue, licence, metre, colours, honours, travelled, visualisation. The list comes from `dashes/strings.tsv` with the word list in NEXT.md's entry of 1 January. NOT the two legal modules (`purchase-withdrawals`, `withdrawal-refusals`): they follow the lawyer's text. NOT files of the parts in work (`features/onboarding`, `features/plan`, the microphone check and the range tests).
- "Calming green sanctuary", "Cool blue-gray, calm and focused" (`theme-store.ts:71,111`), "Take a calm breath" (`PitchHoldExercise.tsx:246`), "A calm runway with the next phrase in view." (`camera-presets.ts:18`): the house rules ban the word.
- The phone's button says "Piano Room" where everything else says "Piano Night" (`PianoMobileStage.tsx:159`).
- "Take one calm sentence" in the admin editor is our own page: leave it.

## 20. Left out of part 14 (1 January)

- "quieten it" in `src/lib/audio-input/level-health.messages.ts` and "quietened it" in the Karaoke stage line (`karaoke-stage.messages.ts`, drawn by the phone too, five languages stand): US "quiet it down" / "turned it down"; add `quieten` to BRITISH in `src/tests/message-house-words.test.ts` in the same change.
- From part 14 (web-14/HANDBACK.md section 11): lines that start small when an input has no name; "MercuryPitch is using  until you reload." with a gap; "0 semitones", "1 semitones"; "Find My Voice Type" beside "Find my voice type"; "Try Again" beside "Try again"; parts of the site named by their id ("Ear home drill", "Voice control#1") as users of the microphone.
- From part 7 (web-7/HANDBACK.md section 11): "Your voiceprint is on file, the newest from ..." with exactly one; "Start Lesson 1" that opens the current lesson; "Claim them" for one song; no space before the last day of the gift on the Map.
- Code that draws nothing today is NOT mine to clear away: `BeatSky.tsx` was worked on by another session on 30 December (#1852), though it is drawn nowhere; `ProDashboard.tsx` and the fifteen texts of `vocal-analyzer.ts` are older. None needs a translation. For the owner's list: does `BeatSky` come back, or may it go?
- DONE in the pass of 1 January (branch feat/web-copy-small-finds-6): the capital letters, the input without a name, 1 semitone, "quieten", one voiceprint, "Claim my gift", the lesson's number, the microphone's users, the space before the gift's last day, the tag at 320 px.
- Still open: "Find My Voice Type" beside "Find my voice type", "Try Again" beside "Try again" (Title Case against sentence case: one pass over the whole site, or none).
- ONE PAGE, THREE NAMES: the menu and the page say "Singing", Home and the plan's card "Sing", First Light's map "Practice". To settle before the package `home` is translated: the menu's name everywhere, as #1946 did for the drills.

## 21. From the menus' translation (1 January)

- `INSTALL_APP.name` ("Install MercuryPitch as an app", what a screen reader and voice control hear) lacks the words on its button ("Install app"): whoever steers by voice cannot press it by what they see. Mend the English: start the spoken name with the button's words ("Install app: MercuryPitch on this device", or the button's words alone).
- "New in 0.9" stands over the heading "What's new" and says it twice.
- "Setlist" and "playlist", "take history" and "voice history": two names each for one thing (open point 14 has the first).
- `DESKTOP_HINT.copied`: two sentences, no period at the end.
- Compose's row of views is too wide in English at 769 px and from 1,541 to 1,663 px of window width.
- The tour's question "Leave {exercise} for the Exercises tour?" and `tourName()` build a sentence from a tab's name: one message per tour (parts 40 to 43).

## 22. A test that needs a second more on a busy machine (1 January)
- `src/features/plan/usePlanFlowController.test.ts:491` ("sends the plan to the account at once, answered") waits with `vi.waitFor` (1 s by default) for a module the code loads on demand. Under load the first load takes longer: failed once in 8,188 tests, 65 of 65 alone. Cure as in `docs/agent/TESTING.md` 3.7: import the module in a `beforeAll`.

## 23. From part 17 (sync and exports), decided by me on 1 January, to do after its merge

1. One sentence for each of two refusals, in Settings and in the playlist's window alike: "Google did not return lasting access. Try again and pick your Google account." and "Google Drive access has expired. Reconnect to continue." (`DRIVE_TROUBLE.notLasting` and `.notLastingForPlaylist`, `.expired` and `.expiredForPlaylist`).
2. Settings says all six refusals that can come back from Google, as the window does (one line of code).
3. "1 audio stem" and "(1 failed to upload and was skipped.)": a `one` form each.
4. When our own server does not answer, English gets our sentence too (`failureLine`), no raw line and no empty red box.
5. "Could not sync this playlist." for both sync lines; "Could not inspect this playlist." becomes "Could not check this playlist.".
6. The first step of a playlist's export in shorter words that fit a phone ("Gathering songs, stems and lyrics": measure it).
7. A playlist really named "Karaoke playlist": left.
8. The Sync page as a chunk of its own (it stands in the app's first file): a change of its own, later; first paint -8 KB and more.
9. `src/tests/settings-after-reset.test.ts`: its first test loads the crash screen inside itself (2 to 3 s, and 5 s run out on a full machine): load it in a `beforeAll(…, 30_000)`, as TESTING.md 3.7 asks.
10. The glossaries need four rows before the Sync page and the exports are translated: track (a song there), stem (one voice or instrument of a recording), session (a song in the studio with its stems), set (the songs of one evening). For the translation package of Settings.
