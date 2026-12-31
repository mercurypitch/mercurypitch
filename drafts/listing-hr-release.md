# Mercury Pitch: the store listing in Croatian (hr), for the release in Croatian

Each field is a block to paste as it is. Every count is made by a script from the block: characters are Python `len()`, bytes are UTF-8, and a line break counts as one.

## Notes for the owner

This is the text for the day the app itself is in Croatian. Until then December's text stands, with
`Aplikacija je na engleskom jeziku.` on top. What changed from it, as the glossary asks (`docs/i18n/glossary-hr.md`,
section 10):

- The language line is gone.
- Exercises and stations have the names the app shows: `Dugi ton`, `Jeka`, `Upjevavanje`, `Vibracija usana`, `Sirene ng`, `Domaći ton, Prvi ton, Skok i Dvoglasje`; `Sitne razlike, Funkcija, Melodija, Boja zvuka, Ritam i Pjesme`.
  The first room is `Soba Pjevanje`, after its tab.
- The voice twin is `glas blizanac: poznati glas s rasponom poput tvog`: no gender to pick.
- In a league `tko tjedan završi pri vrhu tablice, prelazi u višu`, for everybody. `Najbolji pjevači` are men, or a mixed
  group by custom only.
- What you keep is `spremljeno`, a song's own voice is its `vokal`: the app's words.

Four changes of mine that the glossary does not ask for. Say so if you do not want them:

- **`Govori engleski, s titlovima na hrvatskom.`** after the sentence that introduces Merc. He speaks English in every
  language, and a buyer should read that before the download rather than hear it after.
- **`(na engleskom)`** on the two links: both pages are in English.
- `Otpjevaj ton` for `oglasi se` ("make a sound"), which in Croatian also means "get in touch".
- The slides are sung `na „ng”`, as the room says, and not hummed.

Piano and Guitar are left out, as in English: the store build does not open them.

Words chosen with care:

- Informal `ti` throughout. No sentence gives the reader a gender: the voice is the subject where a past stands.
- The kept names (Ear Lab, Karaoke, Legend, Cloud, Mercury Sing, Mercury Index, App Store, Google Play) take no ending and follow a
  Croatian noun. The one exception is `iPhoneu`, as Apple writes it.
- take `izvedba` (a performance), take card `kartica izvedbe`. Not `snimka`: the room keeps four numbers and no audio.
- pitch `visina tona`; a sung note `ton`, a written one `nota`; key `tonalitet`; stations `postaje`; the bench `radni stol`.
- voiceprint `otisak glasa`, league `liga`, its list `tablica`, badges `značke`, backing track `matrica` (keywords).
- The subtitle has no word for "training": `Pjevanje, vježba sluha, karaoke` is one character over.
- Keywords: none repeats a word of the name or of the subtitle. `ukloni` reads with `vokal` ("remove vocal").

The Cloud blocks are the ones that ship; section 3 is the fallback without Cloud, with the same changes.

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes).

### Subtitle (limit 30)

```
Pjevanje, sluh, karaoke
```

Count: 23 of 30 characters (23 bytes).

### Promotional text (limit 170)

```
Tri sobe: Pjevanje, Ear Lab i Karaoke. Gledaj visinu svog tona dok pjevaš. Merc otpjeva frazu i sluša dok je ti ponavljaš. Tvoj glas ostaje na tvom iPhoneu.
```

Count: 156 of 170 characters (159 bytes).

### Description (limit 4000)

```
Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, otpjevaj ton i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš. Govori engleski, s titlovima na hrvatskom.

Tvoj glas ostaje na tvom iPhoneu, gdje ga aplikacija sluša i mjeri.

Soba Pjevanje
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Spremi je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Dugi ton: drži jedan ton i ispuni fenjer svjetlom.
Jeka: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Upjevavanje: pet stanica, oko četiri minute, zatim pjesma.
Vibracija usana: pusti usne da vibriraju preko tri vala i osvijetli zaljev.
Sirene ng: na „ng” klizi glasom za kvintu gore pa natrag i osvijetli most.
Domaći ton, Prvi ton, Skok i Dvoglasje: vježbe za sluh koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Sitne razlike, Funkcija, Melodija, Boja zvuka, Ritam i Pjesme. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče ukorak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni vokal kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru. Zrcali iPhone na televizor i odaberi što televizor prikazuje: pozornicu, tekst ili tvoj iPhone.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glas blizanac: poznati glas s rasponom poput tvog.

Napredak
Stranica Napredak prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći telefon i na web. Spremljene izvedbe ostaju na telefonu na kojem su spremljene.

Zajedno
Prijavi se i uđi u ligu: tko tjedan završi pri vrhu tablice, prelazi u višu. Legend je jedna melodija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch Cloud
Cloud je neobavezna mjesečna pretplata. Donosi tvoje pjesme u sobu Karaoke: odaberi datoteku (MP3, M4A, WAV ili FLAC, do 12 minuta), naši poslužitelji uklanjaju vokal, a pjesma se sprema na tvoj iPhone i svira bez interneta. Dobivaš 20 pjesama mjesečno, a neiskorištene se prenose, najviše 50. Cloud otvara i svaku sobu koju vodi Merc, koliko god puta želiš. Bez pretplate Cloud svaku takvu sobu možeš prvo isprobati. Soba Pjevanje, vježbe u sobi Ear Lab i ogledne pjesme besplatne su bez pretplate. Pretplata se obnavlja svaki mjesec dok je ne otkažeš. Možeš je otkazati kad god želiš, u postavkama svog računa u trgovini App Store.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti (na engleskom): https://about.mercurypitch.com/privacy/
Uvjeti korištenja (na engleskom): https://about.mercurypitch.com/terms/
```

Count: 3690 of 4000 characters (3759 bytes). With each line break counted as two: 3728.

### Keywords (limit 100 bytes)

```
vježba,vokal,glas,upjevavanje,raspon,tekst,ritam,intonacija,ukloni,matrica,interval,nota,akord,ton
```

Count: 99 of 100 bytes (98 characters).

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes).

### Short description (limit 80)

```
Gledaj visinu svog tona dok pjevaš. Vježbaj sluh. Pjevaj karaoke uz tekst.
```

Count: 74 of 80 characters (76 bytes).

### Full description (limit 4000)

```
Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, otpjevaj ton i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš. Govori engleski, s titlovima na hrvatskom.

Tvoj glas ostaje na tvom uređaju, gdje ga aplikacija sluša i mjeri.

Soba Pjevanje
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Spremi je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Dugi ton: drži jedan ton i ispuni fenjer svjetlom.
Jeka: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Upjevavanje: pet stanica, oko četiri minute, zatim pjesma.
Vibracija usana: pusti usne da vibriraju preko tri vala i osvijetli zaljev.
Sirene ng: na „ng” klizi glasom za kvintu gore pa natrag i osvijetli most.
Domaći ton, Prvi ton, Skok i Dvoglasje: vježbe za sluh koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Sitne razlike, Funkcija, Melodija, Boja zvuka, Ritam i Pjesme. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče ukorak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni vokal kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glas blizanac: poznati glas s rasponom poput tvog.

Napredak
Stranica Napredak prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći uređaj i na web. Spremljene izvedbe ostaju na uređaju na kojem su spremljene.

Zajedno
Prijavi se i uđi u ligu: tko tjedan završi pri vrhu tablice, prelazi u višu. Legend je jedna melodija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch Cloud
Cloud je neobavezna mjesečna pretplata. Donosi tvoje pjesme u sobu Karaoke: odaberi datoteku (MP3, M4A, WAV ili FLAC, do 12 minuta), naši poslužitelji uklanjaju vokal, a pjesma se sprema na tvoj uređaj i svira bez interneta. Dobivaš 20 pjesama mjesečno, a neiskorištene se prenose, najviše 50. Cloud otvara i svaku sobu koju vodi Merc, koliko god puta želiš. Bez pretplate Cloud svaku takvu sobu možeš prvo isprobati. Soba Pjevanje, vježbe u sobi Ear Lab i ogledne pjesme besplatne su bez pretplate. Pretplata se obnavlja svaki mjesec dok je ne otkažeš. Možeš je otkazati kad god želiš, u trgovini Google Play.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti (na engleskom): https://about.mercurypitch.com/privacy/
Uvjeti korištenja (na engleskom): https://about.mercurypitch.com/terms/
```

Count: 3569 of 4000 characters (3640 bytes). With each line break counted as two: 3607.

## 3. Without Cloud: the fallback

### App Store description, without Cloud (limit 4000)

```
Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, otpjevaj ton i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš. Govori engleski, s titlovima na hrvatskom.

Tvoj glas ostaje na tvom iPhoneu, gdje ga aplikacija sluša i mjeri.

Soba Pjevanje
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Spremi je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Dugi ton: drži jedan ton i ispuni fenjer svjetlom.
Jeka: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Upjevavanje: pet stanica, oko četiri minute, zatim pjesma.
Vibracija usana: pusti usne da vibriraju preko tri vala i osvijetli zaljev.
Sirene ng: na „ng” klizi glasom za kvintu gore pa natrag i osvijetli most.
Domaći ton, Prvi ton, Skok i Dvoglasje: vježbe za sluh koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Sitne razlike, Funkcija, Melodija, Boja zvuka, Ritam i Pjesme. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče ukorak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni vokal kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru. Zrcali iPhone na televizor i odaberi što televizor prikazuje: pozornicu, tekst ili tvoj iPhone.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glas blizanac: poznati glas s rasponom poput tvog.

Napredak
Stranica Napredak prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći telefon i na web. Spremljene izvedbe ostaju na telefonu na kojem su spremljene.

Zajedno
Prijavi se i uđi u ligu: tko tjedan završi pri vrhu tablice, prelazi u višu. Legend je jedna melodija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti (na engleskom): https://about.mercurypitch.com/privacy/
Uvjeti korištenja (na engleskom): https://about.mercurypitch.com/terms/
```

Count: 3035 of 4000 characters (3085 bytes). With each line break counted as two: 3070.

### App Store keywords, without Cloud (limit 100 bytes)

```
vježba,vokal,glas,upjevavanje,raspon,tekst,ritam,intonacija,interval,nota,akord,ton,melodija,pjesma
```

Count: 100 of 100 bytes (99 characters).

### Play full description, without Cloud (limit 4000)

```
Mercury Pitch je mjesto za vježbanje pjevanja. Odaberi sobu, otpjevaj ton i gledaj što tvoj glas radi. Merc, vodič, otpjeva frazu i sluša dok je ti ponavljaš. Govori engleski, s titlovima na hrvatskom.

Tvoj glas ostaje na tvom uređaju, gdje ga aplikacija sluša i mjeri.

Soba Pjevanje
Dok pjevaš, visina tvog tona crta se kao linija. Pjevaj slobodno ili učitaj melodiju i prati njezine note. Kad staneš, kartica izvedbe pokazuje koliko je pjevanje trajalo, koji je raspon tvoj glas dotaknuo i koliko se blizu držao nota, u centima. To je izvedba, a ne ocjena. Spremi je i sljedeća će se izvedba usporediti s njom.

Sobe koje vodi Merc
Devet vježbi, svaka u svojoj sobi.
Dugi ton: drži jedan ton i ispuni fenjer svjetlom.
Jeka: Merc otpjeva frazu. Ponovi je i upali zvijezde.
Upjevavanje: pet stanica, oko četiri minute, zatim pjesma.
Vibracija usana: pusti usne da vibriraju preko tri vala i osvijetli zaljev.
Sirene ng: na „ng” klizi glasom za kvintu gore pa natrag i osvijetli most.
Domaći ton, Prvi ton, Skok i Dvoglasje: vježbe za sluh koje pjevaš. Pronađi ton koji zvuči kao dom. Uđi na prvi ton pjesme. Otpjevaj skok koji Merc imenuje. Pjevaj tercu iznad njega.

Soba Ear Lab
Vježbe koje mjere tvoj sluh. Koji je ton viši? Koji je klik bio izvan ritma? Imenuj interval, akord, progresiju. Ponovi ritam kuckanjem. Vježbe su raspoređene na šest postaja: Sitne razlike, Funkcija, Melodija, Boja zvuka, Ritam i Pjesme. Visina tona očitava se u centima, a vrijeme u milisekundama. Radni stol zadaje tri kratke vježbe dnevno. Završi kalibraciju i tvoj sluh dobiva jedan broj od 0 do 1000: tvoj Mercury Index.

Soba Karaoke
Tri ogledne pjesme dolaze s aplikacijom i sviraju bez interneta. Tekst se pomiče ukorak s pjesmom. Uključi mikrofon i tvoj ton klizi po notama. Pomakni tonalitet da odgovara tvom glasu. Ostavi izvorni vokal kao tihi oslonac ili ga isključi. Izađi iz aplikacije, a pjesma svira dalje, s tekstom u malom prozoru.
Mercury Sing pronalazi pjesmu na popisu u sobi. Zapjevaj ili zapjevuši dio pjesme i ona kreće od tog mjesta.

Tvoj prvi ton
Nakon nove instalacije Merc traži jedan ton. Oko 20 sekundi pjevanja daje ti tvoj raspon, otisak glasa i glas blizanac: poznati glas s rasponom poput tvog.

Napredak
Stranica Napredak prikazuje tvoje vježbanje iz tjedna u tjedan, tvoj raspon i značke koje osvojiš. Prijavi se i napredak te prati na sljedeći uređaj i na web. Spremljene izvedbe ostaju na uređaju na kojem su spremljene.

Zajedno
Prijavi se i uđi u ligu: tko tjedan završi pri vrhu tablice, prelazi u višu. Legend je jedna melodija koju svi pjevaju u zapisanoj visini. Otpjevaj je za tablicu ili je vježbaj bez rangiranja.

Mercury Pitch je otvorenog koda, a kod se nalazi na github.com/mercurypitch/mercurypitch pod licencom GNU Affero General Public License.

Obavijest o privatnosti (na engleskom): https://about.mercurypitch.com/privacy/
Uvjeti korištenja (na engleskom): https://about.mercurypitch.com/terms/
```

Count: 2937 of 4000 characters (2989 bytes). With each line break counted as two: 2972.
