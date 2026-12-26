# French, part 2 of 5: singing, Merc's nine exercises, First note, the Warm-up, the Sing room, the microphone

Done: all 47 files of the list are written, loaded and committed on `feat/native-v1-i18n-fr-2` (last commit `5f9fb8901`). Nothing is pushed.

Nothing waits for you. Three things are worth a look before the French ships:

1. **The chip for used-up free runs does not say "free".** `free-taste-cloud.runsUsed` is "Free runs used" in English and `Séances utilisées` in French, as the glossary has it (section 4.6), because `Séances gratuites utilisées` is 168.9 px where the card has 144. `Séances gratuites : 0` would keep the word: 132.5 px, 21 characters, just inside the limit.
2. **One name is cut on the screen.** A room-noise setting between two of the three reads `Entre Silencieux et Chez toi` in Settings. That is 181.0 px where the row has 160 at 390 px, so it ends in "…". The English is cut there too (168 px). `Silencieux / Chez toi` is 136.3 px.
3. **One row of the glossary is about another number than the code.** Under First note on the Warm-up path it has `Trouvées : 5/5`. The code shows there how many entries came in on the note (`src/features/first-note/FirstNoteRoom.tsx:212`), so I wrote `Sur la note : {onNote}/{n}`.

## 1. Commit, counts, tests

| Commit | |
| --- | --- |
| `15e6c82d2` | feat(i18n): First note and the Warm-up in French |
| `8953ab552` | feat(i18n): Echo in French |
| `8e2ff9b8c` | feat(i18n): Harmony in French |
| `1ea0b13fe` | feat(i18n): Home note in French |
| `1be1063f6` | feat(i18n): Leap in French |
| `67fbe7819` | feat(i18n): Echo's steps down, in the glossary's words |
| `b41c11947` | feat(i18n): Lip roll in French |
| `0e3f1587a` | feat(i18n): Ng slides in French |
| `6aa250dc3` | feat(i18n): Long note in French |
| `f6c3ff0eb` | feat(i18n): Keep "là-haut" on one line in Leap's demo |
| `88676cf17` | feat(i18n): The way in to Merc's exercises in French |
| `4b52c62b9` | feat(i18n): The Sing room in French |
| `33901b000` | feat(i18n): The microphone's notices and its latency check in French |
| `fa7d58d79` | feat(i18n): The words the rooms share in French |
| `4141f5fe2` | feat(i18n): Load the French of singing, the exercises and the microphone |
| `0ec158025` | feat(i18n): One French for the lines two rooms share |
| `3278cbeb6` | fix(i18n): Say "pin down a note" as a French ear would |
| `ddf23bc2d` | fix(i18n): One French for a sentence two rooms say |
| `add6e7301` | fix(i18n): Let the chords come to rest in Home note's demo |
| `fc6e46b82` | fix(i18n): Ask for headphones in the glossary's words in Harmony |
| `34140f85c` | fix(i18n): Bring two lines of French back to the glossary's words |
| `5f9fb8901` | fix(i18n): Leave no word alone on the last row in part 2's French |

47 surfaces, 1,081 texts (each count form and each case counted as one), 47 loaders, 2 budgets raised. Author and committer are aetheris007 on every commit, with no trailers.

The last lines of the two tests, run on the files as they stand in the last commit:

```
src/lib/i18n/catalogs.test.ts                  Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts    Test Files  1 passed (1)   Tests  4 passed (4)
```

The first one does read the French: with `Vous êtes en avance.` put into Echo's demo for a moment, it failed and named the file and the two words.

Not run, by the rules of the brief: the other tests, the typecheck, a build, a browser. **No text has been seen on a screen.** The widths come from part 1's ruler, which sets the app's own Inter file without a browser. Twelve widths that the glossary gives came out the same on it, to a tenth of a pixel.

Lines that stand alone and can take a second row (Merc's, the demos' tips, the notices, the reasons First note gives, the levels' lines) have their last two words tied, so none of them leaves one word on its last row.

Every text side by side is in `side.md`, next to this file.

## 2. Money, keeping and deleting, time limits, the server

"3 devices" means that the iPad and the Android tablet have a sentence of their own, which differs from the phone's in the name of the device and nothing else (checked by script). The form for whole millions is left out. Where `one` and `other` read the same, one row stands for both.

### Money: what is free, what comes with the app, what the subscription opens

| Key | English | French |
| --- | --- | --- |
| `free-taste-cloud.runs` `one` | {n} free run | {n} séance gratuite |
| `free-taste-cloud.runs` `other` | {n} free runs | {n} séances gratuites |
| `free-taste-cloud.runsLeft` `one` | {n} free run left | {n} séance gratuite |
| `free-taste-cloud.runsLeft` `other` | {n} free runs left | {n} séances gratuites |
| `free-taste-cloud.runsUsed` | Free runs used | Séances utilisées |
| `free-taste-cloud.warmUp` | Your free warm-up | Ton échauffement gratuit |
| `free-taste-cloud.warmUpUsed` | Free warm-up used | Échauffement gratuit utilisé |
| `warm-up-cloud.premium` | Warm up with Premium | S’échauffer avec Premium |
| `warm-up-cloud.freeUsed` | You've used your free warm-up. | Tu as utilisé ton échauffement gratuit. |
| `ear-rooms-cloud.premium` | Premium | Premium |
| `room-pictures.line` `karaoke-theatre` | Included stage | Scène incluse |
| `room-pictures.included` | Included | Inclus |
| `first-note-songs.examplesLine` `one` | {n} songs that come with the app | {n} chanson incluse dans l’app |
| `first-note-songs.examplesLine` `other` | {n} songs that come with the app | {n} chansons incluses dans l’app |
| `first-note-songs-cloud.ownSongs` | Sing your own songs | Chanter mes chansons |

### Keeping and deleting, and where a thing is kept

| Key | English | French |
| --- | --- | --- |
| `sing-take.discard` | Discard | Ne pas garder |
| `sing-take.keep` | Keep | Garder |
| `sing-take.keepWhere` (3 devices) | Keep stores it on this phone. | Si tu la gardes, elle reste sur ce téléphone. |
| `sing-take.empty` | No takes kept yet. | Aucune prise gardée pour l’instant. |
| `sing-take.remove` | Remove | Supprimer |
| `sing-take.removeTake` | Remove the take from {when} | Supprimer la prise du {when} |
| `sing-room.removeSong` | Remove | Retirer |
| `sing-room.pickerCaption` | The room is the photograph behind your line. Your choice stays on this device. | La salle, c’est la photo derrière ta courbe. Ton choix reste sur cet appareil. |
| `harmony.waysKept` | The room keeps your choice for next time. | La salle garde ton choix pour la prochaine fois. |
| `mic-latency.currentNotOnRoute` | Currently set to {latency} for this input, not yet measured on {route}. A run now keeps one for {route} alone. | Latence actuelle : {latency} pour cette entrée, pas encore mesurée avec {route}. Si tu la mesures maintenant, la nouvelle valeur ne servira qu’avec {route}. |
| `mic-latency.clear` | Clear offset | Ne plus compenser |
| `mic-latency.cleared` | Microphone latency offset cleared. | Compensation de la latence du micro effacée. |
| `mic-latency.clearedOnRoute` | Microphone latency offset cleared for {route}. | Compensation de la latence du micro effacée pour {route}. |
| `mic-latency.nothingRecorded` | Nothing was recorded. Check the microphone and try again. | Rien n’a été capté. Vérifie le micro et réessaie. |

### The microphone: when it is on, and who hears the singer

| Key | English | French |
| --- | --- | --- |
| `sing-room.restBody` | The microphone stays off until you tap. | Le micro reste désactivé tant que tu n’appuies pas. |
| `sing-room.primingBody` | Mercury Pitch listens while you sing and draws your pitch on screen. Only you can hear you. | Mercury Pitch t’écoute chanter et dessine la hauteur de ta voix à l’écran. Personne d’autre ne t’entend. |
| `sing-room.deniedTitle` | The microphone is off, so this is a demo line, not yours. | Le micro est désactivé : cette courbe est une démo, pas la tienne. |
| `sing-room.deniedBody` | Turn on the microphone in Settings and the line becomes yours. Every room still opens without it. | Active le micro dans les réglages, et la courbe devient la tienne. Même sans micro, toutes les salles s’ouvrent. |
| `sing-room.micListening` | Listening. Tap to mute the microphone | Micro actif. Appuie pour le désactiver |
| `sing-room.micOffListen` | Microphone off. Tap to listen again | Micro désactivé. Appuie pour le réactiver |
| `sing-room.micOffStart` | Microphone off. Tap to sing a note | Micro désactivé. Appuie pour chanter une note |
| `sing-options.micOnArrivalRow` | Microphone: on when the room opens | Micro : actif à l’ouverture de la salle |
| `sing-options.micOnArrival` | Microphone on when the room opens | Micro actif à l’ouverture de la salle |
| `room-kit.micFailed` | The microphone did not open. Check that no other app is using it, then try again. | Le micro ne s’est pas ouvert. Vérifie qu’aucune autre app ne l’utilise, puis réessaie. |
| `room-kit.micRefused` | Merc needs the microphone to hear you. Allow it in Settings, then try again. | Merc a besoin du micro pour t’entendre. Autorise-le dans les réglages, puis réessaie. |
| `room-kit.micRefusedSettings` | Merc needs the microphone to hear you. Allow it in Settings. | Merc a besoin du micro pour t’entendre. Autorise-le dans les réglages. |
| `mic-feedback.micOff` | Your mic is off. Turn it on to be heard and scored while you play along. | Ton micro est désactivé. Active-le pour que l’app t’entende et compte tes notes justes pendant que tu suis la mélodie. |
| `mic-feedback.noInput` | Your mic is on, but no usable input is reaching Mercury Pitch. Check the selected input and close other tabs or apps using it. | Ton micro est actif, mais Mercury Pitch ne reçoit aucun signal utilisable. Vérifie l’entrée choisie et ferme les autres onglets ou apps qui l’utilisent. |
| `mic-feedback.nudge` | Your mic is off. Enable it so your practice is heard and scored. You can always toggle it with the mic button. | Ton micro est désactivé. Active-le pour que l’app t’entende et compte tes notes justes pendant ta séance. Le bouton du micro l’active ou le désactive à tout moment. |
| `mic-latency.noMicrophone` | The microphone could not be opened. Allow microphone access and try again. | Le micro n’a pas pu s’ouvrir. Autorise l’accès au micro et réessaie. |

### Time limits, and how often a thing may be asked for

| Key | English | French |
| --- | --- | --- |
| `echo-merc.restOff` | No voice for a minute, so the mic is off. Tap it to sing. | Une minute sans voix : le micro s’est arrêté. Appuie dessus pour chanter. |
| `echo-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | La séance s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour recommencer. |
| `lip-roll-merc.restOff` | No sound for a minute, so the mic is off. Tap it to start again. | Une minute sans aucun son : le micro s’est arrêté. Appuie dessus pour recommencer. |
| `lip-roll-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | La séance s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour recommencer. |
| `ng-slides-merc.restOff` | No hum for a minute, so the mic is off. Tap it to start again. | Une minute sans « ng » : le micro s’est arrêté. Appuie dessus pour recommencer. |
| `ng-slides-merc.leftStopped` | That run stopped when you left. Tap the mic to start again. | La séance s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour recommencer. |
| `long-note-merc.restQuiet` | No voice for a minute, so the mic is off. Tap it to sing. | Une minute sans voix : le micro s’est arrêté. Appuie dessus pour chanter. |
| `long-note-merc.restAgain` | Mic off after a quiet minute. Tap it to go again. | Micro arrêté après une minute de silence. Appuie dessus pour recommencer. |
| `long-note-merc.leftStopped` | The note stopped when you left. Tap the mic to go again. | La note s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour recommencer. |
| `long-note-merc.fullKeepGoing` | 12 seconds, half full. Keep going for the top. | 12 secondes, la moitié. Tiens jusqu’en haut. |
| `long-note-merc.resultTwelve` | Nice hold. 12 seconds on the note fill it halfway. | Bien tenue. 12 secondes sur la note remplissent la lanterne à moitié. |
| `long-note-merc.resultLonger` | Past 12 seconds on {note}. Hold on longer for the top. | Au-delà de 12 secondes sur {note}. Tiens plus longtemps pour remplir le haut. |
| `long-note-merc.resultSteadier` | Past 12 seconds on {note}. A steadier note fills the top. | Au-delà de 12 secondes sur {note}. Une note plus stable remplit le haut. |
| `long-note-demo.twelve` | 12 seconds on the line fill it halfway. | 12 secondes sur la ligne remplissent la lanterne à moitié. |
| `echo.levelSinger` | Four notes a phrase, in the octave Merc sings. He sings each phrase again once if you ask. | Quatre notes par phrase, dans l’octave où chante Merc. Il rechante chaque phrase une fois si tu le demandes. |
| `echo.levelProfessional` | Five quick notes, with less room around each one. No repeats, and your timing counts too. | Cinq notes rapides, avec moins de marge autour de chacune. Pas de réécoute, et ton rythme compte aussi. |
| `exercises.warmUpLine` | Five stops, about four minutes, then a song. | Cinq étapes, environ quatre minutes, puis une chanson. |
| `warm-up.countdown` `one` | Next: {name} in {n} seconds. Choose {stay} to wait. | Suite : {name}, dans {n} seconde. Choisis « {stay} » pour attendre. |
| `warm-up.countdown` `other` | Next: {name} in {n} seconds. Choose {stay} to wait. | Suite : {name}, dans {n} secondes. Choisis « {stay} » pour attendre. |
| `first-note-songs.lead` | Where the band leads in from. Each run is up to six entries. | Les chansons où le groupe t’amène à ton entrée. Jusqu’à six entrées par séance. |
| `first-note-help.pauseLine` | The band plays alone for a moment, 1.6 seconds or more, so you can hear where you are. | Le groupe joue seul un moment, 1,6 seconde ou plus, pour que tu entendes où tu en es. |
| `first-note-help.few` `one` | A song needs at least {n} such places. One sung line after line, with few pauses, is also tried at shorter pauses, 0.6 seconds or more, where its synced lyrics start a line. A song that still has too few sits out: the i beside it in Songs says why. | Une chanson a besoin d’au moins {n} endroit comme celui-là. Quand les phrases s’enchaînent presque sans pause, l’app essaie aussi des pauses plus courtes, de 0,6 seconde ou plus, là où une ligne des paroles synchronisées commence. Une chanson qui en a encore trop peu reste de côté : le « i » sur sa ligne, dans « Chansons », dit pourquoi. |
| `first-note-help.few` `other` | A song needs at least {n} such places. One sung line after line, with few pauses, is also tried at shorter pauses, 0.6 seconds or more, where its synced lyrics start a line. A song that still has too few sits out: the i beside it in Songs says why. | Une chanson a besoin d’au moins {n} endroits comme ceux-là. Quand les phrases s’enchaînent presque sans pause, l’app essaie aussi des pauses plus courtes, de 0,6 seconde ou plus, là où une ligne des paroles synchronisées commence. Une chanson qui en a encore trop peu reste de côté : le « i » sur sa ligne, dans « Chansons », dit pourquoi. |
| `mic-latency.speakers` | Use speakers, not headphones: the microphone has to hear the clicks. Moderate volume, and stay quiet for the few seconds it runs. | Utilise le haut-parleur, sans casque ni écouteurs : le micro doit entendre les clics. Mets un volume moyen, et ne fais pas de bruit pendant les quelques secondes du test. |
| `mic-latency.tooLate` `airplay` | {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. If only the sound goes to the TV, use Screen Mirroring instead: it sends the picture with the sound, and much sooner. | {from} diffuse le son avec environ {seconds} s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Si seul le son part vers la télé, utilise plutôt la fonction « Recopie de l’écran » : elle envoie l’image avec le son, et bien plus vite. |
| `mic-latency.tooLate` `hdmi` | {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Turn on the TV's game mode, if it has one, and try again. | {from} diffuse le son avec environ {seconds} s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Active le mode jeu de la télé, si elle en a un, et réessaie. |
| `mic-latency.tooLate` `bluetooth` | {from} plays the sound about {seconds} s behind, too late to sing along with, so no number was kept. Use the built-in speaker, or a wired one, instead. | {from} diffuse le son avec environ {seconds} s de retard. C’est trop pour chanter en même temps, donc aucune valeur n’a été gardée. Utilise plutôt le haut-parleur intégré, ou une enceinte filaire. |
| `voice-rest.due` | {n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop. | {n} min de chant. Repose ta voix {rest} min. Le minuteur repart quand tu t’arrêtes. |
| `voice-rest.over` `one` | Break over: your voice has had {n} minute off. Ready when you are. | Fin de la pause : ta voix s’est reposée {n} minute. On reprend quand tu veux. |
| `voice-rest.over` `other` | Break over: your voice has had {n} minutes off. Ready when you are. | Fin de la pause : ta voix s’est reposée {n} minutes. On reprend quand tu veux. |
| `voice-rest.singing` | Singing, {time} until a break is due | Tu chantes, encore {time} avant la pause |
| `voice-rest.resting` | Resting your voice, {time} left | Ta voix fait une pause, encore {time} |
| `voice-rest.rest` | Rest | Pause |
| `voice-rest.resume` | Resume | Reprendre |
| `voice-rest.startTip` `one` | Start the {n}-minute break now | Commencer maintenant la pause de {n} minute |
| `voice-rest.startTip` `other` | Start the {n}-minute break now | Commencer maintenant la pause de {n} minutes |
| `voice-rest.endTip` | End the break and go back to singing | Terminer la pause et se remettre à chanter |
| `voice-rest.startName` `one` | Rest: start the {n}-minute break now. {state}. | Pause : commencer maintenant la pause de {n} minute. {state}. |
| `voice-rest.startName` `other` | Rest: start the {n}-minute break now. {state}. | Pause : commencer maintenant la pause de {n} minutes. {state}. |
| `voice-rest.endName` | Resume: end the break and go back to singing. {state}. | Reprendre : terminer la pause et se remettre à chanter. {state}. |

### The server, and what the app cannot read or play

| Key | English | French |
| --- | --- | --- |
| `first-note-songs-cloud.splitFirst` | Split a song in the Karaoke room first | Sépare d’abord une chanson dans la salle Karaoke |
| `first-note-songs-cloud.noSongs` | No songs of your own yet | Pas encore de chanson à toi |
| `first-note-songs-cloud.noSongsLine` | First note plays a song you have split into its voice and its band, and stops where its singer comes in. | « Première note » joue une chanson dont tu as séparé la voix et la musique, et s’arrête à l’entrée du chant. |
| `first-note-songs-cloud.stepPick` | Pick a song from Files | Choisis une chanson dans « Fichiers » |
| `first-note-songs-cloud.stepSplit` | Our servers take the voice out | Notre serveur sépare la voix |
| `first-note-songs-cloud.stepSing` | Come in on its first note, here | Entre ici, sur la première note du chant |
| `first-note-songs.readingYours` | Reading your songs: {progress}% | Analyse de tes chansons : {progress} % |
| `first-note-songs.tooLong` (3 devices) | Left out: too long for this phone to read | De côté : trop longue à analyser sur ce téléphone |
| `first-note-songs.noVoice` | Left out: there is no voice in it to read | De côté : pas de voix à analyser |
| `first-note-songs.unreadable` | Could not read this song | Cette chanson n’a pas pu être analysée |
| `first-note-songs.whyNoNotes` | We found no notes in its voice to read. | Nous n’avons trouvé aucune note à analyser dans la voix. |
| `first-note.airPlay` | Over AirPlay this room plays nothing. Screen Mirroring carries its sound: open Control Center, tap Screen Mirroring, then choose your TV. | Par AirPlay, cette salle reste muette. La recopie de l’écran transmet le son : ouvre le centre de contrôle, appuie sur « Recopie de l’écran », puis choisis ta télé. |

Where the French says it another way, on purpose:

- `free-taste-cloud.runsUsed` leaves out "free" (see the top). `runs` and `runsLeft` have the same French: the chip counts down with the noun alone, as the glossary and your start message have it.
- `mic-latency.cleared` and `clearedOnRoute` say that the compensation is erased, and not that the latency is "no longer compensated". After a route's own number is cleared, the phone's general one may still be in use.
- `mic-latency.nothingRecorded`: `Rien n’a été enregistré` would also say "nothing was saved".
- `leftStopped`, four times: the English says "when you left", and the note over it that the singer left the app. The French names the app.
- `mic-latency.currentNotOnRoute`: "A run now keeps one for {route} alone" became `Si tu la mesures maintenant, la nouvelle valeur ne servira qu’avec {route}.`
- `sing-room.primingBody`: "Only you can hear you" is the sentence Settings has at its foot, so the promise reads the same in both places.

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| | Key | English | French | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `home-note-merc.allHome` | Every key, home. When it feels easy, try the next level. | Chaque tonalité, jusqu’à la maison. Quand ça te paraît facile, essaie le niveau suivant. | `Toutes les tonalités, trouvées.` | "Every key, home." has no verb, and `Chaque tonalité, à la maison` says nothing in French. `jusqu’à la maison` is "all the way home", which keeps the picture. A singer who has not learned what `la maison` is here may stop at it. |
| 2 | `first-note-merc.onStraight` | Right on it. Here comes the singer, with you. | Pile dessus. Voilà le chant qui entre, avec toi. | `Pile sur la note. Le chant entre avec toi.` | `Voilà` keeps "Here comes", and the order of his voice. Read slowly, `avec toi` is an afterthought. |
| 3 | `exercises.firstNoteLine` | A song plays up to the singer. Come in on their first note. | Une chanson s’arrête à l’entrée du chant. Entre sur sa première note. | `Une chanson joue jusqu’à l’entrée du chant.` | The glossary bans `la chanson joue`, a copy of the English, so the song stops where the English plays up to. `sa` is the voice's first note. A quick reader may take it for the song's. |
| 4 | `harmony-merc.introLamps` | My line is the teal lamps. Yours is the gold, a third above. | Ma phrase s’allume en turquoise. La tienne, en doré, une tierce au-dessus. | `Ma phrase, ce sont les lumières turquoise. La tienne, les dorées.` | Shorter, and it says what the singer sees. "Lamps" is gone from the line; the demo has it (`les lumières turquoise`). |
| 5 | `leap-demo.lands` | Held in the light: the leap lands, and the lantern lights. | La note tient dans la lumière : saut réussi, la lanterne s’allume. | `Tenue dans la lumière, …` | `Tenue` alone has no noun to agree with, so the note is named. `saut réussi` has no verb, as on a scoreboard. |
| 6 | `lip-roll-merc.tipOo` | If your lips won't buzz, an oo works too. I follow the pitch. | Si tes lèvres ne vibrent pas, « ouuu » marche aussi. J’écoute la note. | `Je suis la hauteur de ta voix.` | `je suis` reads "I am". `J’écoute la hauteur de ta voix` is the glossary's phrase and one row longer in the narrow bubble of the result: seven at 360 px, where Spanish has five and German six. `la note` is less exact than "the pitch". |
| 7 | `sing-take.history` | Against your own history: on {date} you touched {low} to {high} and held within {cents}. | Pour comparer : le {date}, tu as chanté de {low} à {high} et tenu tes notes à {cents} près. | `Par rapport à ton historique : …` | "Against your own history" compares, and gives no verdict. `Pour comparer` does the same in fewer words. "Own" is carried by `tu`. |
| 8 | `mic-latency.intro` | Your device takes a moment to play a sound and another to capture one. Over that gap a note you sing lands late against the reference, and scoring blames you for it. This plays {n} clicks through your speakers, listens for them coming back, and measures the gap. | Ton appareil met un instant à émettre un son, et un autre à l’entendre. À cause de ce délai, une note que tu chantes arrive en retard sur la mélodie, et le score te le reproche. Ce test envoie {n} clics dans le haut-parleur, guette leur retour et mesure le délai. | `… et ton score en souffre.` | "scoring blames you for it": the picture is kept. The other line says that the score is lower, and not that it is unfair. |
| 9 | `long-note-demo.score` | Steadier holds score higher. | La stabilité fait monter le score. | `Plus la note est stable, plus le score monte.` | The other one takes a second row. This one is 211.6 of 214 px. |
| 10 | `long-note-merc.fullHalfway` | Halfway there. Stay on it to fill the top. | À mi-hauteur. Reste dessus jusqu’en haut. | `Tu es à la moitié.` | The light stands halfway up the lantern, so `À mi-hauteur`. `Reste dessus` is on the note, which the line does not name, as in English. |
| 11 | `first-note-songs.disagree` | {n} have a first note we could not pin down: two ways of hearing it disagree. | {n} ont une première note que nous n’avons pas pu déterminer : deux façons de l’écouter ne donnent pas la même. | `deux façons de l’écouter ne sont pas d’accord` | A long line in a list of reasons. `ne donnent pas la même` leaves the noun `note` to the reader. |
| 12 | `first-note-help.sureName` | A note we are sure of | Une note qui ne fait pas de doute | `Une note dont nous sommes sûrs` | "We are sure" would give the app a gender and a number. `Une note sûre` reads as "a safe note". |
| 13 | `first-note-help.clearLine` | The singer lands on it straight away, with no slide, rasp or growl into it. | Le chant y arrive tout de suite, sans glissement, ni voix éraillée, ni grognement avant. | `sans que la voix glisse, s’éraille ou gronde avant` | "slide, rasp or growl" are three words of singing. `grognement` is the plain word for the last one; some singers say `growl`. |
| 14 | `first-note-merc.mostBar` | A good run. The band's last bar often holds the singer's note. | Une bonne séance. La dernière mesure du groupe donne souvent la note du chant. | `contient souvent` | "holds the singer's note": the bar gives the note away. |
| 15 | `first-note-demo.sings` | It never landed on the note. Listen: Merc sings it. | La note n’a jamais été trouvée. Écoute : Merc la chante. | `La voix ne s’est jamais posée sur la note.` | Shorter, and right for a take that came near. |
| 16 | `first-note-songs.mixLine` | The examples and your songs, together | Les exemples avec tes chansons | `Les exemples et tes chansons, ensemble` | The name over it is `Les deux`; `avec` says the mix in one word. |
| 17 | `first-note-songs-cloud.noSongs` | No songs of your own yet | Pas encore de chanson à toi | `Aucune chanson à toi` | "yet" is kept: `Pas encore de chanson à toi`. |
| 18 | `first-note.changeSongs` | Change the songs | Changer de chansons | `Choisir d’autres chansons` | The button opens the choice of the songs. |
| 19 | `harmony-merc.someHarmony` | Hear my note, then find the third from it before you sing. | Écoute ma note, puis trouve sa tierce avant de chanter. | `trouve la tierce au-dessus` | At Professional some lines go a third below, so the line does not say which third. |
| 20 | `home-note-merc.quickEar` | Your ear knew that one. | Celle-là, ton oreille la connaissait. | `Ton oreille la connaissait déjà.` | "that one" stands first, as one says it. |
| 21 | `home-note-merc.introFeels` | The band plays a few chords and stops. Sing the note that feels like home. | Le groupe joue quelques accords et s’arrête. Chante la note où tu te sens à la maison. | `la note qui te ramène à la maison` | `la note où tu te sens à la maison` is "the note that feels like home", word for word. It stands in the exercise's line and in the demo as well. |
| 22 | `leap-merc.introLedges` | I sing a note and name a leap. Sing my note, then leap to the far ledge. | Je chante une note et je nomme un saut. Chante ma note, puis saute sur la corniche d’en face. | `l’autre corniche` | "the far ledge" is the one across: `la corniche d’en face`. |
| 23 | `leap-merc.landedOn` | Landed on {note}. | Te voilà sur {note}. | `Arrivée sur {note}.` | `Te voilà sur` greets the singer and agrees with nothing. The chip says `Réussi : {note}`. |
| 24 | `leap-merc.songOpens` | That's the {size}, the way {song} opens. | C’est la {size} qui ouvre {song}. | `C’est la {size}, celle qui ouvre {song}.` | "the way it opens" is folded into the noun. |
| 25 | `lip-roll-merc.tipCheeks` | I heard nothing on that one. Lips loose, and if they won't buzz, press a finger lightly on each cheek. | Rien entendu sur celle-là. Relâche tes lèvres. Si elles ne vibrent pas, appuie doucement un doigt sur chaque joue. | `Je n’ai rien entendu sur celle-là. …` | 114 characters where Spanish has 103 and German 98: 5 rows where they take 4. Nothing is cut. The pronoun was left out to save a row. |
| 26 | `lip-roll-merc.jump` | A jump near {note}. Go through it slowly. | Un saut autour de {note}. Passe cet endroit lentement. | `Un saut vers {note}.` | In a sentence `vers` reads as "a jump to C4". On the chip under the count it stays `vers`, as the glossary has it. |
| 27 | `ng-slides-merc.introSing` | Hum ng, like the end of sing. Slide up and back. | Fredonne sur « ng », comme à la fin de « parking ». Monte en glissant, puis redescends. | without `Monte en glissant` | 87 characters, 17.3 a second. "sing" has no French twin, so `parking` stands for it, as the glossary has it, and has to be announced. |
| 28 | `ng-slides.start` | Start: hum the slides over the bridge | Commencer : fredonne les sirènes le long du pont | `par-dessus le pont` | One hums slides along a bridge, not over it. |
| 29 | `long-note-merc.topStill` | On the note. Hold it stiller for the top. | Sur la note. Stabilise-la pour le haut. | `Plus stable pour le haut.` | `Plus stable` can also be read "no longer steady". |
| 30 | `long-note-merc.sharpTouch` | A little sharp. Come down a touch. | Un peu trop haut. Redescends d’un rien. | `Redescends un tout petit peu.` | "a touch" is `un rien`: short, and said. |
| 31 | `long-note-merc.againTwo` | Round two. Breathe in first. | Deuxième prise. Inspire d’abord. | `Deuxième tour.` | A `tour` is a round of a game. The take is the `prise` of the glossary. |
| 32 | `sing-room.primingTitle` | Hear your voice as a line | Ta voix se dessine en courbe | `Écoute ta voix en courbe` | One cannot hear a line. The hearing is left out, as in the German. |
| 33 | `sing-room.playAgain` | Play again | Recommencer | `Rejouer`, `Réécouter` | `Rejouer` is said of a game, `Réécouter` of a sound. The button starts the run over. |
| 34 | `sing-take.thisSession` | This session | Prises de la séance | `Cette séance` | The count of takes stands over this label as a bare number, so the label says what is counted. |
| 35 | `mic-feedback.noisy` | Background noise is triggering false notes. Try the "Noisy" setting, or move somewhere quieter. | Le bruit ambiant déclenche des notes que personne ne chante. Essaie le réglage « Bruyant », ou un endroit plus silencieux. | `de fausses notes` | "false notes" are notes nobody sang. `Une fausse note` is a wrong note, which would blame the singer. |
| 36 | `room-pictures.line piano-quiet-music-library` | A book-lined practice room with a soft after-hours glow | Une salle d’étude pleine de livres, dans la lueur du soir | `une douce lueur du soir` | "soft" is left to `lueur`, which is a soft light by itself. |
| 37 | `exercises.bestLit` | Best {lit}% lit | Record : {lit} % | `Record : {lit} % de lumière` | **Leaves out "lit".** With it the line is 143 px at 86 %. It fits the Sing screen's pill at 390 px (202), and ends in "…" at 320 px (132). German leaves it out for the same reason, Spanish keeps it. |
| 38 | `mic-latency.measureAgain` | Measure again | Refaire le test | `Remesurer` | The button is inside the check, whose own word is `le test`. The button in Settings that opens it says `Remesurer la latence` (part 1). |
| 39 | `mic-latency.clear` | Clear offset | Ne plus compenser | `Effacer la compensation` | "Clear offset" on a button with 21 characters. It says what the button does; the message after it has the noun, `Compensation … effacée`. |
| 40 | `voice-rest.over` | Break over: your voice has had {n} minutes off. Ready when you are. | Fin de la pause : ta voix s’est reposée {n} minutes. On reprend quand tu veux. | `Quand tu veux.` | "Ready when you are" is the app's offer, so the line says what begins again. `Quand tu veux.` alone has nothing to lean on. |

Merc's 55 recorded lines run at 15.7 characters a second of his voice, as a median; Spanish has 15.2 and German 15.5. These are the fastest. The others run at 10 to 17.6.

| Key | French | Spanish | German |
| --- | --- | --- | --- |
| `home-note-merc.someHome` | 21.6 | 22.9 | 19.3 |
| `silentRun`, in First note, Harmony, Home note and Leap | 19.7 | 18.4 | 22.3 |
| `home-note-merc.introMatch` | 19.3 | 17.6 | 19.5 |
| `home-note-merc.noneLearning` | 19.2 | 20.4 | 19.6 |
| `harmony-merc.introBothTogether` | 18.2 | 14.8 | 14.6 |
| `harmony-merc.introTogether` | 17.7 | 13.6 | 14.9 |

## 4. Budgets raised

Each has its measured width in the note over `BUDGETS`.

| File | Key | From | To | Text | Width of the text, and of its place |
| --- | --- | --- | --- | --- | --- |
| `src/features/leap/leap.messages.ts:188` | `size` | 13 | 14 | `tierce mineure`, `tierce majeure` | in the whole name, `Une tierce mineure plus haut`: 181.7 of 210.3 px on the lamp (196.3 on a phone 360 px wide), 207.7 of 216 px on a row of the result. At 360 px the row has 202, and the name takes a second line |
| `src/features/echo/echo.messages.ts:99` | `stopLine` | 24 | 25 | `Justes : 25 sur 25` | 109.6 of 110.3 px |

Not on one line, or a hair over its place, and harmless:

- At 360 px two rows: `first-note-help.title` (312.4 of 277 px), `demo-words.cardTitle` (284.9 of 281, cut as `Regarde comment / ça marche`), Leap's `Marche nuptiale de Wagner` on a result row (171.0 of 162).
- At 320 px two rows: `room-kit.openSettings`, `Ouvrir / les réglages`.
- `voice-rest.due` with 120 and 30 minutes: three rows at 360 px, two at 390.
- `sing-take.discard`, bound to stay on one row: 115.6 of 114 px at 360, so 0.8 px on each side goes into the button's own padding.
- `glide.litLine` at 100 %: 106.2 of 105.5 px, which the glossary accepts.

## 5. The glossary

### Rows to add

| English | French | Where | Why |
| --- | --- | --- | --- |
| First note, under its name on the Warm-up path: on the note | `Sur la note : 5/5` | `first-note.onNoteLine` | in place of `Trouvées : 5/5`: 97.0 of 105.5 px, and `sur` takes it to 119.1 |
| Again, for one stop of the Warm-up | `Refaire` | `warm-up.again` | `Encore une fois` is 119.7 px beside a line longer than the English, and `Recommencer` is the whole warm-up |
| a speaker that is not the phone's (Bluetooth, wired) | `l’enceinte` (f) | `mic-latency.theSpeaker`, `notHeardSpeaker`, `tooFewHitsSpeaker`, `tooLate` | the row for `le haut-parleur` rejects `l’enceinte` for the phone's own. This is the separate box it speaks of |
| breathe in (before a note) | `Inspire` | `long-note-merc.introBreathe`, `againTwo` | `Respire` stays for "Breathe" and "Take a breath" |
| the hum, as a thing that stops | `le « ng »` | `ng-slides-merc.break`, `restOff`, `ng-slides-demo.break` | `le fredonnement` is a word of books |
| Got it (Merc, a note he asked for) | `Je l’ai` | `echo-merc.foundFirst`, `long-note-merc.foundHold`, `lip-roll-merc.foundStart`, `ng-slides-merc.foundStart` | `C’est bon` is the first start's check mark |
| {note} it is | `Va pour {note}.` | `echo-merc.foundFrom`, `long-note-merc.foundThere` | the note's name bare after a preposition, as in section 5 |
| the one, the four, the five (chords, for a screen reader) | `le premier degré`, `le quatrième degré`, `le cinquième degré`; then `à venir`, `en cours`, `déjà joué` | `home-note.chord`, `chordState` | `le degré 3` in section 5 is a note of the scale. A chord is named with its place |
| How to sing it; Ways (Harmony's sheet) | `Comment chanter avec Merc`; `Façons de chanter` | `harmony.ways`, `waysSaid`, `waysGroup` | "it" has no noun yet when the sheet opens, and both ways are with him |
| matched clicks | `Clics reconnus : 8 sur 10` | `mic-latency.matched` | the count form follows the clicks played, so no verb may agree with the other number |
| false notes (from noise) | `des notes que personne ne chante` | `mic-feedback.noisy`, `noisyStill` | `fausses notes` blames the singer |
| down to {note} (Merc sings the leap) | `on descend à {note}` | `leap-merc.missedListen` and the three after it | the pair of `on monte à {note}`, which the glossary has in a sample |

### Rows I think are wrong

- **Warm-up path, under First note: `Trouvées : 5/5`** (4.6). The only row I did not follow: the code shows another number there. See the top.
- **Free runs used: `Séances utilisées`** (4.6). Followed. `Séances gratuites : 0` fits and keeps "free".
- **Between Quiet and Home: `Entre Silencieux et Chez toi`.** Followed, and cut on the screen. German went to `{a} bis {b}`; French could write `{a} / {b}`.
- **`un casque ou des écouteurs`** for headphones. Followed everywhere. In Merc's two recorded lines (`harmony-merc.introTogether`, `introBothTogether`) his "Headphones on." is two words, and the French takes 32 of the 81 and of the 102 characters. `Mets un casque.` alone would bring them from 17.7 and 18.2 a second down to 14.0 and 15.1.

## 6. One English text, two French ones

These are the ones with a reason of their own. The rest are plural forms: English has one text for "2 songs" and "1,000,000 songs", French has `2 chansons` and `1 000 000 de chansons`.

| English | French | Reason |
| --- | --- | --- |
| Again | `Encore une fois`; `Refaire` | a room's result; the Warm-up's card, where the longer one has no room |
| Lip roll; First note | `Trille de lèvres`, `Première note`; `Trille`, `1re note` | the title; the Warm-up path, which has no room (your brief) |
| Warmed up today | `Voix échauffée aujourd’hui`; `Voix échauffée` | the Warm-up; the pill beside the week's dots, which has no room (glossary 4.6) |
| Together | `En duo`; `Duo`; `Ensemble` | Harmony's choice and its tag; the chip; the More sheet's heading, about people |
| Remove | `Retirer`; `Supprimer`; `Effacer` | the melody leaves the room and stays in the library; the take is gone; Storage's narrow button (part 1) |
| Clear; Open | `Net`, `Entier`; `Effacer`, `Ouvrir` | two stops of the scenery slider; two buttons |
| Got it | `Je l’ai`; `C’est bon`; `Compris` | Merc has the note; the first start's check mark; a button under an explanation |
| Listening | `Micro actif`; `Le micro écoute` | a chip and the microphone's name; a sentence in the latency check (glossary 4.2) |
| Short of it; Past it | `Pas assez loin`, `Trop loin`; `Pas assez haut`, `Trop haut`, and the two for below | a leap; a third, where the side matters |
| Here Comes the Bride; Twinkle, Twinkle | `Marche nuptiale de Wagner`; `la « Marche nuptiale » de Wagner` | on a row; inside a sentence. The same for the two other songs |
| Soprano and the five other voices | `Soprano`; `soprano` | a title; inside a list, where French writes no capital |
| Tap the mic to try again | `Appuie sur le micro pour réessayer`; `Appuie sur le micro et réessaie` | mine follows the other lines of these rooms (`pour recommencer`, `pour chanter`); the second is part 1's |
| Here it is again | `La revoilà.`; `Encore une fois.` | Echo's phrase comes again; the first start asks for the line again |
| Hold it there | `Tiens-la comme ça`; `Tiens cette note` | the note was just named; the first start has no noun before it |
| Next line | `Phrase suivante`; `Ligne suivante` | a line that is sung; the lyrics on the TV |
| {landed} of {n} on pitch | `Justes : …`; `Notes justes : …` | the Warm-up path and the line between two phrases, both short; the result |
| Open Settings; Discard; Keep stores it on this phone | the same words | a no-break space more in my rooms, where the place is narrower |

## 7. Messages that are cut wrong for French

None had to be left bad. For each, what I did and what the code could do:

| Message | The trouble | What I wrote | What the code could do |
| --- | --- | --- | --- |
| `first-note.onNoteLine`, `src/features/first-note/first-note.messages.ts:80` | one text is drawn on the narrow path and spoken at the result. `4/5` may be read aloud as "four fifths" | `Sur la note : {onNote}/{n}` | at `src/features/first-note/FirstNoteRoom.tsx:346`, build the spoken line from `onNoteDetail` and `onNoteOf`, or give it a text of its own, as Echo has (`accuracyInTimeSaid`) |
| `sing-take.takes`, `src/features/sing-room/sing-take.messages.ts:42` | one text is the big number over "This session" and a part of the line under the four numbers. `4 prises` over `Prises de la séance` says it twice | the bare number in `takes`, and `Prises : {takes}` in the sentence | nothing, this works. Two texts would be freer |
| `sensitivity-names.between`, `src/lib/sensitivity-names.messages.ts:22` | two names and two small words in 160 px | `Entre Silencieux et Chez toi`, cut with "…" | let the value wrap, or say the name of the nearer setting |
| `mic-latency.matched`, `src/features/mic-feedback/mic-latency.messages.ts:65` | the form follows `{n}`, the clicks played, and the verb would agree with `{hits}` | `Clics reconnus : {hits} sur {n}` | nothing, this works |
| `leap-merc.callSong`, `callMatch`, `songOpens`, `songLanded`, `src/features/leap/merc-lines.messages.ts:40` | a title in the middle of a line, with its article or without | the title last, as the object of `ouvre` | nothing, this works |
| `warm-up.card`, `src/features/warm-up/warm-up.messages.ts:76` | "{name}: {line}", and a French line has a colon of its own (`Justes : 8 sur 9`) | `{name} · {line}` | nothing, this works |

## 8. For the parts that are not mine

- `sing-room.keyName` and `src/components/sheet-music.messages.ts` name the same scales, and `src/components/guitar/guitar-modes.messages.ts` some of them. Mine: `{key} majeur`, `mineur naturel`, `mineur harmonique`, `mineur mélodique`, `dorien`, `phrygien`, `lydien`, `mixolydien`, `locrien`, `pentatonique majeure`, `pentatonique mineure`, `blues`, `chromatique`.
- `src/features/karaoke-room/cloud-offer.cloud.messages.ts` has three lines that must match mine: `split` with `Notre serveur sépare la voix`, `roomRuns` with the word `séance gratuite`, `roomWarmUp` with `Tu as utilisé ton échauffement gratuit.`
- Wherever a Bluetooth or wired speaker turns up, it is `l’enceinte`.

## 9. The ten open questions: where each word stands in my files

| Question | Word | Keys |
| --- | --- | --- |
| 1. The line about the letters | the line itself | none. Note names come in as `{note}`, `{sung}`, `{target}`, `{from}` and `{top}` |
| 2. Home note | `la note maison` | `home-note`: `start`, `homeWas`, `singSaid`, `keysSaid`, `levelLearning`, `levelProfessional`; `home-note-demo.chord`; `home-note-merc`: `introKaraoke`, `introMatch`, `landedHome`, `missedHere`, `silentSing`, `noneLearning` |
|  | `la maison`, the place the ear comes back to | `home-note`: `home` (`Maison : {note}`), `keySaid.found`, `keySaid.missed`, `levelSinger`; `home-note-demo`: `turn`, `home`; `home-note-merc`: `introFeels`, `quickStraight`, `allHome`, `mostHome`, `someHome`; `exercises.homeNoteLine` |
| 3. Lip roll | `Trille` | `warm-up.lipRoll`. The full name is in no other text of mine: the rooms say `Fais vibrer tes lèvres` |
| 4. The three levels | `Initiation` | `exercise-level.learning`; `noneLearning` in `first-note-merc`, `harmony-merc`, `home-note-merc`, `leap-merc` |
|  | `Normal`, `Pro` | `exercise-level`: `singer`; `professional`, `professionalShort` |
|  | the word `niveau` before a level that comes in | `first-note`: `allFoundAt`, `someFoundAt`; `harmony.linesAt`, `home-note.foundAt`, `leap.landedAt`, `echo-merc.bestLevel`, `room-kit.levelPill` |
| 5. A take | `prise` | `long-note.hearAfterTake`, `long-note-merc.againTwo`, `sing-room`: `coachBody`, `pill`; `sing-take`: `title`, `thisSession`, `sentence`, `sentenceNoRange`, `listTitle`, `empty`, `removeTake`. The `la` of `sing-take.keepWhere` and the `gardée` of `empty` agree with it |
|  | `enregistrement` | none. `sing-room.traceDemo` has `enregistrée à l’avance`, of the demo's line |
| 6. The Progress tab | `Progrès` | none |
| 7. Resolution | `Finesse` | none |
| 8. Leap's songs | the three titles | `leap.songTitle`, `leap.songShort`. They come into `leap-merc`: `callSong`, `callMatch`, `songOpens`, `songLanded`, and into `leap.rowSaidSong` |
| 9. An Ear Lab rating | `cote` | none |
| 10. Settings | `les réglages`, the phone's | `room-kit`: `micRefused`, `micRefusedSettings`, `openSettings`; `sing-room`: `deniedBody`, `openSettings` |
|  | `les réglages`, the app's own | `room-kit.levelLine`, `sing-options.allSettings`, `mic-feedback.openMicSettings` |
|  | `réglage`, the plain noun, which another answer need not change | `mic-feedback.noisy`, `sing-room.glassNote`; `réglée` in `mic-latency.set`, `setOnRoute` |
