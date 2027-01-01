# Brief: the website's pages, menus and panels, in five languages

You translate the first package of the website's app itself into Spanish, German, French, Italian and Croatian: the names of its pages, the row
of menus at the top, the bar at a phone's foot, the sheet "More", the side panels, the header, and the notices of the page around every room.
Their English stands in messages; no other language does. You also put the names into the five glossaries: **every text translated after you quotes
these names**, so they are the heart of the work. Nothing you do shows yet: the website's app speaks English alone until the owner decides, and the
phone app has its own menus, in five languages, and contains none of these modules.

`$S` = `/tmp/claude-0/s/005646870485/scratchpad`. The rules, the order of reading, the checks and the hand-back are those of
`$S/briefs/i18n-web-glass.md` (leave out its step 0), with the files below in place of that page.

## The files (`src/`), about 145 messages, 200 texts and 550 words

`lib/tab-names` 20, `components/app-nav` 13, `components/app-sidebar` 27, `components/app-header` 10, `components/mobile/desktop-hint` 3,
`components/mascot-dock`, `features/sidebar/panels/{karaoke-rail 12, jam-rail 9, studio-rail 13}`, `components/compose/compose-toolbar` 14,
`lib/web-shell` 11, `components/{install-app 3, database-lifecycle 5, mic-insight-hint 1}`, `features/whats-new/whats-new-page` 7,
`lib/current-lesson` 1, each `.messages.ts`. Count them yourself (`node --no-warnings $S/i18n/web/backlog.mjs <your worktree>` from
`/home/user/wt/base` lists every module without a catalog). `mic-handoff` belongs to another package.

## Read besides

- `$S/web-1/HANDBACK.md`, sections 2 (why there are two sets of names) and 5 (for the translators: how the row at the top folds, the widths, the
  phone's bar of 56 px a name), and `$S/web-2/HANDBACK.md` where it speaks of the header, the dock and the shell's notices.
- **What the phone app calls the same things**: `apps/mercurypitch/src/shell/shell.messages.<lang>.ts`, `screen-titles.messages.<lang>.ts`,
  `more*.messages.<lang>.ts`. A page the app has too keeps the app's name, unless the website's place cannot hold it.
- Sections 3.2, 3.5, 4.1 and 4.5 of each glossary.

## The names: a start, not an order

I have written down what I would begin with. For each name look at what the largest apps and sites of that country say in the same place (an app's
bottom bar, a learning app's path, a game's table), measure it in the app's own font in the phone's bar at 320 px and in the row at 1280 px, say the
sentences aloud in which it will stand ("Open {page}", "on the {page} page", "back to {page}"), and decide. Where you leave my start, say why in
one line.

| Page | es | de | fr | it | hr |
| --- | --- | --- | --- | --- | --- |
| Home | Inicio | Start | Accueil | Home | Početna |
| Path | Camino | Weg | Parcours | Percorso | Put |
| Singing | Canto | Singen | Chant | Canto | Pjevanje |
| Exercises | Ejercicios | Übungen | Exercices | Esercizi | Vježbe |
| Challenges | Retos | Challenges | Défis | Sfide | Izazovi |
| Leaderboard | Clasificación | Rangliste | Classement | Classifica | Poredak |
| Studio | Estudio | Studio | Studio | Studio | Studio |
| Analysis | Análisis | Analyse | Analyse | Analisi | Analiza |

Settled already: Progress, Piano, Guitar, Settings, Community, Compose, Hear Yourself and "The Ascent" have rows in the glossaries; Karaoke, Jam and
Ear Lab keep their names.

What is hard here:

1. **"Home" has two meanings.** It is the page, and in the music it is the note a melody comes to rest on (`Casa`, `Zuhause`, `Maison`, `Casa`,
   `Dom`; Home note, Name the degree). The page may not read like the note.
2. **"Path" is the website's seven weeks, and "The Ascent" is its name.** The path inside an exercise (Warm-up's stops) has a word already: look
   which, and do not let the two run into each other.
3. **Croatian `ljestvica` is a musical scale**, so it cannot be the board of the best. `tablica` is a league's table in the app. Spanish and Italian
   have the same trap with `escala` and `scala`.
4. **The five groups (You, Practice, Play, Create, Studio)** are single words over a small menu. "Play" is neither a game nor the button that starts a
   song: look which pages stand under it today, and name what one does there. "Studio" is a group and a page.
5. `full` is what a screen reader says for a tab, and the name on the tab has to stand in it, as it is written there.
6. A name stands in the nominative on a tab and in a sentence behind "the page": give each glossary row the sentence it needs (`na stranici Skladanje`).
   Names of pages take no quotation marks where the English has none, unless the language needs them: read what the glossaries say of "Hear
   Yourself".
7. `STUDIO_RAIL.emptyName`, `editedToday`, `editedYesterday` and `editedOn` stand in the middle of a line after commas. `KARAOKE_RAIL.state` is drawn
   in capitals and stands small in a tip.
8. `web-shell`, `database-lifecycle`, `install-app`: notices of a browser. What the small pages' notices say already (`stale-build`, `mic-errors`,
   `notifications`, all in five languages) is said with the same words.
9. The header's pill and the gift are in section 4.10 of the glossaries. "What's New" is a page whose entries stay English for now: its frame speaks the
   language.

## The glossaries

A new section 4.11 "The website's pages and menus" in each: one table of the pages (English, the word, its width in the phone's bar and in the row, the
sentence it stands in, what to avoid), the groups, and the words of the panels that other packages will need (a session, a setlist, the queue, the
library, a room, a peer, unsaved, edited). Say in each row where a word was settled before.

## Look at it

Serve the site from your worktree with the switch that turns the whole app's page on for you alone: `VITE_PAGE_LANGUAGES=app` (see
`src/lib/i18n/page-languages.ts` and part A's `$S/web-language/HANDBACK.md`); what is not translated yet stays English around you, which is right. Look
at Home, Karaoke, Jam, Studio and Compose at 1440, 1280, 1024 and 769 px, and at 390, 360 and 320 px with the sheet "More" open, in each language.
`$S/web-1/tools` has part 1's walk (`nav-box.mjs`, `harness.mjs`).
