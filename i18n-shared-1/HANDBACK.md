# Phase 6, shared part 1: what the servers answer, and the account's own errors: hand-back

Branch `feat/native-v1-i18n-shared-1`, worktree `/home/user/wt/i18n-shared-1`,
on origin/main **59c90466a** (#1621). Head **fb752b633**, six commits. The tree is clean.
aetheris007 is author and committer of every commit; no trailers.

**I pushed nothing, but the branch is on the remote**, at this head: its ref there was moved by a push at
20:51, 21:07 and 23:21 UTC today. None of my commands is a push and no hook makes one, so I take it for
your safety copy. If it is not yours, look into it before you merge.

Paths that are not in the repository are under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-1/`.

**Done.** The refusals that a phone's account, block and report calls can meet now say a `code`
beside their `error`: 29 new ones, and nothing else of any answer changed. The few that say none are
listed below, with why. The app has its own line for each reason a phone draws and for each call that
can fail: 40 keys, 41 strings, in four new modules. In English a singer reads what they read before,
from either server, by either app: 35 pictures of a phone are the same to the pixel in all three pairs.
In the pseudo-language no line of a server or a browser is left on any of those screens.

**Look at these first:**

1. **The head moved after you read the code, by one word of a comment and two bullets of docs.**
   `git diff d04950a2c fb752b633` is all of it. My note in `CONVENTIONS.md` said that the website's
   pages "load no messages", which is not so, and left out that the app in English draws the server's
   sentence too. A comment in `account-error.ts` said "most of" the website's pages where it is 17 of
   52. The builds and the wide test run are of `d04950a2c`; what these lines can reach ran again on
   the head (Gates).
2. **The English diff ends 1**, for three strings (The English diff). One is the constant part
   of a template. The other two are the server's sentences with a long dash, which no message
   may hold. No singer reads those two in English: there the server's own sentence is drawn.
3. **The worker and the app can be released in either order.** Today's app against the new
   answers, and the new app against today's, are both tested and both photographed. Until the
   worker ships, a singer in Spanish reads the line of the call and not the reason: an expired
   second factor says "That code did not match", a wait "Sign-in failed (429)", and a deletion held
   for a refund "Could not delete account (409)", which loses the most. Once it ships, the same
   app says the reason. So the worker is best out before the first store build in Spanish; the
   release is the owner's call.
4. **No key of a module on main was added, changed or removed.** The Spanish to write is the
   four new modules (What is left). Until then those lines read English in Spanish, as they do
   today.
5. **First paint of the website: +366 bytes on Voice Mirror's four pages, which leaves 718 of
   their 454,656.** They had 1,084. The next part that touches `auth-service.ts`, `api-fetch.ts` or
   anything else in `pitch-core` has that much and no more. Drum Night (527,760 of 528,000), Piano
   Night and every lesson: +0.
6. The two you take yourself are untouched: the refused public name in English
   (`AccountNameScreen.tsx`) and the comment in `handleEmailCodeVerify`.

Main has moved by #1622 since; it has no file in common with this branch.

## Commits, oldest first

| Commit | What | Files | Lines |
| --- | --- | ---: | --- |
| `06b51038e` | test(account): Hold every answer a phone meets, and its lines, word for word | 8 | +2,011 |
| `eb819707e` | feat(db-worker): Say the reason beside each refusal a phone can meet | 16 | +340 -195 |
| `2151a47eb` | feat(i18n): Move the account's failures to messages, and draw the server's reasons | 27 | +1,305 -173 |
| `f5156adec` | test(account): Walk the account's failures in the pseudo-language | 6 | +751 -34 |
| `db7e7ca9d` | feat(i18n): Hold the account's lines to the slots they stand in | 3 | +82 |
| `fb752b633` | docs(agent): Note how a server's refusal and a failed call are worded | 3 | +41 |

60 files, +4,530 -402; the tests and their stages are 21 of them, +3,557 -48.

## What moved, file by file

### The worker (`workers/db-worker/src`)

`answer-codes.ts` is new and imports nothing: `ANSWERS` (a code and its sentence, once),
`answer(code)`, `WAITS`, and `tooMany` for the two waits. The 429 that stood at eight places is built
at one. `auth.ts` is 50 lines shorter (4,756 to 4,706).

| Code | Where a phone meets it |
| --- | --- |
| `login_required` | `anonymous` (three places) |
| `credentials_invalid` | `login` |
| `email_invalid`, `email_reserved` | `email-code/request` |
| `email_code_invalid` | `email-code/verify` |
| `captcha_failed` | `email-code/request`, `login` |
| `google_unavailable`, `google_token_invalid`, `apple_unavailable` | `google`, `apple` |
| `two_factor_expired`, `two_factor_code_invalid`, `two_factor_unavailable` | `2fa/verify` |
| `signed_out` | every call that needs a session, and `refresh` |
| `account_missing` | `me`, `resend-verification` |
| `session_missing` | `sessions/:id` |
| `email_missing`, `email_unavailable` | `resend-verification` |
| `deletion_held_for_refund`, `deletion_held_for_mail`, `deletion_unavailable` | `DELETE me` |
| `account_required_to_block`, `block_self`, `singer_missing`, `blocks_full` | `blocks` |
| `account_required_to_report`, `report_target_missing`, `report_self` | `reports` |
| `too_many_requests`, with `retryAfter` | every rate limit of these routes |
| `too_many_attempts`, with `retryAfter` | `2fa/verify` |

The three that had a code keep it, and are built where they were: `display_name_refused`,
`account_suspended`, `test_account_inactive`.

**Left without a code, and why** (I followed each call of `src/db/services/` that a phone's screen
makes):

- the data routes' own answers, and `index.ts`'s own 429 (`/api/userProfiles` and the rest): today's
  Name screen draws the whole body of such an answer, so a new field would be read there;
- 500, 403 "Origin not allowed", "JWT_SECRET not configured", the preview's 503, and the 400s and
  405s of a request the app never sends;
- 426, which has a screen of its own;
- what `/register`, `/forgot-password` and `/reset-password` say themselves: the website's (their
  rate limit and CAPTCHA are shared, so coded);
- setting up, turning on and turning off the second factor: the website's Settings;
- `logout-all`, which no app calls;
- the Drive and device-link answers, read by name or by status already, and Apple's `invalid_token`;
- passkeys, admin, friends, billing, and Karaoke's `uvr-*` answers.

### The client

| Module | Keys | Strings | Holds |
| --- | ---: | ---: | --- |
| `src/lib/server-answers.messages.ts` (`SERVER_ANSWERS`, `i18n:server-answers`) | 19 | 20 | the server's reasons a phone draws, each under its code |
| `src/lib/account-errors.messages.ts` (`ACCOUNT_ERRORS`, `i18n:account-errors`) | 17 | 17 | what a call says for itself, the two notices about a session, no answer, no server |
| `src/lib/password-rules.messages.ts` (`PASSWORD_RULES`, `i18n:password-rules`) | 3 | 3 | the ticks under a new password |
| `src/components/moderation/singer-more.messages.ts` (`SINGER_MORE`, `i18n:singer-more`) | 1 | 1 | "More about {name}" |

- `src/lib/account-error.ts` (no words in it): `AccountError`, which every service of the account now
  throws. Its `message` is the English a screen draws; beside it stand which call it was, and the
  server's status, code, seconds and reason.
- `src/lib/failure-words.ts`: the line for an error in another language. The server's reason, if this
  app knows the code; else the call's own line; else the screen's; else that the servers could not be
  reached. **In English it says nothing**, and the line is drawn as before.
- `src/lib/no-answer-copy.ts` still imports nothing. `sayFailures` is the seam, and
  `failureLine(error, fallback)` is what a screen asks where it draws.
- `apps/mercurypitch/src/shell/server-words.ts`: `installServerWords()`, which the shell calls as it
  comes up. It hands in the words of a failure, of the two session notices, and of "Can't reach
  Mercury Pitch's servers" (through `sayApiUnreachable`; the first launch's own line still goes first).
- The screens keep the error and write the line where it is drawn, so it follows a change of language:
  Account name, Account, Delete account, the sign-in sheet, the reset page. Devices and Resend say it in
  a notice, which is written once, as it is raised.
- The services lost three copies of "read the server's sentence". `auth-service.ts` is 27 lines shorter
  (1,494 to 1,467).
- Comments only: `api-fetch.ts`, `AccountSection.tsx`, `moderation.ts`, `testing-account-state.ts`. Each
  says where the second copy of its sentence stands.

## The pin tests

Written first (`06b51038e`), on the code before the move, and not touched since. **176 of 176 pass on
that commit, in a tree of its own, and on the head**; on `d04950a2c` under `de_DE` as well.

| File | Tests | Holds |
| --- | ---: | --- |
| `workers/db-worker/node-tests/phone-answers-english-integration.test.ts` | 72 | 70 refusals staged on the real migrations: status, `Retry-After` and **every field of the JSON** but for the new ones; that no data route says more than it did |
| `apps/mercurypitch/src/shell/settings/account-answers-english.test.tsx` | 84 | each sentence at the screen that draws it, from the server of today and from the one that says a code; a page where the JSON should be; no answer; no network |
| `src/components/account/account-failures-english.test.tsx` | 11 | Resend, the reset page, the ticks |
| `src/components/moderation/singer-more-english.test.tsx` | 2 | the button's name |
| `src/db/services/account-notices-english.test.ts` | 3 | suspended, session over, no server |
| `src/db/services/auth-answer-codes.test.ts` | 4 | that a signed-out device and a dead session are understood alike from both servers |

Written with the move:

- `node-tests/phone-answers-codes-integration.test.ts` (71): the code of every staged answer, and its
  seconds.
- `src/lib/failure-words.test.ts` (40): **each line of the app against the server's sentence**, both
  imported; the twelve codes no screen draws, by name; a server with a code, without one, and with one
  this app does not know, in both languages.
- `src/db/services/account-lines.test.ts` (20): makes each call fail, and holds the English in the
  service to the message.
- `apps/mercurypitch/src/shell/server-words.test.ts` (7): the hand-over, and that the shell does it.

**Existing tests I edited: six. None asserts another English than it did.**

- `workers/db-worker/src/auth.test.ts`, `turnstile.test.ts` and
  `node-tests/withdrawal-integration.test.ts` compare whole bodies, which have the new field.
- `leagues-pseudo.test.tsx`, `legend-pseudo.test.tsx` and `ResetPasswordPage.pseudo.test.tsx` had "More
  about" and the three ticks on their lists of what stays English. They are off.

## The English diff

`node scripts/i18n-english-diff.mjs 59c90466a HEAD` **exits 1** (`logs/head/english-diff.txt`):

```
Static English that changed. A move keeps each static string exactly as it was:
  only at the head: "Sign-in failed"  src/db/services/auth-service.ts:399
  only at the head: "That sign-in expired. Enter your password again."  src/lib/server-answers.messages.ts:56
  only at the head: "That code did not match. Check the app and try again."  src/lib/server-answers.messages.ts:59

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the head: "Resend failed ({})"  src/lib/account-errors.messages.ts:50
  only at the head: "Could not send the reset email ({})"  src/lib/account-errors.messages.ts:51
  only at the head: "Could not reset the password ({})"  src/lib/account-errors.messages.ts:52
  only at the head: "Could not delete account ({})"  src/lib/account-errors.messages.ts:59

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the head: "Testing account expired"  src/lib/server-answers.messages.ts:63  (the fork built it: "Testing account {}")
  only at the head: "Testing account revoked"  src/lib/server-answers.messages.ts:64  (the fork built it: "Testing account {}")

i18n-english-diff: the static English changed (0 strings only at the fork, 3 only at the head).
```

| Listed | On the fork | Pin, passing before the move |
| --- | --- | --- |
| "Sign-in failed" | `` `Sign-in failed (${res.status})` ``, `src/db/services/auth-service.ts:417` | `account-answers-english.test.tsx:244` |
| the two sentences without a dash | the same with a long dash, `workers/db-worker/src/twofa-routes.ts:306` and `317` | English still draws the server's, dash and all: `account-answers-english.test.tsx:116` and `111`, `phone-answers-english-integration.test.ts:129` and `133`. `failure-words.test.ts:55` names the two as the only lines that differ from the server's |
| "Resend failed ({})", "Could not send the reset email ({})", "Could not reset the password ({})", "Could not delete account ({})" | `` `${fallback} (${res.status})` ``, `auth-service.ts:1309`, called at 1290, 1328, 1361 and 1453 | `account-failures-english.test.tsx:147`, `208`, `197`; `account-answers-english.test.tsx:246` |
| "Testing account expired", "... revoked" | `` `Testing account ${error.reason}` ``, `workers/db-worker/src/testing-account-state.ts:84` | `phone-answers-english-integration.test.ts:176`, `185`; `account-answers-english.test.tsx:54` |

The script passed no phrase by the rule of one or two words. The rest of its list is counts: a sentence
that stood once stands twice, beside its call or in the worker's table, and in the message (Decisions, 2).

## The pseudo-language walk

- `account-answers-pseudo.test.tsx` (62, the app's): each reason at its screen, with its code (its own
  line) and without (the line of the call); a page; an account closed; a refused change; the deadline; no
  network; a session gone; the notices. The screen is opened in English and turned with the line on it.
  The last test holds the walk to every message of both modules.
- `account-failures-pseudo.test.tsx` (12): Resend, the reset page, the three ticks; that a dead link is still
  known by the server's English.
- `singer-more-pseudo.test.tsx` (1): the button.

**40 faults put into the code one at a time, 40 caught** (`tools/mutants.py`, `logs/mutants-1.log`,
`mutants-2.log`), in a copy that differs from the head in comments alone: a code lost, swapped or renamed on the way, a wait without its seconds, a sentence
reworded in the worker, the service or the module alone, a line read once instead of where it is drawn, a
seam never handed in or left behind, a dash or a line too long in a message. One got through at first: I had
aimed it at the wrong test file, and the right one catches it.

## Budgets, and how they were measured

In my store build from just before the budgets were written, at 390 and 320 px, each slot in its own font
(`tools/measure-s1.mjs`, `logs/measure-1.log`). Then every budget was drawn at its full length in its slot
(`tools/budgets-hold.mjs`, `logs/budgets-hold-1.log`): all hold.

| Slot | Font | Room at 390 / 320 px | A character, English / Spanish |
| --- | --- | ---: | ---: |
| Under a field, the sign-in sheet | Inter 500, 14 px | 350 / 280 px | 6.97 / 6.44 px |
| On a Settings screen | Inter 400, 13 px | 342 / 272 | 6.42 / 5.92 |
| A note at the top | Inter 600, 14 px | 304 / 234 | 7.03 / 6.51 |
| The reset page's line | Inter 400, 12 px | 308 / 238 | 5.93 / 5.46 |
| The three ticks, one row | Inter 400, 11.5 px | 243 / 173 without the ticks and gaps | 5.68 / 5.24 |

| Budget | Of | Why |
| ---: | --- | --- |
| 72 | every line but these | two lines in each slot, at 320 px too but for the note |
| 80 | `noAnswer` | two lines under a field |
| 84 | `suspended`, `sessionEnded` | two lines of a note |
| 126 | `unreachable` | three lines of a note |
| 120 | the two held deletions | three lines on the page that deletes |
| 22, 12, 12 | the ticks | one row at 390 px; `{min}` counts as written and draws one figure |
| none | `moreAbout` | only heard |

The plan said a line under a field at 320 px holds about 34 characters. It measured 40, on the 280 px of the
sign-in sheet.

## Gates

On the head unless it says `d04950a2c`, which is the same code (Look at these first, 1). Logs:
`logs/head/` for the head, `logs/final/` for `d04950a2c`.

| Gate | Exit | What it said |
| --- | ---: | --- |
| The pins on their own commit, in a copy of its tree (`logs/final/pins-before-*.log`) | 0 | 92 and 84 passed |
| The pins, `en_US` | 0 | 92 passed in 5 files, 84 in the app's |
| The pins, `de_DE` (`d04950a2c`) | 0 | 92 and 84 passed |
| `npx tsc --noEmit`, the root | 0 | on both heads |
| `pnpm typecheck:db` (`d04950a2c`) | 0 | |
| `npx tsc --noEmit`, the app (`d04950a2c`) | 0 | |
| The worker's tests, `workers/db-worker` (`d04950a2c`) | 0 | 2,672 passed in 132 files |
| The walks and the tests nearest my files | 0 | 985 passed in 54 files, 97 in the app's 11 |
| `src/lib/i18n` | 0 | 152 passed in 9 files |
| The app's catalogs, `src/i18n-catalogs.test.ts` (`d04950a2c`) | 0 | 4 passed |
| `vitest related`, every root test my files reach, in six shards (`d04950a2c`) | 0 | 12,743 passed in 1,017 files, 1 skipped (not mine) |
| `vitest related`, the app's, in two shards (`d04950a2c`) | 0 | 1,792 passed in 170 files |
| `pnpm run test:scripts` (`d04950a2c`) | 0 | 416 passed |
| ESLint, `--max-warnings 0`, my files of `src` and of the app | 0, 0 | `workers/` is not in that gate |
| Prettier, my files | 0 | but for `INDEX.md`, which its script writes, and `moderation.ts` (Noticed, 7) |
| `gen-agent-index.mjs --check`, `git diff --check` | 0, 0 | |
| `layers.mjs` | 0 | 0 new, 0 gone |
| `metrics-cheap.mjs --check` | **1** | only for the four counts it does not take; none it takes got worse |
| Those four, by hand (`tools/complexity.sh`) | 0 | my files have 4 functions past 15 and 2 past 50, as before the move; import cycles 0 errors and 38 circular, as the baseline has them |
| `scan-added.py` | 0 | "cancelled", the server's own word, and example addresses |
| `i18n-english-diff.mjs` | **1** | three strings, above |

`related` met no Guitar Night or Piano Night failure this time.

**Left to the pull request**, as you said: the whole lint and format, `metrics:check` as a whole, both whole
suites, `pr:validate`, and the builds without Cloud, for Android and for iOS.

## Builds and sizes

Mine are of `d04950a2c`; main's are `base-build`'s of 59c90466a.

| Build | Exit | Asserts | Main chunk | All .js, .css and .html |
| --- | ---: | --- | --- | --- |
| store contents | 0 | `assert-bundle` 0, "every check passed" | 4,617,011 to 4,620,872 (+3,861) | 15,914,258 to 15,918,338 (+4,080), 277 files |
| all contents | 0 | `assert-bundle` 0, "every check passed" | 4,623,918 to 4,627,780 (+3,862) | 16,235,449 to 16,239,530 (+4,081), 281 files |
| the website | 1 | all seven, one by one: 0 | see below | 24,196,321 to 24,196,888 (+567), 721 files |

Besides the main chunk only `ResetPasswordPage` changed in a native build (+219). The website's build ends 1
at Glassworks' staging step, which needs Git LFS files this container does not have; main's own ends the same
way. Its bundle was made before that step.

| First paint of the website | Main | Mine | Ceiling | Left |
| --- | ---: | ---: | ---: | ---: |
| Voice Mirror's four pages | 453,572 | 453,938 (+366) | 454,656 | 718 |
| Karaoke's four pages | 398,171 | 398,542 (+371) | 450,560 | 52,018 |
| `glass.html` | 423,103 | 423,474 (+371) | 430,080 | 6,606 |
| `glass-game.html` | 405,693 | 406,064 (+371) | 1,484,800 | 1,078,736 |
| Guitar Night | 1,517,227 | 1,517,668 (+441) | 1,843,200 | 325,532 |
| the main page and the five that share its bundle | 4,683,478 | 4,683,970 (+492) | 5,529,600 | 845,630 |
| Drum Night | 527,760 | 527,760 (0) | 528,000, its bundle's own | 240 |
| Piano Night, the lessons, the cast receiver | | 0 | | as before |

Chunk lists: `logs/native/{store,all}-d04950a2c-chunks.txt`, `web/d04950a2c/chunks.txt`,
`logs/final/first-paint.txt`.

## Screenshots

In `shots/head/`, 35 pictures a set, each with `said.txt`, the lines as the page has them. Store builds of
`d04950a2c` and of main at 59c90466a, against a stand-in server in the browser that answers with the worker's own
sentences (`tools/shots-vs-server.mjs` holds them to `answer-codes.ts`: 15 checked, 0 differ). No request left
the browser.

| Set | App | Server | Width | Against main's app and today's server |
| --- | --- | --- | ---: | --- |
| `before-sentences` | main's | today's | 390 | |
| `before-codes` | main's | with codes | 390 | 35 compared, 0 different |
| `after-sentences` | mine | today's | 390 | 35 compared, 0 different |
| `after-codes` | mine | with codes | 390 | 35 compared, 0 different |
| `before-codes-320`, `after-codes-320` | both | with codes | 320 | one against the other: 35, 0 different |
| `pseudo-sentences` | mine, `en-XA` | today's | 390 | 35 lines of 35 are the layer's |
| `pseudo-codes`, `pseudo-codes-320` | mine, `en-XA` | with codes | 390, 320 | 35 of 35, both |

Three sheets to look at: `sheet-english.png`, `sheet-pseudo.png` (a server with codes) and `sheet-today.png` (the same
app against today's server).

## Decisions

1. **English is never read from the table.** `failureWords` answers nothing in English, code or no code, so
   the server's sentence stays the only English there is. It could not be otherwise: two of its sentences
   have a dash no message may hold.
2. **The English of a call stands twice**, beside its call and in the message. 17 of the website's pages load
   `auth-service.ts` before they paint, all in English. The messages would only add weight there, and Voice
   Mirror's four had 1,084 bytes left. A test makes each call and holds the two together.
3. **The order in another language**: the server's reason, the call's line, the screen's, "servers not
   reached". A browser's own words ("Failed to fetch") are never drawn there.
4. **A reason no screen draws has a code and no message**: twelve, named in `failure-words.test.ts`. Blocking,
   reporting and the two provider buttons word a failure by its status or by what was pressed, in English today
   too.
5. **A dead reset link is still known by the server's English**, which is what the error's `message` is in every
   language. The route is the website's and has no code.
6. **"Sign-in failed (502)" keeps its number** in every language: whoever writes to us can name it.
7. **The Name screen and product updates borrow `ACCOUNT.boardsNotSaved`** ("Could not save that. Try again.")
   as their last fallback in another language. A key of my own there would have said the same.

Two answers nobody can meet read otherwise in English now. An error with no message at all is drawn as the
screen's fallback instead of "Error", and an answer whose `error` is an empty string as the call's own line
instead of nothing.

## Notes for the next move

- A new refusal a phone can meet: a line in `ANSWERS`, `answer(code)`, and, if a screen draws it, a message under
  the same key. `failure-words.test.ts` fails until the two agree or the code is named as never drawn.
- A screen that shows a failed call: keep the error, draw `failureLine(error, itsOwnMessage)`. On the website it
  stays English by itself.
- `sayApiUnreachable` takes one set of words at a time, and `installServerWords` has it now.
- The notes are in `CONVENTIONS.md` section 9, before "A name the server sends", and in `MISTAKES.md`, beside the
  other note on a fake clock.
- `tools/tree-of.sh <commit> <name>` makes a tree of one commit with the modules linked, to run pins on the code
  before a move. **Only `npx` in such a copy**: `pnpm` there wants to reinstall, and starts to purge the
  worktree's modules through the links. It stopped by itself once; nothing was lost.

## Noticed and left alone

1. **You take these two.** The refused name on the Account name screen: in English a line of transport with an
   address in it, which also runs off the right edge at 390 px. The good sentence is `nameNotAllowed`:
   `AccountNameScreen.tsx` hands it over already, and only another language than English draws it. And the
   comment in `handleEmailCodeVerify`, which says that the second factor and the recovery codes are kept,
   while the batch below it deletes both. The batch is the side that is meant: a test holds it ("wipes any
   pre-existing unverified TOTP and recovery codes on inbox reclaim",
   `node-tests/pre-account-takeover-integration.test.ts`).
2. A suspended account, a rate limit or a missing key during Apple or Google sign-in all read "could not reach your
   account" on a phone: the native sign-in keeps the kind of failure and drops the reason.
3. In English the browser's own words are drawn for no network on Delete account, Devices and Account ("Failed to
   fetch"; on an iPhone "Load failed").
4. English that files of other parts still draw when a server does not answer: `NO_ANSWER_TEXT` read directly in
   `src/features/challenges/weekly-service.ts:290`, `src/lib/standalone-account.ts:85`, `src/lib/webauthn.ts:222` (the
   website's) and `src/lib/uvr-stem-split.ts:68` and `434`. Karaoke keeps such a text in the song's session, in the
   language of the moment. And `community-lines.ts:60` builds "More about ..., by ...".
5. A suspended account that presses Resend gets two notes, one after the other.
6. The plan says that blocking and reporting draw the server's sentence. They never do. `PasswordRequirements.tsx` has
   no words of its own; `revokeAllSessions` has no caller.
7. `workers/db-worker/src/moderation.ts` (lines 41 to 43) does not pass Prettier on main either. I left it.

## What is left for the next part

- **The Spanish of four modules**: `server-answers`, `account-errors`, `password-rules`, `singer-more` (40 keys, 41
  strings).
- The website's side of the account (register, passkeys, the second factor's setup, the profile's editor) with its
  phase, on the same seam.

**For the Spanish glossary:**

- It has "two-step sign-in" and "authenticator app" (section 4.4). The server says "Two-factor authentication": use
  the first of those.
- "Unauthorized", "User not found", "is not configured" and "in this environment" are computer talk. The note above
  the messages asks for what they mean to a singer: a session that is over, an account that is gone, something not to
  be had just now.
- No row yet for credit pack, testing account, product updates and CAPTCHA. "Suspended" is `suspendida` in
  `blocked-list` and `singer-sheet`; an expired code or link is `caducado` in `device-link`, `verify-email` and
  `reset-password`.
- The ticks are parts of a list, and the page's own hint says the same three in one line: "8+ caracteres, una letra y un
  número" (`passwordHint`). Use its words: they fit one row at 390 px.
- "Sign-in failed (429)" and its like: the number is the server's, and stays.
