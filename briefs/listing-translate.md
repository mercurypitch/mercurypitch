# Brief: translate the Mercury Pitch 1.0 store listing

## The job

Translate the approved English store listing into your language or languages. Write one file per
language. The owner pastes these fields into App Store Connect and Google Play Console as they are, so
every block must be ready to paste and within its limit.

- Source: `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-en.md`. Sections 1 to 3 are the
  fields. Section 4 (the claims table) tells you what each sentence means in the app. Read it when a
  sentence is unclear. Do not translate it.
- Output: `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-<code>.md`, where `<code>` is `es`,
  `de`, `it`, `hr` or `fr`.
- Locales: Spanish for Spain (App Store "Spanish (Spain)", Play `es-ES`), German (`de-DE`), Italian
  (`it` / `it-IT`), Croatian (`hr`), French for France (`fr-FR`). Prefer words that also work in Latin
  America and Canada where it costs nothing, and say so in your notes.

You are working alone and read-only. Do not run git, do not open a pull request, do not edit the
repository. Do not open or grep `.env` files or `.dev.vars`. Write only your output files. You will not
need the network.

## What the app is, for this job

- The app's screens are in **English only**. There are no translations in the app. So the names the app
  shows stay in English in every language: Mercury Pitch, Merc, Mercury Pitch Cloud, Mercury Sing,
  Mercury Index, the rooms (Sing, Ear Lab, Karaoke), the nine exercises (Long note, Echo, Warm-up,
  Lip roll, Ng slides, Home note, First note, Leap, Harmony), the six stations (Resolution, Function,
  Shape, Color, Time, Wild), the Legend. Describe them in your language around the English name, for
  example a heading "Il Karaoke" is wrong, "La stanza Karaoke" is right.
- Ordinary words the app happens to use (voiceprint, voice twin, take card, league, badges) are
  translated as ordinary words.
- Add one sentence right after the first paragraph that says the app is in English, in your language
  (for example "The app is in English."), followed by the marker `[language line: keep or strike]`.
  The owner decides whether it stays.

## Voice and rules

- Translate the meaning, not the words. Native, plain, idiomatic text that a careful local copywriter
  would sign. Short sentences. No marketing tone, no superlatives, no exclamation marks, nothing the
  English does not say.
- Address the reader informally, as the English does: du, tu, tú, tu, ti.
- Keep every fact and number exactly: nine exercises, six stations, 0 to 1000, about 20 seconds, three
  example songs, three short drills a day, five stops, about four minutes, 20 songs a month, up to 50,
  MP3, M4A, WAV or FLAC, up to 12 minutes, a third above, up a fifth and back.
- No em dashes or en dashes anywhere (no U+2014, no U+2013). Use a comma, a colon or a full stop. No
  emoji. Never say or imply that the app uses AI. Do not describe the app as calming or relaxing.
- Typography of your language: Spanish opens questions with ¿. German uses „…" if it needs quotes.
  French: use a normal space before `:` `?` `!` `;` (no special no-break spaces) and write the
  ordinary French form of each word. Croatian: standard Croatian, Latin script, ijekavian, full
  diacritics (č, ć, đ, š, ž).
- Store differences stay as in English: the App Store text says iPhone, Play says the word for device.
  Play has no TV sentence. The cancel sentence names the App Store account settings on Apple and
  Google Play on Play, in the words those stores use in your language.
- The links stay exactly as they are (the pages are in English). Translate only their labels
  ("Privacy Notice", "Terms of Use").
- Keep the repository sentence and its marker `[keep or strike]`, translated, as in English.

## The fields, and their limits

For each language, produce every block in sections 1 to 3 of the English file, in the same order and
with the same headings:

1. App Store: Name (unchanged, 30), Subtitle (30), Promotional text (170), Description (4000),
   Keywords (100).
2. Google Play: App name (unchanged, 30), Short description (80), Full description (4000).
3. Without Cloud: App Store description, App Store keywords, Play full description.

The subtitle has two versions: give both. Option A translates "Sing in tune. Train your ear." Option B
translates "Singing, ear training, karaoke" (a list of three search words). Each must fit 30.

Keywords: one field per version (with Cloud, without Cloud). Comma separated, no space after a comma,
**100 bytes or fewer in UTF-8** (an accented letter counts as 2 bytes), no word that is already in the
name or in subtitle option A, no app or brand names, no plurals where the singular works, no
duplicates. Choose what a singer in that country would type. English words people there search for
(karaoke) are fine. With Cloud, two of the words say "remove the vocals from a song"; without Cloud,
replace them as the English does. Also give, after each field, the four words you would add if
subtitle option B is chosen (because karaoke, singing and training then move to the subtitle).

## Fit the limits

- Count every block with a script, never by eye: characters as Python `len()` of the text, and bytes as
  `len(text.encode("utf-8"))`. A line break counts as one character. Give both numbers under each block,
  like the English file does, with the markers deleted and with each marked sentence struck.
- A description must fit 4000 characters **with the repository sentence and the language line kept**.
  German and French run long: tighten the wording first, with shorter phrasing of the same facts. Never
  drop a fact to fit. If a block still cannot fit, stop and say so in your notes with the count and the
  cut you propose.

## The file

Start each file with a short notes section for the owner, in English:

- The address form you used and any word you chose with care (and the alternative).
- Anything that does not translate cleanly, and what you did.
- Anything you had to tighten to fit a limit.
- Which fields you would localize differently for Latin America or Canada, if any.

Then sections 1 to 3 with every block and its counts. No section 4.

## Hand back

Reply with: the file path or paths, a table of every block with its character and byte counts against
its limit, and your notes in a few lines. Before you hand back, run one script that checks the whole
file: no U+2014 or U+2013, no emoji, every block within its limit, keywords within 100 bytes. Report
its output.
