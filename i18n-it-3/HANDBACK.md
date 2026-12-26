# Italian, part 3 of 5: the Ear Lab

Done: all 66 files of the list are written, loaded and committed on `feat/native-v1-i18n-it-3` (last commit `46d825895`). Nothing is pushed, no permission was denied,
and nothing kept me from finishing.

A key stands here as `<file>.<key>`: `merc-lines.nothingKept` is `nothingKept` in `src/features/ear-lab/merc/merc-lines.messages.it.ts`. No two of the 66 files share a name.

Five things need a decision from you:

1. **The one line that explains a rating has words the English does not have** (`ear-room.rulersScore`: "numeri come l’Elo degli scacchi"). Question 8 of the glossary asks for
   them; the brief says a line adds nothing (section 3, line 1).
2. **`incerta` (settling) also stands beside a reading, which is `il risultato`**: after every short run Today says `9,4 ¢ · incerta`. The glossary has `incerta`, so it is
   written. `instabile` has no gender and fits every one of its places (section 7, line 1).
3. **Drift's percentage has two spellings**: `2,4 %` on the bench and in Merc's last line, `2,4%` in the verdict. The cure is in one function (section 7, line 2).
4. **Home, Gravity and the drills on songs hand over a degree as a bare number**: `Sì. 4.` and `4: hai sentito 5, due volte.` The cure is a message or two (section 7, lines 3 to 5).
5. **Five English lines are not true of the screen, in every language** (section 8). The plainest: "Two minutes on Hairline is a first reading", where the button says "about a minute".

Nobody has looked at these commits in a browser. Widths and rows were worked out from the app's own font files. At 320 px none of Merc's lines takes more rows than its longest
sister (French, Spanish or German). On wider phones two do: at 360 px `Ne restano due. La prossima: Linea di basso?` takes five rows on the bench where French and German take four,
and five is what the bubble has; at 390 px `span-drill.held` takes two where the others take one.

## 1. Commits, counts, tests

| Commit | |
| --- | --- |
| `f902f45ef` | feat(i18n): The Ear Lab's drills in Italian |
| `ea48489e3` | feat(i18n): The Ear Lab's bench, Merc's lines and the ear report in Italian |
| `aa73c4dfb` | feat(i18n): The Ear Lab's instruments in Italian |
| `05254aab6` | feat(i18n): The Ear Lab's names, units and path in Italian |
| `990df2de9` | feat(i18n): The Ear Lab loads its Italian |
| `04d70a756` | fix(i18n): The Ear Lab's Italian reads right on a small phone |
| `871f3e1f5` | fix(i18n): The Ear Lab's room panel names the workbench in full |
| `775fadc7c` | fix(i18n): The old mark on the glass cannot be heard as the faintest one |
| `46d825895` | fix(i18n): Subdivide's Italian name stays whole |

66 surfaces, 1,361 keys, 1,558 texts (every plural form counted), 66 loaders, four budgets raised. Author and committer are aetheris007 on every commit, with no trailers.

The last lines of the two tests, run on the text of the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  21:54:45
   Duration  3.02s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  21:54:49
   Duration  902ms
```

## 2. Money, deleting, time limits, the server, and what a rating and the Mercury Index are

No-break spaces are shown as spaces. The plural form for whole millions is left out. **No text of this part speaks of money, of a subscription, of deleting or of the server.**

### How long something takes

| Key | English | Italian |
| --- | --- | --- |
| `bench.ahead` | {n} of {total} · about 3 min | {n} su {total} · circa 3 min |
| `threshold-drill.practiceSub` | about a minute | circa un minuto |
| `threshold-drill.calibrationSub` | about 50 questions | circa 50 domande |
| `threshold-drill.ritualSub` | about 50 questions · marks the glass | circa 50 domande · lascia un segno |
| `merc-lines.staircasesLine` | About 50 questions, about three minutes | Circa 50 domande, circa tre minuti |
| `merc-lines.quietSpot.pair` | Find a quiet spot. Each pair plays once. | Trova un posto silenzioso. Un solo ascolto per coppia. |
| `merc-lines.quietSpot.question` | Find a quiet spot. Each question plays once. | Trova un posto silenzioso. Un solo ascolto per domanda. |
| `plate.calibrateName` | Calibrate: a sealed run, about 50 questions | Calibra: una sessione sigillata, circa 50 domande |
| `report.noSealLine` | The mercury moves only when a calibration says so: about 50 questions, about three minutes. | Il mercurio si muove solo quando lo dice una calibrazione: circa 50 domande, circa tre minuti. |
| `ear-headline.nothingNext` | Two minutes on Hairline is a first reading. | Due minuti con la prova “Per un pelo” danno un primo risultato. |
| `phrase-answer.sing` | Sing or play it back at your own pace, then take a breath. | Ripetila con la voce o con uno strumento, senza fretta, poi fai un respiro. |
| `phrase-answer.closeNote` | or wait for silence to close it | oppure aspetta: dopo un momento di silenzio la risposta si chiude da sola |

### What is kept, what is lost and what stays as it was

| Key | English | Italian |
| --- | --- | --- |
| `merc-lines.nothingKept` | Nothing from this run is kept, and Today stays as it was. | Niente di questa sessione viene conservato, e la scheda “Oggi” resta com’era. |
| `merc-lines.nothingKeptYet` | Nothing kept. Start again when you like. | Non è stato conservato niente. Ricomincia quando vuoi. |
| `merc-lines.stopHead` | Stop whenever you like | Fermati quando vuoi |
| `merc-lines.stopLine` | Nothing is kept until the end. The glass stays unmarked. | Fino alla fine non viene conservato niente. La colonnina resta senza segno. |
| `merc-lines.stopLineAt` | Nothing is kept until the end. The glass stays at {index}. | Fino alla fine non viene conservato niente. La colonnina resta a {index}. |
| `merc-lines.answersKept` | Your answers so far are kept. | Le risposte date finora sono conservate. |
| `merc-lines.waiting.pair` | I'll wait. This pair plays again from the start. | Ti aspetto. Questa coppia ricomincia dall’inizio. |
| `merc-lines.waiting.one` | I'll wait. This one plays again from the start. | Ti aspetto. Questa domanda ricomincia dall’inizio. |
| `merc-lines.waiting.kept` | I'll wait. Nothing was lost. | Ti aspetto. Non si è perso niente. |
| `merc-lines.soundStopped` | The sound stopped | Il suono si è interrotto |
| `merc-lines.stopCause.headphones` | Headphones disconnected | Cuffie scollegate |
| `merc-lines.stopCause.route` | The sound moved to another output | Il suono è passato a un’altra uscita |
| `merc-lines.stopCause.away` | Mercury Pitch went to the background | Mercury Pitch era in secondo piano |
| `merc-lines.stopCause.interrupted` | Another sound took over | Un altro suono ha preso il suo posto |
| `merc-lines.runPaused` | the run is paused | la sessione è in pausa |
| `merc-lines.onSpeaker` | Resume plays through the speaker; headphones give a truer reading. | Con “Riprendi” il suono esce dall’altoparlante; in cuffia il risultato è più fedele. |
| `threshold-drill.ritualNote` | No hints, no retries, no adaptation beyond the staircase itself. Stopping it marks nothing. | Nessun aiuto, nessun secondo tentativo, nessun adattamento oltre a quello della scalinata. Se interrompi la calibrazione, non lascia alcun segno. |
| `threshold-drill.stoppedTracks` | Stopped before the tracks could finish. A calibration only counts when all three run to the end, so nothing was marked. | La calibrazione si è fermata prima della fine delle tracce. Conta solo se tutte e tre arrivano in fondo, quindi non ha lasciato alcun segno. |
| `threshold-drill.stoppedStaircase` | Stopped before the staircase turned. Nothing to read yet, and nothing marked. | La sessione si è fermata prima che la scalinata cambiasse direzione. Ancora nessun risultato, e nessun segno. |
| `plate.stoppedEarly` | Stopped before the first answer. Nothing marked. | Sessione interrotta prima della prima risposta. Non lascia alcun segno. |
| `home-drill.skipped` | No clear take. That was {degree}. Round skipped, rating untouched. | Non ho sentito una nota chiara. Era il grado {degree}. Domanda saltata: la valutazione resta com’è. |
| `ear-room.roomNote` | The room is visual only. It never changes a sound or a reading, and your choice stays on this device. | La stanza è solo da vedere: non cambia mai un suono né un risultato. La tua scelta resta su questo dispositivo. |
| `report.foot` | Bright marks are sealed calibrations; the dashed line is practice. The range moves the traces. Mix-ups count for all time. | I segni luminosi sono calibrazioni sigillate; la linea tratteggiata è l’allenamento. Il periodo cambia i grafici. Gli scambi si contano dall’inizio. |

### What the Mercury Index is, and what marks it

| Key | English | Italian |
| --- | --- | --- |
| `bench.about` | Your ear, in units that cannot flatter you. The mercury moves only when a sealed calibration says so. | Il tuo orecchio, in unità che non sanno lusingarti. Il mercurio si muove solo quando lo dice una calibrazione sigillata. |
| `merc-lines.indexMeaning` | Your ear, in a number that cannot flatter you. | Il tuo orecchio, in un numero che non sa lusingarti. |
| `merc-lines.glassEmpty` | A sealed calibration marks the glass: your Mercury Index. | Una calibrazione sigillata lascia un segno sulla colonnina: il tuo Mercury Index. |
| `merc-lines.glassEstimate` | practice estimate {estimate}, not marked | stima delle tue sessioni: {estimate}, senza segno |
| `merc-lines.calibrationSub` | Sealed. The only reading that marks the glass. | Sigillata. L’unico risultato che lascia un segno sulla colonnina. |
| `merc-lines.marksHead` | It marks the glass | Lascia un segno sulla colonnina |
| `merc-lines.marksLine` | This seals where you are now. | La calibrazione sigilla il punto in cui sei adesso. |
| `merc-lines.marksLineFrom` | Practice estimates {estimate}. This seals where you are now. | La stima delle tue sessioni: {estimate}. La calibrazione sigilla il punto in cui sei adesso. |
| `merc-lines.firstMark` | The first mark on the glass | Il primo segno sulla colonnina |
| `merc-lines.sealedSmallPrint` | Practice moves the faint line. This mark stays until you calibrate again. | L’allenamento muove la linea tenue. Questo segno resta fino alla tua prossima calibrazione. |
| `merc-lines.glassMarked` | The glass is marked: {index}. | Il segno è sulla colonnina: {index}. |
| `threshold-drill.ritualStatus` | Three separate measurements run at once, shuffled trial by trial and pooled. Only this reading marks the glass. | Tre misurazioni separate vanno avanti insieme, mescolate domanda per domanda e poi riunite. Solo questo risultato lascia un segno sulla colonnina. |
| `ear-headline.unmarked` | Run a calibration to mark the glass. | Fai una calibrazione per lasciare un segno sulla colonnina. |
| `ear-headline.sealed` | Sealed {date}. | Calibrazione sigillata: {date}. |
| `path.firstSealNote` | A Calibration run marks the Column. | Una calibrazione lascia un segno sulla colonnina. |
| `report.start` | Nothing sealed yet. One calibration and this page starts to draw. | Ancora nessun sigillo. Basta una calibrazione, e questa pagina comincia a prendere forma. |
| `report.onlyCalibration` | Only a calibration moves it. | Solo una calibrazione muove il Mercury Index. |
| `ear-room.rulersSeal` | Calibration re-measures you on a sealed protocol. The marks on the glass are earned, not estimated; practice only ever draws the fainter line above them. | La calibrazione misura di nuovo il tuo orecchio, con un protocollo sigillato. I segni sulla colonnina sono guadagnati, non stimati; l’allenamento traccia soltanto la linea più tenue che sta sopra. |

### What a rating is, and which answers move it

| Key | English | Italian |
| --- | --- | --- |
| `ear-room.rulersScore` | Adaptive drills hold everyone near 75% correct forever, so a score can never show growth. The Ear Lab reports thresholds in real units (cents, milliseconds) that keep falling, and ratings against items of frozen difficulty that keep rising. | Una prova che si adatta a chi ascolta tiene tutti, sempre, intorno al 75% di risposte giuste: un punteggio non può quindi mai mostrare un progresso. L’Ear Lab ti dà soglie in unità reali (cent, millisecondi), che continuano a scendere, e valutazioni su domande di difficoltà fissa (numeri come l’Elo degli scacchi), che continuano a salire. |
| `merc-lines.mode.rated` | rated run | Vale per la valutazione |
| `merc-lines.playsOnce.rated` | Rated runs play once. | Valutazione: un solo ascolto. |
| `merc-lines.playsOnce.sealed` | Calibration plays once. | Calibrazione: un solo ascolto. |
| `plate.run.pair` | Nothing rated | Non vale per la valutazione |
| `merc-lines.untouched` | Nothing rated: {drill} rating stays {rating} | Non vale per la valutazione in “{drill}”, che resta {rating} |
| `merc-lines.untouchedSet` | Nothing rated: {drill} rating on this set stays {rating} | Non vale per la valutazione in “{drill}” su questa selezione, che resta {rating} |
| `merc-lines.untouchedVoice` | Nothing rated: Voice rating stays {rating} | Non vale per la valutazione al microfono, che resta {rating} |
| `merc-lines.untouchedVoiceSet` | Nothing rated: Voice rating on this set stays {rating} | Non vale per la valutazione al microfono su questa selezione, che resta {rating} |
| `merc-lines.rated.down` | {rating}, down {by}. Ratings breathe. | {rating}, {by} in meno. Un po’ sale, un po’ scende. |
| `merc-lines.read.worse` | {reading}. One run is weather; the trend is what counts. | {reading}. Una sessione è come il meteo di un giorno; conta l’andamento. |
| `subsets.ratingApart` | Rated on their own: your {drill} rating stays as it is. | Queste risposte hanno una valutazione a parte: quella in “{drill}” resta com’è. |
| `plate.higherIsSurer` | higher is surer | più alta, più sicura |
| `plate.settling.one` | Provisional: settling for {n} more answer | Provvisoria: serve ancora {n} risposta |
| `plate.settling.other` | Provisional: settling for {n} more answers | Provvisoria: servono ancora {n} risposte |
| `plate.settlingCalls.one` | Provisional: settling for {n} more call | Provvisoria: serve ancora {n} ritmo |
| `plate.settlingCalls.other` | Provisional: settling for {n} more calls | Provvisoria: servono ancora {n} ritmi |
| `plate.settlingCharts.one` | Provisional: settling for {n} more chart | Provvisoria: serve ancora {n} battuta |
| `plate.settlingCharts.other` | Provisional: settling for {n} more charts | Provvisoria: servono ancora {n} battute |
| `stations.ratedPerSong` | rated per song | valutate per canzone |
| `echo-drill.description` | A cadence plants the key, then a short phrase sounds: three to six notes. Tap it back on the ladder, note by note, in order: 1 is home, 1′ the home above. You can take a note back before the last one lands; the whole phrase is judged at once. A miss plays it again, slower. The bank grows from steps to leaps as the rating climbs. | Una cadenza stabilisce la tonalità, poi senti una breve frase, da tre a sei note. Ripetila sulla scala, nota per nota e in ordine: 1 è casa, e 8 è di nuovo casa, un’ottava più su. Finché non tocchi l’ultima nota puoi cancellarne una; la frase viene controllata tutta insieme. Se sbagli, la senti di nuovo, più lenta. Man mano che la valutazione sale, le frasi passano dalle note vicine ai salti. |
| `echo-drill.singNote` | Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Voice runs rate on their own track; the phrases keep the difficulty tapping set. | Quando la frase è finita, ripetila con la voce o con uno strumento, senza fretta: ogni nota che il microfono sente compare nella tua risposta, che si chiude da sola dopo un momento di silenzio, o con “Fine”. Al microfono, le tue risposte hanno una valutazione a parte; le frasi mantengono la difficoltà stabilita dalle risposte con i tasti. |
| `span-drill.singNote` | Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. A sung run is practice only and reads on its own voice track; Calibration always taps. | Quando la frase è finita, ripetila con la voce o con uno strumento, senza fretta: ogni nota che il microfono sente compare nella tua risposta, che si chiude da sola dopo un momento di silenzio, o con “Fine”. Una sessione al microfono è solo un allenamento, con un risultato a parte; la calibrazione si fa sempre con i tasti. |
| `gravity-drill.description` | A cadence plants the key and one note sounds (any of the twelve, not just the scale). Name it: the diatonic seven by number, the others by their leaning (♭2, ♭3, ♯4, ♭6, ♭7). Tap answers rate under Gravity with a one-in-twelve guess floor; sung or played answers rate on their own track and never touch the yardsticks. | Una cadenza stabilisce la tonalità, poi senti una nota (una qualsiasi delle dodici, non solo quelle della scala). Nominala: le sette della scala con il loro numero, le altre con un bemolle o un diesis (♭2, ♭3, ♯4, ♭6, ♭7). Con i tasti, le risposte valgono per la valutazione in “Gravità”, e tirando a caso se ne indovina una su dodici; al microfono hanno una valutazione a parte e non cambiano mai la difficoltà delle domande. |
| `desk-drills.colorDescription` | A slice of the mix plays with one octave band boosted (125 Hz to 4 kHz, six bands). Name the band. The boost shrinks while you are right and widens when you slip; the reading is the smallest boost you still place. Practice only: the desk reads on its own plate and the Column never moves for it. | Senti un estratto del mix con un’enfasi su una banda di frequenze larga un’ottava (sei bande, da 125 Hz a 4 kHz). Nomina la banda. L’enfasi si riduce finché le risposte sono giuste e aumenta quando sbagli; il risultato è l’enfasi più piccola che riesci ancora a collocare. È solo allenamento: il mixer ha i suoi risultati, che non muovono mai la colonnina. |
| `desk-drills.weightDescription` | The same slice of the mix twice; one carries a low shelf under 120 Hz, the two matched for loudness. Say which is heavier. The shelf thins while you are right and thickens when you slip; the reading is the thinnest shelf you still hear. Practice only: the desk reads on its own plate and the Column never moves for it. | Lo stesso estratto del mix, due volte: uno dei due ha un’enfasi su tutto quello che sta sotto 120 Hz, e il volume è lo stesso. Scegli quello con più bassi. L’enfasi si riduce finché le risposte sono giuste e aumenta quando sbagli; il risultato è l’enfasi più piccola che senti ancora. È solo allenamento: il mixer ha i suoi risultati, che non muovono mai la colonnina. |
| `desk-drills.critiqueDescription` | A slice of the mix with one thing wrong: mud around 250 Hz, box around 500, harshness at 3 kHz, sibilance from 8 kHz, a compressor pumping, or the stereo folded narrow. Name the fault. A miss plays it again. Rated on the desk's own track; the Column never moves for it. | Un estratto del mix con un difetto: un suono impastato intorno a 250 Hz, scatolato intorno a 500, aspro a 3 kHz o sibilante da 8 kHz in su, il pumping del compressore, oppure un’immagine stereo troppo stretta. Nomina il difetto. Se sbagli, lo senti di nuovo. Questa prova ha una valutazione a parte, quella del mixer, che non muove mai la colonnina. |
| `wild-drills.homeDescription` | The song's own key, read from its vocal. A chord plants it, then the song plays up to a note the singer held: name the degree that note lands on, one to seven. A miss plays the end of the excerpt again. Rated on the Field Book's own track; the Column never moves for it. | La tonalità è quella della canzone, ricavata dalla voce originale. Un accordo la stabilisce, poi senti la canzone fino a una nota lunga di quella voce: nomina il grado su cui si posa, da uno a sette. Se sbagli, senti di nuovo la fine dell’estratto. La prova ha una valutazione a parte, quella del taccuino, e non muove mai la colonnina. |
| `wild-drills.echoDescription` | A chord plants the song's key, then the singer's own phrase plays: three to six notes the reading found. Tap it back on the ladder in order; 1′ counts as 1, since the song's degrees are named within the octave. A miss plays the phrase again. Rated on the Field Book's own track; the Column never moves for it. | Un accordo stabilisce la tonalità della canzone, poi senti una frase della voce originale: da tre a sei note trovate dall’analisi. Ripetila sulla scala, in ordine; 8 vale come 1, perché i gradi della canzone si nominano dentro l’ottava. Se sbagli, la senti di nuovo. La prova ha una valutazione a parte, quella del taccuino, e non muove mai la colonnina. |
| `wild-drills.echoSingNote` | Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Sung runs rate on their own track. | Quando la frase è finita, ripetila con la voce o con uno strumento, senza fretta: ogni nota che il microfono sente compare nella tua risposta, che si chiude da sola dopo un momento di silenzio, o con “Fine”. Al microfono, le tue risposte hanno una valutazione a parte. |
| `wild-drills.basslineDescription` | A chord plants the song's key, then two chords of the song play (the bass part when the song has a stem split). The first root is named; answer the degree the root moved to. A miss plays the pair again. Rated on the Field Book's own track; the Column never moves for it. | Un accordo stabilisce la tonalità della canzone, poi senti due dei suoi accordi (la parte del basso, se la canzone ha le tracce separate). La prima fondamentale ti viene data; rispondi con il grado su cui va la seconda. Se sbagli, li senti di nuovo. La prova ha una valutazione a parte, quella del taccuino, e non muove mai la colonnina. |
| `merc-lines.meaning.home` | How surely you place a note in its key. | Con quanta sicurezza collochi una nota nella sua tonalità. |
| `merc-lines.meaning.gravity` | How surely you place any note over a key. | Con quanta sicurezza collochi una nota qualsiasi in una tonalità. |
| `merc-lines.meaning.the-pull` | How surely you feel where a note wants to go. | Con quanta sicurezza senti dove vuole andare una nota. |
| `merc-lines.meaning.cadence` | How surely you name a progression by ear. | Con quanta sicurezza nomini a orecchio una progressione di accordi. |
| `merc-lines.meaning.bassline` | How surely you follow the roots under a song. | Con quanta sicurezza segui le fondamentali sotto una canzone. |
| `merc-lines.meaning.leap` | How surely you name the distance between two notes. | Con quanta sicurezza nomini la distanza tra due note. |
| `merc-lines.meaning.contour` | How surely you hear which way a line moves. | Con quanta sicurezza senti in che direzione va una melodia. |
| `merc-lines.meaning.echo` | How surely you hold a phrase and give it back. | Con quanta sicurezza ricordi una frase e la ripeti. |
| `merc-lines.meaning.stack` | How surely you hear a chord's quality. | Con quanta sicurezza riconosci il tipo di un accordo. |
| `merc-lines.meaning.pulse` | How cleanly you give a rhythm back. | Con quanta precisione ripeti un ritmo. |
| `merc-lines.meaning.chart` | How cleanly you tap a written rhythm. | Con quanta precisione batti un ritmo scritto. |
| `merc-lines.meaning.subdivide` | How surely you hear the meter. | Con quanta sicurezza riconosci il tempo di una battuta. |

### The microphone, reminders, the connection, the songs

| Key | English | Italian |
| --- | --- | --- |
| `mic-refused.refused` | The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping. | Il microfono è disattivato per Mercury Pitch, quindi non è partito niente. Attivalo nelle impostazioni e ricomincia, oppure rispondi con i tasti. |
| `home-drill.micWaiting` | Waiting for the microphone… | In attesa del microfono… |
| `home-drill.unclear` | Did not catch that. Once more, louder and steadier. | Non ho sentito bene. Ancora una volta, più forte e più stabile. |
| `phrase-answer.waitingNote` | the mic opens after the phrase | il microfono si accende dopo la frase |
| `station-sheet.stayTapped.one` | {drills} stays tapped. | Solo con i tasti: {drills}. |
| `station-sheet.stayTapped.more` | {drills} stay tapped. | Solo con i tasti: {drills}. |
| `day-done.remind` | Remind me tomorrow at 8:30 | Ricordamelo domani alle 8:30 |
| `day-done.reminder` | Today's three are waiting in the Ear Lab. | Le tre prove di oggi ti aspettano nell’Ear Lab. |
| `day-done.refused` | Notifications are off for Mercury Pitch in Settings. | Le notifiche di Mercury Pitch sono disattivate nelle impostazioni. |
| `day-done.unavailable` | This device can't show reminders from Mercury Pitch. | Questo dispositivo non può mostrare promemoria di Mercury Pitch. |
| `day-done.failed` | The reminders couldn't be set. Try again. | I promemoria non sono stati impostati. Riprova. |
| `song-reading.unreachable` | The song could not be loaded. Check your connection, then open this page again. | La canzone non si è caricata. Controlla la connessione, poi riapri questa pagina. |
| `song-reading.unreadable` | The song could not be read. | L’analisi della canzone non è riuscita. |
| `song-reading.noStems` | This song has no vocal and instrumental stems yet. | La voce e la base di questa canzone non sono ancora separate. |
| `desk-view.failed` | The desk could not render its source. | Il mixer non è riuscito a preparare il suo mix. |
| `desk-view.note` | Every trial is a slice of the source rendered through the fault under test, on this device, with nothing prerecorded. The desk reads on its own plate. | Ogni domanda è un estratto del brano di partenza, mixato su questo dispositivo con il difetto da riconoscere: niente è registrato in anticipo. Il mixer ha i suoi risultati. |
| `ear-lab.cloud.colorLine` | Stack is one chord, Cadence a few in a row. The Desk wants a song of yours. | In “Accordi” ne senti uno alla volta, in “Cadenza” alcuni di seguito. Il mixer vuole una delle tue canzoni. |
| `ear-lab.cloud.wildLine` | Your own songs, read for the notes your voice lands on. | Le tue canzoni, analizzate per trovare le note su cui si posa la tua voce. |
| `ear-lab.cloud.noSongs` | No songs yet. Import one in the Karaoke room and its page appears here. | Ancora nessuna canzone. Importane una nella stanza Karaoke e la sua pagina apparirà qui. |
| `ear-lab.cloud.firstWildNote` | A drill on one of your own songs. | Una prova su una delle tue canzoni. |

## 3. Lines I am not sure of

The ten I am least sure of come first.

| | Key | English | Italian | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `ear-room.rulersScore` | … and ratings against items of frozen difficulty that keep rising. | … e valutazioni su domande di difficoltà fissa (numeri come l’Elo degli scacchi), che continuano a salire. | The same line without its parentheses | The English says nothing of chess. The glossary asks that the first line that explains a rating says what kind of number it is, and this is the only one that does. |
| 2 | `stations.settling` (also after `·` on Today, and under the number on a sheet's row) | settling | incerta | `instabile`, 52.2 of 62.9 px | The glossary's word agrees with `la valutazione`, and stands beside readings too, which are `il risultato`: `9,4 ¢ · incerta`. |
| 3 | `merc-lines.read.worse` | {reading}. One run is weather; the trend is what counts. | {reading}. Una sessione è come il meteo di un giorno; conta l’andamento. | `{reading}. Una sessione sola dice poco: conta l’andamento.` | The weather is no saying in Italian. With `come` it is understood, and it goes with the column of mercury. It takes four rows at 320 px, as in German; the other takes three, as in French and Spanish, and loses the picture. |
| 4 | `identification-drill.right` and every `right.*` of the threshold drills | Yes. / Right. | Sì. | `Giusto.` where the English has "Right." | The naming drills say "Yes." and the threshold drills "Right." of the same thing. `Giusto.` is a quiz's word and a grade. |
| 5 | `plate.whereItSlipped` | Where it slipped | Gli intoppi | `Primo intoppo`, the glossary's | The heading stands over all the slips of a run, counted, the most frequent first (`MercPlate.tsx`, `SlipList`). "The first snag" would not be true of it. |
| 6 | `contour-drill.alone.up`, `.down`, `.same` | Up, Down, The same | Una salita, Una discesa, Uguale | `Su`, `Giù`, the pads' words | The word stands in `Sì. Una salita.` and in `Una salita (la tua risposta: una discesa)`. Nobody says `Sì. Su.` |
| 7 | `stations.ratedPerSong` | rated per song | valutate per canzone | `valutazione per canzone`, 152.4 of 144 px | It agrees with `le prove`, which the card does not name. The noun is clearer and does not fit. |
| 8 | `desk-view.underTitle` | the mixing desk | la console di mixaggio | `il mixer dell’Ear Lab` | It stands right under the title `Mixer`. The glossary's word would say the title twice, so this one says what kind of mixer it is. |
| 9 | `ear-stage.begin` | Begin | Inizia | `Avvia` | The glossary has both: `Inizia` for Start and Begin, and `Avvia` for a thing that then runs by itself. Its short form `circa 50 domande · lascia un segno` was measured "beside a calibration's `Avvia`". A calibration does not run by itself: the singer answers. |
| 10 | `chart-drill.description`, its last sentence | Reading, where Pulse is dictation. | Questa è una lettura, “Pulsazione” è un dettato. | `Qui leggi il ritmo; in “Pulsazione” lo ripeti a orecchio.` | `lettura` and `dettato` are a music school's words, as in the English. Whoever never went to one thinks of a schoolbook. |
| 11 | `leap-drill.comparePick.*`, `stack-drill.comparePick.*`, `contour-drill.comparePick.*` | fifth (in "Compare: the fourth, then your fifth") | una quinta | `quinta`, bare, as the start message has it | The line is `Confronta: la quarta, poi la tua risposta, una quinta`. A bare noun between commas would be heard as a label. |
| 12 | `ear-headline.sealed` | Sealed {date}. | Calibrazione sigillata: {date}. | `Sigillata: {date}.`, the start message's | It follows `Mercury Index: 612.`, which is masculine, so `Sigillata` alone looked like a slip. |
| 13 | `report.indexWas` | On {date} it was {index}. | La precedente ({date}): {index}. | `Prima era {index} ({date}).`, the start message's | It follows `Calibrazione sigillata: 17 dic.` and speaks of the calibration before. `Prima era 598` would have the date before it for its subject. |
| 14 | `station-sheet.answerBy` | Answer by | Rispondi | `Come rispondere` | The heading and its two pills read as one line: `Rispondi`, `Con i tasti`, `Al microfono`. |
| 15 | `station-sheet.task.desk-colour` | The mixing desk, on your songs | Ascoltare il mix delle tue canzoni | `Il mixer, sulle tue canzoni` | The glossary wants an infinitive for a task, and the row's name says `Mixer` already. |
| 16 | `station-sheet.task.span` | How many notes hold | Ricordare quante più note puoi | `Quante note ricordi` | The same. |
| 17 | `field-book.unrated` | unrated | non valutata | `nessuna valutazione`, 231.7 of 239.3 px | It is said of the drill, and stands behind `24 note lunghe ·`. The other says it with no noun to look for, and is long. |
| 18 | `field-book.noneTile` | none found · {rating} | niente trovato · {rating} | `nessuna`, `nessuno` | One text for long notes, phrases and movements, which are not all feminine. |
| 19 | `plate.settling.other` and its sisters | Provisional: settling for {n} more answers | Provvisoria: servono ancora {n} risposte | `Ancora incerta: mancano {n} risposte` | It agrees with `la valutazione`, one line above. `Provvisoria` says it more plainly than `incerta`, and has the room here. |
| 20 | `merc-lines.compareHint` | Compare plays the two side by side. | Con “Confronta” senti le due risposte, una dopo l’altra. | `… senti i due suoni …` | The two are heard one after the other, never together, and they are intervals and chords as often as single sounds. |
| 21 | `ear-lab.cloud.colorLine` | … The Desk wants a song of yours. | … Il mixer vuole una delle tue canzoni. | `usa una delle tue canzoni` | `vuole` is the English's, and Merc speaks so. See also section 8, line 3. |
| 22 | `pulse-drill.measures` | {faculty} · rhythm | {faculty} · dettato | `{faculty} · ripetizione` | The station is called `Ritmo` itself, and `Ritmo · ritmo` says nothing. The drill's own text calls it a dictation. |
| 23 | `desk-view.ready` | On {source}: three drills, each on its own plate. | Brano: {source}. Tre prove, ognuna con il suo risultato. | `Tre prove sul brano: {source}.` | `{source}` is a title or `il loop dell’app`, so no preposition may stand before it. |
| 24 | `drift-drill.right.steady`, `.wrong.steady` | Right. It held steady. | Sì. È rimasto stabile. | `Sì. Il tempo è rimasto stabile.`, two rows at 320 px | One row, as in French and Spanish. The question has just named `il tempo`. |
| 25 | `home-drill.mic.answer` | Listening | Il microfono ascolta | `Microfono acceso`, the singing rooms' | The step stands between `La nota` and `Avanti`, where something happens; in the rooms the words name a state. |

## 4. Budgets raised

| File | Key | From | To | Text | Width | Slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/features/ear-lab/merc/drill-room.messages.ts` | `left` | 15 | 17 | `restano circa 50` | 100.7 px (100.8 with 88) | 108.3 px |
| `src/lib/ear/drills.messages.ts` | `theChart` | 11 | 13 | `A prima vista` | 101.2 px beside `2000 · 16esimi`; 94.9 px on Today | 107.2 px; 111.8 px |
| `src/features/ear-lab/field-book.messages.ts` | `rated` | 16 | 20 | `24 note lunghe · valutazione 1012` | 222.3 px | 239.3 px |
| `src/features/ear-lab/merc/merc-lines.messages.ts` | `mode` | 21 | 23 | `Vale per la valutazione · al microfono` | 228.2 px (`Sessione breve di oggi · al microfono` 228.7) | 248 px |

The start message gives 213.1 px for the field book's tile; its widest line in Italian is the one in the table.

Slots where Italian has less than 5 px to spare, for whoever changes a word there: `Attrazione` beside `2000 · voce 2000` (80.1 of 81.9), the interval names on Leap's pads
(76.2 of 77.5), `0 su 3 · circa 3 min` (117.5 of 120.4), `Il secondo, più acuto` (139.9 of 142), `nota grave` (55.9 of 58), `Impastato` in the plate's map (56.9 of 60).

One word is wider than its slot: `Suddivisione` in Merc's bubble over the bench at 320 px, 92.2 px alone, 96.8 with a full stop and 100.1 with a question mark, where the text has
89.7. It runs into the bubble's padding of 14 px and stays inside it (Spanish `Subdivisión?` has 91.3). A soft hyphen would mend that, and part the name on the plate's button,
`La prossima di oggi: Suddivi-`, so I took it out again.

## 5. The glossary

### Rows I propose

| English | Italian | Note |
| --- | --- | --- |
| Right.; Yes. (before a verdict) | `Sì.` | One word for both. |
| settling (a rating, or a reading) | `instabile`; after a station's name, `ancora instabile` | No gender, so it stands beside `la valutazione` and `il risultato`. 52.2 of 62.9 px; `Funzione · ancora instabile` 166.2 of 183. Now `incerta`. |
| up, down, the same, where the answer stands alone (Contour) | `Una salita`, `Una discesa`, `Uguale` | `Sì. Una salita.` The pads keep `Su`, `Giù`, `Uguale`. |
| the mixing desk, under its own title | `la console di mixaggio` | Only there. Everywhere else `il mixer`. |
| rendering the mix (the step after the stems are read) | `mixaggio delle tracce` | |
| low-mid, upper-mid (a band) | `medio-bassi`, `medio-alti`, with a word joiner behind the hyphen | |
| rated per song (the Songs' card) | `valutate per canzone` | 130.5 of 144 px. |
| {caption} holds at {level} | `{caption}: resta a {level}` | `ancora` would be heard as "another". |
| plays once (a pair, a question) | `un solo ascolto per coppia`, `per domanda` | |
| the root moves; to which degree? | `La fondamentale si sposta. Su quale grado?` | |
| the first mark (a practice run's, on a chart) | `il primo punto` | `Il segno` is what a calibration leaves. |
| side by side (two answers, heard) | `una dopo l’altra` | |
| reminders | `i promemoria` | |
| The desk's 6 strips (to a screen reader) | `Un mixer a 6 canali` | |
| an upright scale (the loupe's, to a screen reader) | `una scala graduata verticale` | `La scala` alone is the notes of a key. |

### Rows I think are wrong, or say too little

- **where it slipped: `Primo intoppo`.** Right in a run's caption (`primo intoppo: nota 6`), not as the plate's heading, which counts every slip. I wrote `Gli intoppi`.
- **settling: `incerta`.** See above.
- **section 4.6, "beside a calibration's `Avvia`".** The button says `Inizia`, by the glossary's own row for Start. The short form fits beside either.

## 6. English texts with two Italian ones

The list at the foot of the side-by-side has 130 English texts of this part; 77 of them differ only by a plural form (`{n} prova`, `{n} prove`) or a no-break space. The other 53:

| English | Italian | Reason |
| --- | --- | --- |
| Minor 2nd … Octave (12 texts) | `2ª minore` on a pad, `una seconda minore` in a sentence | A pad has a name, a sentence needs its article: `Era una seconda minore.` |
| minor third … octave (7) | `una terza minore` (Compare), `terza minore` (the Leap room) | The room's word stands before `più in alto`. |
| Major … Dominant 7th (6) | `Maggiore` on a pad, `un accordo maggiore` in a sentence | The same. |
| Mud … Narrow (6), and the six with their cause | `Impastato` on a pad, `un suono impastato` in a sentence | The same. Alone, the cause stands behind a colon, inside a sentence behind a comma. |
| Up; Down | `Su`, `Giù` on a pad; `Una salita`, `Una discesa` as an answer | Section 3, line 6. |
| The first; The second | `La prima` (a pair, a note), `Il primo` (a sound, a mix) | The noun's gender. |
| Chart | `A prima vista` (the drill's rating), `Spartito` (the row of the written bar) | The one is the drill's name, the other the thing one reads. |
| Sealed | `Sigillata` (a calibration), `Sigillato` (the Mercury Index) | The noun's gender. |
| Listening | `Ascolta` (the singer, while a question sounds), `Il microfono ascolta` (Home's step), `Microfono acceso` (the singing rooms) | English has one word for who listens. |
| root | `nota grave` (the arc of semitones), `fondam.` (a chord's discs) | An interval has no root; `fondamentale` is wider than the disc. |
| Yours | `Tu` (a row's name), `Tocca a te` (the bar that is the singer's) | |
| Time | `Ritmo` (the station), `Ora` (the crash screen's log) | |
| Clear | `Nitido` (how the room shows), `Elimina` (Storage, the log) | An adjective and a verb. |
| Open | `Pieno` (how the room shows), `Apri` | The same. |
| Soft | `Tenue` (how the room shows), `Morbido` (the click) | |
| Home | `Casa` (the drill), `A casa` (the microphone's sensitivity) | |
| Keep going | `Continua` (a run), `No, continua` (the first start's question) | The second answers a question. |
| Tap | `Batti` (the rhythm pad), `Con i tasti` (how to answer) | |

And the other way round, one Italian text for two English ones: "round", "question" and "trial" are all `la domanda`; "Detune" and "Gap" `la distanza`; "Boost" and "Shelf"
`l’enfasi`; "drill" and "instrument" `la prova`; "named", "tapped" and "sang" (the count of right answers) `giuste`. The first four are the glossary's.

## 7. English messages that cannot be said well in Italian as they are cut

| | Message | What Italian says now | What the code would have to do |
| --- | --- | --- | --- |
| 1 | `stations.settling`, one word for a rating and a reading | `9,4 ¢ · incerta` | A message for each, or a word with no gender (section 5). `stations.ts:171`, `StationSheet.tsx:257`, `MercBench.tsx:441`; a reading is settling after every short run (`instruments.ts:302`). |
| 2 | `drills.shortTempo`, `%` as a unit | `2,4 %` on the bench, on a sheet's row, in Merc's last line and in the report; `2,4%` in the verdict and in the picture | `withUnit` (`src/lib/i18n/format.ts:229`) puts a no-break space before every unit. For `%` it would have to ask `percentSign()`, which has none in Italian. German, French and Spanish write the space, so there it does not show. |
| 3 | Home's and Gravity's slips | `4: hai sentito 5, due volte.` | `HomeDrill.tsx:450` gives the plate no `answeredInLine`, as `IdentificationDrillView.tsx:336` does for the other drills. With one from `wild-drills.inLine`: `4: hai sentito il grado 5, due volte.` |
| 4 | `report.slipsMost` for Home | `Lo scambio più frequente: “4”, che senti come 5.` | Home's section in `report-data.ts:101` has no `inLine`; Leap, Stack and Contour have one. |
| 5 | `identification-drill.right` in Home, Gravity and two of the drills on songs, and `.missed` in those two | `Sì. 4.`; `3 (la tua risposta: il grado 5)`. After a sung answer Home says `Sì. Grado 4, in pieno sulla nota.` | The degree is handed over bare (`HomeDrill.tsx:222`; `revealTitle={nameOf}` in `WildHomeDrill.tsx:124` and `WildBasslineDrill.tsx:125`). A message like the other drills' `alone` would do, `Grado {degree}`. French and Spanish, which name a degree by its number too, have the same bare figure. |
| 6 | `instruments.clearedValue`, one word for a tile and for a sentence | `La suddivisione più fine: 16esimi`; `nessuna con terzine o 16esimi` | The tile has room for `16esimi` only; a sentence wants `sedicesimi`. A second message for `rhythm-lines.ts:35` and `ChartDrill.tsx:83`. |
| 7 | `plate.heardAs` | `Quarta : hai sentito una quinta` | The row is a flex line with a gap of 6 px between its parts (`MercPlate.tsx:221`, `slipWords`; `plate.module.css:270`), so the colon stands off its word. The words between the slots would have to keep their own spaces, with no gap. |

## 8. English lines that are not true of what the screen does

The Italian follows the English in each.

| | Key | English | What the screen does |
| --- | --- | --- | --- |
| 1 | `ear-headline.nothingNext` | Two minutes on Hairline is a first reading. | The button that starts the run says "about a minute" (`threshold-drill.practiceSub`). |
| 2 | `span-drill.description`, `span-drill.prompt` | Hold the whole phrase and it grows by a note, slip and it shortens. | It grows only after two whole phrases in a row (`src/lib/ear/staircase.ts`, two right answers make it harder, one miss easier). |
| 3 | `ear-lab.cloud.colorLine` | … The Desk wants a song of yours. | With no song open the desk runs on the app's own loop (`DeskView.tsx:106`), and says so. |
| 4 | `station-sheet.task.desk-colour` | The mixing desk, on your songs | The build without the Cloud has only the example songs, and `station-sheet.line.colour` says so there; the task on the row does not change (`merc-lines.ts:143`, `171`). In both builds it is one song. |
| 5 | `desk-view.note` | Every trial is a slice of the source rendered through the fault under test … | True of Critique. Color boosts a band and Weight adds a low shelf, and neither is a fault. |
| 6 | `station-sheet.line.time` | The Grid is pure listening. Pulse and The Chart want your taps. | Not wrong, but Drift and Subdivide are pure listening too. |

## 9. The glossary's open questions: where their words stand

**8, `valutazione`.** The word itself, 27 keys:

  - `day-done`: `moveKind.rating`
  - `desk-drills`: `critiqueDescription`
  - `echo-drill`: `description`, `singNote`
  - `field-book`: `rated`
  - `gravity-drill`: `description`
  - `home-drill`: `skipped`, `voiceRating`, `voiceRatingSet`
  - `identification-drill`: `ratingSource`, `ratingSourceSet`
  - `merc-lines`: `mode.rated`, `playsOnce.rated`, `untouched`, `untouchedSet`, `untouchedVoice`, `untouchedVoiceSet`
  - `plate`: `run.rated`, `run.pair`
  - `ear-room`: `rulersScore`
  - `station-sheet`: `rowSays.rating`, `rowSays.ratingSettling`
  - `subsets`: `ratingApart`
  - `wild-drills`: `homeDescription`, `echoDescription`, `echoSingNote`, `basslineDescription`

Words that agree with it, and would change with a masculine one (`il rating`, `il punteggio`): `field-book.unrated` (`non valutata`), `stations.settling`, `station-sheet.rowSays.ratingSettling`
and `day-done.moveKind.rating, settling` (`incerta`), `stations.higherIsStronger` and `plate.higherIsSurer` (`più alta, più sicura`), `plate.settling.*`, `plate.settlingCalls.*` and
`plate.settlingCharts.*` (`Provvisoria`), `stations.ratedPerSong` (`valutate`), `subsets.ratingApart` (`quella in`). And `ear-room.rulersScore` says that a `punteggio` can never show progress: that
word could not be the rating's name without another there.

**7, `Finezza`.** 3 keys, and `path.sealed.resolution` agrees with it:

  - `drills`: `facultyResolution`
  - `path`: `sealed.resolution`, `sealedNote.resolution`

If it becomes `Precisione`: `merc-lines.meaning.pulse` and `merc-lines.meaning.chart` say `con quanta precisione` of tapping a rhythm, and would want another word.

**5, `Nota tenuta`.** Not in this part. If Long note becomes `Nota lunga`, it shares its words with the notes a song's voice lands on, which are `note lunghe` here:

  - `field-book`: `landingsTile.one`, `landingsTile.other`, `landingsTile.many`
  - `lit-field-book`: `row.home`
  - `song-reading`: `landings.one`, `landings.other`, `landings.many`
  - `wild-drills`: `homeDescription`

**3, `esecuzione`.** Not in this part: one go at a drill is `la sessione`. If a take becomes `la prova`, the drills need another word, in 40 keys:

  - `bench`: `doneOf.other`, `doneOf.one`, `doneOf.many`, `instruments.other`, `instruments.one`, `instruments.many`
  - `day-done`: `reminder`
  - `desk-drills`: `critiqueDescription`
  - `desk-view`: `ready`
  - `drill-room`: `help`, `instrument`
  - `ear-headline`: `nothingNext`
  - `ear-lab.cloud`: `firstWildNote`
  - `leap-drill`: `description`
  - `merc-lines`: `newHere`, `drillsLeft.3`, `firstThree`, `benchDays.other`, `benchDays.many`
  - `path`: `firstReadingNote`, `firstWildNote`, `regulationNote`
  - `report`: `movedLine`, `noReadings.more`, `noMixUpsAtAll`
  - `ear-room`: `volumeName`, `paceNote`, `gridClick`, `clicksNote`, `rulersScore`
  - `station-sheet`: `instruments`
  - `stations`: `fromDrills.other`, `fromDrills.one`, `fromDrills.many`, `drills.other`, `drills.one`, `drills.many`
  - `wild-drills`: `homeDescription`, `echoDescription`, `basslineDescription`

**1, 2, 4 and 6** (the letters, the levels, First note, Lip roll) touch no line of this part. Home's text speaks of `il grado 6` and `il grado 5` where the English says La and Sol, as the
glossary has it for every degree.
