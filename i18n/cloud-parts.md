# Phase 5, the paywall and Mercury Pitch Cloud: the parts

The English move of what only a build with Cloud says: the offer, the subscription, the month's songs, the free
runs, the import of a song and its queue. Two parts of one pull request each. Builders follow
`/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-sing.md` in full; this file adds each part's files and
notes. Where this file and the code differ, the code is the truth.

Names: worktree `/home/user/wt/i18n-cloud-<n>`, branch `feat/native-v1-i18n-cloud-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-cloud-<n>/`. Ports are the lead's.

## What this split stands on

- **Base.** `origin/main` at `29757bbe9` (#1569). Every string literal, template and JSX text of each file was
  listed with `/tmp/claude-0/s/005646870485/scratchpad/i18n/shared-work/tools/words.mjs <commit> <file>...`
  (run it again on your own base). The sources were read; no build and no test was run.
- **About 205 strings in 13 files.** `KaraokeSongsGroups.tsx`, which the survey counted here, belongs to
  Karaoke part 3. The other branches on `KARAOKE_IMPORT` that hold words are in the files of the phases that own
  them: Karaoke parts 2 and 3 (`KaraokeLibrarySheet`, `KaraokeRoomStage`, `ShazamListen`, `UvrGuide`,
  `UvrPanel`, `missing-song`), Ear Lab part 3 (`merc-lines.ts`, `path.ts`), and what is on main already
  (`keep.cloud`, `settings.cloud`, `alley.cloud`, First note's songs).
- **Money and legal words.** The renewal terms, the price's slot, what stays free, and the line about deleting
  an account while the store still bills are read by Apple's and Google's reviewers and by a singer about to
  pay. The English does not change by a character, and each such message carries a translator's note that says
  what it promises, what it must not promise, and that the owner reads its translation.

**Every module here is a Cloud module.** Each `<surface>.cloud.messages.ts` needs three things, or a build
without Cloud fails or keeps the words:

1. its id under `carriedWith('KARAOKE_IMPORT')` in `KARAOKE_STAGE_2` of
   `apps/mercurypitch/scripts/assert-bundle.mjs`, with a phrase that says what it is;
2. its row in the list of Cloud surfaces by file in `apps/mercurypitch/scripts/bundle-languages.test.mjs`;
3. nothing in `apps/mercurypitch/vite.config.ts`: a `*.cloud.messages.ts` is side-effect free by its name.

`free-taste.ts` is imported by shared code (`exercise-history-store.ts`, the room kit's `RoomShell`, the picker),
and its words fold on `PREMIUM_GATE`: read its messages only inside the branch that folds, as `tasteLine` does
now, and prove it with the build without Cloud.

**Markers that must stay whole**, character for character, each inside one message without a placeholder in the
middle of it (`KARAOKE_STAGE_2` in `assert-bundle.mjs`):

| Marker | Now in | Part |
| --- | --- | --- |
| `Sing your own songs` | `CloudOffer.tsx` `CLOUD_OFFER_TITLE` | 1 |
| `Sign up and confirm your email for 1 free song a month` | `CloudOffer.tsx` `FREE_ACCOUNT_LINE` | 1 |
| `The Sing room, the Ear Lab drills and the example songs are free without a subscription.` | `CloudOffer.tsx` `STAYS_FREE_LINE` | 1 |
| `Tap Restore purchase to move it here` | `CloudOffer.tsx` `HELD_ELSEWHERE_LINE` | 1 |
| `subscription is on this account now` | `cloud-offer-store.ts` | 1 |
| `Songs this month` | `karaoke-songs.ts` `songsOptionRow` | 1 |
| `See the plan` | `CloudGroup.tsx` | 1 |
| `Deleting your account does not cancel it` | `DeleteAccountCloud.tsx` | 1 |
| `Import a song` | `KaraokeImport.tsx` | 2 |

## The parts at a glance

| Part | Name | Files | Strings, about | Depends on | Can run beside |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | The offer, the subscription, the month's songs and the free runs | 7 | 110 | nothing | 2, Karaoke 1 |
| 2 | The import and its queue, and review access | 6 | 95 | nothing | 1, Karaoke 1 and 3 |

Both add rows to `assert-bundle.mjs` and `bundle-languages.test.mjs`, as Karaoke parts 2 and 3 do. Whoever
merges later rebases; the rows never touch the same line for long.

**Message ids** (none taken on main): part 1 `i18n:cloud-offer`, `i18n:karaoke-songs-cloud`, `i18n:free-taste-cloud`;
part 2 `i18n:karaoke-import-cloud`, `i18n:karaoke-queue-cloud`, `i18n:review-access-cloud`. Check each against
every `defineCopy('i18n:...')` on your base first.

---

## Part 1: The offer, the subscription, the month's songs and the free runs

| File | Strings | Note |
| --- | ---: | --- |
| `src/features/karaoke-room/CloudOffer.tsx` | 45 | 692 lines |
| `src/features/karaoke-room/karaoke-songs.ts` | 30 | the room, Settings and the offer read it |
| `src/features/karaoke-room/cloud-offer-store.ts` | 1 | the notice of a subscription carried to the account |
| `src/lib/free-taste.ts` | 19 | the free runs, and the offer's line from a room |
| `apps/mercurypitch/src/shell/settings/CloudGroup.tsx` | 3 | Settings' Cloud group |
| `apps/mercurypitch/src/shell/settings/cloud-manage.ts` | 2 | Manage subscription, and its failure |
| `apps/mercurypitch/src/shell/settings/DeleteAccountCloud.tsx` | 3 | the warning on Delete account |

**Notes for the builder**

- **Take the pins from the phone's order**: the offer opened from Settings, from Import, from a premium room (its
  title and line change), and from the onboarding; then subscribed with and without an account. Pin the price's
  slot in all four kinds (asking, priced, unavailable, failed), the waiting line at once and after
  `SLOW_PURCHASE_MS`, every answer of `subscribe()` and of `restore()`, and being offline.
- **One message for one thing said twice**: "Subscriptions are not available yet." (twice), "{n} songs a month"
  (the plan row, Settings' status row), "Restore purchase" (the offer's footer, Settings), "You're subscribed"
  (the sheet's name and its title), "Terms" and "Privacy". Look for the last two, "Sign in", "Close", "Retry",
  "Later", "Done" and "Not now" in the modules on main before you write them, and say in a note which you left
  alone and why.
- **A sentence built of pieces becomes whole ones.**
  - `purchaseWaitLine`: the store is "the store", "the App Store" or "Google Play": a `select` by store with the
    whole sentence in each case, for the first line and for the slow one.
  - `noSongsLeftLine`: "... 20 more next month." and "... 20 more on 1 January." are two messages.
  - `confirmCostLine`: "Uses {n} of your {of} songs this month.", "Uses {n} of your songs." and "{n} left after
    this." are three messages, each a `plural` on its own count, joined by a space in code. A message counts one
    thing, so the two counts of one line stay in two sentences.
  - `importChip`, `songsOptionRow`: "{n} of {of} songs left", "{n} song left"/"{n} songs left", "{n} of {of}
    left", "{n} left" and "None left" are separate messages, with the slot of each in its note (a chip on the
    import row, a value at the right of a settings row).
  - `songsArrival` and what follows it: "Keep them with an account, so your subscription and your songs follow
    you to a new {device}." is a message of its own, a `select` by device.
  - `cloudSteps`: "Pick a song from {yourDevice}" is a `select` by device, "Pick a song from Files" its own.
    "Files" is the name of an app on an iPhone: say so in the note, since each language has its own name for it.
  - `collectLine`: "about a day" and "about {n} days" with "it" or "them", and the device: whole sentences, a
    `plural` on the songs. `STEMS_KEPT_DAYS` is 1 today, so only write the case the app can say, and say in the
    note where a change of that number needs a new message.
  - `roomOfferLine`: "You've had your free runs of {room}." reads the exercise's name from
    `exerciseName(id)` (`src/stores/exercise-names.ts`), a `plural` on the free runs, and the Warm-up has a
    sentence of its own. Pin all nine. `ROOM_NAMES` has another reader, the Developer screen's
    `FreeTastePanel.tsx`, which stays English.
- **Dates** ("27 October", `en-GB`) keep their formatting until phase 6: a value `{on}`, and a note that says a
  date in the app's form stands there.
- **`CLOUD_NAME`** is a kept name. Write "Mercury Pitch Cloud" out in each message, as `keep.cloud.messages.ts`
  does, so a translator sees the sentence; the constant stays for what is drawn alone.
- `CLOUD_TERMS`, `STAYS_FREE_LINE` and `HELD_ELSEWHERE_LINE` are exported and read by tests and by
  `probe-onboarding.mjs`: keep a name for each, as a getter or a function that reads the message when it is drawn.
- Text a store reads (`trackEvent` names, product ids) is not copy. RevenueCat's own paywall is worded in its
  dashboard: nothing here.
- **Budgets.** At 390 px and at 320 px: the plan row (its title and detail beside the price in its largest type),
  the price's slot, Subscribe with its spinner, the free account button (two lines at most), the two lines
  `STAYS_FREE_LINE` has room for, the footer's three items on one line, the import chip, the settings rows, and
  the free runs' line on a picker's card and on the Ear rooms' row. The sheet is laid out so that Subscribe never
  moves: measure how many lines the status slot holds.
- Screenshots: the sheet at 390 x 844 and 320 x 568, light and dark, on iPhone, iPad and Android, with and
  without an account.

## Part 2: The import and its queue, and review access

| File | Strings | Note |
| --- | ---: | --- |
| `src/features/karaoke-room/KaraokeImport.tsx` | 23 | the Import row and the confirm sheet |
| `src/features/karaoke-room/karaoke-import-queue.ts` | 28 | **799 lines**, one under the ratchet |
| `src/features/karaoke-room/karaoke-import-checks.ts` | 14 | why a file cannot be sent |
| `src/features/karaoke-room/KaraokeLibraryImports.tsx` | 9 | a queued song's row in the library |
| `src/features/karaoke-room/karaoke-review-access.ts` | 12 | the answers to a review code |
| `apps/mercurypitch/src/shell/settings/KaraokeReviewAccess.tsx` | 6 | Android only |

**Notes for the builder**

- **`them(one, many)` in `KaraokeImport.tsx` builds sentences out of "this song", "it is", "they are".** Each
  line becomes a `plural` with the sentence whole: "Sends: ...", "Keep Mercury Pitch open while ... sent, ...". The
  estimate inside the second ("about half a minute", "about a minute", "about {n} minutes") is a value with
  three forms: a message each, read in the middle of a sentence, and a note that says so.
- "Separate this song?" and "Separate {n} songs?" are one `plural`. "No songs left this month" stands on a button
  and as a sheet's title: two messages if their slots differ.
- "Left out: {title}. {why}." takes its reason from `karaoke-import-checks.ts`, whose sentences stand alone
  elsewhere with a full stop: look at how the two meet and pin both.
- **The checks** (`karaoke-import-checks.ts`): each has a title and a line that ends in "Nothing was used.". Write
  each line whole, that sentence included, and the numbers (`{mb}`, `{minutes}`) as values. "Not enough space on
  this iPhone" is a `select` by device. "Untitled song" is saved as the song's title: data, so it stays.
- **The queue's lines** (`stateLine` and its neighbours): "Sending · {n}%" and the rest are drawn on one line
  under a title at 390 px: measure the longest. The percent sign stands in the message. "Session interrupted by
  page reload or closure." is compared, never drawn natively: it stays.
- `karaoke-import-queue.ts` may only get shorter: an import and the reads must fit in what the words give back.
- **The line written for support** ("A Karaoke song expired on the server before it reached my iPhone.") opens the
  contact form with its first line filled in: it stays English in every language, by the owner's answer of 21
  December. Say so beside it.
- "{title} is ready to sing." with "Open" is a notice, and may be one line at 320 px: its budget is what
  `notice-pill.css` leaves beside a button.
- **Review access is drawn for everyone on Android** (`reviewAccessShown`), so its words are copy like the
  others. `scripts/assert-no-portable-console.mjs` and the store-binary checks look for some of it in an iOS
  build: search `apps/mercurypitch/scripts/` for each string before you move it.
- The song's own words on the server's side (error texts from the API) are phase 6's.
- **Budgets.** The chip and the row's line in the library at 390 px and 320 px, the confirm sheet's lines, its two
  buttons side by side, and the queue's line with its progress.

---

## Left out of both parts

| What | Where it goes |
| --- | --- |
| `KaraokeSongsGroups.tsx` | Karaoke part 3 |
| RevenueCat's paywall and customer pages | its dashboard, at release (phase 7), the owner's task |
| The web's pricing, credits, gifts and supporter pages | the web (phase 8) |
| `subscription-timing.ts`, `karaoke-subscription.ts` | no words drawn |
| Dates, prices and percents as they are formatted | phase 6's formatting |
| The server's error texts | phase 6 |

## For the owner, when the Spanish of this phase is written

The renewal terms, what stays free and the warning about deleting an account are read by the stores' reviewers.
The owner reads those lines first in each language. The RevenueCat dashboard needs each language's paywall text.
