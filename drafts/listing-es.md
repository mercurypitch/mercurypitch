# Mercury Pitch: the store listing in Spanish (Spain, es-ES), for the release in Spanish

Each field is a block to paste as it is. Every count is made by a script from the block: characters are Python `len()`, bytes are UTF-8, and a line break counts as one.

## Notes for the owner

This is the text for the day the app itself is in Spanish. Until then December's text stands, with `La app está en inglés.`
on top. What changed from it, as the glossary asks (`docs/i18n/glossary-es.md`, section 10):

- The language line is gone.
- Rooms, exercises and stations have the names the app shows: `La sala de canto`, `Nota larga`, `Eco`, `Calentamiento`,
  `Trino labial`, `Sirenas ng`, `Nota casa`, `Primera nota`, `Salto`, `Armonía`; `Resolución`, `Función`, `Forma`, `Color`,
  `Ritmo`, `Canciones`.
- The voice twin is `voz gemela: una gran voz con un rango como el tuyo`.

Two additions of mine that the glossary does not ask for. Say so if you do not want them:

- **`Habla en inglés, con subtítulos en español.`** after the sentence that introduces Merc. He speaks English in every
  language, and a buyer should read that before the download rather than hear it after.
- **`(en inglés)`** on the two links, as in the app's own About screen: both pages are in English.

Piano and Guitar are still left out, as in English: `listing-piano-guitar.md` has the paragraph and the question.
The numbers are the app's own on main: 20 songs a month, up to 50, 12 minutes a file, nine exercises, three examples.

Decisions of 15 December, applied:

- **Subtitle B** is the one in the blocks, with the keyword field that goes with it. Subtitle A and its
  keyword fields are at the end of these notes, as the alternative.
- **Repository sentence** kept, marker deleted.
- **Legend** has no "The" and is never called weekly. Its "line" is `una sola melodía corta`.
- The with-Cloud blocks are the ones that ship. Section 3 is the fallback, with the same changes.

Address form and words chosen with care:

- Informal `tú` throughout.
- pitch is `tono`, the word music software uses for pitch in Spanish. key is `tonalidad`, so the two
  never meet. "Which tone is higher?" says `sonido`. The alternative for pitch is `afinación`, which
  reads as "how in tune you are".
- room is `sala`: `La sala de canto`, `La sala Ear Lab`, `La sala Karaoke`, `Las salas de Merc`.
- take is `toma`, take card `tarjeta de la toma`, score `puntuación`.
- Merc's nine exercises are `ejercicios`, the Ear Lab drills are `pruebas`, so they stay apart as in
  English.
- range is `rango`. Trained singers in Spain also say `tesitura`; `rango` is understood everywhere and
  is what people type (`rango vocal`).
- voiceprint `huella vocal`, voice twin `voz gemela`, badges `insignias`, league `liga`, ladder and
  rung `escalera` and `peldaño`, the board `la clasificación`.
- the bench is `el banco de trabajo`. `El banco` alone reads as "the bank".
- `cents` stays `cents`, as Spanish musicians write it.
- Cancel sentence: `en los ajustes de tu cuenta del App Store` and `en Google Play`, with `cancelar`,
  the verb both stores use.
- Link labels: `Aviso de privacidad (en inglés)`, `Términos de uso (en inglés)`. The license keeps its official English name.

What does not translate cleanly:

- "Ear training" is `entrenamiento auditivo`, and "Canto, entrenamiento auditivo, karaoke" is 38
  characters. Subtitle B says `oído musical` (musical ear), the phrase people search, and `entrenar`
  is in the keywords so that "entrenar oído" still matches. A version that keeps the verb but reads
  like a keyword list (no article): `Cantar, entrenar oído, karaoke` (30).
- "hum" has no exact Spanish verb. I used `tararea` (hum a tune).
- "feels like home" is `suena a casa`. "On a new install" is `con la app recién instalada`.

Tightened to fit:

- Two passes in December, rephrasing only, so that the App Store description still fits if a console
  counts each line break as two. Examples: `Al parar` for `Cuando paras`, `Ajusta la tonalidad a tu voz` for
  `Cambia la tonalidad para adaptarla a tu voz`, `tus canciones` for `tus propias canciones`. No
  fact, number, name or link went.
- The same wording is in the Play description and in both fallbacks.

Latin America:

- Chosen to work there too, at no cost: `teléfono` (not `móvil`), `televisor` (not `tele`), `app`,
  `sin conexión`, `fragmento`.
- Spain only: `ajustes` in the App Store cancel sentence (Apple says `configuración` in Latin
  America), and the present perfect in the Sing room (`has cantado`, `has abarcado`, `has estado`;
  Latin America would write `cantaste`, `abarcaste`, `estuviste`). For a Spanish (Mexico) listing I
  would change those two things and nothing else.

Keywords:

- With subtitle B, `karaoke`, `canto` and `musical` are in the subtitle and left the field. The four
  words that came in: `afinar`, `entrenar`, `tono`, `ritmo`.
- The Cloud words are `quitar` and `eliminar` (they read with `voz`: "quitar voz", "eliminar voz").
  Without Cloud they become `intervalo` and `nota`, as in English.
- Singulars, as the brief asks. People mostly type the plural `ejercicios`; if you prefer it, it fits
  (100 bytes with Cloud, 99 without).

The alternative, subtitle A ("Sing in tune. Train your ear."):

- Subtitle A: `Canta afinado, entrena tu oído` (30 of 30 characters, 31 bytes). The
  two-sentence form "Canta afinado. Entrena tu oído." is 31, so it takes a comma. Another that fits:
  "Afina tu voz. Entrena tu oído." (30).
- Keywords for A, with Cloud: `karaoke,cantar,canto,musical,aprender,voz,vocal,calentar,rango,letra,ejercicio,quitar,eliminar` (94 of 100 bytes).
- Keywords for A, without Cloud: `karaoke,cantar,canto,musical,aprender,voz,vocal,calentar,rango,letra,ejercicio,intervalo,nota` (93 of 100 bytes).
- The A fields are short of 100 on purpose: the swap to B (three words out, four in) had to fit.

## 1. App Store

### Name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Subtitle (limit 30)

```
Canto, oído musical, karaoke
```

Count: 28 of 30 characters (29 bytes). Option B. The same with or without Cloud.

### Promotional text (limit 170)

```
Tres salas: Canto, Ear Lab y Karaoke. Mira tu tono mientras cantas. Merc canta una frase y te escucha mientras la repites. Tu voz se queda en tu iPhone.
```

Count: 152 of 170 characters (152 bytes). The same with or without Cloud.

### Description (limit 4000)

```
Mercury Pitch es un lugar para practicar canto. Elige una sala, haz un sonido y mira lo que hace tu voz. Merc, el guía, canta una frase y te escucha mientras la repites. Habla en inglés, con subtítulos en español.

Tu voz se queda en tu iPhone, donde la app la escucha y la mide.

La sala de canto
Tu tono se dibuja como una línea mientras cantas. Canta libremente o carga una melodía y sigue sus notas. Al parar, una tarjeta de la toma muestra cuánto has cantado, el rango que has abarcado y lo cerca que has estado de las notas, en cents. Es una toma, no una puntuación. Guárdala y la siguiente se comparará con ella.

Las salas de Merc
Nueve ejercicios, cada uno en su propia sala.
Nota larga: mantén una nota y llena de luz el farol.
Eco: Merc canta una frase. Repítela cantando y enciende las estrellas.
Calentamiento: cinco paradas, unos cuatro minutos y luego una canción.
Trino labial: haz vibrar los labios sobre tres olas e ilumina la bahía.
Sirenas ng: tararea deslizando la voz, una quinta arriba y de vuelta, e ilumina el puente.
Nota casa, Primera nota, Salto y Armonía: entrenamiento auditivo que haces cantando. Encuentra la nota que suena a casa. Entra en la primera nota de una canción. Canta el salto que nombra Merc. Canta una tercera por encima de él.

La sala Ear Lab
Pruebas que miden tu oído. ¿Qué sonido es más agudo? ¿Qué clic iba a destiempo? Nombra el intervalo, el acorde, la progresión. Repite un ritmo tocando la pantalla. Las pruebas ocupan seis estaciones: Resolución, Función, Forma, Color, Ritmo y Canciones. El tono se mide en cents y el tiempo en milisegundos. El banco de trabajo te propone tres pruebas cortas al día. Termina una calibración y tu oído recibe un solo número de 0 a 1000: tu Mercury Index.

La sala Karaoke
La app incluye tres canciones de ejemplo que suenan sin conexión. La letra avanza al compás de la canción. Activa el micrófono y tu tono se mueve sobre las notas. Ajusta la tonalidad a tu voz. Deja la voz original como guía, a bajo volumen, o apágala. Sal de la app y la canción sigue, con la letra en una ventana pequeña. Duplica la pantalla de tu iPhone en un televisor y elige qué muestra: el escenario, la letra o tu iPhone.
Mercury Sing encuentra una canción en la lista de la sala. Canta o tararea un fragmento y suena desde ahí.

Tu primera nota
Con la app recién instalada, Merc te pide una nota. Unos 20 segundos cantando te dan tu rango, tu huella vocal y tu voz gemela: una gran voz con un rango como el tuyo.

Progreso
La página de progreso muestra tu práctica semana a semana, tu rango y las insignias que ganas. Inicia sesión y tu progreso te sigue a tu próximo teléfono y a la web. Las tomas guardadas se quedan en el teléfono que las guardó.

Juntos
Inicia sesión para unirte a una liga: una escalera semanal donde los mejores cantantes de cada peldaño suben. Legend es una sola melodía corta que todo el mundo canta en el tono en que está escrita. Cántala para la clasificación o practícala sin entrar en ella.

Mercury Pitch Cloud
Cloud es una suscripción mensual opcional. Lleva tus canciones a la sala Karaoke: elige un archivo (MP3, M4A, WAV o FLAC, hasta 12 minutos), nuestros servidores le quitan la voz y la canción se guarda en tu iPhone y suena sin conexión. Tienes 20 canciones al mes y las que no uses se acumulan, hasta 50. Cloud también abre todas las salas de Merc las veces que quieras. Sin Cloud, puedes probar primero cada sala de Merc. La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis, sin suscripción. La suscripción se renueva cada mes hasta que la canceles. Puedes cancelarla en cualquier momento en los ajustes de tu cuenta del App Store.

Mercury Pitch es de código abierto y su código está en github.com/mercurypitch/mercurypitch bajo la GNU Affero General Public License.

Aviso de privacidad (en inglés): https://about.mercurypitch.com/privacy/
Términos de uso (en inglés): https://about.mercurypitch.com/terms/
```

Count: 3953 of 4000 characters (4021 bytes). With each line break counted as two: 3991.

### Keywords (limit 100 bytes)

```
cantar,aprender,entrenar,afinar,voz,vocal,calentar,rango,letra,ejercicio,tono,ritmo,quitar,eliminar
```

Count: 99 of 100 bytes (99 characters). The four words that came in with subtitle B are `afinar`, `entrenar`, `tono` and `ritmo`. The Cloud keywords are the last two, `quitar` and `eliminar`.

## 2. Google Play

### App name (limit 30)

```
Mercury Pitch
```

Count: 13 of 30 characters (13 bytes). Unchanged.

### Short description (limit 80)

```
Mira tu tono mientras cantas. Entrena tu oído. Canta karaoke con la letra.
```

Count: 74 of 80 characters (75 bytes). The same with or without Cloud.

### Full description (limit 4000)

```
Mercury Pitch es un lugar para practicar canto. Elige una sala, haz un sonido y mira lo que hace tu voz. Merc, el guía, canta una frase y te escucha mientras la repites. Habla en inglés, con subtítulos en español.

Tu voz se queda en tu dispositivo, donde la app la escucha y la mide.

La sala de canto
Tu tono se dibuja como una línea mientras cantas. Canta libremente o carga una melodía y sigue sus notas. Al parar, una tarjeta de la toma muestra cuánto has cantado, el rango que has abarcado y lo cerca que has estado de las notas, en cents. Es una toma, no una puntuación. Guárdala y la siguiente se comparará con ella.

Las salas de Merc
Nueve ejercicios, cada uno en su propia sala.
Nota larga: mantén una nota y llena de luz el farol.
Eco: Merc canta una frase. Repítela cantando y enciende las estrellas.
Calentamiento: cinco paradas, unos cuatro minutos y luego una canción.
Trino labial: haz vibrar los labios sobre tres olas e ilumina la bahía.
Sirenas ng: tararea deslizando la voz, una quinta arriba y de vuelta, e ilumina el puente.
Nota casa, Primera nota, Salto y Armonía: entrenamiento auditivo que haces cantando. Encuentra la nota que suena a casa. Entra en la primera nota de una canción. Canta el salto que nombra Merc. Canta una tercera por encima de él.

La sala Ear Lab
Pruebas que miden tu oído. ¿Qué sonido es más agudo? ¿Qué clic iba a destiempo? Nombra el intervalo, el acorde, la progresión. Repite un ritmo tocando la pantalla. Las pruebas ocupan seis estaciones: Resolución, Función, Forma, Color, Ritmo y Canciones. El tono se mide en cents y el tiempo en milisegundos. El banco de trabajo te propone tres pruebas cortas al día. Termina una calibración y tu oído recibe un solo número de 0 a 1000: tu Mercury Index.

La sala Karaoke
La app incluye tres canciones de ejemplo que suenan sin conexión. La letra avanza al compás de la canción. Activa el micrófono y tu tono se mueve sobre las notas. Ajusta la tonalidad a tu voz. Deja la voz original como guía, a bajo volumen, o apágala. Sal de la app y la canción sigue, con la letra en una ventana pequeña.
Mercury Sing encuentra una canción en la lista de la sala. Canta o tararea un fragmento y suena desde ahí.

Tu primera nota
Con la app recién instalada, Merc te pide una nota. Unos 20 segundos cantando te dan tu rango, tu huella vocal y tu voz gemela: una gran voz con un rango como el tuyo.

Progreso
La página de progreso muestra tu práctica semana a semana, tu rango y las insignias que ganas. Inicia sesión y tu progreso te sigue a tu próximo dispositivo y a la web. Las tomas guardadas se quedan en el dispositivo que las guardó.

Juntos
Inicia sesión para unirte a una liga: una escalera semanal donde los mejores cantantes de cada peldaño suben. Legend es una sola melodía corta que todo el mundo canta en el tono en que está escrita. Cántala para la clasificación o practícala sin entrar en ella.

Mercury Pitch Cloud
Cloud es una suscripción mensual opcional. Lleva tus canciones a la sala Karaoke: elige un archivo (MP3, M4A, WAV o FLAC, hasta 12 minutos), nuestros servidores le quitan la voz y la canción se guarda en tu dispositivo y suena sin conexión. Tienes 20 canciones al mes y las que no uses se acumulan, hasta 50. Cloud también abre todas las salas de Merc las veces que quieras. Sin Cloud, puedes probar primero cada sala de Merc. La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis, sin suscripción. La suscripción se renueva cada mes hasta que la canceles. Puedes cancelarla en cualquier momento en Google Play.

Mercury Pitch es de código abierto y su código está en github.com/mercurypitch/mercurypitch bajo la GNU Affero General Public License.

Aviso de privacidad (en inglés): https://about.mercurypitch.com/privacy/
Términos de uso (en inglés): https://about.mercurypitch.com/terms/
```

Count: 3836 of 4000 characters (3901 bytes). With each line break counted as two: 3874.

## 3. Without Cloud: the fields that change

The fallback. Each description is the text above with the "Mercury Pitch Cloud" block taken out and nothing else touched.

### App Store description, without Cloud (limit 4000)

```
Mercury Pitch es un lugar para practicar canto. Elige una sala, haz un sonido y mira lo que hace tu voz. Merc, el guía, canta una frase y te escucha mientras la repites. Habla en inglés, con subtítulos en español.

Tu voz se queda en tu iPhone, donde la app la escucha y la mide.

La sala de canto
Tu tono se dibuja como una línea mientras cantas. Canta libremente o carga una melodía y sigue sus notas. Al parar, una tarjeta de la toma muestra cuánto has cantado, el rango que has abarcado y lo cerca que has estado de las notas, en cents. Es una toma, no una puntuación. Guárdala y la siguiente se comparará con ella.

Las salas de Merc
Nueve ejercicios, cada uno en su propia sala.
Nota larga: mantén una nota y llena de luz el farol.
Eco: Merc canta una frase. Repítela cantando y enciende las estrellas.
Calentamiento: cinco paradas, unos cuatro minutos y luego una canción.
Trino labial: haz vibrar los labios sobre tres olas e ilumina la bahía.
Sirenas ng: tararea deslizando la voz, una quinta arriba y de vuelta, e ilumina el puente.
Nota casa, Primera nota, Salto y Armonía: entrenamiento auditivo que haces cantando. Encuentra la nota que suena a casa. Entra en la primera nota de una canción. Canta el salto que nombra Merc. Canta una tercera por encima de él.

La sala Ear Lab
Pruebas que miden tu oído. ¿Qué sonido es más agudo? ¿Qué clic iba a destiempo? Nombra el intervalo, el acorde, la progresión. Repite un ritmo tocando la pantalla. Las pruebas ocupan seis estaciones: Resolución, Función, Forma, Color, Ritmo y Canciones. El tono se mide en cents y el tiempo en milisegundos. El banco de trabajo te propone tres pruebas cortas al día. Termina una calibración y tu oído recibe un solo número de 0 a 1000: tu Mercury Index.

La sala Karaoke
La app incluye tres canciones de ejemplo que suenan sin conexión. La letra avanza al compás de la canción. Activa el micrófono y tu tono se mueve sobre las notas. Ajusta la tonalidad a tu voz. Deja la voz original como guía, a bajo volumen, o apágala. Sal de la app y la canción sigue, con la letra en una ventana pequeña. Duplica la pantalla de tu iPhone en un televisor y elige qué muestra: el escenario, la letra o tu iPhone.
Mercury Sing encuentra una canción en la lista de la sala. Canta o tararea un fragmento y suena desde ahí.

Tu primera nota
Con la app recién instalada, Merc te pide una nota. Unos 20 segundos cantando te dan tu rango, tu huella vocal y tu voz gemela: una gran voz con un rango como el tuyo.

Progreso
La página de progreso muestra tu práctica semana a semana, tu rango y las insignias que ganas. Inicia sesión y tu progreso te sigue a tu próximo teléfono y a la web. Las tomas guardadas se quedan en el teléfono que las guardó.

Juntos
Inicia sesión para unirte a una liga: una escalera semanal donde los mejores cantantes de cada peldaño suben. Legend es una sola melodía corta que todo el mundo canta en el tono en que está escrita. Cántala para la clasificación o practícala sin entrar en ella.

Mercury Pitch es de código abierto y su código está en github.com/mercurypitch/mercurypitch bajo la GNU Affero General Public License.

Aviso de privacidad (en inglés): https://about.mercurypitch.com/privacy/
Términos de uso (en inglés): https://about.mercurypitch.com/terms/
```

Count: 3265 of 4000 characters (3327 bytes). With each line break counted as two: 3300.

### App Store keywords, without Cloud (limit 100 bytes)

```
cantar,aprender,entrenar,afinar,voz,vocal,calentar,rango,letra,ejercicio,tono,ritmo,intervalo,nota
```

Count: 98 of 100 bytes (98 characters). `quitar` and `eliminar` are out; `intervalo` and `nota` take their place. The four words that came in with subtitle B are the same: `afinar`, `entrenar`, `tono`, `ritmo`.

### Play full description, without Cloud (limit 4000)

```
Mercury Pitch es un lugar para practicar canto. Elige una sala, haz un sonido y mira lo que hace tu voz. Merc, el guía, canta una frase y te escucha mientras la repites. Habla en inglés, con subtítulos en español.

Tu voz se queda en tu dispositivo, donde la app la escucha y la mide.

La sala de canto
Tu tono se dibuja como una línea mientras cantas. Canta libremente o carga una melodía y sigue sus notas. Al parar, una tarjeta de la toma muestra cuánto has cantado, el rango que has abarcado y lo cerca que has estado de las notas, en cents. Es una toma, no una puntuación. Guárdala y la siguiente se comparará con ella.

Las salas de Merc
Nueve ejercicios, cada uno en su propia sala.
Nota larga: mantén una nota y llena de luz el farol.
Eco: Merc canta una frase. Repítela cantando y enciende las estrellas.
Calentamiento: cinco paradas, unos cuatro minutos y luego una canción.
Trino labial: haz vibrar los labios sobre tres olas e ilumina la bahía.
Sirenas ng: tararea deslizando la voz, una quinta arriba y de vuelta, e ilumina el puente.
Nota casa, Primera nota, Salto y Armonía: entrenamiento auditivo que haces cantando. Encuentra la nota que suena a casa. Entra en la primera nota de una canción. Canta el salto que nombra Merc. Canta una tercera por encima de él.

La sala Ear Lab
Pruebas que miden tu oído. ¿Qué sonido es más agudo? ¿Qué clic iba a destiempo? Nombra el intervalo, el acorde, la progresión. Repite un ritmo tocando la pantalla. Las pruebas ocupan seis estaciones: Resolución, Función, Forma, Color, Ritmo y Canciones. El tono se mide en cents y el tiempo en milisegundos. El banco de trabajo te propone tres pruebas cortas al día. Termina una calibración y tu oído recibe un solo número de 0 a 1000: tu Mercury Index.

La sala Karaoke
La app incluye tres canciones de ejemplo que suenan sin conexión. La letra avanza al compás de la canción. Activa el micrófono y tu tono se mueve sobre las notas. Ajusta la tonalidad a tu voz. Deja la voz original como guía, a bajo volumen, o apágala. Sal de la app y la canción sigue, con la letra en una ventana pequeña.
Mercury Sing encuentra una canción en la lista de la sala. Canta o tararea un fragmento y suena desde ahí.

Tu primera nota
Con la app recién instalada, Merc te pide una nota. Unos 20 segundos cantando te dan tu rango, tu huella vocal y tu voz gemela: una gran voz con un rango como el tuyo.

Progreso
La página de progreso muestra tu práctica semana a semana, tu rango y las insignias que ganas. Inicia sesión y tu progreso te sigue a tu próximo dispositivo y a la web. Las tomas guardadas se quedan en el dispositivo que las guardó.

Juntos
Inicia sesión para unirte a una liga: una escalera semanal donde los mejores cantantes de cada peldaño suben. Legend es una sola melodía corta que todo el mundo canta en el tono en que está escrita. Cántala para la clasificación o practícala sin entrar en ella.

Mercury Pitch es de código abierto y su código está en github.com/mercurypitch/mercurypitch bajo la GNU Affero General Public License.

Aviso de privacidad (en inglés): https://about.mercurypitch.com/privacy/
Términos de uso (en inglés): https://about.mercurypitch.com/terms/
```

Count: 3170 of 4000 characters (3229 bytes). With each line break counted as two: 3205.
