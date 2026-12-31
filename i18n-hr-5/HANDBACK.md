# Croatian, part 5 of 5: Progress, Leagues, the Legend, badges and achievements, the share card, the voice constellation. Hand-back

All 21 files of the list are written, loaded, tested and committed on `feat/native-v1-i18n-hr-5`, last commit `5081e364a`. Nothing is pushed. No permission was denied, and nothing kept me from finishing.

I have not seen these texts in a browser. Every width here was worked out from the app's own font files.

Three things are yours to decide:

1. **An achievement that cannot be reached.** `Full Set` asks for 20 badges, and the app's seed has 19. The Croatian says 20, as the English does (section 8, line 1).
2. **Two rows of the glossary rest on the wrong font size.** Over a thread's number I wrote `Rezultat` instead of `Bodovi`, and on the voice card `Izmjeren {date}` instead of `Otisak {date}`. The second also settles the line that was too wide on three dates (section 5).
3. **Points with a tenth.** The page can draw `4,1 bod` or `4,5 bodova`, and Croatians do not agree on those endings. Rounding the difference in the code would settle it (section 7, line 1).

## 1. The commit, the counts, the tests

| Commit | |
| --- | --- |
| `c8b9011b7` | feat(i18n): The Progress page and the share card in Croatian |
| `04a0f6e13` | feat(i18n): Leagues and the Legend in Croatian |
| `26e3308c5` | feat(i18n): Badges and achievements in Croatian |
| `bc268b2a4` | feat(i18n): The voice constellation in Croatian |
| `7cad560d4` | fix(i18n): Progress, the Legend and the achievements, read once more in Croatian |
| `5081e364a` | feat(i18n): Croatian loads on Progress, in Leagues, in the Legend and in the constellation |

21 surfaces, 864 English texts, 972 Croatian ones (every plural form counted), 21 loaders, no raised budget. Author and committer are aetheris007 on every commit, with no trailers.

The last lines of the two tests, on the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  05:04:38
   Duration  5.72s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  05:04:45
   Duration  1.78s
```

To be sure that the tests read my files, I planted a banned word in two of them, one for each test. Each test failed and named the line, and I put the files back. Prettier is clean on all 42 files.

- **The branch** stands on `55b7cd230`. `main` has two commits more (#1865, #1866), and neither touches a file of mine. It merges with `main`, and with the branches of parts 3 and 4, without a conflict. I have not rebased it.
- **Not run:** `pnpm check`, which CLAUDE.md asks for after a code change. The brief allows only the two tests and prettier. `docs/agent/INDEX.md` is generated and not brought up to date.
- **Every text beside its English:** `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr-5/side.md`. All five parts together: `/tmp/claude-0/s/005646870485/scratchpad/i18n-hr-5/union.md`.

## 2. Money, subscriptions, deleting, time limits, the server

This part has no line about money or subscriptions, and it deletes nothing. These are its lines about what is saved, sent, shown to others or closed. No-break spaces are shown as plain ones, and a counted text is shown in its form for 5.

### Leagues and the Legend

| Key | English | Croatian |
| --- | --- | --- |
| `leagues.unavailable` | Leagues are not on this server yet. | Na ovom poslužitelju još nema liga. |
| `leagues.registeredOnly` | Leagues are for registered singers. | Za lige treba račun. |
| `leagues.inviteBody` | Leagues are for registered singers. Practice earns points through the week, and every Monday the top of each league moves up. | Za lige treba račun. Vježbanje donosi bodove kroz cijeli tjedan, a svakog ponedjeljka najbolja mjesta u svakoj ligi vode u višu. |
| `leagues.nextCut` | The next cut is in {time} | Tablica se zaključuje za {time} |
| `legend-card.endsIn` | Ends in {time} | Završava za {time} |
| `legend-card.closing` | Closing | Pri kraju |
| `legend-room.takesStillCount` | Closing: takes still count for a little longer | Pri kraju: pokušaji se još kratko računaju |
| `legend-room.closedOn` | Closed {date} | Završena {date} |
| `legend-room.notRanked` | Your best {best}%. Not on the board: turn on public boards in Account to be ranked. | Tvoj rekord: {best} %, ali nije na tablici. Da se pojavi na njoj, uključi „Prikaži moje ime na tablicama” na stranici Račun. |
| `legend-room.buttonsNote` | Sing it puts one take on the board; practice is never recorded. | „Otpjevaj” objavljuje jedan pokušaj na tablici, a „Vježbaj” nikad ne bilježi ništa. |
| `legend-room.nowOnBoard` | You have joined the board. Tap Sing it to start. | Od sada tvoji rezultati idu na tablicu. Dodirni „Otpjevaj” i kreni. |
| `legend-room.consentTitle` | Sing it for the board? | Pjevati za tablicu? |
| `legend-room.consentBody` | A ranked take puts your display name and score on this Legend's public board, and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, and past podiums hide your name when you do. | Pokušaj za tablicu stavlja ime s tvog računa i tvoj rezultat na javnu tablicu ove melodije Legend, a oni ostaju na njezinom postolju i kad se tablica zaključi. „Prikaži moje ime na tablicama” možeš isključiti kad god želiš na stranici Račun, a tada i prošla postolja skrivaju tvoje ime. |
| `legend-room.consentPractice` | Prefer not to? Sing it as practice: nothing is recorded to the board. | Radije ne? Otpjevaj je za vježbu: na tablicu se ništa ne upisuje. |
| `legend-room.consentYes` | Show my name on public boards | Prikaži moje ime na tablicama |
| `legend-room.consentNo` | Practice without ranking | Vježbaj bez rangiranja |
| `legend-room.consentFailed` | Could not save that. Try again. | Izbor nije spremljen. Pokušaj ponovo. |
| `legend-room.savingLast` | Saving your last take | Slanje tvog zadnjeg pokušaja |
| `legend-room.savingTake` | Saving your take | Slanje tvog pokušaja |
| `legend-room.state.practice` | Not ranked | Bez rangiranja |
| `legend-room.state.saving` | Saving | Slanje rezultata… |
| `legend-room.state.posted` | Posted | Rezultat je objavljen |
| `legend-room.state.failed` | Not posted | Rezultat nije objavljen |
| `legend-room.notSignedIn` | Sign in to post Legend scores: this take was not recorded. | Prijavi se da tvoji rezultati idu na tablicu. Ovaj pokušaj nije zabilježen. |
| `legend-room.notPosted` | Your score was not posted. Try the line again when you are ready. | Tvoj rezultat nije objavljen. Otpjevaj melodiju ponovo kad god želiš. |
| `legend-room.practiceStays` | Practice runs stay off the board. | Vježbanje ne ide na tablicu. |

### Progress and the share card

| Key | English | Croatian |
| --- | --- | --- |
| `progress-page.marksUnread` | Earned marks are unavailable. Reconnect to load your saved badges and achievements. Nothing has been removed. | Tvoja priznanja trenutačno nisu dostupna. Poveži se s internetom da se učitaju spremljene značke i postignuća. Ništa nije izbrisano. |
| `progress-page.cabinetUnread` | Reconnect to load your badges and achievements. Nothing has been removed. | Poveži se s internetom da se učitaju tvoje značke i postignuća. Ništa nije izbrisano. |
| `progress-page.failedTitle` | Your saved record is still where you left it. | Tvoj spremljeni napredak je i dalje na svom mjestu. |
| `progress-page.partTitle` | Some updates could not be loaded. | Dio podataka se nije učitao. |
| `progress-page.partText` | The last available record is shown. | Vidiš zadnje dostupne podatke. |
| `progress-status.failed` | Progress could not load. Your saved practice is unchanged. | Stranica Napredak se nije učitala. Spremljeni rezultati se nisu promijenili. |
| `progress-status.partial` | {what}. The available record is still shown. | {what}. Ono što se učitalo i dalje vidiš. |
| `progress-record.keepWithAccount` | Keep progress with an account | Prijavi se i spremi svoj napredak |
| `progress-record.pathAtLeast` | At least {count} in loaded account history | Najmanje {count} u učitanoj povijesti računa |
| `progress-record.coverageEarlier` | Earlier records may exist outside the loaded history window. | Izvan učitane povijesti možda ima i starijih krugova. |
| `progress-share.intro` | Your real practice evidence is pressed into a Mercury Pitch card. Review every included detail before anything leaves this device. | Tvoji stvarni podaci iz vježbanja postaju kartica aplikacije Mercury Pitch. Pregledaj sve što je na njoj prije nego što išta napusti ovaj uređaj. |
| `progress-share.previewFailed` | The card preview could not be prepared. Your practice data is unchanged. | Pregled kartice se nije učitao. Spremljeni rezultati se nisu promijenili. |
| `progress-share.handleOff` | Off by default. Your name stays private. | Isključeno je dok to ne promijeniš. Tvoje ime ostaje privatno. |
| `progress-share.delivery` | Opens your share sheet when available; otherwise saves a PNG. | Otvara se izbornik za dijeljenje, ako ga uređaj ima. Inače se sprema PNG. |
| `progress-card.ended.shared` | Progress card shared. | Kartica je podijeljena. |
| `progress-card.ended.downloaded` | Progress card downloaded. | Kartica je preuzeta. |
| `progress-card.ended.dismissed` | Share sheet closed. Nothing was shared or downloaded. | Izbornik za dijeljenje je zatvoren. Ništa nije podijeljeno ni preuzeto. |
| `progress-card.ended.failed` | The progress card could not be exported. Please try again. | Kartica nije izrađena. Pokušaj ponovo. |
| `what-counts.countedText` | Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, the app and each browser keep a count of their own. Signing in is what joins them up. | Uz prijavu se tvoji krugovi broje za cijeli račun, sa svih uređaja na kojima se prijaviš. Bez prijave aplikacija i svaki preglednik broje zasebno. Prijava ih povezuje. |
| `what-counts.publishedText` | Community results are copies of completed runs, and melodies are tunes you shared. Publishing or viewing a result does not add a run to anyone’s practice history. Published results and melodies are counted separately from your run totals. | Rezultati u zajednici su kopije dovršenih krugova, a melodije su one koje dijeliš s drugima. Kad netko objavi ili pogleda rezultat, to nikome ne dodaje krug u povijest vježbanja. Objavljeni rezultati i melodije broje se odvojeno od tvojih krugova. |
| `achievements.Sharing Voice: line` | Put a melody or a run on the Community board | Podijeli melodiju ili krug u zajednici |

### The constellation

| Key | English | Croatian |
| --- | --- | --- |
| `constellation.failedLead` | Your saved matches could not be loaded. | Tvoji glasovi blizanci se nisu učitali. |
| `constellation.failedText` | The full map is still here, with every portrait kept hidden until your history is available. | Cijelo zviježđe je i dalje ovdje, a svi portreti ostaju skriveni dok tvoja povijest ne bude dostupna. |
| `constellation.waitingText.loading` | Your revealed portraits will appear when this account’s history is ready. | Tvoji otkriveni portreti pojavit će se čim se učita povijest ovog računa. |
| `constellation.waitingText.error` | No portrait is revealed while saved history cannot be verified. | Dok se spremljena povijest ne može provjeriti, svi portreti ostaju skriveni. |
| `constellation.hidden.unmatched` | Reveal through a saved voiceprint. | Otkriva se spremljenim otiskom glasa. |
| `constellation.hidden.loading` | Your saved matches are being checked. | Provjera tvojih glasova blizanaca. |
| `constellation.hidden.error` | Saved history is unavailable. | Spremljena povijest nije dostupna. |
| `constellation.olderText` | These names are part of your saved history but are not in the current {n}-legend map. | Ova imena su dio tvoje spremljene povijesti, ali ih nema u sadašnjem zviježđu, u kojem je {n} poznatih glasova. |
| `constellation.privacy` | Unmatched portraits are not loaded in this view. Your saved voiceprints, not a new guess, decide what is revealed. | Skriveni portreti se ne učitavaju u ovom prikazu. O tome što se otkriva odlučuju tvoji spremljeni otisci glasa, a ne nova pretpostavka. |

## 3. Lines I am not sure of

The ten I am least sure of come first.

| Key | English | Croatian | The other choice | Why I am not sure |
| --- | --- | --- | --- | --- |
| `legend-room.merc.beat-founder` | The Founder's mark is yours now. | Sad Founder gleda u tvoja leđa. | `Founder je sad iza tebe.` | Merc's joke: the Founder now looks at your back. The headline over it already says `Founder je iza tebe`, so the plain line would say it twice. |
| `legend-result.line.beat-founder` | {score}% on "{title}". The top of the mountain just changed hands. | {score} % za „{title}”. Sad Founder ima koga stizati. | `Vrh planine ima novo ime.` | The English is only true for whoever leads the board (section 8). Mine says "now the Founder has somebody to catch", which is true for everybody who beats the score. |
| `leagues.movingUpTo`<br>`leagues.droppingTo` | On course to move up to {rung}<br>On course to drop to {rung} | Ovo mjesto vodi u višu ligu: {rung}<br>Ovo mjesto vodi u nižu ligu: {rung} | `Ovo mjesto vodi u ligu {rung}`, as the start message has it | That line reads the same going up and going down. With `višu` and `nižu` the direction is said, but the name has to follow a colon. |
| `constellation.title` | See where your voice has landed | Pogledaj gdje svijetli tvoj glas | `Pogledaj gdje je tvoj glas` | "Landed" said of a voice sounds like a plane in Croatian. "Shines" is mine: it fits the stars and the line under it. |
| `legend-epithets.epithet.david-bowie` | The Starman | Kameleon rocka | `The Starman` | `Kameleon rocka` is what Croatia calls him, and the glossary asks for that. It is another nickname than the English one. |
| `legend-epithets.epithet.freddie-mercury` | Champion of the mic stand | Stalak za mikrofon kao žezlo | `Vladar stalka za mikrofon` | No Croatian nickname exists. "A mic stand for a scepter" names the thing instead of the man. |
| `legend-room.missedNote.unsung` | {note} not sung | {note} neotpjevano | `{note} nije otpjevan` | It stands in a list beside `C4 prenisko` and `E4 nestabilno`. A note's letter has no gender, so the neuter is an adverb here, and a rare one. |
| `legend-room.consentTitle` | Sing it for the board? | Pjevati za tablicu? | `Otpjevati je za tablicu?` | An infinitive as a question is short and right, but dry. The other names the melody, and `je` has nothing before it to point to. |
| `progress-share.title` | Give one moment a lasting shape. | Neka ovaj trenutak ostane. | `Spremi trenutak koji ostaje.` | The English is a figure of speech. Mine says "let this moment stay". |
| `badges.High & Mighty`<br>`badges.Dynamic Control`<br>`badges.Harmony Builder` | High & Mighty<br>Dynamic Control<br>Harmony Builder | Na sedmom nebu<br>Plima i oseka<br>Složni tonovi | `Visoko i moćno`, `Tiho i glasno`, `Ton po ton` | Names by their meaning. "Seventh heaven" is about joy as much as height, "ebb and flow" stands for soft and loud, and a Legend's own title already says `ton po ton`. |

The others:

| Key | English | Croatian | The other choice | Why I am not sure |
| --- | --- | --- | --- | --- |
| `achievements.Wide Repertoire: line`<br>`achievements.Deep Repertoire: line` | Practice 15 different melodies or drills<br>Practice 50 different melodies or drills | Dovrši 15 različitih melodija ili vježbi<br>Dovrši 50 različitih melodija ili vježbi | `Vježbaj 15 različitih melodija ili vježbi` | English says "practice", I say "finish". The app counts finished runs, and `vježbaj … vježbi` says the same stem twice. German, French and Italian also say "finish". |
| `achievements.Challenge Master` | Challenge Master | Dorasti izazovu | `Trideset izazova` | "Equal to the challenge" is an idiom that also reads as an infinitive. |
| `achievements.Sharing Voice` | Sharing Voice | Neka se čuje | `Podijeljen glas` | "Let it be heard". Without its line one may think of the volume. |
| `achievements.Legend Attempt: line`<br>`achievements.Legend Regular: line`<br>`achievements.Legend Keeper: line` | Take on a Legend once<br>Take on a Legend 5 times<br>Take on a Legend 20 times | Okušaj se jednom u melodiji Legend<br>Okušaj se 5 puta u melodiji Legend<br>Okušaj se 20 puta u melodiji Legend | `Otpjevaj melodiju Legend jednom` | `Okušaj se u` is "try your hand at", which is what "take on" means. The other promises that one sang to the end. |
| `legend-card.closing` | Closing | Pri kraju | `Završava` | `Pri kraju` says "near its end". It stands for up to two days after the end, while takes still count (`legend-close.ts:15`). |
| `leagues.highest` | The highest rung there is: hold it. | Ovo je najviša liga od svih. Cilj je ostati u njoj. | `Najviša liga: ostani u njoj.` | English gives an order ("hold it"). I made it a goal, since `Zadrži je` is said of a thing in the hand. |
| `leagues.nobodyYet` | Nobody has scored this week yet. Finish an exercise or a challenge to open the board. | Ovaj tjedan još nitko nema bodova. Dovrši vježbu ili izazov, pa neka tablica krene od tebe. | `… i otvori tablicu.` | "Open the board" would be a button in Croatian. Mine says "let the board start with you". |
| `progress-record.shelfLine.building` | The weekly rhythm: one of these should land most weeks. | U stalnom ritmu: gotovo svaki tjedan po jedno. | `Tjedni ritam: jedno od ovih trebalo bi doći gotovo svaki tjedan.` | Shortened, since the line stands under the heading `Rast` and over the shelf. |
| `what-counts.trendText` | The trend line is drawn only from runs that kept note-by-note pitch detail, so it can need a few more runs than the count does. The count is never held back by that: if a run happened, it is in the number. | Linija se crta samo iz krugova u kojima je spremljena visina svakog tona, pa joj može trebati još nekoliko krugova. Broj krugova na to ne čeka: svaki otpjevani krug je u njemu. | `Broj krugova time nikad ne kasni: …` | The second half took me the longest. "The number of runs does not wait for that" is clear, but plain. |
| `progress-share.longestStreak`<br>`progress-share.longestLoaded` | longest recorded streak<br>longest in loaded history | najduži zabilježeni niz, u danima<br>najduži nedavni niz, u danima | `dana u najdužem nizu` | The code gives the label no number, so it cannot agree with one (section 7). |
| `progress-share.previewDrawing` | Developing your Pressing… | Tvoja kartica se otkriva… | `Izrada pregleda…` | "Developing your Pressing" mixes a photo and a record. Mine is "your card is being unveiled". |
| `legend-epithets.epithet.mariah-carey` | Queen of the whistle note | Kraljica registra zvižduka | `Kraljica najviših tonova` | `Registar zvižduka` is the glossary's term, and few singers know it. |
| `constellation.hidden.unmatched` | Reveal through a saved voiceprint. | Otkriva se spremljenim otiskom glasa. | `Otkriva ga spremljeni otisak glasa.` | A passive with an instrumental, to keep "saved" in it. A little stiff. |

## 4. Budgets

I raised none. These are the tightest places at 390 px, measured from the committed texts:

| Where | The widest Croatian text | Width | Room |
| --- | --- | --- | --- |
| Progress, a path's name | Pjesme razdvojene na vokal i matricu | 277.9 px | 283.3 px |
| Progress, a tile's figure | 48 polutonova | 120.0 px | 125 px |
| Legend, half a row | Natrag na Legend | 137.2 px | 142 px |
| Unlock chip, a name | Novo postignuće: Izazov za izazovom | 254.4 px | 265 px |
| Constellation, a portrait's pill | Prijašnji blizanac | 115.2 px | 128.9 px |
| Legend, on the More sheet | Završava za manje od sat vremena | 213.5 px | 240 px |
| Legend, a tile's label | tvoj rekord | 66.6 px | 77 px |
| Share sheet, the preview's button | Ponovo učitaj pregled | 164.1 px | 204.6 px |

On narrower phones:

- **The unlock chip** has the same room at 360 px. At 320 px, 12 of the 78 names end in "…". In English 15 do.
- **Two counts on that chip** take at most 209.4 of 211 px at 320 px (`14 novih znački, 44 postignuća`), so none is cut. I tried every pair up to 19 badges and 59 achievements.
- **`Prijašnji blizanac`** on a portrait's pill takes a second row at 360 px.
- **The constellation's title** is two rows on every phone. At 320 px its second row fills the line (295.5 of 296 px). A third row would do no harm, since English has three there.

## 5. The glossary

I changed nothing in it. The line numbers are those of `main`.

### Rows I think are wrong

| Row | It says | I wrote | Why |
| --- | --- | --- | --- |
| 1164: Progress, over a thread's number | `Bodovi`, since `Rezultat` takes 88.4 of 78.3 px | `Rezultat` | It was measured at 700, 22 px. The text is drawn at 500, 13 px (`.mp-prog-meta`, `progress.css:260`; `ProgressSkills.tsx:121`), where it takes 50.5 px. The English note says "of the same" behind a slot of 22 px, which misleads. |
| 1165 and 798: the voice's card | `Otisak {date}`, since `Izmjeren {date}` takes 229.2 of 222.2 px | `Izmjeren {date}` | The same mistake (`ProgressSkills.tsx:358`). At the real size the widest date of the year takes 143.0 px. |
| 800: a portrait's day | `Pronađen {date}` | `Pronađeno {date}` | It stands right under the singer's name. `Adele`, then `Pronađen`, makes her a man. |
| 768: every week of the Ascent | `svi tjedni vježbe „Uspon”` | `Svladaj sve tjedne u vježbi „Uspon”` | In the accusative, `sve tjedne vježbe` reads as "all the weekly exercises". |
| 715: accuracy | `Točnost 82 %` | `Točnost: {percent}` | In a history row it stands beside `Rezultat: …` and `Trajanje: …`, so all three take a colon. |

### Rows I propose

| English | Croatian | Why |
| --- | --- | --- |
| On course to move up to {rung}, to drop to {rung} | `Ovo mjesto vodi u višu ligu: {rung}`, `Ovo mjesto vodi u nižu ligu: {rung}` | Without `višu` and `nižu` the two lines are the same. |
| Make a voiceprint; Make another | `Izradi otisak glasa`; `Izradi još jedan otisak glasa` | As `Izradi račun` and `Izradi playlistu`. |
| past podiums | `prošla postolja` | The Account screen of part 1 says the same. |
| a list of missed notes | `C4 prenisko, E4 previsoko, G4 neotpjevano` | The row that is there covers one note, `E4: ton nije otpjevan`. |
| portrait details | `pojedinosti portreta` | As `Kopiraj pojedinosti`. |
| David Bowie's nickname | `Kameleon rocka` | What Croatia calls him. |

**Names that differ from the tried ones.** Of the six new badges in the start message I kept `Korak po korak` and `Prvi nastup`, and changed four:

- Challenger is `Izazov prihvaćen`, not `Prvi izazov`. That is the line under another badge, First Steps (`Svladan prvi izazov`).
- Two Weeks Up is `Sve bliže vrhu`, not `Dva tjedna uspona`. It is too like Fortnight, `Dva puna tjedna`.
- Streak Master is `Dan za danom`, not `Niz bez prekida`.
- Harmony Builder is `Složni tonovi`, not `Ton po ton`. A Legend's title already has those words.

## 6. One English text, two Croatian ones

### Inside this part

| English | Croatian | Why |
| --- | --- | --- |
| Practice | `Vježbaj`; `Vježbanje`; `Slobodno pjevanje`; `Pjevanje` | A button; the name of a take; a kind of run; the same on a pill of nine characters. |
| Legend Attempt | `Pokušaj za Legend`; `Pokušaji za Legend` | One run; the group of them. |
| Maintain a 7-day practice streak; Reach a 14-day practice streak | `Vježbanje 7 dana zaredom`; `Vježbaj 7 dana zaredom` | What was done, under an earned badge; what to do for it. |
| History unavailable | `Povijest nije dostupna`; `Nedostupno` | A heading; a pill that holds 19 characters. |
| Holding your rung | `Ostaješ u istoj ligi`; `Ostaješ u ligi` | A line; a zone between `Zona promocije` and `Zona ispadanja`. |
| {n} active day | `{n} aktivan dan`; `{n} aktivnom danu` | Alone; behind `u` in `{attempts} u {days}.` |

### Against the other parts

Where my English is the same as theirs, I used their Croatian, except here:

| English | Here | There | Why |
| --- | --- | --- | --- |
| pitch accuracy | `točnost intonacije` | `intonacija` (Karaoke's score) | Their slot is narrow, mine is not. |
| Score | `Rezultat` | `Bodovi` (3D guitar), `Boduje se` (MIDI picker) | A percentage; points; a switch. |
| First reading | `Prvi rezultat` | `Prvo očitanje` (Ear Path) | A run gives a result, a calibration a reading. |
| {lit} of {n} lit | `Čisti tonovi: {lit} od {n}` | `Upaljeno: …` (Ear Path) | Notes sung in tune; stations lit on a map. |
| Next | `Sljedeći` | `Dalje` | The next portrait; the next step. |
| Sing it | `Otpjevaj` | `Otpjevaj pjesmu` (Karaoke's guide) | A Legend is a melody, and the button is narrow. |
| Closed | `Završena` | `Mikrofon je isključen` (Ear Lab) | A Legend; a microphone. |
| All | `Sve` | `Sve pjesme` (Karaoke) | All runs of the history, not songs. |
| Sign in | `Prijavi se` | `Prijava` (the sheet's title) | A button; a title. |
| Try again; Retry | `Pokušaj ponovo`; `Ponovo` | `Ponovo`, `Pokušaj ponovo` | The short one stands where the button is narrow. |
| You share a range with … | `Tvoj glas blizanac: {singer}` | `Raspon poput tvog ima {twin}.` (the sheet that offers an account) | A card's title; a sentence. |

## 7. Messages that cannot be said well in Croatian as they are cut

1. **A counted noun behind a decimal.** The code can hand over a tenth, and Croatian has no ending for it that everybody accepts. The glossary (section 6) wants a decimal before a unit's sign only, and points and semitones have none. My forms follow the last digit, as the glossary does in spoken lines: `4,1 bod`, `4,4 boda`, `4,5 bodova`. The runs I looked at save whole scores, so it may be rare.
   - The texts: `progress-record.scorePoints` and `threadAbove`, `progress-moment.bestBy`, `rangeBy`, `accuracyBy` and `steadinessBy`, `progress-share.pointsOver`.
   - The code: round to whole numbers in `tenths` (`progress-view-model.ts:115`), in `toTenth` (`model.ts:782`) and for `pointsOver` (`progress-share-model.ts:174`).
   - It would mend the page in every language as well. The page rounds the two scores and not their difference, so scores of 88.7 and 84.3 would stand there as 89 %, 84 % and a difference of 4,4 points.
2. **The longest streak on the share card** (`progress-share.longestStreak`, `longestLoaded`; `progress-share-model.ts:250-257`). The label stands under a number of days and is not given that number, so it cannot agree with it. It reads `najduži zabilježeni niz, u danima`. If the code passed `longest`, as it passes `current` to `streakDays`, it could say `dana u najdužem nizu`.
3. **A take and its misses** (`legend-room.takeMissed`; `LegendTakeView.tsx:261-267`). `{lit}` arrives as a finished text that ends in a figure, and a full stop behind a figure makes it an ordinal. So a semicolon joins the two: `Tvoj pokušaj. {lit}; {misses}`. With the two numbers in hand it could be two sentences.
4. **A league's name** (`leagues.movingUpTo`, `droppingTo`; `league-lines.ts:43-58`). It takes no case, so it stands behind `ligu` or a colon. That is said well enough, and nothing has to change.
5. **`progress-record.daysCounted` serves one place only.** `attemptsAcross` puts `u` before it, so its form for 1 is `1 aktivnom danu`. Drawn alone, it would be wrong.

## 8. English lines that are not true of the screen

Nothing here is mended. The Croatian says what the English says unless a line below notes otherwise.

1. **`Full Set`, "Earn 20 badges".** The seed defines 19 badges (`src/db/seed-data.json`; `Full Set` stands at line 1012). Each can be earned once, and the server grants only those that are defined. What the live database holds I cannot see.
2. **`leagues.highest`, "The highest rung there is"** (`league-lines.ts:67`). It is said on the sixth rung. The ladder on the same screen draws a seventh above it, the mystery league.
3. **`legend-result.line.beat-founder`, "The top of the mountain just changed hands."** The code compares the score with the Founder's alone (`weekly-attempt.ts:100-114`), so it is also said to somebody who is fifth. The Croatian does not claim the top.
4. **Names that promise something else than their line asks for.** The Croatian names follow the line:

| Name | What it counts | Croatian name |
| --- | --- | --- |
| Two Days Running | 2 different days, not in a row | Već drugi dan |
| 10 Notes | 10 runs | Deset krugova |
| Double Session | 3 runs in a day | Tri u jednom danu |
| Challenge Streak | 10 challenges, no streak | Izazov za izazovom |

5. **`Challenger`, "Finish your first challenge".** Only a challenge whose target was reached counts (`badge-grant-engine.ts:138`). The Croatian says so: `Svladaj svoj prvi izazov`.
6. **`First Friend`, "Add one singer to your friends".** It counts the singers one follows (`badge-grant-engine.ts:216`). The Croatian says `Počni pratiti jednu osobu`.
7. **`Perfect Run`, "Get 100% accuracy on a run".** It counts a score of 100, not the accuracy (`badge-grant-engine.ts:197`). The Croatian follows the English.
8. **The league's words in `progress-moment`** are drawn on no screen yet (`progress-view-model.ts:192-196`). They are translated.
