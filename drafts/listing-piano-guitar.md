# Piano and Guitar in the store listing: yes or no?

**Not needed for now.** Since 24 December the store build leaves both rooms out (#1716), so the listing stays without them. Keep this for
the release that brings them back.

December's draft names three rooms, because the doors of Piano and Guitar still said "Coming soon" then. On main both doors
are open, in the store build too, and the alley says so: "Open tonight: Sing, Karaoke, Ear Lab, Piano and Guitar." A singer who
reads the listing would not learn that the app has them. These are the texts to add, in the two languages that are closest to
release. Nothing is changed in `listing-en.md` or `listing-es.md`; say yes and the paragraph goes into every description, in
front of "Your first note", and into the other four languages with it.

Recommended: **yes**, if both rooms stay open in the build that goes to the stores.

## The paragraph

### English

```
Piano and Guitar
In the Piano room the notes of a melody fall onto a keyboard. Play each one as it lands, or sing it. The Guitar room has a tuner, a fretboard to practice on and tabs: open a MIDI or Guitar Pro file and play each note as it reaches the line.
```

### Spanish

```
Piano y Guitarra
En la sala de piano, las notas de una melodía caen sobre un teclado: tócalas o cántalas cuando lleguen. La sala de guitarra tiene afinador, mástil y tablaturas: abre un archivo MIDI o de Guitar Pro y toca cada nota cuando llegue.
```

What it says is true on a phone today: the falling notes, the keys and the microphone in the Piano room
(`src/components/piano/piano-room.messages.ts`), the tuner, the neck, Guitar Pro and MIDI files in the Guitar room
(`src/components/guitar/guitar-room.messages.ts`, `guitar-modes.messages.ts`). It says nothing of a MIDI keyboard, which an
iPhone's web view cannot reach, nor of loading a file in the Piano room, which a phone held upright has no button for.

## How the descriptions grow

| Description | English | Spanish as it is | Spanish, shortened | Limit |
| --- | ---: | ---: | ---: | ---: |
| App Store | 3779 | 4201 | 3955 | 4000 |
| Google Play | 3666 | 4084 | 3874 | 4000 |
| App Store, without Cloud | 3152 | 3513 | 3281 | 4000 |
| Google Play, without Cloud | 3059 | 3418 | 3222 | 4000 |

Spanish does not fit as it is, so these sentences get shorter. No number and no link goes; one sentence does,
`Es una toma, no una puntuación.`

| Now | Shorter |
| --- | --- |
| `Es una toma, no una puntuación. Guárdala y la siguiente se comparará con ella.` | `Guárdala y la siguiente se comparará con ella.` |
| `Repite un ritmo tocando la pantalla. Las pruebas ocupan seis estaciones:` | `Repite un ritmo. Hay seis estaciones:` |
| `La app incluye tres canciones de ejemplo que suenan sin conexión. La letra avanza al compás de la canción.` | `Tres canciones de ejemplo suenan sin conexión, con la letra al compás.` |
| `Deja la voz original como guía, a bajo volumen, o apágala.` | `Deja la voz original baja, como guía, o apágala.` |
| `Mercury Sing encuentra una canción en la lista de la sala. Canta o tararea un fragmento y suena desde ahí.` | `Con Mercury Sing, canta o tararea un fragmento y la canción suena desde ahí.` |
| `Al parar, una tarjeta de la toma muestra` | `Al parar, la tarjeta muestra` |
| `Unos 20 segundos cantando te dan` | `Unos 20 segundos te dan` |
| `Inicia sesión para unirte a una liga: una escalera semanal donde los mejores cantantes de cada peldaño suben.` | `Inicia sesión y únete a una liga: una escalera semanal donde suben los mejores de cada peldaño.` |
| `Mercury Pitch es de código abierto y su código está en github.com/mercurypitch/mercurypitch bajo la GNU` | `Mercury Pitch es de código abierto: github.com/mercurypitch/mercurypitch, bajo la GNU` |
| `Duplica la pantalla de tu iPhone en un televisor y elige qué muestra: el escenario, la letra o tu iPhone.` | `En un televisor, elige qué se ve: el escenario, la letra o tu iPhone.` |
| `Puedes cancelarla en cualquier momento en` | `Cancélala cuando quieras en` |

## Promotional text (App Store, limit 170)

### English

```
Sing, Karaoke, the Ear Lab, Piano and Guitar. See your pitch as you sing. Merc sings a phrase and listens while you sing it back. Your voice stays on your iPhone.
```

Count: 162 of 170 characters.

### Spanish

```
Cinco salas: Canto, Karaoke, Ear Lab, Piano y Guitarra. Mira tu tono mientras cantas. Merc canta una frase y te escucha mientras la repites. Tu voz se queda en tu iPhone.
```

Count: 170 of 170 characters.

## Keywords (App Store, limit 100 bytes)

| Field | Words | Bytes |
| --- | --- | ---: |
| English, with Cloud | `vocal,voice,learn,warmup,range,lyrics,rhythm,remover,maker,interval,chord,song,piano,guitar,tuner` | 97 |
| English, without Cloud | `vocal,voice,learn,warmup,range,lyrics,harmony,rhythm,interval,note,chord,song,piano,guitar,tuner` | 96 |
| Spanish, with Cloud | `cantar,aprender,entrenar,afinador,voz,vocal,calentar,rango,letra,tono,ritmo,quitar,piano,guitarra` | 97 |
| Spanish, without Cloud | `cantar,aprender,entrenar,afinador,voz,vocal,calentar,rango,letra,tono,ritmo,nota,piano,guitarra` | 95 |

`piano`, `guitar` and `tuner` come in. In English `harmony` and `note` give way with Cloud, `melody` and `tune` without it; in
Spanish `ejercicio` and `eliminar` give way (`ejercicio` and `intervalo` without Cloud), and `afinar` becomes `afinador`, which
is what people with a guitar type.
