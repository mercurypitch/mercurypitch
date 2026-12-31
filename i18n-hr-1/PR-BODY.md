## Why

Croatian comes in five parts, like the languages before it. Singing itself is on main (#1864). This is the second: everything around the rooms, from the welcome on the street and the first start to Settings and the account.

Nobody sees it yet. No build offers Croatian, and a build carries no words of a language it does not offer.

## What changes

- **58 catalogs, 1,288 texts**: the welcome and the first start, the tab bar and More, Settings and all its screens, signing in and the account, deleting it, the servers' answers, the notices, the crash and update screens, song sync, the TV sheet and the TV's stage, blocking and reporting a singer, and the Legends' titles and lines. Each stands beside the English file it translates.
- **The words follow the Croatian glossary** (`docs/i18n/glossary-hr.md`), with the first choice of each question in its section 11 where that is still open. Another answer changes single lines.
- **A second reader read every text against its English** and found fifteen to mend; all are in. The one that mattered most: a singer who signs in to an account made on another device was told that the account is empty, right under a sentence about the history it has. It says now that only what was made on this phone is not there yet. Another line used one word, `prijava`, for signing in and for a report in the same sheet.
- **Every line about money, deleting, time limits and the servers was checked once more on its own**, 321 of them, each with a verdict.
- The question before the crash screen's reset names everything a reset deletes, and `reset-question.test.tsx` holds the Croatian words for each, as it does for the other languages.
- The glossary has 20 rows more, for words this part settled, and seven are mended.

In the English files the Croatian loader is new, and two length limits grow, each with its measured width in the file's note: Harmony's title in the room's bar from 8 to 9 (`Dvoglasje`, 66.7 of 68.7 px on the narrowest phone), and "Time" on the crash card from 5 to 7 (`Vrijeme`).

## To be read before a store version

Three lines are about the subscription of somebody who deletes the account:

> **Ako imaš pretplatu Mercury Pitch Cloud**
> Ako izbrišeš račun, pretplata se i dalje naplaćuje
> Pretplatu naplaćuje Apple ili Google, i to sve dok je kod njih ne otkažeš. Zato otkaži pretplatu prije nego što izbrišeš račun.

In English: "If you subscribe to Mercury Pitch Cloud", "Deleting your account does not cancel it", "Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account."

## How it was checked

- **Walked in a phone build with Croatian in it, 360 and 320 px wide**: the street and its doors, the first start, the tab bar and More, Settings with each of its screens, signing in by code and by password, a new password, the account, its devices and its deletion, the servers' refusals, the notices, song sync between two linked browsers, the crash card and its question before a reset. Every picture looked at. No Croatian word is cut or lies over another. What still stands in English there belongs to the other parts.
- The 19 texts the second reading changed came after that walk. All stand in boxes that wrap; they are walked again with the next part.
- Every text read by a Croatian spell checker: no misspelling.
- The catalog tests (no missing key, no banned word, no length over its limit, the spaces before units).
- The 1,251 test files that reach the changed files: 16,178 tests passed and 1 was skipped. Both type checks, lint and format, and the app's whole suite, 4,314 of 4,317. The other three are `store-upload-workflow.test.ts`, whose shell has no `HOME` where I ran it; they pass in CI.
- A store build holds none of the 899 Croatian texts searched in it but `Studio Karaoke`, the name of that page in French and Italian too, and the build with Croatian in it holds all of them but those the second reading changed and one line of a build without the Piano and Guitar rooms.
- `scripts/i18n-english-diff.mjs`: "the static English held" (895 strings on both sides).

## Left for later

The other three parts: the Ear Lab, Karaoke with the Piano and Guitar rooms (both being written), and Progress with the Leagues. A change of its own then puts Croatian into the builds.
