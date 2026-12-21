# Hand-back: Part B, Account and sign-in (the English move, phase 3)

Branch `feat/native-v1-i18n-account` in `/home/user/wt/i18n-account`,
rebased onto `origin/main` 64297b74b (Part A, #1547) with
`git rebase --force-rebase` under the repository identity: author and
committer aetheris007 on every commit, no trailer. Not pushed.

## Commits, oldest first

| Commit    | Subject                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------- |
| ef4ae780c | test(i18n): Pin the English the account screens build, before it moves                            |
| 58916cb24 | fix(i18n): Read JSX entities as the page shows them in the English diff                           |
| 035a41c18 | feat(i18n): Draw an element inside a message, and sweep such a line whole                         |
| 5be0f1b1d | fix(i18n): Pass sentences a line held whole, and the words beside its element, in the English diff |
| cec986e30 | refactor(account): Move the sign-in sheet's English into messages                                 |
| b1812c56e | refactor(account): Move the Account screens' English into messages                                |
| e2125cac9 | refactor(account): Move Keep's English into messages, its Cloud lines apart                       |
| 9475a2051 | refactor(account): Move the voiceprint ask's and Delete account's English into messages           |
| 628a8e43a | refactor(account): Move the web's account notices and reset page English into messages            |
| 119790711 | docs(i18n): Note lines with elements, kept names and Cloud's getters for the next move            |

The pin tests are the first commit and pass on the pre-move code: on
ef4ae780c, which is origin/main 64297b74b plus the pins and nothing else,
root 4 files and 10 tests, app 4 files and 26 tests, all passed
(`logs/base2/pins-root.log`, `logs/base2/pins-app.log` of my folder). They
pass on the head too (the gates below). No later commit touches them:
`git diff ef4ae780c HEAD` over the eight pin files is empty.

### The rebase onto Part A

- `assert-bundle.mjs`: both Cloud surfaces filed under
  `carriedWith('KARAOKE_IMPORT')`, Part A's `i18n:settings-cloud` then
  `i18n:keep-cloud`.
- `bundle-languages.test.mjs`: Part A's test name kept ("every Cloud
  surface's messages"); the list holds both, in the order the repository
  gives them (keep before settings), and the label says 4 surfaces.
- `docs/agent/CONVENTIONS.md` §9: Part A's "More patterns." first, then
  mine. Two of my bullets now point at Part A's: the exported names as
  getters "as a list built at module scope does (above)", and the Cloud
  getter as the case where code in every build reads it, beside Part A's
  function that only Cloud's code calls.
- `docs/agent/MISTAKES.md`: Part A's entry, then my two.
- `docs/agent/INDEX.md`: regenerated with its script (only the i18n
  layer's size changes, 1.5k to 1.6k).
- Part A moved the Settings alert's Cancel into its messages, so my two
  walks that named it as English left (`AccountScreen.pseudo.test.tsx`,
  `DeleteAccountScreen.pseudo.test.tsx`, both new in this branch) now
  assert that nothing is left; folded into the commits that add them.
- Part A's walks (`settings-pseudo.test.tsx`, `settings-cloud-pseudo.test.tsx`,
  `storage-pseudo.test.tsx`) pass my words as `names` (their
  `ACCOUNT_WORDS`: "Account", "Practicing on this phone", "Sign in", "Save
  your progress"; "23 takes, only on this phone" and Storage's two clear
  lines). With this move those words come through the layer, so the names
  match nothing on the page and the walks pass unchanged (app suite, 308
  files). The lists can be dropped in a later change; I left Part A's tests
  as they are. The names `account-copy.ts` exports, which Part A's screens
  read, all still work.

## What moved, file by file

### Native app, `apps/mercurypitch/src/shell/settings/`

- **`sign-in.messages.ts`** (new, `i18n:sign-in`): every word the sign-in
  sheet writes. Pane titles; the ways in (Continue with Apple, Continue with
  Google, Email me a code, Use a password instead); field labels and hints;
  the buttons and their busy words (Sending…, Checking…, Signing in…); the
  code pane's lead with the address in bold (one message, the address
  drawn inside); "New here? Any of these sets up your account as you sign
  in."; the small print "By continuing you accept the {terms} and the
  {privacy}." with both links drawn inside; the offline note (its bold
  title and a `select` by device); "{provider} sign-in is not available on
  this phone/iPad/tablet"; the refused token line; the Signed in toast; and
  "Use the same way on this phone, your next one and the web." by device.
- **`SignInSheet.tsx`**: reads `SIGN_IN`. Exports `AcceptTerms` (the small
  print; an optional `lead` sentence goes first in the same run of text,
  see Screenshots) and `FailureLine`, which Keep draws too.
- **`sign-in-flow.ts`**: the unavailable and refused-token lines come from
  `SIGN_IN`; the provider's name from `SIGN_IN.providerApple/providerGoogle`;
  the device from `deviceNoun()` instead of `thisDeviceLower()`.
- **`sign-in-landing.ts`**: the Signed in toast.
- **`account.messages.ts`** (new, `i18n:account`): Settings' Account row
  (label, the signed-out line by device, the value); the More sheet's
  signed-out line; the Account screen signed out (no account, signed out
  here, what an account adds by device, "Takes stay on this phone." by
  device, Sign in or create an account) and signed in (provider line by
  provider, the Apple relay note, Copy address and its two toasts, the
  unreachable card, Name, Two-step with its lines by device, Devices with
  "This phone and N others" by device, Blocked, News, Boards with its error,
  Sign out with its question and toast); the fill note (lead by device,
  the counts as `plural`s joined by one message, the failure); the name
  screen (label, hint, the empty error, Saving…, Save, the saved toast);
  and Storage's account lines (clear takes, clear voiceprints by where they
  are, the takes count by device).
- **`account-copy.ts`**: every name others import stays, now getters and
  functions over the messages: `ACCOUNT_ROW`, `ACCOUNT_SIGNED_OUT`,
  `ACCOUNT_OFFLINE`, `ACCOUNT_SIGNED_OUT_HERE`, `SIGN_OUT_QUESTION`,
  `TWO_STEP`, `FILL_NOTE`, `STORAGE_COPY`, `KEEP`, `VOICEPRINT_ASK`,
  `DELETE_ACCOUNT`, `DELETE_QUESTION`, `accountPromises`,
  `signInEverywhere`, `takesStayHere`, `fillLine`, `takesLine`, `keepFact`,
  `keepGiftLine`, `voiceprintAskTitle`, `voiceprintAskBody`,
  `voiceprintsKept`, `accountDeleted`. Part A's files need no edit. Three
  constants with no reader left were removed: `ACCOUNT_ADDS_TITLE`,
  `MORE_ACCOUNT_SIGNED_OUT` (more-lines.ts now reads
  `ACCOUNT.moreSignedOut`) and `RELAY_NOTE` (its one test now reads
  `ACCOUNT.relayNote`).
- **`AccountScreen.tsx`, `AccountNameScreen.tsx`, `AccountFillNote.tsx`,
  `account-state.ts`** (the provider line), **`account-actions.ts`** (the
  boards error, the signed-out toast): read `ACCOUNT`.
- **`keep.messages.ts`** (new, `i18n:keep`): Not now, both titles, the
  card's label, the twin line ("You share a range with {twin}.", the name
  held together with no-break spaces as before), every phone and the web,
  Find your range first, the one-line fact by device, Use email.
- **`keep.cloud.messages.ts`** (new, `i18n:keep-cloud`): the free song,
  its email caveat, and the launch gift with its `plural` and its day.
  Read only behind `IS_NATIVE_BUILD && !KARAOKE_IMPORT` in `KEEP.freeSong`,
  `KEEP.freeSongEmail` and `keepGiftLine`; filed under
  `carriedWith('KARAOKE_IMPORT')` in `KARAOKE_STAGE_2`
  (`apps/mercurypitch/scripts/assert-bundle.mjs`), and listed in
  `bundle-languages.test.mjs`'s repository test (4 surfaces, beside Part
  A's `settings.cloud.messages.ts`).
- **`AccountOffer.tsx`**: the twin line and the small print
  (`AcceptTerms`, after the free song's caveat when songs are offered).
- **`voiceprint-ask.messages.ts`** (new, `i18n:voiceprint-ask`): the title
  (one or more), the body (one by device; counts by device), Keep on this
  account, and the kept toasts.
- **`delete-account.messages.ts`** (new, `i18n:delete-account`): the lead,
  what goes (by account kind), Sign in with Apple's row, what stays (by
  device), the link to the web, the button, Deleting…, the failure, the
  question and the deleted toast (by device).
- **`DeleteAccountScreen.tsx`**: the busy word and the failure fallback.

Shared files a move needed: `apps/mercurypitch/src/shell/more-lines.ts`
(phase 2's: one import and one line, `ACCOUNT.moreSignedOut` for the removed
constant), `assert-bundle.mjs` and `bundle-languages.test.mjs` (above).

### Web, `src/`

- **`src/components/account/local-progress.messages.ts`** (new,
  `i18n:local-progress`), read by
  `src/features/account/local-progress-notice.ts` (the counted
  phrase: sessions and days as `plural`s, joined by one message, or "your
  practice so far"; and the note to the team) and by
  `src/components/account/LocalProgressNotice.tsx` (title, the paragraph
  with the bold count drawn inside, a `select` for is or are, the three
  other lines, both buttons). The module sits beside the notice, as the
  other two web modules sit beside theirs: in `src/features/account/` the
  notice's import of it was one more import from `components` into
  `features`, which the layering ratchet counts (227 to 228).
- **`src/components/account/verify-email.messages.ts`** (new,
  `i18n:verify-email`), read by `VerifyEmailBanner.tsx`: the line with the
  address drawn inside, Resend, Sending…, Sent, the X's name and tip, and
  the three toasts after the link, and the resend failure's fallback.
- **`src/components/account/reset-password.messages.ts`** (new,
  `i18n:reset-password`), read by `ResetPasswordPage.tsx`: every view's
  title, line, label, hint and button, the X's name, show and hide, its own
  two errors, and the sent line with the address drawn inside.

### Tooling

- **`src/lib/i18n/rich-text.ts`** (new): `slots` and `withSlots`, an
  element (a link, a bold value) inside a message. Tests in
  `rich-text.test.tsx`.
- **`src/tests/helpers/pseudo-rich.ts`** (new, beside `pseudo-sweep.ts`,
  whose exports are unchanged): `plainEnglishAcross`, the pseudo sweep of a
  block drawn around an element. Tests in `pseudo-rich.test.ts`.
- **`scripts/i18n-english-diff.mjs`**: reads a JSX entity (`&apos;`) as the
  page shows it; passes a sentence that a template on the other side holds
  whole, and the words beside a template's leading or trailing element.
  Tests added to `scripts/i18n-english-diff.test.mjs`, including two that
  still fail a sentence changed as its line split.

### Left in English, on purpose

- `src/features/account/NativeSignInPanel.tsx`: the Developer screen's.
- `src/features/account/native-sign-in.ts`: its error texts are
  diagnostics. `sign-in-flow.ts` maps every `NativeSignInError` kind to a
  `SIGN_IN` message or the offline note, so none reaches a singer.
- `RESET_LINK_DEAD` in `ResetPasswordPage.tsx`: the server's text,
  compared to choose the dead-link view, never shown.
- The reset page's wordmark ("Mercury", "Pitch"): the app's name.
- Errors that arrive from the server or the browser (`failureText(err,
  ...)`, "Failed to fetch" on the reset page): phase 6. The fallbacks the
  screens write themselves moved.
- The note to the team: its sentences moved (the singer reads them before
  sending); the `device:` and `account:` lines with the two ids stay as
  they are, for the team.
- Keep's gift day keeps its `en-GB` date format (`offerDay`).

## Pin tests (commit ef4ae780c)

- `apps/mercurypitch/src/shell/settings/account-copy.pin.test.ts`: "the
  lines that name the device in hand" (each line on a phone, an iPad, an
  Android tablet); "the lines built from a count" (Keep's launch gift with
  one song, several, with and without its day; what reached the account,
  nothing, one of each, many; the voiceprint ask's title and kept counts).
- `AccountScreen.pin.test.tsx`: the Devices row on each device; the
  identity card's provider line (Apple, Google, email), the nameless
  account, Copy address and Sign out read whole after their icons.
- `SignInSheet.pin.test.tsx`: each way in read whole after its mark; the
  small print with its two links; the code pane's lead with the address in
  bold; a lost connection and "not available" on each device; the refused
  token for Apple and Google.
- `AccountOffer.pin.test.tsx`: the twin line with its no-break space; the
  small print with and without the free song's caveat; the gift row.
- `src/features/account/local-progress-notice.pin.test.ts`:
  `describeLocalProgress` one or several, alone or joined; the note to the
  team in full.
- `src/components/account/LocalProgressNotice.pin.test.tsx`: the first
  paragraph for six counts, with is or are.
- `src/components/account/ResetPasswordPage.pin.test.tsx`: the request
  text and the sent line with the address.
- `src/components/account/VerifyEmailBanner.pin.test.tsx`: the line with
  the address in bold.

## English diff

`node scripts/i18n-english-diff.mjs origin/main HEAD` on the final tree:
exit 0, "the static English held" (gates log `english-diff.log`). Output, with
the pin test behind each listed string:

```text
i18n-english-diff: origin/main (forked at 64297b74b) to HEAD (119790711)
Read 16 changed files at the fork and 26 at the head, and the English of 34 messages modules besides at the head.

Static English: the same on both sides (138 strings), but for the strings one side builds with values, listed below.

Strings built with values that differ. Name the pin test that covers each one in the pull request:
  only at the fork: "{}By continuing you accept the{}{}{}and the{}{}."  apps/mercurypitch/src/shell/settings/AccountOffer.tsx:298
  only at the fork: "{}Copy address"  apps/mercurypitch/src/shell/settings/AccountScreen.tsx:132
  only at the fork: "{} and {} other{}"  apps/mercurypitch/src/shell/settings/AccountScreen.tsx:146
  only at the fork: "{}Sign out"  apps/mercurypitch/src/shell/settings/AccountScreen.tsx:396
  only at the fork: "{} Check the connection and try again. You are still practicing on{}{}."  apps/mercurypitch/src/shell/settings/SignInSheet.tsx:66
  only at the fork: "{}Continue with Apple"  apps/mercurypitch/src/shell/settings/SignInSheet.tsx:98
  only at the fork: "{}Continue with Google"  apps/mercurypitch/src/shell/settings/SignInSheet.tsx:110
  only at the fork: "{}Email me a code"  apps/mercurypitch/src/shell/settings/SignInSheet.tsx:121
  only at the fork: "New here? Any of these sets up your account as you sign in. By continuing you accept the{}{}{}and the{}{}."  apps/mercurypitch/src/shell/settings/SignInSheet.tsx:134
  only at the fork: "Your whole history, not only what {} keeps"  apps/mercurypitch/src/shell/settings/account-copy.ts:27
  only at the fork: "On your next {}, and on the web"  apps/mercurypitch/src/shell/settings/account-copy.ts:28
  only at the fork: "Still yours if {} is lost"  apps/mercurypitch/src/shell/settings/account-copy.ts:29
  only at the fork: "Use the same way on {}, your next one and the web."  apps/mercurypitch/src/shell/settings/account-copy.ts:39
  only at the fork: "Takes stay on {}."  apps/mercurypitch/src/shell/settings/account-copy.ts:47
  only at the fork: "Without an account, only {} can open it."  apps/mercurypitch/src/shell/settings/account-copy.ts:97
  only at the fork: "Practicing on {}"  apps/mercurypitch/src/shell/settings/account-copy.ts:118
  only at the fork: "Everything you practice is kept on {}."  apps/mercurypitch/src/shell/settings/account-copy.ts:131
  only at the fork: "You are still signed in on {}; your practice here is safe."  apps/mercurypitch/src/shell/settings/account-copy.ts:139
  only at the fork: "Your account's history shows again when you sign in. Everything you practice is kept on {}."  apps/mercurypitch/src/shell/settings/account-copy.ts:150
  only at the fork: "Your practice stays on {}. Sign in again any time to see your account's history."  apps/mercurypitch/src/shell/settings/account-copy.ts:158
  only at the fork: "Turn it on from the web. {} asks for the code."  apps/mercurypitch/src/shell/settings/account-copy.ts:177
  only at the fork: "Change it from the web. {} asks for the code."  apps/mercurypitch/src/shell/settings/account-copy.ts:180
  only at the fork: "Your account's history is on {} now:"  apps/mercurypitch/src/shell/settings/account-copy.ts:192
  only at the fork: "What {} kept is still here."  apps/mercurypitch/src/shell/settings/account-copy.ts:197
  only at the fork: "A voiceprint made on {} before signing in is not part of this account yet."  apps/mercurypitch/src/shell/settings/account-copy.ts:233
  only at the fork: "{} voiceprints made on {} before signing in are not part of this account yet."  apps/mercurypitch/src/shell/settings/account-copy.ts:234
  only at the fork: "The account saved online for {}"  apps/mercurypitch/src/shell/settings/account-copy.ts:257
  only at the fork: "What stays on {}"  apps/mercurypitch/src/shell/settings/account-copy.ts:267
  only at the fork: "They stay, under a new identity for {}."  apps/mercurypitch/src/shell/settings/account-copy.ts:272
  only at the fork: "Your account is deleted. Practice on {} stays here."  apps/mercurypitch/src/shell/settings/account-copy.ts:290
  only at the fork: "They are only on {}, so they cannot come back. Your history and voiceprints stay."  apps/mercurypitch/src/shell/settings/account-copy.ts:302
  only at the fork: "The copies on {} go. Your account keeps the ones it holds."  apps/mercurypitch/src/shell/settings/account-copy.ts:306
  only at the fork: "The copies on {} go. Copies saved online with your history stay."  apps/mercurypitch/src/shell/settings/account-copy.ts:309
  only at the fork: "They are only on {}, so they cannot come back. Your history and takes stay."  apps/mercurypitch/src/shell/settings/account-copy.ts:312
  only at the fork: "{} {}, only on {}"  apps/mercurypitch/src/shell/settings/account-copy.ts:319
  only at the fork: "Signed in with {}"  apps/mercurypitch/src/shell/settings/account-state.ts:142
  only at the fork: "{} sign-in is not available on {}. Choose another way."  apps/mercurypitch/src/shell/settings/sign-in-flow.ts:213
  only at the fork: "This account was created on another device, so it starts with its own history. The{}{} you did here{}{} still on this device, and still on screen."  src/components/account/LocalProgressNotice.tsx:72
  only at the fork: "{} practice session{}"  src/features/account/local-progress-notice.ts:93
  only at the fork: "{} day{} of The Ascent"  src/features/account/local-progress-notice.ts:97
  only at the head: "This phone and {} other"  apps/mercurypitch/src/shell/settings/account.messages.ts:147
  only at the head: "This phone and {} others"  apps/mercurypitch/src/shell/settings/account.messages.ts:148
  only at the head: "This iPad and {} other"  apps/mercurypitch/src/shell/settings/account.messages.ts:151
  only at the head: "This iPad and {} others"  apps/mercurypitch/src/shell/settings/account.messages.ts:152
  only at the head: "This tablet and {} other"  apps/mercurypitch/src/shell/settings/account.messages.ts:155
  only at the head: "This tablet and {} others"  apps/mercurypitch/src/shell/settings/account.messages.ts:156
  only at the head: "{} run"  apps/mercurypitch/src/shell/settings/account.messages.ts:197
  only at the head: "{} runs"  apps/mercurypitch/src/shell/settings/account.messages.ts:197
  only at the head: "{} take, only on this phone"  apps/mercurypitch/src/shell/settings/account.messages.ts:255
  only at the head: "{} takes, only on this phone"  apps/mercurypitch/src/shell/settings/account.messages.ts:256
  only at the head: "{} take, only on this iPad"  apps/mercurypitch/src/shell/settings/account.messages.ts:259
  only at the head: "{} takes, only on this iPad"  apps/mercurypitch/src/shell/settings/account.messages.ts:260
  only at the head: "{} take, only on this tablet"  apps/mercurypitch/src/shell/settings/account.messages.ts:263
  only at the head: "{} takes, only on this tablet"  apps/mercurypitch/src/shell/settings/account.messages.ts:264
  only at the head: "Launch gift for new accounts: {}, until {}"  apps/mercurypitch/src/shell/settings/keep.cloud.messages.ts:31
  only at the head: "{} more song"  apps/mercurypitch/src/shell/settings/keep.cloud.messages.ts:32
  only at the head: "By continuing you accept the {} and the {}."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:62
  only at the head: "{} sign-in is not available on this phone. Choose another way."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:116
  only at the head: "{} sign-in is not available on this iPad. Choose another way."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:117
  only at the head: "{} sign-in is not available on this tablet. Choose another way."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:119
  only at the head: "{} voiceprints made on this phone before signing in are not part of this account yet."  apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts:47
  only at the head: "{} voiceprints made on this iPad before signing in are not part of this account yet."  apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts:51
  only at the head: "{} voiceprints made on this tablet before signing in are not part of this account yet."  apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts:55
  only at the head: "This account was created on another device, so it starts with its own history. The {} you did here is still on this device, and still on screen."  src/components/account/local-progress.messages.ts:34
  only at the head: "This account was created on another device, so it starts with its own history. The {} you did here are still on this device, and still on screen."  src/components/account/local-progress.messages.ts:35
  only at the head: "{} practice session"  src/components/account/local-progress.messages.ts:38
  only at the head: "{} practice sessions"  src/components/account/local-progress.messages.ts:39
  only at the head: "{} day of The Ascent"  src/components/account/local-progress.messages.ts:42
  only at the head: "{} days of The Ascent"  src/components/account/local-progress.messages.ts:43

Static strings the other side builds with values. Name the pin test that covers each one in the pull request:
  only at the fork: "1 more song"  apps/mercurypitch/src/shell/settings/account-copy.ts:109  (the head builds it: "{} more song")
  only at the head: "Practicing on this phone"  apps/mercurypitch/src/shell/settings/account.messages.ts:43  (the fork built it: "Practicing on {}")
  only at the head: "Practicing on this iPad"  apps/mercurypitch/src/shell/settings/account.messages.ts:44  (the fork built it: "Practicing on {}")
  only at the head: "Practicing on this tablet"  apps/mercurypitch/src/shell/settings/account.messages.ts:45  (the fork built it: "Practicing on {}")
  only at the head: "Everything you practice is kept on this phone."  apps/mercurypitch/src/shell/settings/account.messages.ts:56  (the fork built it: "Everything you practice is kept on {}.")
  only at the head: "Everything you practice is kept on this iPad."  apps/mercurypitch/src/shell/settings/account.messages.ts:57  (the fork built it: "Everything you practice is kept on {}.")
  only at the head: "Everything you practice is kept on this tablet."  apps/mercurypitch/src/shell/settings/account.messages.ts:58  (the fork built it: "Everything you practice is kept on {}.")
  only at the head: "Your account's history shows again when you sign in. Everything you practice is kept on this phone."  apps/mercurypitch/src/shell/settings/account.messages.ts:65  (the fork built it: "Your account's history shows again when you sign in. Everything you practice is kept on {}.")
  only at the head: "Your account's history shows again when you sign in. Everything you practice is kept on this iPad."  apps/mercurypitch/src/shell/settings/account.messages.ts:66  (the fork built it: "Your account's history shows again when you sign in. Everything you practice is kept on {}.")
  only at the head: "Your account's history shows again when you sign in. Everything you practice is kept on this tablet."  apps/mercurypitch/src/shell/settings/account.messages.ts:68  (the fork built it: "Your account's history shows again when you sign in. Everything you practice is kept on {}.")
  only at the head: "Your whole history, not only what this phone keeps"  apps/mercurypitch/src/shell/settings/account.messages.ts:73  (the fork built it: "Your whole history, not only what {} keeps")
  only at the head: "Your whole history, not only what this iPad keeps"  apps/mercurypitch/src/shell/settings/account.messages.ts:74  (the fork built it: "Your whole history, not only what {} keeps")
  only at the head: "Your whole history, not only what this tablet keeps"  apps/mercurypitch/src/shell/settings/account.messages.ts:75  (the fork built it: "Your whole history, not only what {} keeps")
  only at the head: "On your next phone, and on the web"  apps/mercurypitch/src/shell/settings/account.messages.ts:79  (the fork built it: "On your next {}, and on the web")
  only at the head: "On your next iPad, and on the web"  apps/mercurypitch/src/shell/settings/account.messages.ts:80  (the fork built it: "On your next {}, and on the web")
  only at the head: "On your next tablet, and on the web"  apps/mercurypitch/src/shell/settings/account.messages.ts:81  (the fork built it: "On your next {}, and on the web")
  only at the head: "Still yours if this phone is lost"  apps/mercurypitch/src/shell/settings/account.messages.ts:84  (the fork built it: "Still yours if {} is lost")
  only at the head: "Still yours if this iPad is lost"  apps/mercurypitch/src/shell/settings/account.messages.ts:85  (the fork built it: "Still yours if {} is lost")
  only at the head: "Still yours if this tablet is lost"  apps/mercurypitch/src/shell/settings/account.messages.ts:86  (the fork built it: "Still yours if {} is lost")
  only at the head: "Takes stay on this phone."  apps/mercurypitch/src/shell/settings/account.messages.ts:90  (the fork built it: "Takes stay on {}.")
  only at the head: "Takes stay on this iPad."  apps/mercurypitch/src/shell/settings/account.messages.ts:91  (the fork built it: "Takes stay on {}.")
  only at the head: "Takes stay on this tablet."  apps/mercurypitch/src/shell/settings/account.messages.ts:92  (the fork built it: "Takes stay on {}.")
  only at the head: "Signed in with Apple"  apps/mercurypitch/src/shell/settings/account.messages.ts:101  (the fork built it: "Signed in with {}")
  only at the head: "Signed in with Google"  apps/mercurypitch/src/shell/settings/account.messages.ts:102  (the fork built it: "Signed in with {}")
  only at the head: "You are still signed in on this phone; your practice here is safe."  apps/mercurypitch/src/shell/settings/account.messages.ts:114  (the fork built it: "You are still signed in on {}; your practice here is safe.")
  only at the head: "You are still signed in on this iPad; your practice here is safe."  apps/mercurypitch/src/shell/settings/account.messages.ts:115  (the fork built it: "You are still signed in on {}; your practice here is safe.")
  only at the head: "You are still signed in on this tablet; your practice here is safe."  apps/mercurypitch/src/shell/settings/account.messages.ts:117  (the fork built it: "You are still signed in on {}; your practice here is safe.")
  only at the head: "Turn it on from the web. This phone asks for the code."  apps/mercurypitch/src/shell/settings/account.messages.ts:126  (the fork built it: "Turn it on from the web. {} asks for the code.")
  only at the head: "Turn it on from the web. This iPad asks for the code."  apps/mercurypitch/src/shell/settings/account.messages.ts:127  (the fork built it: "Turn it on from the web. {} asks for the code.")
  only at the head: "Turn it on from the web. This tablet asks for the code."  apps/mercurypitch/src/shell/settings/account.messages.ts:128  (the fork built it: "Turn it on from the web. {} asks for the code.")
  only at the head: "Change it from the web. This phone asks for the code."  apps/mercurypitch/src/shell/settings/account.messages.ts:131  (the fork built it: "Change it from the web. {} asks for the code.")
  only at the head: "Change it from the web. This iPad asks for the code."  apps/mercurypitch/src/shell/settings/account.messages.ts:132  (the fork built it: "Change it from the web. {} asks for the code.")
  only at the head: "Change it from the web. This tablet asks for the code."  apps/mercurypitch/src/shell/settings/account.messages.ts:133  (the fork built it: "Change it from the web. {} asks for the code.")
  only at the head: "Your practice stays on this phone. Sign in again any time to see your account's history."  apps/mercurypitch/src/shell/settings/account.messages.ts:176  (the fork built it: "Your practice stays on {}. Sign in again any time to see your account's history.")
  only at the head: "Your practice stays on this iPad. Sign in again any time to see your account's history."  apps/mercurypitch/src/shell/settings/account.messages.ts:177  (the fork built it: "Your practice stays on {}. Sign in again any time to see your account's history.")
  only at the head: "Your practice stays on this tablet. Sign in again any time to see your account's history."  apps/mercurypitch/src/shell/settings/account.messages.ts:179  (the fork built it: "Your practice stays on {}. Sign in again any time to see your account's history.")
  only at the head: "Your account's history is on this phone now:"  apps/mercurypitch/src/shell/settings/account.messages.ts:189  (the fork built it: "Your account's history is on {} now:")
  only at the head: "Your account's history is on this iPad now:"  apps/mercurypitch/src/shell/settings/account.messages.ts:190  (the fork built it: "Your account's history is on {} now:")
  only at the head: "Your account's history is on this tablet now:"  apps/mercurypitch/src/shell/settings/account.messages.ts:191  (the fork built it: "Your account's history is on {} now:")
  only at the head: "What this phone kept is still here."  apps/mercurypitch/src/shell/settings/account.messages.ts:207  (the fork built it: "What {} kept is still here.")
  only at the head: "What this iPad kept is still here."  apps/mercurypitch/src/shell/settings/account.messages.ts:208  (the fork built it: "What {} kept is still here.")
  only at the head: "What this tablet kept is still here."  apps/mercurypitch/src/shell/settings/account.messages.ts:209  (the fork built it: "What {} kept is still here.")
  only at the head: "They are only on this phone, so they cannot come back. Your history and voiceprints stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:226  (the fork built it: "They are only on {}, so they cannot come back. Your history and voiceprints stay.")
  only at the head: "They are only on this iPad, so they cannot come back. Your history and voiceprints stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:227  (the fork built it: "They are only on {}, so they cannot come back. Your history and voiceprints stay.")
  only at the head: "They are only on this tablet, so they cannot come back. Your history and voiceprints stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:229  (the fork built it: "They are only on {}, so they cannot come back. Your history and voiceprints stay.")
  only at the head: "The copies on this phone go. Your account keeps the ones it holds."  apps/mercurypitch/src/shell/settings/account.messages.ts:234  (the fork built it: "The copies on {} go. Your account keeps the ones it holds.")
  only at the head: "The copies on this iPad go. Your account keeps the ones it holds."  apps/mercurypitch/src/shell/settings/account.messages.ts:235  (the fork built it: "The copies on {} go. Your account keeps the ones it holds.")
  only at the head: "The copies on this tablet go. Your account keeps the ones it holds."  apps/mercurypitch/src/shell/settings/account.messages.ts:237  (the fork built it: "The copies on {} go. Your account keeps the ones it holds.")
  only at the head: "The copies on this phone go. Copies saved online with your history stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:241  (the fork built it: "The copies on {} go. Copies saved online with your history stay.")
  only at the head: "The copies on this iPad go. Copies saved online with your history stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:242  (the fork built it: "The copies on {} go. Copies saved online with your history stay.")
  only at the head: "The copies on this tablet go. Copies saved online with your history stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:244  (the fork built it: "The copies on {} go. Copies saved online with your history stay.")
  only at the head: "They are only on this phone, so they cannot come back. Your history and takes stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:248  (the fork built it: "They are only on {}, so they cannot come back. Your history and takes stay.")
  only at the head: "They are only on this iPad, so they cannot come back. Your history and takes stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:249  (the fork built it: "They are only on {}, so they cannot come back. Your history and takes stay.")
  only at the head: "They are only on this tablet, so they cannot come back. Your history and takes stay."  apps/mercurypitch/src/shell/settings/account.messages.ts:251  (the fork built it: "They are only on {}, so they cannot come back. Your history and takes stay.")
  only at the head: "The account saved online for this phone"  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:41  (the fork built it: "The account saved online for {}")
  only at the head: "The account saved online for this iPad"  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:42  (the fork built it: "The account saved online for {}")
  only at the head: "The account saved online for this tablet"  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:43  (the fork built it: "The account saved online for {}")
  only at the head: "What stays on this phone"  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:53  (the fork built it: "What stays on {}")
  only at the head: "What stays on this iPad"  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:54  (the fork built it: "What stays on {}")
  only at the head: "What stays on this tablet"  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:55  (the fork built it: "What stays on {}")
  only at the head: "They stay, under a new identity for this phone."  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:60  (the fork built it: "They stay, under a new identity for {}.")
  only at the head: "They stay, under a new identity for this iPad."  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:61  (the fork built it: "They stay, under a new identity for {}.")
  only at the head: "They stay, under a new identity for this tablet."  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:62  (the fork built it: "They stay, under a new identity for {}.")
  only at the head: "Your account is deleted. Practice on this phone stays here."  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:80  (the fork built it: "Your account is deleted. Practice on {} stays here.")
  only at the head: "Your account is deleted. Practice on this iPad stays here."  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:81  (the fork built it: "Your account is deleted. Practice on {} stays here.")
  only at the head: "Your account is deleted. Practice on this tablet stays here."  apps/mercurypitch/src/shell/settings/delete-account.messages.ts:82  (the fork built it: "Your account is deleted. Practice on {} stays here.")
  only at the head: "Without an account, only this phone can open it."  apps/mercurypitch/src/shell/settings/keep.messages.ts:51  (the fork built it: "Without an account, only {} can open it.")
  only at the head: "Without an account, only this iPad can open it."  apps/mercurypitch/src/shell/settings/keep.messages.ts:52  (the fork built it: "Without an account, only {} can open it.")
  only at the head: "Without an account, only this tablet can open it."  apps/mercurypitch/src/shell/settings/keep.messages.ts:53  (the fork built it: "Without an account, only {} can open it.")
  only at the head: "Use the same way on this phone, your next one and the web."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:50  (the fork built it: "Use the same way on {}, your next one and the web.")
  only at the head: "Use the same way on this iPad, your next one and the web."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:51  (the fork built it: "Use the same way on {}, your next one and the web.")
  only at the head: "Use the same way on this tablet, your next one and the web."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:52  (the fork built it: "Use the same way on {}, your next one and the web.")
  only at the head: "New here? Any of these sets up your account as you sign in."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:59  (the fork built it: "New here? Any of these sets up your account as you sign in. By continuing you accept the{}{}{}and the{}{}.")
  only at the head: "Check the connection and try again. You are still practicing on this phone."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:105  (the fork built it: "{} Check the connection and try again. You are still practicing on{}{}.")
  only at the head: "Check the connection and try again. You are still practicing on this iPad."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:106  (the fork built it: "{} Check the connection and try again. You are still practicing on{}{}.")
  only at the head: "Check the connection and try again. You are still practicing on this tablet."  apps/mercurypitch/src/shell/settings/sign-in.messages.ts:108  (the fork built it: "{} Check the connection and try again. You are still practicing on{}{}.")
  only at the head: "A voiceprint made on this phone before signing in is not part of this account yet."  apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts:39  (the fork built it: "A voiceprint made on {} before signing in is not part of this account yet.")
  only at the head: "A voiceprint made on this iPad before signing in is not part of this account yet."  apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts:40  (the fork built it: "A voiceprint made on {} before signing in is not part of this account yet.")
  only at the head: "A voiceprint made on this tablet before signing in is not part of this account yet."  apps/mercurypitch/src/shell/settings/voiceprint-ask.messages.ts:42  (the fork built it: "A voiceprint made on {} before signing in is not part of this account yet.")

Strings written a different number of times (one message read in several places is one string):
  "Try again": 2 at the fork, 1 at the head
  "Saving…": 3 at the fork, 2 at the head
  "Terms": 2 at the fork, 1 at the head
  "Privacy policy": 2 at the fork, 1 at the head
  "Product news by email": 2 at the fork, 1 at the head
  "Show my name on public boards": 2 at the fork, 1 at the head
  "Sign in": 6 at the fork, 5 at the head
  "Email me a code": 1 at the fork, 2 at the head
  "Email": 3 at the fork, 2 at the head
  "Checking…": 2 at the fork, 1 at the head
  "Not now": 2 at the fork, 1 at the head
  "Sign out": 1 at the fork, 2 at the head
  "Apple": 2 at the fork, 1 at the head
  "Google": 2 at the fork, 1 at the head
  "Back to the app": 3 at the fork, 1 at the head
  "Reset your password": 3 at the fork, 1 at the head
  "Hide password": 2 at the fork, 1 at the head
  "Show password": 2 at the fork, 1 at the head

i18n-english-diff: the static English held.
```

Every string the diff lists, by where it is written, and the pin test
(commit ef4ae780c, written before the move and left as it is) that reads
it word for word on both sides:

| Listed strings (file:line as the diff gives it)                                                                                   | Pin test that reads them                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| fork `AccountOffer.tsx:298` "{}By continuing you accept the..."; head `sign-in.messages.ts:62` "By continuing you accept the {} and the {}." | `AccountOffer.pin.test.tsx` the small print: "accepts the Terms and the Privacy policy, each a link", "leads with the free song's confirmed email in a build that splits songs"; `SignInSheet.pin.test.tsx` the ways in: "reads the small print whole, its two links to the Terms and the Privacy policy" |
| fork `SignInSheet.tsx:134` "New here? ... By continuing you accept the..."; head `sign-in.messages.ts:59` "New here? Any of these sets up your account as you sign in." | `SignInSheet.pin.test.tsx` the ways in: "reads the small print whole, its two links to the Terms and the Privacy policy" |
| fork `SignInSheet.tsx:98`, `:110`, `:121` "{}Continue with Apple", "{}Continue with Google", "{}Email me a code"                     | `SignInSheet.pin.test.tsx` the ways in: "reads each button whole after its mark"                                                                             |
| fork `SignInSheet.tsx:66` "{} Check the connection and try again..."; head `sign-in.messages.ts:105` to `:108`, by device          | `SignInSheet.pin.test.tsx` a way in that fails: "names a lost connection, and the practice safe on this %s" (phone, iPad, tablet)                            |
| fork `sign-in-flow.ts:213` "{} sign-in is not available on {}..."; head `sign-in.messages.ts:116` to `:119`, by device             | `SignInSheet.pin.test.tsx` a way in that fails: "says Apple and Google sign-in are not available on this %s" (phone, iPad, tablet)                          |
| fork `AccountScreen.tsx:132` "{}Copy address" and `:396` "{}Sign out"                                                              | `AccountScreen.pin.test.tsx` the identity card: "reads its Copy address and Sign out buttons whole, after their icons"                                      |
| fork `AccountScreen.tsx:146` "{} and {} other{}"; head `account.messages.ts:147` to `:156` "This phone/iPad/tablet and {} other(s)" | `AccountScreen.pin.test.tsx` the Devices row: "counts the others beside this phone", "... this iPad", "... this tablet"                                     |
| fork `account-state.ts:142` "Signed in with {}"; head `account.messages.ts:101`, `:102` "Signed in with Apple/Google"              | `AccountScreen.pin.test.tsx` the identity card: "names the way in: Apple, Google, and email for every other"                                               |
| fork `account-copy.ts:27` to `:319` (26 lines, each built with the device: the promises, `signInEverywhere`, `takesStayHere`, `keepFact`, the row's line, the signed-out, offline and signed-out-here bodies, the sign-out question, two-step, the fill note's lead and failure, the voiceprint ask's body, Delete account's lines and toast, Storage's clear lines, `takesLine`); head every "this phone/iPad/tablet" form in `account.messages.ts`, `delete-account.messages.ts`, `keep.messages.ts`, `sign-in.messages.ts:50` to `:52` and `voiceprint-ask.messages.ts:39` to `:55`, and `account.messages.ts:255` to `:264` "{} take(s), only on this ..." | `account-copy.pin.test.ts` the lines that name the device in hand: "read word for word on a phone", "... an iPad", "... a tablet" (the voiceprint body at 1, 2 and 12; the takes at 0, 1 and 23) |
| head `account.messages.ts:197` "{} run", "{} runs"                                                                                  | `account-copy.pin.test.ts` the lines built from a count: "says what reached the account after a sign-in, nothing, one of each or many"                     |
| fork `account-copy.ts:109` "1 more song"; head `keep.cloud.messages.ts:31`, `:32` "Launch gift for new accounts: {}, until {}", "{} more song" | `account-copy.pin.test.ts` the lines built from a count: "says Keep's launch gift with one song, with several, and with its last day or none"; `AccountOffer.pin.test.tsx` the launch gift's row: "counts the songs a new account gets" |
| fork `LocalProgressNotice.tsx:72` "This account was created on another device..."; head `local-progress.messages.ts:34`, `:35` (is, are) | `LocalProgressNotice.pin.test.tsx` the notice: "says what is still here for %o" (six counts, with is or are)                                                |
| fork `local-progress-notice.ts:93`, `:97` "{} practice session{}", "{} day{} of The Ascent"; head `local-progress.messages.ts:38` to `:43` | `local-progress-notice.pin.test.ts` describeLocalProgress: "counts sessions and days of The Ascent, one or several, alone or joined"                        |

The last list, "Strings written a different number of times", is the
shared messages: one message now read where the fork wrote the same words
twice or more (Try again, Saving…, Terms, Privacy policy, the two Account
switches, Sign in, Email, Checking…, Not now, Apple, Google, and the reset
page's title, Back to the app, Show password and Hide password, which each
of its views wrote again). "Email me a code" and "Sign out" count one more
at the head because the fork built one of each with its icon (listed
above), so the diff did not count it as static there.

## Existing tests edited

`git diff origin/main --name-status -- '*.test.*'`: 18 test files added and
five changed. No English assertion of an existing test was edited to a
different English:

- `apps/mercurypitch/scripts/bundle-languages.test.mjs`: the repository
  test lists Keep's Cloud surface beside Part A's, and the count in its
  label goes from 3 surfaces to 4. The brief asks for this entry.
- `scripts/i18n-english-diff.test.mjs`: tests added only.
- `apps/mercurypitch/src/shell/settings/AccountScreen.signed-in.test.tsx`:
  it compared the relay note with the removed `RELAY_NOTE`; it now compares
  with `ACCOUNT.relayNote`, the same English (the diff finds the string on
  both sides).
- `apps/mercurypitch/src/shell/MoreSheet.pseudo.test.tsx` (phase 2's walk,
  on main): its test "says the Account row's line in the layer's words once
  signed in, and the Account screen's without an account" asserted
  `expect(account()).toBe('Sign in to keep your runs')`, that is, that the
  signed-out line was still English, because it was the Account screen's
  word (`MORE_ACCOUNT_SIGNED_OUT` in `account-copy.ts`) and had not moved.
  This branch moves it (`ACCOUNT.moreSignedOut`), so that assertion could
  only fail: it now reads `toMatch(PSEUDO)`, the test is renamed "says the
  Account row's line in the layer's words, signed in or not", and the
  header comment no longer lists the line as left in English. No English
  changed: the line itself stays pinned, untouched, by
  `MoreSheet.test.tsx:88`, `more-lines.test.ts:65` and
  `more-lines-english.test.ts:85`.
- `src/tests/verify-email-chip-css.test.ts`: it reads
  `VerifyEmailBanner.tsx` as text and found the X by `aria-label="Dismiss"`,
  which is now `aria-label={VERIFY_EMAIL.dismiss}`; it finds it by
  `class={styles.close}` instead. A source locator, not an English
  assertion (new MISTAKES entry).

## Pseudo-language walks

Each moved surface has a walk in its component tests (`setAppLocale('en-XA')`,
then `plainEnglish` or `plainEnglishAcross`), and every one fails with
`'en'` in place of `'en-XA'` (checked with temporary copies, removed). What
each still shows in plain English is named where it is asserted:

- `SignInSheet.pseudo.test.tsx`: the address the singer typed.
- `AccountScreen.pseudo.test.tsx` (14 tests: signed out, signed out here,
  signed in with the Apple relay, two-step and devices on each device, the
  unreachable card, the fill note and its failure, the toasts, the boards
  error, the sign-out question, the name screen): the name and the relay
  address. The question's Cancel is `SettingsAlert.tsx`'s, which Part A
  moved, so the question has nothing left in English.
- `AccountOffer.pseudo.test.tsx`: the twin's name; the gift's day.
- `DeleteAccountScreen.pseudo.test.tsx`: nothing (the question's Cancel
  is the Settings alert's, moved by Part A). A failure with no words of its
  own shows the screen's fallback, in the layer's words. It runs as a build
  without Cloud, so `DeleteAccountCloud.tsx`'s group is not drawn.
- `VoiceprintAsk.pseudo.test.tsx`: the twin's name.
- `LocalProgressNotice.pseudo.test.tsx`: the note's `device:` and
  `account:` lines.
- `VerifyEmailBanner.pseudo.test.tsx`: the address.
- `ResetPasswordPage.pseudo.test.tsx`: the wordmark, the password's
  requirements (`PasswordRequirements.tsx`, not in this part), the address.

Unreachable states (signed in, the account unreachable, a failed fill,
server failures, the verify strip's link results, the reset page's
checking, dead link, done and sent views) are walked in these tests; a
browser without a server cannot reach them.

## Budgets, and how they were measured

Measured in the store-contents build of the code before the move, served at
390 x 844 (Chromium, Inter Variable as bundled), from the classes each slot
draws: a slot's width over the wider average character advance of its
English and the glossary's Spanish in that font, floored. Each module's
comment over `BUDGETS` gives the font and the width. Rows only a signed-in
phone or a server reaches were measured as drawn in the same build from the
screen's classes. The measuring was done on the first base (d11209146,
before Part A). Part A's merge changed no stylesheet
(`git diff d11209146 64297b74b -- '*.css'` is empty) and, in the screens
that draw these slots (Settings' Account row, Storage), only words, so the
widths hold on the new base.

| Module (id)                                  | Slot                                                     | Width and font                                  | Budget |
| -------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------- | ------ |
| `sign-in.messages.ts` (`i18n:sign-in`)       | pane titles                                              | 246 px between Back and Close, Inter 600 17 px  | 28     |
|                                              | the ways in                                              | 282 px less the mark and its gap, Inter 600 17 px | 33   |
|                                              | full-width buttons and their busy words                  | 306 px, Inter 600 17 px                         | 35     |
|                                              | links (Use a password instead, Forgot it?, Send another) | 350 px, Inter 500 15 px                         | 46     |
|                                              | field labels                                             | 350 px, Inter 500 13 px                         | 54     |
| `account.messages.ts` (`i18n:account`)       | Settings' Account row label, beside avatar, value, chevron | 181 px, Inter 400 15 px                       | 24     |
|                                              | a row's value                                            | at most 160 px, Inter 400 14 px                 | 23     |
|                                              | the More sheet's signed-out line                         | 240 px, Inter 400 13 px                         | 37     |
|                                              | group headings (capitals)                                | 350 px, Inter 500 11 px                         | 48     |
|                                              | rows beside an icon and a chevron / a switch             | 258 px / 225 px, Inter 400 15 px                | 34 / 30 |
|                                              | Name, beside the account's name                          | 86 px, Inter 400 15 px                          | 11     |
|                                              | full-width buttons; Sign out beside its icon             | 306 px, Inter 600 17 px                         | 35; 32 |
|                                              | small buttons (Try again, Copy address; Saving… shared with the voiceprint ask) | 258 px, Inter 600 15 px  | 34     |
|                                              | the sign-out question's title and its button             | 246 px and 138 px, Inter 600 17 px              | 28, 16 |
|                                              | the name field's label                                   | 350 px, Inter 500 13 px                         | 54     |
| `keep.messages.ts` (`i18n:keep`)             | Not now                                                  | 153 px, Inter 600 16 px                         | 19     |
|                                              | both titles (also Settings' row of the same name)        | 350 px, Inter 600 24 px                         | 29     |
|                                              | the card's label                                         | 246 px, Inter 500 13 px                         | 38     |
|                                              | Use email                                                | 282 px less mark and gap, Inter 600 17 px       | 33     |
| `voiceprint-ask.messages.ts`                 | title (two lines, as the English takes)                  | 350 px, Inter 600 24 px                         | 59     |
|                                              | Keep on this account                                     | the smaller of 306 px and 258 px                | 34     |
| `delete-account.messages.ts`                 | headings; rows of what goes (two lines); what stays      | 350 px Inter 500 11 px; 288 px Inter 400 15 px  | 48; 77; 38 |
|                                              | the button, Deleting…; the question and its button       | 306 px; 246 px and 138 px, Inter 600 17 px      | 35; 28, 16 |
| `local-progress.messages.ts` (web)           | title (two lines, as the English takes); Got it; Ask us to move it | 272 px Inter 700 17.6 px; 139 px Inter 700 13.5 px; 211 px Inter 600 13 px | 61; 20; 32 |
| `verify-email.messages.ts` (web)             | Resend, Sending…, Sent (a line of their own on a phone)  | 318 px, Inter 600 12.8 px                       | 49     |
| `reset-password.messages.ts` (web)           | titles; buttons; field labels (capitals)                 | 308 px Inter 700 20 px; 278 px Inter 700 14 px; 308 px Inter 600 11 px | 30; 39; 43 |
| `keep.cloud.messages.ts`                     | none: its lines wrap                                     |                                                 |        |

The English of every module is within its budgets (`checkCatalogs`, both
projects). Spanish, worded from the glossary's terms (`cuenta`, `iniciar
sesión`, `cerrar sesión`, `eliminar`, `huella vocal`, `Ahora no`,
`correo`), was measured in the same slots: all within budget, in
characters and in pixels, but one. "Iniciar sesión con contraseña" (29) is
over the sheet title's 28, though it fits the pixels (240 of 246 px); "Inicia
sesión con contraseña" (28) is within. A sample of each: "Inicia sesión para
guardar tus rondas" 37 of 37; "Cuenta" 6 of 24; "Iniciar sesión" 14 of 23;
"¿Eliminar tu cuenta?" 20 of 28; "Cerrar sesión" 13 of 16; "Ahora no" 8 of
19; "Guarda tu huella vocal" 22 of 29; "Continuar con Google" 20 of 33; "Lo que
queda en este teléfono" 29 of 48; "Inicia sesión o crea una cuenta" 31 of 35;
"Restablece tu contraseña" 24 of 30; "Confirma la nueva contraseña" 28 of 43.
The budgets take the wider of the English and the Spanish advance, so they
hold a language with English-wide letters too.

## Builds

Native, each as the PR Gate builds it, then `assert-bundle.mjs` on it (logs
in `logs/base2/` and `logs/final2/` of my folder, bundles copied to
`bundles/`). Before is ef4ae780c, origin/main 64297b74b with the pin tests
and none of the move; after is the head, 119790711:

| Build                                        | Before: build, assert (lines ok) | After: build, assert (lines ok) | Languages     | Other checks, before and after                                         |
| -------------------------------------------- | -------------------------------- | ------------------------------- | ------------- | ---------------------------------------------------------------------- |
| store contents (default)                     | 0, 0 (84)                        | 0, 0 (84)                       | en, en-XA     |                                                                        |
| all contents (`MERCURYPITCH_CONTENTS=all`)   | 0, 0 (85)                        | 0, 0 (85)                       | en, es, en-XA |                                                                        |
| no Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`) | 0, 0 (167)                       | 0, 0 (167)                      | en, en-XA     | cap sync 0, `assert-native-plugins` 0                                  |
| Android store binary                         | 0, 0 (167)                       | 0, 0 (167)                      | en            | cap sync 0; no portable console in dist and in the Android assets: 0, 0 |
| iOS store binary                             | 0, 0 (84)                        | 0, 0 (84)                       | en            | no portable console: 0                                                 |

Every after build says "Cloud's messages are filed under KARAOKE_IMPORT in
KARAOKE_STAGE_2 (4 surfaces in *.cloud.messages.ts)" (3 before, Part A's
among them) and that it carries sign-in and account deletion. Searched in
the bundles: `i18n:keep-cloud` is in the after store, all, Android and iOS
builds, and not in the after no-Cloud build. The before no-Cloud build
carried "1 free karaoke song every month" (Keep's object held it as a plain
string); the after no-Cloud build carries neither it nor the gift's line.

Chunks, before to after (`logs/final2/chunks-compare.txt`): the same files in
every build (274, 278, 270, 247, 247), and two change size in each:

- `index.js` grows 12,110 bytes (4,533,047 to 4,545,157 in the store build,
  0.27 %; 11,794 in the no-Cloud build, which leaves Keep's Cloud messages
  out). The growth is the English objects of the eight new messages
  modules, their `defineCopy` calls and budgets, `slots` and `withSlots`,
  and the getters in `account-copy.ts`. No new chunk, and no catalog loads
  before first paint.
- the lazy `ResetPasswordPage.js` grows 1,287 bytes (9,616 to 10,903): the
  reset page's messages. The native app mounts the web's `App.tsx`, and
  the reset page comes with it as its lazy chunk.
- the no-Cloud build's `ear-entry.js` is 5 bytes smaller (its imports'
  minified names).

Web: `pnpm run build:e2e` stops at the Glassworks staging step ("Glassworks
source asset is a Git LFS pointer: glass3d/merc-v2-meshopt.glb"), before and
after alike, once dist is written. Its seven asserts, run one by one on that
dist (`logs/base2/web-asserts.log`, `logs/final2/web-asserts.log`):

| Assert                                  | Before                                                    | After                                         |
| --------------------------------------- | --------------------------------------------------------- | --------------------------------------------- |
| `assert-piano-night-bundle`             | 0: 29 static chunks, 69 mapped sources, 307,686 bytes     | 0: the same, to the byte                      |
| `assert-drum-night-bundle`              | 0: 35 static chunks, 106 mapped sources, 527,058 bytes    | 0: 35, 107, 527,424 bytes (ceiling 528,000)   |
| `assert-first-paint-budgets`            | 0: 52 documents, 38,172 KB of JavaScript, 10,238 KB of CSS | 0: 52 documents, 38,182 KB, 10,238 KB        |
| `assert-no-portable-console`            | 0                                                         | 0                                             |
| `assert-glassworks-listing --listed`    | 0                                                         | 0                                             |
| `assert-draft-lessons --shown`          | 0                                                         | 0                                             |
| `assert-experimental-features --on`     | 0                                                         | 0                                             |

First paint, in bytes, of every page the move reaches, weighed as
`assert-first-paint-budgets.mjs` weighs it (its `measureFirstPaint`, on
both dists; `logs/final2/first-paint-bytes.txt`):

| Page                                                               | Before    | After     | Change                                                      | Ceiling   | Left    |
| ------------------------------------------------------------------ | --------- | --------- | ----------------------------------------------------------- | --------- | ------- |
| index, ear-lab, jam, jam-rooms, pitch-training, studio-night       | 4,589,743 | 4,591,291 | +1,548: `index.js` +699, `VerifyEmailBanner.js` +483, `i18n.js` +366 | 5,529,600 | 938,309 |
| drum-night                                                         | 527,058   | 527,424   | +366, `i18n.js`                                             | 655,360   | 127,936 |
| guitar-night                                                       | 1,512,073 | 1,512,439 | +366, `i18n.js`                                             | 1,843,200 | 330,761 |
| karaoke, karaoke-app, karaoke-night, vocal-remover                 | 394,467   | 394,467   | none                                                        | 450,560   | 56,093  |
| mirror, vocal-range-test, voice-type-test, which-singer-has-my-vocal-range | 448,731 | 448,731 | none                                                   | 450,560   | 1,829   |
| piano-night, glass, glass-game, cast-receiver, the 32 lesson pages | the same  | the same  | none                                                        |           |         |

What each does:

- The six pages of the main app draw `LocalProgressNotice` (in `index.js`)
  and `VerifyEmailBanner` (its own chunk) from `App.tsx` on first paint, so
  they carry those two components' messages, 1,182 bytes, and the language
  layer's growth; the reset page stays a lazy chunk. 916 KB stay under
  their 5,400 KB.
- `i18n.js`, the language layer's chunk, grows 366 bytes: `slots` and
  `withSlots` (`src/lib/i18n/rich-text.ts`), which `vite.config.ts` files
  with the rest of `src/lib/i18n/`. Every page that reads a message on
  first paint carries them, drawn or not: Drum Night and Guitar Night here,
  with nothing else of this move.
- Drum Night's room ceiling (`assert-drum-night-bundle.mjs`, 528,000
  bytes, 35 static chunks and the sources they map) holds with 576 bytes to
  spare: its 107th source is `rich-text.ts`. Its first-paint budget (640 KB)
  has nearly 125 KB left.
- Piano Night's room boundary (no main-app entry, store, page, notation
  renderer, soundbank parser, sampled piano or arranger in its static
  graph) is unchanged to the byte: no language layer on its first paint.
- The Karaoke doors draw the banner only inside their account panel
  (`KaraokeAccount.tsx`, a lazy chunk), and the Voice Mirror's four pages
  draw none of these components: both are unchanged to the byte, with no
  language layer on first paint. The Mirror pages are 1,829 bytes under
  their ceiling, as before.

Web chunks (`logs/final2/web-chunks-compare.txt`): 718 files before and
after; `ResetPasswordPage.js` +1,288 bytes, `VerifyEmailBanner.js` +483,
`i18n.js` +366, `index.js` +699. The head's web build was run twice (in the
gates and again for the bytes above) and wrote the same 718 files, each the
same size.

## Screenshots

`tools/shots.mjs` at 390 x 844 (device scale 2, so 780 x 1688 pixels)
against each store-contents bundle served by `vite preview` on 127.0.0.1
(before, ef4ae780c, on 5457; after, the head, on 5456), every request to
another host refused (16 to the dev API, none reached), signed out with a
fake microphone: the More sheet, the Account screen signed out, the sign-in
sheet's ways in, its email and password panes and their offline notes,
Settings, Keep with and without a voiceprint, Storage and its voiceprint
question, and the reset page's two forms and their failures. 16 shots;
Storage's clear-takes question is not reachable (no takes, so its button is
disabled).

- Before against before, two runs: 16 identical
  (`logs/final2/shots-compare-base3-base3b.log` of my folder).
- After against before: 16 identical, pixel for pixel, the decoded RGB
  bytes compared (`logs/final2/shots-compare-base3-after3.log`; shots in
  `shots/base3/` and `shots/after3/`).
- On the first base, a first after run found one shot apart:
  `signin-methods.png`, 42 pixels of the "i" in "continuing". The sheet
  drew "New here?" and the small print as two text nodes, and the browser
  set the glyphs after the join a fraction of a pixel apart. `AcceptTerms`
  now takes the lead sentence into the same run of text (in the sign-in
  commit), and the shot has been identical since, on both bases.
- Pseudo-language screens of the same 16, from the same after build with
  the pseudo-language picked on the Developer screen: `shots/after3-pseudo/`,
  and each screen's full text in `shots/after3-pseudo-text/log.txt`. Every
  word of this part is in brackets, and Part A's beside it. Still in plain
  English, none of it this part's:
  - the More sheet: the Developer row and its build line (a test build's,
    as phase 2 left it);
  - Settings: a size ("13.4 MB"), the system's name ("X11"), the theme's
    name ("Dark", the theme store's), and the Cloud group
    (`CloudGroup.tsx`, in no part's list: "Not subscribed", "See the
    plan", "Sing your own songs", "Restore purchase"; "Mercury Pitch Cloud"
    is a kept name);
  - Keep with a voiceprint: its range, "A2-A4";
  - Storage: sizes;
  - the reset page: the wordmark ("MercuryPitch"), the password's
    requirements (`PasswordRequirements.tsx`: "8+ characters", "a letter",
    "a number") and "Failed to fetch", the browser's error, shown as it
    arrives.

States a local build cannot reach without a server (signed in, a code sent,
the account unreachable, a failed fill, the boards' error, the verify
strip's link results, the reset page's checking, dead-link, done and sent
views) are shown by the component tests instead: the pin tests and the
walks (Pseudo-language walks, above).

## Gates, on the final tree (119790711 on origin/main 64297b74b)

Run one after another by `tools/gates.sh` of my folder after
`git fetch origin main && git rebase origin/main` (origin/main is
64297b74b, Part A's #1547); every log is in `logs/gates/`, the exit codes in
`logs/gates/exit-codes.txt`:

| Gate                                                                                  | Exit                  | What it said                                                                                                                                     |
| ------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| root `pnpm check` (typecheck, `lint:fix`, `fmt:write`)                                | 0                     | 0 errors; 13 warnings, every one in a file this branch does not touch (`DrumNightApp.tsx`, `wild-store.ts`, `GuitarTab3DView.tsx`, `StudioTrackDetails.test.tsx`, `StudioLaneMenus.tsx`, `warmup-caption-row.test.tsx`) |
| the tree after it (`git status --short` empty)                                        | 0                     | `lint:fix` and `fmt:write` changed nothing                                                                                                       |
| `pnpm run metrics:check`                                                              | 0                     | "No regressions against docs/agent/code-metrics.baseline.json."                                                                                  |
| `pnpm run test:scripts`                                                               | 0                     | 396 pass, 0 fail                                                                                                                                 |
| `npx vitest related --run` with the 52 added or changed code files                    | 0                     | 23 files, 133 tests passed                                                                                                                       |
| `node scripts/gen-agent-index.mjs --check`                                            | 0                     | "docs/agent/INDEX.md is up to date."                                                                                                             |
| `node scripts/i18n-english-diff.mjs origin/main HEAD`                                 | 0                     | "the static English held" (above)                                                                                                                |
| root `checkCatalogs` sweeps (`npx vitest run src/lib/i18n`)                           | 0                     | 8 files, 139 tests passed                                                                                                                        |
| apps/mercurypitch `pnpm check` (tsc, eslint, `prettier --check`)                      | 0                     | "All matched files use Prettier code style!"                                                                                                    |
| apps/mercurypitch `npx vitest run`                                                    | 0                     | 308 files, 3214 tests passed                                                                                                                     |
| apps/mercurypitch `checkCatalogs` sweep (`npx vitest run src/i18n-catalogs.test.ts`)  | 0                     | 1 file, 4 tests passed                                                                                                                           |
| `pnpm pr:validate`                                                                    | 0                     | index up to date; formatting of 54 changed files; lint of 48 changed source files; no whitespace errors                                          |
| store build, then `assert-bundle.mjs`                                                 | 0, 0                  | "4 surfaces in *.cloud.messages.ts"; "the store build carries sign-in and account deletion (2 pieces)"                                           |
| build without Cloud (`MERCURYPITCH_OFF=KARAOKE_IMPORT`), then `assert-bundle.mjs`     | 0, 0                  | the same two lines for this build                                                                                                                |
| web `pnpm run build:e2e`                                                              | 1, at Glassworks      | stops at "Glassworks source asset is a Git LFS pointer: glass3d/merc-v2-meshopt.glb", once dist is written                                     |
| its seven asserts on that dist, one by one                                            | 0 each                | piano night, drum night (527,424 of 528,000 bytes), first-paint budgets ("52 documents weighed"), no portable console, Glassworks listing, draft lessons, experimental features |
| the tree after the builds                                                             | 0                     | clean                                                                                                                                            |

The eight pin tests are in these runs, and pass on the head run apart
too, as on the base: root 4 files and 10 tests, app 4 files and 26 tests
(`logs/final2/pins-root-head.log`, `logs/final2/pins-app-head.log`).

## Decisions

- **Kept names** stay English as messages' text and are named in each
  translator note: Mercury Pitch, Apple, Google, mercurypitch.com, The Ascent
  (named as the path is in the language), Mercury Pitch Cloud. "Sign in with
  Apple" is to be written as Apple gives it in the language.
- **The device in hand** is a `select` by phone, iPad and tablet in every
  line that names it, as phase 2's titles are; no line is built from
  "this {device}" any more. `sign-in-flow.ts` reads `deviceNoun()`.
- **A sentence said only for one** ("A voiceprint made on this phone ...",
  "Voiceprint saved to your account.") is a `select` case or a message of
  its own beside a `plural({ other })` for the counts: a translated plural
  form must hold `{n}` when any English form does.
- **Is or are** in the notice about practice left on the device is a
  `select` by `one` and `more`, decided as the English decided it (one
  session or one day counted). A plural cannot carry it: "1 session and 20
  days" has no single number. A language whose verb treats 21 as 1 says 21
  sessions with its `more` case.
- **Shared messages**, each read where it is drawn: Saving… (the name
  screen and the voiceprint ask; the smaller budget), Not now (Keep and the
  ask), Continue with Apple and Google and the Terms line (the sheet and
  Keep). The diff's "written a different number of times" list shows them.
- **Errors**: those that arrive (the auth service's, the server's, the
  browser's) are shown as they arrive, for phase 6; each fallback a screen
  writes itself moved (`failureText(err, MESSAGE)`). `RESET_LINK_DEAD`
  stays, as it is compared with the server's text, never shown.
- **The note to the team** (local-progress-notice.ts): its sentences moved,
  as the singer reads and sends them; the `device:` and `account:` lines
  with the ids stay as they are. If the team should always get English,
  the five note lines would read English instead; say so and I will change
  it.
- **Developer screen** (`NativeSignInPanel.tsx`) and the native sign-in's
  diagnostics (`native-sign-in.ts`) stay English: no singer sees them.
- **Names other files import** from `account-copy.ts` all still work, now
  as getters, so Part A needs no edit. Three constants with no reader left
  were removed (above); none was Part A's.
- **Dates** keep their format: Keep's gift day is still `offerDay`'s.
- **The small print** draws "New here?" and the accept line in one run of
  text, so its pixels match the base (Screenshots).
- **`slots` and `withSlots` live in the language layer**
  (`src/lib/i18n/rich-text.ts`), so the web files them in its `i18n`
  chunk with the rest of `src/lib/i18n/` (`vite.config.ts`): 366 bytes on
  every page that reads a message on first paint, Drum Night's and Guitar
  Night's included, which draw no element inside a message. I left the
  chunk rule as it is: every page stays under its ceilings (Builds). If a
  room needs the bytes back, an exception for `rich-text.ts` ahead of the
  `i18n` rule lets it go with the components that import it.

## Notes for the next move

In `docs/agent/CONVENTIONS.md` §9 (end) and `docs/agent/MISTAKES.md`
(end of Tooling and environment):

- A sentence with an element inside it is one message, drawn with
  `withSlots` (`src/lib/i18n/rich-text.ts`) and walked with
  `plainEnglishAcross` (`src/tests/helpers/pseudo-rich.ts`).
- Split a block into messages at its sentences, never inside one; the
  English diff now passes a sentence a template on the other side holds
  whole, and words beside an element at a template's start or end.
- A sentence said only for one goes beside its `plural`, not in it.
- An exported name other files read keeps its shape as getters.
- A getter over Cloud's words tests the switch in its own body, or the
  Cloud module stays in a build without Cloud.
- How a slot's budget is measured; a shared message takes the smaller.
- Find an element in a test that reads source by its class, never its
  English (MISTAKES).
- Keep a moved line in one run of text, or a screenshot moves a glyph
  (MISTAKES).

Also, for whoever moves next:

- jsdom does not submit a form from its submit button while a `required`
  field is empty; to see a page's own errors in a walk, fire `submit` on
  the form (`ResetPasswordPage.pseudo.test.tsx`).
- The web's account components are in the native bundle too (the reset
  page as a lazy chunk), so a web move shows in the native chunk lists.
- `pnpm run metrics:check` counts every import from `src/components/`
  into `src/features/` (and from `src/lib/` into either): put a web
  component's messages beside the component, and let a feature module
  import them from there.
- `checkCatalogs` counts characters as written: `{n}` is three. A budget
  taken from the English advance is stricter than Spanish needs (the sheet
  title, above).
- Drum Night's room ceiling (`assert-drum-night-bundle.mjs`, 528,000
  bytes) has 576 bytes left after this move. The next change that grows
  the `i18n` chunk, or anything else on that room's first paint, will need
  the ceiling moved with its reason, as phase 2 did, or the bytes found
  elsewhere.

## Noticed and left alone

- `apps/mercurypitch/src/shell/settings/DeleteAccountCloud.tsx` (Cloud's
  group on Delete account, in no part's list) is still English.
- `PasswordRequirements.tsx` (the reset page's requirements) is still
  English; the walk names them.
- `confirmedGiftMessage` (`src/stores/launch-gift-store.ts`, the web's
  launch gift toast after confirming) is still English.
- `VoiceprintAsk.tsx` (in no part's list) has no English of its own; it
  reads `account-copy.ts`. `account-deletion.ts` reads `accountDeleted()`.
- `assert-bundle.mjs` `CLOUD_OFF_MUST_CARRY` labels "Continue with Google"
  as "sign-in (account-copy.ts)", and "Delete account" as "account deletion
  (SettingsScreen.tsx)": the files each was in before the moves. The words
  are now `sign-in.messages.ts`'s and Part A's `settings.messages.ts`'s.
  The check reads the English in the bundle, so it still holds; only the
  labels are stale, a one-line change for both at once later.
- `apps/mercurypitch/scripts/probe-onboarding.mjs` looks for "Find your
  range first. Takes under a minute."; the app has said "About 20 seconds."
  since before this move.
- Part A's `ACCOUNT_WORDS` lists in its three walks (above) now name
  words the page no longer shows in English; they pass, and can go.
