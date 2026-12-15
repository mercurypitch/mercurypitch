# Mercury Pitch 1.0: the Croatian store listing (hr)

## Notes for the owner

Every count below is made by a script from the blocks: characters as Python `len()`, bytes as UTF-8, a line
break as one character. Croatian letters with diacritics (č, ć, đ, š, ž) are one character and two bytes.

**Decisions of 15 December, applied**

- Subtitle option B is the subtitle. The keyword fields are the ones that go with it. Option A and its two
  keyword fields are at the end of these notes as the alternative.
- The repository sentence is kept, and its marker is gone.
- The language line is the first line of every description, with an empty line under it: "Aplikacija je na
  engleskom jeziku." (The app is in English.) It promises nothing and names no date. When the app is
  translated, delete that line and the empty line under it.
- Cloud ships in 1.0: sections 1 and 2 are the fields that ship. Section 3 is the fallback without Cloud.
- The app's row is named "Legend", so the English "The" is gone. "Legend" is the subject of its sentence and
  takes no Croatian ending. The line is a melodic line: "jedna linija". Nothing calls the Legend weekly; the
  word "tjednu" in that paragraph belongs to the league's ladder.

**Address and voice**

- Informal "ti" throughout.
- Croatian past tense carries gender (pjevao, pjevala). The take card sentence makes the voice its subject
  ("koji je raspon tvoj glas dotaknuo"), so no sentence addresses the reader as a man or as a woman.
  "pjevača" (the voice twin) and "pjevači" (the league) are the ordinary generic form.

**English names and grammatical case**

- The names stay in English and take no Croatian ending. Each one is the subject of its sentence or sits
  after a Croatian noun: "Soba Sing", "Soba Ear Lab", "Soba Karaoke", "vježbe u sobi Ear Lab", "pretplata
  Cloud", "trgovina App Store", "trgovina Google Play", "tvoj Mercury Index".
- "Merc's rooms" is "Sobe koje vodi Merc" (the rooms Merc leads), not "Mercove sobe". Merc is the subject
  wherever he appears.
- The one declined name is "iPhoneu", which is how Apple writes it in Croatian.

**Words chosen with care**

- pitch: "visina tona".
- take: "izvedba" (a performance), take card: "kartica izvedbe". Not "snimka": that means a recording, and
  the header of `src/features/sing-room/SingTakeSheet.tsx` says the room never records audio. Alternative:
  "pokušaj" (an attempt).
- note: "ton" for a note you sing, "nota" for the notes drawn on the screen.
- stops (Warm-up) are "stanica" and stations (Ear Lab) are "postaja", so the two do not read as one thing.
- exercises and drills are both "vježbe". Croatian has one word. The headings keep them apart.
- the bench: "radni stol" (a workbench). The sentence is kept literal: the bench sets the drills.
- voiceprint: "otisak glasa" (after "otisak prsta", fingerprint). voice twin: "glasovni blizanac".
- league "liga", ladder "ljestvica", rung "prečka", the board "tablica", badges "značke".
- example songs: "ogledne pjesme". offline: "bez interneta". key: "tonalitet".
- "a quiet guide" is "tihi oslonac" (a quiet support), so "vodič" stays Merc's word.
- hum: "pjevušiti" in both places (Ng slides and Mercury Sing), as the English uses one verb.

**What does not translate cleanly**

- "make a sound" is "oglasi se".
- The subtitle: "Pjevanje, vježba sluha, karaoke" is 31 characters, one over, so the word for "training" is
  left out: "Pjevanje, sluh, karaoke" (singing, ear, karaoke).
- The cancel sentence uses the stores' own Croatian words: "postavke", "račun", "trgovina App Store",
  "trgovina Google Play".

**Keywords**

- "sluh" (ear) is in the subtitle, so it is in no keyword field. So are "pjevanje" and "karaoke".
- Words a singer here types: "upjevavanje" (the singers' word for a warm-up), "intonacija" (pitch accuracy),
  "raspon" (range), "tekst" (lyrics), "vježba" (exercise), and the Ear Lab's "interval", "nota", "akord",
  "ton".
- Cloud: "ukloni" reads with "vokal" (remove vocal). "matrica" is the word used here for a backing track,
  as in "karaoke matrice". Not certain: someone may type "uklanjanje vokala" instead, and I cannot tell
  whether the store matches that form to "ukloni" and "vokal".
- Without Cloud, "melodija" and "pjesma" take the place of the two Cloud words. "interval" and "nota", the
  English replacements, are already in the field.
- "učenje" (learning) is not in these fields. In Croatian the subtitle takes only two keyword words, and
  the four new ones needed its room. It is in the fields for option A below.

**Limits**

- Nothing had to be tightened. The longest description is 3628 of 4000 characters.

**Other markets**

- Latin America and Canada do not apply. There is one Croatian locale in each store and I would not
  localize any field differently.

**The alternative: subtitle option A and its keyword fields**

Not chosen. Use all three together or none: the keyword fields below hold "karaoke" and "pjevanje", which
the chosen subtitle already carries. "Pjevaj čisto" is the musicians' idiom for "sing in tune".

Subtitle A (27 of 30 characters, 29 bytes):

```
Pjevaj čisto. Vježbaj sluh.
```

Keywords for subtitle A, with Cloud (100 of 100 bytes):

```
karaoke,pjevanje,vježba,vokal,glas,učenje,upjevavanje,raspon,tekst,ritam,intonacija,ukloni,matrica
```

Keywords for subtitle A, without Cloud (99 of 100 bytes):

```
karaoke,pjevanje,vježba,vokal,glas,učenje,upjevavanje,raspon,tekst,ritam,intonacija,interval,nota
```

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters, 13 bytes. Unchanged.

### Subtitle (limit 30)

```
Pjevanje, sluh, karaoke
```

Count: 23 of 30 characters, 23 bytes. The same with or without Cloud.

### Promotional text (limit 170)

```
Tri sobe: Sing, Ear Lab i Karaoke. Gledaj visinu svog tona dok pjevaš. Merc otpjeva frazu i sluša dok je ti ponavljaš. Tvoj glas ostaje na tvom iPhoneu.
```

Count: 152 of 170 characters, 155 bytes. The same with or without Cloud.

### Description (limit 4000)

The Cloud paragraph is the block headed "Mercury Pitch Cloud". Nothing else in the text names Cloud, a
subscription or a song of your own.

```
Aplikacija je na engleskom jeziku.

Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, oglasi se i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš.

Tvoj glas ostaje na tvom iPhoneu, gdje ga aplikacija sluša i mjeri.

Soba Sing
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Sačuvaj je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Long note: drži jedan ton i ispuni fenjer svjetlom.
Echo: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Warm-up: pet stanica, oko četiri minute, zatim pjesma.
Lip roll: treperi usnama preko tri vala i osvijetli zaljev.
Ng slides: pjevušeći klizi glasom za kvintu gore pa natrag i osvijetli most.
Home note, First note, Leap i Harmony: vježbe sluha koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Resolution, Function, Shape, Color, Time i Wild. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče u korak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni glas kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru. Zrcali iPhone na televizor i odaberi što televizor prikazuje: pozornicu, tekst ili tvoj iPhone.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glasovnog blizanca, pjevača s rasponom poput tvog.

Napredak
Stranica napretka prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći telefon i na web. Sačuvane izvedbe ostaju na telefonu koji ih je sačuvao.

Zajedno
Prijavi se i uđi u ligu: tjednu ljestvicu na kojoj se najbolji pjevači sa svake prečke penju na višu. Legend je jedna linija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch Cloud
Cloud je neobavezna mjesečna pretplata. Donosi tvoje pjesme u sobu Karaoke: odaberi datoteku (MP3, M4A, WAV ili FLAC, do 12 minuta), naši poslužitelji uklanjaju glas, a pjesma se sprema na tvoj iPhone i svira bez interneta. Dobivaš 20 pjesama mjesečno, a neiskorištene se prenose, najviše do 50. Cloud otvara i svaku sobu koju vodi Merc, koliko god puta želiš. Bez pretplate Cloud svaku takvu sobu možeš prvo isprobati. Soba Sing, vježbe u sobi Ear Lab i ogledne pjesme besplatne su bez pretplate. Pretplata se obnavlja svaki mjesec dok je ne otkažeš. Možeš je otkazati kad god želiš, u postavkama svog računa u trgovini App Store.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti: https://about.mercurypitch.com/privacy/
Uvjeti korištenja: https://about.mercurypitch.com/terms/
```

Count: 3628 of 4000 characters, 3699 bytes. Once the app is translated and the first line (with the
empty line under it) is deleted: 3592 characters, 3663 bytes.

### Keywords (limit 100 bytes)

```
vježba,vokal,glas,upjevavanje,raspon,tekst,ritam,intonacija,ukloni,matrica,interval,nota,akord,ton
```

Count: 99 of 100 bytes (98 characters). The Cloud keywords are `ukloni` and `matrica`: `ukloni` reads with `vokal`
("remove vocal"), and `matrica` is the local word for a backing track, a song without its vocals. No word of
the name or of the subtitle is in the field.

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters, 13 bytes. Unchanged.

### Short description (limit 80)

```
Gledaj visinu svog tona dok pjevaš. Vježbaj sluh. Pjevaj karaoke uz tekst.
```

Count: 74 of 80 characters, 76 bytes. The same with or without Cloud.

### Full description (limit 4000)

The App Store text with three changes: "uređaj" (device) for "iPhone" and "telefon", no TV sentence, and
Google Play named where the subscription is canceled.

```
Aplikacija je na engleskom jeziku.

Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, oglasi se i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš.

Tvoj glas ostaje na tvom uređaju, gdje ga aplikacija sluša i mjeri.

Soba Sing
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Sačuvaj je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Long note: drži jedan ton i ispuni fenjer svjetlom.
Echo: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Warm-up: pet stanica, oko četiri minute, zatim pjesma.
Lip roll: treperi usnama preko tri vala i osvijetli zaljev.
Ng slides: pjevušeći klizi glasom za kvintu gore pa natrag i osvijetli most.
Home note, First note, Leap i Harmony: vježbe sluha koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Resolution, Function, Shape, Color, Time i Wild. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče u korak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni glas kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glasovnog blizanca, pjevača s rasponom poput tvog.

Napredak
Stranica napretka prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći uređaj i na web. Sačuvane izvedbe ostaju na uređaju koji ih je sačuvao.

Zajedno
Prijavi se i uđi u ligu: tjednu ljestvicu na kojoj se najbolji pjevači sa svake prečke penju na višu. Legend je jedna linija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch Cloud
Cloud je neobavezna mjesečna pretplata. Donosi tvoje pjesme u sobu Karaoke: odaberi datoteku (MP3, M4A, WAV ili FLAC, do 12 minuta), naši poslužitelji uklanjaju glas, a pjesma se sprema na tvoj uređaj i svira bez interneta. Dobivaš 20 pjesama mjesečno, a neiskorištene se prenose, najviše do 50. Cloud otvara i svaku sobu koju vodi Merc, koliko god puta želiš. Bez pretplate Cloud svaku takvu sobu možeš prvo isprobati. Soba Sing, vježbe u sobi Ear Lab i ogledne pjesme besplatne su bez pretplate. Pretplata se obnavlja svaki mjesec dok je ne otkažeš. Možeš je otkazati kad god želiš, u trgovini Google Play.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti: https://about.mercurypitch.com/privacy/
Uvjeti korištenja: https://about.mercurypitch.com/terms/
```

Count: 3507 of 4000 characters, 3580 bytes. Once the app is translated and the first line (with the
empty line under it) is deleted: 3471 characters, 3544 bytes.

## 3. Without Cloud: the fallback

Cloud ships in 1.0, so sections 1 and 2 are the fields that ship. These three are kept in case 1.0 has to go
out without Cloud. Each description is the text above with the "Mercury Pitch Cloud" block taken out and
nothing else touched. The name, the subtitle, the promotional text and the Play short description stay as
they are.

### App Store description, without Cloud (limit 4000)

```
Aplikacija je na engleskom jeziku.

Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, oglasi se i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš.

Tvoj glas ostaje na tvom iPhoneu, gdje ga aplikacija sluša i mjeri.

Soba Sing
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Sačuvaj je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Long note: drži jedan ton i ispuni fenjer svjetlom.
Echo: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Warm-up: pet stanica, oko četiri minute, zatim pjesma.
Lip roll: treperi usnama preko tri vala i osvijetli zaljev.
Ng slides: pjevušeći klizi glasom za kvintu gore pa natrag i osvijetli most.
Home note, First note, Leap i Harmony: vježbe sluha koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Resolution, Function, Shape, Color, Time i Wild. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče u korak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni glas kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru. Zrcali iPhone na televizor i odaberi što televizor prikazuje: pozornicu, tekst ili tvoj iPhone.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glasovnog blizanca, pjevača s rasponom poput tvog.

Napredak
Stranica napretka prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći telefon i na web. Sačuvane izvedbe ostaju na telefonu koji ih je sačuvao.

Zajedno
Prijavi se i uđi u ligu: tjednu ljestvicu na kojoj se najbolji pjevači sa svake prečke penju na višu. Legend je jedna linija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti: https://about.mercurypitch.com/privacy/
Uvjeti korištenja: https://about.mercurypitch.com/terms/
```

Count: 2975 of 4000 characters, 3027 bytes. Once the app is translated and the first line (with the
empty line under it) is deleted: 2939 characters, 2991 bytes.

### App Store keywords, without Cloud (limit 100 bytes)

```
vježba,vokal,glas,upjevavanje,raspon,tekst,ritam,intonacija,interval,nota,akord,ton,melodija,pjesma
```

Count: 100 of 100 bytes (99 characters). `ukloni` and `matrica` are out; `melodija` and `pjesma` take their place.

### Play full description, without Cloud (limit 4000)

```
Aplikacija je na engleskom jeziku.

Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, oglasi se i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš.

Tvoj glas ostaje na tvom uređaju, gdje ga aplikacija sluša i mjeri.

Soba Sing
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Sačuvaj je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Long note: drži jedan ton i ispuni fenjer svjetlom.
Echo: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Warm-up: pet stanica, oko četiri minute, zatim pjesma.
Lip roll: treperi usnama preko tri vala i osvijetli zaljev.
Ng slides: pjevušeći klizi glasom za kvintu gore pa natrag i osvijetli most.
Home note, First note, Leap i Harmony: vježbe sluha koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Resolution, Function, Shape, Color, Time i Wild. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče u korak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni glas kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glasovnog blizanca, pjevača s rasponom poput tvog.

Napredak
Stranica napretka prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći uređaj i na web. Sačuvane izvedbe ostaju na uređaju koji ih je sačuvao.

Zajedno
Prijavi se i uđi u ligu: tjednu ljestvicu na kojoj se najbolji pjevači sa svake prečke penju na višu. Legend je jedna linija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti: https://about.mercurypitch.com/privacy/
Uvjeti korištenja: https://about.mercurypitch.com/terms/
```

Count: 2877 of 4000 characters, 2931 bytes. Once the app is translated and the first line (with the
empty line under it) is deleted: 2841 characters, 2895 bytes.
