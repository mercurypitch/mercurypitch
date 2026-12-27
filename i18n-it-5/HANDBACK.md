# Italian, part 5 of 5: Progress, the Leagues, Legend, badges and achievements, the share card, the voice constellation

All 21 files of the list are written, loaded and committed on `feat/native-v1-i18n-it-5`, in the worktree `/home/user/wt/i18n-it-5`. I pushed nothing and opened no pull request. In every Italian text below, `⍽` stands for a no-break space (U+00A0).

Nobody has seen these lines on a screen. The widths are measured slot by slot in Chromium, in the app's own fonts. What wants a walk first, all at 320 px:

- the share sheet's row `DATI NON MODIFICABILI` with `DA CONTROLLARE` (279.3 of 280 px),
- the Legend room's three tiles, where `il tuo record` takes two rows (74.2 of 66 px),
- the shelf of badges, whose tile has 118 px,
- the constellation page: its eyebrow in capitals, its two big headings, a card that is still hidden,
- the league's card, `7º posto su 14 questa settimana, 1 punto`.

## 1. The commit, the numbers, the two tests

The last commit is `aeaf9ef36`. 21 surfaces, 978 texts (with the forms that only Italian has). Author and committer of all six commits are aetheris007, with no trailer. The working tree is clean.

| Commit | |
| --- | --- |
| `2711d19d6` | feat(i18n): Progress and the share card in Italian (9 catalogs) |
| `10fe746e0` | feat(i18n): The leagues and the Legend room in Italian (6) |
| `9bcaa63dd` | feat(i18n): Badges and achievements in Italian (3) |
| `8a4f2a50c` | feat(i18n): The voice constellation in Italian (3) |
| `4d5503c4a` | feat(i18n): Progress, the leagues, Legend and the constellation load their Italian: the 21 loaders, four limits, and what a second reading changed |
| `aeaf9ef36` | fix(i18n): The last words of thirteen Italian lines stand together |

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

In the English modules nothing changed but the loader line in each of the 21, four limits and the note over them.

## 2. What is shown to others, kept, limited in time or counted

This part has no line about money or a subscription, and no line that deletes anything. All of these say what the English says, to the letter. Where the English is not true of what the code does, section 8 says so.

### Shown to others, sent or shared

| Key | English | Italian |
| --- | --- | --- |
| `legend-room` `buttonsNote` | Sing it puts one take on the board; practice is never recorded. | “Cantala” porta un tentativo in classifica. Con “Allenamento” non viene mai conservato⍽nulla. |
| `legend-room` `consentTitle` | Sing it for the board? | Cantarla per la⍽classifica? |
| `legend-room` `consentBody` | A ranked take puts your display name and score on this Legend's public board, and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, and past podiums hide your name when you do. | Un tentativo per la classifica mostra il nome del tuo account e il tuo punteggio nella classifica pubblica di questa melodia Legend, e li conserva sul suo podio dopo la chiusura. Puoi disattivare di nuovo “Mostra il mio nome in pubblico” in qualsiasi momento nella pagina Account: allora anche i podi passati nascondono il tuo⍽nome. |
| `legend-room` `consentPractice` | Prefer not to? Sing it as practice: nothing is recorded to the board. | Preferisci di no? Cantala per allenarti: in classifica non viene inserito⍽nulla. |
| `legend-room` `consentYes` | Show my name on public boards | Mostra il mio nome in⍽pubblico |
| `legend-room` `consentNo` | Practice without ranking | Esercitati fuori classifica |
| `legend-room` `consentFailed` | Could not save that. Try again. | La scelta non è stata⍽salvata. Riprova. |
| `legend-room` `practiceStays` | Practice runs stay off the board. | L’allenamento resta fuori⍽classifica. |
| `legend-room` `notRanked` | Your best {best}%. Not on the board: turn on public boards in Account to be ranked. | Il tuo record: {best}%. Non è in classifica. Per entrarci, attiva “Mostra il mio nome in pubblico” nella pagina⍽Account. |
| `legend-room` `nowOnBoard` | You have joined the board. Tap Sing it to start. | Partecipi alla classifica. Tocca “Cantala” per⍽iniziare. |
| `legend-room` `notSignedIn` | Sign in to post Legend scores: this take was not recorded. | Accedi per pubblicare i tuoi punteggi su Legend: questo tentativo non è stato⍽conservato. |
| `legend-room` `notPosted` | Your score was not posted. Try the line again when you are ready. | Il tuo punteggio non è stato pubblicato. Canta di nuovo la melodia quando⍽vuoi. |
| `legend-room` `state.practice` | Not ranked | Fuori classifica |
| `legend-room` `state.saving` | Saving | Invio del punteggio… |
| `legend-room` `state.posted` | Posted | Punteggio pubblicato |
| `legend-room` `state.failed` | Not posted | Punteggio non pubblicato |
| `legend-room` `savingTake` | Saving your take | Invio del tuo tentativo |
| `legend-room` `savingLast` | Saving your last take | Invio del tuo ultimo tentativo |
| `legend-room` `nameWithheld` | Name withheld | Nome nascosto |
| `progress-share` `intro` | Your real practice evidence is pressed into a Mercury Pitch card. Review every included detail before anything leaves this device. | I dati veri delle tue sessioni diventano una scheda Mercury⍽Pitch. Controlla ogni dettaglio della scheda prima che qualcosa lasci questo⍽dispositivo. |
| `progress-share` `evidence` | Immutable evidence | Dati non modificabili |
| `progress-share` `handle` | Add my handle | Aggiungi il mio nome utente |
| `progress-share` `handleOff` | Off by default. Your name stays private. | Disattivato finché non lo attivi tu. Il tuo nome resta⍽privato. |
| `progress-share` `delivery` | Opens your share sheet when available; otherwise saves a PNG. | Si apre il menu di condivisione, se c’è. Altrimenti la scheda viene salvata come⍽PNG. |
| `progress-card` `ended.shared` | Progress card shared. | Scheda condivisa. |
| `progress-card` `ended.downloaded` | Progress card downloaded. | Scheda scaricata. |
| `progress-card` `ended.dismissed` | Share sheet closed. Nothing was shared or downloaded. | Menu di condivisione chiuso. Non è stato condiviso né scaricato⍽nulla. |
| `progress-card` `ended.failed` | The progress card could not be exported. Please try again. | La scheda non è stata esportata.⍽Riprova. |
| `achievements` `Sharing Voice: line` | Put a melody or a run on the Community board | Condividi una melodia o una sessione nella⍽Community |
| `what-counts` `publishedText` | Community results are copies of completed runs, and melodies are tunes you shared. Publishing or viewing a result does not add a run to anyone’s practice history. Published results and melodies are counted separately from your run totals. | I risultati della Community sono copie di sessioni completate, e le melodie sono quelle che hai condiviso. Pubblicare o guardare un risultato non aggiunge sessioni alla cronologia di nessuno. I risultati e le melodie pubblicati si contano a parte, fuori dai totali delle tue⍽sessioni. |

### Kept, not lost, on the server or in the account

| Key | English | Italian |
| --- | --- | --- |
| `progress-status` `failed` | Progress could not load. Your saved practice is unchanged. | La pagina Progressi non si è caricata. Le sessioni conservate non sono⍽cambiate. |
| `progress-status` `partial` | {what}. The available record is still shown. | {what}. Quello che si è caricato resta⍽visibile. |
| `progress-page` `failedTitle` | Your saved record is still where you left it. | I tuoi progressi sono ancora⍽qui. |
| `progress-page` `marksUnread` | Earned marks are unavailable. Reconnect to load your saved badges and achievements. Nothing has been removed. | I tuoi riconoscimenti non sono disponibili. Torna online per caricare i badge e gli obiettivi conservati. Non è stato eliminato⍽nulla. |
| `progress-page` `cabinetUnread` | Reconnect to load your badges and achievements. Nothing has been removed. | Torna online per caricare i tuoi badge e i tuoi obiettivi. Non è stato eliminato⍽nulla. |
| `progress-page` `weekRead` | This week is read from the loaded history only. | Questi dati vengono solo dalla cronologia⍽caricata. |
| `progress-share` `previewFailed` | The card preview could not be prepared. Your practice data is unchanged. | L’anteprima della scheda non si è caricata. Le sessioni conservate non sono⍽cambiate. |
| `progress-record` `coverageEarlier` | Earlier records may exist outside the loaded history window. | Possono esserci sessioni precedenti, fuori dalla cronologia⍽caricata. |
| `progress-record` `keepWithAccount` | Keep progress with an account | Conserva i miei progressi con un⍽account |
| `leagues` `inviteBody` | Leagues are for registered singers. Practice earns points through the week, and every Monday the top of each league moves up. | Per le leghe serve un account. La pratica dà punti per tutta la settimana e, ogni lunedì, i primi posti di ogni lega fanno salire di un⍽gradino. |
| `leagues` `registeredOnly` | Leagues are for registered singers. | Per le leghe serve un⍽account. |
| `leagues` `unavailable` | Leagues are not on this server yet. | Le leghe non sono ancora su questo⍽server. |
| `leagues` `failedRest` | Check the connection and try again. | Controlla la connessione e⍽riprova. |
| `constellation` `waitingText.loading` | Your revealed portraits will appear when this account’s history is ready. | I ritratti che hai svelato compariranno quando la cronologia di questo account sarà⍽pronta. |
| `constellation` `waitingText.error` | No portrait is revealed while saved history cannot be verified. | Nessun ritratto si svela finché la cronologia non si può⍽verificare. |
| `constellation` `failedText` | The full map is still here, with every portrait kept hidden until your history is available. | La costellazione è ancora qui, tutta intera. Ogni ritratto resta nascosto finché la tua cronologia non sarà⍽disponibile. |
| `constellation` `privacy` | Unmatched portraits are not loaded in this view. Your saved Voice Mirror history, not a new guess, decides what is revealed. | I ritratti misteriosi non vengono caricati in questa pagina. A decidere che cosa si svela è la tua cronologia di Voice⍽Mirror, non una nuova⍽ipotesi. |

### Limits of time

| Key | English | Italian |
| --- | --- | --- |
| `legend-room` `takesStillCount` | Closing: takes still count for a little longer | In chiusura: i tentativi contano ancora, ma per⍽poco |
| `legend-card` `endsIn` | Ends in {time} | Finisce tra {time} |
| `legend-card` `closing` | Closing | In chiusura |
| `leagues` `nextCut` | The next cut is in {time} | Prossima chiusura tra {time} |

### How points, places and runs are counted

| Key | English | Italian |
| --- | --- | --- |
| `what-counts` `countedText` | Signed in, your runs are counted across your whole account, on every device you sign in on. Signed out, the app and each browser keep a count of their own. Signing in is what joins them up. | Con un account collegato, le tue sessioni si sommano in tutto l’account, su ogni dispositivo da cui accedi. Senza un account collegato, l’app e ogni browser tengono ognuno il proprio conto. Con l’accesso, il conto è uno⍽solo. |
| `what-counts` `comparedText` | A leaderboard only means something when everybody sang the same thing. Practice is a melody you chose yourself and an exercise is one you repeated as often as you liked, so neither is comparable between people. They are scored for you, and they still count toward your streak, your badges and your totals. | Una classifica ha senso solo se tutti hanno cantato la stessa cosa. Nel canto libero la melodia la scegli tu, e un esercizio lo ripeti quante volte vuoi: né l’uno né l’altro permette di confrontare due persone. Qui il punteggio è per te, e queste sessioni contano comunque per la tua serie, i tuoi badge e i tuoi⍽totali. |
| `what-counts` `trendText` | The trend line is drawn only from runs that kept note-by-note pitch detail, so it can need a few more runs than the count does. The count is never held back by that: if a run happened, it is in the number. | La linea dell’andamento si disegna solo con le sessioni che hanno conservato la tua intonazione nota per nota, quindi può servire qualche sessione in più. Il numero delle sessioni, invece, non aspetta: se una sessione c’è stata, è⍽contata. |
| `run-kinds` `blurb.practice` | Free singing over a melody you picked yourself. Scored for you, never ranked against anyone: the difficulty was your choice. | Canto libero su una melodia scelta da te. Il punteggio è per te e non va mai in classifica: la difficoltà la scegli⍽tu. |
| `run-kinds` `blurb.exercise` | A drill from the exercise library. Fixed material, so your own runs are comparable with each other over time. | Un esercizio dell’app, dal contenuto fisso: così puoi confrontare tra loro le tue sessioni nel⍽tempo. |
| `run-kinds` `blurb.challenge` | A set task with a fixed target. Everyone sings the same thing, so these are ranked. | Un compito preciso, con un punteggio fisso da raggiungere. Tutti cantano la stessa cosa, quindi c’è una⍽classifica. |
| `run-kinds` `blurb.weekly` | Sing the Legend, one melody that everyone shares. Ranked, and the board starts over with each new Legend. | Una melodia Legend, la stessa per tutti. C’è una classifica, che riparte da zero a ogni nuova⍽melodia. |
| `leagues` `topMove.other` | The top {n} with points move up a rung. | Con almeno un punto, i primi {n}⍽posti fanno salire di un⍽gradino. |
| `leagues` `topMove.one` | (a form English does not have) | {n}⍽posto fa salire di un gradino: il primo, con almeno un⍽punto. |
| `leagues` `topMove.many` | (a form English does not have) | Con almeno un punto, i primi {n}⍽di posti fanno salire di un⍽gradino. |
| `leagues` `topMoveTo.other` | The top {n} with points move up to {rung}. | Con almeno un punto, i primi {n}⍽posti fanno salire in⍽{rung}. |
| `leagues` `topMoveTo.one` | (a form English does not have) | {n}⍽posto fa salire in {rung}: il primo, con almeno un⍽punto. |
| `leagues` `topMoveTo.many` | (a form English does not have) | Con almeno un punto, i primi {n}⍽di posti fanno salire in⍽{rung}. |
| `leagues` `bottomDrop.other` | The bottom {n} drop a rung. | Gli ultimi {n}⍽posti fanno scendere di un⍽gradino. |
| `leagues` `bottomDrop.one` | (a form English does not have) | {n}⍽posto fa scendere di un gradino:⍽l’ultimo. |
| `leagues` `bottomDrop.many` | (a form English does not have) | Gli ultimi {n}⍽di posti fanno scendere di un⍽gradino. |
| `leagues` `bottomDropTo.other` | The bottom {n} drop to {rung}. | Gli ultimi {n}⍽posti fanno scendere in⍽{rung}. |
| `leagues` `bottomDropTo.one` | (a form English does not have) | {n}⍽posto fa scendere in {rung}:⍽l’ultimo. |
| `leagues` `bottomDropTo.many` | (a form English does not have) | Gli ultimi {n}⍽di posti fanno scendere in⍽{rung}. |
| `leagues` `highest` | The highest rung there is: hold it. | È il gradino più alto:⍽restaci. |
| `leagues` `nobodyDrops` | Nobody drops from this rung. | Nessuno scende da questo⍽gradino. |
| `leagues` `nobodyMovesUp` | Nobody moves up to this rung | Nessuno sale su questo⍽gradino |
| `legend-room` `asks` | The Legend asks for {target}%. | Punteggio richiesto: {target}%. |
| `legend-room` `asksReached` | The Legend asks for {target}%, and you reached it. | Punteggio richiesto: {target}%, e l’hai⍽raggiunto. |
| `legend-room` `range.above` | This Legend is written above your {voice} range, a feat for another voice. Sing it anyway if you like: it is scored as written. | Questa melodia è scritta sopra la tua estensione ({voice}): è un’impresa per un’altra voce. Se vuoi, cantala lo stesso. Il punteggio si calcola sulle note⍽scritte. |
| `legend-room` `range.below` | This Legend is written below your {voice} range, a feat for another voice. Sing it anyway if you like: it is scored as written. | Questa melodia è scritta sotto la tua estensione ({voice}): è un’impresa per un’altra voce. Se vuoi, cantala lo stesso. Il punteggio si calcola sulle note⍽scritte. |
| `legend-result` `line.beat-founder` | {score}% on "{title}". The top of the mountain just changed hands. | {score}% su “{title}”. La vetta non è più di⍽Founder. |
| `legend-result` `line.completed` | {score}% on "{title}" (target was {target}%). That run is on the board. | {score}% su “{title}” (punteggio richiesto: {target}%). Questo tentativo è in⍽classifica. |
| `legend-result` `line.attempted` | You reached {score}%. The Legend asks for {target}%. Every run trains the climb. | Il tuo punteggio è {score}%, quello richiesto è {target}%. Ogni tentativo ti fa⍽migliorare. |

### What earns a badge

`line` is said once it is earned, `how` before.

| Name in English | Italian | Which line | English | Italian |
| --- | --- | --- | --- | --- |
| First Victory | Prima vittoria | `line` | Complete a basics challenge | Una sfida di base⍽superata |
| First Victory | Prima vittoria | `how` | Complete any basics challenge | Supera una sfida di base⍽qualsiasi |
| High & Mighty | A testa alta | `line` | Complete a high note challenge | Una sfida superata sulle note⍽acute |
| High & Mighty | A testa alta | `how` | Complete any high note challenge | Supera una sfida qualsiasi sulle note⍽acute |
| Bass Foundation | Fondamenta solide | `line` | Complete a low note challenge | Una sfida superata sulle note⍽gravi |
| Bass Foundation | Fondamenta solide | `how` | Complete any low note challenge | Supera una sfida qualsiasi sulle note⍽gravi |
| Speed Demon | A tutta velocità | `line` | Complete a speed challenge | Una sfida di velocità⍽superata |
| Speed Demon | A tutta velocità | `how` | Complete any speed challenge | Supera una sfida di velocità⍽qualsiasi |
| Perfect Start | Subito centro | `line` | Complete a perfect pitch challenge | Una sfida di intonazione superata |
| Perfect Start | Subito centro | `how` | Complete any perfect pitch challenge | Supera una sfida di intonazione qualsiasi |
| Scale Scholar | Su larga scala | `line` | Complete a scale challenge | Una sfida di scale⍽superata |
| Scale Scholar | Su larga scala | `how` | Complete any scale challenge | Supera una sfida di scale⍽qualsiasi |
| Interval Ace | La giusta distanza | `line` | Complete an interval challenge | Una sfida di intervalli⍽superata |
| Interval Ace | La giusta distanza | `how` | Complete any interval challenge | Supera una sfida di intervalli⍽qualsiasi |
| Harmony Builder | Accordo perfetto | `line` | Complete a harmony challenge | Una sfida di armonia⍽superata |
| Harmony Builder | Accordo perfetto | `how` | Complete any harmony challenge | Supera una sfida di armonia⍽qualsiasi |
| Agile Voice | Voce agile | `line` | Complete an agility challenge | Una sfida di agilità⍽superata |
| Agile Voice | Voce agile | `how` | Complete any agility challenge | Supera una sfida di agilità⍽qualsiasi |
| Full Spectrum | Gravi e acuti | `line` | Complete a range challenge | Una sfida di estensione superata |
| Full Spectrum | Gravi e acuti | `how` | Complete any range challenge | Supera una sfida di estensione⍽qualsiasi |
| Dynamic Control | Piano e forte | `line` | Complete a dynamics challenge | Una sfida di dinamica⍽superata |
| Dynamic Control | Piano e forte | `how` | Complete any dynamics challenge | Supera una sfida di dinamica⍽qualsiasi |
| Echo Artist | Botta e risposta | `line` | Complete a call & response challenge | Una sfida di domanda e risposta⍽superata |
| Echo Artist | Botta e risposta | `how` | Complete any call & response challenge | Supera una sfida di domanda e risposta⍽qualsiasi |
| First Steps | Primi passi | `line` | Complete your first challenge | La tua prima sfida⍽superata |
| First Steps | Primi passi | `how` | Complete 1 challenge | Supera 1⍽sfida |
| On Fire | Il sacro fuoco | `line` | Maintain a 7-day practice streak | 7⍽giorni di pratica di⍽fila |
| On Fire | Il sacro fuoco | `how` | Maintain a 7-day practice streak | Esercitati per 7⍽giorni di⍽fila |
| Streak Master | Senza sosta | `line` | Reach a 14-day practice streak | 14⍽giorni di pratica di⍽fila |
| Streak Master | Senza sosta | `how` | Reach a 14-day practice streak | Esercitati per 14⍽giorni di⍽fila |
| All Star | Pioggia di stelle | `line` | Every bronze practice badge earned | Tutti i badge di bronzo ottenuti, tranne quello di⍽Legend |
| All Star | Pioggia di stelle | `how` | Complete all bronze practice badges | Ottieni tutti i badge di bronzo, tranne quello di⍽Legend |
| First Voice | Voce d’oro | `line` | Finish first on a Legend challenge board | Primo posto nella classifica di una melodia⍽Legend |
| First Voice | Voce d’oro | `how` | Place first when a Legend challenge closes | Arriva al primo posto alla chiusura della classifica di una melodia⍽Legend |
| Second Voice | Voce d’argento | `line` | Finish second on a Legend challenge board | Secondo posto nella classifica di una melodia⍽Legend |
| Second Voice | Voce d’argento | `how` | Place second when a Legend challenge closes | Arriva al secondo posto alla chiusura della classifica di una melodia⍽Legend |
| Third Voice | Voce di bronzo | `line` | Finish third on a Legend challenge board | Terzo posto nella classifica di una melodia⍽Legend |
| Third Voice | Voce di bronzo | `how` | Place third when a Legend challenge closes | Arriva al terzo posto alla chiusura della classifica di una melodia⍽Legend |

### What earns an achievement

`Sharing Voice` stands in the first table.

| Name in English | Italian | Which line | English | Italian |
| --- | --- | --- | --- | --- |
| First Note | Su il sipario | `line` | Finish your very first practice run | Completa la tua prima⍽sessione |
| Warmed Up | Motori caldi | `line` | Finish 3 practice runs | Completa 3⍽sessioni |
| Two Days Running | E sono due | `line` | Practice on 2 different days | Esercitati in 2⍽giorni⍽diversi |
| Drill Sergeant | Prime scale | `line` | Finish your first exercise drill | Completa il tuo primo⍽esercizio |
| Challenger | Sfida accettata | `line` | Finish your first challenge | Supera la tua prima⍽sfida |
| Legend Attempt | Tentativo Legend | `line` | Take on a Legend once | Fai un tentativo⍽Legend |
| Voice Print | Impronta vocale | `line` | Measure your voice once | Misura la tua voce una⍽volta |
| Composer | Prima melodia | `line` | Write your first melody | Componi la tua prima⍽melodia |
| Set List | Scaletta pronta | `line` | Build your first karaoke playlist | Crea la tua prima playlist per il⍽karaoke |
| Stage Debut | Debutto sul⍽palco | `line` | Sing your first karaoke song | Canta la tua prima canzone al⍽karaoke |
| Sound Engineer | Dietro al mixer | `line` | Split your first song into stems | Separa la tua prima canzone in voce e⍽base |
| On the Path | Sul sentiero | `line` | Finish your first week of the Ascent | Supera la tua prima settimana di⍽“Ascesa” |
| First Friend | Primo contatto | `line` | Add one singer to your friends | Comincia a seguire⍽qualcuno |
| Hundred Notes | Cento note | `line` | Sing 100 notes on target | Canta 100⍽note⍽intonate |
| Solid Start | Buona partenza | `line` | Score 70% or better on a run | Completa una sessione con almeno il⍽70% |
| Ten Days In | Già dieci giorni | `line` | Practice on 10 different days | Esercitati in 10⍽giorni⍽diversi |
| Regular | Presenza fissa | `line` | Practice on 25 different days | Esercitati in 25⍽giorni⍽diversi |
| Week Runner | Settimana completa | `line` | Practice on 7 days in a row | Esercitati per 7⍽giorni di⍽fila |
| Fortnight | Due settimane | `line` | Keep a 14-day streak | Esercitati per 14⍽giorni di⍽fila |
| 10 Notes | Dieci sessioni | `line` | Complete 10 practice sessions | Completa 10⍽sessioni |
| 50 Sessions | Cinquanta sessioni | `line` | Complete 50 practice sessions | Completa 50⍽sessioni |
| Dependable | Una garanzia | `line` | Score 80% or better on 10 runs | Completa 10⍽sessioni, ognuna con almeno⍽l’80% |
| Thousand Notes | Mille note | `line` | Sing 1000 notes on target | Canta mille note⍽intonate |
| Wide Repertoire | Repertorio vario | `line` | Practice 15 different melodies or drills | Completa 15⍽melodie o esercizi⍽diversi |
| Well Rounded | In tutti i toni | `line` | Practice all four ways: a session, a drill, a challenge and a Legend | Esercitati in tutti e quattro i modi: canto libero, esercizio, sfida e tentativo⍽Legend |
| Perfect Run | Zero sbavature | `line` | Get 100% accuracy on a run | Completa una sessione con il 100% di⍽precisione |
| Drill Habit | Ci hai preso gusto | `line` | Finish 25 exercise drills | Completa 25⍽esercizi |
| Challenge Streak | Sfida dopo sfida | `line` | Complete 10 challenges | Supera 10⍽sfide |
| Legend Regular | Fedele a Legend | `line` | Take on a Legend 5 times | Fai 5⍽tentativi⍽Legend |
| Two Weeks Up | Sempre più su | `line` | Finish 2 weeks of the Ascent | Supera 2⍽settimane di⍽“Ascesa” |
| Playlist Night | Serata karaoke | `line` | Sing a karaoke playlist start to finish | Canta una playlist per il karaoke fino⍽alla⍽fine |
| Ten Songs Sung | Dieci canzoni | `line` | Sing 10 karaoke songs | Canta 10⍽canzoni al⍽karaoke |
| Backing Band | La tua band | `line` | Split 5 songs into stems | Separa 5⍽canzoni in voce e⍽base |
| Songwriter | Di tuo pugno | `line` | Write 5 melodies of your own | Componi 5⍽melodie |
| Early Bird | Al canto del⍽gallo | `line` | Practice before 8am on 5 days | Esercitati prima delle⍽8 in 5⍽giorni⍽diversi |
| Night Owl | Ore piccole | `line` | Practice after 10pm on 5 days | Esercitati dopo le⍽22 in 5⍽giorni⍽diversi |
| Weekend Voice | Anche nel⍽weekend | `line` | Practice on 5 weekend days | Esercitati di sabato o di domenica, in 5⍽giorni⍽diversi |
| Double Session | Tripletta | `line` | Finish 3 runs in a single day | Completa 3⍽sessioni in un solo⍽giorno |
| Voice Diary | Diario vocale | `line` | Measure your voice 5 times | Misura la tua voce 5⍽volte |
| Small Circle | In buona compagnia | `line` | Follow 5 singers | Comincia a seguire 5⍽persone |
| Century | Cento sessioni | `line` | Complete 100 practice sessions | Completa 100⍽sessioni |
| Fifty Days | Cinquanta giorni | `line` | Practice on 50 different days | Esercitati in 50⍽giorni⍽diversi |
| Hundred Days | Cento giorni | `line` | Practice on 100 different days | Esercitati in 100⍽giorni⍽diversi |
| Month Unbroken | Mese completo | `line` | Keep a 30-day streak | Esercitati per 30⍽giorni di⍽fila |
| Season Unbroken | Stagione completa | `line` | Keep a 90-day streak | Esercitati per 90⍽giorni di⍽fila |
| Ten Thousand Notes | Diecimila note | `line` | Sing 10000 notes on target | Canta diecimila note⍽intonate |
| Consistent | Sempre all’altezza | `line` | Score 80% or better on 50 runs | Completa 50⍽sessioni, ognuna con almeno⍽l’80% |
| Immaculate | Impeccabile | `line` | Score 95% or better on 10 runs | Completa 10⍽sessioni, ognuna con almeno il⍽95% |
| Deep Repertoire | Grande repertorio | `line` | Practice 50 different melodies or drills | Completa 50⍽melodie o esercizi⍽diversi |
| Drill Master | Chi la dura | `line` | Finish 100 exercise drills | Completa 100⍽esercizi |
| Challenge Master | A prova di sfida | `line` | Complete 30 challenges | Supera 30⍽sfide |
| Legend Keeper | Anima di Legend | `line` | Take on a Legend 20 times | Fai 20 tentativi⍽Legend |
| Summit | In vetta | `line` | Finish every week of the Ascent | Supera tutte le settimane di⍽“Ascesa” |
| Headliner | Nome in⍽cartellone | `line` | Sing 50 karaoke songs | Canta 50⍽canzoni al⍽karaoke |
| Full Production | Superproduzione | `line` | Split 25 songs into stems | Separa 25⍽canzoni in voce e⍽base |
| Prolific | Penna prolifica | `line` | Write 20 melodies of your own | Componi 20⍽melodie |
| Collector | Bella collezione | `line` | Earn 10 badges | Ottieni 10⍽badge |
| Full Set | Tombola | `line` | Earn 20 badges | Ottieni 20⍽badge |

## 3. Lines I am not sure of

The first ten are the ones I doubt most, in that order.

| | Key | English | Italian | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `progress-record` `momentReturn` | You found your way back. | Hai ritrovato la strada del canto. | Hai ripreso a cantare. | Mine keeps the picture and is a little literary. The other is plain, and just as true after a gap of seven days. |
| 2 | `what-counts` `countedText`, its last sentence | Signing in is what joins them up. | Con l’accesso, il conto è uno solo. | È l’accesso che li unisce. | What was sung signed out does not join an account made on another device (`local-progress.messages.ts`). Mine promises one count once signed in, and nothing for the runs before. |
| 3 | `legend-room` `buttonsNote` | Sing it puts one take on the board; practice is never recorded. | “Cantala” porta un tentativo in classifica. Con “Allenamento” non viene mai conservato nulla. | “Cantala” pubblica un tentativo in classifica. … | `Porta` is lively and a little loose. `Pubblica` is the word of the pill that follows (`Punteggio pubblicato`), and this line says what others will see. |
| 4 | `progress-share` `handleOff` | Off by default. Your name stays private. | Disattivato finché non lo attivi tu. Il tuo nome resta privato. | Parte sempre disattivato. Il tuo nome resta privato. | The switch goes off again each time the sheet opens (`ProgressShareStudio.tsx`, line 141), so both are true. Mine says whose choice it is; the other also says that the sheet does not remember it. |
| 5 | `progress-status` `failed` | Progress could not load. Your saved practice is unchanged. | La pagina Progressi non si è caricata. Le sessioni conservate non sono cambiate. | I tuoi progressi non si sono caricati. … | "Progress" is the page here. The other sounds more usual, but somebody who is worried may read it as progress that is lost. |
| 6 | `legend-result` `headline.attempted` | Not this time | Non questa volta | Questa volta no | Italian says both. The other is more idiomatic, and curter under a score. |
| 7 | `legend-result` `line.beat-founder`, its second sentence | The top of the mountain just changed hands. | La vetta non è più di Founder. | La vetta è appena passata di mano. | Others may stand above Founder already, and then nothing changed hands. Mine is always true. The website alone draws it. |
| 8 | `legend-room` `asWritten` | Sung as written, for everyone | Le note restano quelle scritte, per tutti | Com’è scritta, uguale per tutti | It stands small under Merc's `Si comincia da …`, where an adjective has no noun to go with. The other fits one row at 320 px (185.2 of 188), mine takes two. |
| 9 | `badges` `High & Mighty` | High & Mighty | A testa alta | Alta quota | A play on the head voice and on a head held high. Who misses it reads pride alone; the line under it says what it is for. |
| 10 | `achievements` `Full Set` | Full Set | Tombola | Set completo | What Italy calls out at Christmas when a card is full. Lively, but it says nothing of badges. |
| 11 | `constellation` `next` | Next | Avanti | Successivo | `Avanti` is the glossary's, for a step forward. Beside `Precedente`, over portraits, Italians expect `Successivo` (66.2 of 133 px, so it fits). Section 5. |
| 12 | `legend-epithets` `frank-sinatra` | Ol’ Blue Eyes | Ol’ Blue Eyes | The Voice | Italy calls both him and Whitney Houston The Voice, no two on the map may have the same, and the English gives it to her. |
| 13 | `legend-epithets` `luciano-pavarotti` | The tenor of tenors | Il tenore dei tenori | Big Luciano | The other is a name he had in Italy too. |
| 14 | `legend-epithets` `prince` | His Purple Majesty | Il folletto di Minneapolis | Sua Maestà viola | The one the Italian papers used; the color is lost. |
| 15 | `achievements` `Fortnight` | Fortnight | Due settimane | 14 giorni di fila (`HARD.md`); Doppia settimana | The line under it says `Esercitati per 14 giorni di fila`, so the other says it twice. Mine goes with `Settimana completa`, `Mese completo` and `Stagione completa`, but does not say "in a row" itself. |
| 16 | `legend-room` `practice` | Practice | Allenamento | Provala | Beside the button `Cantala` a verb would pair better. But the result and the chip say `Allenamento`, and the note under the buttons quotes it. |
| 17 | `legend-room` `consentPractice` | Prefer not to? Sing it as practice: nothing is recorded to the board. | Preferisci di no? Cantala per allenarti: in classifica non viene inserito nulla. | … non viene conservato nulla. | To the letter: the English speaks of the board. The other says more, and is true as well. |
| 18 | `legend-room` `missedMany` | … and {more} more | … e ancora {more} | … e altre {more} | `{more}` may be 1, and `altre 1` is wrong. Section 7. |
| 19 | `progress-moment` `best`, `scored`; `progress-record` `momentBest`; `legend-result` `line` | … on {name} | … su “{name}” | … in “{name}” | Both are said of a score. One word everywhere. |
| 20 | `progress-share` `leagueRank` | weekly rank | posto della settimana | piazzamento settimanale | No code draws it today (section 8). |
| 21 | `progress-page` `weekNoKinds` | No recorded kind of run. | Tipi di sessione: nessuno. | Nessun tipo di sessione registrato. | Heard inside one week's label. The other may be taken for the whole history. |
| 22 | `progress-share` `previewDrawing` | Developing your Pressing… | La tua scheda si svela… | Preparazione della scheda… | The glossary's own example. The play on a photograph and a record is gone. |
| 23 | `progress-record` `shelfLine.building` | The weekly rhythm: one of these should land most weeks. | Il ritmo della settimana: quasi ogni settimana dovrebbe arrivarne uno. | Il ritmo di sempre: dovrebbe arrivarne uno quasi ogni settimana. | `Settimana` stands there twice, as "week" does in English. |
| 24 | `achievements` `Drill Sergeant` | Drill Sergeant | Prime scale | Sull’attenti | The soldier's joke does not work with `esercizio`; first scales are what anybody who studies music goes through. |

## 4. Limits raised

| File | Key | From | To | Italian | Its width, and the slot's |
| --- | --- | --- | --- | --- | --- |
| `apps/mercurypitch/src/shell/legend/legend-room.messages.ts` | `yourBest` | 11 | 13 | il tuo record | 74.2 of 77 px. At 360 px the tile has 79.3; at 320 px it has 66, and there the label takes two rows |
| `src/features/progress/progress-record.messages.ts` | `periodLabel` | 18 | 19 | Ultime 13⍽settimane | 121.6 px, beside the chip `Impronta vocale` (101.1), in a row of 266 |
| `src/features/progress/progress-share.messages.ts` | `frameUse` | 17 | 19 | Il nostro consiglio | 82.3 of 95.2 px |
| the same | `review` | 12 | 14 | Da⍽controllare | 107.4 px in its capitals, beside `Dati non modificabili` (155.9), with a gap of 16: 279.3 of 350 px. At 320 px the row has 280 |

Each has its line in the note over the module's limits. One text without a limit is too wide for its button, and only the website draws it: `progress-record` `mapVoiceAgain`, `Misura di nuovo la mia voce`, 200.5 of 195.5 px. Nothing to do before the website has Italian.

## 5. For the glossary

### Rows I propose

| English | Italian | Why |
| --- | --- | --- |
| the names of the 19 badges and the 59 achievements | as `src/lib/badges.messages.it.ts` and `src/lib/achievements.messages.it.ts` have them | Other lines quote them in “ ”, so a name that changes has to change there alone. I read all 78 as one list: no two are alike. |
| Week of {dates}; Week of {date} (a league's) | `Settimana: {dates}`; `Inizio settimana: {date}` | A colon, because `del` would have to become `dell’` before 8 and 11. |
| Reconnect to load … | `Torna online per caricare …` | `Riconnettiti` is a machine's word. |
| Some updates could not be loaded; the available record is still shown | `Alcuni dati non si sono caricati`; `Quello che si è caricato resta visibile` | |
| Nothing has been removed (after a failed load) | `Non è stato eliminato nulla.` | The verb of deleting, since that is the worry. |
| and {more} more (at the end of a list) | `e ancora {more}` | It has no noun to agree with, so it is right for 1 as well. |
| as written (a melody's notes) | in a sentence, `così come sono scritte`; standing alone, `Le note restano quelle scritte` | |
| a list with nothing in it (said aloud) | the noun, a colon, `nessuno` or `nessuna`: `Tipi di sessione: nessuno.` | |
| it is ranked; it is not (of a kind of run, in a sentence) | `c’è una classifica`; `non va mai in classifica` | `Classificato` is banned, and says a place. |

### Rows I would change

| Row | Now | It should say | Why |
| --- | --- | --- | --- |
| your best (the tile's label), line 732 | 68.7 of 77 px | 74.2 of 77 px | Measured at 500 13px, the tile's font. 68.7 is about its width at 12 px. |
| the kinds not there yet, line 738 | "What was done has its participle right behind the noun: `Una sfida superata sulle note acute`" | add: "with `di`, behind the kind: `Una sfida di scale superata`" | Taken as it stands, it gives `Una sfida superata di scale`, which is not Italian. The lines of ten badges need it. |
| Previous (beside Next), line 1040 | `Precedente`, while Next is `Avanti` (line 1039) | `Precedente` and `Successivo`, for things one leafs through; `Avanti` stays for a step | See 11 in section 3. If you take it, `constellation` `next` changes with it, and I have changed nothing yet. |

## 6. English texts with two Italian ones

64 English texts that touch this part have more than one Italian text somewhere in the app.

### 12 have a reason of their own

| English | Italian, and where | Why |
| --- | --- | --- |
| Legend Attempt | `Tentativo Legend`: `achievements`, `run-kinds` `run.weekly`; `Tentativi Legend`: `run-kinds` `group.weekly` | One run, and the group of them beside `Esercizi` and `Sfide`. |
| Maintain a 7-day practice streak | `7⍽giorni di pratica di⍽fila`: `badges` `On Fire: line`; `Esercitati per 7⍽giorni di⍽fila`: `On Fire: how` | What was done, once it is earned; what to do, before. |
| Reach a 14-day practice streak | `14⍽giorni di pratica di⍽fila`: `badges` `Streak Master: line`; `Esercitati per 14⍽giorni di⍽fila`: `Streak Master: how` | The same. |
| Check the connection and try again. | the same words, `e⍽riprova` held in `leagues` and `legend-room`, loose in `blocked-list` and `devices` (part 1) | Only the no-break space differs. |
| History unavailable | `Cronologia non disponibile`: `constellation` `waiting.error`; `Non disponibile`: `state.error` | The pill on a portrait has 128.9 px for spaced capitals. |
| Closed | `Terminata`: `legend-room`; `Microfono spento`: the Ear Lab | A melody whose board has closed; a microphone. |
| {n} semitones | from a million, `{n}⍽semitoni`: `progress-record`; `{n}⍽di semitoni`: the Ear Lab's dial | The Progress tile has 14 characters. |
| {lit} of {n} lit | `Note intonate: {lit}⍽su⍽{n}`: `legend-room`; `Luci accese: {lit}⍽su⍽{n}`: the Ear Lab's path | Notes here, lamps there. |
| Practice | `Allenamento`: `legend-room`, the Ear Lab, the pill of a run left in another room (`shell`); `Canto`: `run-kinds` `pill.practice`; `Canto libero`: `run-kinds` `run.practice` | A take that is not ranked; the kind of run, in a pill of 9 characters; the same kind where there is room. |
| All | `Tutte`: `progress-record` `historyAll`; `Tutto`: the ear report | `Le sessioni`; a period. |
| {low} to {high} | `Da {low} a {high}`: `progress-page` `range`; `{low}-{high}`: the Sing room's take | A line of its own; a chip. |
| {n} new badges | `{n}⍽nuovi badge`, `{n}⍽nuovo badge`, `{n}⍽di nuovi badge`: `unlocks` `badges` and `mixedBadges` | Forms of the plural, in two messages that say the same. |

### 26 have a form for a million more than English

Italian puts `di` before the noun from a million on (`1.000.000 di punti`). Nothing else differs.

- "saved matches": `constellation savedMatches`
- "{n} days": `duration-words days`, `progress-record days`
- "{n} points": `leagues points`, `progress-record leaguePoints`, `progress-record scorePoints`
- "{n} notes · {note}": `legend-room notesOn`
- "{n} singers have sung this": `legend-room sang`
- "{n} semitones of range": `progress-moment rangeBy`
- "active days": `progress-page weekDays`
- "attempts": `progress-page weekAttempts`
- "You kept a practice streak of {n} days.": `progress-record momentStreak`
- "{n} active days": `progress-record daysCounted`, `progress-record weekDays`
- "{n} attempts": `progress-record weekAttempts`
- "{n} scored attempts": `progress-record attemptsCounted`
- "{n} active weeks in view.": `progress-record rhythmWeeks`
- "The latest score is {n} points above the previous comparable best.": `progress-record threadAbove`
- "{n} active days in this view": `progress-record pathDays`
- "{n} recorded performances": `progress-record countPerformances`
- "{n} playlists made": `progress-record countPlaylists`
- "{n} recorded playlist completions": `progress-record countPlaylistsCompleted`
- "{n} recorded stem separations": `progress-record countStems`
- "{n} recorded melodies": `progress-record countMelodies`
- "{n} completed weeks": `progress-record countAscentWeeks`
- "{n} scored runs": `progress-record countKaraokeRuns`
- "{n} recent scored attempts available in this 13-week view.": `progress-record historyCount`
- "attempts in last 7 days": `progress-share weekAttempts`
- "league points": `progress-share leaguePoints`
- "{n} achievements": `unlocks mixedAchievements`

### 26 differ only by one and several

English says these with one form, Italian needs a `one` (and a `many`).

- "Your latest measured range, {range}, overlaps the broad {voices} voice types. They are discovery guides, not a diagnosis or a ranking.": `constellation rangeStory`
- "These names are part of your saved history but are not in the current {n}-legend map.": `constellation olderText`
- "The top {n} with points move up a rung.": `leagues topMove`
- "The top {n} with points move up to {rung}.": `leagues topMoveTo`
- "The bottom {n} drop a rung.": `leagues bottomDrop`
- "The bottom {n} drop to {rung}.": `leagues bottomDropTo`
- "{n} notes · {low} to {high}": `legend-room notesFromTo`
- "{n} completed it": `legend-room completed`
- "Your best {best}%, in the top {top}% of {n}": `legend-room bestInTop`
- "Ranked take · {lit} of {n} lit": `legend-room rankedLit`
- "Practice · {lit} of {n} lit": `legend-room practiceLit`
- "{n} missed: {first}, {second} and {more} more": `legend-room missedMany`
- "Latest {n} scored sessions": `progress-coverage sessionsLatest`
- "Up {n} points from your previous best.": `progress-moment bestBy`
- "{n} accuracy": `progress-moment accuracyBy`
- "{n} steadiness": `progress-moment steadinessBy`
- "{n}-day practice streak": `progress-moment streak`
- "This practice followed a {n}-day gap.": `progress-moment cameBackLine`
- "{n} scored attempts were recorded for the same exercise or song.": `progress-record threadAttempts`
- "{n}s measured": `progress-record runSeconds`
- "{n}m measured": `progress-record runMinutes`
- "points vs prior best": `progress-share pointsOver`
- "measured voiceprints": `progress-share voiceprints`
- "current streak days": `progress-share streakDays`
- "days between practices": `progress-share daysAway`
- "{n} new achievements": `unlocks achievements`

## 7. English messages that cannot be said well as they are cut

1. **`progress-record` `leagueZone.hold`, on the lowest rung.** `leagueZoneOf` (`src/lib/league-board.ts`, lines 114 to 130) answers `hold` for everybody who does not stand in a place that moves up. In Mercling nobody can drop (`relegateCount` 0, `workers/db-worker/migrations/0005_leagues.sql`, line 108), and `Zona salvezza` there warns of a danger that does not exist. It would need a case of its own for a rung without one, passed on by `leagueZone` (`src/features/progress/progress-view-model.ts`, line 981). Italian would then say `Resti sul tuo gradino`, as the Leagues page does.
2. **A week in its own sheet**: `progress-page` `weekKindsList`, `progress-record` `weekQuiet` and `weekNotLoaded`. English says "this week" of any of the thirteen. `Questa settimana` is the running one, so all three say `questi 7 giorni`, as the glossary has it. A `select` with `running` and `past` (`buildWeeks`, `progress-view-model.ts`, line 595, with lines 621 and 622; `ProgressRhythm.tsx`, line 95) would allow `questa settimana` for the last one.
3. **`progress-record` `momentReason.challenge` and `challenge-traced`** name both "the latest recorded challenge or Legend Attempt". The two have different genders, so Italian needs both articles: `È l’ultima sfida, o l’ultimo tentativo Legend, della tua cronologia.` The code knows which it is (`sourceOf(challengeRecord)`, `src/features/progress/model.ts`, lines 993 and 999): two cases more would name the one that is meant.
4. **`legend-room` `missedMany`.** `{more}` comes as a bare number, so nothing can agree with it: `e ancora 1`. As a plural of its own (`missLine`, `apps/mercurypitch/src/shell/legend/legend-lines.ts`, line 159) it could be `e un’altra`, `e altre 2`.
5. **`legend-room` `lit`, `rankedLit`, `practiceLit`.** The plural goes by the melody's notes, not by the lit ones. So the noun stands in front, `Note intonate: 1 su 8`, and the chip counts `1/8 note`. It reads well. A sentence (`Una nota intonata su 8`) would need the count of the lit ones: `litLine` (`legend-lines.ts`, line 137) and `LegendTakeView.tsx`, lines 87 and 88.

## 8. English lines that are not true of what the app does

All read in the code, none tried in the app. Where the last column says "the same", the Italian says what the English says. The first four are the ones that matter to a singer.

| | Key | English | What the code does | Italian |
| --- | --- | --- | --- | --- |
| 1 | `achievements` `Full Set: line` | Earn 20 badges | There are 19 badges (`src/db/seed-data.json`), and a singer holds each once (`migrations/0015_grant_rows_unique.sql`). **Nobody can earn it.** The German hand-back and `i18n-shared-4` said so; it is still so. | the same |
| 2 | `achievements` `Summit: line` | Finish every week of the Ascent | It takes 6 weeks (`required: 6`), and the Ascent has 7 (`ASCENT_WEEKS`, `src/features/path/path-content.ts`). Known since `i18n-shared-4`, and still so. | the same |
| 3 | `achievements` `Hundred Days: line`, `Fifty Days: line`, `Ten Thousand Notes: line`, `Drill Master: line` | Practice on 100 different days, and so on | Every goal about runs is counted over the newest 200 runs (`RECORD_LIMIT`, `workers/db-worker/src/grants.ts`, line 25; `grant-context.ts`, line 175). Somebody who does three runs a day never has more than about 67 days in them, and does not reach 100. | the same |
| 4 | `constellation` `matchStory.current`, `matchStory.past`, `hidden.unmatched`, `emptyText`, `privacy`; `progress-record` `voiceNoneText` | This is your latest saved Voice Mirror match. Make a Voice Mirror print to reveal your first personal twin. And so on | A phone has no Voice Mirror: it is a page of the website (`apps/mercurypitch/src/shell/progress/progress-lines.ts`, lines 97 to 119). There the twin comes from the app's own welcome (`saveRangeVoiceprint`, `apps/mercurypitch/src/onboarding/useRange.ts`, line 142), and the map shows a twin from either (`src/lib/mirror/voice-constellation.ts`, line 72). So on a phone these lines thank a page the singer may never have seen, or send them to one that is not there. | the same. True of both would be, for the first, `È la tua ultima voce gemella, trovata con la tua impronta vocale.` |
| 5 | `achievements` `Perfect Run: line` | Get 100% accuracy on a run | It takes a **score** of 100 (`src/db/services/badge-grant-engine.ts`, line 197). | the same: `Completa una sessione con il 100% di⍽precisione`. The truth would be `… con un punteggio del 100%` |
| 6 | `achievements` `First Friend: line` | Add one singer to your friends | It counts the singers one follows (`followingCount`, the same file, line 216). | `Comincia a seguire⍽qualcuno` |
| 7 | `achievements` `10 Notes` | 10 Notes | Ten runs, as its line says. | `Dieci sessioni` |
| 8 | `achievements` `Double Session` | Double Session | Three runs in a day, as its line says. | `Tripletta` |
| 9 | `badges` `All Star: line`, `how` | Every bronze practice badge earned | All bronze badges but Third Voice, the Legend's own (the same file, lines 36 and 351). "Practice" is all that English says of it. | `Tutti i badge di bronzo ottenuti, tranne quello di⍽Legend` |
| 10 | `what-counts` `countedText` | Signing in is what joins them up. | Runs sung signed out do not join an account that was made on another device. | See 2 in section 3 |
| 11 | `legend-result` `line.beat-founder` | The top of the mountain just changed hands. | Said to everybody who scores more than Founder, whoever stands above already (`weeklyTier`, `src/features/challenges/weekly-attempt.ts`, line 100). | See 7 in section 3 |
| 12 | `progress-record` `momentCompletedChallenge` | You completed a challenge. | Shown for the latest run of a challenge, reached or not. Everywhere else a challenge is complete only with its score. | `Hai completato una⍽sfida`, and not `superato` |
| 13 | `progress-record` `leagueZone.hold` | Holding zone | On the lowest rung nobody can drop. | See 1 in section 7 |
| 14 | `progress-moment` `league` to `leaguePoints`, `progress-share` `league`, `leagueRank`, `leaguePoints` | You are in {league} this week, and so on | No code makes a moment about a league, only a test's fixture does (`progress-moments.fixture.ts`, line 324). They are written, and drawn nowhere. | written all the same |
