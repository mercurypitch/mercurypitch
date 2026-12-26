# French, part 3 of 5: the Ear Lab

All 66 files of the list are written, loaded and committed on `feat/native-v1-i18n-fr-3`. The last commit is `68cbef58d`. Nothing kept me from finishing, and no permission was denied.

**I pushed nothing, but the branch is on GitHub.** `origin/feat/native-v1-i18n-fr-3` stands at the same commit. Something pushes it from this clone, last at 09:43:59 UTC, within seconds of part 5's branch. None of my commands did, and the commit hooks only call Git LFS. I take it to be your own session; if it is not, look into it.

Three things to decide, all small:

1. **Three places leave the glossary on purpose** (section 3, rows 1, 2 and 15): `cote 1480` on the Field Book's tile, where it has the bare `1480`; `Refaire` for "Run again", where it has `Recommencer`; and the desk's faults inside a line, `un son boueux`, where it puts `boueux` after a colon.
2. **Two rows of the glossary disagree** on what a rating is called: `Cote de l’exercice « Saut »` and `Cote de « Saut »`. I took the second (section 5).
3. **A silent answer reads wrongly in every language** when the plate lists it as a mix-up. That needs code (section 7, row 1).

In the tables below a no-break space is written as a plain space. Keys leave out the `ear-` of the catalog's id, and the form for whole millions (`many`) is left out.

## 1. Commits, counts, tests

| Commit | |
| --- | --- |
| `d9c39272e` | feat(i18n): French for the Ear Lab's drills |
| `03fde6396` | feat(i18n): French for Merc's side of the Ear Lab |
| `d407ffee3` | feat(i18n): French for the pictures of the Ear Lab |
| `4926ff2bc` | feat(i18n): French for the Ear Lab's names and banks |
| `463ea7394` | feat(i18n): Load the French of the Ear Lab |
| `2a13703eb` | fix(i18n): Say a few of the Ear Lab's French lines more clearly |
| `68cbef58d` | fix(i18n): Keep the last words of the Ear Lab's French lines together |

66 surfaces, 881 messages; counting each plural form and each case, 1,383 English texts and 1,552 French ones. 66 loaders, ten budgets raised. Author and committer are aetheris007 on every commit, with no trailers.

The two tests, run on the last commit:

```
src/lib/i18n/catalogs.test.ts                  Test Files  1 passed (1)   Tests  3 passed (3)
apps/mercurypitch/src/i18n-catalogs.test.ts    Test Files  1 passed (1)   Tests  4 passed (4)
```

Not run, by the brief's rules: the other tests, the typecheck, a build, a browser walk. **No text has been seen on a screen of the app.** Widths and rows come from the app's own Inter file, set in a bare page.

Lines that stand alone have their last words tied, for phones that only fill the rows (`text-wrap: pretty` is missing there). Measured at six widths from 180 to 326 px, none of them takes a row more than before.

Every French text of the app so far beside its English: `/tmp/claude-0/s/005646870485/scratchpad/i18n-fr-3/side-by-side.md` (its third column is headed Spanish and holds the French).

## 2. Money, deleting, time limits, what is kept, the server

**No text of the 66 files speaks of money, a subscription, a price or deleting.** I searched and read for it.

### Time

| Key | English | French |
| --- | --- | --- |
| `bench.ahead` | {n} of {total} · about 3 min | {n} sur {total} · 3 min |
| `threshold-drill.practiceSub` | about a minute | environ une minute |
| `threshold-drill.calibrationSub` | about 50 questions | environ 50 questions |
| `threshold-drill.ritualSub` | about 50 questions · marks the glass | environ 50 questions · une marque |
| `threshold-drill.ritualNote` | No hints, no retries, no adaptation beyond the staircase itself. Stopping it marks nothing. | Ni aide, ni seconde chance, ni autre adaptation que celle de l’escalier. Si tu arrêtes la calibration, elle ne pose aucune marque. |
| `merc-lines.staircasesLine` | About 50 questions, about three minutes | Environ 50 questions, à peu près trois minutes |
| `plate.calibrateName` | Calibrate: a sealed run, about 50 questions | Calibrer : une séance scellée, environ 50 questions |
| `report.noSealLine` | The mercury moves only when a calibration says so: about four minutes, three instruments. | Le mercure ne bouge que si une calibration le dit : environ quatre minutes, trois pistes. |
| `headline.nothingNext` | Two minutes on Hairline is a first reading. | Deux minutes avec « D’un cheveu » donnent un premier résultat. |
| `path.regulationNote` | A finished sprint on thirty days. | Les trois exercices du jour terminés, trente fois. |
| `phrase-answer.closeNote` | or wait for silence to close it | ou attends : un moment de silence termine ta réponse |
| `echo-drill.singNote` | Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Voice runs rate on their own track; the phrases keep the difficulty tapping set. | Quand la phrase est finie, chante-la ou joue-la à ton rythme : ta réponse montre chaque note que le micro entend, et elle se termine toute seule après un moment de silence, ou avec « Terminé ». À la voix, tes réponses ont une cote à part ; les phrases gardent la difficulté fixée par tes réponses sur les touches. |
| `day-done.remind` | Remind me tomorrow at 8:30 | Me le rappeler demain à 8:30 |
| `merc-lines.doneForToday` | Done for today. The stations stay open. | Fini pour aujourd’hui. Les stations restent ouvertes. |

Not to the letter: `bench.ahead` has no "about", and `threshold-drill.ritualSub` says "a mark" for "marks the glass" (both the glossary's own short forms, 4.6); `report.noSealLine` has tracks for "instruments"; `path.regulationNote` has "thirty times" for "on thirty days".

### What is kept, what counts

| Key | English | French |
| --- | --- | --- |
| `merc-lines.stopHead` | Stop whenever you like | Arrête quand tu veux |
| `merc-lines.stopLine` | Nothing is kept until the end. The glass stays unmarked. | Rien n’est gardé avant la fin. La colonne reste sans marque. |
| `merc-lines.stopLineAt` | Nothing is kept until the end. The glass stays at {index}. | Rien n’est gardé avant la fin. La colonne reste à {index}. |
| `merc-lines.nothingKept` | Nothing from this run is kept, and Today stays as it was. | Rien de cette séance n’est gardé, et « Aujourd’hui » ne change pas. |
| `merc-lines.nothingKeptYet` | Nothing kept. Start again when you like. | Rien n’est gardé. Recommence quand tu veux. |
| `merc-lines.answersKept` | Your answers so far are kept. | Tes réponses jusqu’ici sont gardées. |
| `merc-lines.waiting` `pair` | I'll wait. This pair plays again from the start. | Je t’attends. Cette paire reprend depuis le début. |
| `merc-lines.waiting` `one` | I'll wait. This one plays again from the start. | Je t’attends. Cette question reprend depuis le début. |
| `merc-lines.waiting` `kept` | I'll wait. Nothing was lost. | Je t’attends. Rien n’est perdu. |
| `merc-lines.sealedSmallPrint` | Practice moves the faint line. This mark stays until you calibrate again. | L’entraînement déplace la ligne pâle. Cette marque reste jusqu’à ta prochaine calibration. |
| `merc-lines.untouched` | Nothing rated: {drill} rating stays {rating} | Ne compte pas pour la cote de « {drill} » : elle reste à {rating} |
| `merc-lines.untouchedSet` | Nothing rated: {drill} rating on this set stays {rating} | Ne compte pas pour la cote de « {drill} » sur cette sélection : elle reste à {rating} |
| `merc-lines.untouchedVoice` | Nothing rated: Voice rating stays {rating} | Ne compte pas pour ta cote à la voix : elle reste à {rating} |
| `merc-lines.untouchedVoiceSet` | Nothing rated: Voice rating on this set stays {rating} | Ne compte pas pour ta cote à la voix sur cette sélection : elle reste à {rating} |
| `threshold-drill.stoppedTracks` | Stopped before the tracks could finish. A calibration only counts when all three run to the end, so nothing was marked. | La calibration s’est arrêtée avant la fin des pistes. Elle ne compte que si les trois vont jusqu’au bout, donc aucune marque n’a été posée. |
| `threshold-drill.stoppedStaircase` | Stopped before the staircase turned. Nothing to read yet, and nothing marked. | La séance s’est arrêtée avant que l’escalier change de sens. Pas encore de résultat, et aucune marque. |
| `plate.stoppedEarly` | Stopped before the first answer. Nothing marked. | Séance arrêtée avant la première réponse. Aucune marque. |
| `plate.run` `pair` | Nothing rated | Ne compte pas pour ta cote |
| `report.foot` | Bright marks are sealed calibrations; the dashed line is practice. The range moves the traces. Mix-ups count for all time. | Les marques vives sont des calibrations scellées ; la ligne en pointillés, c’est l’entraînement. La période change les graphiques. Les confusions se comptent depuis le début. |
| `report.onlyCalibration` | Only a calibration moves it. | Seule une calibration fait bouger l’indice. |
| `home-drill.skipped` | No clear take. That was {degree}. Round skipped, rating untouched. | Aucune note nette. C’était le degré {degree}. Question non comptée, cote inchangée. |
| `subsets.ratingApart` | Rated on their own: your {drill} rating stays as it is. | Ces réponses ont une cote à part : celle de « {drill} » ne change pas. |

### The connection, this device, the microphone, reminders

`day-done.reminder` says what the three are (`exercices d’oreille`), because it stands on the lock screen: the German reader's finding 3.

| Key | English | French |
| --- | --- | --- |
| `song-reading.unreachable` | The song could not be loaded. Check your connection, then open this page again. | La chanson n’a pas pu être chargée. Vérifie ta connexion, puis rouvre cette page. |
| `song-reading.unreadable` | The song could not be read. | La chanson n’a pas pu être analysée. |
| `song-reading.noStems` | This song has no vocal and instrumental stems yet. | La voix et la musique de cette chanson ne sont pas encore séparées. |
| `desk-view.note` | Every trial is a slice of the source rendered through the fault under test, on this device, with nothing prerecorded. The desk reads on its own plate. | Chaque question est un extrait du mix, calculé sur cet appareil avec le défaut à reconnaître : rien n’est enregistré à l’avance. La table de mixage a ses propres résultats. |
| `desk-view.failed` | The desk could not render its source. | La table de mixage n’a pas pu préparer son mix. |
| `room.roomNote` | The room is visual only. It never changes a sound or a reading, and your choice stays on this device. | Le décor est seulement visuel. Il ne change jamais un son ni un résultat, et ton choix reste sur cet appareil. |
| `lab-cloud.noSongs` | No songs yet. Import one in the Karaoke room and its page appears here. | Aucune chanson pour l’instant. Importes-en une dans la salle Karaoke, et sa page apparaîtra ici. |
| `lab-cloud.wildLine` | Your own songs, read for the notes your voice lands on. | Tes propres chansons, analysées pour les notes où ta voix se pose. |
| `lab-cloud.colorLine` | Stack is one chord, Cadence a few in a row. The Desk wants a song of yours. | « Accords », c’est un seul accord ; « Cadence », quelques-uns à la suite. « Mixage » veut une chanson à toi. |
| `day-done.reminder` | Today's three are waiting in the Ear Lab. | Tes trois exercices d’oreille du jour t’attendent dans l’Ear Lab. |
| `day-done.refused` | Notifications are off for Mercury Pitch in Settings. | Les notifications de Mercury Pitch sont désactivées dans les réglages. |
| `day-done.unavailable` | This device can't show reminders from Mercury Pitch. | Cet appareil ne peut pas afficher de rappels de Mercury Pitch. |
| `day-done.failed` | The reminders couldn't be set. Try again. | Les rappels n’ont pas pu être programmés. Réessaie. |
| `mic-refused.refused` | The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping. | Le micro est désactivé pour Mercury Pitch, donc rien n’a commencé. Active-le dans les réglages et recommence, ou réponds sur les touches. |
| `phrase-answer.waitingNote` | the mic opens after the phrase | le micro s’ouvre quand elle est finie |
| `merc-lines.soundStopped` | The sound stopped | Le son s’est arrêté |
| `merc-lines.stopCause` `headphones` | Headphones disconnected | Casque déconnecté |
| `merc-lines.stopCause` `route` | The sound moved to another output | Le son est passé sur une autre sortie |
| `merc-lines.stopCause` `away` | Mercury Pitch went to the background | Mercury Pitch était en arrière-plan |
| `merc-lines.stopCause` `interrupted` | Another sound took over | Un autre son a pris sa place |
| `merc-lines.runPaused` | the run is paused | la séance est en pause |
| `merc-lines.onSpeaker` | Resume plays through the speaker; headphones give a truer reading. | « Reprendre » fait passer le son par le haut-parleur ; au casque, le résultat est plus fidèle. |

## 3. Lines I am not sure of

The first ten are the ones I am least sure of.

| No. | Key | English | French | The other choice | Why |
| --- | --- | --- | --- | --- | --- |
| 1 | `field-book.rated` | rating {rating} | cote {rating} | `{rating}` | **Leaves the glossary.** Its sample for the Field Book's tile (4.6) is `12 mouvements · 1480`, without the word "rating". The word fits: `24 mouvements · cote 1480` is 185.6 of 239.3 px. The same message also ends the mixing desk's tile, `le défaut du mix · cote 1480`, where a bare number says nothing. To go back: `rated: '{rating}'`. |
| 2 | `plate.runAgain` | Run again | Refaire | Recommencer | **Leaves the glossary**, which has `Recommencer` for a whole run. With it the three buttons under the plate take 325.3 px, and a phone 320 px wide has 288. With `Refaire` they take 267.8. The glossary has `Refaire` for one stop of the Warm-up. |
| 3 | `identification-drill.ratingSource` | {drill} rating | Cote de « {drill} » | Cote de l’exercice « {drill} » | The glossary has both: the long form in the row "reading; rating", the short one in "a lesson's set". Home hands over the name of its faculty here, `Fonction`, and that is no drill (`HomeDrill.tsx:102`). |
| 4 | `stations.fromDrill` | from {drill} | avec {drill} | de : {drill} | Where a rating comes from, in small print under the number: `avec D’un cheveu`. `de : D’un cheveu` is what `HARD.md` suggests; under a number a colon in the middle looked like a slip to me. |
| 5 | `merc-lines.stopCause` `interrupted` | Another sound took over | Un autre son a pris sa place | Une autre app a pris le son | In these drills `un son` is also one of a question's two tones (the German reader's finding 18). It stands right under `Le son s’est arrêté`, which `sa` goes back to. The other choice says more than the English, and it may be a call. |
| 6 | `report.mapOf` `items` | what you answer as what | quelle réponse pour quel son | quelle réponse pour quelle question | What a map of mix-ups shows. The cards show degrees, intervals and chords, so `son` is meant widely; the question itself is always the same one. |
| 7 | `phrase-answer.nothingHeard` | nothing the mic could hear | un silence au micro | rien que le micro ait pu entendre | It stands where the singer's answer would stand, alone and in `(ta réponse : …)`. The other choice is exact, and nobody says it. |
| 8 | `lit-chain.heldUnder` | I held under the line | L’accord I, tenu pendant la ligne de basse | L’accord I, tenu sous la ligne | Written under the picture's lowest rung, but the guitar's chord sounds above the bass: `sous` would be true for the eye and false for the ear. |
| 9 | `path.regulationNote` | A finished sprint on thirty days. | Les trois exercices du jour terminés, trente fois. | Trente jours avec les trois exercices terminés. | "On thirty days" became `trente fois`. A day has one set of three, so the number is the same, and the title right above is `Trente jours de réglage`. |
| 10 | `report.noSealLine` | The mercury moves only when a calibration says so: about four minutes, three instruments. | Le mercure ne bouge que si une calibration le dit : environ quatre minutes, trois pistes. | trois exercices | `trois pistes` is what is true: a calibration is one drill with three tracks. The English is wrong here (section 9). |
| 11 | `merc-lines.rated` `down` | {rating}, down {by}. Ratings breathe. | {rating}, {by} de moins. Une cote, ça respire. | Une cote, ça bouge. | The English picture, kept. German gave it up for `schwanken`. |
| 12 | `merc-lines.read` `worse` | {reading}. One run is weather; the trend is what counts. | {reading}. Une séance, c’est la météo du jour ; c’est la tendance qui compte. | Une séance ne dit pas tout ; c’est la tendance qui compte. | The weather, kept: `la météo du jour` explains itself, I think. |
| 13 | `rhythm-drills.clears` | Clears {value} | Tu réussis jusqu’aux {value} | Réussi : {value} | A sentence where the English has two words. All four values are plurals (`noires`, `croches`, `triolets`, `doubles croches`), so `aux` is safe. |
| 14 | `rhythm-drills.missedAndExtra` | Not quite: {missed}, {extra}. | Pas tout à fait : {extra}, et {missed}. | Pas tout à fait : {missed}, {extra}. | The two parts changed places, here and in `lit-rhythm.notAllMet`: `il manque 1 frappe, 2 frappes en trop` can be heard as "2 too many are missing". Three rows at 320 px, where Spanish and German have two. |
| 15 | `desk.faultInLine` `box` | Box | un son de carton | carton, after a colon | **Leaves the glossary**, whose sample is `Le défaut : boueux.` The six stand in the line that every naming drill shares, `C’était {answer}.`, and it has no colon: so all six have an article (`un son boueux`, `un son agressif`, `des sifflantes`, `du pompage`, `un mix étroit`). |
| 16 | `desk-view.weightTile` | which render is heavier · {reading} | quelle version en a plus · {reading} | quelle version est la plus lourde | `en` is the tile's own name, `Graves`, right above it. `lourd` is said of a mix, but not everybody would think of the lows. |
| 17 | `plate.stopped` | Stopped | Arrêtée | Interrompue | Alone, where the number would stand. It agrees with `la séance`. `Interrompue` sounds as if something had gone wrong. |
| 18 | `merc-lines.moved` `up` | Up {by} from {before} | {by} de plus (avant : {before}) | En hausse de {by} (avant : {before}) | No verb, as in the English. `En hausse` is said of prices. |
| 19 | `report.slipsMost` | {expected} slips to {answered} the most. | Ce qui coince le plus : « {expected} », que tu entends comme {answered}. | …, que tu prends pour {answered} | `prendre pour` says it more plainly, and it sounds like a reproach. |
| 20 | `headline.sealed` | Sealed {date}. | Calibration du {date}, scellée. | Scellé le {date}. | A short date ends in a full stop (`21 oct.`), and so would the line. Where nothing follows, it is `Scellé le {date}`. |
| 21 | `station-sheet.measures` `wild` | The same hearing, on the songs you sing. | La même oreille, sur les chansons que tu chantes. | Les mêmes exercices, avec les chansons que tu chantes. | `La même oreille` is the English picture; German gave it up. |
| 22 | `lit-trace.secondTone` | the second tone: your call | le second son : à toi de dire | le second son : à toi | In Contour the first tone is drawn, and the second is the singer's to call. `à toi` alone could mean "sing it". |
| 23 | `stations.noSongs` | No songs yet | Aucune chanson | Pas encore de chanson | "Yet" is lost: the other choice is 156.3 px, and the card has 144. The sheet behind it has the whole line, `Aucune chanson pour l’instant.` |
| 24 | `banks.echoTurn` | 4 · turn | 4 · demi-tour | 4 · aller-retour | The shape of a phrase that turns back. No screen draws it today. |

Two words for the reader's ear, each in many lines: `Oui.` stands for both "Right." and "Yes." (as in Spanish), and a naming drill asks as one speaks, `C’était quel degré ?`, `C’était laquelle des douze ?`

## 4. Budgets raised

Each French text fits its place; only the count of characters stopped it. The width is in the note over each `BUDGETS`.

| File | Key | From | To | French | Its width (px) | The slot |
| --- | --- | --- | --- | --- | --- | --- |
| `src/lib/ear/drills.messages.ts` | `theChart` | 10 | 11 | `Déchiffrage` | 91.0 | 103.2, beside `2000 · doubles` |
| `src/lib/ear/desk.messages.ts` | `bandWord` | 12 | 13 | `hauts-médiums` | 191.9 for `+24,0 dB · hauts-médiums` | 298 over its strip |
| `src/lib/ear/desk.messages.ts` | `critique` | 14 | 15 | `Écoute critique` | 109.3 | 111.8 |
| `src/features/ear-lab/merc/bench.messages.ts` | `today` | 5 | 11 | `Aujourd’hui` | 95.3; its row 305.7 with `0 sur 3 · 3 min` and `88e jour à l’établi`, 318.0 with `2 terminés sur 3` | 324 for the row |
| `src/features/ear-lab/merc/stations.messages.ts` | `settling` | 9 | 10 | `provisoire` | 61.7 | 62.9 |
| `src/features/ear-lab/merc/drill-room.messages.ts` | `left` | 14 | 15 | `encore env. {n}` | 92.4 for `encore env. 50` | 108.3 beside the widest level |
| `src/features/ear-lab/home-drill.messages.ts` | `answersBy` | 14 | 15 | `sur les touches` | 232.7 for `Compte pour ta cote · sur les touches` | 248 |
| `src/features/ear-lab/merc/room-loupe.messages.ts` | `higher` | 20 | 21 | `Le premier, plus aigu` | 140.2 | 142 |
| `src/features/ear-lab/identification-drill.messages.ts` | `roundsAsking` | 21 | 22 | `{n} questions · {asks}` | 223.5 for `12 questions · majeur et septième` | 251 |
| `src/features/ear-lab/merc/merc-lines.messages.ts` | `drillsLeft` | 51 | 55 | `Trois courts exercices aujourd’hui. D’abord : {drill} ?` | five lines of at most 115.9 px with each drill the day offers | five lines, the most the bubble over the bench takes |

Nine of the ten are the rows of `HARD.md`. `drillsLeft` is mine.

Two forms for whole millions leave out the `de` French wants there, because their slot has no room for it and no run asks a million: `chart-drill.chartsAsking` and `identification-drill.roundsAsking`, `many`.

## 5. The glossary

### Rows that are wrong or disagree

| Row | What | I would write |
| --- | --- | --- |
| reading; rating | `Cote de l’exercice « Saut »`, and the row "a lesson's set" has `Cote de « Saut » sur cette sélection` | `Cote de « Saut »` in both |
| 4.6, the Field Book's tile | `12 mouvements · 1480` drops the word "rating", which has the room | `12 mouvements · cote 1480` |
| Try again; Again | `Recommencer` for a whole run does not fit under the Ear Lab's plate at 320 px | add: `Refaire` on the plate |
| mud, box, harsh … | `Le défaut : boueux.` cannot be built: the line is `C’était {answer}.` | add: in a line `un son boueux`, `un son de carton`, `un son agressif`, `des sifflantes`, `du pompage`, `un mix étroit` |

Followed, though a word gets lost: `0 sur 3 · 3 min` ("about") and `12 mesures · noires` ("only").

### Rows to add

| English | French | Avoid |
| --- | --- | --- |
| nothing the mic could hear | `un silence au micro` | |
| a hint | `l’aide` (f): `Ni aide ni réécoute avant la réponse` | `l’indice` (the app's word for the Mercury Index) |
| from (the drill a rating comes from) | `avec D’un cheveu`, `avec 2 exercices` | `de` right before a name |
| Stopped (a run, alone) | `Arrêtée` | |
| a standing mix-up; one that happened | `que tu entends comme …`; `tu as entendu …` | |
| a drill's task, on its row | an infinitive: `Nommer le degré`, `Trouver le clic décalé` | a question without its mark |
| a naming drill's question | `C’était quel degré ?` | `Quel degré était-ce ?` |
| your call | `à toi de dire` | |
| mixed divisions; … with air (bars of The Chart) | `Subdivisions mélangées`; `Un triolet, puis du silence` | `avec de l’air` |
| reading (a song, on its chip) | `analyse en cours` | `lecture` (playback) |
| a chain of beads; a stack of discs; a pendulum; strings of light | `une chaîne de perles`; `une pile de disques`; `un pendule`; `des cordes de lumière`; at rest `immobile`, while it plays `: tu entends …` | |

## 6. English texts with two French ones

The tool counts 118 that touch my files. 67 of them are only the forms of a count (`{n} rythme`, `{n} rythmes`, `{n} de rythmes`). The other 51:

| English | French | Why |
| --- | --- | --- |
| Time | `Heure` (the crash screen) / `Rythme` (the faculty) | a clock, and rhythm |
| Clear | `Effacer` / `Net` | a button; a stop of the décor, as in the Sing room |
| Open | `Ouvrir` / `Entier` | a button; a stop of the décor, as in the Sing room |
| Home | `Maison` / `Chez toi` | the drill; the noise setting of part 2 |
| Tap | `Tape` / `Sur les touches` | the pad in a rhythm; the way to answer |
| Chart | `Déchiffrage` / `Partition` | the drill; the row over a written bar |
| Yours | `Toi` / `À toi` | the row's name; the moment to tap |
| Listening | `Écoute` / `Le micro écoute` / `Micro actif` | a sound plays for the singer; the microphone, said by a screen reader; the chip of parts 1 and 2 |
| Sealed | `Scellée` / `Scellé` | the calibration; the Mercury Index |
| Keep going | `Continuer` / `Non, continuer` | the button here; part 1's answer to a question |
| The Field Book | `Carnet de terrain` / `Carnet` | the page; the card, by the glossary |
| root | `départ` / `fond.` | the dial's first note; the lowest disc of a chord |
| The first, The second | `La première` / `Le premier` / `Première` (and the seconds) | a pair, a version, a note; a tone (`le son`); under Weight's two strips, by the glossary |
| octave | `une octave` / `octave` | in a sentence; the dial's mark and Leap's list of part 2 |
| 6 more names of intervals in small letters | `une tierce mineure` / `tierce mineure` | in a sentence; Leap's list of part 2 |
| 12 names of intervals (Minor 2nd to Octave) | `2de min.` / `une seconde mineure` | on a pad; in a line |
| 6 names of chords (Major to Dominant 7th) | `Majeur` / `un accord majeur` | on a pad; in a line |
| the desk's 6 faults | `Boueux` / `un son boueux` | on a pad; in a line |
| the 6 faults explained | `Boueux : une accumulation …` / `un son boueux, une accumulation …` | alone; inside a line that has a colon already |

## 7. English messages that French cannot say well as they are cut

| Where | What happens | What the code would have to do |
| --- | --- | --- |
| `src/features/ear-lab/merc/MercPlate.tsx:222` (`plate.heardAs`), with `EchoDrill.tsx:228` and `WildEchoDrill.tsx:150` | An answer the microphone could not hear is listed like a mix-up: `1 2 3 : tu as entendu un silence au micro`. The singer heard the phrase; the app heard nothing. The English has it too ("heard as nothing the mic could hear"). | a message of its own for a silent answer, or leave those rounds out of the list |
| `src/features/ear-lab/rhythm-lines.ts:21`, `src/features/ear-lab/merc/lit/LitRhythm.tsx:124` (`missedAndExtra`, `notAllMet`) | One sentence glued from two counted parts. It works only turned round. | nothing now; new lines should not be built so |
| `src/features/ear-lab/HomeDrill.tsx:102` (`rates`) | Home hands over its faculty where every other drill hands over its name, so the line cannot say `l’exercice`. | hand over the drill's name |
| `src/features/ear-lab/merc/lit/LitDesk.tsx:80` (`wordsX`) | Counts 8 px a character, so a line of 45 characters or more would be drawn off its middle. The French ones were kept to 44. | measure the text |
| `lit-desk.told` with one of the six faults | Two colons in a row for a screen reader (`6 tranches de la table de mixage : Boueux : une accumulation …`), as in Spanish and German. | hand over the form for a line, `faultToldInLine` |

## 8. Where the words of the open questions stand (glossary, section 11)

| Question | Keys |
| --- | --- |
| 7, `Finesse` | `drills.facultyResolution`, `path.sealed` and `path.sealedNote` (`resolution`) |
| 9, `cote` (31 keys) | `subsets.ratingApart`; `room.rulersScore`; `field-book.rated`, `unrated`; `stations.ratedPerSong`; `station-sheet.rowSays` (`rating`, `ratingSettling`); `day-done.moveKind` (`rating`, `rating, settling`); `plate.run` (`rated`, `pair`), `settling`, `settlingCalls`, `settlingCharts`; `merc-lines.mode` and `playsOnce` (`rated`), `rated` (`down`), `untouched`, `untouchedSet`, `untouchedVoice`, `untouchedVoiceSet`; `identification-drill.ratingSource`, `ratingSourceSet`; `home-drill.voiceRating`, `voiceRatingSet`, `skipped`; `gravity-drill.description`; `echo-drill.description`, `singNote`; `desk-drills.critiqueDescription`; `wild-drills.homeDescription`, `echoDescription`, `echoSingNote`, `basslineDescription` |
| 10, `Réglages` | `mic-refused.refused`, `day-done.refused` (the phone's settings). `réglage` in another sense: `room.paceNote`, `grid-drill.clickNow`, `drill-room.help`, `path.regulation` |
| 2, `la maison` (never `Note maison` itself) | `drills.home`; `wild.homeInTheWild`; `banks.echoToHome`; `lit-probe.home`; `stage.topRung`; `home-drill.description`, `wrong`; `echo-drill.description`; `pull-drill.description`; `leap-drill.description`; `report.noMixUpsAtAll`; `station-sheet.line` (`function`) |
| 4, the levels | none. `contour-drill.description` says `au plus haut niveau`, of the staircase |
| 1, 3, 5, 6, 8 | none |

`room.rulersScore` is the only line that says `comme aux échecs`, and a singer meets `cote` long before that sheet.

## 9. For you, beside the French

**English lines that are wrong themselves.** The French has `trois pistes` in the first and `pendant` in the third; the minutes in the first two follow the English:

- `report.noSealLine`: "about four minutes, three instruments". A calibration is one drill with three tracks, and `merc-lines.staircasesLine` says "about three minutes".
- `headline.nothingNext`: "Two minutes on Hairline"; `threshold-drill.practiceSub` says "about a minute".
- `lit-chain.heldUnder`: the chord is held above the bass, not under it.

**`src/features/ear-lab/merc/room-look.test.ts`** holds the widths of English, Spanish and German. I may not change or run it. The French ones, should you want them there:

| What it holds | French, in px |
| --- | --- |
| the row after a run (Inter 600, 16 px) | `Calibrer` 61.2, `Refaire` 54.5, `Terminé` 63.1 |
| the three buttons after a miss (600, 14 and 15 px) | `Réécouter` 69.4, `Comparer` 67.5, `Suivant` 54.6 |
| Critique's pads (600, 20 px, less 0.2 a letter) | `Sifflantes` 89.6, `Pompage` 90.0 |
| the big pair of pads at 360 px (600, 23 px, letters 1% closer) | `La première` 128.7 of 132 |

**More rows than Spanish and German** on a phone 320 px wide, after a look for a shorter line: `home-drill.rightOff` (2, not 1), `rhythm-drills.missedAndExtra` (3, not 2), `gravity-drill.questionOf` `11` (2, not 1). `merc-lines.newHere` takes 6, as the German does; Spanish takes 5.
