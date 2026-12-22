## Why

The sixth part of the Spanish: the Ear Lab's Time station, the Piano room, and the Karaoke stage with its score, its
lyrics and its key. The first five parts are merged.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **@@CATALOGS@@ catalogs, @@TEXTS@@ texts**, each beside the English file it translates:
  - the five drills of Time (The Grid, Drift, Pulse, The Chart, Subdivide) with their drawings;
  - the Piano room, the control bar it shares with Guitar, the sheet view, what came of an import, and a finished run;
  - the Karaoke stage from the curtain to the score, adding lyrics, and finding a key for the singer's voice.
- **24 rows in the glossary**, with the reason where a word could have gone two ways: an onset is a `golpe` and what a
  hand does a `toque`, a chart is a `partitura`, the stems are `pistas`, and Hear Yourself is `Escúchate`.
- **Two drawings leave room for longer words.** The names beside Subdivide's three lanes have 6 px more before the first
  bar line, and the reading over a late sixth rod of The Grid ends inside the screen.
- **A score's key keeps its own capitals in Spanish.** The stylesheet raised every word of the heading, which is right
  for "B Natural Minor" and wrong for "B♭ menor". It does so in English alone now.
- Three budgets in the English files go up, each with the measurement that allows it: the three charts a round asks for,
  The Grid's readout, and a lane's name.

Nothing else in the English files changes but the line that loads the Spanish.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- @@WALKED@@

| Gate | Result |
| --- | --- |
@@GATES@@

## Left for later

- These screens still mix the two languages: the drill room's own labels and plates are the Ear Lab's next part, the
  Karaoke options and the song finder come after them, and so does the Guitar room.
- Percents, speeds and seconds that code writes still use the English form.
- A built-in melody keeps its English name ("C Major Scale (C4)"), which is saved with the melody.
