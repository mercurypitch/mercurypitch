## Why

The app's words are moving into messages, one surface at a time, so each can be translated. This part is about what a singer reads when an account call fails. Until now a phone drew the server's own English sentence, whatever language the app is in. Nothing a singer reads in English changes.

## What moves

41 strings (40 messages) in four new modules.

| Module | What it holds | Messages | Strings |
| --- | --- | ---: | ---: |
| `src/lib/server-answers.messages.ts` | the server's reasons a phone draws, each under its code | 19 | 20 |
| `src/lib/account-errors.messages.ts` | what a call says for itself, the two notices about a session, no answer, no server | 17 | 17 |
| `src/lib/password-rules.messages.ts` | the ticks under a new password | 3 | 3 |
| `src/components/moderation/singer-more.messages.ts` | "More about {name}" | 1 | 1 |

No message of a module that was on `main` is added, changed or removed.

**The worker.** Each refusal that a phone's account, block and report calls can meet now says a `code` beside its `error`: 29 new codes, and nothing else of any answer changes (its sentence, status and headers stay). Each sentence stands once, in `workers/db-worker/src/answer-codes.ts`. A wait carries its seconds in a field of its own.

- The data routes' own answers have no code, because today's Name screen draws the whole body of such an answer.
- What only the website calls has none either: registering, setting up the second factor, passkeys, billing.

**The app.** Every account service throws an `AccountError`. Its text is the English a screen draws today. Beside it stand the call it was, and the server's status, code, seconds and reason.

- In English a screen draws that text, as before. `failureLine(error, fallback)` is what it asks where it draws.
- In another language the line is the server's reason if this app knows the code, else the call's own line, else the screen's, else that the servers could not be reached. A browser's own words ("Failed to fetch") are never drawn there.
- The screens keep the error and not the line, so it follows a change of language.
- The native shell hands the words in as it comes up. The website loads none of them.

**The worker and the app can be released in either order.** The new app against today's server and today's app against the new answers are both tested and both photographed. Until the worker is out, a singer in another language reads the line of the call and not the reason: "Could not delete account (409)" and not that a refund is still in progress. So the worker is best out before the first store build in another language.

## How the English is held

- **Pins first.** Six files, 176 tests: 70 refusals staged on the real migrations, with every field of the answer, and each sentence at the screen that draws it, from a server with codes and from one without. They pass on the commit before the move and are the same after it.
- **Each line of the app against the server's sentence**, both imported, so one cannot be reworded without the other. The twelve codes no screen draws are named in that test.
- **Walks.** Each screen is opened in English with the failure on it, turned to the pseudo-language and searched for a word left in English.
- **They can fail.** 40 mistakes a move like this can make were put in one at a time, and each turned a test red.
- **`scripts/i18n-english-diff.mjs` ends 1**, on three strings:

| String | What it was | Held by |
| --- | --- | --- |
| "Sign-in failed" | the constant part of a template, `auth-service.ts:417` | `account-answers-english.test.tsx` |
| "That sign-in expired. Enter your password again." and "That code did not match. Check the app and try again." | the server's sentences, which have a long dash that no message may hold (`twofa-routes.ts:306` and `317`) | English still draws the server's own: `account-answers-english.test.tsx`, `phone-answers-english-integration.test.ts` |

It also asks for the pin of each line the old code built from values:

| Lines | Held by |
| --- | --- |
| "Resend failed (...)", "Could not send the reset email (...)", "Could not reset the password (...)" | `account-failures-english.test.tsx` |
| "Could not delete account (...)" | `account-answers-english.test.tsx` |
| "Testing account expired", "Testing account revoked" | `phone-answers-english-integration.test.ts`, `account-answers-english.test.tsx` |

## Proof

On this head:

| Gate | Result |
| --- | --- |
| `scripts/i18n-english-diff.mjs` | ends 1, see above |
| The worker's tests | 2,672 tests in 132 files pass |
| The account's services and screens, the pins, the walks, `src/lib/i18n` | 651 tests in 70 files pass |
| The app's Settings, its hand-over of the words, its catalogs | 800 tests in 84 files pass |
| Layers, index | no new import that the metrics forbid, up to date |

On the same code before it came onto the newest `main`, which had changed none of these files:

| Gate | Result |
| --- | --- |
| Typecheck: root, worker, app | clean |
| `vitest related` over the changed sources | 12,743 tests in 1,017 files pass, and 1,792 in 170 files of the app |
| `test:scripts` | 416 pass |
| ESLint and prettier on the changed files | clean |
| Builds and their asserts | the store's contents and all contents pass; the website's seven asserts pass |

**Screenshots.** 35 screens of a phone with a refusal or a failure on them, against a stand-in server that answers with the worker's own sentences. `main`'s app and this one, each with codes and without, are the same to the pixel at 390 px, and with codes at 320 px too. In the pseudo-language all 35 lines come from the messages, at both widths.

**Sizes.** The native main chunk grows by 3,861 bytes. On the website Voice Mirror's four pages grow by 366 bytes, which leaves 718 of their 454,656. Drum Night (527,760 of 528,000), Piano Night and the lessons do not change.

## Tests changed

- `auth.test.ts`, `turnstile.test.ts` and `withdrawal-integration.test.ts` compare whole answers, which have the new field.
- `leagues-pseudo.test.tsx`, `legend-pseudo.test.tsx` and `ResetPasswordPage.pseudo.test.tsx` no longer let "More about" and the three ticks pass in English.

## Noticed, and left as it is

- In English, a public name with a word that is not allowed still shows the call's own technical text on the Name screen. The good sentence is there and only another language draws it. The next small pull request fixes that.
- The comment over the email code's route says that the second factor is kept when an unproven address is claimed, while the code deletes it on purpose and a test holds that. The same pull request corrects the comment.
- A suspended account or a wait during Apple or Google sign-in reads "could not reach your account" on a phone: that sign-in keeps the kind of failure and drops the reason.
- A suspended account that presses Resend gets two notices, one after the other.

## Left for later

The Spanish of these four modules. The website's side of the account, with the website's own phase.
