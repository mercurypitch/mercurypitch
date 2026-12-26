# Mercury Pitch: the German store listing (de-DE), for the release in German

Each field is a block to paste as it is.

Every count is made by a script from the blocks, never by eye: characters are Python `len()`, bytes are
UTF-8, and a line break counts as one. The limits are in characters, except the keywords, which are in bytes.

The owner's decisions of 15 December are applied: subtitle B with its keyword field, the repository sentence
kept, Cloud in 1.0 (section 3 is the fallback), and Legend without "The". No block has a marker left in it.

## Notes for the owner

This is the text for the day the app itself is in German. Until then December's text stands, with
`Die App ist auf Englisch.` on top. What changed from it, as the glossary asks (`docs/i18n/glossary-de.md`,
section 10):

- The language line is gone.
- Exercises and stations have the names the app shows: `Langer Ton`, `Echo`, `Einsingen`, `Lippentriller`,
  `Ng-Sirenen`, `Zuhause-Ton`, `Erster Ton`, `Sprung`, `Harmonie`; `Feingehör`, `Funktion`, `Melodie`,
  `Klangfarbe`, `Rhythmus`, `Songs`. The promotional text says `Singen` for the first tab, as the app does.
- The voice twin is `eine berühmte Stimme mit ähnlichem Umfang`: no gender to pick.

Three changes of mine that the glossary does not ask for. Say so if you do not want them:

- **`Er spricht Englisch, mit deutschen Untertiteln.`** after the sentence that introduces Merc. He speaks
  English in every language, and a buyer should read that before the download rather than hear it after.
- **`(Englisch)`** on the two links, as in the app's own About screen: both pages are in English.
- "make a sound" is `sing einen Ton` now, not `gib einen Ton von dir`. It is shorter, which makes room for the
  two above, and it is how a German would say it.

Piano and Guitar are left out, as in English: the store build does not open them (#1716).
The numbers are the app's own on main: 20 songs a month, up to 50, 12 minutes a file, nine exercises, three
examples.

- **Address.** Informal "du" throughout, lowercase, as German store copy has it.
- **Rooms** are written the German way, the name plus a German noun with a hyphen: "Der Sing-Raum", "Der Karaoke-Raum", "jeder Merc-Raum". "Das Ear Lab" stands as it is. Legend takes
  no article: "Bei Legend singen alle dieselbe kurze Melodie in der notierten Tonhöhe", so no German "die"
  sits on an English name. Its line is "eine kurze Melodie", not "Zeile", which would read as a line of
  lyrics. Legend is never called weekly; only the league's ladder is ("wöchentliche Leiter").
- **Words chosen with care** (the alternative is in square brackets).
  - take: "Durchgang", a pass. Not "Aufnahme": that means an audio recording, and the Sing room records
    none. [the loanword "Take", which German musicians use]
  - take card: "eine Karte". The next sentence names the "Durchgang".
  - "not a score": "keine Bewertung". The short word "Note" also means a musical note.
  - voiceprint: "Stimmabdruck", the literal word, with the same biometric ring as the English.
    [softer: "Stimmprofil"]
  - voice twin: "Stimmzwilling", "eine berühmte Stimme", as the app says it.
  - range: "Stimmumfang" for yours, "Tonumfang" for what one take covered.
  - the guide: "dein Begleiter". ["dein Guide"]
  - exercises and drills are both "Übungen". German has no second plain word.
  - the bench: "die Werkbank". The board: "Bestenliste", the word Game Center uses in German. Without
    ranking: "einfach für dich", since the board stands right before it. Not "ohne Wertung": a practice
    take is scored, it only stands on no board. In the app it is "Ohne Bestenliste".
  - the vocals of a song: "Gesang" ("Originalgesang", "entfernen den Gesang"), so "Stimme" is always your
    own voice. Lyrics: "Songtext", then "Text".
  - phone: "Handy" in the App Store text, "Gerät" on Play.
  - "try each Merc room first": "zunächst ausprobieren". Not "erst einmal", which can be read as "once".
  - Privacy Notice: "Datenschutzhinweise". ["Datenschutzerklärung"] Terms of Use: "Nutzungsbedingungen".
  - the cancel sentence: "in den Accounteinstellungen im App Store", which is Apple's German wording, and
    "bei Google Play".
- **What does not translate cleanly.** "Light the stars, the bay, the bridge" became "lass ... leuchten".
  "Ear training that you sing" became "gesungene Gehörbildung". "Come with the app" became "sind dabei".
  "It plays from there" became "er startet dort".
- **Tightened to fit** in December: a straight translation ran to 4179 characters, and the App Store
  description has to fit 4000 where a console counts each line break as two. No fact or number went. The shorter phrasings: "hört dir beim Nachsingen zu" (listens while you sing it
  back); "die Dauer, den Tonumfang und wie genau du die Töne gehalten hast" (how long you sang, the range
  you touched and how close you held the notes); "der nächste" (your next take); "Nach einer Kalibrierung"
  (finish a calibration and); "deine Abzeichen" (the badges you earn); "mit ähnlichem Umfang" (a range like
  yours); "Pass die Tonart an deine Stimme an" (move the key to suit your voice); "samt Text" (with the
  lyrics); "folgt dir aufs nächste Handy" (follows you to your next phone); "Ungenutzte bleiben dir
  erhalten" (unused songs carry over); "jeden zunächst ausprobieren" (try each Merc room first); "Das geht
  jederzeit in ..." (you can cancel any time in ...). The promotional text says "hört beim Nachsingen zu" to
  stay under 170 in bytes as well.
- **Regions.** One German text serves Germany, Austria and Switzerland: "Handy", "Abo" and "kündigen" are
  used in all three. Swiss spelling writes "ss" for "ß"; I kept "ß". The Latin America and Canada question
  does not apply to German.
- **Keywords.** Words a singer in Germany types: "singen lernen" (the subtitle's "Singen" plus "lernen"),
  "gesangsunterricht", "gesang", "stimme", "vocal coach", "gehör", "lyrics". With Cloud, `entfernen` and
  `remover` say "take the vocals out" (they read with "gesang", "stimme" and "vocal"). Without Cloud they
  give way to `einsingen` (warm-up) and `übung`. The four words added for subtitle B are `gehör`, `coach`,
  `ton` and `lied`; `karaoke` and `gehörbildung` left the field because the subtitle has them, and
  "singen" was never in it. `gesangsunterricht` (singing lessons) costs 17 bytes; if you would sooner
  have two shorter words, `noten` and `harmonie` fit in its place.
- **Subtitle A, the alternative not chosen.**
  - Subtitle: `Sauber singen. Gehör schulen.` (29 of 30 characters, 30 bytes). It is the infinitive, the usual
    German form for a tagline; the du-form "Sing sauber. Schule dein Gehör." is 31.
  - Its keywords with Cloud (100 of 100 bytes): `karaoke,gesang,lernen,stimme,vocal,gehörbildung,gesangsunterricht,training,lyrics,entfernen,remover`
  - Its keywords without Cloud (99 of 100 bytes): `karaoke,gesang,lernen,stimme,vocal,gehörbildung,gesangsunterricht,training,lyrics,einsingen,übung`

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Subtitle (limit 30)

```
Singen, Gehörbildung, Karaoke
```

Count: 29 of 30 characters (30 bytes). Option B, for "Singing, ear training, karaoke". The same with or without Cloud.

### Promotional text (limit 170)

```
Drei Räume: Singen, Ear Lab und Karaoke. Sieh deine Tonhöhe beim Singen. Merc singt eine Phrase vor und hört beim Nachsingen zu. Deine Stimme bleibt auf deinem iPhone.
```

Count: 167 of 170 characters (170 bytes). The same with or without Cloud.

### Description (limit 4000)

The Cloud paragraph is the block headed "Mercury Pitch Cloud". Nothing else in the text names Cloud, a
subscription or a song of your own.

```
Mercury Pitch ist ein Ort, an dem du Singen übst. Wähle einen Raum, sing einen Ton und sieh, was deine Stimme tut. Merc, dein Begleiter, singt eine Phrase vor und hört dir beim Nachsingen zu. Er spricht Englisch, mit deutschen Untertiteln.

Deine Stimme bleibt auf deinem iPhone, wo die App zuhört und sie misst.

Der Sing-Raum
Deine Tonhöhe erscheint beim Singen als Linie. Sing frei oder lade eine Melodie und folge ihren Noten. Hörst du auf, zeigt eine Karte die Dauer, den Tonumfang und wie genau du die Töne gehalten hast, in Cent. Das ist ein Durchgang, keine Bewertung. Behalte ihn, und der nächste wird daran gemessen.

Mercs Räume
Neun Übungen, jede im eigenen Raum.
Langer Ton: Halte einen Ton und fülle die Laterne mit Licht.
Echo: Merc singt eine Phrase vor. Sing sie nach und lass die Sterne leuchten.
Einsingen: fünf Stopps, etwa vier Minuten, dann ein Song.
Lippentriller: Lass deine Lippen über drei Wellen flattern und die Bucht leuchten.
Ng-Sirenen: Summ gleitend eine Quinte hinauf und zurück und lass die Brücke leuchten.
Zuhause-Ton, Erster Ton, Sprung und Harmonie: gesungene Gehörbildung. Finde den Ton, der sich nach Zuhause anfühlt. Setz auf dem ersten Ton des Gesangs ein. Sing den Sprung, den Merc nennt. Sing eine Terz über ihm.

Das Ear Lab
Übungen, die dein Gehör messen. Welcher Ton ist höher? Welcher Klick lag daneben? Benenne das Intervall, den Akkord, die Akkordfolge. Tippe einen Rhythmus nach. Die Übungen gehören zu sechs Stationen: Feingehör, Funktion, Melodie, Klangfarbe, Rhythmus und Songs. Tonhöhe wird in Cent gemessen, Zeit in Millisekunden. Die Werkbank stellt dir täglich drei kurze Übungen. Nach einer Kalibrierung bekommt dein Gehör eine Zahl von 0 bis 1000: deinen Mercury Index.

Der Karaoke-Raum
Drei Beispielsongs sind dabei und laufen offline. Der Songtext läuft im Takt mit. Schalte das Mikrofon ein, und deine Tonhöhe erscheint über den Noten. Pass die Tonart an deine Stimme an. Behalte den Originalgesang leise als Orientierung oder schalte ihn aus. Verlässt du die App, läuft der Song weiter, samt Text in einem kleinen Fenster. Spiegle dein iPhone auf einen Fernseher und wähle, was er zeigt: die Bühne, den Text oder dein iPhone.
Mercury Sing findet einen Song in der Liste des Raums. Sing oder summ ein Stück davon, und er startet dort.

Dein erster Ton
Nach einer Neuinstallation bittet dich Merc um einen Ton. Etwa 20 Sekunden Singen ergeben deinen Stimmumfang, deinen Stimmabdruck und deinen Stimmzwilling: eine berühmte Stimme mit ähnlichem Umfang.

Fortschritt
Die Fortschrittsseite zeigt deinen Stimmumfang, deine Abzeichen und wie du Woche für Woche übst. Melde dich an, und dein Fortschritt folgt dir aufs nächste Handy und ins Web. Behaltene Durchgänge und Aufnahmen bleiben auf dem Handy, das sie behalten hat.

Gemeinsam
Melde dich an und tritt einer Liga bei: Auf dieser wöchentlichen Leiter steigen die Besten jeder Sprosse auf. Bei Legend singen alle dieselbe kurze Melodie in der notierten Tonhöhe. Sing sie für die Bestenliste oder übe sie einfach für dich.

Mercury Pitch Cloud
Cloud ist ein optionales Monatsabo. Es bringt deine eigenen Songs in den Karaoke-Raum: Wähle eine Datei (MP3, M4A, WAV oder FLAC, bis zu 12 Minuten), unsere Server entfernen den Gesang, und der Song wird auf deinem iPhone gespeichert und läuft offline. Du bekommst 20 Songs im Monat. Ungenutzte bleiben dir erhalten, bis zu 50. Cloud öffnet auch jeden Merc-Raum, so oft du willst. Ohne Cloud kannst du jeden zunächst ausprobieren. Der Sing-Raum, die Übungen im Ear Lab und die Beispielsongs sind ohne Abo kostenlos. Das Abo verlängert sich monatlich, bis du kündigst. Das geht jederzeit in den Accounteinstellungen im App Store.

Mercury Pitch ist Open Source, der Code liegt auf github.com/mercurypitch/mercurypitch unter der GNU Affero General Public License.

Datenschutzhinweise (Englisch): https://about.mercurypitch.com/privacy/
Nutzungsbedingungen (Englisch): https://about.mercurypitch.com/terms/
```

Count: 3961 of 4000 characters (4015 bytes). With each line break counted as two: 3999.

### Keywords (limit 100 bytes)

```
gesang,lernen,stimme,vocal,gesangsunterricht,training,lyrics,entfernen,remover,gehör,coach,ton,lied
```

Count: 100 of 100 bytes (99 characters). The field that goes with subtitle B. The Cloud keywords are `entfernen` and `remover`. The four words added for B are the last four. No word of the name or the subtitle is in the field.

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Short description (limit 80)

```
Sieh deine Tonhöhe beim Singen. Schule dein Gehör. Sing Karaoke mit Songtext.
```

Count: 77 of 80 characters (79 bytes). The same with or without Cloud.

### Full description (limit 4000)

The App Store text with three changes: "Gerät" for "iPhone" and "Handy", no TV sentence (the TV chooser is
on the iPhone only), and Google Play named where the subscription is cancelled.

```
Mercury Pitch ist ein Ort, an dem du Singen übst. Wähle einen Raum, sing einen Ton und sieh, was deine Stimme tut. Merc, dein Begleiter, singt eine Phrase vor und hört dir beim Nachsingen zu. Er spricht Englisch, mit deutschen Untertiteln.

Deine Stimme bleibt auf deinem Gerät, wo die App zuhört und sie misst.

Der Sing-Raum
Deine Tonhöhe erscheint beim Singen als Linie. Sing frei oder lade eine Melodie und folge ihren Noten. Hörst du auf, zeigt eine Karte die Dauer, den Tonumfang und wie genau du die Töne gehalten hast, in Cent. Das ist ein Durchgang, keine Bewertung. Behalte ihn, und der nächste wird daran gemessen.

Mercs Räume
Neun Übungen, jede im eigenen Raum.
Langer Ton: Halte einen Ton und fülle die Laterne mit Licht.
Echo: Merc singt eine Phrase vor. Sing sie nach und lass die Sterne leuchten.
Einsingen: fünf Stopps, etwa vier Minuten, dann ein Song.
Lippentriller: Lass deine Lippen über drei Wellen flattern und die Bucht leuchten.
Ng-Sirenen: Summ gleitend eine Quinte hinauf und zurück und lass die Brücke leuchten.
Zuhause-Ton, Erster Ton, Sprung und Harmonie: gesungene Gehörbildung. Finde den Ton, der sich nach Zuhause anfühlt. Setz auf dem ersten Ton des Gesangs ein. Sing den Sprung, den Merc nennt. Sing eine Terz über ihm.

Das Ear Lab
Übungen, die dein Gehör messen. Welcher Ton ist höher? Welcher Klick lag daneben? Benenne das Intervall, den Akkord, die Akkordfolge. Tippe einen Rhythmus nach. Die Übungen gehören zu sechs Stationen: Feingehör, Funktion, Melodie, Klangfarbe, Rhythmus und Songs. Tonhöhe wird in Cent gemessen, Zeit in Millisekunden. Die Werkbank stellt dir täglich drei kurze Übungen. Nach einer Kalibrierung bekommt dein Gehör eine Zahl von 0 bis 1000: deinen Mercury Index.

Der Karaoke-Raum
Drei Beispielsongs sind dabei und laufen offline. Der Songtext läuft im Takt mit. Schalte das Mikrofon ein, und deine Tonhöhe erscheint über den Noten. Pass die Tonart an deine Stimme an. Behalte den Originalgesang leise als Orientierung oder schalte ihn aus. Verlässt du die App, läuft der Song weiter, samt Text in einem kleinen Fenster.
Mercury Sing findet einen Song in der Liste des Raums. Sing oder summ ein Stück davon, und er startet dort.

Dein erster Ton
Nach einer Neuinstallation bittet dich Merc um einen Ton. Etwa 20 Sekunden Singen ergeben deinen Stimmumfang, deinen Stimmabdruck und deinen Stimmzwilling: eine berühmte Stimme mit ähnlichem Umfang.

Fortschritt
Die Fortschrittsseite zeigt deinen Stimmumfang, deine Abzeichen und wie du Woche für Woche übst. Melde dich an, und dein Fortschritt folgt dir aufs nächste Gerät und ins Web. Behaltene Durchgänge und Aufnahmen bleiben auf dem Gerät, das sie behalten hat.

Gemeinsam
Melde dich an und tritt einer Liga bei: Auf dieser wöchentlichen Leiter steigen die Besten jeder Sprosse auf. Bei Legend singen alle dieselbe kurze Melodie in der notierten Tonhöhe. Sing sie für die Bestenliste oder übe sie einfach für dich.

Mercury Pitch Cloud
Cloud ist ein optionales Monatsabo. Es bringt deine eigenen Songs in den Karaoke-Raum: Wähle eine Datei (MP3, M4A, WAV oder FLAC, bis zu 12 Minuten), unsere Server entfernen den Gesang, und der Song wird auf deinem Gerät gespeichert und läuft offline. Du bekommst 20 Songs im Monat. Ungenutzte bleiben dir erhalten, bis zu 50. Cloud öffnet auch jeden Merc-Raum, so oft du willst. Ohne Cloud kannst du jeden zunächst ausprobieren. Der Sing-Raum, die Übungen im Ear Lab und die Beispielsongs sind ohne Abo kostenlos. Das Abo verlängert sich monatlich, bis du kündigst. Das geht jederzeit bei Google Play.

Mercury Pitch ist Open Source, der Code liegt auf github.com/mercurypitch/mercurypitch unter der GNU Affero General Public License.

Datenschutzhinweise (Englisch): https://about.mercurypitch.com/privacy/
Nutzungsbedingungen (Englisch): https://about.mercurypitch.com/terms/
```

Count: 3831 of 4000 characters (3887 bytes). With each line break counted as two: 3869.

## 3. Without Cloud: the fields that change

A fallback only: Cloud ships in 1.0, so the blocks above are the ones that ship. Three fields change: the
App Store description, the App Store keywords and the Play full description. Each description is the text
above with the "Mercury Pitch Cloud" block taken out and nothing else touched.

### App Store description, without Cloud (limit 4000)

```
Mercury Pitch ist ein Ort, an dem du Singen übst. Wähle einen Raum, sing einen Ton und sieh, was deine Stimme tut. Merc, dein Begleiter, singt eine Phrase vor und hört dir beim Nachsingen zu. Er spricht Englisch, mit deutschen Untertiteln.

Deine Stimme bleibt auf deinem iPhone, wo die App zuhört und sie misst.

Der Sing-Raum
Deine Tonhöhe erscheint beim Singen als Linie. Sing frei oder lade eine Melodie und folge ihren Noten. Hörst du auf, zeigt eine Karte die Dauer, den Tonumfang und wie genau du die Töne gehalten hast, in Cent. Das ist ein Durchgang, keine Bewertung. Behalte ihn, und der nächste wird daran gemessen.

Mercs Räume
Neun Übungen, jede im eigenen Raum.
Langer Ton: Halte einen Ton und fülle die Laterne mit Licht.
Echo: Merc singt eine Phrase vor. Sing sie nach und lass die Sterne leuchten.
Einsingen: fünf Stopps, etwa vier Minuten, dann ein Song.
Lippentriller: Lass deine Lippen über drei Wellen flattern und die Bucht leuchten.
Ng-Sirenen: Summ gleitend eine Quinte hinauf und zurück und lass die Brücke leuchten.
Zuhause-Ton, Erster Ton, Sprung und Harmonie: gesungene Gehörbildung. Finde den Ton, der sich nach Zuhause anfühlt. Setz auf dem ersten Ton des Gesangs ein. Sing den Sprung, den Merc nennt. Sing eine Terz über ihm.

Das Ear Lab
Übungen, die dein Gehör messen. Welcher Ton ist höher? Welcher Klick lag daneben? Benenne das Intervall, den Akkord, die Akkordfolge. Tippe einen Rhythmus nach. Die Übungen gehören zu sechs Stationen: Feingehör, Funktion, Melodie, Klangfarbe, Rhythmus und Songs. Tonhöhe wird in Cent gemessen, Zeit in Millisekunden. Die Werkbank stellt dir täglich drei kurze Übungen. Nach einer Kalibrierung bekommt dein Gehör eine Zahl von 0 bis 1000: deinen Mercury Index.

Der Karaoke-Raum
Drei Beispielsongs sind dabei und laufen offline. Der Songtext läuft im Takt mit. Schalte das Mikrofon ein, und deine Tonhöhe erscheint über den Noten. Pass die Tonart an deine Stimme an. Behalte den Originalgesang leise als Orientierung oder schalte ihn aus. Verlässt du die App, läuft der Song weiter, samt Text in einem kleinen Fenster. Spiegle dein iPhone auf einen Fernseher und wähle, was er zeigt: die Bühne, den Text oder dein iPhone.
Mercury Sing findet einen Song in der Liste des Raums. Sing oder summ ein Stück davon, und er startet dort.

Dein erster Ton
Nach einer Neuinstallation bittet dich Merc um einen Ton. Etwa 20 Sekunden Singen ergeben deinen Stimmumfang, deinen Stimmabdruck und deinen Stimmzwilling: eine berühmte Stimme mit ähnlichem Umfang.

Fortschritt
Die Fortschrittsseite zeigt deinen Stimmumfang, deine Abzeichen und wie du Woche für Woche übst. Melde dich an, und dein Fortschritt folgt dir aufs nächste Handy und ins Web. Behaltene Durchgänge und Aufnahmen bleiben auf dem Handy, das sie behalten hat.

Gemeinsam
Melde dich an und tritt einer Liga bei: Auf dieser wöchentlichen Leiter steigen die Besten jeder Sprosse auf. Bei Legend singen alle dieselbe kurze Melodie in der notierten Tonhöhe. Sing sie für die Bestenliste oder übe sie einfach für dich.

Mercury Pitch ist Open Source, der Code liegt auf github.com/mercurypitch/mercurypitch unter der GNU Affero General Public License.

Datenschutzhinweise (Englisch): https://about.mercurypitch.com/privacy/
Nutzungsbedingungen (Englisch): https://about.mercurypitch.com/terms/
```

Count: 3311 of 4000 characters (3358 bytes). With each line break counted as two: 3346.

### App Store keywords, without Cloud (limit 100 bytes)

```
gesang,lernen,stimme,vocal,gesangsunterricht,training,lyrics,einsingen,übung,gehör,coach,ton,lied
```

Count: 99 of 100 bytes (97 characters). `entfernen` and `remover` are out; `einsingen` and `übung` take their place.

### Play full description, without Cloud (limit 4000)

```
Mercury Pitch ist ein Ort, an dem du Singen übst. Wähle einen Raum, sing einen Ton und sieh, was deine Stimme tut. Merc, dein Begleiter, singt eine Phrase vor und hört dir beim Nachsingen zu. Er spricht Englisch, mit deutschen Untertiteln.

Deine Stimme bleibt auf deinem Gerät, wo die App zuhört und sie misst.

Der Sing-Raum
Deine Tonhöhe erscheint beim Singen als Linie. Sing frei oder lade eine Melodie und folge ihren Noten. Hörst du auf, zeigt eine Karte die Dauer, den Tonumfang und wie genau du die Töne gehalten hast, in Cent. Das ist ein Durchgang, keine Bewertung. Behalte ihn, und der nächste wird daran gemessen.

Mercs Räume
Neun Übungen, jede im eigenen Raum.
Langer Ton: Halte einen Ton und fülle die Laterne mit Licht.
Echo: Merc singt eine Phrase vor. Sing sie nach und lass die Sterne leuchten.
Einsingen: fünf Stopps, etwa vier Minuten, dann ein Song.
Lippentriller: Lass deine Lippen über drei Wellen flattern und die Bucht leuchten.
Ng-Sirenen: Summ gleitend eine Quinte hinauf und zurück und lass die Brücke leuchten.
Zuhause-Ton, Erster Ton, Sprung und Harmonie: gesungene Gehörbildung. Finde den Ton, der sich nach Zuhause anfühlt. Setz auf dem ersten Ton des Gesangs ein. Sing den Sprung, den Merc nennt. Sing eine Terz über ihm.

Das Ear Lab
Übungen, die dein Gehör messen. Welcher Ton ist höher? Welcher Klick lag daneben? Benenne das Intervall, den Akkord, die Akkordfolge. Tippe einen Rhythmus nach. Die Übungen gehören zu sechs Stationen: Feingehör, Funktion, Melodie, Klangfarbe, Rhythmus und Songs. Tonhöhe wird in Cent gemessen, Zeit in Millisekunden. Die Werkbank stellt dir täglich drei kurze Übungen. Nach einer Kalibrierung bekommt dein Gehör eine Zahl von 0 bis 1000: deinen Mercury Index.

Der Karaoke-Raum
Drei Beispielsongs sind dabei und laufen offline. Der Songtext läuft im Takt mit. Schalte das Mikrofon ein, und deine Tonhöhe erscheint über den Noten. Pass die Tonart an deine Stimme an. Behalte den Originalgesang leise als Orientierung oder schalte ihn aus. Verlässt du die App, läuft der Song weiter, samt Text in einem kleinen Fenster.
Mercury Sing findet einen Song in der Liste des Raums. Sing oder summ ein Stück davon, und er startet dort.

Dein erster Ton
Nach einer Neuinstallation bittet dich Merc um einen Ton. Etwa 20 Sekunden Singen ergeben deinen Stimmumfang, deinen Stimmabdruck und deinen Stimmzwilling: eine berühmte Stimme mit ähnlichem Umfang.

Fortschritt
Die Fortschrittsseite zeigt deinen Stimmumfang, deine Abzeichen und wie du Woche für Woche übst. Melde dich an, und dein Fortschritt folgt dir aufs nächste Gerät und ins Web. Behaltene Durchgänge und Aufnahmen bleiben auf dem Gerät, das sie behalten hat.

Gemeinsam
Melde dich an und tritt einer Liga bei: Auf dieser wöchentlichen Leiter steigen die Besten jeder Sprosse auf. Bei Legend singen alle dieselbe kurze Melodie in der notierten Tonhöhe. Sing sie für die Bestenliste oder übe sie einfach für dich.

Mercury Pitch ist Open Source, der Code liegt auf github.com/mercurypitch/mercurypitch unter der GNU Affero General Public License.

Datenschutzhinweise (Englisch): https://about.mercurypitch.com/privacy/
Nutzungsbedingungen (Englisch): https://about.mercurypitch.com/terms/
```

Count: 3207 of 4000 characters (3255 bytes). With each line break counted as two: 3242.
