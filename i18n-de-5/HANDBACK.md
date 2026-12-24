# Hand-back: German, part 5, Progress, Leagues, Legend, badges, the share card and the constellation

Worktree `/home/user/wt/i18n-de-5`, branch `feat/native-v1-i18n-de-5`. Not pushed, not rebased, no pull request.

## 1. What is there

**21 surfaces, 900 German texts** (every plural form and every case counted; the side-by-side tool says 903, because three English
ordinals, `1st`, `2nd`, `3rd`, have no German form of their own), one `.messages.de.ts` beside each English file of the list, its loader in
the English module. The branch ends at **`55970b70e`**; it starts at the glossary, `d7c339104`.

| Commit | What |
| --- | --- |
| `28b4fe7fa` | Progress and its share card (10 surfaces), and the budget of `progress-page` `voice` |
| `eccb734e8` | Leagues and Legend (5) |
| `09f33e4e1` | badges, achievements, the notices of both (3) |
| `e2562e4f2` | the voice constellation, its curtain, the famous voices' epithets (3) |
| `dd8648662` | after a last reading of all 21: the constellation's first lines without a word said twice |
| `cbccd4682` | `docs/agent/INDEX.md`, regenerated |
| `e99d7f1a5` | after setting every line beside its English once more: two lines of the Legend room and two about the kinds of run say the noun, or the thing itself, where a word could mean two |
| `55970b70e` | after setting all my texts against every row of the glossary: where I had gone my own way (a count of sessions, a lit note, a week in its sheet), its words stand now, and my doubts are in section 5; `Nothing has been removed` is `entfernt`, no longer `gelöscht` |

The loaders went in with each group, so that no commit holds German that nothing loads.

The two tests, on `55970b70e`:

```
src/lib/i18n/catalogs.test.ts                     Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts       Test Files  1 passed (1)   Tests  4 passed (4)
```

`node scripts/gen-agent-index.mjs --check` says up to date, and `git status` is empty. The brief names the two tests and Prettier. Beyond that I ran, as
part 4 did, the type checker and ESLint over my 42 files alone (not over the repository), through `heavy`, on `e99d7f1a5`: clean. The commit after it changes only words. In the English modules only the loader, one budget and its
note changed. `side.md` in this folder has every text beside its English, made from the last commit. In it and here `⍽` stands for a no-break space.

**For whoever puts this on `main`.** `git rebase --onto <new base> d7c339104 feat/native-v1-i18n-de-5` lays on only what is mine.
`docs/agent/INDEX.md` will conflict with the other parts' copies: regenerate it instead of merging it. Some of my sentences take words that other parts write, and
read half English until those are on the same branch: `{time}` in `leagues` `nextCut` and `legend-card` `endsIn` (`duration-words`, part 1), the voice types in
`legend-room` `range` and `constellation` `placed`, `rangeStory` (`voice-names`, part 2), and the names of runs, `Übung: Langer Ton` (`saved-names`, part 4).

## 2. Money, subscriptions, deleting, time limits, the server

**Nothing in these 21 files speaks of money, a subscription, credits or what is free**: I searched the English for the words, and ran the list of Cloud's words
that part 4 proposes for `CLOUD_WORDS_BY_LANGUAGE.de` over the 900 texts. No hit, so none of them has to go into a Cloud catalog.

### Time limits, and when something ends

| Key | English | German |
| --- | --- | --- |
| `leagues` `inviteBody` | Leagues are for registered singers. Practice earns points through the week, and every Monday the top of each league moves up. | Ligen sind für alle mit Konto. Üben bringt die ganze Woche lang Punkte, und jeden Montag steigen in jeder Liga die ersten Plätze auf. |
| `leagues` `nextCut` | The next cut is in {time} | Nächster Wochenschluss in {time} |
| `leagues` `noPoints` | No points yet this week | Diese Woche noch keine Punkte |
| `leagues` `nobodyYet` | Nobody has scored this week yet. Finish an exercise or a challenge to open the board. | Diese Woche hat noch niemand Punkte. Beende eine Übung oder eine Challenge, um die Bestenliste zu eröffnen. |
| `legend-card` `endsIn` | Ends in {time} | Endet in {time} |
| `legend-card` `closing` | Closing | Geht zu Ende |
| `legend-room` `none` | No Legend is open right now. | Legend ist gerade geschlossen. |
| `legend-room` `takesStillCount` | Closing: takes still count for a little longer | Geht zu Ende: Versuche zählen noch für kurze Zeit |
| `legend-room` `closed` | Closed | Beendet |
| `legend-room` `closedOn` | Closed {date} | Beendet am {date} |
| `run-kinds` `blurb.weekly` | Sing the Legend, one melody that everyone shares. Ranked, and the board starts over with each new Legend. | Bei Legend singen alle dieselbe Melodie. Dafür gibt es eine Bestenliste, die mit jeder neuen Melodie von vorn anfängt. |
| `badges` `First Voice: how` | Place first when a Legend challenge closes | Belege den ersten Platz, wenn eine Legend-Melodie endet |
| `badges` `Second Voice: how` | Place second when a Legend challenge closes | Belege den zweiten Platz, wenn eine Legend-Melodie endet |
| `badges` `Third Voice: how` | Place third when a Legend challenge closes | Belege den dritten Platz, wenn eine Legend-Melodie endet |
| `progress-record` `momentReason.return` | This is the first recorded practice after a gap of at least seven days. | Das ist die erste erfasste Runde nach einer Pause von mindestens sieben Tagen. |

### The server, and what a failure says

| Key | English | German |
| --- | --- | --- |
| `leagues` `unavailable` | Leagues are not on this server yet. | Auf diesem Server gibt es noch keine Ligen. |
| `leagues` `failedLead` | Could not load your league. | Deine Liga konnte nicht geladen werden. |
| `leagues` `failedRest` | Check the connection and try again. | Prüfe deine Verbindung und versuch es noch mal. |
| `leagues` `standingsLater` | The standings show here once they load. | Die Bestenliste erscheint hier, sobald sie geladen ist. |
| `legend-room` `failedLead` | Could not load the Legend. | Legend konnte nicht geladen werden. |
| `legend-room` `failedRest` | Check the connection and try again. | Prüfe deine Verbindung und versuch es noch mal. |
| `legend-room` `consentFailed` | Could not save that. Try again. | Das konnte nicht gespeichert werden. Versuch es noch mal. |
| `legend-room` `savingLast` | Saving your last take | Dein voriger Versuch wird noch gespeichert |
| `legend-room` `savingTake` | Saving your take | Dein Versuch wird gespeichert |
| `legend-room` `state.saving` | Saving | Wird gespeichert |
| `legend-room` `state.posted` | Posted | Eingetragen |
| `legend-room` `state.failed` | Not posted | Nicht eingetragen |
| `legend-room` `notPosted` | Your score was not posted. Try the line again when you are ready. | Dein Ergebnis wurde nicht eingetragen. Sing die Melodie noch mal, sobald du so weit bist. |
| `legend-room` `notSignedIn` | Sign in to post Legend scores: this take was not recorded. | Melde dich an, um Ergebnisse bei Legend einzutragen: Dieser Versuch wurde nicht erfasst. |
| `legend-room` `micDenied` | The microphone is off for this app. Allow it in Settings, then try again. | Das Mikrofon ist für diese App ausgeschaltet. Erlaube es in den Einstellungen und versuch es noch mal. |
| `progress-page` `failedTitle` | Your saved record is still where you left it. | Dein gespeicherter Fortschritt ist noch genau da, wo er war. |
| `progress-page` `failedText` | Try opening Progress again. | Öffne „Fortschritt“ noch mal. |
| `progress-page` `partTitle` | Some updates could not be loaded. | Einige neue Daten konnten nicht geladen werden. |
| `progress-page` `partText` | The last available record is shown. | Du siehst den letzten verfügbaren Stand. |
| `progress-status` `failed` | Progress could not load. Your saved practice is unchanged. | „Fortschritt“ konnte nicht geladen werden. Alles, was du geübt hast, ist unverändert gespeichert. |
| `progress-status` `partial` | {what}. The available record is still shown. | {what}. Was verfügbar ist, siehst du weiterhin. |
| `progress-status` `partialTwo` | {first}. {second}. The available record is still shown. | {first}. {second}. Was verfügbar ist, siehst du weiterhin. |
| `progress-status` `partialUnnamed` | Some updates could not be loaded. | Einige neue Daten konnten nicht geladen werden. |
| `progress-coverage` `sessionsUnavailable` | Scored session history unavailable | Verlauf der gewerteten Runden nicht verfügbar |
| `progress-coverage` `voiceprintsUnavailable` | Voiceprint history unavailable | Verlauf der Stimmabdrücke nicht verfügbar |
| `progress-coverage` `activityUnavailable` | Account activity unavailable | Vorgänge im Konto nicht verfügbar |
| `progress-coverage` `marksUnavailable` | Earned marks unavailable | Erhaltene Auszeichnungen nicht verfügbar |
| `progress-share` `previewFailed` | The card preview could not be prepared. Your practice data is unchanged. | Die Vorschau der Karte konnte nicht vorbereitet werden. Was du geübt hast, ist unverändert gespeichert. |
| `progress-card` `ended.failed` | The progress card could not be exported. Please try again. | Die Karte konnte nicht exportiert werden. Versuch es noch mal. |
| `constellation` `waiting.error` | History unavailable | Verlauf nicht verfügbar |
| `constellation` `waitingText.error` | No portrait is revealed while saved history cannot be verified. | Solange der gespeicherte Verlauf nicht geprüft werden kann, wird kein Porträt enthüllt. |
| `constellation` `failedLead` | Your saved matches could not be loaded. | Deine gespeicherten Stimmzwillinge konnten nicht geladen werden. |
| `constellation` `failedText` | The full map is still here, with every portrait kept hidden until your history is available. | Die ganze Sternkarte ist noch da. Alle Porträts bleiben verborgen, bis dein Verlauf verfügbar ist. |
| `constellation` `hidden.error` | Saved history is unavailable. | Der gespeicherte Verlauf ist nicht verfügbar. |
| `constellation-curtain` `failed` | The constellation could not open | Das Sternbild konnte nicht geöffnet werden |
| `constellation-curtain` `tryAgain` | Close this view and try again. | Schließ diese Ansicht und versuch es noch mal. |

### Nothing was removed

| Key | English | German |
| --- | --- | --- |
| `progress-page` `marksUnread` | Earned marks are unavailable. Reconnect to load your saved badges and achievements. Nothing has been removed. | Deine Auszeichnungen sind gerade nicht verfügbar. Stell die Verbindung wieder her, um deine gespeicherten Abzeichen und Erfolge zu laden. Es wurde nichts entfernt. |
| `progress-page` `cabinetUnread` | Reconnect to load your badges and achievements. Nothing has been removed. | Stell die Verbindung wieder her, um deine Abzeichen und Erfolge zu laden. Es wurde nichts entfernt. |

`failedTitle` and `progress-status` `failed` above and `previewFailed` say the same of the singer's practice.

### What others see, and who is asked

| Key | English | German |
| --- | --- | --- |
| `legend-room` `notRanked` | Your best {best}%. Not on the board: turn on public boards in Account to be ranked. | Dein Bestwert: {best}⍽%. Nicht auf der Bestenliste: Schalte im Konto „Meinen Namen öffentlich zeigen“ ein, um dort zu stehen. |
| `legend-room` `buttonsNote` | Sing it puts one take on the board; practice is never recorded. | „Singen“ trägt einen Versuch in die Bestenliste ein. Beim Üben wird nie etwas erfasst. |
| `legend-room` `nowOnBoard` | You are on the board now. Tap Sing it to start. | Du bist jetzt bei der Bestenliste dabei. Tippe auf „Singen“, um zu starten. |
| `legend-room` `consentTitle` | Sing it for the board? | Für die Bestenliste singen? |
| `legend-room` `consentBody` | A ranked take puts your display name and score on this Legend's public board, and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, and past podiums hide your name when you do. | Ein Versuch für die Bestenliste setzt den Namen deines Kontos und dein Ergebnis auf die öffentliche Bestenliste dieser Legend-Melodie, und nach ihrem Ende bleiben beide auf ihrem Podium. Du kannst „Meinen Namen öffentlich zeigen“ jederzeit auf der Seite „Konto“ wieder ausschalten, dann verbergen auch frühere Podien deinen Namen. |
| `legend-room` `consentPractice` | Prefer not to? Sing it as practice: nothing is recorded to the board. | Lieber nicht? Sing die Melodie zum Üben: In die Bestenliste wird nichts eingetragen. |
| `legend-room` `consentYes` | Show my name on public boards | Meinen Namen öffentlich zeigen |
| `legend-room` `consentNo` | Practice without ranking | Ohne Wertung üben |
| `legend-room` `nameWithheld` | Name withheld | Name verborgen |
| `legend-room` `practiceStays` | Practice runs stay off the board. | Was du übst, kommt nicht auf die Bestenliste. |
| `leagues` `inviteBody` | Leagues are for registered singers. Practice earns points through the week, and every Monday the top of each league moves up. | Ligen sind für alle mit Konto. Üben bringt die ganze Woche lang Punkte, und jeden Montag steigen in jeder Liga die ersten Plätze auf. |
| `leagues` `registeredOnly` | Leagues are for registered singers. | Ligen sind für alle mit Konto. |
| `run-kinds` `blurb.practice` | Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice. | Freies Singen zu einer Melodie, die du selbst gewählt hast. Gewertet wird nur für dich und nie im Vergleich mit anderen: Wie schwer es war, hast du selbst bestimmt. |
| `run-kinds` `blurb.exercise` | A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time. | Eine der Übungen aus der App. Das Material steht fest, deshalb lassen sich deine Runden über die Zeit miteinander vergleichen. |
| `run-kinds` `blurb.challenge` | A set task with a fixed target. Everyone sings the same thing, so these are ranked. | Eine feste Aufgabe mit einem festen Ziel. Alle singen dasselbe, deshalb gibt es dafür eine Bestenliste. |
| `what-counts` `comparedText` | A leaderboard only means something when everybody sang the same thing. Practice is a melody you chose yourself and an exercise is one you repeated as often as you liked, so neither is comparable between people. They are scored for you, and they still count toward your streak, your badges and your totals. | Eine Bestenliste sagt nur etwas aus, wenn alle dasselbe gesungen haben. Beim Singen hast du die Melodie selbst gewählt, und eine Übung hast du so oft wiederholt, wie du wolltest. Zwischen zwei Personen lässt sich deshalb beides nicht vergleichen. Gewertet wird beides für dich, und beides zählt trotzdem für deine Serie, deine Abzeichen und deine Gesamtzahlen. |
| `what-counts` `publishedText` | Community results are copies of completed runs, and melodies are tunes you shared. Publishing or viewing a result does not add a run to anyone’s practice history. Published results and melodies are counted separately from your run totals. | Die Ergebnisse in der Community sind Kopien beendeter Runden, und die Melodien sind Stücke, die du geteilt hast. Wer ein Ergebnis veröffentlicht oder ansieht, fügt damit keinem Verlauf eine Runde hinzu. Veröffentlichte Ergebnisse und Melodien werden getrennt von deinen Runden gezählt. |
| `progress-share` `intro` | Your real practice evidence is pressed into a Mercury Pitch card. Review every included detail before anything leaves this device. | Aus den echten Daten deiner Übersicht entsteht eine Karte von Mercury Pitch. Prüfe jede Angabe darauf, bevor etwas dieses Gerät verlässt. |
| `progress-share` `handleOff` | Off by default. Your name stays private. | Standardmäßig aus. Dein Name bleibt privat. |
| `progress-share` `delivery` | Opens your share sheet when available; otherwise saves a PNG. | Es öffnet sich das Teilen-Menü, wenn es verfügbar ist. Sonst wird ein PNG gespeichert. |
| `progress-card` `ended.dismissed` | Share sheet closed. Nothing was shared or downloaded. | Teilen-Menü geschlossen. Es wurde nichts geteilt und nichts heruntergeladen. |
| `achievements` `Sharing Voice: line` | Put a melody or a run on the Community board | Teile eine Melodie oder eine Runde in der Community |
| `constellation` `privacy` | Unmatched portraits are not loaded in this view. Your saved Voice Mirror history, not a new guess, decides what is revealed. | Geheime Porträts werden in dieser Ansicht nicht geladen. Was enthüllt wird, entscheidet dein gespeicherter Verlauf aus Voice Mirror, keine neue Vermutung. |

### What is kept, and where

| Key | English | German |
| --- | --- | --- |
| `what-counts` `countedText` | Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, the app and each browser keep a count of their own. Signing in is what joins them up. | Wenn du angemeldet bist, zählen deine Runden für dein ganzes Konto, auf jedem Gerät, auf dem du dich anmeldest. Wenn du abgemeldet bist, zählen die App und jeder Browser für sich. Erst beim Anmelden werden die Zahlen zusammengeführt. |
| `what-counts` `trendText` | The trend line is drawn only from runs that kept note-by-note pitch detail, so it can need a few more runs than the count does. The count is never held back by that: if a run happened, it is in the number. | Die Trendlinie entsteht nur aus Runden, zu denen die Tonhöhe Ton für Ton gespeichert ist. Deshalb braucht sie manchmal ein paar Runden mehr als die Zählung. Die Zählung hält das nie auf: Jede Runde, die du gesungen hast, ist mitgezählt. |
| `progress-record` `keepWithAccount` | Keep progress with an account | Fortschritt mit einem Konto behalten |
| `progress-record` `accountHistory` | Account history | Verlauf deines Kontos |
| `progress-record` `onThisDevice` | On this device | Auf diesem Gerät |
| `progress-record` `accountProgress` | Account progress | Fortschritt in deinem Konto |
| `progress-record` `coverageUnknown` | Progress coverage is unavailable. | Es ist nicht bekannt, welcher Teil deines Fortschritts hier steht. |
| `progress-record` `coverageEarlier` | Earlier records may exist outside the loaded history window. | Außerhalb des geladenen Verlaufs kann es ältere Einträge geben. |
| `progress-record` `weekNotLoaded` | No scored attempt appears in the loaded history for this week. | Im geladenen Verlauf steht zu jener Woche keine gewertete Runde. |
| `progress-record` `pathAtLeast` | At least {count} in loaded account history | Mindestens {count} im geladenen Verlauf deines Kontos |
| `progress-record` `pathsCover.acts-loaded` | Account acts show the minimum found in loaded history; no scored path appears in this 13-week view. | Von den Vorgängen im Konto steht hier, was sich im geladenen Verlauf mindestens findet; einen gewerteten Übungsweg gibt es in diesen 13 Wochen nicht. |
| `progress-record` `pathsCover.both-loaded` | Scored practice paths cover 13 weeks; account acts show the minimum found in loaded history. | Die gewerteten Übungswege umfassen 13 Wochen; von den Vorgängen im Konto steht hier, was sich im geladenen Verlauf mindestens findet. |
| `progress-page` `weekRead` | This week is read from the loaded history only. | Diese Daten stammen nur aus dem geladenen Verlauf. |
| `progress-page` `weekLoaded` | From the loaded history only. | Nur aus dem geladenen Verlauf. |
| `constellation` `matchStory.past` | This portrait remains revealed from an earlier saved Voice Mirror match. | Dieses Porträt bleibt enthüllt, weil Voice Mirror diesen Stimmzwilling schon früher gespeichert hat. |
| `constellation` `olderText.other` | These names are part of your saved history but are not in the current {n}-legend map. | Diese Namen gehören zu deinem gespeicherten Verlauf, stehen aber nicht auf der jetzigen Sternkarte mit {n} berühmten Stimmen. |

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| Key | English | German | The other choice | Why |
| --- | --- | --- | --- | --- |
| `achievements` `Early Bird` | Early Bird | Gold im Mund | `Morgenstunde`, `Früh dran` | A play on the proverb `Morgenstund hat Gold im Mund`, and gold in the mouth is what a singer wants. Without the line under it (before 8 on 5 days) one could take it for a medal. |
| `achievements` `First Note` | First Note | Auftakt | `Erste Runde`, `Erster Ton` | `Erster Ton` is the name of the First Note room (part 1), and this is for the first run of any kind. `Auftakt` is the upbeat of a piece and the start of anything. |
| `achievements` `Season Unbroken` | Season Unbroken | Saison ohne Lücke | `Quartal ohne Pause` | Ninety days. `Quartal` is an accountant's word, and `ohne Pause` praises what the app warns of elsewhere (a voice needs breaks). `Saison` is a team's, or a theatre's. |
| `badges` `Interval Ace` | Interval Ace | Treffsicher | `Intervall-Ass`, `Sprungsicher` | `Treffsicher` is sure to hit, and a note is `getroffen`. It does not say `Intervall`; the line under it does. `Ass` says who somebody is, which the glossary rules out. |
| `badges` `All Star` | All Star | Starbesetzung | `Alles in Bronze` | It is given for all the bronze badges and is itself a gold one, so `Alles in Bronze` under a gold medal would look like a mistake. `Starbesetzung` is a cast of stars. |
| `legend-room` `rankedLit.other` | Ranked take · {lit} of {n} lit | Bestenliste · {lit} von {n} leuchten | `Bestenliste · {lit} von {n} getroffen` | The glossary's words, and the same in `practiceLit` and `lit`. The code picks the form by all the notes of the melody and not by the lit ones, so with one lit note it says `1 von 9 leuchten`, which is wrong: every take passes through it. `getroffen` has one form, and a missed note is `nicht getroffen` already. Better still is the code in section 7. |
| `legend-result` `line.beat-founder` | {score}% on "{title}". The top of the mountain just changed hands. | {score}⍽% bei „{title}“. Auf dem Gipfel gab es gerade einen Wechsel. | `Auf dem Gipfel steht jetzt ein neuer Name.` | "Changed hands" word for word is a trade in German. A `Wechsel an der Spitze` is a sports page's phrase, moved onto the summit. |
| `progress-record` `weekQuiet` | No scored practice recorded in this week. | In jener Woche wurde keine gewertete Runde erfasst. | `An diesen Tagen wurde keine gewertete Runde erfasst.` | The glossary's words, and the same in `weekNotLoaded` and `progress-page` `weekKindsList`. The last of the thirteen weeks is the one that is running, and `in jener Woche` is odd of it. `an diesen Tagen` is right of all thirteen. Section 7 has the code that would tell the two apart. |
| `progress-record` `previousBest` | Previous comparable best | Vergleichbarer Bestwert zuvor | `Früherer vergleichbarer Bestwert` | That takes three lines in a tile of 125 px. `zuvor` after its noun is a little written. The same in `progress-share`. |
| `legend-epithets` `epithet.whitney-houston` | The Voice | The Voice | `Die Stimme` | Germans call her `The Voice`, and Sinatra too, whom the English calls Ol' Blue Eyes. So the two cards of the constellation say the same words. |

And these, with less doubt:

| Key | English | German | The other choice | Why |
| --- | --- | --- | --- | --- |
| `achievements` `Legend Keeper` | Legend Keeper | Legend-Treue | `Immer bei Legend` | The glossary writer's name. Loyalty to Legend, for twenty attempts. |
| `achievements` `Drill Sergeant` | Drill Sergeant | Voller Einsatz | `Übungssache` | The glossary writer's name. `Einsatz` is a soldier's duty, what one puts into it, and a singer's entry, all three. |
| `achievements` `Challenge Streak` | Challenge Streak | Schlag auf Schlag | `Zehn Challenges` | One right after another. The English has ten, not a row of ten, and so has the line under it. |
| `achievements` `Headliner` | Headliner | Ausverkauftes Haus | `Hauptprogramm` (trial) | A `Hauptprogramm` is a television channel's. A sold-out house is what a headliner has. |
| `legend-room` `nowOnBoard` | You are on the board now. Tap Sing it to start. | Du bist jetzt bei der Bestenliste dabei. Tippe auf „Singen“, um zu starten. | `Du stehst jetzt auf der Bestenliste.` | The singer has only agreed to be shown and has no place yet. `dabei` says that much and no more. |
| `legend-room` `merc.beat-founder` | The Founder's mark is yours now. | Der Bestwert von Founder gehört jetzt dir. | `Die Bestmarke von Founder gehört jetzt dir.` | The glossary keeps `Marke` out and has `Bestwert`. |
| `legend-epithets` `epithet.freddie-mercury` | Champion of the mic stand | Der Champion am Mikrofonständer | `Champion am Mikrofonständer` | The article makes it a title. `Champion` is masculine, and so is he. |
| `legend-epithets` `epithet.amy-winehouse` | The beehive & the blues | Die Bienenkorbfrisur und der Blues | `Beehive und Blues` | `Beehive` alone is known to hairdressers. |
| `progress-card` `kicker` | One moment | Ein Moment beim Üben | `Ein Moment` | `Ein Moment` alone is what one says for "just a moment". |
| `progress-share` `badgeTier` | badge tier | Stufe des Abzeichens | `Rang des Abzeichens` | `Stufe` is a degree of the scale in the glossary, and here a step of four. |
| `progress-record` `momentKind.personal-best` | Comparable best | Bestwert | `Vergleichbarer Bestwert` | 23 characters of 20. Measured, it takes 152.8 px, and with the weeks beside it 262.9 of the 266 px of the row, before the figures get their even width: nothing would be left, and the weeks would break. The title under the chip says `im direkten Vergleich`. Spanish has `Mejor marca`. |
| `progress-record` `rhythmWeeks.other` | {n} active weeks in view. | {n} von 13 Wochen aktiv. | `{n} aktive Wochen zu sehen.` | The view is always thirteen weeks (`periodOption`), so the line says of how many. |
| `progress-record` `voiceTwinTitle` | Your latest voiceprint overlaps with {singer}. | Dein neuester Stimmabdruck überschneidet sich mit dem Stimmumfang von {singer}. | `Dein neuester Stimmabdruck ähnelt dem von {singer}.` | A voiceprint cannot overlap with a person in German: what overlaps is the range. |
| `progress-record` `momentCompleted` | You completed {name}. | Du hast „{name}“ zu Ende gesungen. | `Du hast „{name}“ geschafft.` | `geschafft` is for what has a goal, a challenge or a Legend. |
| `constellation` `olderEyebrow` | Saved beyond this edition | Nicht mehr in dieser Ausgabe | `Gespeichert aus früheren Ausgaben` | The heading right under it is `Stimmzwillinge aus früheren Ausgaben`, and would say the same words again. |
| `constellation` `state.loading` | Checking history | Verlauf lädt⍽… | `Verlauf wird geprüft⍽…` (too long for the pill) | The glossary's own shorter form. |
| `constellation` `galleryEyebrow` | The public legend gallery | Die öffentliche Porträtgalerie | `Die öffentliche Galerie der berühmten Stimmen` | Two lines of small capitals over a heading (383.7 px of 310). |

The names of the 59 achievements and the 19 badges are the part of my list where another German would choose differently most often. `trial24.tsv` in the
glossary writer's folder has a second set of them; I took a name from it where it says what was done in at most 18 characters.

## 4. Budgets raised

| File | Key | From | To | Text | Its width | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `apps/mercurypitch/src/shell/progress/progress-page.messages.ts` | `voice` | 10 | 12 | Deine Stimme | 103.6 px (Inter 600, 13 px, capitals) | 312 px for the heading and the line across from it, less a gap of 8 px. The longest line across, `Kein Stimmabdruck gespeichert`, is 198.6 px: 1.8 px are left |

It is the one your message names. Nothing else needed one.

### Close, but inside

Measured in the app's font at 390 px. The figures of the page are a little wider than here, so two pixels a digit are to be left.

| Key | Text | Width | Slot |
| --- | --- | --- | --- |
| `progress-page` `voice` with `progress-record` `voiceNone` | Deine Stimme, Kein Stimmabdruck gespeichert | 310.2 px with the gap | 312 px |
| `legend-room` `back` | Zurück zu Legend | 139.5 px | 142 px (the English is 148.2) |
| `constellation-curtain` `opening`, its first line | Sternbild der Stimmen | 173.3 px | 176 px; the card grows |
| `constellation` `hidden.unmatched`, its second line | Mirror diesen Zwilling findet. | 142.3 px | 146 px; the card grows |
| the notice of a badge (`unlocks` `one.badge` with the longest name) | Neues Abzeichen: Bewegliche Stimme | 259.8 px | 265 px in a room |
| `progress-record` `mapVoiceAgain` | Meine Stimme neu messen | 195.0 px | 208 px, a row of the page |
| `progress-share` `previewAgain` | Vorschau noch mal laden | 190.8 px | 204.6 px |
| `progress-share` `send.downloaded` | Noch mal herunterladen | 137.1 px | 153.3 px |
| `legend-room` `rankedLit` | Bestenliste · 12 von 12 leuchten | 195.3 px | 216 px (four digits: 8 px more on the page) |
| `leagues` `points` | 12.345 Punkte | 93.6 px | 100 px (five digits: 10 px more on the page, so from 10.000 points on the name beside it gives way) |

## 5. The glossary

### Rows I think are wrong, or that disagree

I followed the first three, as the brief asks. If you agree with me, the other words are ready.

- **The 13-week view, `in jener Woche` (section 4.3).** Right of twelve of the thirteen weeks; the last one is running, and its sheet says `in jener Woche` of today. My words for all
  thirteen would be: `weekKindsList` `Arten von Runden an diesen Tagen`, `weekQuiet` `An diesen Tagen wurde keine gewertete Runde erfasst.`, `weekNotLoaded` `Im geladenen Verlauf steht zu
  diesen Tagen keine gewertete Runde.` `weekRead` avoids the week already: `Diese Daten stammen nur aus dem geladenen Verlauf.`
- **`Bestenliste · 12 von 14 leuchten` (sections 4.3 and 4.2, `1 von 9 leuchtet`).** The two rows cannot both be kept: the code asks for the form by the total, so one lit note reads `1 von 9 leuchten`
  (section 7). Without the code, `getroffen` would be right at every count: 33 of 37 characters, 198.7 of 216 px, in `rankedLit`, `practiceLit` and `lit`.
- **A count of sessions, `50-mal geübt` (section 4.2).** It reads well in `10 Notes`, `50 Sessions` and `Century`. It has no form for `scored sessions` (`progress-coverage`: `Latest 50 of 120 scored
  sessions`), where the count needs a noun. There I wrote `gewertete Runden`, the glossary's own word for a scored attempt.
- **Not ranked, `Ohne Wertung` (section 4.3).** Right of a take at Legend, which is what the row speaks of. In `what-counts` it stands over a kind of run that is scored (`Gewertet wird nur für dich`), and
  would say the opposite. There it is `Ohne Bestenliste`, beside `Mit Bestenliste`.

### Rows I propose

| English | German | Where |
| --- | --- | --- |
| to complete, to finish | a run is `beendet`, said to the singer `zu Ende gesungen`; a challenge, a Legend and a week of the Ascent are `geschafft` (they have a goal, and only the ones that reached it are counted); a playlist is `durchgesungen` | `achievements`, `badges`, `progress-record` |
| a scored session, in a count | `die gewertete Runde`: `Die neuesten 50 von 120 gewerteten Runden` | `progress-coverage` |
| Ranked, Not ranked (a kind of run) | `Mit Bestenliste`, `Ohne Bestenliste` | `what-counts` |
| earned (a milestone) | `erreicht`: `Erreichte Meilensteine`. `Erhalten` stays for a badge, an achievement and a trophy | `progress-page`, `progress-share` |
| on the board now (said when one has agreed to be shown) | `bei der Bestenliste dabei` | `legend-room` |
| to place first | `den ersten Platz belegen` | `badges` |
| a feat (a melody outside one's own range) | `ein Kunststück` | `legend-room` |
| a performance (Karaoke); a stem separation, in a count | `der Auftritt`; `der getrennte Song` | `progress-record` |
| overlaps (a range with another) | `überschneidet sich mit` | `constellation`, `progress-record` |
| composite score | `das Gesamtergebnis` | `progress-record` |
| the map (of the constellation) | `die Sternkarte`. `Karte` alone is a card | `constellation` |
| an edition (of the constellation) | `die Ausgabe` | `constellation` |
| kept hidden (a portrait) | `bleibt verborgen` | `constellation` |
| a frame (a share card's shape); its preview | `das Format`; `die Vorschau` | `progress-share` |

## 6. One English text, two German ones

### Inside my files

| English | German | Why |
| --- | --- | --- |
| Practice | `Singen` (`run-kinds`), `Üben` (`legend-room` `practice`), `Übung` (`legend-room` `practiceTake`) | a kind of run beside `Übung`; a button; what stands over a take, opposite `Bestenliste` |
| Not ranked | `Ohne Wertung` (`legend-room`), `Ohne Bestenliste` (`what-counts`) | a take that leaves no score; a kind of run that is scored, right over `Gewertet wird nur für dich` |
| History unavailable | `Verlauf nicht verfügbar`, `Nicht verfügbar` (`constellation`) | 19 characters on the pill |
| {n} new badges | `{n} neue Abzeichen`, `{n} Abzeichen` (`unlocks`) | alone; beside the achievements, where `neu` stands last for both |
| {n} active days | `{n} aktive Tage`, `{n} aktiven Tagen` (`progress-record`) | after `an` |
| Maintain a 7-day practice streak; Reach a 14-day practice streak | `7 Tage in Folge geübt`, `Übe 7 Tage in Folge` (`badges`) | what was done, under the badge; how to get it, beside the lock |
| {n} points | with a no-break space in `leagues`, without in `progress-record` | the league's row may not break there |

The other pairs in `side.md` are the two forms of a plural, which the English writes alike.

### Between my files and parts 1 to 4

I compared every English text of mine with theirs. What a singer could notice:

| English | Mine | Theirs |
| --- | --- | --- |
| Download again | `Noch mal herunterladen` (`progress-share`: the button beside it is `Vorschau noch mal laden`, which loads the preview) | part 4: `Noch mal laden` (16 characters) |
| First Note; Warmed Up | `Auftakt`; `In Schwung` (achievements) | parts 1 and 2, the room: `Erster Ton`; part 2: `Eingesungen` |
| {n} pts | `{n} Pkt.` (8 characters) | part 4: `{n} Punkte` |
| Practice | see above; as a kind of run `Singen`, which is the glossary's | parts 1 and 4 `Üben` (a tab, a view); part 3 `Übungsrunde` and `beim Üben` (a drill's run beside a rated one) |
| All | `Alle` (kinds of run) | part 3: `Gesamt` (a span of time); part 4: `Alle`, as mine |
| Closed | `Beendet` (a Legend) | part 3: `Mikrofon geschlossen` |
| Sing it | `Singen` (13 characters) | part 4: `Sing den Song` |

## 7. English messages that German cannot say well as they are cut

- **`legend-room` `lit`, `rankedLit`, `practiceLit` count the wrong number, and it shows.** The plural goes by `{n}`, all the notes of the melody, and the German verb belongs to `{lit}`. So the chip over the
  stage says `1 von 9 leuchten` from the first lit note to the second, in every take, and the result and the line for screen readers say it of a take with one lit note. It should be `1 von 9 leuchtet`.
  To mend it, the count goes by the lit notes and the total comes as a placeholder: `litLine` in `apps/mercurypitch/src/shell/legend/legend-lines.ts` (line 138) and `LegendTakeView.tsx` (lines 86 and 87).
  The Spanish has to change with it: its `nota` and `notas` go by the total today, and would then need `notas` in every form.
- **A week in its own sheet** (`progress-page` `weekKindsList`, `weekRead`; `progress-record` `weekQuiet`, `weekNotLoaded`). English says "this week" of the week on the sheet; in German
  `diese Woche` is the one that is running. A `select` with `running` and `past`, by whether the week is the last of the thirteen (`buildWeeks` in `src/features/progress/progress-view-model.ts`, line 595, and `ProgressRhythm.tsx`, lines 95
  and 124), would allow `diese Woche` of the running one and `in jener Woche` of the rest. Today all thirteen say `in jener Woche`.
- **`progress-record` `momentReason` `challenge` and `challenge-traced`** speak of "the latest recorded challenge or Legend Attempt". The two have different genders, so German says the participle twice (`die zuletzt erfasste
  Challenge oder der zuletzt erfasste Legend-Versuch`). The model knows which it is (`sourceOf(challengeRecord)` in `src/features/progress/model.ts`, line 996, as `challengeLine` uses it): two cases more would say one thing.
- **Figures of four digits**, as part 4 says: `leagues` `points`, the counts of `progress-record` and `legend-room` `sang` go through the code's figures, which German groups from four (`1.240`).
  In the lines I write by hand the numbers are words (`Triff tausend Töne`, `Triff zehntausend Töne`), and beside them the cabinet draws `640 / 1.000` today (`src/features/progress/cabinet-view.ts`, line 135) where the glossary wants `640 / 1000`.
- **Sentences that stand together and must stay so.** The `neu` of `unlocks` `mixedAchievements` is for the badges before it too (`1 Abzeichen und 2 Erfolge neu`), so `mixed` must keep their order and
  `mixedAchievements` cannot stand alone. `progress-record` `daysCounted` and `achievementsOf` are in the dative for `attemptsAcross`, `cabinetEarned` and `cabinetEarnedUnderWay`.
- **`progress-record` `pathAct`** is a heading and ends a sentence in `pathLastAct` as well. Both are written noun first (`Playlists erstellt`), so that they agree.

### Not German, but seen on the way

- **As the repository stands, nobody can earn `Full Set` ("Earn 20 badges").** `src/db/seed-data.json` defines 19 badges, the migration `0015_grant_rows_unique.sql` allows each singer one of each, and the engine
  counts those rows (`badgesEarned`, `src/db/services/badge-grant-engine.ts`). In German it reads `Sammle 20 Abzeichen`, as the English does. I did not look at a database.
- **Four English names promise something else than their line asks for**: `10 Notes` counts ten runs, `Double Session` three runs in a day, `Two Days Running` two days that need not follow each other, and
  `Challenge Streak` ten challenges without a streak. The German names go by the line: `10-mal geübt`, `Drei an einem Tag`, `Zwei Tage dabei`, `Schlag auf Schlag`.

## 8. The eight open questions: every key where their word stands

| Question | Keys |
| --- | --- |
| 1. `B` and `H` | No text of mine says it. Notes by name come into `legend-room` `notesOn`, `notesFromTo`, `poster`, `startsOn`, `missedOne`, `missedNote`; `progress-page` `range`, `rangeKeys`; `progress-moment` `voiceRange`; `constellation` `bandRange`, `rangeStory` |
| 2. `Zuhause-Ton` | none |
| 3. `Feingehör` | none |
| 4. `Einstieg`, `Mittel`, `Profi` | none |
| 5. `Durchgang` | none. A take at Legend is a `Versuch` by the glossary, whatever the answer |
| 6. `Fortschritt` | **The page by its name**, which changes with the tab: `progress-page` `failedText`; `progress-status` `failed`. The word in a sentence or on a button, which can stay: `progress-page` `share`, `period`, `emptyTitle`, `whatCountsAsProgress`, `failedTitle`; `progress-record` `accountProgress`, `coverageUnknown`, `keepWithAccount`; `progress-share` `studio`, `close`; `progress-card` `picture`, `shareTitle` |
| 7. Leap's three songs | none |
| 8. `Kraftfeld` | none |

## What I did not do

Nobody has seen these lines on a screen. The widths are measured in the app's font, slot by slot, in Chromium. What wants a walk first: the Progress page at 390 and 360 px with a voiceprint and without one (`Deine Stimme` and
the line across from it); a moment's tiles and the share card at its longest labels; the Legend room's chip during a ranked take, and its button back; the notice of a new badge in a room; the constellation's
curtain, its cards at 360 px and the details of a portrait.

I did not run `pnpm check`, which `CLAUDE.md` asks for after a change: your message rules out a type check of the whole repository. It is still to be run where the parts come together.

No permission was denied, and nothing kept me from finishing.
