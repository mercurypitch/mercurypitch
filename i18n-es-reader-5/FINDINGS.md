# The Spanish of Karaoke, the Piano, the Guitar and Mercury Pitch Cloud, read a second time

32 findings: **11 must, 18 should, 3 could**. They change 59 texts of 1,160 (24, 30 and 5), each one an object in
`findings.json`.

**Money, the server and deletion.** I read 178 such messages. They stand one by one after the table, each with a verdict.
No price, no number of songs and no condition is wrong in any of them. 147 say exactly what the English says, 9 promise the
same in other words, and 16 are right but badly put. **6 do not say it**, or can be read as something else: what deleting
the account leaves standing (finding 1, a LEGAL line), what a deletion takes with it on a tablet (2), a deletion that calls
itself `Quitar` (3), where an imported song goes (4), and "Nothing is streamed", twice (5).

`⍽` is a no-break space (a real U+00A0 in `findings.json`). A length is the whole text's, placeholders counted as written, set
against the slot's budget. Of a long text the table shows only the part that changes; `findings.json` has it whole, in every
form. A letter (5a, 5b) marks the messages of one finding.

| # | Severity | Surface and key | English | Spanish now | Spanish proposed (length and budget) | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | must | `i18n:cloud-group`<br>`deleteLabel` | Deleting your account does not cancel it | Eliminar tu cuenta no la cancela | **Eliminar tu cuenta no cancela la suscripción**<br>(44, no budget; its slot wraps) | LEGAL, on the Delete account screen: `la` takes the last noun before it, `tu cuenta`, so the row says that deleting the account does not cancel the account. With the noun said, `La cobran`, which opens the line under it, has its noun too. |
| 2 | must | `i18n:karaoke-song-card`<br>`deleteText`: `phone`, `iPad`, `tablet` | It leaves this tablet, with everything made from it. This cannot be undone. | Se elimina de esta tableta, con todo lo que se ha creado a partir de ella. No se puede deshacer. | **Se elimina de esta tableta, con todo lo que se ha creado a partir de la canción. No se puede deshacer.**<br>(103 / 99 / 102, no budget; this is `tablet`; the same change in the other two) | On a tablet `ella` takes `esta tableta`: everything made on the tablet would be deleted. The noun is said in all three, so that they stay one sentence. |
| 3 | must | `i18n:karaoke-room`<br>`removeFrom`: `phone`, `iPad`, `tablet` | `phone`: Remove from this phone<br>`iPad`: Remove from this iPad<br>`tablet`: Remove from this tablet | `phone`: Quitar de este teléfono<br>`iPad`: Quitar de este iPad<br>`tablet`: Quitar de esta tableta | `phone`: **Eliminar de este teléfono**<br>`iPad`: **Eliminar de este iPad**<br>`tablet`: **Eliminar de esta tableta**<br>(25 of 43 / 21 of 43 / 24 of 43; the notice whose button is `Quitar` keeps it: the sound is already gone there) | One tap deletes the song and its sound, with no question. The glossary says `eliminar` for a song and keeps `Quitar` for what stays in the library; Storage, the Piano and the studio say `Eliminar`. |
| 4 | must | `i18n:karaoke-songs-cloud`<br>`importWithCloud`: `phone`, `iPad`, `tablet` | … Our server separates the voice from the music, and the song then lives on this phone. … | … separa la voz de la música, y la canción se queda en este teléfono. Forma parte de la suscripción. | **… separa la voz de la música, y después la canción se guarda en este teléfono. Forma parte de la suscripción.**<br>(155 in all / 151 in all / 154 in all, no budget; this is `phone`; the same change in the other two) | The song goes to our server and is saved here afterwards. `Se queda en este teléfono` is what the app says of a voice or a take that never leaves the phone, and "then" is lost. |
| 5a | must | `i18n:karaoke-room-cloud`<br>`nothingStreamed` | Nothing is streamed or downloaded for you. | Aquí nada se transmite ni se descarga por ti. | **La app no reproduce música de internet ni la descarga por ti.**<br>(61, no budget) | `Transmitir` is to send: the line promises that nothing is sent, and the next one sends the audio to our server. "Streamed" is music played from the internet. |
| 5b | must | `i18n:karaoke-guide`<br>`nothingStreamed` | Nothing is streamed or downloaded. | Nada se transmite ni se descarga. | **Nada se reproduce desde internet ni se descarga.**<br>(48, no budget) | as above |
| 6 | must | `i18n:karaoke-find`<br>`listeningFor` | Listening for | Busca entre estas | **Merc busca entre estas**<br>(22 of 38) | A bare verb is the order too (4.5): over the list of songs it tells the singer to search it, and it is Merc who listens for them. The other lines of the sheet name him. |
| 7a | must | `i18n:karaoke-guide`<br>`findsSong` | … It learns each song with notes while Mercury Sing is open in the Karaoke room. | … en «Vista», en el engranaje. Aprende cada canción con notas mientras Mercury Sing está abierto en la sala Karaoke. | **… en «Vista», en el engranaje. Mercury Sing aprende cada canción que tiene notas mientras está abierto en la sala Karaoke.**<br>(218 in all, no budget) | In a guide full of orders, `Aprende cada canción con notas` is one more: "learn each song with notes". It is Mercury Sing that learns and knows the songs (4.5: say who does it). |
| 7b | must | `i18n:karaoke-room-cloud`<br>`findsYourSong` | … It knows each song you separate in the studio, unless you turn that off in Settings. It also learns each song with notes while Mercury Sing is open in the Karaoke room. | … en «Vista», en el engranaje. Conoce cada canción que separas en el estudio, salvo que lo desactives en Ajustes. También aprende cada canción con notas mientras Mercury Sing está abierto en la sala Karaoke. | **… en «Vista», en el engranaje. Mercury Sing conoce cada canción que separas en el estudio, salvo que lo desactives en Ajustes, y también aprende cada canción que tiene notas mientras está abierto en la sala Karaoke.**<br>(320 in all, no budget) | as above |
| 8 | must | `i18n:karaoke-guide`<br>`inTheStudioText` | It goes back to the Karaoke room to be sung. | Vuelve a la sala Karaoke para que la cantes. | **La canción se abre en la sala Karaoke para que la cantes.**<br>(57, no budget) | Under `O elígela en el estudio` it is an order, "go back to the Karaoke room", and there is nothing to do: the studio closes by itself and the room opens with the song. |
| 9a | must | `i18n:key-shift`<br>`voiceFitsOwn` | The song's own key already fits your voice. Pick another voice to try a different key. | La tonalidad de la canción ya encaja con tu voz. Elige otra voz para probar una distinta. | **La tonalidad de la canción ya encaja con tu voz. Elige otra voz para probar una tonalidad distinta.**<br>(99, no budget) | A noun left out takes the last one before it (section 8). On this sheet, `¿Cuál es tu voz?`, that is the voice: the singer reads "another voice, to try a different one" and "back to the original voice". In `kept` it is the voice that was changed, in `noMelodyHere` the song that cannot be found. The noun is the key, or the melody. |
| 9b | must | `i18n:key-shift`<br>`voiceFits` | Key {key} already fits your voice. Pick another voice to try a different key. | La tonalidad {key} ya encaja con tu voz. Elige otra voz para probar una distinta. | **La tonalidad {key} ya encaja con tu voz. Elige otra voz para probar una tonalidad distinta.**<br>(91, no budget) | as above |
| 9c | must | `i18n:key-shift`<br>`backToOriginal` | Back to original key | Volver a la original | **Restablecer tonalidad**<br>(21 of 23; `Volver a la tonalidad original` is 30) | as above |
| 9d | must | `i18n:key-shift`<br>`keptOwn` | The song's own key fits your voice. You moved the key meanwhile, so it stays where you put it. | … la canción encaja con tu voz. Mientras tanto la has cambiado, así que se queda donde la has … | **… la canción encaja con tu voz. Mientras tanto has cambiado la tonalidad, así que se queda donde la has …**<br>(125 in all, no budget) | as above |
| 9e | must | `i18n:key-shift`<br>`kept` | Key {key} fits your voice. You moved the key meanwhile, so it stays where you put it. | La tonalidad {key} encaja con tu voz. Mientras tanto la has cambiado, así que se queda donde la has puesto. | **La tonalidad {key} encaja con tu voz. Mientras tanto has cambiado la tonalidad, así que se queda donde la has puesto.**<br>(117, no budget) | as above |
| 9f | must | `i18n:key-shift`<br>`noMelodyHere` | Find my key needs the song's melody, and it cannot be found on this device. Set the key with − and + instead. | «Buscar mi tonalidad» necesita la melodía de la canción, y no se puede encontrar en este dispositivo. Ajusta la tonalidad con − y +. | **En este dispositivo no se puede encontrar la melodía de la canción, y «Buscar mi tonalidad» la necesita. Ajusta la tonalidad con − y +.**<br>(135, no budget) | as above |
| 10 | must | `i18n:guitar-3d`<br>`viewKeys` | Use the arrow keys to orbit the view, Shift plus the arrow keys to pan, plus or minus to zoom, and R, zero, or Home to reset it. | … las flechas para desplazarla, más o menos para acercarla o alejarla, y R, cero o Inicio para restablecerla. | **… las flechas para desplazarla, la tecla más para acercarla, la tecla menos para alejarla, y R, cero o Inicio para restablecerla.**<br>(172 in all, no budget) | Only a screen reader says it, and aloud `más o menos` is "more or less": "more or less to bring it closer or take it away". The two keys are not told. |
| 11 | must | `i18n:practice-view`<br>`lanes` | Live pitch lanes and timing feedback | Carriles de tono en directo y respuesta a tu ritmo | **Carriles de tono en directo que muestran si vas a tiempo**<br>(56 of 70) | `A tu ritmo` is "at your own pace", as four texts of the Ear Lab use it: the line promises an answer at your own pace. The lanes show whether you play in time, `a tiempo` in the glossary. |
| 12 | should | `i18n:cloud-offer`<br>`terms` | Renews every month until you cancel. Cancel any time in Settings. | Se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes. | **La suscripción se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes.**<br>(102 of 108; two lines, as now) | MONEY. For a singer without an account it comes right after `… para tener 1 canción gratis al mes`: it is read, and heard, as the free song that renews until you cancel it. The English has the same gap; here `la` fills it with the wrong noun. |
| 13 | should | `i18n:karaoke-queue-cloud`<br>`waitingSongs` | Waiting for your songs to come back | Esperando tus próximas canciones | **Esperando a que vuelvas a tener canciones**<br>(41 of 43) | The songs of the month are used up and this one waits until there are more. `Tus próximas canciones` reads as the next ones that the singer will import. |
| 14 | should | `i18n:karaoke-queue-cloud`<br>`onItsWayText` | It is in your songs as soon as it is ready. Nothing was used. | Aparece entre tus canciones en cuanto se puede cantar. No se ha usado ninguna canción. | **Aparecerá entre tus canciones en cuanto se pueda cantar. No se ha usado ninguna canción.**<br>(88, no budget) | What is still to come takes the subjunctive after `en cuanto`, as in the other five messages of the app that have it (`en cuanto se autorice`). Now it is a rule about songs in general, not what happens to this one. |
| 15 | should | `i18n:karaoke-queue-cloud`<br>`queueFullText` | Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | Como máximo esperan 15 canciones a la vez. Importa esta cuando termine alguna. No se ha usado ninguna canción. | **Pueden esperar hasta 15 canciones a la vez. Importa esta cuando termine alguna. No se ha usado ninguna canción.**<br>(111, no budget) | `Esperan` says how many are waiting, the English how many can. |
| 16a | should | `i18n:cloud-group`<br>`manageFailed` | The subscription page could not be opened. Try again in a moment. | No se ha podido abrir la página de la suscripción. Vuelve a intentarlo en un momento. | **No se ha podido abrir la página de la suscripción. Vuelve a intentarlo dentro de un momento.**<br>(92, no budget) | Time ahead is `dentro de` (section 5: `dentro de 3 días`), and four other messages of the app already say `Vuelve a intentarlo dentro de un momento` (`karaoke-room`, `unreadable`). |
| 16b | should | `i18n:cloud-offer`<br>`purchaseFailed` | The store could not complete the purchase. Try again in a moment. | La tienda no ha podido completar la compra. Vuelve a intentarlo en un momento. | **La tienda no ha podido completar la compra. Vuelve a intentarlo dentro de un momento.**<br>(85, no budget) | as above |
| 16c | should | `i18n:cloud-offer`<br>`songsComing` | Your songs are on their way. They arrive in a moment. | Tus canciones están en camino. Llegan en un momento. | **Tus canciones están en camino. Llegan dentro de un momento.**<br>(59, no budget) | as above |
| 16d | should | `i18n:karaoke-songs-cloud`<br>`restoreFailed` | The store could not restore purchases. Try again in a moment. | La tienda no ha podido restaurar las compras. Vuelve a intentarlo en un momento. | **La tienda no ha podido restaurar las compras. Vuelve a intentarlo dentro de un momento.**<br>(87, no budget) | as above |
| 16e | should | `i18n:karaoke-queue-cloud`<br>`busy` | The studio is busy. Trying again in a minute. | Nuestro servidor está ocupado. Se vuelve a intentar en un minuto. | **Nuestro servidor está ocupado. Se vuelve a intentar dentro de un minuto.**<br>(72, no budget) | as above |
| 17 | should | `i18n:cloud-offer`<br>`keepWithAccount`: `phone`, `iPad`, `tablet` | Keep them with an account, so your subscription and your songs follow you to a new phone. | Guárdalas con una cuenta: así la suscripción y las canciones te siguen a un teléfono nuevo. | **Guárdalas con una cuenta: así conservas la suscripción y las canciones si cambias de teléfono.**<br>(94 / 90 / 93, no budget; this is `phone`; the same change in the other two) | A subscription does not follow anybody in Spanish: `te siguen a un teléfono nuevo` is "follow you to a new phone" word for word. The promise stays the same: with an account you keep both. |
| 18 | should | `i18n:cloud-offer`<br>`freeAccount` | Sign up and confirm your email for 1 free song a month | Crea una cuenta y confirma tu correo para tener 1 canción gratis al mes | **Crear una cuenta y confirmar tu correo para tener 1 canción gratis al mes**<br>(73 of 92) | It is a button, so an infinitive (4.5). The two conditions and the one song stay. |
| 19 | should | `i18n:cloud-offer`<br>`heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Ya tienes la suscripción, en otra cuenta. Toca «Restaurar compras» para traerla aquí. | **Ya tienes la suscripción, en otra cuenta. Toca «Restaurar compras» para traer la suscripción aquí.**<br>(98, no budget) | The last noun before `traerla` is `otra cuenta`: it offers to bring the other account here. What moves is the subscription. |
| 20 | should | `i18n:karaoke-import-cloud`<br>`noneLeft` | No songs left for it | No te quedan canciones para ella | **No te quedan canciones para separarla**<br>(37, no budget) | `Canciones para ella` reads as "songs for her". What is short is a song of the month to separate this one. |
| 21a | should | `i18n:karaoke-studio`<br>`deleteGroupAndSongs` | Delete group and its songs | Eliminar grupo y canciones | **Eliminar el grupo y sus canciones**<br>(33 of 54) | Of a deletion, say what goes: the group's own songs ("its songs"), and every one ("All songs"). |
| 21b | should | `i18n:karaoke-studio`<br>`allDeleted` | All songs deleted | Canciones eliminadas | **Se han eliminado todas las canciones**<br>(36, no budget) | as above |
| 22 | should | `i18n:key-shift`<br>`finding` | Finding the melody first. This takes a moment. | Primero busco la melodía. Es un momento. | **Primero se busca la melodía. Es un momento.**<br>(43, no budget) | The only `yo` of the app outside Merc's own lines, and nobody has been named: the room is speaking. |
| 23a | should | `i18n:karaoke-guide`<br>`playsExamples` | It plays {examples} as karaoke tracks: each one has its vocals and its backing as separate stems, … | Reproduce {examples} como karaoke: la voz y la música … | **La sala reproduce {examples} como karaoke: la voz y la música …**<br>(230 in all, no budget) | The bare verb again (4.5): `Reproduce` and `Convierte` are orders as well. The heading over them, `Qué hace la sala Karaoke`, softens it. |
| 23b | should | `i18n:karaoke-room-cloud`<br>`turnsSong` | It turns {song} into a karaoke track: the vocals and the backing are split into separate stems, … | Convierte {song} en un karaoke: la voz y la música … | **La sala convierte {song} en un karaoke: la voz y la música …**<br>(215 in all, no budget) | as above |
| 24 | should | `i18n:add-lyrics`<br>`chooseFileHint` | Timed .lrc syncs to the beat · .txt shows the words | .lrc: sigue la canción · .txt: solo la letra | **.lrc: letra sincronizada · .txt: solo la letra**<br>(46 of 51) | `Sigue la canción` is also the order "follow the song", and it does not say what a .lrc has that a .txt has not: the times. `Letra sincronizada` is the room's own word for it. |
| 25a | should | `i18n:midi-picker-status`<br>`loaded`: `one`, `many`, `other` | `one`: Loaded: {song}, scoring "{track}" ({n} note)<br>`other`: Loaded: {song}, scoring "{track}" ({n} notes) | `one`: Cargada: {song}. Puntúa «{track}» ({n} nota)<br>`many`, `other`: Cargada: {song}. Puntúa «{track}» ({n} notas) | `one`: **{song}: se puntúa «{track}» ({n} nota)**<br>`many`, `other`: **{song}: se puntúa «{track}» ({n} notas)**<br>(38 of 45 / 39 of 45) | `Puntúa «Melody»` is an order too (4.5), and `Cargada: {song}. Se puntúa…` is 47 of 45 and 58 of 55. The name of the song stands there because it is loaded, so it can open the line. |
| 25b | should | `i18n:midi-picker-status`<br>`loadedWithBacking` | Loaded: {song}, scoring "{track}" ({notes}) + {backing} | Cargada: {song}. Puntúa «{track}» ({notes}) + {backing} | **{song}: se puntúa «{track}» ({notes}) + {backing}**<br>(49 of 55) | as above |
| 26 | should | `i18n:midi-picker-status`<br>`trackNotSaved` | Track choice not saved: {reason} | Pista no guardada: {reason} | **No se ha guardado la elección de pista: {reason}**<br>(48 of 55) | What was not saved is the choice of a track. `Pista no guardada` says that the music was lost. |
| 27a | should | `i18n:piano-room`<br>`pickSong` | Pick a song | Elige una canción | **Elegir una canción**<br>(18 of 24) | It stands on the button that opens the songs, while none is chosen: an infinitive (4.5), like the same button of the Sing room (`Elegir canción`) and its own name to a screen reader (`Elegir una canción`). |
| 27b | should | `i18n:midi-picker-status`<br>`selectSong` | Select a song... | Elige una canción… | **Elegir una canción…**<br>(19 of 30) | as above |
| 28 | should | `i18n:karaoke-stage`<br>`musicStopped` | The music stopped playing. Press play to carry on. | La música ha dejado de sonar. Toca Reproducir para seguir. | **La música ha dejado de sonar. Toca «Reproducir» para seguir.**<br>(60, no budget) | A button that a sentence names stands in `« »`, as in every other sentence of the app that names one of its own. |
| 29 | should | `i18n:karaoke-guide`<br>`backToRoomText` | The Karaoke room plays the match, ready to sing. | La sala Karaoke la reproduce, lista para cantar. | **La sala Karaoke reproduce la canción, lista para cantar.**<br>(56, no budget) | `La` has only `la sala Karaoke` before it: the room plays itself. The English names the match. |
| 30 | could | `i18n:karaoke-studio`<br>`elsewhereText`: `phone`, `iPad`, `tablet` | Their audio is not on this phone, so they play only where they were separated. | Su audio no está en este teléfono, así que solo suenan donde las separaste. | **Su audio no está en este teléfono: solo suena en el dispositivo donde se separó.**<br>(80 / 76 / 79, no budget; this is `phone`; the same change in the other two) | The line also stands under `1 canción en tus otros dispositivos`, where `suenan` and `las separaste` speak of several. The English has the same slip. |
| 31 | could | `i18n:guitar-3d`<br>`last` | Last | Última | **Última nota**<br>(11 of 15) | Alone on its row, before `perfecto` or `fallo`, `Última` does not say of what, and there is room for it. |
| 32 | could | `i18n:karaoke-stage`<br>`keyUnavailable` | Changing the key is not available right now, so the song plays in its original key. | Ahora mismo no se puede cambiar la tonalidad, así que la canción suena en la original. | **Ahora mismo no se puede cambiar la tonalidad, así que la canción suena en su tonalidad original.**<br>(96, no budget) | The last noun before `la original` is `la canción`: "the song plays in the original one". |

## Money, the server, deletion: every line, with a verdict

The English and the Spanish are as the catalogs hold them. Of a message with several forms the table shows one, and the verdict
is on all of them.

- **exact** (147): it says what the English says, no more and no less.
- **exact in effect** (9): not word for word, and the promise is the same; the remark says how it differs.
- **right, badly put** (16): the facts are right, and a finding changes the words.
- **not exact** (6): it says something else, or can be read as something else.

**`i18n:cloud-group`**, Cloud in Settings and on the Delete account screen

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `deleteTitle` | If you subscribe to Mercury Pitch Cloud | Si tienes suscripción a Mercury Pitch Cloud | exact |
| `deleteLabel` | Deleting your account does not cancel it | Eliminar tu cuenta no la cancela | **not exact**: reads "does not cancel the account": finding 1 |
| `deleteLine` | Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | La cobran Apple o Google, y seguirán cobrándola hasta que la canceles con ellos, así que cancélala antes de eliminar tu cuenta. | exact |
| `manage` | Manage subscription | Gestionar suscripción | exact |
| `manageFailed` | The subscription page could not be opened. Try again in a moment. | No se ha podido abrir la página de la suscripción. Vuelve a intentarlo en un momento. | right, badly put: finding 16 |
| `seePlan` | See the plan | Ver el plan | exact |

**`i18n:cloud-offer`**, the sheet that sells the subscription

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `perMonth` | a month | al mes | exact |
| `carryOver` (`other`, 1 of 3) | Unused songs carry over, up to⍽{n} | Las que no uses se acumulan, hasta⍽{n} | exact |
| `terms` | Renews every month until you cancel. Cancel any time in Settings. | Se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes. | right, badly put: every condition is there; does not say what renews, nor does the English: finding 12 |
| `freeAccount` | Sign up and confirm your email for 1 free song a month | Crea una cuenta y confirma tu correo para tener 1 canción gratis al mes | right, badly put: both conditions are there; a button: finding 18 |
| `staysFree` | The Sing room, the Ear Lab drills and the example songs are free without a subscription. | La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis sin suscripción. | exact |
| `roomRuns` (`more`, 1 of 2) | You've had your free runs of {room}. | Ya has usado tus rondas gratis de {room}. | exact |
| `roomWarmUp` | You've had your free warm-up. | Ya has usado tu calentamiento gratis. | exact |
| `roomOpens` | Every Merc room, as often as you like, and your own songs to sing. | Todas las salas de Merc, todas las veces que quieras, y tus propias canciones para cantar. | exact |
| `pickDetail` | MP3, M4A, WAV or FLAC, up to 12 minutes | MP3, M4A, WAV o FLAC, de hasta 12 minutos | exact |
| `split` | Our servers take the voice out | Nuestro servidor separa la voz | exact in effect: "Our servers" is one server here, as in every Spanish line |
| `singDetail` | Saved here. Plays offline. | Se guarda aquí. Suena sin conexión. | exact |
| `askingPrice` | Asking the store for the price | Consultando el precio en la tienda | exact |
| `priceFailed` | The price could not be loaded. Check the connection and try again. | No se ha podido cargar el precio. Comprueba la conexión y vuelve a intentarlo. | exact |
| `notAvailable` | Subscriptions are not available yet. | Las suscripciones aún no están disponibles. | exact |
| `subscribe` | Subscribe | Suscribirse | exact |
| `subscribing` | Subscribing… | Procesando la suscripción… | exact |
| `waiting` (`store`, 1 of 3) | Waiting for the store to confirm… | Esperando la confirmación de la tienda… | exact |
| `stillWaiting` (`store`, 1 of 3) | Still waiting for the store. A slow connection makes this take longer; your songs arrive as soon as it confirms. | La tienda aún no ha contestado. Con una conexión lenta tarda más; tus canciones llegan en cuanto lo confirme. | exact |
| `pending` | The purchase is waiting for approval. The songs arrive once it is approved. | La compra espera autorización. Las canciones llegan en cuanto se autorice. | exact |
| `purchaseFailed` | The store could not complete the purchase. Try again in a moment. | La tienda no ha podido completar la compra. Vuelve a intentarlo en un momento. | right, badly put: finding 16 |
| `heldElsewhere` | You're already subscribed, on another account. Tap Restore purchase to move it here. | Ya tienes la suscripción, en otra cuenta. Toca «Restaurar compras» para traerla aquí. | right, badly put: offers to bring "the other account" here: finding 19 |
| `restorePurchase` | Restore purchase | Restaurar compras | exact: the App Store's own words |
| `restoring` | Restoring… | Restaurando… | exact |
| `subscribed` | You're subscribed | Ya tienes la suscripción | exact |
| `songsHere` (`other`, 1 of 3) | {n} songs a month are yours. | Tienes {n} canciones al mes. | exact |
| `songsComing` | Your songs are on their way. They arrive in a moment. | Tus canciones están en camino. Llegan en un momento. | right, badly put: finding 16 |
| `songsLate` | Your songs arrive within a few minutes. | Tus canciones llegan en unos minutos. | exact |
| `keepWithAccount` (`phone`, 1 of 3) | Keep them with an account, so your subscription and your songs follow you to a new phone. | Guárdalas con una cuenta: así la suscripción y las canciones te siguen a un teléfono nuevo. | right, badly put: the same promise: finding 17 |

**`i18n:karaoke-songs-cloud`**, the songs of the month, and the subscription's state

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `perMonth` (`other`, 1 of 3) | {n} songs a month | {n} canciones al mes | exact |
| `chipOfMonth` (`other`, 1 of 3) | {n} of {total} songs left | Quedan {n} de {total} canciones | exact |
| `chip` (`other`, 1 of 3) | {n} songs left | Quedan {n} canciones | exact |
| `chipFree` | Your free song this month | Tu canción gratis de este mes | exact |
| `importWithCloud` (`phone`, 1 of 3) | Any song from Files. Our server separates the voice from the music, and the song then lives on this phone. Part of the subscription. | Cualquier canción de Archivos. Nuestro servidor separa la voz de la música, y la canción se queda en este teléfono. Forma parte de la suscripción. | **not exact**: the song "stays on this phone" while the server has it: finding 4 |
| `importFiles` | Songs from Files: MP3, M4A, WAV or FLAC, up to 12 minutes. | Canciones de Archivos: MP3, M4A, WAV o FLAC, de hasta 12 minutos. | exact |
| `usesOfMonth` (`other`, 1 of 3) | Uses {n} of your {total} songs this month. | Se usan {n} de tus {total} canciones de este mes. | exact |
| `uses` (`other`, 1 of 3) | Uses {n} of your songs. | Se usan {n} de tus canciones. | exact |
| `leftAfter` (`other`, 1 of 3) | {n} left after this. | Después quedan {n}. | exact |
| `collectOne` (`phone`, 1 of 3) | Open Mercury Pitch within about a day to save it to this phone. | Abre Mercury Pitch antes de que pase un día para guardarla en este teléfono. | exact in effect: "within about a day" is "before a day passes": a little stricter, on the safe side |
| `collectMore` (`phone`, 1 of 3) | Open Mercury Pitch within about a day to save them to this phone. | Abre Mercury Pitch antes de que pase un día para guardarlas en este teléfono. | exact in effect: the same |
| `rowOfMonth` | Songs this month | Canciones este mes | exact |
| `rowOfMonthLeft` (`other`, 1 of 3) | {n} of {total} left | Quedan {n} de {total} | exact |
| `row` | Songs | Canciones | exact |
| `rowLeft` (`other`, 1 of 3) | {n} left | Quedan {n} | exact |
| `rowNone` | None left | No queda ninguna | exact |
| `usedUp` (`other`, 1 of 3) | You've used all your songs this month. {n} more next month. | Ya has usado todas tus canciones de este mes. El mes que viene, {n} más. | exact |
| `usedUpUntil` (`other`, 1 of 3) | You've used all your songs this month. {n} more on {day}. | Ya has usado todas tus canciones de este mes. El {day}, {n} más. | exact |
| `nextFree` | Your next free song comes on {day}. | Tu próxima canción gratis llega el {day}. | exact |
| `confirmEmail` | Confirm your email for 1 free song a month. | Confirma tu correo para tener 1 canción gratis al mes. | exact |
| `notSubscribed` | Not subscribed | Sin suscripción | exact |
| `subscribed` | Subscribed | Suscripción activa | exact |
| `renews` | Subscribed, renews on {day} | Activa, se renueva el {day} | exact |
| `restored` | Your Mercury Pitch Cloud subscription is restored. | Se ha restaurado tu suscripción a Mercury Pitch Cloud. | exact |
| `nothingToRestore` | No Mercury Pitch Cloud subscription was found to restore. | No se ha encontrado ninguna suscripción a Mercury Pitch Cloud que restaurar. | exact |
| `purchasesUnavailable` | Purchases are not available yet. | Las compras aún no están disponibles. | exact |
| `restoreFailed` | The store could not restore purchases. Try again in a moment. | La tienda no ha podido restaurar las compras. Vuelve a intentarlo en un momento. | right, badly put: finding 16 |
| `carried` | Your Mercury Pitch Cloud subscription is on this account now. | Tu suscripción a Mercury Pitch Cloud ya está en esta cuenta. | exact |

**`i18n:free-taste-cloud`**, the free runs of Merc's rooms

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `runs` (`other`, 1 of 3) | {n} free runs | {n} rondas gratis | exact |
| `runsLeft` (`other`, 1 of 3) | {n} free runs left | Quedan {n} gratis | exact |
| `runsUsed` | Free runs used | Rondas gratis usadas | exact |
| `warmUp` | Your free warm-up | Tu calentamiento gratis | exact |
| `warmUpUsed` | Free warm-up used | Calentamiento gratis usado | exact |

**`i18n:karaoke-import-cloud`**, the question before a song is sent

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `separateOne` | Separate this song? | ¿Separar esta canción? | exact |
| `separateMore` (`other`, 1 of 3) | Separate {n} songs? | ¿Separar {n} canciones? | exact |
| `sends` (`more`, 1 of 2) | Sends: these songs to our server, which splits them into voice and music. | Estas canciones se envían a nuestro servidor, que separa la voz de la música. | exact |
| `keepOpenOne` (`halfMinute`, 1 of 2) | Keep Mercury Pitch open while it is sent, about half a minute. | Deja Mercury Pitch en pantalla mientras se envía, cerca de medio minuto. | exact: `en pantalla` for "open": what the sending needs |
| `keepOpenMore` (`halfMinute`, 1 of 2) | Keep Mercury Pitch open while they are sent, about half a minute. | Deja Mercury Pitch en pantalla mientras se envían, cerca de medio minuto. | exact |
| `keepOpenMinutes` (`other`, 1 of 3) | Keep Mercury Pitch open while they are sent, about {n} minutes. | Deja Mercury Pitch en pantalla mientras se envían, cerca de {n} minutos. | exact |
| `carriesOn` | The separating carries on if you leave. | La separación sigue aunque salgas. | exact |
| `leftOut` | Left out: {title}. {why}. | Se queda fuera: {title}. {why}. | exact |
| `noneLeft` | No songs left for it | No te quedan canciones para ella | right, badly put: finding 20 |
| `usedUp` | No songs left this month | No te quedan canciones este mes | exact |
| `stillPlay` (`phone`, 1 of 3) | The songs you imported stay on this phone and still play. | Las canciones que has importado se quedan en este teléfono y puedes seguir cantándolas. | exact in effect: "still play" is "you can go on singing them" |

**`i18n:karaoke-queue-cloud`**, the queue: what was used, sent, kept

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `emptyText` | Choose {title} again from Files. Nothing was used. | Elige {title} otra vez en Archivos. No se ha usado ninguna canción. | exact: "Nothing was used" is `No se ha usado ninguna canción.` here and in the nine that follow |
| `notASongText` | Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used. | Las canciones pueden ser MP3, M4A, WAV o FLAC, y {title} no lo es. No se ha usado ninguna canción. | exact |
| `tooBigText` | Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used. | Se pueden separar canciones de hasta 50⍽MB, y {title} ocupa {mb}⍽MB. No se ha usado ninguna canción. | exact |
| `tooLongText` | Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used. | Se pueden separar canciones de hasta 12 minutos, y {title} dura {length}. No se ha usado ninguna canción. | exact |
| `noRoomText` | Free up about {mb} MB and try again. Nothing was used. | Libera unos {mb}⍽MB y vuelve a intentarlo. No se ha usado ninguna canción. | exact |
| `noRoomForCopyText` | Free up some space and try again. Nothing was used. | Libera algo de espacio y vuelve a intentarlo. No se ha usado ninguna canción. | exact |
| `alreadyYoursText` | Nothing was used. | No se ha usado ninguna canción. | exact |
| `notSent` | This song could not be sent. Nothing was used. | No se ha podido enviar esta canción. No se ha usado ninguna canción. | exact |
| `onItsWayText` | It is in your songs as soon as it is ready. Nothing was used. | Aparece entre tus canciones en cuanto se puede cantar. No se ha usado ninguna canción. | right, badly put: the money sentence is exact, the other changes: finding 14 |
| `queueFullText` | Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used. | Como máximo esperan 15 canciones a la vez. Importa esta cuando termine alguna. No se ha usado ninguna canción. | right, badly put: the money sentence is exact, the other changes: finding 15 |
| `notSeparated` | This song could not be separated. It was given back. | No se ha podido separar esta canción. No se te descuenta. | exact in effect: "It was given back" is `No se te descuenta`, the glossary's own row |
| `againUses` | Separating it again uses a song. | Separarla otra vez usa una canción. | exact |
| `waitingSongs` | Waiting for your songs to come back | Esperando tus próximas canciones | right, badly put: does not say that the songs of the month are used up: finding 13 |
| `waitingSubscribe` | Waiting: subscribe to continue | En espera: suscríbete para seguir | exact |
| `waitingTurn` | Waiting to be sent | Pendiente de envío | exact |
| `waitingNetwork` (`phone`, 1 of 3) | Waiting for a connection. It is sent when the phone is back online. | Esperando conexión. Se envía en cuanto el teléfono vuelva a tenerla. | exact |
| `sending` | Sending · {percent} | Enviando · {percent} | exact |
| `sendingAgain` | Sending again · {percent} | Enviando otra vez · {percent} | exact |
| `sendingAgainClosed` | Sending again · {percent}. The app closed before it finished. | Enviando otra vez · {percent}. La app se cerró antes de terminar. | exact |
| `keepOpen` | Keep Mercury Pitch open until {title} is sent. | Deja Mercury Pitch en pantalla hasta que se envíe {title}. | exact |
| `busy` | The studio is busy. Trying again in a minute. | Nuestro servidor está ocupado. Se vuelve a intentar en un minuto. | right, badly put: finding 16 |
| `queued` | Waiting for a studio slot | Esperando turno en nuestro servidor | exact |
| `separating` | Separating · {percent} | Separando · {percent} | exact |
| `saving` (`phone`, 1 of 3) | Saving to this phone | Guardando en este teléfono | exact |
| `expired` (`phone`, 1 of 3) | This song expired on the server before it reached your phone. | Esta canción caducó en nuestro servidor antes de llegar a tu teléfono. | exact |
| `storageFull` (`phone`, 1 of 3) | Not enough space on this phone. Free up about 20 MB. | No hay espacio suficiente en este teléfono. Libera unos 20⍽MB. | exact |
| `notSaved` (`phone`, 1 of 3) | The song could not be saved to this phone. | No se ha podido guardar la canción en este teléfono. | exact |
| `copyGone` (`phone`, 1 of 3) | The copy of this song on this phone is gone. Choose it again from Files. | La copia de esta canción ya no está en este teléfono. Elígela otra vez en Archivos. | exact |
| `subscribe` | Subscribe | Suscribirse | exact |
| `remove` | Remove | Quitar | exact: what goes is the row of the queue |

**`i18n:karaoke-room-cloud`**, the guide's words on importing, and a song that is gone

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `nothingStreamed` | Nothing is streamed or downloaded for you. | Aquí nada se transmite ni se descarga por ti. | **not exact**: says that nothing is sent: finding 5 |
| `youSupply` | You supply the audio, and our server separates it. | Tú pones el audio y nuestro servidor lo separa. | exact |
| `pickFromFilesText` | MP3, M4A, WAV or FLAC, up to 12 minutes each. A sheet says what they use, and nothing is sent until you tap Separate. | MP3, M4A, WAV o FLAC, de hasta 12 minutos cada una. Antes de empezar ves cuántas canciones del mes usan, y no se envía nada hasta que tocas «Separar». | exact in effect: "A sheet says what they use" is "before you start you see how many songs of the month they use" |
| `tapSeparateText` | Our server splits each one into voice and music. Its row under Your songs, in the Karaoke room, shows how far it has got. | Nuestro servidor separa la voz y la música de cada una. Su fila en «Tus canciones», en la sala Karaoke, muestra cuánto lleva. | exact |
| `onServer` | The server still has it, and downloading it again uses no song. | Nuestro servidor aún la tiene, y volver a descargarla no usa ninguna canción. | exact |
| `downloadAgain` | Download again | Descargarla | exact in effect: "again" is left out for room; the line beside it says it |
| `importAgain` | Remove it, then import it again from Files. Separating it again uses a song. | Quítala y vuelve a importarla desde Archivos. Separarla otra vez usa una canción. | exact |

**`i18n:karaoke-guide`**, the guide of a build without Cloud

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `nothingStreamed` | Nothing is streamed or downloaded. | Nada se transmite ni se descarga. | **not exact**: finding 5 |
| `playOffline` | The example songs play offline. | Las canciones de ejemplo suenan sin conexión. | exact |

**`i18n:karaoke-room`**, the room and its songs

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `removeFrom` (`phone`, 1 of 3) | Remove from this phone | Quitar de este teléfono | **not exact**: it deletes the song, and says that it takes it off: finding 3 |
| `gone` (`phone`, 1 of 3) | {title} is no longer on this phone. | {title} ya no está en este teléfono. | exact |
| `remove` | Remove | Quitar | exact: the sound is already gone; what goes is the row |
| `lyricsStay` (`phone`, 1 of 3) | The lyrics stay on this phone. | La letra se queda en este teléfono. | exact |
| `pickerCaption` (`phone`, 1 of 3) | The room is the picture behind your songs. Your choice stays on this phone. | La sala es la imagen que ves detrás de tus canciones. Tu elección se queda en este teléfono. | exact |
| `examplesNote` (`phone`, 1 of 3) | Part of the app: they play with the phone offline. | Vienen con la app: suenan aunque el teléfono esté sin conexión. | exact |

**`i18n:karaoke-song-card`**, a song's card in the studio

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `deleteSong` | Delete this song | Eliminar esta canción | exact |
| `deleteTitle` | Delete this song? | ¿Eliminar esta canción? | exact |
| `deleteText` (`phone`, 1 of 3) | It leaves this phone, with everything made from it. This cannot be undone. | Se elimina de este teléfono, con todo lo que se ha creado a partir de ella. No se puede deshacer. | **not exact**: exact on a phone and an iPad; on a tablet, everything made "from the tablet" goes: finding 2 |
| `delete` | Delete | Eliminar | exact |
| `deleteCard` | Delete this card. | Elimina esta tarjeta. | exact |
| `notFullyDeleted` | This song did not fully delete: it can come back after a reload. Delete it again. | Esta canción no se ha eliminado del todo: puede volver a aparecer al abrir la app de nuevo. Elimínala otra vez. | exact in effect: "after a reload" is "when you open the app again" |
| `leaveGroup` | Remove from group | Quitar del grupo | exact |
| `groupNotLeft` | Could not remove the song from its group. | No se ha podido quitar la canción de su grupo. | exact |
| `waiting` | Waiting to be sent | Pendiente de envío | exact |

**`i18n:karaoke-studio`**, the studio: all songs, and groups

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `deleteAllTip` | Delete all songs | Eliminar todas las canciones | exact |
| `deleteAllTitle` | Delete all songs? | ¿Eliminar todas las canciones? | exact |
| `deleteAllText` (`phone`, 1 of 3) | Everything you imported leaves this phone. The example songs stay in the Karaoke room. This cannot be undone. | Todo lo que has importado se elimina de este teléfono. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer. | exact |
| `deleteAll` | Delete all | Eliminar todas | exact |
| `allDeleted` | All songs deleted | Canciones eliminadas | right, badly put: loses "All": finding 21 |
| `deleteGroup` | Delete group | Eliminar grupo | exact |
| `deleteGroupAndSongs` | Delete group and its songs | Eliminar grupo y canciones | right, badly put: loses "its": finding 21 |
| `deleteGroupTitle` | Delete "{group}"? | ¿Eliminar «{group}»? | exact |
| `emptyGroupGoes` | The empty group will be removed. | El grupo está vacío y se eliminará. | exact |
| `groupSongsGo` (`other`, 1 of 3) | {n} songs and their saved stems will be permanently deleted. | Se eliminarán para siempre {n} canciones, con sus pistas guardadas. | exact |
| `cannotUndo` | This cannot be undone. | No se puede deshacer. | exact |
| `deletingGroup` | Deleting… | Eliminando… | exact |
| `groupNotDeleted` | Could not delete the group. Your songs are still available. | No se ha podido eliminar el grupo. Tus canciones siguen ahí. | exact |
| `elsewhere` (`other`, 1 of 3) | {n} songs on your other devices | {n} canciones en tus otros dispositivos | exact |
| `elsewhereText` (`phone`, 1 of 3) | Their audio is not on this phone, so they play only where they were separated. | Su audio no está en este teléfono, así que solo suenan donde las separaste. | right, badly put: speaks of several where there is one: finding 30 |

**`i18n:karaoke-studio-cloud`**, the original of a song in work

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `lookingText` | It is kept until the song is ready. | Se guarda hasta que la canción esté lista. | exact |
| `kept` | Original song kept | El original está guardado | exact |
| `keptText` | Process it again to finish creating karaoke stems. | Procésalo otra vez para terminar las pistas de karaoke. | exact |
| `gone` | The original is gone | El original ya no está | exact |
| `goneText` | Delete this card, or import the song again. | Elimina esta tarjeta o vuelve a importar la canción. | exact |

**`i18n:karaoke-playlists`**, playlists

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `delete` | Delete playlist | Eliminar lista | exact |
| `deleteTitle` | Delete playlist? | ¿Eliminar la lista? | exact |
| `deleteText` | Delete {playlist}? This only removes the playlist. Your songs and recordings stay in the library. | ¿Eliminar {playlist}? Solo se elimina la lista. Tus canciones y grabaciones siguen en la biblioteca. | exact |
| `remove` | Remove | Quitar | exact |

**`i18n:karaoke-score`**, the recording of a take

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `replayHeading` | Private voice history | Historial privado de tu voz | exact |
| `replayPreparing` | Preparing your private microphone replay on this device. | Preparando en este dispositivo la grabación privada de tu micrófono. | exact |
| `replayReady` | Dry microphone audio is ready. Nothing is saved until you keep it. | El audio del micrófono, sin efectos, está listo. No se guarda nada hasta que lo decidas. | exact in effect: "until you keep it" is "until you decide so" |
| `replayKeeping` | Keeping this take in Hear Yourself on this device. | Guardando esta toma en Escúchate, en este dispositivo. | exact |
| `replayKept` | Kept in Hear Yourself. The song audio was not stored. | Guardada en Escúchate. El audio de la canción no se ha guardado. | exact |
| `replayNotKept` | The take could not be kept. Your temporary replay is still ready. | No se ha podido guardar la toma. La grabación temporal sigue disponible. | exact |
| `replayEmpty` | Your score is safe, but no replay audio was captured. Check the selected microphone and try again. | Tu puntuación está a salvo, pero no se ha grabado ningún audio. Comprueba el micrófono elegido y vuelve a intentarlo. | exact |
| `takeKept` | Voice take kept in Hear Yourself on this device. | Toma guardada en Escúchate, en este dispositivo. | exact |

**`i18n:karaoke-stage`**, a song whose files are gone

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `stemsLost` | Stems could not be loaded. Audio data may have been lost after a page reload. | No se han podido cargar las pistas. Puede que el audio se haya perdido al recargar la página. | exact |

**`i18n:piano-room`**, the Piano

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `songNotRemoved` | {song} could not be removed. Try again. | No se ha podido eliminar {song}. Vuelve a intentarlo. | exact |
| `backingNotSaved` | Backing-track choice changed for this session but could not be saved. Try again. | El cambio de las pistas de acompañamiento vale para esta sesión, pero no se ha podido guardar. Vuelve a intentarlo. | exact |

**`i18n:piano-project-import`**, the Piano's import

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `invalid` | The imported Piano project failed validation and was not saved. | El proyecto de piano importado no es válido y no se ha guardado. | exact |
| `noRoom` | The Piano project was not saved because device storage is full. | No se ha guardado el proyecto de piano: no queda espacio en el dispositivo. | exact |
| `notSaved` | The Piano project could not be saved on this device. | No se ha podido guardar el proyecto de piano en este dispositivo. | exact |

**`i18n:guitar-modes`**, the Guitar

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `clearNotes` | Clear Notes | Borrar notas | exact |

**`i18n:guitar-tools`**, the riff recorder

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `clear` | Clear | Borrar | exact |

**`i18n:review-access-cloud`**, the store's reviewers

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `granted` (`other`, 1 of 3) | {n} songs are yours. | Ya tienes {n} canciones. | exact |
| `already` | This account has its review songs already. | Esta cuenta ya tiene sus canciones de revisión. | exact |
| `usedUp` | Review access is used up. | El acceso para la revisión ya está agotado. | exact |
| `notAvailable` | Review access is not available yet. | El acceso para la revisión aún no está disponible. | exact |

**`i18n:confirm-dialog`**, the question before a deletion

| Key | English | Spanish on disk | Verdict |
| --- | --- | --- | --- |
| `delete` | Delete | Eliminar | exact |
| `typePhrase` | Type {phrase} to confirm | Escribe {phrase} para confirmar | exact |

## The glossary: rows that pull against each other, and missing words

1. **Removing a song.** Section 4.4 has `delete, remove (an account, a song, a take)`: `eliminar`. Section 4.5 has `Remove (a
   melody from the room)`: `Quitar`, because "the melody stays in the library". Karaoke has both cases, on songs, and no row says
   which is which. The song itself, with its sound: `Eliminar de este teléfono` (finding 3). A row whose sound is already gone, a
   row of the queue, a song out of a list or a group: `Quitar`. One line would settle it.
2. **"Streamed" has no row**, and `transmitir`, the word at hand, says "sent" (finding 5). The stage has found good words
   for it: `se va cargando mientras suena`.
3. **Time ahead, but only in days.** Section 5 has `dentro de 3 días` and nothing on "in a moment" and "in a minute", which five texts
   wrote with `en` (finding 16). The row could add `dentro de un momento`, and say that "within a few minutes" is `en unos
   minutos`, as `cloud-offer.songsLate` rightly has it.
4. **The rule on the noun left out** (section 8) is the one these rooms break most (findings 1, 2, 9, 12, 19, 29 and
   32). Three things would help the next writer. The title of a sheet counts as a noun before: under `¿Cuál es tu voz?`, `la original` is a
   voice. So does the line that stands over this one on the screen, which the catalog does not show. And of the three devices
   `tableta` is feminine, so an `ella` that is clear on a phone is not on a tablet.
5. **What counts as a button.** Section 4.5 asks for the infinitive and leaves open two things that are pressed: the bar that
   shows the song's name, or a prompt while there is none (finding 27), and a button that is a whole sentence (finding 18).
6. **A button named in a sentence.** No row says that it takes `« »`. Every text does it but one (finding 28).
7. **`entrenamiento auditivo`, where the glossary and good Spanish pull apart.** It has 22 characters, and the Guitar's list of modes
   holds 18. The list says `Entrenar el oído`, and the mode's panel repeats it. That is good Spanish, so I propose no change; the
   row could carry it as the short form, as "call and response" has `Llamada-respuesta`.
8. **"Ready" has no row.** These rooms say `Listo` (the riff recorder), `Todo listo` (two modes of the Guitar), `Lista` (a song that
   can be found) and `Sin grabar` (before the first riff). Each is right in its place, but `Listo` is the word that 4.5 keeps
   away from "Done".
9. **Other words with no row:** to learn and to know a song, said of Mercury Sing (`aprender`, `conocer`, beside `analizar` and
   `preparar`); "timing feedback" (finding 11); the track that is scored (finding 25); the stage mic (`micrófono de escenario`);
   "Re-record" (`Regrabar`); the names of the Guitar's modes (`Encuentra la nota`, `De la voz al mástil`).

## Surfaces read

All 33, none skipped: 1,160 texts, each read twice against its English, the translator notes of its module and the glossary, and
those that hold a value once more with 1, 2 and 21 in it. The list is what the catalogs on disk hold, text for text; a script
compared them. Beside them, the pictures at 390 px: Karaoke's guide, options, songs, finder, stage and score, the studio, the
offer, an import and its queue; the Piano upright, sideways and importing; the Guitar's modes, 3D view, tuner, riffs, drums and
devices; and the Delete account screen, also at 320 px.

- **With a finding (18):** `add-lyrics` (24), `cloud-group` (6), `cloud-offer` (58), `guitar-3d` (68), `karaoke-find` (24), `karaoke-guide` (37), `karaoke-import-cloud` (24), `karaoke-queue-cloud` (59), `karaoke-room` (63), `karaoke-room-cloud` (22), `karaoke-song-card` (64), `karaoke-songs-cloud` (54), `karaoke-stage` (55), `karaoke-studio` (55), `key-shift` (38), `midi-picker-status` (18), `piano-room` (43), `practice-view` (7).
- **Nothing to change (15):** `confirm-dialog` (3), `free-taste-cloud` (9), `guitar-modes` (102), `guitar-room` (47), `guitar-tools` (83), `instrument-bar` (24), `karaoke-playlists` (51), `karaoke-score` (33), `karaoke-sing` (26), `karaoke-studio-cloud` (7), `lyrics-size` (3), `piano-project-import` (3), `review-access-cloud` (16), `scrubber` (1), `sheet-music` (33).

(In brackets, the texts of each.)

## On the whole

One voice, and Spanish written in Spanish. The lines on money are the best of it: `No se ha usado ninguna canción` and `No se te
descuenta` say the same thing in the same words wherever they come, and the queue and the stage explain what went wrong
without a word of jargon. Nobody is given a gender; `tú`, `« »`, the opening marks and the no-break spaces hold throughout. Three
things come back in several texts: a pronoun, or a noun left out, that takes the wrong noun (seven findings, three of them on
deletion or money); a bare verb for what the app does (findings 6, 7, 8, 23 and 25); and `en un momento`.

## Seen on the way: no text here to change

- **`Remove from this phone` asks nothing.** One tap in the room's list of songs deletes the song and its sound
  (`KaraokeLibrarySheet.tsx`, `removeOwnSong`), while the studio asks `¿Eliminar esta canción?` and says that it cannot be undone.
  The same in English. With finding 3 the row at least says what it does.
- **The cards of `Tu sala` are still in English** in the Spanish app: `Selected`, `Included`, and the line on each room ("Rain-slick
  neon, three floors up"). They have no catalog (`src/features/backgrounds/PremiumBackgroundPicker.tsx` and
  `src/lib/backgrounds/background-catalog.ts`).
- **A notice with no catalog:** `Loaded "canon" (8 notes)`, when an imported song is chosen in the Sing room (`src/App.tsx`, line 2634).
- **The Piano's line for a failed import** ends in the error's own words, in English and with its class name: `No se ha importado:
  PianoProjectImportError: Truncated MIDI data while reading track length.` The same in English.
- **The English of `karaoke-studio.elsewhereText`** also speaks of several songs when there is one (finding 30), and that of
  `key-shift.noMelodyHere` can be read as finding 9f says.
- Some pictures are older than the texts (the riff recorder's buttons, the options of the Karaoke room). I judged the texts.
