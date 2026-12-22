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
WALK

## Proof

PROOF

## Left for later

- The other singing rooms and the Warm-up follow in their own pull request, then the rest of the surfaces
  that already read from messages. Until then a Spanish screen still shows some English.
- Seconds and percentages keep the decimal point and a tight percent sign until numbers go through the
  language's own formats, in one change for every language.
- The owner reads every line in a test build before Spanish is offered to anyone.
