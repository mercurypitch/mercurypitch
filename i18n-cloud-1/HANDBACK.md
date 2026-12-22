# Phase 5, Cloud part 1: the offer, the subscription, the month's songs and the free runs: hand-back

Branch `feat/native-v1-i18n-cloud-1`, worktree `/home/user/wt/i18n-cloud-1`. Head **1d401d3e7**, 5 commits, aetheris007 author and
committer of each, no trailers, nothing pushed. The working tree is clean. It stands on main's d4b8b3f17 (#1597, the Karaoke studio), rebased
for the last time on 22 December.

Every path below that is not in the repository is under
`/tmp/claude-0/s/005646870485/scratchpad/i18n-cloud-1/`.

**Six things to know first**

1. **No English changed.** The English diff exits 0. The 92 pins pass on the commit before the move and on the head. The old functions and
   the new ones give the same answer, byte for byte, for every count, plan, day and device: 352,063 answers a side. All 76 screenshots are
   the same to the pixel, and show and say the same words.
2. **The build without Cloud is main's.** On the final head and on its base every file has the same size, and none of these words is in it.
3. **No key of a module that was on main was added, changed or removed**, so no Spanish has to follow. The four modules are new and have no
   Spanish yet: 82 messages, 102 strings.
4. **One thing drawn does change, in Spanish only, and you asked for it:** the launch gift's last day on the Save your progress sheet reads
   "23 de octubre", where it read "23 October" in a Spanish line.
5. **The owner reads 24 of the messages before their Spanish ships.** They say what money buys, or what deleting an account does not do. See
   "For the owner".
6. **Four places are tight for the glossary's Spanish**: the offer's two titles, its foot, the free runs on an Ear Lab card, and the renewal
   row in Settings. See "For the Spanish glossary".

## Commits, oldest first

| Commit | What |
| --- | --- |
| 7939b6230 | test(karaoke): Pin Mercury Pitch Cloud's words in English |
| d34cdd383 | feat(i18n): Move Mercury Pitch Cloud's offer, songs and free runs to messages |
| b8ed8731b | test(i18n): Walk Mercury Pitch Cloud in the pseudo-language |
| 5f15d60dd | feat(i18n): Give Mercury Pitch Cloud's tight slots their budgets |
| 1d401d3e7 | docs(i18n): Say what Mercury Pitch Cloud's offer taught the move |

36 files, 3,072 lines added and 275 removed; 2,176 of the lines added are tests.

**The last rebases.** I made the builds, the screenshots and the measurements on 896ff9261, against main's a91577d0f (#1594), one base on both
sides. Main took #1595 to #1597 after that, and I rebased twice. `git range-diff` shows the five commits unchanged but for the generated index
and one list: #1597 added its own Cloud module to `assert-bundle.mjs` and `bundle-languages.test.mjs`, as you said it would. Both rows are
in, and the test counts 12 Cloud surfaces. #1595 and #1597 also change `CONVENTIONS.md`, away from my notes, and no other file of mine is
touched. On the final head I ran every gate again, the pins on both sides, and two of the builds.

## What moved, file by file

Four new messages modules, all `*.cloud.messages.ts` (a plural's forms and a select's cases counted one by one, `tools/count-messages.mjs`):

| Module | Messages | Strings |
| --- | ---: | ---: |
| `src/features/karaoke-room/cloud-offer.cloud.messages.ts` (`CLOUD_OFFER`, `i18n:cloud-offer`) | 43 | 54 |
| `src/features/karaoke-room/karaoke-songs.cloud.messages.ts` (`KARAOKE_SONGS`, `i18n:karaoke-songs-cloud`) | 28 | 35 |
| `src/lib/free-taste.cloud.messages.ts` (`FREE_TASTE`, `i18n:free-taste-cloud`) | 5 | 7 |
| `apps/mercurypitch/src/shell/settings/cloud-group.cloud.messages.ts` (`CLOUD_GROUP`, `i18n:cloud-group`) | 6 | 6 |

| File | What its words read now |
| --- | --- |
| `CloudOffer.tsx` (692 to 701 lines) | `CLOUD_OFFER`, and `KARAOKE_SONGS` for the plan's title and "Confirm your email ...". What the status line says is kept as `{ read }`, so an answer already up follows the language. The steps' words are getters. The room is named by `exerciseName(id)`, as its own bar names it |
| `karaoke-songs.ts` | `KARAOKE_SONGS`, read as each function is called. Both days go through `formatDay`: the renewal in the device's own time, the free song's in UTC, as before |
| `cloud-offer-store.ts` | `KARAOKE_SONGS.carried`, read when the notice is raised |
| `src/lib/free-taste.ts` | `FREE_TASTE`, inside `tasteLine`, past its test of `PREMIUM_GATE`. The offer's title and line from a room moved to the offer. `ROOM_NAMES` stays for the Developer screen |
| `shell/settings/CloudGroup.tsx`, `cloud-manage.ts`, `DeleteAccountCloud.tsx` | `CLOUD_GROUP`, and the two modules above for what the offer says too |
| `shell/settings/AccountOffer.tsx` | the gift's last day through `formatDay`, in UTC |
| `scripts/assert-bundle.mjs`, `scripts/bundle-languages.test.mjs` | a row for each of the four modules, under the switch that carries it; three labels name the file a phrase is in now |
| `account-offer.ts`, `src/stores/native-shell-store.ts` | a comment each, which named a constant that is gone |

These exported constants are gone, and each reader takes the message: `CLOUD_OFFER_TITLE`, `FREE_ACCOUNT_LINE`, `CLOUD_TERMS`,
`STAYS_FREE_LINE`, `HELD_ELSEWHERE_LINE`, `OFFLINE_LINE`, `CONFIRM_FOR_FREE_SONG_LINE`, `CARRIED_LINE`, `ROOM_OFFER_TITLE`, `roomOfferLine`,
`MANAGE_LABEL`, `MANAGE_FAILED_NOTE`. What each of their comments told is in its message's note.

### Left in English, on purpose

- `CLOUD_NAME`, "Mercury Pitch Cloud", where it is drawn alone: a name.
- `ROOM_NAMES` in `free-taste.ts`: only the Developer screen's `FreeTastePanel.tsx` draws it.
- The price, as the store writes it ("€4.99"), and the counts' digits.
- What a store answers is an id (`'cancelled'`, `'pending'`, ...), and so are the events' names.
- None of these files writes text for support.

## Pin tests

Six files, 92 tests, written first. They pass on 7939b6230, the commit before the move, and on the head, the same files on both.
I ran both sides with the region and the time zone set five ways: en-US in Los Angeles, en-GB in London, de-DE in Berlin, es-ES in
Kiritimati (UTC+14) and en-US in Pago Pago (UTC-11) (`logs/pins-regions.txt`), and the first and the fourth again on the final commits (`logs/pins-1597.txt`).

| File | Tests | What it holds |
| --- | ---: | --- |
| `karaoke-room/cloud-offer-english.test.tsx` | 44 | the whole sheet, line by line, opened from each place and each of the nine rooms; the devices; the price's slot asking, priced, empty and failed; each wait on each store, at once and after 8 s; every answer of Subscribe and of Restore; offline; what follows a yes, with and without an account |
| `karaoke-room/karaoke-songs-english.test.ts` | 23 | the chip, the import line, the row, the cost, when to come back for a song, both days, how the subscription stands, what Restore answers |
| `src/lib/free-taste-english.test.ts` | 9 | each room's line at every count |
| `premium-exercises/taste-on-cards-english.test.tsx` | 2 | the same on the picker's nine cards and the Ear rooms' row |
| `shell/settings/cloud-group-english.test.tsx` | 10 | the group in Settings and on Delete account, in each state |
| `shell/settings/keep-gift-day-english.test.tsx` | 4 | the launch gift's last day |

**Beyond the pins** (`tools/every-state.test.ts`, run on copies of both commits, `logs/every-state.txt`): every function of
`karaoke-songs.ts` that says a line, for 0 to 61 songs left and for a number not known yet, with and without the subscription, for three sizes of
a month, three answers on the free song and six renewal days (one missing, one unreadable), on an iPhone, an iPad, an Android phone, an
Android tablet and none of these; both days every three hours for two years; the offer's steps and waits; and each room at each count. 352,063 answers a side, in two regions: the same, byte for byte.

**Existing tests I edited, and why**

- `CloudOffer.test.tsx`, `cloud-offer-store.test.ts`, `karaoke-songs.test.ts`: four lines read a message, or the literal, where they read a
  constant that is gone. No string changed.
- `src/lib/free-taste.test.ts`: "names the room on the offer it opens" went with the function it tested. The offer's pins hold each room's
  line, nine cases.
- `premium-exercises-pseudo.test.tsx`: it let the free runs' line pass in English. It asks for the layer's now.
- `AccountOffer.pseudo.test.tsx`: the day is named as the language writes it. `AccountOffer.test.tsx`: a new case, the day in Spanish.
- `settings-cloud-pseudo.test.tsx`: a comment.
- `bundle-languages.test.mjs`: the four rows, and 12 Cloud surfaces where there were 8.

## The English diff

`node scripts/i18n-english-diff.mjs origin/main`: **exit 0**, "the static English held", 62 static strings the same on both sides. The whole
output is `logs/gates-head/english-diff.log`. The script is not changed on this branch, and no message was worded for it.

**Phrases that pass by its rules for short ones**, all of the fork, each with its pin:

| Phrase | Why the script passes it | Pin |
| --- | --- | --- |
| "the store" (`CloudOffer.tsx:121`) | by chance: it stands in "Asking the store for the price". Its real place is `waiting.store`, `stillWaiting.store` | `cloud-offer-english` 388, each store, at once and slow |
| "Google Play" (`:123`) | it stands in "Waiting for Google Play to confirm…" | the same |
| "free run", "free runs" (`free-taste.ts:58`) | by chance: "{n} run" and "{n} runs" of the account's messages build them. Their real place is `FREE_TASTE.runs`, `.runsLeft` | `free-taste-english` 28, `taste-on-cards-english` 46, 64 |

Two of three words pass as a part of a whole sentence: "the App Store" (`CloudOffer.tsx:122`, the same pin), and "about a day"
(`karaoke-songs.ts:49`), which the script finds built by chance from "{n} day". It is whole in the six cases of `collectOne` and `collectMore`:
`karaoke-songs-english` 73.

**Strings built with values**, each with its pin (the files by their short names):

| On the fork | At the head | Pin |
| --- | --- | --- |
| "Waiting for {} to confirm…", "Still waiting for {}. ..." (`CloudOffer.tsx:144`, `143`) | six whole sentences, by store | `cloud-offer-english` 388 |
| "Pick a song from {}", "Sing it on {}" (`:167`, `176`) | whole, by device | 261 |
| "Keep them with an account, ... to a new {}." (`:665`) | whole, by device | 524, 568 |
| "Your {} subscription is on this account now." (`cloud-offer-store.ts:314`) | whole | 592 |
| "You've had your free {} of {}.", "{} Every Merc room, ..." (`free-taste.ts:156`, `157`) | `roomRuns`, two cases, and `roomOpens` | 234, the nine rooms |
| "Open Mercury Pitch within {} to save {} to {}." (`karaoke-songs.ts:50`) | six whole sentences | `karaoke-songs-english` 73 |
| "about {} days" (`:49`) | gone: no build could say it, since stems are kept one day | `karaoke-songs.test.ts` 375 holds the 1 and its sentence |
| "Any song from Files. ... lives on {}. ..." (`:196`) | whole, by device | 114 |
| "Uses {} of your {} songs this month. {} left after this.", "{} {} left after this." (`:222`, `225`) | `usesOfMonth` or `uses`, then `leftAfter` | 155, 166, 178 |
| "You've used all your songs this month. {}", "{} next month." (`:245`) | `usedUp`, `usedUpUntil` | 206 |
| "Your {} subscription is restored.", "No {} subscription was found to restore." (`:337`, `339`) | whole | 252 |
| | "{} song left", "{} songs left" | 95 |
| | "{} free run(s)", "{} free run(s) left" | `free-taste-english` 28 |

**Written twice on the fork and once now:** "{} songs a month", "Restore purchase", "Subscriptions are not available yet.", "You're
subscribed".

## The pseudo-language walks

Four files, 47 tests: `cloud-offer-pseudo` (32), `karaoke-songs-pseudo` (6), `taste-on-cards-pseudo` (1), `cloud-group-pseudo` (8). Each state
is opened in English and turned to the pseudo-language while it is up, and every text, name and spoken value is read: none has a plain letter
left but for a name, a day or a price. Each file ends by holding its walk to every message and every case of its module. The two days are also
read in Spanish.

**They can fail.** `tools/mutants.py` broke the code 33 ways: words put back in English, words read once, a day in the wrong zone or language
(`logs/mutants.txt`). 32 turned a walk red. The last read the steps as the list is made, which draws every step again when the language
turns, and no sweep of words can see that. `keeps the rows of its three steps` was written for it, and catches it.

No function child in these files returns a string, which would be read once (`tools/once-children.mjs`).

**Three strings hardly any screen draws**, as on main: `pickFromDevice.iPad` (no Android device is one), and `waiting.store` and
`stillWaiting.store` (a device that is neither an Apple one nor Android).

## Budgets, and how they were measured

Each slot was measured at 390 by 844 in a store build, in its own font, with the widest thing that stands beside it in place
(`tools/measure-cloud.mjs`, `measure/cloud-390.json`), and then **drawn with a text of its full length**, 62 of them, English, Spanish and a
likely translation (`tools/hold-cloud.mjs`, `logs/hold-390.txt`: none breaks). The same slots at 320 by 568 are in `measure/cloud-320.json`.
The comment over each module's `BUDGETS` says what each slot is.

| Messages | Budget | The room at 390 px, and at 320 |
| --- | ---: | --- |
| `CLOUD_OFFER.title`, `.roomTitle` | 24 | one line of 358 px, Outfit 700 at 30 px. At 320 the type is smaller: 288 px, English takes 234.7 and 277.6 |
| `.notNow` | 17 | 129 px, from the sheet's grabber to the button's right edge |
| `.pickFromFiles`, `.pickFromDevice`, `.split`, `.sing` | 39 | one line of 318 px beside the number; at 320, 248 px, and a longer one takes two |
| `.pickDetail`, `.splitDetail`, `.singDetail` | 47 | the same line in smaller type; at 320 English's first takes two |
| `KARAOKE_SONGS.perMonth` | 27 | 228 px beside a price of 84 px or less; at 320, 162 px, English takes 138.3 |
| `CLOUD_OFFER.perMonth`, `.retry` | 12, 10 | the price's own 84 px; Retry less 8 |
| `.subscribe`, `.signIn` / `.subscribing` / `.later`, `.done` | 38 / 34 / 43 | the large button, 326 px; less 28 for its spinner; the text button |
| `.staysFree`, `.terms` / `.freeAccount` | 108 / 92 | two lines of 358 px each, as the sheet is laid out for |
| `.restorePurchase`, `.restoring` / `.termsLink` / `.privacyLink` | 22 / 10 / 11 | the foot, one line for the three: 294 px at 390, 224 at 320. **At 320 the budgets do not hold it**, see the glossary |
| `.subscribed` | 28 | 302 px beside the cross; at 320, 224.7 |
| `KARAOKE_SONGS.chip`, `.chipOfMonth`, `.chipFree` | 44 | 268 px: one that does not fit beside "Import a song" goes under it |
| `.rowOfMonth`, `.row` / `.rowOfMonthLeft` / `.rowLeft`, `.rowNone` | 18 / 25 / 19 | a row of 276 px split between its name and its value; at 320 the name has 124 px, and English takes 123.1 |
| `.notSubscribed`, `.subscribed` / `.renews` | 38 / 27 | 288 px; `renews` gives 11 up for a long day |
| `CLOUD_GROUP.seePlan`, `.manage` / `.deleteTitle` | 34 / 45 | 258 px beside the chevron; a group's title in capitals, 322 px |
| `FREE_TASTE.runs`, `.runsLeft` / `.runsUsed` / `.warmUp`, `.warmUpUsed` | 23 / 21 / 46 | an Ear Lab card, 144 px (109 at 320), the narrower of the two; the picker's card, 272 px |

A room's paragraph, the status line, the paragraph once it is bought, and the lines of the import and the confirm sheet wrap, so they have none.

**What the sheet can take.** Its buttons stand at the foot, so a second line comes out of the empty room over the plan
(`tools/fit-cloud.mjs`, `logs/fit.txt`). In English:

| Phone | No account | An account | From a room, no account |
| --- | ---: | ---: | ---: |
| 390 by 844, no insets | 111 px | 129 | 40 |
| iPhone 14, 390 by 844 with its insets | 30 | 48 | 0, and scrolls 41 |
| iPhone 16, 393 by 852 | 24 | 42 | 0, and scrolls 47 |
| iPhone SE, 375 by 667 | 78 | 96 | 7 |
| Android, 360 by 800 | 22 | 40 | 0, and scrolls 49 |
| 320 by 568 | scrolls | scrolls | scrolls |

A second line of a title takes 34 px, which is why both titles are held to one.

**The status line over Subscribe** (`tools/status-lines.mjs`, `logs/status-lines.txt`), 18 px a line. At 390 by 844 it holds 5 lines before
Subscribe moves, 6 with an account; English takes one or two. At 320 by 568 each line pushes Subscribe down; English takes up to three, and
Subscribe stays on screen up to six, five with an account.

## Builds, chunk lists, sizes

Three native builds, each with `assert-bundle.mjs` on it (`tools/build-head.sh`, `logs/builds.txt`, `bundles/head-*/`):

| Build | Build | Assert | Files | All of it, main's and mine |
| --- | --- | --- | ---: | --- |
| store contents | exit 0 | exit 0 | 275, as main | 15,860,863 to 15,865,692 (+4,829) |
| all contents | exit 0 | exit 0 | 279, as main | 16,118,134 to 16,122,958 (+4,824) |
| without Cloud | exit 0 | exit 0, `assert-native-plugins` exit 0 | 271, as main | 15,747,538 to 15,747,538 (0) |

**The native main chunk**: 4,602,198 to 4,607,300 bytes in the store build (**+5,102**), 4,609,185 to 4,614,281 with all contents. Six other
chunks differ by 1 to 6 bytes. The small shared chunk `exercise-names` (777 bytes) is `exercise-level` (495) now: the offer names a room
through `exercise-names.ts`, so that module joined the main chunk.

**Without Cloud** every file has main's size, and with the chunks' hashes taken out the only bytes that differ are that shared chunk's name and the
order of the two modules in it (`tools/same-but-names.py`). None of my 82 strings of three words or more is in the build; the store build has
all 82 (`tools/words-in.mjs`).

**On the final head** I made two of them again, since #1597 had added a Cloud module of its own to the same bundle rows (`logs/builds-final.txt`,
`bundles/final-*/`). Each build and each assert exits 0.

- Without Cloud, against main's at d4b8b3f17: 271 files and 15,755,400 bytes on both, no file of another size, the same one name different, and 0
  of the 82 strings.
- The store's contents: 275 files, main chunk 4,614,366 bytes, all 82 strings. I did not build main's side of this one at d4b8b3f17.

**The other three are the pull request's**: the two store binaries and the web's `build:e2e`. This part cannot change the web's first paint
or Drum Night's: neither the offer nor `karaoke-songs.ts` is in any of the web's JavaScript, and `free-taste.ts` is only in the Ear Lab's chunk,
which no page loads statically (main's web build, `base/a91577d0f/web`).

## Screenshots

`tools/shots-cloud.mjs <url> <folder> <native|pseudo>`: 76 pictures, with every word each one shows or says written beside it in `said.txt`.
Every request to another host is refused, and the store is a stand-in. The same script, clock and data for each side.

| Side | Bundle | Folder |
| --- | --- | --- |
| Before | main's store build, `base/a91577d0f/store` | `shots/before/` |
| After | my store build | `shots/after/` |
| Pseudo-language | my all-contents build | `shots/pseudo/` |

- **What they show**: the offer on iPhone, iPad and Android, 390 and 320 px wide, light and dark, with and without an account (24), on an iPad at
  820 px and an Android tablet (2), in 17 states of the store, opened from a room (4); the sheet after a yes (7); Settings (6), Delete account
  (2) and Save your progress (1); the import row (4), its confirm sheet (3) and the room's options (2); the free runs on the cards (4).
- **Pixels** (`tools/compare-shots.py`): 76 compared, 0 different. **Words** (`tools/compare-said.py`): 76 steps, 0 different. Both tools do find a
  difference when there is one: I gave them two pictures that differ.
- **In the pseudo-language** no string of this part is left in plain English (`tools/pseudo-lines.py shots/pseudo`). What stays plain is the name
  "Mercury Pitch Cloud", the two made-up songs, the import's own words (part 2) and the Karaoke room's options (not this part's).
- The offer is a night surface in every theme, so its light pictures have a dark sheet over a light page.

## Gates

All on the head, 1d401d3e7 (`tools/final-gates.sh light|heavy|related`; the logs are in `logs/gates-head/`). They had all ended 0 on
09336c8ac too, the same commits before #1596 and #1597 (`logs/gates-1595/`).

| Gate | Exit | What it says |
| --- | ---: | --- |
| `node scripts/i18n-english-diff.mjs origin/main` | 0 | the static English held |
| `node scripts/gen-agent-index.mjs --check` | 0 | up to date |
| `git diff --check` | 0 | |
| `layers.mjs` | 0 | 0 new, 0 gone, over 36 changed files |
| `metrics-cheap.mjs` | 0 | 133 files over 800 lines, 227 layering imports, 332 presence-only tests: main's counts |
| `vitest run src/lib/i18n` | 0 | 9 files, 151 tests |
| The app's catalogs test | 0 | 4 tests |
| The bundle scripts' tests | 0 | 2 files, 57 tests |
| `pnpm run test:scripts` | 0 | 410 tests |
| Prettier on what I changed | 0 | 35 files. The generated `docs/agent/INDEX.md` is left out: main's own copy fails prettier too |
| The tests that read sources as text (`tools/readers.sh`) | 0 | 37 files and 632 tests in the root, 19 and 174 in the app |
| Root typecheck | 0 | |
| App typecheck | 0 | |
| ESLint on the `.ts` and `.tsx` I changed | 0 | 32 files, no warning. No script of the repository lints the two `.mjs` |
| `vitest related`, the root | 0 | 560 files, 6,594 tests |
| `vitest related`, the app | 0 | 157 files, 1,673 tests |

`scan-added.py` names two things, both meant: `'cancelled'`, which is the store API's own outcome, and `singer@example.com`, made up for a test.

**Not run, and left to the pull request**, as you said: the root's whole lint and format, `metrics:check` as a whole, the app's whole
`pnpm check`, `pr:validate`, the two store binaries and the website's build.

## Decisions where the brief left a choice

- **Four modules, by the switch and the reader.** The month's songs have their own: the import, the offer, the room's options and Settings
  all read them. The free runs' is apart because shared code reads it, past `PREMIUM_GATE`.
- **`offerDay` in `launch-gift-copy.ts` is left alone, and the app has its own reader** (`giftDay` in `AccountOffer.tsx`), as you offered. The
  website's pages read `offerDay`, `format.ts` is a separate chunk there, and Mirror's page is at 443 of its 444 KB.
- **Three names the plan asked to keep are gone**: `CLOUD_TERMS`, `STAYS_FREE_LINE`, `HELD_ELSEWHERE_LINE`. On main only `CloudOffer.tsx` and its
  own test read them, not `probe-onboarding.mjs`. They are `CLOUD_OFFER.terms`, `.staysFree`, `.heldElsewhere`.
- **The common words are the offer's own**: "Not now", "Retry", "Close", "Sign in", "Done", "Terms", "Privacy". Each stands in modules on main too,
  but a budget belongs to a slot, these leave with Cloud, and none of main's Cloud modules has one of them. "Later", "Restore purchase",
  "Subscribe" and "a month" stood nowhere.
- **`roomRuns` is a `select` of `one` and `more`**, not a `plural`: the sentence agrees with a count it does not show.
- **A count said the same at every number has `other` alone** ("{n} songs a month"); a Spanish catalog still writes all three forms.
- **"About a day" is written into the sentence.** `STEMS_KEPT_DAYS` says beside it that another number needs another sentence.
- **`usesOfMonth` and `leftAfter` are two messages** joined by a space, since each turns on a count of its own.

## For the owner, when the Spanish is written

These say what money buys or what the law asks, and each note says what it promises:

- **`CLOUD_OFFER`**: `roomOpens`, `staysFree`, `carryOver`, `perMonth`, `freeAccount`, `terms`, `songsHere`.
- **`KARAOKE_SONGS`**: `perMonth`, `chipFree`, `usesOfMonth`, `usedUp`, `usedUpUntil`, `nextFree`, `confirmEmail`; and `collectOne`, `collectMore`,
  whose "about a day" is a promise too.
- **`FREE_TASTE`**: all five, since the counts are the ones the app holds to.
- **`CLOUD_GROUP`**: `deleteTitle`, `deleteLabel`, `deleteLine`, which the website's `delete-account.html` says in the same words.

## For the Spanish glossary (`docs/i18n/glossary-es.md`)

| Slot | Spanish tried | |
| --- | --- | --- |
| The offer's title, 24 characters, one line | "Canta tus canciones" 269 px of 358 | fits |
| | "Cantar tus propias canciones", which First note's button says for the same English (28) | does not fit: 24 is the most, and a title is not a button |
| The title from a room | "Sigue cantando con Merc" 335 px | fits |
| | "Sigue entrenando con Merc" (25) | wraps, and an iPhone with a notch has no room for the line |
| The foot | "Restaurar compras", "Términos", "Privacidad" | one line at 390. At 320 the three need 238 px of 224, and "Restaurar compras" wraps in its button |
| | "Términos de uso", "Aviso de privacidad", as Settings has them | do not fit |
| `retry`, 10 characters | "Reintentar" | fits exactly |
| `renews`, 27 with `{day}` | "Activa, se renueva el {day}" | fits exactly |
| `rowOfMonth`, 18 | "Canciones este mes" | fits exactly |
| The free runs on an Ear Lab card, 144 px | "Quedan 2 gratis" 99.7 | fits |
| | "Quedan {n} rondas gratis" (24 of 23) | wraps, and the budget refuses it |

**Three lines have Spanish on main for the same English, or close to it.** They should read alike: `pickFromFiles` "Elige una canción de Archivos"
and `split` "Nuestros servidores separan la voz" (`first-note-songs.cloud.messages.es.ts`), and the free warm-up, "calentamiento gratis"
(`warm-up.cloud.messages.es.ts`).

**Rows that already serve this part**: `ronda` for a run (one word in both `FREE_TASTE` and `roomRuns`), `suscribirse`, `suscripción`, `Ya tienes la
suscripción.` (no gender for the singer), `cancelar`, `Restaurar compras`, `gratis`, `Archivos`, `separar`, `Ajustes`, `sin conexión`, `este teléfono`, `este
iPad`, `esta tableta`, `Hecho`, `Ahora no`.

**Terms with no row** that I met:

- To renew, said of the subscription and of the month's songs ("Renews every month", "renews on {day}").
- To carry over ("Unused songs carry over, up to 50").
- To bill ("Apple or Google bills it"), and to manage ("Manage subscription": the App Store's own words).
- A month as a rate ("a month", "every month"). Save your progress says `al mes` already.
- The plan ("See the plan"), and the store where it has no name ("the store").
- A purchase that waits for approval, as a parent gives it. `autorizar` is the row for a sign-in on another device.
- "Later", under Sign in.
- "Confirm" in two senses: a store confirms a purchase, a singer confirms an email. The Spanish on main says `confirmes tu correo`.
- "Settings" in `terms` is the app's and the iPhone's at once: `Ajustes` is both.

`heldElsewhere` names the button at the foot, so it must say it as `restorePurchase` does.

**The pull request that translates these** adds the catalogs' own phrases to `CLOUD_WORDS_BY_LANGUAGE` in `apps/mercurypitch/scripts/cloud-words.mjs`.
It has `suscripción`, `ronda gratis`, `calentamiento gratis`, `canciones propias` and `de Archivos` for Spanish already.

## Noticed and left alone

- `KaraokeStudio.tsx:234` and `KaraokeRoomOptions.tsx:263` join `${label}: ${value}` for a screen reader's name. A language may want another mark
  or order. Both files are the Karaoke parts'.
- `yourDevice` in `src/lib/device-noun.ts` has one reader left, `karaoke-import-queue.ts:673`: the line for support, which stays in English.
- The Warm-up says "You've **used** your free warm-up.", and the offer "You've **had** your free warm-up.". Both are pinned as they are.
- On an iPhone with a notch a status of two lines already makes the English sheet scroll a little (30 px of room, 36 for the two lines).
  Nothing is lost: the sheet scrolls.
- First note has a title and two steps of its own with the same English as the offer's. It is another surface with other slots.

## Notes for the next move

The first three are in `CONVENTIONS.md` section 9, beside their topics.

- **A list built for `<For>` keeps its words in getters.** Words read as the list is built follow the language too, but as a new list: every row is
  drawn again, its entrance with it. Hold the rows to the same elements while the language turns.
- **A line that may wrap is a tight slot where its second line pushes something off.** Measure with a phone's insets as well as without.
- **A screen that waits on the store opens in a local build**, once the page is handed a store key, a platform and an answering plugin. The note
  says how, and `tools/harness.mjs` does it.
- **Compare the old functions with the new over every state.** `tools/every-state.sh` takes ten seconds a side, and it says more than any list of
  cases one thinks of. It needs functions that take their state as an argument, as `karaoke-songs.ts` has.
- **A copy of a commit to run tests in** needs its packages linked and `server: { fs: { strict: false } }` in both `vitest.config.ts`
  (`tools/pins-regions.sh`).

## What phase 6 has to look at

- Plain digits in every count, and the price's text, which is the store's.
- The server's error texts. None is drawn by this part.
- The two joined names under "Noticed".
- This part's three days are done: the renewal, the free song's and the gift's go through `formatDay`. The other days written with a fixed
  language or the device's own are the plan's list for phase 6 already, and I moved none of them.
- RevenueCat's own paywall is worded in its dashboard, for each language (phase 7, the owner's).

## What is left for the next part

**Cloud part 2 (the import, its queue, and review access)**

- `KaraokeImport.tsx` reads this part's lines in its JSX (314, 329, 369, 374, 427), so they follow the language already. Its own words are yours,
  "No songs left for it" (235) and "No songs left this month" (296, 426) among them.
- The confirm sheet draws four paragraphs: two are this part's (`confirmCostLine`, `collectLine`) and two are yours. In the pseudo-language's
  pictures `confirm-*` they stand side by side.
- `{total}` is the month's songs and `{n}` the count a line turns on, in `KARAOKE_SONGS`. Keep them if a line of yours stands beside one.
- `shots-cloud.mjs`, `offer-lib.mjs` and `harness.mjs` in my `tools/` open the import, its confirm sheet and the note on no songs left.
- `CONVENTIONS.md` and the plan have the rest.

## Housekeeping

- My ports were 5520, 5521 and 5522. The preview servers are stopped, no browser of mine is open, and no agent was started.
- `tools/` has what this part used, named above. `bundles/`, `shots/` and `measure/` can go when the pull request is merged. The copies of the
  commits in `tmp/` are deleted. `tools/pins-base.sh` makes its own again; `every-state.sh`
  wants one of each commit, in `tmp/tree-pins-2` and `tmp/tree-head`.
