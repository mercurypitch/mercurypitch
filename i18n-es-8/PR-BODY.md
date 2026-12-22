## Why

The eighth part of the Spanish: the Karaoke studio with its groups and playlists, the offer of Mercury Pitch Cloud with
its song counts and free runs, and the badges and achievements. The first seven parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **13 catalogs, 423 messages**, each beside the English file it translates.
- **29 rows in the glossary**, with the reason where a word could have gone two ways. A song's two stems are `Voz` and
  `Inst.`, a playlist is a `lista`, and a free run is a `ronda gratis`. A badge is named by its meaning, never word for
  word, and by what was done, never by who did it: `Alto y claro`, `Racha imparable`, `Voz de fiar`. A Legend's three
  badges are `Voz de oro`, `Voz de plata` and `Voz de bronce`, because a `segunda voz` is a duet's harmony.
- **First note's line on where a song goes says one server now**, `Nuestro servidor separa la voz`, as Cloud's own lines and
  the studio do. It said `Nuestros servidores separan la voz`.
- **The guard that keeps Cloud's words out of a build without Cloud knows the new Spanish phrases**, such as
  `Restaurar compras`, `canciones al mes`, `Quedan 2 gratis` and `nuestro servidor`, with a case for each.
- **A badge's date is no longer cut in two** ("Conseguida el 5 ago / 2026"), and its check mark or lock stands beside the
  first word in both languages. In English the lock stood at the tile's edge, away from its two centered lines.

Nothing else in the English files changes but the lines that load the Spanish.

## The lines on money and on the account

24 messages say what is paid for, what is free, and what happens to an account. They are the ones to read first in every
language; the ones that differ only by a count or by the device are written once here.

| English | Spanish |
| --- | --- |
| Every Merc room, as often as you like, and your own songs to sing. | Todas las salas de Merc, todas las veces que quieras, y tus propias canciones para cantar. |
| The Sing room, the Ear Lab drills and the example songs are free without a subscription. | La sala de canto, las pruebas de la sala Ear Lab y las canciones de ejemplo son gratis sin suscripción. |
| {n} songs a month | {n} canciones al mes |
| Unused songs carry over, up to {n} | Las que no uses se acumulan, hasta {n} |
| Renews every month until you cancel. Cancel any time in Settings. | Se renueva cada mes hasta que la canceles. Puedes cancelarla cuando quieras en Ajustes. |
| Sign up and confirm your email for 1 free song a month | Crea una cuenta y confirma tu correo para tener 1 canción gratis al mes |
| {n} songs a month are yours. | Tienes {n} canciones al mes. |
| Your free song this month | Tu canción gratis de este mes |
| Your next free song comes on {day}. | Tu próxima canción gratis llega el {day}. |
| Uses {n} of your {total} songs this month. | Se usa {n} de tus {total} canciones de este mes. |
| You've used all your songs this month. {n} more on {day}. | Ya has usado todas tus canciones de este mes. El {day}, {n} más. |
| Open Mercury Pitch within about a day to save it to this phone. | Abre Mercury Pitch antes de que pase un día para guardarla en este teléfono. |
| {n} free runs; {n} free runs left; Free runs used | {n} rondas gratis; Quedan {n} gratis; Rondas gratis usadas |
| Your free warm-up; Free warm-up used | Tu calentamiento gratis; Calentamiento gratis usado |
| If you subscribe to Mercury Pitch Cloud | Si tienes suscripción a Mercury Pitch Cloud |
| Deleting your account does not cancel it | Eliminar tu cuenta no la cancela |
| Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account. | La cobran Apple o Google, y seguirán cobrándola hasta que la canceles con ellos, así que cancélala antes de eliminar tu cuenta. |

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Every screen was walked in the app at 390 px and at 320 px, the narrowest phone, in Spanish beside the English:
  42 states of the studio (44 at 320 px), 57 pictures of Cloud's offer, song counts and free runs over the two sizes, and
  65 of the badges and achievements (83 at 320 px). All of them were looked at.
- At 320 px the offer's price and its renewal terms stand on the first screen, as in English.
- At 320 px one label is cut: `Todas las canciones` in the studio's Group row, which the list under it says whole. Some take
  a second line where the English has one, and are left so: `Canciones este mes`, `Rondas gratis usadas`, `Eliminar grupo`,
  `Eliminar todas`, `Añadir canciones y grupos`, `No se ha podido procesar`, and `Restaurar compras` at the offer's foot.

| Gate | Result |
| --- | --- |
| The module map, `gen-agent-index.mjs --check` | up to date |
| `pnpm typecheck` | pass |
| ESLint on every changed file, no warning allowed | pass |
| `vitest run src/lib/i18n` | 199 files, 2,832 tests pass |
| The app's catalog tests and its bundle scripts' tests | 14 files, 219 tests pass |
| `vitest related` over every changed file | 1,126 files, 14,048 tests pass |
| Native build with all contents, and its asserts | pass |
| The same without Cloud | pass |

The whole lint, the metrics, both test suites and the other native builds run on this pull request.

## Left for later

- These screens still mix the two languages: "Import a song", the sheet that asks before a song is used, and the import's
  queue are Cloud's second part. The Karaoke room's options, its guide and finding a song by singing are Karaoke's second.
- The group that holds the example songs is saved under its English name, "Examples". It will be drawn in the app's language
  together with the built-in melodies' names.
- A song's date and size, and the percents and seconds that code writes, still use the English form.
