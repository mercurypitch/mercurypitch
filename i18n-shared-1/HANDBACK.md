# Phase 6, shared part 1: what the servers answer, and the account's own errors: hand-back

Branch `feat/native-v1-i18n-shared-1`, worktree `/home/user/wt/i18n-shared-1`,
on origin/main **@@BASE@@**. Head **@@HEAD@@**, six commits. Not pushed.
aetheris007 is author and committer of every commit; no trailers.

Paths that are not in the repository are under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-shared-1/`.

**Done.** Every refusal a phone's calls can meet now says a `code` beside its
`error`, 29 new ones, and nothing else of any answer changed. The app has its own line for each
reason a phone draws, and for each call that can fail: 40 keys, 41 strings, in four new
modules. In English a singer reads what they read before, from either server, by either app:
35 pictures of a phone are the same to the pixel in all three pairs. In the
pseudo-language no line of a server or a browser is left on any of those screens.

**Seven things to know before you merge:**

1. **The worker and the app can be released in any order.** Today's app against the new
   answers, and the new app against today's, are both tested and both photographed.
   Until the worker ships, a singer in Spanish reads the line of the call and not the
   reason: an expired second factor says "That code did not match", a wait "Sign-in
   failed (429)". Once it ships the same app says the reason.
2. **The English diff ends 1**, for three strings (The English diff). One is a template's
   constant part; the other two are the server's sentences with a long dash, which no
   message may hold. No singer reads the two in English: there the server's own
   sentence is drawn.
3. **No key of a module on main was added, changed or removed.** The Spanish to write is
   the four new modules (What is left). Until it is written those lines read English in
   Spanish, as they do today.
4. **Two of the Name and Account screen's fallbacks borrow a message on main**,
   `ACCOUNT.boardsNotSaved`: I did not add one, since its Spanish would be missing.
5. **On a phone a refused name draws a line of transport in English**, with an address in
   it, today and after this ("In English a singer reads what they read today"). The good
   sentence exists, on the website. In another language the app now says it. One word
   from you and English does too (Noticed, 1).
6. **@@FIRSTPAINT@@**
7. Two comments of mine stand in files that are not this part's, to tie two copies of one
   sentence together: `AccountSection.tsx` and `moderation.ts`/`testing-account-state.ts`.

## Commits, oldest first

@@COMMITS@@

## What moved, file by file

### The worker (`workers/db-worker/src`)

`answer-codes.ts` is new and imports nothing: `ANSWERS` (a code and its sentence, once),
`answer(code)`, `WAITS` and `tooMany` for the two waits. Each answer below is built from it. The
429 that stood at eight places is built at one. `auth.ts` is 50 lines shorter (4,756 to 4,706).

| Code | Where a phone meets it |
| --- | --- |
| `login_required` | `anonymous` (403, three places) |
| `credentials_invalid` | `login` |
| `email_invalid`, `email_reserved` | `email-code/request` |
| `email_code_invalid` | `email-code/verify` |
| `captcha_failed` | `email-code/request`, `login` and the others behind the check |
| `google_unavailable`, `google_token_invalid`, `apple_unavailable` | `google`, `apple` |
| `two_factor_expired`, `two_factor_code_invalid`, `two_factor_unavailable` | `2fa/verify` |
| `signed_out` | every call that needs a session, and `refresh` |
| `account_missing` | `me`, `resend-verification` |
| `session_missing` | `sessions/:id` |
| `email_missing`, `email_unavailable` | `resend-verification` |
| `deletion_held_for_refund`, `deletion_held_for_mail`, `deletion_unavailable` | `DELETE me` |
| `account_required_to_block`, `block_self`, `singer_missing`, `blocks_full` | `blocks` |
| `account_required_to_report`, `report_target_missing`, `report_self` | `reports` |
| `too_many_requests` with `retryAfter` | every rate limit above |
| `too_many_attempts` with `retryAfter` | `2fa/verify` |

The three that had a code keep it and are built where they were: `display_name_refused`,
`account_suspended`, `test_account_inactive`.

**Left without a code, and why** (I followed each call of `src/db/services/` that a phone's
screen makes):

- the data routes' own answers and `index.ts`'s own 429 (`/api/userProfiles` and the rest):
  today's Name screen draws the whole body of such an answer, so a new field would be read;
- 500, 403 "Origin not allowed", "JWT_SECRET not configured", the preview's 503, and the
  400s and 405s of a request the app never sends;
- 426, which has a screen of its own;
- `/register`, `/forgot-password` and `/reset-password`: the website's (their rate limit and
  CAPTCHA are coded, being shared);
- setting up, turning on and turning off the second factor: the website's Settings;
- `logout-all`, which no app calls;
- the Drive and device-link answers, read by name or by status already; Apple's
  `invalid_token`;
- passkeys, admin, friends, billing, and Karaoke's `uvr-*` answers.

### The client

| Module | Keys | Strings | Holds |
| --- | ---: | ---: | --- |
| `src/lib/server-answers.messages.ts` (`SERVER_ANSWERS`, `i18n:server-answers`) | 19 | 20 | the server's reasons a phone draws, each under its code |
| `src/lib/account-errors.messages.ts` (`ACCOUNT_ERRORS`, `i18n:account-errors`) | 17 | 17 | what a call says for itself, the two notices about a session, no answer, no server |
| `src/lib/password-rules.messages.ts` (`PASSWORD_RULES`, `i18n:password-rules`) | 3 | 3 | the ticks under a new password |
| `src/components/moderation/singer-more.messages.ts` (`SINGER_MORE`, `i18n:singer-more`) | 1 | 1 | "More about {name}" |

- `src/lib/account-error.ts` (no words in it): `AccountError`, which every service of the
  account now throws: the English a screen draws as its `message`, and beside it which call
  it was, the server's status, code, seconds and reason.
- `src/lib/failure-words.ts`: the line for an error in another language. The server's reason, if
  this app knows the code; else the call's own line; else the screen's; else that the servers
  could not be reached. **In English it says nothing**, and the line is drawn as before.
- `src/lib/no-answer-copy.ts` still imports nothing. `sayFailures` is the seam, and
  `failureLine(error, fallback)` what a screen asks where it draws.
- `apps/mercurypitch/src/shell/server-words.ts`: `installServerWords()`, which the shell calls
  as it comes up. It hands in the words of a failure, of the two session notices, and of
  "Can't reach Mercury Pitch's servers" (`sayApiUnreachable`, with the first launch's line still
  ahead of it).
- The screens keep the error and write the line where it is drawn, so it follows a change of
  language: Account name, Account, Delete account, Devices, the sign-in sheet, the reset page.
  A notice is written once, as it is raised.
- The five services lost three copies of "read the server's sentence". `auth-service.ts` is 27 lines
  shorter (1,494 to 1,467).

**What a phone still draws in English besides**, not in this part's files: see Noticed, 5.

## The pin tests

Written first (@@PINCOMMIT@@), on the code before the move, and not touched since. **176 of 176 pass
on that commit and on the head.**

| File | Tests | Holds |
| --- | ---: | --- |
| `workers/db-worker/node-tests/phone-answers-english-integration.test.ts` | 72 | 70 refusals staged on the real migrations: status, `Retry-After` and **every field of the JSON** but for the two new ones; that no data route says more than it did |
| `apps/mercurypitch/src/shell/settings/account-answers-english.test.tsx` | 84 | each sentence, at the screen that draws it, from the server of today and from the one that says a code; a page where the JSON should be; no answer; no network |
| `src/components/account/account-failures-english.test.tsx` | 11 | Resend, the reset page, the ticks |
| `src/components/moderation/singer-more-english.test.tsx` | 2 | the button's name |
| `src/db/services/account-notices-english.test.ts` | 3 | suspended, session over, no server |
| `src/db/services/auth-answer-codes.test.ts` | 4 | that a signed-out device and a dead session are understood alike from both servers |

Later, with the move:

- `node-tests/phone-answers-codes-integration.test.ts` (71): the code of every staged answer,
  and its seconds.
- `src/lib/failure-words.test.ts` (40): **each app line against the server's sentence**, both
  imported; the codes no screen draws, by name; both languages against a server with a code,
  without one, and with one this app does not know.
- `src/db/services/account-lines.test.ts` (20): makes each call fail and holds the English in the
  service to the message.
- `apps/mercurypitch/src/shell/server-words.test.ts` (7).

**Existing tests I edited: six, and no English that a screen draws is asserted differently.**

- `workers/db-worker/src/auth.test.ts`, `turnstile.test.ts` and
  `node-tests/withdrawal-integration.test.ts`: they compare whole bodies, which have the new field.
- `leagues-pseudo.test.tsx`, `legend-pseudo.test.tsx` (the app's) and
  `ResetPasswordPage.pseudo.test.tsx`: "More about" and the three ticks are off their lists of what
  stays English.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` **exits 1**, for three strings
(`logs/final/english-diff.txt`):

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
| "Resend failed ({})", "Could not send the reset email ({})", "Could not reset the password ({})", "Could not delete account ({})" | `` `${fallback} (${res.status})` ``, `auth-service.ts:1309`, called at 1290, 1328, 1361 and 1453 | `account-failures-english.test.tsx:147`, `208`, `197`; `account-answers-english.test.tsx:246` |
| "Testing account expired", "... revoked" | `` `Testing account ${error.reason}` ``, `workers/db-worker/src/testing-account-state.ts:84` | `account-answers-english.test.tsx`, `TESTING_ENDED`; `phone-answers-english-integration.test.ts:176`, `185` |
| the two sentences without a dash | "That sign-in expired [dash] enter your password again" and "That code did not match [dash] check the app and try again", `twofa-routes.ts:306` and `317` | English still draws the server's, dash and all: `account-answers-english.test.tsx:111`, `116`. `failure-words.test.ts:56` names the two as the only lines that differ |

The script passed no phrase by the rule of one or two words. The rest of its list is counts: a
sentence that stood once stands twice, beside its call or in the worker's table and in the message
(Decisions, 2).

## The pseudo-language walk

- `account-answers-pseudo.test.tsx` (62, the app's): each reason at its screen, with its code (its
  own line) and without (the line of the call); a page; an account closed; a refused change; the
  deadline; no network; a session gone; the notices. Opened in English, turned with the line on the
  screen. Held to every message of both modules (`noteAsked`, `neverAsked`).
- `account-failures-pseudo.test.tsx`: Resend, the reset page, and the three ticks. A dead link is
  still known by the server's English.
- `singer-more-pseudo.test.tsx`: the button.

@@MUTANTS@@

## Budgets, and how they were measured

In my store build at 390 and 320 px, each slot in its own font (`tools/measure-s1.mjs`); then
every budget drawn at its full length in its slot (`tools/budgets-hold.mjs`,
`logs/budgets-hold-1.log`): all hold.

| Slot | Font | Room at 390 / 320 px | A character, English / Spanish |
| --- | --- | ---: | ---: |
| Under a field, the sign-in sheet | Inter 500, 14 px | 350 / 280 px | 6.97 / 6.44 px |
| On a Settings screen | Inter 400, 13 px | 342 / 272 | 6.42 / 5.92 |
| A note at the top | Inter 600, 14 px | 304 / 234 | 7.03 / 6.51 |
| The reset page's line | Inter 400, 12 px | 308 / 238 | 5.93 / 5.46 |
| The three ticks, one row | Inter 400, 11.5 px | 243 / 173 px without the ticks and gaps | 5.68 / 5.24 |

| Budget | Of | Why |
| ---: | --- | --- |
| 72 | every line but these | two lines in each slot, at 320 px too but for the note |
| 80 | `noAnswer` | two lines under a field |
| 84 | `suspended`, `sessionEnded` | two lines of a note |
| 126 | `unreachable` | three lines of a note |
| 120 | the two held deletions | three lines on the page that deletes |
| 22, 12, 12 | the ticks | one row at 390 px. `{min}` counts as written and draws one figure |
| none | `moreAbout` | only heard |

The plan said a line under a field at 320 px holds about 34 characters: it measured 40, on the
280 px of the sign-in sheet.

## Gates

@@GATES@@

**Left to the pull request**, as you said: the root's whole lint and format, `metrics:check` as a
whole, both whole suites, `pr:validate`, and the builds without Cloud, for Android and for iOS.

## Builds and sizes

@@BUILDS@@

## Screenshots

@@SHOTS@@

## Decisions

1. **English is never read from the table.** `failureWords` answers nothing in English, code or
   no code, so the server's sentence stays the only English there is. It could not be otherwise:
   two of its sentences have a dash no message may hold.
2. **The English of a call stands twice**, beside its call and in the message.
   `auth-service.ts` is on the first paint of 17 of the website's pages, which are in English;
   a message read there would bring the language layer to all of them. A test makes each call and
   holds the two together.
3. **The order in another language**: the server's reason, the call's line, the screen's, "servers
   not reached". A browser's own words ("Failed to fetch") are never drawn there.
4. **A reason no screen draws has a code and no message**: twelve of them, named in
   `failure-words.test.ts`. Blocking, reporting, Devices, product updates and the two provider buttons
   word a failure by its status or by what was pressed, in English today too.
5. **A dead reset link is still known by the server's English**, which is what the error's
   `message` is in every language. The route is the website's and has no code.
6. **"Sign-in failed (502)" keeps its number** in every language: whoever writes to us can name it.

Two answers nobody can meet read otherwise in English now: an error with no message at all is
drawn as the screen's fallback instead of "Error", and an answer whose `error` is an empty string
as the call's own line instead of nothing.

## Notes for the next move

- A new refusal a phone can meet: a line in `ANSWERS`, `answer(code)`, and, if a screen
  draws it, a message under the same key. `failure-words.test.ts` fails until the two agree or the
  code is named as never drawn.
- A screen that shows a failed call: keep the error, draw `failureLine(error, itsOwnMessage)`. On the
  website it stays English by itself.
- `sayApiUnreachable` takes one set of words at a time, and `installServerWords` has it now.
- The notes are in `CONVENTIONS.md` section 9, before "A name the server sends", and in
  `MISTAKES.md`, beside the other note on a fake clock.

## Noticed and left alone

1. **A refused name reads as a line of transport on a phone**, in English:
   "ServerAdapter: 400 ... {"error":"displayName uses a word that is not allowed"}". The website says "That name
   uses a word we don't allow. Try another." (`AccountSection.tsx:151`), and the message is there now
   (`nameNotAllowed`): in `AccountNameScreen.tsx` it is one condition away.
2. **`handleEmailCodeVerify` says one thing and does another** (`auth.ts`): its comment keeps the
   second factor and the recovery codes when an address is proven, and the batch deletes both. It is a
   rule of signing in, so I changed nothing.
3. A suspended account, a rate limit or a missing key during Apple or Google sign-in all read "could
   not reach your account" on a phone: the native sign-in keeps the kind of failure and drops the reason.
4. In English the browser's own words are drawn for no network on Delete account, Devices and Account
   ("Failed to fetch"; on an iPhone "Load failed").
5. English that other parts' files still draw when a server does not answer: `NO_ANSWER_TEXT`
   read directly in `weekly-service.ts:290`, `standalone-account.ts:85`, `webauthn.ts:222` and
   `uvr-stem-split.ts:68` and `434` (Karaoke keeps such a text in the song's session, in the language of
   the moment); `community-lines.ts:60`, "More about ..., by ...".
6. A suspended account that presses Resend gets two notes, one after the other.
7. Blocking and reporting never draw the server's sentence, unlike the plan says; `PasswordRequirements.tsx`
   has no words of its own; `revokeAllSessions` has no caller.
8. **For whoever tests in a copy of a tree with linked `node_modules`: only `npx` there.** `pnpm exec` wants
   to reinstall and starts to purge the modules through the links. It stopped by itself, nothing was lost.

## What is left for the next part

- **The Spanish of four new modules**: `server-answers`, `account-errors`, `password-rules`, `singer-more`.
- The website's side of the account (register, passkeys, the second factor's setup, the profile's
  editor) with its phase, on the same seam.

**For the Spanish glossary:**

- "Unauthorized", "User not found", "is not configured" and "in this environment" are computer talk. The
  note asks for what they mean to a singer: a session that is over, an account that is gone, something not
  to be had just now.
- No row yet for: two-factor authentication, authenticator app, credit pack, testing account, product
  updates, CAPTCHA.
- The ticks are parts of a list, and the page's own hint says the same three in one line
  (`passwordHint`, `reset-password.messages.ts`): use its words. "8+ caracteres", "una letra", "un número" fit
  one row at 390 px, and take two at 320 as they would in any language.
- "Sign-in failed (429)" and its like: the number is the server's and stays.
