# Italian, part 2 of 5: the singing

Done: all 47 files of the list are written, loaded and committed on `feat/native-v1-i18n-it-2` (last commit `212fddd59`). Nothing is pushed, no permission was
denied, and nothing kept me from finishing.

Four things need a decision from you:

1. **`Merc la canta per primo`** ("Merc sings it first") follows the glossary, and in two of its places `la` points at nothing, or at the wrong thing (section 3, line 1).
   I would write `Merc canta per primo`.
2. **The pills say `4 salti verso C♯4`, as the glossary has it, and Merc says `intorno a C♯4`.** `verso` can be heard as "toward". `intorno a` fits at 390 and 360 px,
   and at 320 px it is up to 21 px wider than its head, though still on the screen (section 3, line 2).
3. **Some of Merc's English lines are not true every time they are said** (section 8), in every language. "Next key", "Next leap", "Next line" and
   "Next phrase" are also said after the last round, and "try the next level" also at Professional, which is the last. The Italian follows the English; the cure is a condition
   in each room's code, as Lip roll and Ng slides already have one, or other words. The "Next" lines have no recording; the three with "the next level" do.
4. **`voice-rest.due`** hands over its second number bare, so Italian has to write `per 5 min` in the middle of a sentence (section 7).

Nobody has looked at my last commits in a browser. Widths and rows were worked out from the app's own font files.

## 1. Commit, counts, tests

| Commit | |
| --- | --- |
| `9a82cdaa9` | feat(i18n): First note and the Warm-up in Italian |
| `15d0dc288` | feat(i18n): Echo in Italian |
| `75d5cca91` | feat(i18n): Home note in Italian |
| `d1d034af0` | feat(i18n): Leap in Italian |
| `81cd53249` | feat(i18n): Harmony in Italian |
| `1768f68e3` | feat(i18n): Lip roll in Italian |
| `1bb5e0ff8` | feat(i18n): Ng slides in Italian |
| `a98c1b0ee` | feat(i18n): Long note in Italian |
| `53b4232cf` | feat(i18n): The exercise picker in Italian |
| `2ba2253dd` | feat(i18n): The Sing room and the microphone in Italian |
| `7531b6235` | feat(i18n): The room kit and the demo's words in Italian |
| `73688a5e5` | feat(i18n): Free runs, voices, levels and the voice rest in Italian |
| `8c3bce209` | feat(i18n): The rooms' pictures in Italian |
| `2d7b14679` | fix(i18n): Six Italian lines of the singing rooms read plainly |
| `a8e9ab3b1` | feat(i18n): The singing rooms load their Italian |
| `7f2f37774` | fix(i18n): Home note's chords in the glossary's Italian words |
| `ddec2c966` | fix(i18n): First note says whose voice it is in Italian |
| `1f5323e53` | fix(i18n): Hold small words to their noun in Merc's Italian lines |
| `212fddd59` | fix(i18n): The Sing room's demo line names a refused microphone in Italian |

47 surfaces, 790 keys, 1,084 texts (every plural form counted), 47 loaders, no budget raised. Author and committer are aetheris007 on every commit, with no trailers.

The last lines of the two tests, run on the text of the last commit:

```
src/lib/i18n/catalogs.test.ts
 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  20:17:18
   Duration  5.58s

apps/mercurypitch/src/i18n-catalogs.test.ts
 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  20:17:25
   Duration  2.98s
```

## 2. Money, deleting, time limits, the server, the microphone

No-break spaces are shown as spaces. The plural form for whole millions is left out. An empty English cell is a form that only Italian needs.

### Money and what comes with Mercury Pitch Cloud

| Key | English | Italian |
| --- | --- | --- |
| `ear-rooms-cloud.premium` | Premium | Premium |
| `warm-up-cloud.premium` | Warm up with Premium | Scalda la voce con Premium |
| `warm-up-cloud.freeUsed` | You've used your free warm-up. | Hai usato il tuo riscaldamento gratuito. |
| `free-taste-cloud.runs.one` | {n} free run | {n} sessione gratuita |
| `free-taste-cloud.runs.other` | {n} free runs | {n} sessioni gratuite |
| `free-taste-cloud.runsLeft.one` | {n} free run left | {n} sessione gratuita |
| `free-taste-cloud.runsLeft.other` | {n} free runs left | {n} sessioni gratuite |
| `free-taste-cloud.runsUsed` | Free runs used | 0 sessioni gratuite |
| `free-taste-cloud.warmUp` | Your free warm-up | Il tuo riscaldamento gratuito |
| `free-taste-cloud.warmUpUsed` | Free warm-up used | Riscaldamento gratuito usato |
| `first-note-songs-cloud.splitFirst` | Split a song in the Karaoke room first | Prima separa una canzone in voce e base nella stanza Karaoke |
| `first-note-songs-cloud.noSongs` | No songs of your own yet | Ancora nessuna canzone tua |
| `first-note-songs-cloud.noSongsLine` | First note plays a song you have split into its voice and its band, and stops where its singer comes in. | “Prima nota” suona una canzone che hai separato in voce e base, e si ferma dove entra il canto. |
| `first-note-songs-cloud.stepPick` | Pick a song from Files | Scegli una canzone da “File” |
| `first-note-songs-cloud.stepSplit` | Our servers take the voice out | I nostri server tolgono la voce |
| `first-note-songs-cloud.stepSing` | Come in on its first note, here | Qui, entra sulla prima nota del canto |
| `first-note-songs-cloud.ownSongs` | Sing your own songs | Canta le tue canzoni |
| `first-note-songs.examplesLine.other` | {n} songs that come with the app | {n} canzoni incluse nell’app |
| `first-note-songs.examplesLine.one` |  | {n} canzone inclusa nell’app |
| `room-pictures.included` | Included | Incluso |
| `room-pictures.line.karaoke-theatre` | Included stage | Palco incluso |
| `room-pictures.notSelected` | That background could not be selected. Try again. | Non è stato possibile scegliere questo sfondo. Riprova. |

### The server, and the voice of a song

| Key | English | Italian |
| --- | --- | --- |
| `first-note-songs.split.other` | {n} split | {n} separate in voce e base |
| `first-note-songs.split.one` |  | {n} separata in voce e base |
| `first-note-songs.tooLong.phone` | Left out: too long for this phone to read | Esclusa: troppo lunga da analizzare su questo telefono |
| `first-note-songs.tooLong.iPad` | Left out: too long for this iPad to read | Esclusa: troppo lunga da analizzare su questo iPad |
| `first-note-songs.tooLong.tablet` | Left out: too long for this tablet to read | Esclusa: troppo lunga da analizzare su questo tablet |
| `first-note-songs.noVoice` | Left out: there is no voice in it to read | Esclusa: nessuna voce da analizzare |
| `first-note-songs.unreadable` | Could not read this song | L’analisi non è riuscita |
| `first-note-songs.whyNoNotes` | We found no notes in its voice to read. | Nella voce della canzone non abbiamo trovato note da analizzare. |

### What is kept, and what is deleted

| Key | English | Italian |
| --- | --- | --- |
| `sing-take.discard` | Discard | Scarta |
| `sing-take.keep` | Keep | Conserva |
| `sing-take.keepWhere.phone` | Keep stores it on this phone. | Se la conservi, resta su questo telefono. |
| `sing-take.keepWhere.iPad` | Keep stores it on this iPad. | Se la conservi, resta su questo iPad. |
| `sing-take.keepWhere.tablet` | Keep stores it on this tablet. | Se la conservi, resta su questo tablet. |
| `sing-take.empty` | No takes kept yet. | Ancora nessuna esecuzione conservata. |
| `sing-take.history` | Against your own history: on {date} you touched {low} to {high} and held within {cents}. | Per confronto, la tua ultima esecuzione conservata ({date}): da {low} a {high}, note tenute entro {cents}. |
| `sing-take.historyNoRange` | Against your own history: on {date} you held within {cents}. | Per confronto, la tua ultima esecuzione conservata ({date}): note tenute entro {cents}. |
| `sing-take.listTitle` | Your takes | Le tue esecuzioni |
| `sing-take.remove` | Remove | Elimina |
| `sing-take.removeTake` | Remove the take from {when} | Elimina l’esecuzione: {when} |
| `sing-room.pickerCaption` | The room is the photograph behind your line. Your choice stays on this device. | La stanza è la fotografia dietro la tua linea. La tua scelta resta su questo dispositivo. |
| `sing-room.removeSong` | Remove | Rimuovi |
| `harmony.waysKept` | The room keeps your choice for next time. | La stanza ricorda la tua scelta per la prossima volta. |

### The microphone: when it is on, and what it hears

| Key | English | Italian |
| --- | --- | --- |
| `sing-room.restBody` | The microphone stays off until you tap. | Il microfono resta spento finché non tocchi il pulsante. |
| `sing-room.primingTitle` | Hear your voice as a line | La tua voce diventa una linea |
| `sing-room.primingBody` | Mercury Pitch listens while you sing and draws your pitch on screen. Only you can hear you. | Mercury Pitch ti ascolta mentre canti e disegna la tua intonazione sullo schermo. Solo tu puoi sentire la tua voce. |
| `sing-room.deniedTitle` | The microphone is off, so this is a demo line, not yours. | Il microfono è disattivato, quindi questa linea è una demo, non la tua. |
| `sing-room.deniedBody` | Turn on the microphone in Settings and the line becomes yours. Every room still opens without it. | Attiva il microfono nelle impostazioni e la linea diventa la tua. Ogni stanza si apre anche senza. |
| `sing-room.openSettings` | Open Settings | Apri le impostazioni |
| `sing-room.traceSilent` | Silent pitch trace, waiting for your first note. The microphone is off. | La linea della tua voce, ferma in attesa della prima nota. Il microfono è spento. |
| `sing-room.traceDemo` | Demo pitch trace, pre-recorded. The microphone is off. | La linea di una voce, in una demo preregistrata. Il microfono è disattivato. |
| `sing-room.listening` | Listening | Microfono acceso |
| `sing-room.paused` | Paused | In pausa |
| `sing-room.micOff` | Mic off | Microfono spento |
| `sing-room.micListening` | Listening. Tap to mute the microphone | Microfono acceso. Tocca per spegnerlo |
| `sing-room.micOffListen` | Microphone off. Tap to listen again | Microfono spento. Tocca per riaccenderlo |
| `sing-room.micOffStart` | Microphone off. Tap to sing a note | Microfono spento. Tocca per cantare una nota |
| `sing-options.micOnArrivalRow` | Microphone: on when the room opens | Microfono: acceso quando apri la stanza |
| `sing-options.micOnArrival` | Microphone on when the room opens | Microfono acceso quando apri la stanza |
| `room-kit.micWait` | Wait for your turn. Tap to stop | Aspetta il tuo turno. Tocca per interrompere |
| `room-kit.micListening` | Listening. Tap to stop | Microfono acceso. Tocca per interrompere |
| `room-kit.micOff` | Microphone off | Microfono spento |
| `room-kit.micOpening` | Opening the microphone | Accensione del microfono |
| `room-kit.micSettle` | Listening for your note. Tap to stop | Il microfono aspetta la tua nota. Tocca per interrompere |
| `room-kit.micFailed` | The microphone did not open. Check that no other app is using it, then try again. | Il microfono non si è acceso. Controlla che non lo stia usando un’altra app, poi riprova. |
| `room-kit.micRefused` | Merc needs the microphone to hear you. Allow it in Settings, then try again. | A Merc serve il microfono per sentirti. Consentilo nelle impostazioni, poi riprova. |
| `room-kit.micRefusedSettings` | Merc needs the microphone to hear you. Allow it in Settings. | A Merc serve il microfono per sentirti. Consentilo nelle impostazioni. |
| `room-kit.openSettings` | Open Settings | Apri le impostazioni |
| `harmony.togetherLine` | You sing while he does. Headphones on, so the mic hears only you. | Canti mentre canta lui. Usa cuffie o auricolari, così il microfono sente solo te. |
| `long-note.hearAfterTake` | Hear {note} after the take: the mic is listening. | Potrai sentire {note} dopo l’esecuzione: il microfono ascolta. |
| `echo-merc.restOff` | No voice for a minute, so the mic is off. Tap it to sing. | Un minuto senza sentirti: il microfono si è spento. Toccalo per cantare. |
| `echo-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | Hai lasciato l’app e la sessione si è fermata. Tocca il microfono per ricominciare. |
| `lip-roll-merc.restOff` | No sound for a minute, so the mic is off. Tap it to start again. | Un minuto senza suoni: il microfono si è spento. Toccalo per ricominciare. |
| `lip-roll-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | Hai lasciato l’app e la sessione si è fermata. Tocca il microfono per ricominciare. |
| `ng-slides-merc.restOff` | No hum for a minute, so the mic is off. Tap it to start again. | Un minuto senza “ng”: il microfono si è spento. Toccalo per ricominciare. |
| `ng-slides-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | Hai lasciato l’app e la sessione si è fermata. Tocca il microfono per ricominciare. |
| `long-note-merc.restQuiet` | No voice for a minute, so the mic is off. Tap it to sing. | Un minuto senza sentirti: il microfono si è spento. Toccalo per cantare. |
| `long-note-merc.restAgain` | Mic off after a quiet minute. Tap it to go again. | Microfono spento dopo un minuto senza sentirti. Toccalo per ricominciare. |
| `long-note-merc.leftStopped` | The note stopped when you left. Tap the mic to go again. | Hai lasciato l’app e la nota si è fermata. Tocca il microfono per ricominciare. |
| `first-note-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi. |
| `home-note-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi. |
| `leap-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi. |
| `harmony-merc.silentRun` | I didn't hear a voice that run. Tap the mic when you're ready. | Questa volta non ho sentito nessuna voce. Tocca il microfono quando vuoi. |
| `first-note-merc.songFailed` | That song wouldn't play just now. Tap the mic to try again. | La canzone non è partita. Tocca il microfono per riprovare. |
| `mic-feedback.micOff` | Your mic is off. Turn it on to be heard and scored while you play along. | Il microfono è spento. Accendilo, così l’app ti sente e conta le note intonate mentre segui la melodia. |
| `mic-feedback.noInput` | Your mic is on, but no usable input is reaching Mercury Pitch. Check the selected input and close other tabs or apps using it. | Il microfono è acceso, ma a Mercury Pitch non arriva nessun segnale utile. Controlla l’ingresso scelto e chiudi le altre app o schede del browser che lo usano. |
| `mic-feedback.tooQuiet` | Input is too weak for pitch tracking. Move closer, check the input gain, and close other tabs or apps using this mic. | Il segnale è troppo debole per seguire la tua intonazione. Avvicinati, controlla il volume d’ingresso e chiudi le altre app o schede del browser che usano questo microfono. |
| `mic-feedback.nudge` | Your mic is off. Enable it so your practice is heard and scored. You can always toggle it with the mic button. | Il microfono è spento. Accendilo, così l’app ti sente e conta le note intonate. Puoi accenderlo e spegnerlo quando vuoi con il pulsante del microfono. |
| `mic-feedback.noisy` | Background noise is triggering false notes. Try the "Noisy" setting, or move somewhere quieter. | Il rumore di fondo fa comparire note che nessuno canta. Prova l’impostazione “Rumoroso”, o spostati in un posto più silenzioso. |
| `mic-feedback.noisyStill` | Background noise is still triggering false notes. A quieter spot will score truer. | Il rumore di fondo fa ancora comparire note che nessuno canta. In un posto più silenzioso il punteggio sarà più fedele. |
| `mic-feedback.calibrating` | Calibrating. Stay quiet for a moment… | Calibrazione: resta in silenzio per un momento… |
| `mic-feedback.calibrated.quiet` | Mic sensitivity set to "quiet" (room noise). | Sensibilità del microfono: “Silenzioso” (rumore di fondo). |
| `mic-feedback.calibrated.home` | Mic sensitivity set to "home" (room noise). | Sensibilità del microfono: “A casa” (rumore di fondo). |
| `mic-feedback.calibrated.noisy` | Mic sensitivity set to "noisy" (room noise). | Sensibilità del microfono: “Rumoroso” (rumore di fondo). |
| `mic-latency.noMicrophone` | The microphone could not be opened. Allow microphone access and try again. | Il microfono non si è acceso. Consenti l’accesso al microfono e riprova. |
| `mic-latency.nothingRecorded` | Nothing was recorded. Check the microphone and try again. | Il microfono non ha sentito nulla. Controllalo e riprova. |
| `mic-latency.tooLate.airplay` | {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner. | {from} riproduce il suono con circa {seconds} s di ritardo, troppo per cantarci sopra, quindi nessun valore è stato conservato. Se alla TV arriva solo il suono, usa invece “Duplica schermo”: manda l’immagine insieme al suono, e molto prima. |
| `mic-latency.tooLate.hdmi` | {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Turn on the TV's game mode, if it has one, and try again. | {from} riproduce il suono con circa {seconds} s di ritardo, troppo per cantarci sopra, quindi nessun valore è stato conservato. Attiva la modalità gioco della TV, se ce l’ha, e riprova. |
| `mic-latency.tooLate.bluetooth` | {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Use the built-in speaker, or a wired one, instead. | {from} riproduce il suono con circa {seconds} s di ritardo, troppo per cantarci sopra, quindi nessun valore è stato conservato. Usa invece l’altoparlante integrato, o una cassa collegata con un cavo. |
| `mic-latency.clear` | Clear offset | Azzera il valore |
| `mic-latency.cleared` | Microphone latency offset cleared. | Compensazione della latenza del microfono azzerata. |
| `mic-latency.clearedOnRoute` | Microphone latency offset cleared for {route}. | Compensazione della latenza del microfono azzerata per {route}. |
| `mic-latency.currentNotOnRoute` | Currently set to {latency} for this input, not yet measured on {route}. A run now keeps one for {route} alone. | Valore attuale: {latency} per questo ingresso, non ancora misurato con {route}. Se lo misuri adesso, il nuovo valore varrà solo con {route}. |

### Time limits

| Key | English | Italian |
| --- | --- | --- |
| `exercises.warmUpLine` | Five stops, about four minutes, then a song. | Cinque tappe, circa quattro minuti, poi una canzone. |
| `long-note-demo.twelve` | 12 seconds on the line fill it halfway. | 12 secondi sulla linea riempiono mezza lanterna. |
| `long-note-merc.fullKeepGoing` | 12 seconds, half full. Keep going for the top. | 12 secondi, piena a metà. Tieni fino in cima. |
| `long-note-merc.resultTwelve` | Nice hold. 12 seconds on the note fill it halfway. | Ben tenuta. 12 secondi sulla nota riempiono mezza lanterna. |
| `long-note-merc.resultLonger` | Past 12 seconds on {note}. Hold on longer for the top. | Oltre 12 secondi su {note}. Tienila più a lungo per riempire la cima. |
| `long-note-merc.resultSteadier` | Past 12 seconds on {note}. A steadier note fills the top. | Oltre 12 secondi su {note}. Una nota più stabile riempie la cima. |
| `voice-rest.due.other` | {n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop. | {n} minuti di canto. Riposa la voce per {rest} min. Il timer riparte quando ti fermi. |
| `voice-rest.due.one` |  | {n} minuto di canto. Riposa la voce per {rest} min. Il timer riparte quando ti fermi. |
| `voice-rest.over.one` | Break over: your voice has had {n} minute off. Ready when you are. | Pausa finita: la tua voce ha riposato per {n} minuto. Si riprende quando vuoi. |
| `voice-rest.over.other` | Break over: your voice has had {n} minutes off. Ready when you are. | Pausa finita: la tua voce ha riposato per {n} minuti. Si riprende quando vuoi. |
| `voice-rest.singing` | Singing, {time} until a break is due | Stai cantando, mancano {time} alla pausa |
| `voice-rest.resting` | Resting your voice, {time} left | La tua voce riposa, mancano {time} |
| `voice-rest.rest` | Rest | Pausa |
| `voice-rest.resume` | Resume | Riprendi |
| `voice-rest.startTip.other` | Start the {n}-minute break now | Inizia ora la pausa di {n} minuti |
| `voice-rest.startTip.one` |  | Inizia ora la pausa di {n} minuto |
| `voice-rest.endTip` | End the break and go back to singing | Termina la pausa e torna a cantare |
| `voice-rest.startName.other` | Rest: start the {n}-minute break now. {state}. | Pausa: inizia ora la pausa di {n} minuti. {state}. |
| `voice-rest.startName.one` |  | Pausa: inizia ora la pausa di {n} minuto. {state}. |
| `voice-rest.endName` | Resume: end the break and go back to singing. {state}. | Riprendi: termina la pausa e torna a cantare. {state}. |

"{n} free runs left" and "{n} free runs" are one Italian text, and "Free runs used" is `0 sessioni gratuite`: the glossary's rows for that chip, which has 23 characters.

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| # | Key | English | Italian | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `demo-words.cardLine`, `exercises.mercFirst` | Merc sings it first. Turn your sound on. / Merc sings it first | Merc la canta per primo. Attiva l’audio. / Merc la canta per primo | `Merc canta per primo.` | The glossary's row, followed. On the card of a demonstration nothing stands before it that `la` could mean, and on Lip roll's card the last thing named is `la baia`. |
| 2 | `lip-roll.breaksNear`, `lip-roll.jumpsNear`, `ng-slides.jumpsNear` | {n} breaks near {note} / {n} jumps near {note} | {n} interruzioni verso {note} / {n} salti verso {note} | `{n} interruzioni intorno a {note}`, `{n} salti intorno a {note}` | The glossary's row, followed. `verso` can be heard as "toward", and Merc says `intorno a` of the same thing. With the pill's own edge, `2 interruzioni verso C♯4` is 185.6 px and `2 interruzioni intorno a C♯4` 207.5 (213.4 with 12), in 262, 232 and 192 px at 390, 360 and 320. `12 salti intorno a C♯4` is 164.2. |
| 3 | `warm-up.again` | Again | Ripeti | `Ripeti la tappa`, the glossary's | Not kept: beside it the stop's line has 119.4 px at 360 and 79.4 at 320, and `Intonate: 25 su 25` is wider than that. With `Ripeti` it has 185.1 and 145.1. |
| 4 | `first-note.cameInLow`, `first-note.cameInHigh` | Came in low / Came in high | Entrata sotto la nota / Entrata sopra la nota | `Sotto la nota`, `Sopra la nota` | `Entrata` says it is about coming in, and could be read as an entrance. It is on a chip, alone. |
| 5 | `first-note-merc.introEntry` | When the band stops, come in on the first note, in any octave. The line shows once you do. | Quando la band si ferma, entra sulla prima nota, in qualsiasi ottava. La linea appare dopo. | `La linea appare appena entri.` | That is what the English says, and it is not true at Professional, where the same line is heard. `dopo` is true at both, and vaguer. |
| 6 | `long-note-merc.againTwo` | Round two. Breathe in first. | Ancora una volta. Prima inspira. | `Secondo giro. Prima inspira.` | The app takes this line and `Same note, fresh breath.` in turn at every Again, so it is also heard before a third or a fourth try, where `secondo` would be wrong (section 8). |
| 7 | `leap.levelLearning`, `leap.levelSinger` | Fourths and fifths up. Merc sings both notes and names the song, then you match him. / Fourths, fifths and sixths up. Merc sings his note and names the song; you find the leap. | Quarte e quinte verso l’alto. Merc canta le due note e nomina la canzone, poi le ripeti tu. / Quarte, quinte e seste verso l’alto. Merc canta la sua nota e nomina la canzone. Il salto lo trovi tu. | `dice il titolo della canzone` | `nominare` is one verb for the leap and the song, as "names" is. It is a little bookish for a song. |
| 8 | `sing-take.heldWithin` | Held within | Scarto dalla nota | `Scarto`, the glossary's | Not kept: the button under it is `Scarta`, and the two would stand on one card. |
| 9 | `room-kit.stopOf` | {name} {index} of {n} | {name} {index} di {n} | `Riscaldamento: tappa 2 di 5` | 187.0 px; the chip has 160 px for its words at 320. `Riscaldamento 2 di 5` is 140.3, but two of what? |
| 10 | `warm-up.today` | {done} of {n} today | Tappe di oggi: {done} su {n} | `Oggi: 3 su 5` | The noun is needed (three of five what), and it makes the line long. |
| 11 | `lip-roll.lit`, `ng-slides.lit` | of the waves lit / of the bridge lit | di onde illuminate / di ponte illuminato | `delle onde illuminate`, `del ponte illuminato` | Under a big "86%". With the article it is heard as "of the lit waves". Mine goes on as `86% di luce` does on the exercise's card. |
| 12 | `long-note-merc.brimLetGo`, `long-note-merc.brimGo` | Full to the top. You can let go now. / Full to the brim. Let go when you like. | Piena fino in cima. Ora puoi lasciarla. / Piena fino all’orlo. Lasciala quando vuoi. | `Ora puoi lasciare la nota.`, `Lascia la nota quando vuoi.` | `la` is the note, as in the glossary's `Puoi lasciarla.`, but `Piena` before it is the lantern. The first other choice fills its 46 characters, the second needs 48. |
| 13 | `first-note-merc.allOn` | Every entry on the note. You hear where a song wants you. | Tutte le entrate sulla nota. Sai sentire dove ti aspetta una canzone. | `Senti dove una canzone ti vuole.` | "Wants you" said word for word is odd in Italian. |
| 14 | `first-note-songs.split` | {n} split | {n} separate in voce e base | `{n} separate` | A count with only an ending beside it does not say what was done to the songs. |
| 15 | `first-note-songs.unsteady` | {n} start with no clear note: the voice slides, rasps or wavers into it. | {n} iniziano senza una nota netta: la voce della canzone scivola, graffia o trema prima di arrivarci. | `il canto scivola, graffia o trema` | `il canto` is the glossary's word for the singer on a recording. A voice can scratch; singing cannot. |
| 16 | `first-note-help.clearLine` | The singer lands on it straight away, with no slide, rasp or growl into it. | La voce della canzone la prende subito, senza arrivarci scivolando, graffiando o ringhiando. | `senza scivolate, graffi o ringhi` | Three nouns are shorter, and `graffi` are scratches on a car. |
| 17 | `echo-merc.slidLand` | Land on each note before you move on. | Centra ogni nota prima di passare alla successiva. | `Raggiungi ogni nota` | `Centra` is what one does with a target. `Raggiungi` says nothing of hitting it well. |
| 18 | `echo-merc.endsSlipped` | The last notes slipped. Hold the end of each phrase a moment. | Le ultime note hanno ceduto. Tieni un momento la fine di ogni frase. | `Le ultime note si sono perse.` | `cedere` is used of a voice that gives way at the end of a phrase, and is a little strong. |
| 19 | `lip-roll-merc.jump`, `lip-roll-merc.break`, `lip-roll-merc.resultFlip`, `lip-roll-merc.resultBreaks`, `ng-slides-merc.jump` | A jump near {note}. Go through it slowly. / The sound stopped near {note}. Keep the air going through it. / It jumps near {note} every time. Slow down through that spot. / The sound stops near {note}. Take a bigger breath and keep the air going. / That jumped near {note}. Slide through it slowly. | Un salto intorno a {note}. Passaci lentamente. / Il suono si è fermato intorno a {note}. Passaci senza fermare il fiato. / La voce salta ogni volta intorno a {note}. Rallenta in quel punto. / Il suono si ferma intorno a {note}. Prendi più fiato e fallo scorrere. / Un salto intorno a {note}. Passaci lentamente, scivolando. | `verso {note}` | See line 2. Whichever word you choose, the pills and Merc should say the same. |
| 20 | `lip-roll-merc.resultShort` | The tops fell short. Ride each wave all the way up. | La voce è rimasta sotto le cime. Segui ogni onda fino in cima. | `Le cime erano calanti.` | That is Merc's line for tops that are out of tune (Ng slides). Here the voice did not get there. |
| 21 | `harmony-merc.shortOf.above`, `harmony-merc.shortOf.below`, `harmony-merc.overPast.above`, `harmony-merc.overPast.below` | Short of it. Listen: {from}, then {note} above it. / Short of it. Listen: {from}, then {note} below it. / Past it. Listen: {from}, then {note} above it. / Past it. Listen: {from}, then {note} below it. | Troppo in basso. Ascolta: {from}, poi {note} sopra. / Troppo in alto. Ascolta: {from}, poi {note} sotto. / Troppo in alto. Ascolta: {from}, poi {note} sopra. / Troppo in basso. Ascolta: {from}, poi {note} sotto. | `Troppo corto`, `Troppo lungo`, as in Leap | There is no leap in Harmony, only a note that is too low or too high. |
| 22 | `leap-merc.overPast.up` | Past it. Listen: {from}, up to {note}. | Troppo lungo. Ascolta: da {from} si sale a {note}. | `Hai saltato oltre.` | `Troppo lungo` is said of the leap, beside `Troppo corto`. |
| 23 | `long-note-merc.lockHold` | On {note}. Hold it there. | Su {note}. Tienila così. | `Tienila lì.` | `lì` is a place, and could be a place in the room. |
| 24 | `long-note-demo.score` | Steadier holds score higher. | Una nota più stabile vale di più. | `Più la nota è stabile, più alto è il punteggio.` | Exact, and longer by almost half. |
| 25 | `ng-slides-merc.onKeep` | On the line. Keep sliding. | Sulla linea. Continua a far scivolare la voce. | `Sulla linea. Continua così.` | The glossary's `far scivolare la voce` makes it long. |
| 26 | `lip-roll.levelSinger`, `ng-slides.levelSinger` | Steady waves, closer to the dots. The next note still plays in every breath. / Steady slides, closer to the line. The next note still plays in every breath. | Onde a velocità media, con meno margine intorno ai puntini. Anche qui, a ogni respiro senti la nota successiva. / Sirene a velocità media, con meno margine intorno alla linea. Anche qui, a ogni respiro senti la nota successiva. | `più vicino ai puntini` | "Closer to the dots" is about how much room there is, not about where the singer stands. |
| 27 | `home-note-merc.noneLearning` | Home takes a few runs. At Learning, I sing it first and you match me. | La nota di casa arriva dopo qualche sessione. Al livello Base la canto prima io e tu la ripeti. | `Per la nota di casa ci vuole qualche sessione.` | The other choice is how Harmony and Leap say it. "Home" arrives, in the picture of this room. |
| 28 | `long-note.levelLearning` | More room around the note. A wobble or a natural vibrato still fills the top. | Più margine intorno alla nota. La lanterna si riempie fino in cima anche se la voce oscilla o ha un vibrato naturale. | `trema` | "A wobble" is wider and slower than a tremble. |
| 29 | `sing-take.history` | Against your own history: on {date} you touched {low} to {high} and held within {cents}. | Per confronto, la tua ultima esecuzione conservata ({date}): da {low} a {high}, note tenute entro {cents}. | `Rispetto alla tua storia: …` | The code compares with the last take that was kept, so the line says so. |
| 30 | `sing-room.primingTitle` | Hear your voice as a line | La tua voce diventa una linea | `Vedi la tua voce come una linea` | "Hear your voice as a line" mixes two senses on purpose. Italian would sound like a mistake. |
| 31 | `sing-room.playAgain` | Play again | Riproduci di nuovo | `Ricomincia` | `Ricomincia` starts a run of an exercise over. Here a melody is played. |
| 32 | `sing-room.coachBody` | How far off you are, in cents. Tap it for your takes. | Lo scarto dalla nota, in cent. Tocca e vedi le tue esecuzioni. | `Quanto manca alla nota, in cent.` | `Lo scarto` is the glossary's word for how far off a note is. |
| 33 | `mic-feedback.tooQuiet` | Input is too weak for pitch tracking. Move closer, check the input gain, and close other tabs or apps using this mic. | Il segnale è troppo debole per seguire la tua intonazione. Avvicinati, controlla il volume d’ingresso e chiudi le altre app o schede del browser che usano questo microfono. | `il guadagno` | The word on a mixing desk. On a computer's sound settings it is `il volume d’ingresso`. |
| 34 | `sing-options.setup` | Setup | Preparazione | `Prima di iniziare` | `Impostazioni` is Settings. `Preparazione` can sound like a recipe. |
| 35 | `scrubber.position` | Playback position | Posizione di riproduzione | `Posizione nella canzone` | It also stands under a take, which is no song. |
| 36 | `voice-rest.due` | {n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop. | {n} minuti di canto. Riposa la voce per {rest} min. Il timer riparte quando ti fermi. | `quando smetti di cantare` | Exact, and 94 characters where 88 are allowed. |
| 37 | `voice-rest.over` | Break over: your voice has had {n} minutes off. Ready when you are. | Pausa finita: la tua voce ha riposato per {n} minuti. Si riprende quando vuoi. | `Quando vuoi, si riprende.` | No person, so no gender, and a little like a schoolteacher. |
| 38 | `voice-rest.singing` | Singing, {time} until a break is due | Stai cantando, mancano {time} alla pausa | `Canto: {time} alla pausa` | It also shows while the singer is silent (section 8). |
| 39 | `room-pictures.line.piano-afterglow`, `room-pictures.line.piano-nocturne-studio`, `room-pictures.line.sing-choir-room`, `room-pictures.line.ear-regulator-room`, `room-pictures.line.karaoke-broadway-theater`, `room-pictures.line.sing-rehearsal-attic` | Blue-hour focus around a concert grand / A blue-black studio shaped for quiet evening practice / Empty risers after hours, one lamp by the music stand / A chronometer workshop after hours, one lamp on the bench / A gilded proscenium arch and an empty house / Oak rafters, an upright piano, one brass lamp at night | L’ora blu raccolta intorno a un piano a coda da concerto / Uno studio blu notte per esercitarsi in pace la sera / Pedane vuote a prove finite, una lampada vicino al leggio / Orologeria dopo la chiusura, una lampada sul banco / Un boccascena dorato e la platea vuota / Notte, travi di rovere, piano verticale, lampada d’ottone | `Raccoglimento all’ora blu …`; `… in tranquillità la sera`; `Pedane vuote fuori orario, …`; `Laboratorio di cronometri dopo la chiusura, …`; `Un arco di proscenio dorato …`; `Travi di rovere, …, di notte` | The first, second, fourth and sixth take a third row at 320 px, which is cut. `fuori orario` is said of an office, and `arco di proscenio` is a textbook's. In mine, `raccolta` is "focus" said of a light, `a prove finite` is "after hours", and `Orologeria` is also the shop. |

Some lines were changed after their first commit: six that read badly (`2d7b14679`); Home note's chords, Long note's praise and the lines that said `la voce` for the singer of a song, after a
last comparison with the glossary (`7f2f37774`, `ddec2c966`); and the name of the demo line for a screen reader, which said `spento` under a title that says `disattivato` (`212fddd59`).

## 4. Budgets raised

None. Every text is within the lengths the English modules have.

## 5. The glossary

### Rows I followed and would change

| Row | What I would write | Why |
| --- | --- | --- |
| `Merc la canta per primo` | `Merc canta per primo` | Section 3, line 1. French and Spanish have no pronoun there either. |
| `4 salti verso C♯4`, `2 interruzioni verso F4` | `intorno a` | Section 3, line 2. |

### Rows I could not keep

| Row | What I wrote | Why |
| --- | --- | --- |
| `Ripeti la tappa` | `Ripeti` | No room for the line beside it (section 3, line 3). |
| `Scarto`, on the take's card | `Scarto dalla nota` | It stands over the button `Scarta`. |
| `il pianoforte verticale`, `il pianoforte a coda da concerto`, in captions | `piano verticale`, `piano a coda da concerto` | With `pianoforte` they take a third row at 320 px, which is cut. |
| `Scegli la tua stanza per il karaoke` | `Scegli il tuo palco per il karaoke` in `room-pictures.choose.karaoke` | The English is "stage" there. The other text is `karaoke-room.pickerSheet`, not mine. |

### Rows to add

None of these is in the glossary.

| English | Italian | Where |
| --- | --- | --- |
| came in low, came in high (First note) | `Entrata sotto la nota`, `Entrata sopra la nota` | `first-note.cameInLow`, `cameInHigh` |
| 3 of 5 today (the Warm-up's stops) | `Tappe di oggi: 3 su 5` | `warm-up.today`, `endSaid` |
| to land on a note, said as advice | `centrare una nota` | `echo-merc.slidLand` |
| the ring (Echo's demonstration) | `il cerchio` | `echo-demo.call` |
| short of it, past it: in Leap, in Harmony | `Troppo corto`, `Troppo lungo`; `Troppo in basso`, `Troppo in alto` | `leap-merc`, `harmony-merc` |
| keep the air going | `far scorrere il fiato` | `lip-roll-merc` |
| a wobble (of the voice) | `la voce oscilla` | `long-note.levelLearning` |
| the brim; half full | `l’orlo`; `piena a metà`, `mezza lanterna` | `long-note-merc`, `long-note-demo` |
| to name a leap, a song | `nominare` | `leap`, `leap-merc`, `exercises.leapLine` |
| Setup; What you hear; Per-note results | `Preparazione`; `Che cosa senti`; `Risultati nota per nota` | `sing-options` |
| the scrims over the photograph | `i veli` | `sing-room.glassNote` |
| input gain | `il volume d’ingresso` | `mic-feedback.tooQuiet` |
| to sing along (with a sound) | `cantarci sopra` | `mic-latency.tooLate` |
| playback position | `Posizione di riproduzione` | `scrubber.position` |
| rest your voice; break over | `Riposa la voce`; `Pausa finita` | `voice-rest` |
| Choose your Sing room | `Scegli la tua stanza per il canto` | `sing-room.pickerSheet`, `room-pictures.choose.sing` |
| a control room; a proscenium arch; the house | `la regia`; `il boccascena`; `la platea` | `room-pictures.line` |
| after hours | `dopo la chiusura` (a shop), `a prove finite` (a choir) | `room-pictures.line` |

## 6. One English text, two Italian ones

The side-by-side list has 93 English texts with two Italian ones. 54 are not in my files, and 23 are plural forms of one message. The other 16 are here (the six voice names in one row),
and two more pairs, marked with a star, whose English differs by a word or two.

| English | Italian | Reason |
| --- | --- | --- |
| Skip | `Salta la demo` (`demo-words`); `Salta` (`sing-options`, `warm-up`) | The glossary: in the Leap room `Salta` alone tells the singer to leap. |
| Again | `Ricomincia` (`room-kit`); `Ripeti` (`warm-up`) | A whole run, and one stop of five. |
| Lip roll | `Trillo di labbra` (part 1's screen title); `Labbra` (`warm-up.lipRoll`) | The path of the Warm-up has no room for the name. |
| Warmed up today | `Voce scaldata` (`exercises`); `Oggi hai scaldato la voce` (`warm-up`) | A pill, and a line that has room. |
| {onNote} of {n} on the note | `Sulla nota: 5 su 6` (`first-note.onNoteLine`); `Entrate sulla nota: 5 su 6` (`onNoteSaid`) | Seen beside the room's name, and said alone by a screen reader. |
| {found} of {n} found | `Trovate: 5 su 6`, held together (`first-note.someFound`); the same with plain spaces (`home-note.foundLine`) | The first is a label; the second is read by a screen reader. |
| In time {inTime} of {n} * | `A tempo: 25 su 25` (`echo.inTime`); `Ritmo: 25/25` beside the accuracy (`echo.accuracyInTime`) | The glossary's tight slot. |
| Here Comes the Bride | `Marcia nuziale di Wagner`; `la “Marcia nuziale” di Wagner` | A title, and the same title inside a sentence. |
| Remove | `Rimuovi` (`sing-room.removeSong`); `Elimina` (`sing-take.remove`) | The song only leaves the room. The take is gone. |
| Clear | `Elimina` (part 1); `Nitido` (`sing-room.glassStop.clear`) | An order, and a stop of the background's slider. |
| Open | `Apri` (`sing-options`); `Pieno` (`sing-room.glassStop.open`) | The same. |
| The microphone is off * | `spento` (`sing-room.traceSilent`, Merc's `restOff`); `disattivato` (`sing-room.deniedTitle`, `traceDemo`) | A tap turns the first on. The second is refused in the phone's settings. |
| Soprano, Alto … | with a capital (`voice-names.name`); without (`nameInLine`, `nameInList`) | A heading, and inside a line. |

## 7. Messages that are cut wrong for Italian

None had to be left bad.

| Message | The trouble | What I wrote | What the code could do |
| --- | --- | --- | --- |
| `voice-rest.due` | `{rest}` is a bare number, and only `{n}` picks the form. | `Riposa la voce per {rest} min.` | Hand over a counted text of its own (`src/stores/practice-timer-store.ts:114`), then `per 5 minuti`. |
| `exercises.mercFirst`, `demo-words.cardLine` | One "it" for a phrase, a note and a wave. | The glossary's `la` | Nothing: the text can change by itself (section 5). |
| `sing-take.takes` | One text is a big number over a label, and a part of a sentence. `3 esecuzioni` is 147.0 px of 143. | The number alone, and the noun in the sentence (`Esecuzioni: 3`) | A second message for the sentence. |
| `glide.litLine` | One line for the bay and the bridge. | `Luce: 86%` | Nothing needed. |
| `room-kit.stopOf` | No room for "stop" at 320 px. | `Riscaldamento 2 di 5` | A short name for the Warm-up in this chip (`src/components/room-kit/routine-stop.ts:108`). |

The split of `leap.leap` into "a" and "an" happens to serve `Una` and `Un’` too, because only `ottava` begins with a vowel. It would not serve a language where another interval did.

## 8. English lines that are not true of the screen

The first five are Merc's. Of these only `first-note-merc.introEntry` and the lines of the third row have a recording; the others stand in his bubble alone, so new words there need no new
recording. The Italian says what the English says, except in the first and the fourth, where it could be written to hold every time.

| Line | What the screen does |
| --- | --- |
| `first-note-merc.introEntry`: "come in on the first note, in any octave. The line shows once you do." | Said at Singer and at Professional (`src/features/first-note/useFirstNoteController.ts:141`). At Professional the line shows only when the singer lands on the note (`first-note-rules.ts:104`). |
| `home-note-merc.landedThere` "Next key.", `leap-merc.landedLeap` "Next leap.", `harmony-merc.landedHarmony` "Next line.", `echo-merc.allCount`, `allPitch`, `someNext`, `someOn` "Next phrase." and the like | Said after the last one of the run too, when the result comes next (`useHomeNoteController.ts:416`, `useLeapController.ts:448`, `useHarmonyController.ts:464`, `useEchoController.ts:509`). The button's name does the same: `home-note.nextKey`, `leap.nextLeap`, `harmony.nextLine`, `first-note.next`. Lip roll and Ng slides say nothing after the last one (`src/components/room-kit/glide/useGlideRoom.ts:238`). |
| `home-note-merc.allHome`, `leap-merc.allLanded`, `harmony-merc.allHarmony`: "try the next level" | Chosen without a look at the level (`home-note-run.ts:122`, `leap-run.ts:174`, `harmony-run.ts:172`), so also said at Professional, which has none after it. In the same way `noneLearning` ("At Learning, …") is also said to a singer who is at Learning. |
| `long-note-merc.againTwo`: "Round two." | One of two lines taken in turn at every Again (`src/features/long-note/merc-lines.ts:188`), so also said before a third or a fourth try. |
| `echo-merc.againNew`, `againFresh`: "same level" | The level can be changed on the result (`src/features/echo/EchoRoom.tsx:292`), and the line is said all the same (`useEchoController.ts:641`). |
| `sing-take.keepWhere`: "Keep stores it on this phone." | True, and only half of it: dragging the card away, Back or leaving the room keeps the take too (`src/features/sing-room/SingTakeSheet.tsx:14`). The card does not say so. |
| `mic-latency.matchedNoSpread`: "A wide spread means the room was noisy" | It shows when the run has no spread to give (`src/features/mic-feedback/MicLatencyWizard.tsx:235`), so it explains a number that is not there. |
| `voice-rest.singing`: "Singing, {time} until a break is due" | It stays while the singer is silent (`src/stores/practice-timer-store.ts:69`). |
| `sing-room.glassNote`: "Thins the scrims over the photograph." | The slider moves one of the three (`src/features/sing-room/sing-room.module.css:62`). If the English becomes "the scrim", the Italian is `Alleggerisce il velo sulla fotografia.` |
| `room-pictures.line.valve-corner`: "stacked cabinets" | The picture (`public/guitar-night/valve-corner.webp`) shows one amplifier and no stack. |

I compared the other lines that say when something happens, what counts or what is kept with the code: the levels of the eight rooms and of the Warm-up, the quiet minute, leaving a run,
First note's places and pauses, the Warm-up's stops, the voice rest, the latency run, the kept takes and the free runs. They are true.

One of them is only just true: `sing-room.pickerCaption`, "Your choice stays on this device." The choice is written straight to storage (`src/lib/backgrounds/background-selection.ts:80`),
but its key has the prefix that the settings sync carries to the account (`src/db/services/settings-service.ts:38`). Kept through a persisted signal, it would leave the device.

## Your notes in LEAD-2.md

- **`verso` or `intorno a`**: measured in section 3, line 2. I kept the glossary's word.
- **`di ponte illuminato`**: kept, for the reason in section 3, line 11.
- **`first-note-demo.lands`**: changed as you suggest, in `2d7b14679`.
- **`Ripeti`**: kept, for the widths in section 3, line 3.
- **`voice-rest.singing`**: `{time}` is a clock, `m:ss` (`src/features/practice-timer/PracticeTimerPill.tsx:15`), so `mancano 0:59` is right.
- **`Le / onde`, `Le / sirene`, `di te.`**: done in `1f5323e53`, and looked for everywhere else. I laid out all of Merc's lines at 183, 210 and 231 px, balanced in two ways (the
  narrowest box that keeps the number of rows, and the most even rows). 24 of 254 ended a row on the first short word of a sentence. Now five do, because a hold would give them a
  row more: `first-note-merc.missedListen`, `harmony-merc.introBothTogether`, `harmony-merc.callFirst`, `home-note-merc.mostHome` and `ng-slides-merc.silent`. Eight level lines
  got a longer hold at their end. Two cues of the demonstrations got one too (`echo-demo.joins`, `leap-demo.short`): of 41 widths from 80 to 240 px, the first takes one row more at three and the
  second at two.
  This was worked out from the font files, not seen in a browser.

## The eight open questions: where each word stands in my files

| Question | Keys |
| --- | --- |
| 1. The letters | None says what they mean. |
| 2. The levels | `exercise-level.learning`, `singer`, `professional`, `professionalShort`; `Base` inside `first-note-merc.noneLearning`, `harmony-merc.noneLearning`, `home-note-merc.noneLearning`, `leap-merc.noneLearning`. The name arrives as `{level}` in `room-kit.levelPill`, `echo-merc.bestLevel`, `first-note.allFoundAt`, `first-note.someFoundAt`, `harmony.linesAt`, `home-note.foundAt`, `leap.landedAt`. |
| 3. A take (`esecuzione`) | `sing-take.title`, `sentence`, `sentenceNoRange`, `history`, `historyNoRange`, `listTitle`, `empty`, `removeTake`; `sing-room.coachBody`, `sing-room.pill`; `long-note.hearAfterTake`. `sing-take.keepWhere` has only `la`, which also agrees with `la take` and `la prova`. |
| 4. First note (`Prima nota`) | As the room's name: `first-note-help.title`, `first-note-help.needsLead`, `first-note-songs-cloud.noSongsLine`, `warm-up.firstNote`. `first-note.firstNote` is the note itself, and so is `prima nota` everywhere else: those stay. |
| 5. Long note (`Nota tenuta`) | As a common noun, `nota tenuta`, in the six `warm-up.level…` lines. |
| 6. Lip roll (`Trillo di labbra`) | Only its short form: `warm-up.lipRoll`, `Labbra`. |
| 7. Finezza | None. |
| 8. `valutazione` | None. |

The names of the exercises themselves are in part 1: `apps/mercurypitch/src/shell/screen-titles.messages.it.ts`.
