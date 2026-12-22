## What this is

The first Spanish in the app: the alley, the welcome screens, the shell's tabs and bars, two of Settings'
screens, the words every singing room shares, and First note. 23 catalogs, written by the glossary in
`docs/i18n/glossary-es.md`.

Nobody sees it yet. The store build and the website offer English alone, and they carry none of these
words. A test build with every feature on offers Spanish in Settings, under Language.

## What is in it

- **23 Spanish catalogs**, one beside each English module, in one chunk that loads when Spanish is
  chosen. Everything addresses the singer as `tú`, with no gender, in the Spanish of Spain.
- **A check for banned words.** The glossary lists words the Spanish must not use (`clave` for a key,
  `sostener` for a held note, `IA`), and now a test holds every catalog to that list, with each exception
  written beside its word. Another test keeps the list and the glossary's own table the same.
- **The words of Mercury Pitch Cloud in Spanish** are on the list the build without Cloud is searched for.
- **Rows the glossary lacked**, added before the strings that use them.

## How it reads

Merc speaks English; his bubble shows the line in Spanish, like a subtitle. Names stay as they are
(Mercury Pitch, Merc, Ear Lab, Karaoke), note names stay letters, and buttons are infinitives.

Every screen was walked at 390 and 320 px wide in both languages, and each text compared with its English:

- At 390 px (80 screens and states, a sung run of First note among them) no Spanish text is cut. Nine
  lines and the rooms' "Tap the mic" tip take a line more than the English, and each has the room.
- At 320 px (69 of them) the same, but for the room's name in the bar, cut in five rooms. The bar gives
  its name more room in #1561.

## Proof

- The catalog checks, on the website's surfaces and on the app's: the same keys, slots, plural forms and
  cases as the English, no text over the room its slot has, none left in English by mistake, no banned
  word.
- The app's whole suite and the root's language layer, First note, Settings and shared components' suites
  pass with these catalogs in. One existing test changed: the Language screen's now waits for Spanish to
  load.
- The five native builds and the website carry what they should: the build with every feature has the
  Spanish chunk, the store build and the website have none of it, and the build without Cloud has none of
  Cloud's words in either language.

## Left for later

- The other singing rooms and the Warm-up follow in their own pull request, then the rest of the surfaces
  that already read from messages. Until then a Spanish screen still shows some English.
- Seconds and percentages keep the decimal point and a tight percent sign until numbers go through the
  language's own formats, in one change for every language.
- The owner reads every line in a test build before Spanish is offered to anyone.
