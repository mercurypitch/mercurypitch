# Phase 6, the last part: how numbers, percents and seconds are written

You follow `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md` and the two briefs it points to for everything
about how a builder works here: the worktree, the commits' identity, `bin/heavy`, the gates, the hand-back. This file says what
is different, because no word moves in this part: the words are in messages already, and the numbers inside them are not.

## Why

The app's words are in Spanish and its numbers are not: "0.9 s", "9.4 ¢", "2.4%", "88%", "10000 / 10000", "71.2 MB". Spain writes
"0,9 s", "9,4 ¢", "2,4 %", "88 %" (a no-break space before the sign), "10.000 / 10.000", "71,2 MB". So do the next languages, each
in its own way. Every number a singer reads goes through one place that knows the app's language.

## The rule

1. **English does not change, not by one character, on any device.** "45%", "0.9", "1234", "+31", "−4" stay as the code writes them
   today. Where the English of today depends on the device (`toLocaleString()` on a phone set to German writes "10.000" inside an
   English sentence), it becomes the app's English ("10,000"): that is the one change, and the pull request lists each place.
2. **The rounding stays the code's own.** `value.toFixed(1)` of 0.35 and of 1.25 is what it is today. Never hand an unrounded value
   to `Intl` and let it round: it rounds halves another way.
3. In any other language a number has that language's decimal mark, its percent sign with the space it asks for, and its grouping
   (Spanish groups from five digits on: "1234", "10.000").
4. **Not numbers for this part:** clock times ("0:05", "14:05"), versions, note names, bar and beat ("3.2"), tuning names, fractions
   ("2/4"), CSS and SVG values, what is saved, sent, read back or compared by code, the console, what is copied for support (always
   English), a file's name, the store's own price text ("€4.99").

## The means (my decision; if the code shows you a better one, say why and take it)

`src/lib/i18n/format.ts` has `formatNumber`, `formatPercent`, `formatUnit` (bare language, `Intl`). Add what is missing there, small:

- `formatFixed(value, digits)`: `value.toFixed(digits)` with the app language's decimal mark. In English it returns the string of
  `toFixed` itself.
- A percent from a whole number: `formatPercent(n / 100)` gives "45%" and "45 %". For one with decimals ("2.4%") the figure is
  `formatFixed`'s and the sign is the language's own (take it once from `formatPercent`'s parts), so the rounding stays.
- A count that can pass 9,999: plain digits in English as today, `formatNumber` in the others.
- `fill()` in `src/lib/i18n/copy.ts` (line 334) writes a number it is given with `String(value)`: a value that is not whole is a
  place too ("speeds of 0.5x"). Either the caller formats it, or `fill` does. `copy.ts` is in the website's shared `i18n` chunk,
  whose lessons `learn/01` to `learn/06` have no bytes to spare: measure before you choose.

A sign drawn in a span of its own (`mp-legend-result__unit`) keeps its span: the figure and the sign come apart from `formatToParts`.
Signs in front ("+31", "−4", "±23") stay the characters the code writes. Where a unit follows ("dB", "Hz", "¢", "MB", "x", "s"),
only the figure changes; the space or its absence is the message's.

## The guard: the pseudo-language finds the places for you

There are about 100 test files that open a screen in the pseudo-language (`en-XA`) and look for a word left in plain English. Let that
language write numbers its own way, and the same walks find every number that code wrote by hand:

- In `en-XA`, `formatFixed`, `formatPercent` and `formatNumber` write marks no code writes by hand: `٫` for the decimal, `٪` for
  percent, `٬` for grouping.
- `src/lib/i18n/pseudo.ts` turns a "%" and a "." between two digits **in a message's own text** into the same marks, as a translation
  would write its own. A value handed in stays as it came.
- So on a page in the pseudo-language a plain `\d\.\d` or `\d\s?%` was written by code. Put that check where the walks already look:
  `untranslatedText` (`src/lib/i18n/testing.ts`), `plainEnglish` (`src/tests/helpers/pseudo-sweep.ts`), `holdsPlain` and `plainIn`
  (`plain-letters.ts`). A number inside a message's brackets counts too: read the whole text, not only what is outside.
- Turn it on first and run every pseudo walk, in parts, root and app: **the files that fail are your list of places.** Keep the list
  in your folder. A walk whose screen belongs to the other half of this part (below) gets an exception with the reason beside it, by
  file, so that nothing new can slip in and the other half takes it away.
- Canvases and `aria-valuetext` are read by some walks only (`recordingContext`, `messages-asked.ts`, the fixtures). Close the gap by
  reading the code: every `toFixed(`, every `%\`` and `%'` after a value, every `toLocaleString`, `Math.round(...)` beside a unit.
  `/tmp/claude-0/s/005646870485/scratchpad/tmp-tofixed.txt` lists the 672 `toFixed(` of main; most write an SVG path or belong to
  the website's own pages (lessons, lab, studio, Piano Night, Guitar Night, jam, admin, zen, glass, analysis), which wait for the
  website's phase.
- See it fail: put one place back per kind and per area, and see a walk turn red.

## The places

`/tmp/claude-0/s/005646870485/scratchpad/i18n/shared-parts.md`, "Part 5" and the section at its end, "Added on 22 December, for part
5": every place the moves met, by area. The code is the truth.

**This part is two pull requests**, so that neither waits for the other builders:

- **numbers-1**: the rule and the guard; the Ear Lab (the drills, the desk, the report, the bench, the plates, the field book, the
  latency check); Merc's exercises, First note, the Warm-up and the room kit; Progress, the share card, the constellation, Leagues,
  Legend and the badges.
- **numbers-2**: Piano, Guitar with its 3D view and tools, the Karaoke stage, room, search, score, studio and import; Settings
  (Storage, sound, latency); the sync of two devices; the notices.

You do the one your start message names.

## What is stored

Some places keep a finished text with a number in it: `todayMoveOf` (`session.ts`) stores a day's numbers with the unit's word, a plate
or a record may keep a reading as text. What is stored never changes. Draw it from the number where the number is stored too;
where only the text is, change the mark as it is drawn, in one named helper, and list each place in the hand-back.

## Proof

- English: a test that asks the helpers and the old expressions for the same thing over a grid of values (every tenth and hundredth
  from −1,000 to 1,000, halves, tiny and huge values, `-0`): the same strings, all of them, in English. Then the pin tests that are
  there already, unchanged: list any you had to touch and why (there should be none).
- Spanish: one test for each area that shows real screens' numbers in Spanish ("0,9 s", "88 %", "10.000").
- In the app: the all-contents build of main and of your head. The English walks of the area, state by state: every picture the
  same to the pixel. The Spanish walks: search every word they log for `\d\.\d` and `\d%`; what is left is on the list above of
  what is not a number for this part. The kits are `i18n-es-*/walk*` in the scratchpad; the newest harness is
  `i18n-ear-8/tools/harness.mjs` for the Ear Lab and `i18n-es-9/walk9/` for the exercises' rooms.
- Widths: "45 %" is wider than "45%" by a space. Look at every tight slot in Spanish at 390 and 320 px: tiles, pills, badges, the
  Legend's rows, the cabinet's counters.
- The website: `format.ts` is in a chunk of its own there (`language-format`). If a file the website's first pages load now needs it,
  that page downloads one more file: build the website before and after once and compare with
  `/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-4/tools/first-paint-bytes.mjs`. Drum Night has about 240 bytes left of its
  528,000, and the lessons 01 to 06 none.
- CONVENTIONS.md section 9 gets the rule in a few lines, and the convention's checklist one more question: "does it draw a number?".

Hand back as the briefs say, with the list of the places left as they are and why.
