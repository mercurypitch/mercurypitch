## Why

Most dates in the app were written by the browser with no language named, so they followed the phone's language and not the app's. With the app in Spanish on an English phone, the Ear Lab said "Sellado el Dec 17", a history row "Aug 10, 2026", and Voice Constellation listed two voices with "and". The day of a take and the day the latency was measured were English in code.

## What changes

- The dates of the take, the latency, the Ear Lab, Progress, the Legend's past songs and Voice Constellation go through `formatDate` and `formatDay` of `src/lib/i18n/format.ts`. The constellation's list of voices goes through `formatList`.
- `formatDate` and `formatList` keep the device's region where the device speaks the app's language, so a phone in British English still says "15 Dec" and an American one "Dec 15". On a device in another language, an English sentence now has an English date in it, on the website too.
- `formatDay` is new: the day a sentence says, "21 September 2026" in English on every device, as the rooms write it today, and "21 de septiembre de 2026" in Spanish.
- On the website `format.ts` gets a chunk of its own, `language-format` (580 bytes). Drum Night loads the language layer before its first paint and writes no date, so it does not load this.

Two notes for whoever writes the next date are in CONVENTIONS.md and MISTAKES.md.

## How the English is held

The tests that pinned these dates pass unchanged. New ones hold the layer on a device in British English, in Spanish and in Mexican Spanish, and each place once in Spanish.

## Proof

The checks ran on this commit before its last rebase; the rebase changed one line of the generated index.

| Check | Result |
| --- | --- |
| Root typecheck, lint on the changed files, formatting, generated index | 0 findings |
| Root tests: the language layer, the Ear Lab, Progress, the Sing room and Voice Constellation | 1,971 pass |
| App tests: the shell and the catalogs | 1,953 pass |
| App: types, lint and formatting (`pnpm check`) | 0 findings |
| `pnpm run metrics:check` | No regressions |
| App build with all contents, and its bundle checks | Every check passed |
| Website build: the seven bundle checks | Pass. Drum Night's first paint is 527,598 bytes under its ceiling of 528,000 |

In the browser, at 390 x 844, in Spanish: Progress with its weeks, history and badges ("Del 27 jul al 2 ago", "Conseguida el 10 ago 2026"), the Ear Lab's bench and a sealed calibration ("17 dic"), a take kept in the Sing room ("22 de diciembre de 2026, de 7:42 a 7:43"), the Legend's past songs ("Cerrada el 21 oct") and three portraits of Voice Constellation ("28 jul 2026").

In English, on a browser in American English, every word of the Progress page is the same as before the change: its pages, moments and sheets on six records, 24 texts compared.

## Left for later

- Numbers, percents and seconds ("8.5 s", "21%") move together, last.
- The date on the shared Progress picture moves with that picture's words, and Karaoke's and the subscription's with theirs.
