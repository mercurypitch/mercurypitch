# German of the Ear Lab, part 3: hand-back

"⍽" stands for a no-break space. A key is written `<catalog>.<key>`, the catalog by its id without `i18n:`
(`ear-merc-lines.newHere` is in `src/features/ear-lab/merc/merc-lines.messages.ts`). Every line beside its English:
`/tmp/claude-0/s/005646870485/scratchpad/i18n-de-3/side.md`.

## 1. What is there

Branch `feat/native-v1-i18n-de-3` in `/home/user/wt/i18n-de-3`, seven commits on `4d77780b7`, the last `9cf404045`:

| Commit | What |
| --- | --- |
| `8c6889a50` | the drills' own files |
| `91b249ab9` | `merc/` without `lit/` |
| `6e8160f3f` | `merc/lit/` |
| `bae87e2f2` | `src/lib/ear/` |
| `37a4fed8c` | 15 messages changed after measuring and rereading |
| `48e875cb0` | the 66 loaders and the three budgets |
| `9cf404045` | one more measurement in the note over the `voice` budget (a comment) |

66 surfaces, 1457 texts, all 66 files of the list. No English text, test, glossary or other language was changed: in the English
modules only the loader, three budgets and the note over each.

`src/lib/i18n/catalogs.test.ts`:

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

`apps/mercurypitch/src/i18n-catalogs.test.ts`:

```
 Test Files  1 passed (1)
      Tests  4 passed (4)
```

Both ran at the last commit's text. **Not run**, as the brief says: typecheck, builds, the rooms' own tests (`*-pseudo`, `*-english`,
`*-languages`), a walk through the app. The widths are from `measure.mjs`, and for a few rows from a page of my own that lays them out
with the app's own stylesheets. I did not push; the branch on the remote stands at `6e8160f3f`, from a push at 03:22 UTC that was not
mine, so it lacks the last four commits.

**One thing needs a decision:** on phones narrower than 390 px, two kinds of row on a station's sheet run into each other in German and
not in English. Where two ratings stand side by side no German word is short enough, and it takes a line of `bench.module.css`; where
`Nicht gemessen` stands, that file or a shorter word would do. See "Phones narrower than 390 px" in section 4.

## 2. Time limits, saving, the server and the device

Nothing in these files is about money, a subscription or deleting. These lines say how long a thing takes, what is kept, or why
something could not be done:

| Key | English | German |
| --- | --- | --- |
| `ear-bench.ahead` | {n} of {total} · about 3 min | {n} von {total} · etwa 3⍽min |
| `ear-threshold-drill.practiceSub` | about a minute | etwa eine Minute |
| `ear-threshold-drill.calibrationSub` | about 50 questions | etwa 50 Fragen |
| `ear-threshold-drill.ritualSub` | about 50 questions · marks the glass | etwa 50 Fragen · Marke im Glas |
| `ear-threshold-drill.ritualNote` | No hints, no retries, no adaptation beyond the staircase itself. Stopping it marks nothing. | Keine Hinweise, kein zweiter Versuch und keine Anpassung außer durch die Treppe selbst. Wenn du stoppst, kommt keine Marke ins Glas. |
| `ear-threshold-drill.stoppedTracks` | Stopped before the tracks could finish. A calibration only counts when all three run to the end, so nothing was marked. | Gestoppt, bevor die Spuren fertig waren. Eine Kalibrierung zählt nur, wenn alle drei bis zum Ende laufen, also kam keine Marke ins Glas. |
| `ear-threshold-drill.stoppedStaircase` | Stopped before the staircase turned. Nothing to read yet, and nothing marked. | Gestoppt, bevor die Treppe umkehrte. Noch kein Messwert und keine Marke. |
| `ear-merc-lines.staircasesLine` | About 50 questions, about three minutes | Etwa 50 Fragen, etwa drei Minuten |
| `ear-merc-lines.stopHead` | Stop whenever you like | Du kannst jederzeit stoppen |
| `ear-merc-lines.stopLine` | Nothing is kept until the end. The glass stays unmarked. | Vor dem Ende wird nichts gespeichert. Das Glas bleibt ohne Marke. |
| `ear-merc-lines.stopLineAt` | Nothing is kept until the end. The glass stays at {index}. | Vor dem Ende wird nichts gespeichert. Die Marke im Glas bleibt bei {index} stehen. |
| `ear-merc-lines.nothingKept` | Nothing from this run is kept, and Today stays as it was. | Von dieser Runde wird nichts gespeichert, und „Heute“ bleibt, wie es war. |
| `ear-merc-lines.answersKept` | Your answers so far are kept. | Deine Antworten bis hierher bleiben erhalten. |
| `ear-merc-lines.nothingKeptYet` | Nothing kept. Start again when you like. | Nichts gespeichert. Fang wieder an, wann du willst. |
| `ear-merc-lines.waiting.kept` | I'll wait. Nothing was lost. | Ich warte. Es ging nichts verloren. |
| `ear-merc-lines.sealedSmallPrint` | Practice moves the faint line. This mark stays until you calibrate again. | Beim Üben bewegt sich die schwache Linie. Diese Marke bleibt, bis du wieder kalibrierst. |
| `ear-plate.stoppedEarly` | Stopped before the first answer. Nothing marked. | Vor der ersten Antwort gestoppt. Keine Marke gesetzt. |
| `ear-plate.calibrateName` | Calibrate: a sealed run, about 50 questions | Kalibrieren: eine versiegelte Runde, etwa 50 Fragen |
| `ear-report.noSealLine` | The mercury moves only when a calibration says so: about four minutes, three instruments. | Das Quecksilber bewegt sich nur, wenn eine Kalibrierung es sagt: etwa vier Minuten, drei Instrumente. |
| `ear-report.foot` | Bright marks are sealed calibrations; the dashed line is practice. The range moves the traces. Mix-ups count for all time. | Helle Marken sind versiegelte Kalibrierungen, die gestrichelte Linie ist das Üben. Der Zeitraum verändert die Diagramme. Verwechslungen zählen von Anfang an. |
| `ear-path.regulationNote` | A finished sprint on thirty days. | An dreißig Tagen alle drei Kurzrunden geschafft. |
| `ear-headline.nothingNext` | Two minutes on Hairline is a first reading. | Zwei Minuten „Haarscharf“, und du hast deinen ersten Messwert. |
| `ear-desk-view.note` | Every trial is a slice of the source rendered through the fault under test, on this device, with nothing prerecorded. The desk reads on its own plate. | Jede Frage ist ein Ausschnitt aus dem Mix mit dem Klangfehler, um den es gerade geht, auf diesem Gerät berechnet. Nichts davon ist vorab aufgenommen. Das Mischpult führt eigene Messwerte. |
| `ear-desk-view.failed` | The desk could not render its source. | Das Mischpult konnte den Mix nicht vorbereiten. |
| `ear-song-reading.unreachable` | The song could not be loaded. Check your connection, then open this page again. | Der Song konnte nicht geladen werden. Prüfe deine Verbindung und öffne diese Seite dann noch mal. |
| `ear-song-reading.unreadable` | The song could not be read. | Der Song konnte nicht analysiert werden. |
| `ear-song-reading.noStems` | This song has no vocal and instrumental stems yet. | Dieser Song ist noch nicht in Gesang und Instrumental getrennt. |
| `ear-lab-cloud.noSongs` | No songs yet. Import one in the Karaoke room and its page appears here. | Noch keine Songs. Importiere einen im Karaoke-Raum, dann erscheint hier seine Seite. |
| `ear-room.roomNote` | The room is visual only. It never changes a sound or a reading, and your choice stays on this device. | Der Raum ist nur fürs Auge. Er ändert nie einen Ton oder einen Messwert, und deine Wahl bleibt auf diesem Gerät. |
| `ear-day-done.remind` | Remind me tomorrow at 8:30 | Morgen um 8:30 Uhr erinnern |
| `ear-day-done.reminder` | Today's three are waiting in the Ear Lab. | Die drei von heute warten im Ear Lab. |
| `ear-day-done.refused` | Notifications are off for Mercury Pitch in Settings. | Mitteilungen sind für Mercury Pitch in den Einstellungen ausgeschaltet. |
| `ear-day-done.unavailable` | This device can't show reminders from Mercury Pitch. | Dieses Gerät kann keine Erinnerungen von Mercury Pitch anzeigen. |
| `ear-day-done.failed` | The reminders couldn't be set. Try again. | Die Erinnerungen konnten nicht eingerichtet werden. Versuch es noch mal. |
| `ear-mic-refused.refused` | The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and press Begin again, or answer by tapping. | Das Mikrofon ist für Mercury Pitch ausgeschaltet, deshalb hat nichts begonnen. Schalte es in den Einstellungen ein und tippe noch mal auf „Starten“, oder antworte mit Tippen. |
| `ear-phrase-answer.micRefused` | No microphone could be opened. This run takes tapped answers. | Es ließ sich kein Mikrofon öffnen. In dieser Runde antwortest du mit Tippen. |

The English disagrees with itself: a calibration takes "about three minutes" in `ear-merc-lines.staircasesLine` and "about four minutes"
in `ear-report.noSealLine`. The German follows each.

## 3. Lines I am not sure of

The first ten are the ones I would look at first.

| Key | English | German | Other choice | Why |
| --- | --- | --- | --- | --- |
| `ear-identification-drill.right` | Yes. {answer}. | Ja. {answer}. | `Ja. Gr. Terz.`, which needs code | On Leap `{answer}` is the name on the pad, `gr. Terz`, so the verdict reads `Ja. gr. Terz.` and opens in small letters on 8 of the 12 intervals. A colon would double up with `Der erste: Ti strebt zu Do′` and `Mulmig: zu viel bei …`. See section 7. |
| `ear-merc-lines.drillsLeft.2` | Two left. {drill} next? | Noch 2 Übungen. Als Nächstes: {drill}? | `Als Nächstes „{drill}“?` | A name in a sentence stands in quotes, but `„Schwebungen“?` is 123.9 px of the bubble's 115.9. After a colon it is 110.7. On a phone 320 px wide `Schwebungen?` still runs 21 px past its 89.7 px line, about 6 of them past the bubble's edge. |
| `ear-field-book.rootMotionsTile.other` | {n} root motions · {rating} | {n} Schritte · {rating} | `{n} Akkordwechsel · {rating}` (230.7 px) | `24 Grundtonschritte · ohne Wertung` is 241.5 px of 239.3. `Schritte` is the glossary's word cut short; Merc's line above has it whole. |
| `ear-merc-lines.playsOnce.rated` | Rated runs play once. | In Wertungsrunden nur einmal. | `Klingt in Wertungsrunden nur einmal.` (230.8 px of 214.8, over) | No verb, since the button beside it says `Noch mal`. A reader may miss what plays once. |
| `ear-merc-lines.read.worse` | {reading}. One run is weather; the trend is what counts. | {reading}. Eine einzelne Runde ist wie das Wetter; was zählt, ist der Trend. | `Eine Runde sagt wenig; was zählt, ist der Trend.` | `is weather` has no German idiom; `ist wie das Wetter` makes it a comparison. |
| `ear-desk-view.weightTile` | which render is heavier · {reading} | welche Fassung mehr hat · {reading} | `welche Fassung schwerer ist` | `schwerer` is also "harder". `mehr hat` leans on the name above it, `Tiefbass`. |
| `ear-rhythm-drills.clears` | Clears {value} | Geschafft: {value} | `Schafft {value}` | Beside a rating, so `Schafft Sechzehntel` had no subject. |
| `ear-station-sheet.line.resolution` | Hairline is the finest ruler on the bench. Start there. | „Haarscharf“ ist das feinste Maß auf der Werkbank. Fang dort an. | `das feinste Lineal` | `Lineal` is a school ruler. `Maß` is the thing one measures with, and also a litre of beer in Bavaria. |
| `ear-desk.faultTold.pumping` | Pumping: a compressor breathing on the beat | Pumpend: ein Kompressor, der im Takt atmet | `Pumpend: der Kompressor atmet im Takt mit` | An engineer says `pumpen`; `atmet` keeps the English picture. |
| `ear-stations.practice` | practice | Übung | `beim Üben` (67.1 px of 62.9, over) | Beside a number, `9,4 ¢ Übung` says less than "practice" does. `Übungswert` (76.2) and `Schätzung` (66.5) are over too. |
| `ear-report.noMixUps.more` | {names} have no mix-ups yet. Their maps fill in at the first one. | {names}: noch keine Verwechslungen. Die Tabellen füllen sich mit der ersten. | `die Karten`, `die Raster` | The report's maps are grids of cells. `Karte` is a card or a city map, and `Raster` is a drill, so they are `Tabellen`. |
| `ear-report.youAnswer` | You answer {expected} as {answered} | {expected} klang für dich wie {answered} | quotes round both names | The two names are drawn bold, so quotes would be a second mark. |
| `ear-merc-lines.replaysAfter` | Replays open after you answer. | Erst antworten, dann noch mal. | `Nach der Antwort klingt es wieder.` (214.6 of 214.8 px) | Short for the 214.8 px, and a rule rather than a promise. |
| `ear-path.firstReadingNote` | Any instrument, any run. | Mit jedem Instrument und in jeder Runde möglich. | `Jedes Instrument, jede Runde.` | The literal line reads as an order to do them all. |
| `ear-path.count.other` | {lit} of {n} lit | {lit} von {n} Lichtern | `{lit} von {n} leuchten` | The verb would have to follow `{lit}` (`1 von 11 leuchtet`), and the plural only sees `{n}`. |
| `ear-lit-chain.heldUnder` | I held under the line | I wird unter der Linie gehalten | `darunter klingt I weiter` | `I` alone at the start of a line is easy to read as a letter. |
| `ear-lit-rhythm.rowYours` | Yours | Du | `Deine` | The row over it is `Vorgabe`, a noun; `Du` is who plays. |
| `ear-room.click.soft` | Soft | Weich | `Sanft` | `Sanft` is already one of the four stops of the room on the same sheet. |
| `ear-home-drill.description` | A short cadence tells your ear where home is. Then one note sounds. Name its scale degree. This is the hearing that transfers to real music: not “a major sixth”, but “that note is La, and it wants to fall to Sol”. | Eine kurze Kadenz sagt deinem Gehör, wo das Zuhause ist. Dann klingt ein Ton. Nenne seine Stufe in der Tonleiter. Dieses Hören nimmst du in echte Musik mit: nicht „eine große Sexte“, sondern „dieser Ton ist La, und er will hinunter zu Sol“. | `Dieses Hören trägt in echte Musik hinüber` | `transfers` has no plain German verb for a skill. |
| `ear-threshold-drill.playing.other` | Playing {step} of {n} | Gerade klingt {step} von {n} | `{step} von {n} klingt` | `Gerade klingt 2 von 2` puts the number last, where the eye looks for it. |
| `ear-report.indexWas` | On {date} it was {index}. | Am {date} hat er bei {index} gestanden. | `Am {date} waren es {index}.` | The line ends on a verb, so that no number stands before a full stop. `er` is the Index. |
| `ear-headline.indexWas` | In {month} it was {index}. | Im {month} hat er bei {index} gestanden. | `Im {month} waren es {index}.` | As above. |
| `ear-contour-drill.inLine.up` | up | höher | `als höher` | Merc says `„Tiefer“ klang für dich einmal wie höher.` Good for `gleich hoch`, a little bare for `höher`. |
| `ear-subsets.ratingApart` | Rated on their own: your {drill} rating stays as it is. | Dafür gibt es eine eigene Wertung: Deine Wertung für „{drill}“ bleibt, wie sie ist. | `Diese Auswahl hat eine eigene Wertung: …` | `Dafür` points back to the sentence before it. |
| `ear-day-done.refused` | Notifications are off for Mercury Pitch in Settings. | Mitteilungen sind für Mercury Pitch in den Einstellungen ausgeschaltet. | `Benachrichtigungen` | `Mitteilungen` is what the iPhone's own settings say; Android says `Benachrichtigungen`. |
| `ear-instruments.answerDesk` | A boosted band, the heavier render, a named fault | Ein angehobenes Band, die Fassung mit mehr Tiefbass, ein Klangfehler im Mix | three questions in a row | The first draft asked three questions in 103 characters. This is 75, and it names three things as the English does. |

## 4. Budgets raised

| File | Key | From | To | Text | Its width | The slot's |
| --- | --- | --- | --- | --- | --- | --- |
| `merc/drill-room.messages.ts` | `compare` | 8 | 11 | `Vergleichen` | 80.9 px; with `Noch mal` (63.7) and `Weiter` (47.3) 191.9 px | 195 px for the three |
| `instruments.messages.ts` | `voice` | 16 | 17 | `· Stimme {rating}` | `Zuhause` 67.3 + `1840 · Stimme 1840` 152.2 = 219.5 px | 220 px for name and numbers |
| `merc/stations.messages.ts` | `sealed` | 9 | 10 | `versiegelt` | 61.4 px | 62.9 px |

### Over a slot's own number, and why the text stays

| Key | Text | Width | Slot | What happens |
| --- | --- | --- | --- | --- |
| `ear-bench.ahead` | `0 von 3 · etwa 3⍽min` | 125.4 | 120.4 | The row is 324 px: `Heute`, this, `Werkbank, Tag 100` and two gaps take 309.4. It fits. |
| `ear-drill-room.left` | `noch etwa 88` | 84.7 | 78.7 | It shares its pill with the level: `Verstimmung 126,0⍽¢` leaves it room (216.8 of 242.1 for the two). |
| `ear-plate.practice` | `Übungsrunde`, in capitals | 121.0 | 117.2 | Its only badge is `Ohne Wertung` (90.1): 211.1 of 306 px. |
| `ear-mercury-index.unmarked` | `Ohne Marke` | 86.9 | 84 | The glossary's word. 5 px clear of each end of its tag instead of 6. |
| `ear-lit-probe.home` | `Zuhause` | 45.5 | 40 | Accepted in the glossary, section 4.6. |
| `ear-instruments.clearedValue.sixteenths` | `1840 · Sechzehntel` beside `Vom Blatt` | 221.3 | 220 | At most ratings from 1820 on (224.8 at 2000) the name goes on to a second line, and nothing is cut. The Spanish row is wider (222.8 at 1810). `16tel` would fit. |
| `ear-instruments.voice` | `2000 · Stimme 2000` beside `Zuhause` | 226.3 | 220 | Up to 6 px into the gap of 12 once a rating is 2000 or more. Below 2000 no two ratings are more than 0.5 px over. |
| `ear-merc-lines.missesAbove` | `11 daneben, keine über 126,0⍽¢` | 188.8 | 178.5 | Two lines, as the note over `whereItSlipped` expects. |
| `ear-merc-lines.drillsLeft` | `Schwebungen?`, a word of the bubble | 110.7 | 115.9 at 390 px wide; 104.6 at 360; 89.7 at 320 | Every line is five lines or fewer down to 320 px. The one word runs 6 px past its line at 360, inside the padding, and 21 at 320. |

Changed because they did not fit: `ear-report.subtitle` (`Was sich bewegt und was dein Gehör verwechselt`, 312.4 of 302 px; now 289.1),
`ear-field-book.rootMotionsTile` (241.5 of 239.3 px; now 180.0), `ear-merc-lines.drillsLeft` (quotes, 123.9 of 115.9 px).

### Phones narrower than 390 px

The slots are worked out at 390 px, and there everything above holds. A station's sheet has less room on a 375 px phone (iPhone SE, 12
and 13 mini) and a 360 px one, and its numbers do not wrap. In px between the drill's name and what stands beside it, a minus where the
two overlap:

| Row | 390 | 375 | 360 | 320 |
| --- | --- | --- | --- | --- |
| `Zuhause`, `1840 · Stimme 1840` | 12.6 | **−2.4** | **−17.4** | **−6.0** |
| `Kraftfeld`, `1840 · Stimme 1840` | 12.9 | **−2.1** | **−17.1** | **−5.7** |
| `Zuhause`, `2000 · Stimme 2000` | 5.8 | **−9.3** | **−24.3** | **−9.5** |
| `Schwebungen`, `Nicht gemessen` | 20.3 | 5.3 | **−9.7** | **−49.7** |
| `Merkspanne`, `Nicht gemessen` | 34.3 | 19.3 | 4.3 | **−35.8** |
| `Haarscharf`, `Strebetöne`, `Mischpult`, `Basslinie`, `Akkorde` (and `Zuhause`, `Kraftfeld`), `Nicht gemessen` | 44.7 or more | 29.7 or more | 14.7 or more | **−3.4 to −25.3** |
| `Schwebungen`, `126,0⍽¢` | 66 | 51 | 36 | **−4** |

No English row overlaps at any of these widths. The first three rows show once a singer has answered a drill both ways, by tapping and by
singing; `Nicht gemessen` is what everybody sees on the first day.

- **Two ratings.** The word between them would have to shrink from 58.5 px to 44 at 375 and to 29 at 360, and I know no German word that
  short (the Spanish `voz` is 27.6). `bench.module.css` already stands the two over each other, below 360 px: `.rowPair` in
  `@media (max-width: 359px)`. With `389px` there, my page has them 49 px apart at 375 and 34 at 360. 320 stays as it is.
  The Spanish has the same trouble in one row, `Partitura` beside `1844 · semicorcheas` (−9.8 at 375, −24.8 at 360), and the same line
  clears it at both.
- **`Nicht gemessen`.** If `.rowNote` may wrap, every row is clear at 360, and at 320 all but `Schwebungen` (−13.3). Or a shorter word, which
  is the glossary's: `Noch offen` (68.8 px for 100.7) or `Ohne Wert` (66.4) clears 360 too.

Laid out the same way at 414, 393, 390, 385, 375, 360 and 320 px, and fine in German: the three buttons after a miss (one row everywhere,
closest at 385 px), the run's pill, the pads of Leap, Stack, The Grid, Critique and Contour. On Drift's pads `Schleppt` breaks inside the
word at 320 px. What can wrap I did not lay out below 390 px, except Merc's bubble.

A note on digits: the rooms set `tabular-nums`, but each of these texts has a `font:` rule of its own, which sets it back, so the widths
are those of ordinary digits (tried in Chromium, not in WebKit).

## 5. For the glossary

Rows I propose, for words these files needed and it does not have:

| English | German | Note |
| --- | --- | --- |
| a lesson's set (some of a drill's answers) | `die Auswahl` | `Wertung für „Sprung“ in dieser Auswahl` |
| rated on its own track | `eine eigene Wertung` | |
| a frequency band | `das Frequenzband`, on the desk also `das Band` | `das Band` alone where the drill is about bands |
| a slice of the mix, an excerpt | `der Ausschnitt` | |
| a hump, a peak around … Hz | `ein Buckel`, `eine Spitze bei …⍽Hz` | |
| a pair of tones | `das Tonpaar` | |
| to plant the key; a planted key | `die Tonart festlegen`; `eine feste Tonart` | |
| in order | `in der richtigen Reihenfolge` | |
| to give a phrase back; to tap it back | `wiedergeben`; `nachtippen` | `nachtippen` is in an example, not in a row |
| a miss plays it again, slower | `Liegst du daneben, klingt … noch mal, langsamer.` | |
| judged (an answer) | `geprüft` | |
| a mix or a render playing | `läuft` | a tone `klingt` |
| a song's timeline | `die Zeitleiste` | |
| the report's map of mix-ups | `die Tabelle` | |
| next milestone | `der Meilenstein`, singular | the plural is there |
| a first rhythm take | `die Rhythmusrunde` | the Ear Lab has no `Durchgang` |
| the finest ruler | `das feinste Maß` | |
| a disc (of Stack's picture); a pen trace | `die Scheibe`; `die Linie eines Stifts` | screen reader only |
| notifications (the phone's) | `die Mitteilungen` | Apple's word |

Rows for section 4.6 (too wide, and what to write): the three changed lines above.

The note under table 3.6 (`Zuhause`, `Kraftfeld` and `Echo` fit beside two ratings) holds from 390 px up; below that only `Echo` does.
`nicht gemessen` has no shorter form for a 360 px phone. Both are in section 4.

A rule it could add to section 7: **an abbreviation that opens a sentence takes a capital** (`Gr. Terz`), see `ear-identification-drill.right`.

I found no row whose word I think is wrong.

## 6. One English text, two in German

72 of them. 35 differ only by `one` and `other` of the same message. The rest:

| English | German | Why |
| --- | --- | --- |
| Minor 2nd … Octave (12) | `kl. Sekunde` on a pad (`banks`), `eine kleine Sekunde` in a sentence (`ear-leap-drill.inLine`) | `Das war eine kleine Sekunde.` needs the article, and the pad has no room for `kleine` |
| Major, Minor | `Durakkord`, `Mollakkord` on a pad; `Dur`, `Moll` in a sentence | `Das war Dur.` |
| Diminished, Augmented | `Vermindert`, `Übermäßig`; `vermindert`, `übermäßig` | an adjective inside a sentence is small |
| Suspended 4th, Dominant 7th | `Quartvorhalt`, `Septakkord`; `ein Quartvorhalt`, `ein Septakkord` | the article |
| The first, The second | `Das erste` (a pair), `Der erste` (a tone), `Die erste` (a mix, `die Fassung`) | the gender of what is meant |
| Mud … Narrow, alone and with what it is (12) | `Mulmig`, `mulmig` and so on | capital alone, small in a sentence |
| Chart | `Vom Blatt` (the rating's name), `Noten` (the row over the written bar) | the drill, and what is written |
| Listening | `Hör zu` (to the singer), `Hört zu` (the microphone) | who listens |
| octave | `Oktave` at the end of the dial, `eine Oktave` in Compare | the article |
| Tap | `Tippe` on the pad (do it now), `Tippen` on the switch (how one answers) | imperative and infinitive |
| Soft | `Sanft` (how much of the room shows), `Weich` (the click) | light and sound |

## 7. English that German cannot say well as it is cut

- **Leap's right answer.** `IDENTIFICATION_DRILL.right` is `Yes. {answer}.`, and Leap hands it the name on its pad: `Ja. gr. Terz.` It
  needs a capital there. Either code gives it one (`IdentificationDrillView.tsx` has `sentenceCase`, for drills that bring no
  `revealTitle`), or Leap gets messages of its own for the name standing alone, as Contour has in `alone`.
- **A level that may be "5 notes".** `{level}`, `{reading}` and `{before}` can be Span's `5 Töne`, which takes another ending after
  `bei`, `von` or `nach` (`5 Tönen`). So `missedOnce` puts it in brackets, `missesBelow` says `keine kürzer als`, and `ear-day-done.moved`
  is `{before}, jetzt {after}`.
- **"Compare: {answer}, then your {pick}".** An article and an ending would have to agree with `{pick}`: `dann deine Antwort: {pick}`.
- **"{lit} of {n} lit"** (`ear-path.count`). The verb follows `{lit}`, and the plural sees only `{n}`. The German leaves the verb out.
- **"{expected} slips to {answered} the most"** (`ear-report.slipsMost`). Names of any gender, as subject and object: the line is two clauses,
  the first name in quotes.
- **"Rated runs play once."** Two short halves of one row, 214.8 px: see section 3.
- **The English itself:** `ear-day-done.orbLitMany` says `Orb {place} orb lit`, with one "orb" too many. No screen draws it today.

## 8. The owner's eight questions, where they touch these files

| Question | Keys |
| --- | --- |
| 1. The note `B` | `ear-wild.key.major`, `ear-wild.key.minor` (`{note}-Dur`, `{note}-Moll`; the code writes the note). The key they make shows in `ear-field-book.found`, `ear-lit-field-book.read`, `ear-lit-field-book.nameRead` and `ear-wild-drills.measures`. |
| 2. `Zuhause-Ton` | The word itself is nowhere here. Home is `das Zuhause` or `nach Hause` in `ear-stage.topRung`, `ear-echo-drill.description`, `ear-home-drill.description`, `ear-home-drill.wrong`, `ear-pull-drill.description`, `ear-lit-probe.home`, `ear-banks.echoToHome`. The drill's name `Zuhause`: `ear-drills.home`, `ear-wild.homeInTheWild`, `ear-station-sheet.line.function`, `ear-leap-drill.description`, `ear-report.noMixUpsAtAll`. |
| 3. `Feingehör` | `ear-drills.facultyResolution`, `ear-path.sealed.resolution`, `ear-path.sealedNote.resolution` |
| 4. `Einstieg`, `Mittel`, `Profi` | none |
| 5. `Durchgang` or `Take` | The word is nowhere here. "Take" as a noun is in three lines, and each goes without it: `ear-path.firstRhythm` (`Erste Rhythmusrunde`), `ear-rhythm-drills.noTake` (`Nichts getippt. …`), `ear-home-drill.skipped` (`Nicht klar zu hören. …`). |
| 6. `Fortschritt` | none |
| 7. Leap's three songs | none |
| 8. `Kraftfeld` | `ear-drills.gravity`, `ear-gravity-drill.description`. Every line that names a drill by `{drill}` shows it too. |
