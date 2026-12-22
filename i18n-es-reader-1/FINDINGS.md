# Second reader 1: findings on the Spanish of the welcome and Merc's nine exercises

30 findings: 2 must, 12 should, 16 could. Most important first.

Lengths count placeholders as written, by script. "no budget" means that the list gives the slot none. `⍽` is a no-break space.

| # | Severity | Surface and key | English | Spanish now | Proposed (length / budget) | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | must | i18n:mic-feedback `noisy`, `noisyStill` | Background noise is triggering false notes. Try the "High Noise" environment setting, or move somewhere quieter. <br> Background noise is still triggering false notes. A quieter spot will score truer. | El ruido de fondo provoca notas falsas. Prueba el ajuste de ruido ambiente «Ruidoso» o ve a un sitio más silencioso. <br> El ruido de fondo sigue provocando notas falsas. En un sitio más silencioso, la puntuación será más fiel. | El ruido ambiente provoca notas falsas. Prueba el ajuste «Ruidoso» o ve a un sitio más silencioso. (98 / no budget) <br> El ruido ambiente sigue provocando notas falsas. En un sitio más silencioso, la puntuación será más fiel. (105 / no budget) | The glossary (4.2, `room noise`) writes `ruido ambiente` and lists `ruido de fondo` under Avoid; the first line now has both names for one thing. |
| 2 | must | i18n:first-note-songs `lead` | Where the band leads in from. Each run is up to six entries. | Las canciones que toca la banda antes de cada entrada. Cada ronda tiene hasta seis. | Las canciones que toca la banda antes de cada entrada. Cada ronda tiene hasta seis entradas. (92 / no budget) | The noun is left out, and the only plural before "seis" is `canciones`, under the heading `Canciones`: it reads as "up to six songs"; the English says six entries. |
| 3 | should | i18n:long-note-demo `steady` | Then the top fills by how steady you sing. | Después se llena hasta arriba según lo estable que cantes. | Después, cuanto más estable sea la nota, más lo llena. (54 / no budget) | Nobody says "cantar estable" (the note is steady, not the singing), and "se llena hasta arriba según…" contradicts itself: it is full, or it fills by degrees; `lo` carries on from the tooltip before it ("lo llenan hasta la mitad"). |
| 4 | should | i18n:onboarding-skip-ask `keep` | Keep going | Seguir | No, seguir (10 / no budget) | As the big button under "¿Omitir tu huella vocal?", `Seguir` can be read as "go ahead" or as "follow" (the glossary's own warning, in its `Sing on` row); beside "Sí, omitir", the "No" says which way it goes. |
| 5 | should | i18n:leap-merc `mostLanded` | A good run. Tap a leap below to hear it again. | Una buena ronda. Toca abajo un salto para volver a escucharlo. | Una buena ronda. Toca un salto para volver a escucharlo. (56 / no budget) | On the phone the list of leaps is above his bubble, and under it are only `Otra vez` and `Hecho`: "abajo" points the wrong way (so does the English "below"), and "Toca abajo un salto" is not a Spanish order. |
| 6 | should | i18n:lip-roll-merc `resultFlip` and i18n:ng-slides-merc `resultFlip`, the same words | It jumps near {note} every time. Slow down through that spot. | Siempre salta cerca de {note}. Pasa más despacio por ese punto. | La voz salta siempre cerca de {note}. Pasa más despacio por ese punto. (70 / no budget) | `salta` is also the order "jump", and the next sentence is an order: "Siempre salta cerca de F4. Pasa más despacio…" can be read as "always jump near F4". A subject settles it. |
| 7 | should | i18n:echo-merc `stepsSharp` | Steps down ran sharp. Let them fall a little further. | Los pasos hacia abajo se han quedado por encima. Déjalos caer un poco más. | Al bajar, las notas se han quedado por encima. Déjalas caer un poco más. (72 / no budget) | "Los pasos hacia abajo" copies "steps down": in Spanish `pasos` are footsteps, and "pasos hacia abajo … por encima" seems to contradict itself. |
| 8 | should | i18n:first-note-help `roundStop` | It counts in and stops where the singer comes in. | Marca la cuenta de entrada y para donde entra la voz. | Marca la cuenta de entrada y deja de tocar donde entra la voz. (62 / no budget) | "y para donde entra la voz" is read first as the preposition ("and for where the voice comes in"): the verb needs another word here. |
| 9 | should | i18n:first-note-songs-cloud `noSongsLine` | First note plays a song you have split into its voice and its band, and stops where its singer comes in. | Primera nota toca una canción que has separado en su voz y su banda, y para donde entra la voz. | Primera nota toca una canción que has separado en voz y banda, y la para donde entra la voz. (92 / no budget) | The same trap: "y para donde" reads as a preposition; `la para` can only be the verb. |
| 10 | should | i18n:exercises `ngSlidesLine` | Hum five slides up a fifth and back, and light the bridge. | Tararea cinco sirenas que suben una quinta y vuelven, e ilumina el puente. | Canta con ng cinco sirenas que suben una quinta y vuelven, e ilumina el puente. (79 / no budget) | The glossary keeps `tararear` for a tune and writes `cantar ng` for this sound, and the room itself says "Canta ng"; "Tararea cinco sirenas" does not say what to sing. |
| 11 | should | i18n:first-note-songs `whyTip` | Songs with a pause before their lines, and a clear note to start each one, work best. | Las que mejor funcionan tienen una pausa antes de cada frase y una nota clara al empezarla. | Las canciones que mejor funcionan tienen una pausa antes de cada frase y una nota clara al empezarla. (101 / no budget) | It stands under counted `frases`, or under "No hemos encontrado notas", so "Las que mejor funcionan" picks up those words, not songs. |
| 12 | should | i18n:shell `keepWhere.phone`, `keepWhere.iPad`, `keepWhere.tablet` | Keep stores it on this phone. <br> Keep stores it on this iPad. <br> Keep stores it on this tablet. | Se guardará en este teléfono. <br> Se guardará en este iPad. <br> Se guardará en esta tableta. | Si la guardas, se queda en este teléfono. (41 / no budget) <br> Si la guardas, se queda en este iPad. (37 / no budget) <br> Si la guardas, se queda en esta tableta. (40 / no budget) | Over `Descartar` and `Guardar`, "Se guardará" sounds decided already; i18n:sing-take gives the same English with its condition ("Keep stores it"). |
| 13 | should | i18n:onboarding `startMixed` | Good start. Listen once more, then match Merc note for note. | Buen comienzo. Escucha otra vez y luego sigue a Merc nota a nota. | Buen comienzo. Escucha otra vez y luego repite la frase nota a nota. (68 / no budget) | The glossary (4.2, `match`) writes `repetir` for singing back what Merc sang; "sigue a Merc" sounds like singing along while he sings. |
| 14 | should | i18n:echo-merc `restOff` and i18n:long-note-merc `restQuiet`, the same words | No voice for a minute, so the mic is off. Tap it to sing. | Un minuto sin voz, así que el micrófono está desactivado. Tócalo para cantar. | Un minuto sin oír tu voz, así que el micrófono está desactivado. Tócalo para cantar. (84 / no budget) | The glossary (4.2) avoids `Sin voz` for "no voice heard", and rightly: to a singer it is having lost one's voice. |
| 15 | could | i18n:room-kit `micSettle` | Listening for your note. Tap to stop | Escuchando tu nota. Toca para parar | Esperando tu nota. Toca para parar (34 / no budget) | "Escuchando tu nota" says that the note is already heard; the English is still listening for it, and a screen reader's user has only this name to go by. |
| 16 | could | i18n:harmony-demo `harmony` | A third above all the way: every gold lamp lights. | Una tercera por encima de principio a fin: todas las luces doradas se encienden. | Una tercera por encima, de principio a fin: todas las luces doradas se encienden. (81 / no budget) | Without the comma, "por encima de principio a fin" reads as "above beginning to end". |
| 17 | could | i18n:long-note-merc `resultSteadier`, `resultHoldLonger` | Past 12 seconds on {note}. A steadier note fills the top. <br> Hold {note} longer and the top fills too. | Más de 12 segundos en {note}. Una nota más estable lo llena hasta arriba. <br> Mantén el {note} más tiempo y se llenará hasta arriba. | Más de 12 segundos en {note}. Una nota más estable llena el farol hasta arriba. (79 / no budget) <br> Mantén el {note} más tiempo y el farol se llenará hasta arriba. (63 / no budget) | The only thing `lo` and "se llenará" can point at in the bubble is the note ("el A3 … se llenará"); their sister line `resultTwelve` names the `farol`. |
| 18 | could | i18n:first-note `allFound.other`, `allFound.many`, `allFoundAt.other`, `allFoundAt.many` | All {n} found <br> All {n} found, at {level} | Las {n} halladas <br> Las {n} halladas <br> Las {n} halladas, en {level} <br> Las {n} halladas, en {level} | Las {n}, halladas (17 / no budget) <br> Las {n}, halladas (17 / no budget) <br> Las {n}, halladas en {level} (28 / no budget) <br> Las {n}, halladas en {level} (28 / no budget) | "Las 6 halladas" reads as "the six found ones"; Echo ("Las {n} notas, afinadas.") and Leap ("Todos los saltos, logrados.") have the comma that makes it a statement. |
| 19 | could | i18n:keep `twin` | You share a range with {twin}. | Compartes rango con {twin}. | Tu rango es como el de {twin}. (30 / no budget) | In everyday Spanish "compartir rango con" somebody is to have the same rank; on the welcome, `twinMeaning` already says it well: "un rango como el tuyo". |
| 20 | could | i18n:first-note-merc `mostBar` | A good run. The band's last bar often holds the singer's note. | Buena ronda. El último compás de la banda suele llevar la nota de la voz. | Una buena ronda. El último compás de la banda suele llevar la nota de la voz. (77 / no budget) | The glossary (4.2) fixes "a good run" as `una buena ronda`, and Harmony, Home note and Leap say it so. |
| 21 | could | i18n:first-note-merc `noneLearning` | Coming in on a note takes practice. At Learning, the line shows from the start. | Entrar en una nota pide práctica. En Aprendiz, la línea aparece desde el principio. | Entrar en una nota pide práctica. En el nivel Aprendiz, la línea aparece desde el principio. (92 / no budget) | The other three rooms say "En el nivel Aprendiz"; "En Aprendiz" alone reads oddly inside a sentence. |
| 22 | could | i18n:first-note `next` | The next entry is coming. Tap to stop | Viene la siguiente entrada. Toca para parar | Ya viene la siguiente entrada. Toca para parar (46 / no budget) | Harmony, Home note and Leap give the same English ("The next … is coming") as "Ya viene …", the natural order. |
| 23 | could | i18n:harmony `levelProfessional` | Five notes with a leap, some a third below, the lamps unlit until you sing them, and less room around each note. | Cinco notas con un salto, algunas frases una tercera por debajo, las luces apagadas hasta que las cantas y menos margen alrededor de cada nota. | Cinco notas con un salto, algunas frases una tercera por debajo, las luces apagadas hasta que las cantes y menos margen alrededor de cada nota. (143 / no budget) | What is still to come after `hasta que` takes the subjunctive, as First note ("hasta que llegues a la nota") and the Warm-up ("hasta que llegues a ella") have it. |
| 24 | could | i18n:first-note `levelLearning` | The line shows where the note is from the start. Come in and slide onto it, with room around the note. | La línea muestra dónde está la nota desde el principio. Entra y desliza la voz hasta ella, con margen alrededor de la nota. | La línea muestra desde el principio dónde está la nota. Entra y desliza la voz hasta ella, con margen alrededor de la nota. (123 / no budget) | "dónde está la nota desde el principio" ties "from the start" to where the note is, not to when the line shows. |
| 25 | could | i18n:onboarding `skipped` | No problem. Let's sing a line instead. | No pasa nada. Cantemos una frase. | No pasa nada. Mejor cantamos una frase. (39 / no budget) | "Cantemos" is the hymn book's "let us sing", and the "instead" is lost; "Mejor cantamos" says both as Merc would. |
| 26 | could | i18n:lip-roll-demo `ride` | Ride it all the way up and back. | Sigue la ola hasta arriba y de vuelta. | Sigue la ola hasta arriba y vuelve a bajar. (43 / no budget) | "hasta arriba y de vuelta" copies "up and back"; Spanish names the way down, as his opening line does ("sube y baja con la ola"). |
| 27 | could | i18n:keep-cloud `freeSongEmail` | The free song is yours once your email is confirmed. | La canción gratis es tuya cuando confirmes tu correo. | La canción gratis es tuya en cuanto confirmes tu correo. (56 / no budget) | "es tuya cuando confirmes" mixes a present state with a later condition; `en cuanto` is the "once" of the English and lets `es` stand. |
| 28 | could | i18n:first-note-merc `someHum` | Hum along with the band, then come in where it stops. | Tararea con la banda y entra donde para. | Tararea con la banda y entra cuando pare. (41 / no budget) | "entra donde para" stumbles on the preposition `para`; the room's other lines say "Cuando pare la banda". |
| 29 | could | i18n:mic-feedback `noInput` | Your mic is on, but no usable input is reaching Mercury Pitch. Check the selected input and close other tabs or apps using it. | Tu micrófono está activado, pero a Mercury Pitch no le llega ningún sonido útil. Comprueba la entrada elegida y cierra otras pestañas o apps que lo usen. | Tu micrófono está activado, pero a Mercury Pitch no le llega ningún sonido útil. Comprueba la entrada elegida y cierra otras pestañas o apps que usen el micrófono. (163 / no budget) | In "la entrada elegida … que lo usen", `lo` does not agree with the noun beside it; the next notice, `tooQuiet`, names the microphone. |
| 30 | could | i18n:first-note-help `sureName` | A note we are sure of | Una nota sin dudas | Una nota que no deja dudas (26 / no budget) | "Una nota sin dudas" gives the doubts to the note; the English says that we are sure of it. |

## The glossary: rows that contradict each other, or miss a word

Its terms are kept as they are. These are only the places where two rows pull apart or a case has none.

1. **`Keep going` and `Sing on` (4.5).** The first gives `Seguir`; the second, the very next row, avoids `Seguir` alone because it reads as "follow". Finding 4 is where it shows. The `Keep going` row could say: as the answer to a question, `No, seguir`; to a voice, `Sigue`. The web intro asks the same question and is still English in code (`src/features/onboarding/skip-confirm.tsx`), so the word chosen here is the one it will copy.
2. **`hum` and `ng` (4.2).** `hum` is `tararear` "(a tune)", with the store listing as its reason; but the listing's line it quotes is the Ng slides one, and the `ng` row says `cantar ng`. So the card (finding 10) and the listing (section 10) say `tararea` where the room says `canta ng`. One of the two rows needs the other's exception.
3. **A level inside a sentence: no row.** Three rooms write `En el nivel Aprendiz`, First note writes `En Aprendiz` (finding 21). On a label (`Saltos logrados en Cantante`) the bare name is right.
4. **A pronoun after a bare note name: no row.** Section 5 makes the name masculine (`el A3`). Long note's module adds a rule of its own, `la` for `la nota` ("En A3. Mantenla ahí."), and its line `missedHear` does not follow it ("Toca A3 para oírlo"). Both are good Spanish; the row could say which.
5. **`by step` (4.2)** has `notas vecinas` for the notes but nothing for the movement, "steps down", which came out as `pasos` (finding 7).
6. **`lit` (4.2)** names waves and a bridge (`iluminado`) and avoids `encendido`. Stars, lamps and Leap's lantern are `encender`, `encendidas` everywhere, which is right and has no row: a later translator could "correct" it.

## Beside the texts: what else the Spanish screens show

Not in the catalogs, so not in the table; a singer in Madrid sees it all the same.

- **Numbers.** The texts follow section 5; the values that code passes into them do not. `0.9 s` and `Logrados en 0.0 s de media` have a point where the glossary asks for a comma (`toFixed(1)` in `src/features/long-note/long-note-entry.ts` and `LongNoteRoom.tsx`, `src/features/leap/leap-run.ts`, `src/features/home-note/home-note-run.ts`), and `En la ola el 21% del tiempo.` has no space, on the same screen as `Mejor: 21 %` (`src/features/lip-roll/lip-run.ts`, `src/features/ng-slides/ng-run.ts`, `src/components/room-kit/glide/GlideRoomScreen.tsx`). `formatNumber` and `formatPercent` are there for both.
- **Two texts written in code, not in a catalog**, so they stay English on a Spanish screen: the notice "Can't reach Mercury Pitch's servers from this network. …" (`src/db/api-fetch.ts`), seen over the Warm-up in the pictures, and the exercise cards' "3 free runs", "1 free run left", "Your free warm-up" (`src/lib/free-taste.ts`), known already, since the pseudo-language test exempts them.

## Surfaces read

All 48, in the list's order, with their translator notes: 1067 texts. None skipped. Each text was read at least twice against its English, then all were swept by script for the glossary's banned and avoided words, dashes, quotes, spaces before `%`, full stops, placeholders and budgets.

| Surface | Texts | Findings |
| --- | --- | --- |
| i18n:alley | 19 | none |
| i18n:alley-cloud | 1 | none |
| i18n:demo-words | 12 | none |
| i18n:duration-words | 9 | none |
| i18n:ear-rooms-cloud | 1 | none |
| i18n:echo | 29 | none |
| i18n:echo-demo | 6 | none |
| i18n:echo-merc | 76 | 7, 14 |
| i18n:exercise-level | 3 | none |
| i18n:exercises | 26 | 10 |
| i18n:first-note | 50 | 18, 22, 24 |
| i18n:first-note-demo | 5 | none |
| i18n:first-note-help | 18 | 8, 30 |
| i18n:first-note-merc | 17 | 20, 21, 28 |
| i18n:first-note-songs | 72 | 2, 11 |
| i18n:first-note-songs-cloud | 7 | 9 |
| i18n:glide | 3 | none |
| i18n:harmony | 62 | 23 |
| i18n:harmony-demo | 4 | 16 |
| i18n:harmony-merc | 27 | none |
| i18n:home-note | 36 | none |
| i18n:home-note-demo | 4 | none |
| i18n:home-note-merc | 16 | none |
| i18n:keep | 11 | 19 |
| i18n:keep-cloud | 7 | 27 |
| i18n:language | 5 | none |
| i18n:leap | 58 | none |
| i18n:leap-demo | 4 | none |
| i18n:leap-merc | 24 | 5 |
| i18n:lip-roll | 25 | none |
| i18n:lip-roll-demo | 5 | 26 |
| i18n:lip-roll-merc | 28 | 6 |
| i18n:long-note | 19 | none |
| i18n:long-note-demo | 11 | 3 |
| i18n:long-note-entry | 1 | none |
| i18n:long-note-merc | 47 | 14, 17 |
| i18n:mic-feedback | 13 | 1, 29 |
| i18n:ng-slides | 19 | none |
| i18n:ng-slides-demo | 5 | none |
| i18n:ng-slides-merc | 27 | 6 |
| i18n:onboarding | 128 | 13, 25 |
| i18n:onboarding-skip-ask | 4 | 4 |
| i18n:room-kit | 23 | 15 |
| i18n:room-volume | 2 | none |
| i18n:screen-titles | 31 | none |
| i18n:shell | 26 | 12 |
| i18n:warm-up | 39 | none |
| i18n:warm-up-cloud | 2 | none |

## On the whole

- It reads as one voice. Merc says `tú`, keeps his lines short, says what the sound did and what to try, and never grades; the rooms share their phrases (`Cuando te resulte fácil, prueba el siguiente nivel.`, `La tengo.`, `Tu turno.`), and the few that drift are in the table.
- It is Spanish written in Spanish, not English in Spanish words: `Cántame una nota, la que quieras.`, `Que no se corte el aire.`, `A casa, a la primera.`, `Es tu C4 más largo hasta ahora.` could not have been copied from the English.
- No text gives the singer a gender, none is over its budget, and no direction of a note, number or name is wrong.
- Where it slips, it is mostly one of two traps: a Spanish word that is two words (`para`, `salta`, `Seguir`) in a line too short to say which, and a noun left out that the English did not need (`hasta seis`, `Las que mejor funcionan`, `lo llena`).
- The First note surfaces, the longest and most technical, have the most findings, and none of those stops a singer from using the room.
