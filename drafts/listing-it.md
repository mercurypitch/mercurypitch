# Mercury Pitch 1.0: the store listing in Italian (it, it-IT)

Each field is a block to paste as it is. Every count is made by a script from the block: characters are Python `len()`, bytes are UTF-8, and a line break counts as one.

## Notes for the owner

Decisions of 15 December, applied:

- **Subtitle B** is the one in the blocks, with the keyword field that goes with it. Subtitle A and its
  keyword fields are at the end of these notes, as the alternative.
- **Repository sentence** kept, marker deleted.
- **Language line** `L'app è in inglese.` is the first line of every description, with an empty line
  under it (in this text a line that sits directly on a paragraph is a heading). When the app is
  translated, delete the line and the empty line.
- **Legend** has no "The" and is never called weekly. Its "line" is `un'unica breve melodia`.
- The with-Cloud blocks are the ones that ship. Section 3 is the fallback, with the same changes.

Address form and words chosen with care:

- Informal `tu` throughout.
- pitch is `intonazione`. "At its written pitch" is `all'altezza in cui è scritta`. key is `tonalità`.
  "Which tone is higher?" says `suono`.
- room is `stanza`: `La stanza Sing`, `La stanza Ear Lab`, `La stanza Karaoke`, `Le stanze di Merc`.
  The English names stay.
- take is `esecuzione` (a performance), take card `scheda dell'esecuzione`, score `punteggio`. Not
  `registrazione`: the room keeps four numbers and no audio. Alternatives: `take` (studio jargon),
  `prova`.
- Merc's nine exercises are `esercizi`, the Ear Lab drills are `prove`, so they stay apart as in
  English.
- "Measure your hearing" says `orecchio`, the musical ear. `Udito` reads as a medical hearing test.
- stations `postazioni`, the bench `il banco di lavoro`, calibration `calibrazione`.
- range `estensione`, voiceprint `impronta vocale`, voice twin `gemello vocale`, league `lega`, the
  board `la classifica`.
- badges is `badge`, the word Italian apps use. The purist form is `distintivi`.
- ladder is `scalata` (a climb) with `gradino` for the rung, because `scala` also means a musical
  scale.
- `cent` is invariable in Italian (`in cent`).
- Cancel sentence: `nelle impostazioni del tuo account App Store` and `su Google Play`, with
  `annullare`, the verb both stores use. Everyday Italian would say `disdire`.
- Link labels: `Informativa sulla privacy`, `Termini di utilizzo`. The license keeps its official
  English name.

What does not translate cleanly:

- "Ear training" stays `ear training` in subtitle B and once in the description (the four ear
  exercises). Italian music schools use the English term and people search it. Everywhere else the
  ear is `orecchio`.
- "Name the interval" is `Riconosci l'intervallo`, the standard verb in Italian ear training.
- "hum" is `canticchia`. "Feels like home" is `sa di casa`. "On a new install" is
  `appena installata l'app`.

Tightened to fit:

- Two passes, rephrasing only. The App Store description went from 4111 characters to 3977, then to
  3887, so that it still fits if a console counts each line break as two
  (3927). Examples: `quanto hai cantato` for `per quanto tempo hai cantato`,
  `Adatta la tonalità alla tua voce` for `Cambia la tonalità per adattarla alla tua voce`,
  `quando vuoi` for `in qualsiasi momento`, `ognuno nella sua stanza` for
  `ognuno in una stanza tutta sua`. No fact, number, name or link went.
- The same wording is in the Play description and in both fallbacks.
- The Play short description was 82. It now ends `col testo` for `con il testo` (79).

Other regions:

- Nothing to change for Italian-speaking Switzerland. The text has no regional word.

Keywords:

- With subtitle B, `karaoke`, `canto`, `ear` and `training` are in the subtitle and left the field.
  Three words came in, not four: `esercizio`, `orecchio`, `intonazione`. The last two were in subtitle
  A and are long (8 and 11 bytes), so a fourth does not fit. For the same reason there is no room for
  `testo` (lyrics), `ritmo` or `armonia`.
- The Cloud words are `togliere` and `base` ("togliere voce", "base karaoke"). Without Cloud they
  become `intervallo` and `nota`, as in English. That field is exactly 100 bytes.
- Singulars, as the brief asks. People mostly type the plural `esercizi`; it is one byte shorter if
  you prefer it.

The alternative, subtitle A ("Sing in tune. Train your ear."):

- The literal "Canta intonato. Allena l'orecchio." is 34 characters and cannot fit.
- Subtitle A: `Allena intonazione e orecchio` (29 of 30 characters, 29 bytes). It
  follows the pattern of "Allena mente e corpo". One that keeps both verbs but says `udito` for the
  ear, which is less idiomatic: "Canta intonato, allena l'udito" (30).
- Keywords for A, with Cloud: `karaoke,canto,ear,training,cantare,imparare,voce,vocale,estensione,riscaldamento,togliere,base` (94 of 100 bytes).
- Keywords for A, without Cloud: `karaoke,canto,ear,training,cantare,imparare,voce,vocale,estensione,riscaldamento,intervallo,nota` (96 of 100 bytes).

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Subtitle (limit 30)

```
Canto, ear training, karaoke
```

Count: 28 of 30 characters (28 bytes). Option B. The same with or without Cloud.

### Promotional text (limit 170)

```
Tre stanze: Sing, Ear Lab e Karaoke. Vedi la tua intonazione mentre canti. Merc canta una frase e ti ascolta mentre la ripeti. La tua voce resta sul tuo iPhone.
```

Count: 160 of 170 characters (160 bytes). The same with or without Cloud.

### Description (limit 4000)

```
L'app è in inglese.

Mercury Pitch è un posto per esercitarti a cantare. Scegli una stanza, fai un suono e guarda cosa fa la tua voce. Merc, la guida, canta una frase e ti ascolta mentre la ripeti.

La tua voce resta sul tuo iPhone, dove l'app la ascolta e la misura.

La stanza Sing
Mentre canti, la tua intonazione diventa una linea. Canta liberamente o carica una melodia e seguine le note. Quando ti fermi, una scheda dell'esecuzione mostra quanto hai cantato, l'estensione coperta e con che precisione hai tenuto le note, in cent. È un'esecuzione, non un punteggio. Conservala e la prossima sarà confrontata con questa.

Le stanze di Merc
Nove esercizi, ognuno nella sua stanza.
Long note: tieni una nota e riempi di luce la lanterna.
Echo: Merc canta una frase. Ripetila cantando e accendi le stelle.
Warm-up: cinque tappe, circa quattro minuti, poi una canzone.
Lip roll: fai vibrare le labbra su tre onde e illumina la baia.
Ng slides: canticchia scivolando di una quinta in su e ritorno, e illumina il ponte.
Home note, First note, Leap e Harmony: ear training da cantare. Trova la nota che sa di casa. Entra sulla prima nota di una canzone. Canta il salto che ti indica Merc. Canta una terza sopra di lui.

La stanza Ear Lab
Prove che misurano il tuo orecchio. Quale suono è più acuto? Quale clic era fuori tempo? Riconosci l'intervallo, l'accordo, la progressione. Ripeti un ritmo toccando lo schermo. Le prove occupano sei postazioni: Resolution, Function, Shape, Color, Time e Wild. L'intonazione si misura in cent e il tempo in millisecondi. Il banco di lavoro ti dà tre brevi prove al giorno. Completa una calibrazione e il tuo orecchio riceve un solo numero da 0 a 1000: il tuo Mercury Index.

La stanza Karaoke
L'app include tre canzoni di esempio che funzionano offline. Il testo scorre a tempo con la canzone. Accendi il microfono e la tua intonazione si muove sulle note. Adatta la tonalità alla tua voce. Tieni la voce originale come guida a basso volume, o spegnila. Esci dall'app e la canzone continua, con il testo in una finestrella. Duplica lo schermo dell'iPhone su una TV e scegli cosa mostra: il palco, il testo o il tuo iPhone.
Mercury Sing trova una canzone nell'elenco della stanza. Cantane o canticchiane un pezzo e parte da lì.

La tua prima nota
Appena installata l'app, Merc ti chiede una nota. Circa 20 secondi di canto ti danno la tua estensione, l'impronta vocale e il gemello vocale, un cantante con un'estensione come la tua.

Progressi
La pagina dei progressi mostra la tua pratica settimana per settimana, l'estensione e i badge che ottieni. Accedi e i tuoi progressi ti seguono sul prossimo telefono e sul web. Le esecuzioni conservate restano sul telefono che le ha conservate.

Insieme
Accedi per entrare in una lega: una scalata settimanale dove i migliori cantanti di ogni gradino salgono. Legend è un'unica breve melodia che tutti cantano all'altezza in cui è scritta. Cantala per la classifica o provala senza entrarci.

Mercury Pitch Cloud
Cloud è un abbonamento mensile facoltativo. Porta le tue canzoni nella stanza Karaoke: scegli un file (MP3, M4A, WAV o FLAC, fino a 12 minuti), i nostri server tolgono la voce e la canzone si salva sul tuo iPhone e funziona offline. Hai 20 canzoni al mese e quelle non usate si accumulano, fino a 50. Cloud apre anche ogni stanza di Merc quante volte vuoi. Senza Cloud, puoi prima provare ogni stanza di Merc. La stanza Sing, le prove della stanza Ear Lab e le canzoni di esempio sono gratis senza abbonamento. L'abbonamento si rinnova ogni mese finché non lo annulli. Puoi annullarlo quando vuoi nelle impostazioni dell'account App Store.

Mercury Pitch è open source: il codice è su github.com/mercurypitch/mercurypitch, con licenza GNU Affero General Public License.

Informativa sulla privacy: https://about.mercurypitch.com/privacy/
Termini di utilizzo: https://about.mercurypitch.com/terms/
```

Count: 3887 of 4000 characters (3902 bytes). With each line break counted as two: 3927. Language line and repository sentence kept, no markers.

### Keywords (limit 100 bytes)

```
cantare,imparare,voce,vocale,estensione,riscaldamento,esercizio,orecchio,intonazione,togliere,base
```

Count: 98 of 100 bytes (98 characters). Three words came in with subtitle B, not four: `esercizio`, `orecchio` and `intonazione` (see the notes). The Cloud keywords are the last two, `togliere` and `base`.

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Short description (limit 80)

```
Vedi l'intonazione mentre canti. Allena l'orecchio. Canta al karaoke col testo.
```

Count: 79 of 80 characters (79 bytes). The same with or without Cloud.

### Full description (limit 4000)

```
L'app è in inglese.

Mercury Pitch è un posto per esercitarti a cantare. Scegli una stanza, fai un suono e guarda cosa fa la tua voce. Merc, la guida, canta una frase e ti ascolta mentre la ripeti.

La tua voce resta sul tuo dispositivo, dove l'app la ascolta e la misura.

La stanza Sing
Mentre canti, la tua intonazione diventa una linea. Canta liberamente o carica una melodia e seguine le note. Quando ti fermi, una scheda dell'esecuzione mostra quanto hai cantato, l'estensione coperta e con che precisione hai tenuto le note, in cent. È un'esecuzione, non un punteggio. Conservala e la prossima sarà confrontata con questa.

Le stanze di Merc
Nove esercizi, ognuno nella sua stanza.
Long note: tieni una nota e riempi di luce la lanterna.
Echo: Merc canta una frase. Ripetila cantando e accendi le stelle.
Warm-up: cinque tappe, circa quattro minuti, poi una canzone.
Lip roll: fai vibrare le labbra su tre onde e illumina la baia.
Ng slides: canticchia scivolando di una quinta in su e ritorno, e illumina il ponte.
Home note, First note, Leap e Harmony: ear training da cantare. Trova la nota che sa di casa. Entra sulla prima nota di una canzone. Canta il salto che ti indica Merc. Canta una terza sopra di lui.

La stanza Ear Lab
Prove che misurano il tuo orecchio. Quale suono è più acuto? Quale clic era fuori tempo? Riconosci l'intervallo, l'accordo, la progressione. Ripeti un ritmo toccando lo schermo. Le prove occupano sei postazioni: Resolution, Function, Shape, Color, Time e Wild. L'intonazione si misura in cent e il tempo in millisecondi. Il banco di lavoro ti dà tre brevi prove al giorno. Completa una calibrazione e il tuo orecchio riceve un solo numero da 0 a 1000: il tuo Mercury Index.

La stanza Karaoke
L'app include tre canzoni di esempio che funzionano offline. Il testo scorre a tempo con la canzone. Accendi il microfono e la tua intonazione si muove sulle note. Adatta la tonalità alla tua voce. Tieni la voce originale come guida a basso volume, o spegnila. Esci dall'app e la canzone continua, con il testo in una finestrella.
Mercury Sing trova una canzone nell'elenco della stanza. Cantane o canticchiane un pezzo e parte da lì.

La tua prima nota
Appena installata l'app, Merc ti chiede una nota. Circa 20 secondi di canto ti danno la tua estensione, l'impronta vocale e il gemello vocale, un cantante con un'estensione come la tua.

Progressi
La pagina dei progressi mostra la tua pratica settimana per settimana, l'estensione e i badge che ottieni. Accedi e i tuoi progressi ti seguono sul prossimo dispositivo e sul web. Le esecuzioni conservate restano sul dispositivo che le ha conservate.

Insieme
Accedi per entrare in una lega: una scalata settimanale dove i migliori cantanti di ogni gradino salgono. Legend è un'unica breve melodia che tutti cantano all'altezza in cui è scritta. Cantala per la classifica o provala senza entrarci.

Mercury Pitch Cloud
Cloud è un abbonamento mensile facoltativo. Porta le tue canzoni nella stanza Karaoke: scegli un file (MP3, M4A, WAV o FLAC, fino a 12 minuti), i nostri server tolgono la voce e la canzone si salva sul tuo dispositivo e funziona offline. Hai 20 canzoni al mese e quelle non usate si accumulano, fino a 50. Cloud apre anche ogni stanza di Merc quante volte vuoi. Senza Cloud, puoi prima provare ogni stanza di Merc. La stanza Sing, le prove della stanza Ear Lab e le canzoni di esempio sono gratis senza abbonamento. L'abbonamento si rinnova ogni mese finché non lo annulli. Puoi annullarlo quando vuoi su Google Play.

Mercury Pitch è open source: il codice è su github.com/mercurypitch/mercurypitch, con licenza GNU Affero General Public License.

Informativa sulla privacy: https://about.mercurypitch.com/privacy/
Termini di utilizzo: https://about.mercurypitch.com/terms/
```

Count: 3777 of 4000 characters (3792 bytes). With each line break counted as two: 3817. Language line and repository sentence kept, no markers.

## 3. Without Cloud: the fields that change

The fallback. Each description is the text above with the "Mercury Pitch Cloud" block taken out and nothing else touched.

### App Store description, without Cloud (limit 4000)

```
L'app è in inglese.

Mercury Pitch è un posto per esercitarti a cantare. Scegli una stanza, fai un suono e guarda cosa fa la tua voce. Merc, la guida, canta una frase e ti ascolta mentre la ripeti.

La tua voce resta sul tuo iPhone, dove l'app la ascolta e la misura.

La stanza Sing
Mentre canti, la tua intonazione diventa una linea. Canta liberamente o carica una melodia e seguine le note. Quando ti fermi, una scheda dell'esecuzione mostra quanto hai cantato, l'estensione coperta e con che precisione hai tenuto le note, in cent. È un'esecuzione, non un punteggio. Conservala e la prossima sarà confrontata con questa.

Le stanze di Merc
Nove esercizi, ognuno nella sua stanza.
Long note: tieni una nota e riempi di luce la lanterna.
Echo: Merc canta una frase. Ripetila cantando e accendi le stelle.
Warm-up: cinque tappe, circa quattro minuti, poi una canzone.
Lip roll: fai vibrare le labbra su tre onde e illumina la baia.
Ng slides: canticchia scivolando di una quinta in su e ritorno, e illumina il ponte.
Home note, First note, Leap e Harmony: ear training da cantare. Trova la nota che sa di casa. Entra sulla prima nota di una canzone. Canta il salto che ti indica Merc. Canta una terza sopra di lui.

La stanza Ear Lab
Prove che misurano il tuo orecchio. Quale suono è più acuto? Quale clic era fuori tempo? Riconosci l'intervallo, l'accordo, la progressione. Ripeti un ritmo toccando lo schermo. Le prove occupano sei postazioni: Resolution, Function, Shape, Color, Time e Wild. L'intonazione si misura in cent e il tempo in millisecondi. Il banco di lavoro ti dà tre brevi prove al giorno. Completa una calibrazione e il tuo orecchio riceve un solo numero da 0 a 1000: il tuo Mercury Index.

La stanza Karaoke
L'app include tre canzoni di esempio che funzionano offline. Il testo scorre a tempo con la canzone. Accendi il microfono e la tua intonazione si muove sulle note. Adatta la tonalità alla tua voce. Tieni la voce originale come guida a basso volume, o spegnila. Esci dall'app e la canzone continua, con il testo in una finestrella. Duplica lo schermo dell'iPhone su una TV e scegli cosa mostra: il palco, il testo o il tuo iPhone.
Mercury Sing trova una canzone nell'elenco della stanza. Cantane o canticchiane un pezzo e parte da lì.

La tua prima nota
Appena installata l'app, Merc ti chiede una nota. Circa 20 secondi di canto ti danno la tua estensione, l'impronta vocale e il gemello vocale, un cantante con un'estensione come la tua.

Progressi
La pagina dei progressi mostra la tua pratica settimana per settimana, l'estensione e i badge che ottieni. Accedi e i tuoi progressi ti seguono sul prossimo telefono e sul web. Le esecuzioni conservate restano sul telefono che le ha conservate.

Insieme
Accedi per entrare in una lega: una scalata settimanale dove i migliori cantanti di ogni gradino salgono. Legend è un'unica breve melodia che tutti cantano all'altezza in cui è scritta. Cantala per la classifica o provala senza entrarci.

Mercury Pitch è open source: il codice è su github.com/mercurypitch/mercurypitch, con licenza GNU Affero General Public License.

Informativa sulla privacy: https://about.mercurypitch.com/privacy/
Termini di utilizzo: https://about.mercurypitch.com/terms/
```

Count: 3226 of 4000 characters (3239 bytes). With each line break counted as two: 3263. Language line and repository sentence kept, no markers.

### App Store keywords, without Cloud (limit 100 bytes)

```
cantare,imparare,voce,vocale,estensione,riscaldamento,esercizio,orecchio,intonazione,intervallo,nota
```

Count: 100 of 100 bytes (100 characters). `togliere` and `base` are out; `intervallo` and `nota` take their place. The words that came in with subtitle B are the same three: `esercizio`, `orecchio`, `intonazione`.

### Play full description, without Cloud (limit 4000)

```
L'app è in inglese.

Mercury Pitch è un posto per esercitarti a cantare. Scegli una stanza, fai un suono e guarda cosa fa la tua voce. Merc, la guida, canta una frase e ti ascolta mentre la ripeti.

La tua voce resta sul tuo dispositivo, dove l'app la ascolta e la misura.

La stanza Sing
Mentre canti, la tua intonazione diventa una linea. Canta liberamente o carica una melodia e seguine le note. Quando ti fermi, una scheda dell'esecuzione mostra quanto hai cantato, l'estensione coperta e con che precisione hai tenuto le note, in cent. È un'esecuzione, non un punteggio. Conservala e la prossima sarà confrontata con questa.

Le stanze di Merc
Nove esercizi, ognuno nella sua stanza.
Long note: tieni una nota e riempi di luce la lanterna.
Echo: Merc canta una frase. Ripetila cantando e accendi le stelle.
Warm-up: cinque tappe, circa quattro minuti, poi una canzone.
Lip roll: fai vibrare le labbra su tre onde e illumina la baia.
Ng slides: canticchia scivolando di una quinta in su e ritorno, e illumina il ponte.
Home note, First note, Leap e Harmony: ear training da cantare. Trova la nota che sa di casa. Entra sulla prima nota di una canzone. Canta il salto che ti indica Merc. Canta una terza sopra di lui.

La stanza Ear Lab
Prove che misurano il tuo orecchio. Quale suono è più acuto? Quale clic era fuori tempo? Riconosci l'intervallo, l'accordo, la progressione. Ripeti un ritmo toccando lo schermo. Le prove occupano sei postazioni: Resolution, Function, Shape, Color, Time e Wild. L'intonazione si misura in cent e il tempo in millisecondi. Il banco di lavoro ti dà tre brevi prove al giorno. Completa una calibrazione e il tuo orecchio riceve un solo numero da 0 a 1000: il tuo Mercury Index.

La stanza Karaoke
L'app include tre canzoni di esempio che funzionano offline. Il testo scorre a tempo con la canzone. Accendi il microfono e la tua intonazione si muove sulle note. Adatta la tonalità alla tua voce. Tieni la voce originale come guida a basso volume, o spegnila. Esci dall'app e la canzone continua, con il testo in una finestrella.
Mercury Sing trova una canzone nell'elenco della stanza. Cantane o canticchiane un pezzo e parte da lì.

La tua prima nota
Appena installata l'app, Merc ti chiede una nota. Circa 20 secondi di canto ti danno la tua estensione, l'impronta vocale e il gemello vocale, un cantante con un'estensione come la tua.

Progressi
La pagina dei progressi mostra la tua pratica settimana per settimana, l'estensione e i badge che ottieni. Accedi e i tuoi progressi ti seguono sul prossimo dispositivo e sul web. Le esecuzioni conservate restano sul dispositivo che le ha conservate.

Insieme
Accedi per entrare in una lega: una scalata settimanale dove i migliori cantanti di ogni gradino salgono. Legend è un'unica breve melodia che tutti cantano all'altezza in cui è scritta. Cantala per la classifica o provala senza entrarci.

Mercury Pitch è open source: il codice è su github.com/mercurypitch/mercurypitch, con licenza GNU Affero General Public License.

Informativa sulla privacy: https://about.mercurypitch.com/privacy/
Termini di utilizzo: https://about.mercurypitch.com/terms/
```

Count: 3138 of 4000 characters (3151 bytes). With each line break counted as two: 3175. Language line and repository sentence kept, no markers.
