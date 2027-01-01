# Phase 8, the website: the parts

## For the owner, in half a page

**What a visitor would see.** Today the website speaks English to everybody. At the end, a visitor whose
browser is set to Spanish, German, French, Italian or Croatian opens a page and reads it in that language, and
can change it with one row, "Language", at the foot of the small pages and in Settings. Pages that are not
translated stay wholly in English. No page would be half one and half the other.

**How much it is.** The website draws about 16,900 pieces of text. About 2,160 of them (13 in 100) are ready in
all five languages, because the app uses the same ones. The rest is still written into the code in English and
must first be lifted out, which changes nothing a visitor sees, and then translated. Without the four Night
rooms that is 45 pull requests to lift out about 8,900 texts, and then about 57,000 words to translate into each
language. The whole app was 35,000 to 43,000 words. The Night rooms would add about 3,800 texts.

**What could come first.** The small pages a stranger finds first: Voice Mirror with its three voice tests, the
Ear Quiz, and "Break a glass with your voice". They stand alone, without the app's menus around them, so they
can be whole on their own. They need four of the 45 parts and about 4,200 words in each language, less than one
of the app's five parts was. The app itself with its fourteen or so tabs comes after them, as one step.

**What you decide** (section 4, each with my advice): which pages go first; whether the app may be offered while
some tabs are still English; whether translated pages get addresses of their own, so that search engines can
find them; how far to go (tours, Night rooms); what happens to the words about money and the legal pages; and
whether the party games should follow the website's language.

Until you say otherwise, the website stays in English alone, to the letter.

---

## 1. What this plan stands on

- **Base**: `origin/main` at `6a6f89c03`, 31 December. The counts are from scripts over that tree, not from the
  survey. They are in `/tmp/claude-0/s/005646870485/scratchpad/i18n/web/`; the last section says how to run them.
  I ran no build, no test and no browser.
- **A "text" is one literal**: a sentence with an amount in two forms counts twice; a sentence cut in three by a
  bold word counts three times. So a part has fewer messages than texts.
- **Drawn or not**: the scripts follow imports and use from each page's first file and fold away what the website
  never builds. They do not know every condition. In a sample of 100 or so, about nine in ten were real copy.
  The true number is between 13,000 and 14,800 for "still in the code" where I write 14,326.
- **Not counted as copy**: 530 spoken commands, 949 thrown errors (some reach a singer through
  `error.message`, named in parts 22 and 23), names and data, admin, Studio, Lab, lessons.
- **Decisions that hold**: `WEB_LOCALES` stays `['en']`; a move changes no letter; lessons (`learn/` and their
  kit), admin, Studio, Lab, fixtures and consoles stay English and have no part; so do the legal pages' own
  text, what is copied for support, the phrases of the voice commands, names of songs and artists, General MIDI
  names. Mails stay English (the plan's D11). Numbers go through `src/lib/i18n/format.ts`.
- **Builders follow** `/tmp/claude-0/s/005646870485/scratchpad/briefs/i18n-move-4cde.md`. This file names only
  what is different here. Where it and the code differ, the code is the truth.

Names, as a proposal: worktree `/home/user/wt/i18n-web-<n>`, branch `feat/i18n-web-<n>`, folder
`/tmp/claude-0/s/005646870485/scratchpad/i18n-web-<n>/`.

### What stands already, page by page

"Ready" is a message with all five languages. "Half" is a message in English alone or with two languages. A tab
is counted on top of the app's frame, and a page counts everything it can open.

| Page | Texts | Ready | Half | In the code | Ready, % |
| --- | ---: | ---: | ---: | ---: | ---: |
| **The app** (`/`, `/jam`, `/ear-lab`, `/pitch-training`) | | | | | |
| its frame: menus, notices, side panels | 1,474 | 380 | 0 | 1,094 | 26 |
| Home | 475 | 1 | 0 | 474 | 0 |
| Path | 213 | 29 | 0 | 184 | 14 |
| Progress | 495 | 377 | 0 | 118 | 76 |
| Voice history | 573 | 0 | 0 | 573 | 0 |
| Sing | 523 | 81 | 7 | 435 | 15 |
| Piano | 185 | 165 | 7 | 13 | 89 |
| Guitar | 390 | 144 | 220 | 26 | 37 |
| Exercises | 1,497 | 551 | 0 | 946 | 37 |
| Challenges | 251 | 6 | 0 | 245 | 2 |
| Ear Lab (without the older bench, 316 texts never drawn) | 2,228 | 2,013 | 3 | 212 | 90 |
| Karaoke | 1,906 | 420 | 0 | 1,486 | 22 |
| Jam | 555 | 48 | 0 | 507 | 9 |
| Community | 164 | 34 | 0 | 130 | 21 |
| Leaderboard | 149 | 1 | 0 | 148 | 1 |
| Compose | 143 | 9 | 0 | 134 | 6 |
| Analysis | 114 | 3 | 0 | 111 | 3 |
| Settings (without First Light and the plan, which it can open) | 1,115 | 92 | 3 | 1,020 | 8 |
| First Light | 542 | 33 | 3 | 506 | 6 |
| the plan | 245 | 0 | 3 | 242 | 0 |
| the sign-in windows | 151 | 50 | 0 | 101 | 33 |
| the song library | 145 | 1 | 0 | 144 | 1 |
| the constellation | 122 | 116 | 0 | 6 | 95 |
| tours and walkthrough | 732 | 0 | 0 | 732 | 0 |
| What's New | 65 | 0 | 0 | 65 | 0 |
| **Voice Mirror**, five addresses | 510 | 66 | 0 | 444 | 13 |
| **Ear Quiz** | 257 | 46 | 173 | 38 | 18 |
| **Break a glass**, four addresses | 244 | 17 | 0 | 227 | 7 |
| **Karaoke Night**, four addresses, with the mixer | 1,944 | 467 | 0 | 1,477 | 24 |
| **Piano Night** | 871 | 47 | 0 | 824 | 5 |
| **Guitar Night** | 2,841 | 145 | 0 | 2,696 | 5 |
| **Drum Night** | 1,679 | 62 | 0 | 1,617 | 4 |
| Glassworks (`/glass-game`, unlisted) | 1,659 | 0 | 0 | 1,659 | 0 |
| the screen of a Cast device | 22 | 0 | 0 | 22 | 0 |
| **Everything above, each text once** | **16,893** | **2,164** | **403** | **14,326** | **13** |

Beside these: the heads and the text for search engines of 17 pages (`src/seo/entry-pages.ts`), 290 texts and
5,330 words, none translated; `index.html` about 250 words, `404.html` about 140. Studio is left out: it stays
English.

**Nearest to whole**: the constellation, Ear Lab, Piano, Progress. All four stand inside the app's frame, which
is 26 percent ready, so none can be offered alone.

---

## 2. Two ways to go, side by side

The scale, from the app: one of its parts held 1,000 to 1,500 texts in a language and was one pull request for
each language; its writer needed two to three hours, a second reader one to two. The English moves of the app
were 36 pull requests, merged between 18 and 23 December, 23 of them on one day. Each further language took one
to two days.

For the 45 parts (8,902 texts) with the 400 texts that are half done:

| | Move all the English first, then translate | Move and translate a part in one pull request |
| --- | --- | --- |
| Pull requests | 45 moves, then about 40 translations (8 for each language) | 45, each with a move and five languages |
| Size of one | a move of about 200 texts; a translation of about 1,200 | about 200 moved and 1,000 written |
| Writing and second reading, all five languages | 120 to 200 hours, the five side by side | the same texts, but 225 small starts instead of 40: every writer reads the glossary and the neighbors again for 200 texts |
| How long a pull request is open | hours | a day or more, on files the team works in |
| What can run at once | moves two or three at a time, then five writers | each part waits for its slowest language |
| When the English changes afterwards | cheap until the translation is there: a module without translations needs none | from the first day each new sentence needs five languages in its own pull request, for pages nobody can see yet |
| When a visitor sees something | late, if everything is moved first | a page at a time, but only once the language part stands |
| Consistency of words | a writer has a whole area in front of them | the word for "take" is chosen 45 times |

**My advice: the first way, but group by group.** Move the English of one group of pages, translate that group in
one pull request for each language, release it, then the next group. It keeps the writers' large pieces and the
small, quick moves, shows a visitor something after four parts and not after 45, and nobody has to keep five
languages up to date for pages that wait. The groups:

| Group | Parts | Texts to translate | Words for each language | Translations for each language |
| --- | --- | ---: | ---: | --- |
| 1. The first doors | A, C (Ear Quiz), 2, 4, 33, 38 | 785 | 4,200 | 1, a small one |
| 2 and 3. The app, all tabs | 1, 3, 5 to 32, 34 to 37, 39, C (guitar) | about 7,300 | about 37,500 | 6 |
| 4. Tours and walkthrough | 40 to 43 | 781 | 10,200 | 1 to 2 |
| Heads for search engines | 44, 45 | 290 | 5,300 | with groups 1 and 2 |
| Night rooms, if wanted | at a glance only | about 3,800 | 18,800 | 3 |

The words of parts 2 and 4 that the first doors do not draw are translated with them or with group 2; that is the
lead's choice. "None half" needs them only where a page draws them.

---

## 3. What could be released first

**Voice Mirror with its tests, the Ear Quiz, Break a glass.** Six pages of the site's list for search engines, ten
addresses with their second names. Together 880 texts; 95 are ready, 173 are messages in English alone, 612 are
in the code.

- **Why these**: a stranger comes to them from a search or a friend's link. Each is an app of its own without the
  menus, so a language can be whole there. The Ear Quiz is already moved: only 38 of its 257 texts are in the
  code, and 29 of those are the cookie banner's and the footer's.
- **What they need**: part A (the website chooses its language), C, 2, 4, 33, 38. If the smallest first step is
  wanted, the **Ear Quiz alone** needs only A, C, part 2 and three lines of part 4: 211 texts, about 1,200 words in
  each language.
- **What a visitor sees on a page that is not translated yet**: that page in English, whole, with `lang="en"`, as
  today. The choice is kept, so the next translated page opens in their language again. The only seam is a link:
  a Spanish quiz ends with "Open the Ear Lab", and the Ear Lab is in English. I would say so beside the link ("in
  English") as long as it is so.
- **What must not happen**: a page with some lines in English because a part is missing. The layer would do just
  that, quietly, since a missing translation falls back to the English. So a page is offered in a language only
  when a check proves that nothing English is left on it: the pseudo-language run over the page and
  `checkCatalogs()`, as for a store language.

---

## 4. What the owner has to decide

1. **Which pages first?** My advice: the ten addresses of section 3. The other way is the app first, which shows a
   visitor nothing for about 35 more parts.
2. **May the app be offered in a language while some of its tabs are still English?** My advice: no. Offer it when
   everything in its menus is whole, except Studio, the lessons and the tours. With "yes" the app could be
   offered after about 20 parts and not 40, but a Spanish menu would open English rooms.
3. **Do translated pages get an address of their own?** Three ways:
   - *The browser's language alone* (with the Language row): nothing to build beyond part A. Search engines go on
     seeing one English page for each address, and nobody who searches in Spanish finds us.
   - *An address for each language* (`/es/vocal-range-test`): search engines list each language. It costs parts 44
     and 45, up to 85 more pages for 17 pages in five languages, and addresses that must live on once they
     are out.
   - *A parameter* (`?lang=es`): cheap, but search engines often leave such pages out. I advise against it.
   My advice: the first for the first release, then the second for the six doors people search for, once we see
   that visitors use the languages. The names in the address can stay English.
4. **How far?** My advice: groups 1 to 3. The tours (10,200 words, the heaviest reading of all) and the Night rooms
   (3,800 texts, 18,800 words) after them, and only if visitors of the other languages come. Without them a tour
   is simply not offered in another language.
5. **Money and legal words.** The sentences about the right to cancel are one file for the lawyer
   (`withdrawal-wording.ts`), still "pending the lawyer" by its own first lines, and its version is recorded with
   each purchase. My advice: prices, credits and gifts are translated with the app; the sentences of that file
   and the pages behind the legal links stay English, marked "in English", until the lawyer has read a
   translation. With "translate them too" each language needs its own version on record and a lawyer's look.
6. **Should the party games follow the website's language?** They speak Croatian unless a test build allows
   English, and the website links to them nowhere a visitor looks; a guest comes by a code or an address. Karaoke Party
   (`/party`) speaks English only. My advice: leave them alone in this phase. The day the website offers
   Croatian, let the games read the website's choice when it is Croatian or English, and keep their own switch.
   With "yes, now" a visitor in Spanish would get Croatian or English there all the same.

---

## 5. The parts at a glance

"Strings" are texts in the sense above. "With values" are built from pieces and need a pin test each. Parts A to C
move little or nothing and stand beside the numbered ones.

| Part | Name | Files | Strings | Depends on | Can run beside |
| ---: | --- | ---: | ---: | --- | --- |
| A | The website chooses its language | about 20 | about 10 new | the owner's decision 1 before it is switched on, not before it is built | any but 2 |
| B | The shared icons keep their size | 1 and its test | 0 | nothing | any |
| C | Finish the modules that are half translated | 8 English modules, about 32 new files | 149 messages in 3 languages, 114 in 5 | nothing | any |
| 1 | The menus and the side panels | 18 | 144 | nothing | 2, 4 |
| 2 | The page around every room, and its notices | 27 | 206 | nothing | 1, 4 |
| 3 | Home | 5 | 169 | #1853 merged | any |
| 4 | Signing in | 14 | 146 | nothing | 1, 2 |
| 5 | The account in Settings | 14 | 206 | #1855 merged | 6 |
| 6 | Prices, credits and gifts | 13 | 143 | nothing; the owner's decision 5 before its translation | 5 |
| 7 | First Light, the welcome | 17 | 246 | #1853 merged | 8 |
| 8 | The plan | 9 | 241 | nothing | 7 |
| 9 | The exercises' frame: menu, stage and help button | 26 | 242 | nothing | 8, 13 |
| 10 | What each exercise says of itself, and the warm-up | 6 | 239 | 9 | 11, 12, 13 |
| 11 | Exercises A: notes, scales and chords | 19 | 220 | 9 | 12 |
| 12 | Exercises B: one tone, slides and time | 17 | 214 | 9 | 11 |
| 13 | Path and the daily routine | 13 | 210 | nothing | 9, 14 |
| 14 | The microphone, input and voice range | 17 | 237 | nothing | 13 |
| 15 | Settings A: account, singing and Karaoke tabs | 4 | 209 | nothing | 17 |
| 16 | Settings B: display, sync and the danger zone | 4 | 156 | 15 | 14, 18 |
| 17 | Settings C: data, sync and exports | 12 | 213 | nothing | 15 |
| 18 | Room pictures | 4 | 149 | nothing | any |
| 19 | The Sing view | 25 | 234 | 2 | 20 |
| 20 | Zen, and the saved sessions | 9 | 243 | nothing | 19 |
| 21 | Compose and saved melodies | 11 | 189 | nothing | 19, 20 |
| 22 | Karaoke A: making a song | 5 | 236 | nothing | 24, 27 |
| 23 | Karaoke B: the running job and its result | 14 | 221 | #1855 merged; 22 | 24 |
| 24 | Karaoke C: library and playlists | 8 | 227 | nothing | 22, 23 |
| 25 | Karaoke D: the mixer's stage and controls | 21 | 261 | 2 | 27 |
| 26 | Karaoke E: the mixer's panels | 17 | 233 | 25 | 27 |
| 27 | Karaoke F: lyrics, the guide, Mercury Sing, the Cast page | 20 | 226 | nothing | 25, 26 |
| 28 | Jam A: the room | 20 | 236 | nothing | 27, 30 |
| 29 | Jam B: songs, network and notices | 28 | 221 | 28 | 30, 31 |
| 30 | Voice history A: the page and the recorder | 9 | 223 | nothing | 31 |
| 31 | Voice history B: the guided check | 3 | 152 | nothing | 30, 32 |
| 32 | Voice history C: the atlas, the loom and a kept take | 6 | 207 | 30 | 31 |
| 33 | Voice Mirror | 20 | 258 | 2, 4 | 38 |
| 34 | Challenges | 11 | 179 | nothing | 35 |
| 35 | Community and the leaderboard | 4 | 186 | nothing | 34 |
| 36 | Progress | 8 | 114 | nothing | any |
| 37 | Voice control, shortcuts and Analysis | 13 | 214 | nothing | any |
| 38 | Break a glass with your voice | 5 | 139 | 2 | 33 |
| 39 | The Guitar and Piano tabs | 7 | 42 | C | any |
| 40 | Tours A: the walk through the app | 1 | 168 | the parts whose buttons it names | 42, 43 |
| 41 | Tours B: one tour for each page | 1 | 226 | 40 | 42, 43 |
| 42 | Tours C: the walkthrough's chapters | 5 | 237 | the parts it speaks of | 40, 41 |
| 43 | Tours D: the longer chapters, the coach | 11 | 150 | the parts it speaks of | 40, 41 |
| 44 | What search engines and link previews read, A: the first doors | 1 | 116 | A; the owner's decision 3; 33, 38 | any |
| 45 | What search engines and link previews read, B: the rest | 1 | 174 | 44 | any |
|  | **Together** |  | **8,902** |  |  |

The files of any two parts are disjoint, but for 15 and 16 (`SettingsPanel.tsx`), 40 and 41 (`app-store.ts`) and 44
and 45 (`entry-pages.ts`), which run one after the other. "Depends on" is about words read from another part, or
an open pull request. About 60 single words in small helpers (`file-picker.ts`, `preview-player.ts`,
`drill-names.ts` and forty others, one to three each) go to the first part whose page draws them; `node parts.mjs`
lists them under "in no part".

## 6. Recommended order

1. **4 and 2 first, side by side.** Neither touches an open pull request, and both stand on every page after them.
   With one builder: 4, then 2. **B** and **C** may run beside them; C can be the very first thing, since it is only
   translating.
2. **33 and 38, side by side, with A beside them.** After these the first doors can be translated and shown.
3. **The app, in the brief's order**: 1, 3 (after #1853), 5 (after #1855) and 6; 7 (after #1853) and 8; 9, then 10, 11
   and 12; 13, 14, 15, 16, 17, 18, 36, 39.
4. **The rest of the app**: 19, 20, 21, 37; Karaoke 22, 24, 27, then 23 (after #1855), 25, 26; Jam 28, 29; Voice
   history 30, 31, 32; 34, 35.
5. **44 and 45** when the owner has decided on addresses. **40 to 43** last: a tour names buttons, and it should read
   their names from the parts that moved them.

**The open pull requests.** #1853 changes `HomePage.tsx`, `FirstLight.tsx`, `rooms.ts` and adds a museum beat with new
words: parts 3 and 7 wait. #1855 changes `PasskeySettings.tsx`, `TwoFactorSettings.tsx`, their services, `uvr-api.ts`
and `uvr-store.ts`: parts 5 and 23 wait. #1854 changes the workers, `wrangler.jsonc` and an admin service: no part
meets it.

---

## 7. What is different on the website

### First paint

`scripts/assert-first-paint-budgets.mjs` weighs what each page loads before it can draw. A move adds the key twice and
some quotes. The one move measured on Voice Mirror cost 58 bytes a message; I count 35 to 60. The layer itself (2.2
KB) is loaded by every page already, but for Glassworks and the Cast page.

| Page | Ceiling | Left today | Texts still in the code in its first paint | What moving them would add |
| --- | ---: | ---: | ---: | ---: |
| Voice Mirror, four pages | 448 KB | **about 850 bytes** (457,902 of 458,752, 29 December) | 322 | 11 to 19 KB |
| Ear Quiz | 255 KB | about 12 KB (24 December) | 88 | 3 to 5 KB |
| Break a glass | 420 KB | about 89 KB when it was set; not measured since | 220 | 8 to 13 KB |
| Karaoke Night, four pages | 440 KB | about 79 KB (19 October) | 496 | 17 to 29 KB |
| Piano Night | 375 KB | 70 KB (31 December) | 528 | 18 to 31 KB |
| Drum Night | 528,000 bytes | **12,582 bytes** (31 December) | 783, of them 196 in parts 2, 15, 16, 18, 23 and 32 and the shared play-along | 7 to 12 KB for those, 27 to 46 KB with its own |
| Guitar Night | 1,800 KB | about 368 KB when it was set | 2,131 | 73 to 125 KB |
| the app, six pages | 5,400 KB | about 700 KB when it was set | 6,570 | 225 to 385 KB |
| Cast page | 50 KB | about 10 KB | 8 | under 1 KB, and the layer |

- **Drum Night has more room than the note in the brief says.** The build of main at `590bc6d50` measured 515,418
  bytes against 528,000, not 770 bytes left. I took it from that run's log; I built nothing.
- **Voice Mirror has none.** Parts 2, 4, 14, 21 and 33 all reach it. Make room first (part 33), or raise the ceiling by
  the measured cost, each time with its reason.
- **No part reaches a lesson page**: none of the files with copy is in the first paint of a lesson. The bundler may
  still cut a shared chunk differently and cost a lesson some bytes (it did before), and 01 to 06 have 130 to 930
  left. Run the check at the end of each part.
- **When a language is switched on**, each surface adds its loaders: about 300 bytes for five languages. Voice Mirror
  would have about ten surfaces then: 3 KB more. The Ear Quiz four: 1.2 KB, and it fits.
- **What to do where there is no room**: load later what is drawn later. A help text, a tour, a settings panel or a
  result card does not belong in the first paint; its messages go with it.

### One file for each language is too much for a small page

The build puts every catalog of a language in one file, `i18n-es` and so on (`i18nChunk`). In the app that is right:
the file lies on the phone. On the website a Spanish visitor of one voice test would load the words of every room.
Today's Spanish of `src/` alone is about 86 KB zipped; with everything translated it would be 200 to 250 KB, more
than half the weight of Voice Mirror itself. Part A should cut it: what the small pages share, the app, and one file for
each Night room. Two things follow: `loadLocale` loads the catalogs of the surfaces **defined so far**, and a tab that
loads later defines more. Such a tab needs its catalogs before it draws, or it flashes English.

### Many first files

One change in a shared component reaches several apps. The pages and their first files:

| First file | Pages |
| --- | --- |
| `src/index.tsx` | `/`, `/jam`, `/jam-rooms`, `/ear-lab`, `/pitch-training`, `/studio-night`, `/exercises/*`, `/admin*` |
| `features/mirror/main.tsx` | `/mirror`, `/free-sing`, `/vocal-range-test`, `/voice-type-test`, `/which-singer-has-my-vocal-range` |
| `features/karaoke-night/main.tsx` | `/karaoke-night`, `/karaoke`, `/vocal-remover`, `/karaoke-app` |
| `features/piano-night`, `guitar-night`, `drum-night` | one page each |
| `features/ear-quiz/main.tsx` | `/ear-quiz` |
| `features/glass/main.tsx` | `/glass`, `/break-glass-with-your-voice`, `/high-note-test`, `/shatter` |
| `features/glass-adventure/main.tsx` | `/glass-game` (unlisted) |
| `cast-receiver/main.ts` | the Cast page |
| the lessons' own | `learn/`: stay English |

### Sizes

`docs/agent/CODE-HEALTH.md` holds the numbers of files over 800 and over 1,500 lines; `scripts/code-metrics.mjs`
fails when one more passes. Message files do not count. Moving usually makes a file shorter, but the imports add lines.

- Just under 800: `FirstLight.tsx` 796 (part 7), `StemMixerFixedWorkspace.tsx` 784 (26), `KaraokeRailPanels.tsx` 781
  (Karaoke Night), `ChallengeStage.tsx` 780 (34), `CoachLayer.tsx` 779 (43).
- Just under 1,500: `CommunityShare.tsx` 1,489 and `CommunityLeaderboard.tsx` 1,471 (35), `ProgressPage.tsx` 1,475 (36),
  `auth-service.ts` 1,467 (4), `vocal-analyzer.ts` 1,464 (14).
- Could come under a limit with the move: `background-catalog.ts` 1,544 (18), `settings-store.ts` 827 (15),
  `AppNavTabs.tsx` 834 (1).

### Tests

- 277 unit tests read a source as text. Those that name a part's files are listed in its section. A test that looks for
  English must look in the messages; one that looks for code stays.
- 281 of the browser tests' files find something by its English words, 2,059 tests in all. They keep passing after a
  move, because the English stays. They break the day a page follows the browser's language: **part A pins
  `locale: 'en-US'` in the Playwright configs.** The heaviest: Night rooms (1,838 finds), Karaoke's mixer (276),
  exercises (244), first run (215), Jam (194), Voice history (180 in one test).
- Tours: `scripts/walk-tours.mjs` walks them, `tour-selectors-exist.test.ts` checks their targets.

### Where the English diff will not be enough

`scripts/i18n-english-diff.mjs` reads the TypeScript files that changed. Nobody changes it until the owner says so. It
will need help in:

- **Sentences cut by a bold word, a link or a key**: 20 texts in part 17, 20 in 33, 13 in 35, 12 each in 11, 22 and
  27, 11 in 6, 10 in 3; 41 in Drum Night and 33 in Guitar Night. A slot stands for two words at most, so a link of
  three words in the middle of a sentence will be reported.
- **CSS**: `uvr.css:2054` (part 22). **HTML**: `index.html`, `404.html` (part 45).
- **Sentences built by a function**: `in-time-words.ts` (part 12) puts a line together from three pieces. A pin test
  for each line instead.

### Traps: code that reads a drawn word

| Where | What it does | Part |
| --- | --- | --- |
| `tours/coach/showcase-stops.ts:60` | finds the sheet named "More tabs" | 1 |
| `stem-mixer/rail/MixerCapsule.tsx:64` | tests the microphone's sentence for "denied", "blocked" | 2 and 25 |
| `StemMixer.tsx:720`, `2278` | finds a track by "Vocal", "Instrumental" | 25 |
| `PlaylistExportDialog.tsx:139` | compares a step with "Collect", "Pack" | 17 |
| `VoiceAtlasTraits.tsx:306`, `VoiceAtlasPanel.tsx:472` | colors by "Earlier", "Later" | 32 |
| `VoiceHistoryPage.tsx:1833` | finds the button "Thread actions" | 30 |
| `GuitarNightApp.tsx:431`, `GuitarRecordingGallery.tsx:311`, `GuitarRecorderDeck.module.css:54` | "Close room settings", "Close My melodies", "Record a melody" | Guitar Night |
| `runner-input.ts:108`, `SongRunnerView.tsx:398`, `MelodyChallengePanel.module.css:81` | "Course controls", "Comfortable note", "Change key" | Glassworks |
| `scripts/capture-marketing.mjs`, `gen-pwa-screenshots.mjs`, `audit-ear-lab-mobile.mjs` | hide or press things by English names; they run on the English site | none, but do not rename |

---

## 8. The parts, one by one

### Part A: The website chooses its language

A proposal. It is the one part that is not a move, and the only one that builds something new.

- **What it is**: before a page draws, it asks which language to show, loads it, and says so in `<html lang>`. The app
  does this in `apps/mercurypitch/src/shell/app-language.ts` (`prepareLocale`, `chooseLanguage`, `markDocument`).
  Nothing under `src/` may import from the app, so the common half moves to `src/` (beside
  `src/stores/locale-store.ts`, which is shared already), and the app keeps what is a phone's: asking the device, and
  ending a run before it draws again.
- **How it chooses**: the choice kept on this device (`mp_language`, one for the whole site), else
  `navigator.languages`, else English. An English visitor waits for nothing and loads nothing. Any other waits for
  one file, 1.5 seconds at most, then sees English until it is there.
- **Each of the nine first files** of section 7 calls it before `render`. The Cast page can take the sender's language
  later.
- **Which page offers which language.** `WEB_LOCALES` is one list for the whole build, and we need one for each page: the
  voice tests in Spanish while the app is English. Proposal: the build carries the languages, and each first file names
  those its page is whole in. A test holds the list to what the page can really draw.
- **The row "Language"**: Settings, tab Display, on the app; in the footer beside the legal links on the small pages.
  Its messages exist in five languages (`language.messages.ts` in the app's folder; they move to `src/`). New: "Match
  this browser ({language})", in five languages at once. After a choice the page loads again; the app's way of drawing
  everything anew is not needed.
- **The head**: `document.title` from messages after the start. What a search engine reads is written at build time
  (parts 44 and 45) and stays English until then.
- **The catalogs cut by page** (section 7), and the rule in the first-paint check that no catalog comes before the
  first paint is there already.
- **When**: it can be built beside the first moves, since with `['en']` alone it folds away, and must stand before the
  first translation is shown. Pin the browser tests' language in the same pull request.
- **Shared files**: `vite.config.ts`, `scripts/vite-i18n-languages.mjs`, `playwright.config.ts`, the app's
  `app-language.ts` and `settings/language*`. It meets part 2 in `index.tsx` and the footer: not at the same time.

### Part B: The shared icons keep their size

- `src/components/icons.tsx` has about 100 icons and no common base; beside a label of two lines they shrink. One base
  function with `flex-shrink: 0`, as in `apps/mercurypitch/src/shell/icons.tsx:24-37`.
- First look for rows whose words can neither wrap nor end in an ellipsis (#1722, #1724): there the shrinking icon is
  what kept the row inside. `.uvr-elsewhere-head` and the playlist editor's `.startBtn` were mended in #1870.
- No words. It changes pixels in English too, so `/app-check` before and after. It is needed before the first
  translation, not before the first move.

### Part C: Finish the modules that are half translated

- **Guitar and practice**: `components/guitar/guitar-modes`, `guitar-room`, `guitar-tools` and
  `components/practice-view` have Spanish and German, not French, Italian and Croatian: 149 messages. The app no
  longer draws them; the website's Guitar tab does.
- **The Ear Quiz family**: `features/ear-quiz/ear-quiz` (99), `lib/ear/quiz-offer` (4), `ear-lab/merc/lit/lit-pair` (4) and
  `lit-tune` (7) are English alone: 114 messages, 173 of its texts on the quiz's page.
- Not a move: a writer and a second reader for each language. The quiz's questions are music theory: the glossaries
  have the words from the Ear Lab.

### Part 1: The menus and the side panels

144 strings, 9 of them built with values, 292 words. Depends on: nothing.

Drawn on: every tab of the app. First paint: app; the 28 names of `tabs/constants.ts` also on Karaoke Night and Guitar Night.

Files (strings; lines): `features/tabs/constants.ts` 28; 505, `components/AppNavTabs.tsx` 22; 834, `features/sidebar/panels/PlaybackSetupPanel.tsx` 20; 199, `components/mobile/BottomTabBar.tsx` 17; 264, `components/AppSidebar.tsx` 10; 174, `features/sidebar/panels/DisplayPanel.tsx` 7; 101, `features/sidebar/panels/JamRoomPanel.tsx` 7; 139, `features/sidebar/panels/studio-song-meta.ts` 7; 51, `features/sidebar/panels/KaraokeGroupsPanel.tsx` 6; 137, `features/sidebar/panels/StudioSongsPanel.tsx` 5; 214, `components/mobile/DesktopHint.tsx` 4; 40. One or two each: `AppNavOverflowMenu.tsx`, `CharacterPanel.tsx`, `KaraokeQueuePanel.tsx`, `KaraokeSetlistsPanel.tsx`, `MicPanel.tsx`, `ActivityPanel.tsx`, `TvSheetClose.tsx`.

- `features/tabs/constants.ts` is read by the menus, the tours, the first run and the voice commands. The names stay one set; the voice commands keep matching English (part 37).
- Trap: `features/tours/coach/showcase-stops.ts:60` finds the phone's sheet by `[aria-label="More tabs"]`. Give the sheet a `data-` name in this part and let the tour look for that; `showcase-stops.test.ts:75` pins the old selector.
- `AppNavTabs.tsx` has 834 lines and counts among the files over 800; it may shrink, it may not pass 800 again once under it.
- `KaraokeGroupsPanel`, `KaraokeQueuePanel`, `StudioSongsPanel` show a singer's own titles beside our words: slots, not sentences.

### Part 2: The page around every room, and its notices

206 strings, 9 of them built with values, 913 words. Depends on: nothing.

Drawn on: every page of the site that has the consent banner, notices or a footer. First paint: app 196 texts; Voice Mirror 55; Karaoke Night 50; Guitar Night 42; Glass 49; Ear Quiz 34; Drum Night 1.

Files (strings; lines): `App.tsx` 90; 5,208, `lib/consent.ts` 16; 554, `components/MicHandoffPrompt.tsx` 8; 90, `components/StaleBuildRecovery.tsx` 7; 149, `lib/mic-errors.ts` 7; 88, `lib/card-share.ts` 7; 275, `components/LegalLinks.tsx` 7; 88, `components/shared/StoreChips.tsx` 7; 161, `features/whats-new/WhatsNewPage.tsx` 7; 144, `components/ConsentBanner.tsx` 6; 149, `components/DatabaseLifecycleNotice.tsx` 5; 70, `components/SupportBadge.tsx` 5; 86, `lib/current-lesson.ts` 5; 75, `lib/pwa-service-worker.ts` 4; 437, `components/InstallAppButton.tsx` 4; 79, `index.tsx` 3; 165, `lib/legal-links.ts` 3; 67, `components/ChunkErrorBoundary.tsx` 3; 75. One or two each: `Notifications.tsx`, `consent-regions.ts`, `MascotDock.tsx`, `BusyLink.tsx`, `no-answer-copy.ts`, `sound-start.ts`, `QrCode.tsx`, `Mascot.tsx`, `BusyButton.tsx`.

- The part with the widest reach. Voice Mirror has about 850 bytes left (448 KB) and this part alone adds 2 to 3 KB there: raise that ceiling here, by the measured cost and with the reason, or make the Mirror's room first (part 33's note).
- `App.tsx` (90 texts, 5,208 lines) belongs to this part alone. In it: "Preparing notation…" three times and "Drop MIDI to load as melody" with its long form. `piano-room.messages.ts` and `sheet-music.messages.ts` hold near twins with other words ("Drop MIDI to load", "Preparing notation"): read the first, do not merge the second.
- `App.tsx:2817` on has a second set of grades ("Pitch Perfect!", "Good!", "Needs Work"), and `4780` on a third ("Excellent", "Okay"); `practice-engine.ts:742` (part 19) has its own. Move them as they are, one message each, and list the twins for the lead.
- `mic-errors.ts` (7) is here because every page shows it. Trap: `MixerCapsule.tsx:64` reads the drawn English with `/denied|not allowed|blocked/i`. Hand on the error's kind from `classifyError`, not its sentence, in this part, or part 25 breaks in every other language.
- `consent.ts` holds the months' names for a date: use `format.ts`. The cookie choices are legal in weight: the words move, the links go to English pages.
- The footer is `LegalLinks.tsx` with `legal-links.ts`. It is where the Language row can stand on the small pages (part A).
- Tests that read these files as text: `foot-stack-css`, `entry-page-og`, `app-plan-pause`, `app-tour-handoff`, `sound-start`, `exercise-autostart-oneshot`, `onboarding-auth-resume` and five more. Most look for code, not words; run them all.
- What's New: the frame moves (7), the news themselves stay English (question 3 for the lead).

### Part 3: Home

169 strings, 11 of them built with values, 987 words. Depends on: #1853 merged.

Drawn on: Home. First paint: app alone.

Files (strings; lines): `features/home/DestinationGallery.tsx` 70; 972, `pages/HomePage.tsx` 57; 693, `features/challenges/WeeklyLegendHero.tsx` 27; 463, `features/check-up/HomeCheckupCard.tsx` 9; 148, `features/plan/HomePlanCard.tsx` 6; 357.

- Wait for #1853: it changes `HomePage.tsx` and its CSS.
- `WeeklyLegendHero.tsx:419` says "You beat the Founder" with an em dash. The owner's rule is against it; it is English that changes, so ask first and mend it in a commit of its own.
- `HomePlanCard.tsx` reads 13 more words from `plan-copy.ts` (part 8).
- Tests: `home-card-mount`, `home-daily-goal`, `launch-entry-seo`, `visible-copy-em-dash` and `challenge-period-neutral` read these sources. The dash guard must also read the new `*.messages.ts` files: they lie in the same folders except `HomePage`'s, so add that one.

### Part 4: Signing in

146 strings, 5 of them built with values, 721 words. Depends on: nothing.

Drawn on: the sign-in window on every page that has one: app, Voice Mirror, Karaoke, Guitar and Drum Night. First paint: app 143; Voice Mirror 18; Karaoke Night 22; Guitar Night 22; Glass 18; Ear Quiz 3. The window itself loads later.

Files (strings; lines): `components/account/AuthModal.tsx` 68; 1,194, `components/account/HeaderAccount.tsx` 12; 215, `components/account/PhoneSignIn.tsx` 12; 190, `db/services/auth-service.ts` 10; 1,467, `components/account/ReturningSignIn.tsx` 8; 246, `features/account/local-progress-notice.ts` 7; 275, `components/account/EmailVerificationRow.tsx` 6; 62, `lib/last-sign-in.ts` 5; 109, `stores/ui-store.ts` 4; 749, `lib/webauthn.ts` 4; 224, `db/api-fetch.ts` 3; 476, `components/account/ResetPasswordPage.tsx` 3; 386. One or two each: `google-sign-in.ts`, `auth-email-code-service.ts`.

- Half of the window's sentences are already messages in five languages (50 of 151): read what the app has before writing a key.
- Leave `auth-mfa-service.ts` and `auth-passkey-service.ts` to part 5: #1855 changes both.
- `AuthModal.tsx` has 1,194 lines.
- `KaraokeAccount.tsx` (25) is Karaoke Night's own and stays with it; `MirrorAccountAsk.tsx` is in part 33.
- Mails stay in English (decision D11 of the plan), so "We sent you a mail" may be in Spanish and the mail in English. Say so in the pull request.
- Tests: `google-sign-in`, `onboarding-auth-resume`.

### Part 5: The account in Settings

206 strings, 17 of them built with values, 1,109 words. Depends on: #1855 merged.

Drawn on: Settings, Account; a singer's card on Community and the leaderboard. First paint: app alone.

Files (strings; lines): `components/account/AccountSection.tsx` 50; 766, `components/account/VoiceSection.tsx` 37; 597, `components/account/TwoFactorSettings.tsx` 32; 384, `components/account/PasskeySettings.tsx` 15; 209, `components/friends/FriendCodePanel.tsx` 13; 191, `features/community/ProfileView.tsx` 12; 362, `components/account/SessionList.tsx` 12; 128, `components/account/DeleteAccountRow.tsx` 9; 107, `db/services/follow-service.ts` 8; 251, `components/friends/FriendRequests.tsx` 6; 127, `components/moderation/BlockedSingersList.tsx` 6; 176, `db/services/auth-mfa-service.ts` 3; 158. One or two each: `singer-sheet-copy.ts`, `auth-passkey-service.ts`.

- Wait for #1855: it changes `PasskeySettings.tsx`, `TwoFactorSettings.tsx` and their two services.
- `ProfileView.tsx:204` draws a badge's tier as the code's own word (`badge.tier`). Give the tiers a select message; the badge names are messages already (`markName`).
- `DeleteAccountRow.tsx` has the question before deleting: a sentence a person must understand. Mark it for the second reader.
- `VoiceSection.tsx` has six dashes in its copy; English as it is, listed for the owner.

### Part 6: Prices, credits and gifts

143 strings, 32 of them built with values, 706 words. Depends on: nothing; the owner's decision 5 before its translation.

Drawn on: Settings, Credits; the gift line on Voice Mirror and Karaoke Night. First paint: app 20 at once, the panel loads later; Voice Mirror 4; Guitar Night 2.

Files (strings; lines): `components/billing/PurchaseWithdrawals.tsx` 32; 348, `components/billing/PromoCodeCard.tsx` 29; 367, `components/billing/PricingPanel.tsx` 22; 439, `components/billing/CreditCostGuide.tsx` 16; 143, `components/billing/DonatePanel.tsx` 14; 265, `stores/launch-gift-store.ts` 6; 392, `components/billing/LaunchOfferProgress.tsx` 6; 147, `lib/launch-gift-copy.ts` 4; 88, `lib/supporter-feature-catalog.ts` 4; 44, `components/billing/SupporterBadge.tsx` 4; 147, `components/billing/LaunchOfferRewardSheet.tsx` 3; 126. One or two each: `billing-service.ts`, `plan-credits.ts`.

- **`workers/db-worker/src/withdrawal-wording.ts` stays where it is and stays English.** It is one file for the lawyer, shared by the checkout, the purchase mail and Settings, and it carries a version (`WITHDRAWAL_TEXT_VERSION`) that is recorded with a purchase. Its texts are "pending the lawyer".
- 32 of the 143 are built with values: prices, credits, dates. `format.ts` for all of them; `price-format.ts` has its own way today.
- Stripe's own page follows the browser's language by itself; I did not check how our checkout asks for it.
- Tests: `price-places`, `coach-imports`.

### Part 7: First Light, the welcome

246 strings, 8 of them built with values, 1,353 words. Depends on: #1853 merged.

Drawn on: First Light, and Settings' "show it again". First paint: app 25 at once, the rest later.

Files (strings; lines): `features/onboarding/beats/BeatVoiceprint.tsx` 40; 731, `features/onboarding/copy.ts` 28; 140, `features/onboarding/beats/BeatFirstLight.tsx` 26; 554, `components/UserSurveyModal.tsx` 25; 331, `features/onboarding/rooms.ts` 25; 309, `features/onboarding/beats/BeatFork.tsx` 15; 124, `features/onboarding/beats/BeatMap.tsx` 12; 452, `features/onboarding/beats/BeatSky.tsx` 11; 227, `features/onboarding/beats/BeatKeep.tsx` 10; 190, `features/onboarding/skip-confirm.tsx` 9; 216, `features/onboarding/beats/BeatPrints.tsx` 9; 216, `features/onboarding/beats/FirstLightMic.tsx` 9; 241, `features/onboarding/beats/BeatTwin.tsx` 8; 140, `features/onboarding/FirstLight.tsx` 6; 796, `features/onboarding/first-stop.ts` 6; 114, `features/onboarding/beats/KeepGiftCard.tsx` 4; 93, `features/onboarding/beats/TwinStatCard.tsx` 3; 239.

- Wait for #1853: it adds a museum beat with new words (`museum/BeatMuseum.tsx`, `museum-data.ts`) and changes `FirstLight.tsx` and `rooms.ts`. **Count again after it**: this part is at 246 and may need a second one.
- `FirstLight.tsx` has 796 lines, four under the limit: put the new imports where something leaves.
- `UserSurveyModal.tsx` (25) is here. What a person writes in it goes to us as it is; the roles are sent by their ids, and the file says never to rename one. Only the drawn words move.
- The app's own welcome is another screen with its own messages. Read its words for the same thing (`apps/mercurypitch/src/shell/`), copy nothing.
- Tests: `trap-key-handlers`, `visible-copy-em-dash`; browser tests `onboarding`, `onboarding-mic` (55 finds by English).

### Part 8: The plan

241 strings, 8 of them built with values, 1,291 words. Depends on: nothing.

Drawn on: the plan's questions in First Light, Home's card, Settings. First paint: app, loaded later.

Files (strings; lines): `features/plan/plan-copy.ts` 98; 314, `features/plan/questions.ts` 79; 398, `features/plan/build-plan.ts` 30; 715, `features/plan/PlanQuestions.tsx` 25; 775, `features/plan/PlanScreen.tsx` 3; 419. One or two each: `BeatPlan.tsx`, `PlanExits.tsx`, `plan-handoff.ts`, `PlanLayer.tsx`.

- `plan-copy.ts` and `questions.ts` are data read once at the top of a module. A message read at the top keeps the first language for good: make them getters or read them where they are drawn (CONVENTIONS, section 9).
- `build-plan.ts` names rooms and lessons in its sentences ("Jam", "Karaoke Night", "What is a note?"). A room's name comes from part 1's names; a lesson's title stays English, as the lesson is.
- Five tests read these files as text (`plan-copy`, `build-plan`, `pure-modules`, `plan-card-rules`, `trap-key-handlers`): point them at the messages module.

### Part 9: The exercises' frame: menu, stage and help button

242 strings, 19 of them built with values, 999 words. Depends on: nothing.

Drawn on: Exercises, and the exercise names wherever one is named. First paint: app alone.

Files (strings; lines): `features/exercises/ExerciseMenu.tsx` 107; 548, `features/exercises/ExerciseShell.tsx` 44; 1,279, `features/exercises/stage/take-notice.ts` 16; 112, `features/practice-intelligence/drill-generator.ts` 10; 150, `stores/exercise-names.ts` 9; 45, `features/practice-intelligence/weakness-analyzer.ts` 6; 241, `features/practice-intelligence/components/WeaknessPanel.tsx` 6; 125, `features/exercises/feedback.ts` 6; 132, `features/practice-intelligence/components/CalendarHeatmap.tsx` 4; 135, `features/exercises/exercise-replay-note.ts` 4; 30, `pages/ExercisesPage.tsx` 3; 311, `features/exercises/rooms/RoomsStrip.tsx` 3; 139, `features/exercises/ExerciseScoreHistory.tsx` 3; 70, `features/exercises/RunTraceCanvas.tsx` 3; 174, `components/ExercisePitchTracker.tsx` 3; 78. One or two each: `practice-activity.ts`, `WebRoomHost.tsx`, `web-room-list.ts`, `timer-preference.ts`, `SparklineChart.tsx`, `MicInsightHint.tsx`, `use-base-exercise.ts`, `difficulty-store.ts`, `exercise-comparability.ts`, `unheard-hint.ts`, `stage-notice.ts`.

- The web's eight rooms are the app's and are in five languages already (551 of the 1,497 texts behind Exercises). What is English is the list around them and the older exercises.
- `use-base-exercise.ts:368` has its own sentence for a refused microphone. `mic-errors.ts` (part 2) has others. Move it as it is, name the twin.
- `first-note-merc.introEntry` ("The line shows once you do.") is not true at Professional, where it shows on landing (`first-note-rules.ts:103`), and `leap-merc.someLanded` speaks of songs that Professional does not name. Both are recorded lines: a second line for Professional, on the owner's word, in a commit of its own.
- `exercise-names.ts` has nine names beside the catalog's: check that a room and its card say the same.
- Tests: `web-rooms-fold`, `adaptive-theme-surfaces`, `dark-stage`.

### Part 10: What each exercise says of itself, and the warm-up

239 strings, 2 of them built with values, 3,800 words. Depends on: 9.

Drawn on: the help sheet of each exercise, the warm-up. First paint: app alone.

Files (strings; lines): `features/exercises/exercise-help.ts` 124; 283, `features/exercises/warmup/warmup-exercises.ts` 64; 445, `features/exercises/warmup/WarmupExercise.tsx` 21; 492, `features/exercises/routine-runner/RoutineRunnerExercise.tsx` 19; 231, `features/exercises/warmup/warmup-steps.ts` 6; 113, `features/exercises/routine-runner/use-routine-runner-controller.ts` 5; 305.

- `exercise-help.ts` is 124 texts and 3,276 words: the longest reading in this list. Keep one module for it and load it with the help sheet, not with the menu.
- `warmup-exercises.ts` (64) has instructions sung along to: short, and timed against the music. Budgets on the keys that stand on the stage.
- Test: `warmup-participation`.

### Part 11: Exercises A: notes, scales and chords

220 strings, 19 of them built with values, 651 words. Depends on: 9.

Drawn on: arpeggio, chord stacker, intervals, scales, sight singing, note reading, cadence, call and response, mirror melody. First paint: app alone.

Files (strings; lines): `features/exercises/arpeggio-jumper/ArpeggioJumperExercise.tsx` 33; 360, `features/exercises/sight-singing/SightSingingExercise.tsx` 22; 451, `features/exercises/note-reading/NoteReadingExercise.tsx` 21; 344, `features/exercises/scale-runner/ScaleRunnerExercise.tsx` 19; 288, `features/exercises/interval-trainer/IntervalTrainerExercise.tsx` 17; 280, `features/exercises/chord-stacker/ChordStackerExercise.tsx` 17; 381, `features/exercises/interval-trainer/use-interval-trainer-controller.ts` 15; 453, `features/exercises/chord-stacker/chord-stacker-chords.ts` 15; 297, `features/exercises/call-response/CallResponseExercise.tsx` 13; 247, `features/exercises/cadence/NameTheCadenceExercise.tsx` 11; 282, `features/exercises/mirror-melody/MirrorMelodyExercise.tsx` 10; 221, `features/exercises/scale-runner/scale-runner-scales.ts` 7; 69, `features/exercises/cadence/cadence-rounds.ts` 7; 183, `features/exercises/note-reading/note-reading-rounds.ts` 3; 147, `features/exercises/note-reading/NoteStaff.tsx` 3; 150, `features/exercises/sight-singing/sight-line.ts` 3; 219. One or two each: `use-arpeggio-jumper-controller.ts`, `cadence-demo.ts`, `CadenceChords.tsx`.

- Chord and scale names: C major is data in the code and a word on the screen. The app has them already (`src/lib/i18n/format.ts` and the Ear Lab's modules): read those.
- Note names follow the language (H in German, Do in Spanish): the app's rule, no new one.
- All nine stand in the menu's list, so a visitor can open each; I read that in `ExerciseMenu.tsx` and played none.

### Part 12: Exercises B: one tone, slides and time

214 strings, 25 of them built with values, 816 words. Depends on: 9.

Drawn on: sing in time, pitch hold, vibrato, slide, drone, siren, swell, staccato, pursuit, long note. First paint: app alone.

Files (strings; lines): `features/exercises/sing-in-time/SingInTimeExercise.tsx` 29; 474, `features/exercises/pitch-hold/PitchHoldExercise.tsx` 19; 315, `features/exercises/vibrato/VibratoExercise.tsx` 18; 240, `features/exercises/slide/SlideExercise.tsx` 18; 291, `features/exercises/drone-intonation/DroneIntonationExercise.tsx` 18; 349, `features/exercises/siren/SirenExercise.tsx` 15; 271, `features/exercises/dynamic-swell/DynamicSwellExercise.tsx` 15; 291, `features/exercises/sing-in-time/in-time-words.ts` 14; 173, `features/exercises/staccato-precision/StaccatoPrecisionExercise.tsx` 13; 246, `features/exercises/pitch-pursuit/PitchPursuitExercise.tsx` 12; 286, `features/exercises/long-note/LongNoteExercise.tsx` 11; 202, `features/exercises/drone-intonation/use-drone-intonation-controller.ts` 8; 362, `features/exercises/sing-in-time/tune-plan.ts` 7; 537, `features/exercises/vibrato/vibrato-styles.ts` 6; 71, `features/exercises/drone-intonation/drone-tuning.ts` 4; 81, `features/exercises/dynamic-swell/swell-dynamics.ts` 4; 99, `features/exercises/sing-in-time/TuneStaff.tsx` 3; 410.

- `sing-in-time/in-time-words.ts:163` says "Ready for the next level." at the tenth and last level. A second sentence for the last level, on the owner's word; `in-time-words.test.ts:158` pins the old one.
- `in-time-words.ts` builds its lines from pieces (`where(...)`, `capital(...)`): a capital letter set by code is wrong in German and French. Whole sentences.
- `LongNoteExercise.tsx` is the older long note, still in the menu's list beside the new room. If the lead means to take older twins out, do it before this part.

### Part 13: Path and the daily routine

210 strings, 12 of them built with values, 1,193 words. Depends on: nothing.

Drawn on: Path, the routine panel in Sing and Exercises. First paint: app alone.

Files (strings; lines): `features/path/path-content.ts` 71; 340, `features/routines/DailyRoutinePanel.tsx` 29; 427, `data/routine-templates.ts` 18; 274, `features/path/PlainPathView.tsx` 18; 268, `features/path/PathWeekGuide.tsx` 17; 269, `pages/PathPage.tsx` 15; 343, `features/routines/RoutineRibbon.tsx` 15; 447, `features/path/AscentCard.tsx` 8; 86, `features/routines/segment-labels.ts` 6; 61, `features/routines/manual-complete.ts` 6; 47, `features/path/PathViewToggle.tsx` 4; 56. One or two each: `use-daily-routine.ts`, `PathOrb.tsx`.

- `path-content.ts` (71) is the climb's text week by week, data read at the top of a module: the same care as part 8.
- `routine-templates.ts` has names a singer may have saved with a routine: a saved name stays as saved.

### Part 14: The microphone, input and voice range

237 strings, 25 of them built with values, 1,495 words. Depends on: nothing.

Drawn on: the microphone check, the range test, the voice type test, Settings. First paint: app 103; Voice Mirror and Glass 10 (`vocal-analyzer.ts`).

Files (strings; lines): `features/mic-check/check-verdict.ts` 37; 303, `features/mic-check/MicCheckPanel.tsx` 34; 427, `features/mic-check/check-copy.ts` 31; 192, `components/VoiceRangeTestModal.tsx` 29; 453, `components/VoiceTypeDetectorModal.tsx` 23; 370, `components/VocalRangeSelector.tsx` 17; 252, `features/mic-check/useMicCheckController.ts` 12; 671, `lib/vocal-analyzer.ts` 10; 1,464, `components/MicSensitivityControls.tsx` 8; 88, `components/MicSensitivitySlider.tsx` 7; 141, `components/MicTroubleshooting.tsx` 7; 54, `lib/audio-input/input-kinds.ts` 7; 15, `lib/audio-input/level-health.ts` 6; 99, `components/guitar/GuitarTuner.tsx` 4; 467. One or two each: `MicLevelMeter.tsx`, `VoiceTypePicker.tsx`, `mic-start-words.ts`.

- The app has these words for its own microphone screens, in five languages: read them first (`src/features/mic-feedback/`, the Settings modules).
- `vocal-analyzer.ts` (10) says things about a voice ("Significant vocal fatigue detected"): health in tone. Move to the letter, mark for the second reader.
- Voice types (Baritone, Mezzo) have their names in `voice-names`: use those.
- `check-verdict.ts` (37) has whole sentences for each way a microphone can fail, and says "your browser": the app has its own words for a phone, so these are the website's.

### Part 15: Settings A: account, singing and Karaoke tabs

209 strings, 1 of them built with values, 1,482 words. Depends on: nothing.

Drawn on: Settings. First paint: app; `settings-store.ts` and `score-window.ts` also on Karaoke Night, Guitar Night and Ear Quiz (51 each).

Files (strings; lines): `components/SettingsPanel.tsx` (to line 1441) 148; 2,593, `stores/settings-store.ts` 45; 827, `components/TierSelector.tsx` 10; 107, `lib/score-window.ts` 6; 80.

- `SettingsPanel.tsx` has 276 texts in 2,594 lines, more than one part may hold, so two parts take it one after the other. This one: lines 1 to 1441, the tabs Account, Singing and Karaoke, 148 texts; with `settings-store.ts`, `TierSelector.tsx`, `score-window.ts`.
- `SettingsPanel.tsx:730`, "Accuracy Tier": a line elsewhere, already translated, sends a singer to this heading. It is `room-kit.messages.ts:74` ("This is the Accuracy Tier from Settings"): the heading must have the same name in each language.
- Split the panel by tab while the words move, if the lead agrees: files of under 800 lines each would take one off the list of files over 1,500.
- `settings-store.ts` has the names of the guide voices (Aria, Blaze): names stay, what is said about them moves.
- Tests: `settings-plan-mount`, `practice-selector-aria`, `signal-quality-advisor`, `trap-key-handlers`, `launch-entry-seo`.

### Part 16: Settings B: display, sync and the danger zone

156 strings, 1 of them built with values, 925 words. Depends on: 15.

Drawn on: Settings. First paint: app; `device-tier.ts` also on the four Night rooms (10 each).

Files (strings; lines): `components/SettingsPanel.tsx` (from line 1442) 128; 2,593, `stores/theme-store.ts` 14; 332, `lib/device-tier.ts` 10; 527, `components/ThemePicker.tsx` 4; 124.

- The rest of `SettingsPanel.tsx`, 128 texts, with `theme-store.ts`, `ThemePicker.tsx`, `device-tier.ts`.
- The danger zone and its questions are in the last third. A person must understand them before pressing: second reader.
- The Language row stands in the Display tab in my proposal (part A).

### Part 17: Settings C: data, sync and exports

213 strings, 14 of them built with values, 1,326 words. Depends on: nothing.

Drawn on: Settings, Sync; the export windows. First paint: app alone.

Files (strings; lines): `components/SyncSettings.tsx` 56; 646, `components/PlaylistSyncDialog.tsx` 40; 559, `components/SessionExportDialog.tsx` 25; 243, `components/PlaylistExportDialog.tsx` 19; 180, `stores/drive-sync-store.ts` 18; 904, `components/SyncDrivePlaylists.tsx` 14; 177, `db/services/playlist-drive-sync.ts` 9; 434, `db/services/session-export-service.ts` 8; 1,357, `lib/drive/drive-client.ts` 8; 630, `db/services/playlist-readiness-service.ts` 7; 326, `lib/reset-app-data.ts` 7; 243. One or two each: `playlist-export-controller.ts`.

- `PlaylistSyncDialog.tsx:464` sends a singer to `/party`, which speaks English only: say so there once the page is translated ("in English").
- `session-export-service.ts` and `reset-app-data.ts`: file names and what is written into an export stay English; the notices move.
- 20 sentences are cut in two or three by a bold word or a link: `withSlots`, and the English diff will need help here (see its section).
- `playlist-export-controller.ts` with `PlaylistExportDialog.tsx:139` compares a step's drawn name (`step.label === 'Collect'`, `'Pack'`): give the steps ids. A trap.

### Part 18: Room pictures

149 strings, 2 of them built with values, 1,071 words. Depends on: nothing.

Drawn on: the picture chooser in Ear Lab, Karaoke, Jam and the four Night rooms. First paint: app 149; Karaoke, Guitar and Piano Night 149; Drum Night 118.

Files (strings; lines): `lib/backgrounds/background-catalog.ts` 58; 1,544, `lib/backgrounds/background-surface.ts` 57; 733, `features/backgrounds/PremiumBackgroundPicker.tsx` 31; 557, `lib/backgrounds/background-catalog-store.ts` 3; 331.

- Drum Night has 12,582 bytes left (measured on main on 31 December) and this part costs it 4 to 7 KB. It fits; measure.
- `background-catalog.ts` has 95 names of pictures beside 58 descriptions. The names of the pictures a phone lists are messages already; those a phone does not list are here. Names that are proper names stay.
- `background-catalog.ts` has 1,545 lines: moving the descriptions may bring it under 1,500. Do not add to it.
- Test: `guitar-rooms`.

### Part 19: The Sing view

234 strings, 9 of them built with values, 689 words. Depends on: 2.

Drawn on: Sing; parts of the mixer. First paint: app alone.

Files (strings; lines): `components/mobile/SingingMobileStage.tsx` 50; 617, `components/singing/SingingControlBar.tsx` 44; 457, `components/PitchCanvasToolbar.tsx` 18; 187, `components/FocusMode.tsx` 17; 358, `components/singing/SingingStatusBar.tsx` 15; 299, `features/practice/sing-tour.ts` 14; 124, `components/SingingCanvasHud.tsx` 11; 164, `components/SessionCelebration.tsx` 10; 123, `components/NoteDial.tsx` 10; 413, `components/PitchAccuracyHeatmap.tsx` 9; 87, `features/playback/usePlaybackController.ts` 5; 705, `components/StatsBars.tsx` 5; 120, `features/practice/sing-more-tour.ts` 4; 59, `features/practice/sing-demo.ts` 4; 311, `components/SessionMiniTimeline.tsx` 3; 89. One or two each: `practice-engine.ts`, `StreakCalendar.tsx`, `HistoryCanvas.tsx`, `PianoRollCanvas.tsx`, `PitchOverTimeCanvas.tsx`, `NoteList.tsx`, `PitchCanvas.tsx`, `PitchDisplay.tsx`, `PitchStageShell.tsx`, `useExerciseCapture.ts`.

- `practice-engine.ts`: the second set of grades and "The microphone could not start". `score`'s words are compared nowhere I found, but its `cls` is: keep the class beside the word.
- `sing-tour.ts`, `sing-more-tour.ts` and `sing-demo.ts` (22) are this view's own small tours: they move with the view, the rest of the tours in 40 to 43.
- Flex boxes that ask for an ellipsis and never get one: `.sessionMiniPill` (`SessionMiniTimeline.module.css`), `.sessionTitle` and `.sessionItem` (`shared/status-bar/SongStatusBar.module.css`). They show a singer's own words: put the text in a child of its own.
- Tests: `practice-selector-aria`, `sing-more-tour`, `tour-selectors-exist`, `signal-quality-advisor`, `coach-imports`.

### Part 20: Zen, and the saved sessions

243 strings, 8 of them built with values, 944 words. Depends on: nothing.

Drawn on: guided singing in Sing, Path and Exercises; the session library. First paint: app 92 at once.

Files (strings; lines): `features/zen/ZenPitchStage.tsx` 79; 1,112, `data/sessions.ts` 60; 479, `features/zen/exercise-catalog.ts` 56; 330, `components/SessionLibraryModal.tsx` 21; 300, `components/SessionBrowser.tsx` 12; 154, `features/zen/guided-exercise-service.ts` 6; 524, `stores/session-store.ts` 5; 512, `features/session/useSessionSequencer.ts` 3; 493. One or two each: `ZenPitchCanvas.tsx`.

- `data/sessions.ts` (60) are the built-in sessions: a name and a line each. A session is saved with its name: what is saved stays as it was.
- `zen/exercise-catalog.ts` (56) is data read at the top of a module: the same care as part 8.

### Part 21: Compose and saved melodies

189 strings, 17 of them built with values, 647 words. Depends on: nothing.

Drawn on: Compose, the piano roll. First paint: app; `scale-data.ts` (13) also on Voice Mirror, Karaoke Night, Guitar Night.

Files (strings; lines): `lib/piano-roll.ts` 35; 5,965, `components/ScaleBuilder.tsx` 31; 333, `components/compose/ComposeControlBar.tsx` 25; 255, `components/SessionEditor.tsx` 18; 376, `stores/melody-store.ts` 17; 1,823, `components/compose/ComposeMobileToolbar.tsx` 16; 192, `components/compose/ComposeTakeReview.tsx` 14; 98, `lib/scale-data.ts` 13; 510, `components/SessionEditorTimeline.tsx` 10; 407, `features/editor/useEditorController.ts` 5; 124, `stores/playback-store.ts` 5; 66.

- `piano-roll.ts` has 5,965 lines and draws on a canvas: words on a canvas do not wrap. Budgets.
- `melody-store.ts`: "Default Session", "C Major Scale (C4)" are names that are saved. They stay; the notices move.
- `ScaleBuilder.tsx`: scale names as in part 11.
- Tests: `export-filenames`, `compose-mobile-tour-reveal`.

### Part 22: Karaoke A: making a song

236 strings, 26 of them built with values, 1,147 words. Depends on: nothing.

Drawn on: Karaoke's first page. First paint: app alone; Karaoke Night loads it later.

Files (strings; lines): `components/UvrPanel.tsx` 162; 3,720, `components/UvrUploadQueue.tsx` 50; 374, `components/UvrUploadControl.tsx` 14; 220, `components/UvrStemUploadControl.tsx` 9; 163. One or two each: `UvrLibraryElsewhere.tsx`.

- `UvrPanel.tsx` (162 texts, 3,720 lines). The app draws a part of it: those words are messages already and stay where they are; the web's are what is left.
- `src/styles/uvr.css:2054` writes "Drop ZIP to import sessions" from CSS (`content`). No language reaches it there, and the English diff does not read CSS: draw it as an element in `UvrPanel.tsx`.
- `UvrPanel.tsx:1033` shows `err.message` as it comes. That is where "Failed to fetch" reaches a singer: our own sentence for a lost connection, in a commit of its own.
- Tests: `mixer-remount-key-batching`, `practice-selector-aria`.

### Part 23: Karaoke B: the running job and its result

221 strings, 10 of them built with values, 1,019 words. Depends on: #1855 merged; 22.

Drawn on: Karaoke while a song is separated. First paint: app 197; `audio-upload-contract.ts` on the Night rooms (5 to 14 each).

Files (strings; lines): `components/UvrResultViewer.tsx` 52; 1,134, `lib/uvr-api.ts` 39; 1,021, `components/UvrProcessControl.tsx` 38; 446, `components/UvrSessionActions.tsx` 22; 399, `components/UvrSessionResult.tsx` 16; 1,092, `components/ShazamListen.tsx` 13; 1,275, `lib/uvr-cloud-preflight.ts` 9; 148, `lib/uvr-song-preparation.ts` 8; 433, `lib/uvr-stem-split.ts` 5; 566, `lib/audio-upload-contract.ts` 5; 72, `lib/uvr-upload-queue.ts` 4; 336, `lib/uvr-processing-pipeline.ts` 4; 579, `lib/uvr-session-recovery.ts` 4; 120. One or two each: `ShazamResults.tsx`.

- Wait for #1855: it changes `uvr-api.ts` and `uvr-store.ts`.
- `uvr-upload-queue.ts:82` and `uvr-processing-pipeline.ts:75` hand on `error.message`: the other half of "Failed to fetch".
- `uvr-api.ts:946` compares `status.message === 'Queued'`, the server's word. It is a key: leave it, translate what is drawn.
- `.process-filename-pill` (`uvr.css:2722`) asks for an ellipsis it never gets: a song's file name.
- `ShazamResults.tsx:180`, "Open in Mixer", is here.
- Tests: `karaoke-results-mobile-fit`, `api-fetch-callers`.

### Part 24: Karaoke C: library and playlists

227 strings, 12 of them built with values, 553 words. Depends on: nothing.

Drawn on: the song library from the side bar, playlists on the stage. First paint: app alone; Karaoke Night loads the overlay later.

Files (strings; lines): `components/LibraryModal.tsx` 144; 1,397, `components/LibraryTab.tsx` 24; 733, `components/KaraokePlaylistSidebar.tsx` 21; 346, `components/KaraokePlaylistOverlay.tsx` 13; 164, `components/KaraokePlaylistEditor.tsx` 9; 638, `components/KaraokePlaylistGallery.tsx` 8; 438, `components/KaraokePlaylistSummary.tsx` 5; 129, `components/karaoke-playlist-titles.ts` 3; 36.

- `KaraokePlaylistOverlay.tsx` is fixed English on a stage, also in the places the app reads: 13 texts, with budgets.
- `LibraryModal.tsx` (144) opens from the web's side bar only.

### Part 25: Karaoke D: the mixer's stage and controls

261 strings, 12 of them built with values, 1,013 words. Depends on: 2.

Drawn on: the mixer in Karaoke and Karaoke Night. First paint: app 254, Karaoke Night later; `stage-words.ts` on the Cast page (7).

Files (strings; lines): `components/StemMixer.tsx` 48; 7,847, `components/stem-mixer/header/MixerHeader.tsx` 39; 444, `components/KaraokeMobileStage.tsx` 37; 1,655, `components/stem-mixer/rail/MixerCapsule.tsx` 32; 447, `components/mobile/KaraokeMoreSheet.tsx` 21; 334, `components/StemMixerStemControls.tsx` 17; 308, `components/StemMixerTransport.tsx` 10; 327, `components/stem-mixer/rail/KeyChip.tsx` 10; 320, `components/key-shift/EntryKeyStepper.tsx` 7; 69, `lib/tv-stage/stage-words.ts` 6; 49, `components/stem-mixer/MixerViewControls.tsx` 5; 130, `components/StemMixerMicMonitor.tsx` 5; 68, `components/PlayAlongSelect.tsx` 4; 100, `components/stem-mixer/LoopPointMenu.tsx` 4; 149, `components/stem-mixer/header/StagePanel.tsx` 4; 122, `components/stem-mixer/header/karaoke-night.ts` 3; 34, `components/stem-mixer/rail/MixerTimeline.tsx` 3; 175, `components/stem-mixer/MidiMelodyViewToggle.tsx` 3; 46. One or two each: `MidiMelodyNotes.tsx`, `PlayerLrcButton.tsx`, `renderer.ts`.

- The first of the mixer's three (the "about 800"). `StemMixer.tsx` has 7,848 lines and 48 texts.
- Trap: `StemMixer.tsx:720` and `2278` find a track by its drawn name (`label === 'Vocal'`, `'Instrumental'`). Give tracks an id first, in a commit of its own.
- Trap: `MixerCapsule.tsx:64` reads the microphone's sentence (see part 2).
- `KeyChip.tsx`, the key pill beside its button: two words side by side that must fit in five languages. Budgets, and a look at 320 px in the pseudo-language.
- `.sheetRow` in `KaraokeMobileStage.module.css:1105` asks for an ellipsis and shows a singer's own words.
- `KaraokeMobileStage.tsx` has 1,655 lines and is shared with the app: its web words only.
- Tests: `mixer-music-level`, `stage-glass-lane-labels`, `KaraokeMobileStage.musicLevel`, `dark-stage`, `zen-ear-clock`; browser tests `stem-mixer-controls` (76 finds by English), `stem-mixer-rows` (38).

### Part 26: Karaoke E: the mixer's panels

233 strings, 11 of them built with values, 917 words. Depends on: 25.

Drawn on: the mixer's layouts, pitch studio, analysis. First paint: app alone; Karaoke Night later.

Files (strings; lines): `components/StemMixerPitchAnalysisPanel.tsx` 44; 417, `components/StemMixerFixedWorkspace.tsx` 36; 784, `components/StemMixerPitchStudio.tsx` 36; 244, `components/StemMixerGridWorkspace.tsx` 35; 860, `components/StemMixerEditToolbar.tsx` 19; 147, `features/stem-mixer/TapCalibrationPanel.tsx` 17; 239, `components/StemMixerPerformanceWorkspace.tsx` 9; 199, `features/stem-mixer/useStemMixerVocalLyricsController.ts` 8; 148, `features/stem-mixer/useStemMixerAudioController.ts` 6; 2,682, `features/stem-mixer/useStemMixerLayoutController.ts` 6; 537, `features/stem-mixer/play-along.ts` 5; 95, `features/stem-mixer/useStemMixerPitchAnalysisController.ts` 3; 773, `features/stem-mixer/useStemMixerCanvasController.ts` 3; 1,934. One or two each: `stem-memory.ts`, `loop-points.ts`, `useStemMixerLyricsController.ts`, `useStemMixerKeyController.ts`.

- `StemMixerFixedWorkspace.tsx` (784 lines) stands 16 lines under the limit of 800.
- `.badge` in the pitch analysis panel asks for an ellipsis and never gets one.
- `useStemMixerCanvasController.ts` draws on a canvas: budgets.
- Names of the tracks (Vocal, Drums): read part 25's messages.

### Part 27: Karaoke F: lyrics, the guide, Mercury Sing, the Cast page

226 strings, 17 of them built with values, 1,394 words. Depends on: nothing.

Drawn on: the lyrics editor, "how it works", Mercury Sing, the screen of a Cast device. First paint: app 225; the Cast page 1.

Files (strings; lines): `components/lrc-mapper/LrcMapperToolbar.tsx` 52; 536, `components/UvrGuide.tsx` 46; 644, `components/StemMixerLyricsPanelBody.tsx` 30; 1,324, `features/mercury-sing/MercurySingPanel.tsx` 22; 293, `components/lrc-mapper/LrcWordLetters.tsx` 11; 243, `components/LyricsSongPicker.tsx` 9; 224, `components/LyricsVersionMenu.tsx` 8; 212, `components/lrc-mapper/LrcMapperStage.tsx` 8; 389, `lib/useWhisperTranscription.ts` 7; 710, `components/LyricsUploader.tsx` 7; 584, `lib/lyrics-versions.ts` 6; 174, `components/LyricsAlignSelect.tsx` 4; 75, `components/lrc-mapper/LrcMapperLineList.tsx` 4; 497, `components/LyricsAlignIcon.tsx` 3; 99, `features/mercury-sing/mercury-sing-host.ts` 3; 125. One or two each: `MercurySingWheel.tsx`, `lyrics-service.ts`, `lyrics-automap.ts`, `LyricsAlignButtons.tsx`, `caf-host.ts`.

- `UvrGuide.tsx` (46): the app has a guide of its own in five languages with other steps. Read, do not merge.
- The Cast page chooses no language of its own: it should take the sender's. That is a message in the cast protocol: leave it for the language part, move the words only.
- `LrcMapperToolbar.tsx` (52) is a row of small buttons: budgets.

### Part 28: Jam A: the room

236 strings, 20 of them built with values, 1,031 words. Depends on: nothing.

Drawn on: Jam. First paint: app 218; `media-errors.ts` on Guitar Night (6).

Files (strings; lines): `components/jam/JamPanel.tsx` 80; 1,119, `components/jam/JamSourcePicker.tsx` 18; 280, `components/jam/JamTransport.tsx` 18; 259, `components/jam/JamTransferDialog.tsx` 15; 243, `components/jam/JamControlBar.tsx` 15; 203, `lib/jam/jam-arrivals.ts` 14; 86, `components/jam/JamInputControl.tsx` 12; 481, `lib/jam/jam-modes.ts` 10; 223, `components/jam/JamInviteModal.tsx` 7; 87, `components/jam/JamChatWidget.tsx` 6; 207, `lib/jam/media-errors.ts` 6; 67, `components/jam/JamRoomCode.tsx` 5; 199, `features/jam/useJamRoomBackground.ts` 5; 301, `components/jam/JamCameraWidget.tsx` 5; 296, `components/jam/JamPeerLanes.tsx` 5; 609, `components/jam/JamPeerList.tsx` 4; 75, `lib/jam/signaling-errors.ts` 4; 62, `components/jam/JamRoomKey.tsx` 3; 100. One or two each: `signaling.ts`, `signaling-mock.ts`.

- `jam-arrivals.ts` makes little jokes about a name ("slid into the jam"): each needs a sentence that works for any name and any gender.
- What one singer sends and another reads (chat, a name) stays as sent. Notices about the other are made on the reader's side: check that no drawn sentence travels.
- Tests: `jam-camera-tray`, `jam-room-code`, `entry-page-og`.

### Part 29: Jam B: songs, network and notices

221 strings, 27 of them built with values, 1,655 words. Depends on: 28.

Drawn on: Jam. First paint: app 167.

Files (strings; lines): `stores/jam-store.ts` 47; 3,339, `components/jam/JamNetworkPanel.tsx` 32; 451, `lib/jam/jam-latency-budget.ts` 22; 280, `components/jam/JamLyricsFinder.tsx` 15; 321, `components/jam/JamSongLyrics.tsx` 13; 894, `components/jam/JamSongStage.tsx` 12; 716, `stores/jam-picker-store.ts` 11; 252, `components/jam/JamSongShare.tsx` 9; 218, `lib/jam/jam-audio-source.ts` 7; 288, `components/jam/JamAssignBar.tsx` 7; 111, `lib/jam/jam-pitch-provision.ts` 5; 215, `components/jam/JamLaneZoomControl.tsx` 5; 123, `components/jam/JamPickerList.tsx` 4; 166, `components/jam/JamSongTimeline.tsx` 4; 107, `lib/jam/jam-song.ts` 3; 398, `stores/jam-pitch-provision-store.ts` 3; 290, `components/jam/JamGuideVocal.tsx` 3; 80, `components/jam/JamSplitHandle.tsx` 3; 134, `lib/jam/jam-song-share.ts` 3; 263. One or two each: `jam-song-transfer.ts`, `JamExerciseCanvas.tsx`, `jam-song-inbox.ts`, `JamLyricVersionPicker.tsx`, `jam-session-songs.ts`, `jam-song-sources.ts`, `JamActivityHeatmap.tsx`, `service.ts`, `JamSongScrubber.tsx`.

- `jam-store.ts` (47 texts, 3,339 lines): notices.
- `jam-latency-budget.ts` explains delays in whole sentences with numbers: `format.ts`.
- `jam-latency-budget.ts:74` and six texts of `JamSongStage.tsx` have em dashes: listed, not changed.
- Test: `jam-lyrics-armed-touch`; browser tests `jam-stage-layout`, `jam-rail-picker`.

### Part 30: Voice history A: the page and the recorder

223 strings, 6 of them built with values, 1,434 words. Depends on: nothing.

Drawn on: Voice history. First paint: app 223; `voice-fx-rack.ts` on Glass (4).

Files (strings; lines): `features/voice-history/VoiceHistoryPage.tsx` 128; 2,919, `features/voice-history/FreeformVoiceRecorder.tsx` 52; 644, `features/voice-history/VoiceRoomPanel.tsx` 13; 103, `lib/use-dry-voice-capture.ts` 12; 863, `features/voice-history/VoicePlaybackTransport.tsx` 6; 102, `features/voice-history/LiveVoiceCapture.tsx` 5; 284, `lib/voice-fx-rack.ts` 4; 229. One or two each: `GuitarRecordedTakeLink.tsx`, `voice-take-export.ts`.

- Trap: `VoiceHistoryPage.tsx:1833` finds a button by `aria-label="Thread actions"`. Keep a ref.
- `VoiceHistoryPage.tsx` has 2,919 lines. A list with dates, lengths and counts: `format.ts` for each.
- The browser test `voice-history-studio` finds 180 things by English in one test.

### Part 31: Voice history B: the guided check

152 strings, 11 of them built with values, 958 words. Depends on: nothing.

Drawn on: the guided voice check. First paint: app alone.

Files (strings; lines): `features/voice-history/GuidedVoiceCheck.tsx` 138; 1,567, `features/voice-history/GuidedPitchCentreCanvas.tsx` 11; 381, `features/voice-history/guided-voice-take.ts` 3; 429.

- `GuidedVoiceCheck.tsx` (138 texts in 1,567 lines): spoken to a singer, step by step. Budgets on what stands while they sing.
- `GuidedPitchCentreCanvas.tsx` draws words on a canvas.

### Part 32: Voice history C: the atlas, the loom and a kept take

207 strings, 15 of them built with values, 1,356 words. Depends on: 30.

Drawn on: the atlas; "Hear yourself" in the Night rooms. First paint: app 194; Guitar Night and Drum Night 42, Piano Night 13.

Files (strings; lines): `features/voice-history/VoiceAtlasPanel.tsx` 67; 1,152, `features/voice-history/VoiceAtlasTraits.tsx` 57; 561, `lib/domain/performance-take.ts` 29; 476, `features/voice-history/PracticeLoomPanel.tsx` 28; 589, `features/voice-history/VoiceAtlasInspector.tsx` 13; 172, `lib/use-performance-take-keep.ts` 13; 129.

- Trap: `VoiceAtlasTraits.tsx:306` and `VoiceAtlasPanel.tsx:472` choose a color by the drawn word (`label === 'Earlier'`). Give the two sides an id.
- Drum Night pays 2 to 3 KB for `performance-take.ts` (42 texts). With part 18 that is most of its room: measure after each.
- Test: `challenge-period-neutral`.

### Part 33: Voice Mirror

258 strings, 14 of them built with values, 1,347 words. Depends on: 2, 4.

Drawn on: five pages: `/mirror`, `/free-sing`, `/vocal-range-test`, `/voice-type-test`, `/which-singer-has-my-vocal-range`. First paint: Voice Mirror 222 texts at once: 8 to 13 KB more in a page with 850 bytes left.

Files (strings; lines): `features/mirror/MirrorApp.tsx` 112; 2,383, `features/mirror/MirrorLanding.tsx` 26; 148, `features/mirror/ThenAndNowPanel.tsx` 21; 270, `features/mirror/HowItWorks.tsx` 14; 205, `features/mirror/CosmicMode.tsx` 14; 338, `features/mirror/CardOptionsSheet.tsx` 12; 183, `features/mirror/RevealCard.tsx` 11; 239, `features/mirror/MirrorAccountAsk.tsx` 7; 159, `features/mirror/SharedVoiceprintWelcome.tsx` 6; 132, `lib/check-up/then-and-now.ts` 6; 420, `lib/mirror/shared-voiceprint.ts` 6; 231, `features/progress/share-card.ts` 5; 702, `features/mirror/TaskDemo.tsx` 3; 522, `features/mirror/card-renderer.ts` 3; 846, `features/mirror/twin-peek-line.ts` 3; 21. One or two each: `voiceprint-share.ts`, `TrustInfo.tsx`, `MirrorAccountHost.tsx`, `then-and-now-card.ts`, `LiveViz.tsx`.

- **First a commit that makes room**: `CosmicMode.tsx`, `RevealCard.tsx`, `CardOptionsSheet.tsx`, `SharedVoiceprintWelcome.tsx` and the card's painter load before the first paint and are needed only after a take or on a shared link. Load them then (as `ThenAndNowPanel.tsx` already is). If that is not enough, raise the four ceilings by the measured cost, as was done five times in the last two months.
- The shared card is a picture that travels: its words are in the singer's language, the address on it stays.
- `main.tsx:83` reads the path to choose the test. With translated addresses it must know `/es/...` too.
- `HowItWorks.tsx` and others have 20 sentences cut by a bold word or a link.
- What the server knows of a result is a key, not a sentence: check `shared-voiceprint.ts`, whose link another person opens in another language.
- `MirrorApp.tsx` has 2,383 lines. Tests: `legend-thumbs`, `launch-entry-seo`, `visible-copy-em-dash` (covers the folder).

### Part 34: Challenges

179 strings, 12 of them built with values, 962 words. Depends on: nothing.

Drawn on: Challenges, a shared run. First paint: app 77 at once.

Files (strings; lines): `features/challenges/ChallengeStage.tsx` 55; 780, `components/VocalChallenges.tsx` 43; 555, `features/challenges/ChallengeResultCard.tsx` 34; 408, `features/challenges/challenge-drill-generator.ts` 12; 105, `features/community/SharedRunResult.tsx` 10; 100, `features/challenges/PastWeeklyChallenges.tsx` 8; 242, `features/challenges/weekly-service.ts` 4; 499, `features/challenges/challenge-attempt.ts` 4; 302, `features/challenges/weekly-attempt.ts` 4; 278, `features/challenges/challenge-stage-model.ts` 3; 312. One or two each: `LegendsShowcase.tsx`.

- `ChallengeStage.tsx` (780 lines) stands 20 under the limit.
- `challenge-drill-generator.ts` has ten dashes in its copy.
- `legends`: "Amazing Grace: Pure Control" says "any key that suits your voice", and a Legend is scored as written. Croatian leaves it out already. English and four languages, on the owner's word.
- `weekly-service.ts`: three of its four are the admin page's.
- Test: `challenge-period-neutral`.

### Part 35: Community and the leaderboard

186 strings, 12 of them built with values, 855 words. Depends on: nothing.

Drawn on: Community, Leaderboard. First paint: app alone.

Files (strings; lines): `components/CommunityShare.tsx` 90; 1,489, `components/CommunityLeaderboard.tsx` 84; 1,471, `components/community-share-merge.ts` 11; 204. One or two each: `usePublishedShareCounts.ts`.

- `CommunityShare.tsx` (1,489 lines) and `CommunityLeaderboard.tsx` (1,471) stand 11 and 29 lines under the limit of 1,500: a move must not lengthen them. Take a part of the page out if it does.
- What a singer shared (title, name, note) stays as written.
- Test: `page-leave`.

### Part 36: Progress

114 strings, 9 of them built with values, 497 words. Depends on: nothing.

Drawn on: Progress, the constellation. First paint: app 1 at once.

Files (strings; lines): `features/progress/ProgressPage.tsx` 67; 1,475, `features/progress/model.ts` 24; 1,460, `features/progress/ProgressCabinet.tsx` 8; 194, `features/voice-constellation/VoiceConstellationSurface.tsx` 6; 97, `features/progress/run-name.ts` 3; 45, `features/progress/RunKindPills.tsx` 3; 98. One or two each: `WhatCountsModal.tsx`, `what-counts-copy.ts`.

- Three quarters of the page speak five languages already (377 of 495). The smallest step to a whole page of the app.
- `ProgressPage.tsx` has 1,475 lines, 25 under the limit.
- `what-counts.comparedText` and "Not ranked" beside Exercise may not be true by the server's default (`workers/db-worker/src/index.ts:1145`): the owner's word first.
- Tests: `dark-stage`, `challenge-period-neutral`.

### Part 37: Voice control, shortcuts and Analysis

214 strings, 17 of them built with values, 773 words. Depends on: nothing.

Drawn on: the voice panel on the app and three Night rooms; Analysis. First paint: app 112; Karaoke Night and Guitar Night 84.

Files (strings; lines): `features/voice-control/VoiceCommandsOverlay.tsx` 45; 304, `features/analysis/sections.tsx` 38; 316, `features/voice-control/VoiceControlHud.tsx` 27; 391, `components/KeyboardShortcutOverlay.tsx` 24; 118, `features/analysis/TakePicker.tsx` 18; 140, `features/analysis/AnalysisDashboard.tsx` 17; 354, `features/analysis/LiveCapture.tsx` 14; 159, `features/voice-control/useVoiceControlController.ts` 12; 662, `features/analysis/takes.ts` 7; 173, `features/keyboard/useKeyboardShortcuts.ts` 4; 386, `features/analysis/TakeTrace.tsx` 4; 117. One or two each: `use-live-capture.ts`, `TakeSpectrogram.tsx`.

- **The phrases a singer says stay English** (530 texts are phrases and are not counted here). The words around them move, and one new line says that the commands are spoken in English: new copy, so ask for it, and all five languages at once if the module has loaders by then.
- `VoiceControlHud.tsx` shows what was heard: the English phrase, quoted.
- Analysis: `sections.tsx` explains measurements in whole sentences.

### Part 38: Break a glass with your voice

139 strings, 7 of them built with values, 722 words. Depends on: 2.

Drawn on: `/glass`, `/break-glass-with-your-voice`, `/high-note-test`, `/shatter`. First paint: Glass 139 of 220 texts at once, 5 to 8 KB; the page has room (420 KB, 331 measured when the ceiling was set).

Files (strings; lines): `features/glass/GlassApp.tsx` 106; 2,269, `features/glass/take-strip.tsx` 15; 216, `features/glass/FxRackPanel.tsx` 10; 133, `features/glass/card-renderer.ts` 6; 303. One or two each: `baseline.ts`.

- #1855 also touches `features/glass/renderer/typegpu/`, no words.
- `GlassApp.tsx` has 2,269 lines.
- The page reads 21 song names from Glassworks (`merc-songbook.ts`): names, they stay.

### Part 39: The Guitar and Piano tabs

42 strings, 0 of them built with values, 174 words. Depends on: C.

Drawn on: Guitar, Piano, the door between room and page. First paint: app 36.

Files (strings; lines): `features/instrument-room/InstrumentRoomDoor.tsx` 11; 142, `pages/GuitarPage.tsx` 10; 1,380, `components/mobile/PianoMobileStage.tsx` 9; 512, `features/guitar/activities/learn-activities.ts` 6; 384, `pages/PianoPage.tsx` 3; 430. One or two each: `room-preference.ts`, `gp-import.ts`.

- 42 texts, a small part, and two tabs whole after it. Part C first gives the guitar's three modules French, Italian and Croatian.
- `learn-activities.ts` and `room-preference.ts`: check which of their words the app draws already.
- Tests: `guitar-mode-hud-dock`, `room-door-chips`, `piano-night-link`.

### Part 40: Tours A: the walk through the app

168 strings, 2 of them built with values, 2,197 words. Depends on: the parts whose buttons it names.

Drawn on: the guided tour of the app. First paint: app; load it with the tour.

Files (strings; lines): `stores/app-store.ts` (to line 1132) 168; 2,627.

- `stores/app-store.ts`, lines 1 to 1132 (`WALKTHROUGH_STEPS`): 168 texts, 2,197 words, in a store that every tab loads.
- First a commit that takes the steps out of the store into files of their own, loaded when a tour starts: the store has 2,627 lines, and every tab loads lighter by 394 texts (755 with the chapters of parts 42 and 43).
- A step names a button. Each name must be read from the button's own message, or it will differ from it in one language.
- `scripts/walk-tours.mjs` and `tour-selectors-exist.test.ts` walk every step.

### Part 41: Tours B: one tour for each page

226 strings, 2 of them built with values, 3,026 words. Depends on: 40.

Drawn on: the tours of the pages. First paint: app; load it with the tour.

Files (strings; lines): `stores/app-store.ts` (from line 1133) 226; 2,627.

- The rest of `app-store.ts`: 226 texts, 3,026 words.

### Part 42: Tours C: the walkthrough's chapters

237 strings, 1 of them built with values, 4,106 words. Depends on: the parts it speaks of.

Drawn on: the walkthrough window. First paint: app; load it with the window.

Files (strings; lines): `types/walkthrough.ts` 196; 1,116, `components/GuideSelection.tsx` 15; 286, `components/WalkthroughModal.tsx` 11; 413, `components/Walkthrough.tsx` 10; 753, `components/WalkthroughSelection.tsx` 5; 159.

- `types/walkthrough.ts` (196 texts, 3,970 words) with the four windows that show it. A file of types that holds a book: move the book out.
- `learn-voice-commands.test.ts` and `walkthrough-what-counts.test.ts` read it.

### Part 43: Tours D: the longer chapters, the coach

150 strings, 7 of them built with values, 808 words. Depends on: the parts it speaks of.

Drawn on: the walkthrough's longer chapters, the spotlight. First paint: app; load it with the window.

Files (strings; lines): `types/walkthrough-content-extended.ts` 116; 491, `features/tours/coach/showcase-stops.ts` 9; 151, `components/coach/CoachLayer.tsx` 8; 779, `features/tours/TourScreenHost.tsx` 4; 93, `components/coach/TourChip.tsx` 3; 156. One or two each: `ToneStop.tsx`, `hold-tone.ts`, `TourChipHost.tsx`, `Showcase.tsx`, `coach-tours.ts`, `startMixerTour.ts`.

- `walkthrough-content-extended.ts` (116), `components/coach` (15) and `features/tours` (19).

### Part 44: What search engines and link previews read, A: the first doors

116 strings, 0 of them built with values, 2,191 words. Depends on: A; the owner's decision 3; 33, 38.

Drawn on: the heads and the text under them of six pages: Voice Mirror and its three tests, Ear Quiz, Glass. First paint: none: written into the page at build time.

Files (strings; lines): `seo/entry-pages.ts` (six pages) 116; 957.

- `src/seo/entry-pages.ts`: title, description, preview, questions and answers. 116 texts, 2,191 words.
- `render-entry-page.ts:183` writes `<html lang="en">`. A page for each language needs `lang`, a canonical of its own, `hreflang` in both directions, `og:locale`, the sitemap and the ceilings of `assert-first-paint-budgets.mjs` by rule and not by name.
- The catalogs are read at build time in Node: no weight for a visitor.
- The pictures in link previews have English words painted in: they stay.

### Part 45: What search engines and link previews read, B: the rest

174 strings, 0 of them built with values, 3,139 words. Depends on: 44.

Drawn on: the other eleven doors, `index.html`, `404.html`. First paint: none.

Files (strings; lines): `seo/entry-pages.ts` (eleven pages) 174; 957.

- 174 texts, 3,139 words in `entry-pages.ts`; `index.html` about 250 words; `404.html` about 140, from `src/error-kit/`.
- Only for pages that are whole in the language. `delete-account.html` is a legal page and stays.
- The English diff reads TypeScript, not HTML: `index.html` needs a pin test of its own.

## 9. The Night rooms, at a glance

Only if the owner wants them (decision 4). Counted by file, without what they share with the parts above.

| Room | Files | Strings | Words | Would be, about |
| --- | ---: | ---: | ---: | --- |
| Karaoke Night's own | 11 | 188 | 876 | 1 part |
| what the Night rooms share (`features/play-along`) | 14 | 88 | 544 | with Karaoke Night |
| Piano Night | 14 | 421 | 2,086 | 2 parts |
| Drum Night | 37 | 1,036 | 5,017 | 4 to 5 parts |
| Guitar Night, with its libraries, the 3D stage and the session drummer | 113 | 2,071 | 10,286 | 8 to 9 parts |
| Glassworks (unlisted, no part) | 130 | 1,641 | 9,412 | 7 |

- **Karaoke Night is nearly the app's Karaoke**: about 1,170 of the 1,477 texts behind it are moved by parts 1 to 37.
  After them it is one part from whole. It could follow group 3 at once.
- To mend there: `.kn-account-chip` (`karaoke-night.css:228`) and `.loopControls output` (Guitar Night) ask for an ellipsis
  they never get; the website's sync card in `KaraokeRailPanels.tsx` (45 texts, 781 lines); Guitar Night's tuner
  (`GuitarNightTuner`, 72 texts); "NOW" in `GuitarNightMovingTab.tsx:323` and, painted on the 3D stage, in
  `Canvas2dTabRenderer.ts:602`; `guitar-3d.toPlayhead`, one name for the buttons A and B; the three traps of section 7.
- Drum Night and Voice Mirror are the two pages where weight decides. Drum Night's own 587 texts in the first paint need
  20 KB or more: a sheet or a panel must load later first.

## 10. Where each leftover goes

### What earlier parts left for the website

| What | Where it goes |
| --- | --- |
| since 31 Dec on main, not in the counts: the Room Hall card on Home (`src/features/onboarding/museum/HomeMuseumCard.tsx`, #1879, about a dozen texts and the names of the rooms) and the museum intro (`src/features/onboarding/museum/`, #1853), `skip-confirm.tsx` | 3 (Home) for the card; the intro and the skip question with First Light's part. Count both again before those parts start |
| the mixer and its panels (about 800) | 25, 26, 27 (the analysis, the lyrics) |
| the key pill beside its button | 25 (`KeyChip.tsx`) |
| `UvrPanel.tsx` | 22; `UvrGuide.tsx` 27 |
| "Open in Mixer" | 23 (`ShazamResults.tsx:180`) |
| Sing view's speech (`sing-demo.ts`, the small tours) | 19 |
| the website's sync card (`KaraokeRailPanels.tsx`) | Karaoke Night |
| `mic-errors.ts`, and `MixerCapsule.tsx` that tests it in English | 2, then 25 |
| the exercises' own sentence for a refused microphone | 9 |
| room pictures a phone does not list | 18 |
| the footer | 2 |
| a badge's tier in `ProfileView.tsx` | 5 |
| "Preparing notation…", "Drop MIDI to load as melody", the grades in `App.tsx` | 2; the grades in `practice-engine.ts` 19 |
| `saved-midi-songs-store.ts`, the audio engine's toasts | done: both read `app-notices.messages.ts`, in five languages |
| the danger zone and its questions | 16 |
| the website's account screens | 4 and 5 |
| `UserSurveyModal.tsx` | 7 |
| "Practise in MercuryPitch" | **stays.** It is the button at the foot of a lesson page (`features/lessons/kit/lesson-menu.ts:343`), and lessons stay English. The about 250 files are all those with the British "practise" in them: 220 under `src/`, most of them comments and lessons, 28 lesson pages. In the copy counted for the parts the script found none |
| Guitar Night's tuner, "NOW", the buttons found by name | Guitar Night |
| `showcase-stops.ts` 1, `VoiceHistoryPage.tsx` 30 | the traps of section 7 |
| the tour coach (17) | 43 |

### Small faults and small finds

| What | Where it goes |
| --- | --- |
| icons that shrink | B |
| ellipsis never given: `.sheetRow` | 25 |
| `.sessionMiniPill`, `.sessionTitle`, `.sessionItem` | 19 |
| `.badge` of the pitch analysis | 26 |
| `.process-filename-pill` | 23 |
| `.loopControls output`, `.kn-account-chip` | Guitar Night, Karaoke Night |
| `.lyricsBtn` (PitchTestingTab), `.saveStatus`, `.toolbarLabel` (Studio) | no part: Lab and Studio stay English. The first shows words of a singer, so a small fix may still be right |
| "Ready for the next level." at the tenth level | 12 |
| the level line sends a singer to "Accuracy Tier" in English | 15 |
| the em dash in `WeeklyLegendHero.tsx:419` | 3. There are 160 texts with an em dash in 63 files outside the Night rooms (question 2 for the lead) |
| "Failed to fetch" | 22 and 23 |
| `KaraokePlaylistOverlay.tsx` | 24 |
| `next-copy-fix.md`, section 5: "try the next level" at the last level | done in #1866 |
| the same: `first-note-merc.introEntry`, `leap-merc.someLanded` | 9 (recorded lines, on the owner's word) |
| section 6: the Desk, the Time drills, the bends, the two icons, tenths and words on Progress, the longest streak, `leagues.highest`, `beat-founder`, the tiles, the share card's switch | done in #1870 |
| the same: "Amazing Grace: Pure Control" | 34 |
| the same: `what-counts.comparedText`, "Not ranked" | 36, the owner's word first |
| the same: `guitar-3d.toPlayhead` | Guitar Night |
| the same: `ear-merc-lines.slipped` | no part: harmless in its quotes |
| the same: `karaoke-songs-cloud`, `karaoke-import-cloud.leftOut`, `karaoke-room-cloud.separating`, `instrument-rooms.too-big` | no part of the website's: the app alone draws them. They wait for the next small fix there |
| section 7: the Legend's list shines through its foot | the app's own screen: the same |

### Party games

The games worker (`/games`, `/G/*`, `/GH/*`) writes `lang="hr"` and starts every room in Croatian. English stands behind a
switch that only a test build shows (`GAMES_DEV_FEATURES`). It has two hand-made lists of words
(`i18n-hr.ts`, `i18n-en.ts`) and keeps its own choice; the website's layer is not in it. I found no link to it in the
website's pages. Karaoke Party (`/party`, `/tv`) is English, with a privacy page and terms of its own, and is named in
Settings (`PlaylistSyncDialog.tsx`, part 17). Neither has a part. The owner's decision 6.

### Before the page `app` speaks another language (written down 1 January)

- **The row at the top drops its names too early.** Beside the sign-in button the full menu shows names from a window of 1,911 px in English, 1,949 hr, 1,957 es, 2,006 it, 2,016 fr,
  2,078 de (`$S/lang-menus/lead/row-names.mjs`). On a screen of 1,920 px only English shows them. Advice: a tighter row before it gives the names up (16 elements: 3 px less on each side save
  about 96 px, 5 px about 160). It changes the English picture, so it is the owner's word (open-points.md, 19).
- The question "Leave {exercise} for the Exercises tour?" and `tourName()` are built from English words: one message for each tour, with parts 40 to 43 or before.
- A module without a catalog in a language keeps the whole page in English in that language: `$S/i18n/web/reach.mjs` lists what the page can draw.

## 11. Shared files each part touches

| File | Who |
| --- | --- |
| `docs/agent/INDEX.md` | every part regenerates it |
| `docs/agent/CONVENTIONS.md`, `MISTAKES.md` | a part that found something |
| `scripts/assert-first-paint-budgets.mjs` | 2, 14, 21, 33 (Voice Mirror); others only if a ceiling moves |
| `scripts/assert-drum-night-bundle.mjs` | 18, 32, if at all |
| `docs/agent/code-metrics.baseline.json` | when a file falls under a limit |
| `src/tests/visible-copy-em-dash.test.ts` | 3, 5, 7, 8, 24, 33: their new messages modules must be on its list or in its folders |
| `src/tests/dark-stage.test.ts` | 9, 13, 20, 25, 36: reads the sources for classes, must pass unchanged |
| `src/tests/launch-entry-seo.test.ts` | 3, 15, 33 |

Two parts at a time therefore meet only in the generated index. A module without translations carries no loaders, as
the Ear Quiz's does today: nothing is owed in five languages until its group is translated. Where a part adds a key to a module
that **has** translations, it brings all five.

## 12. Left out of every part

- **Studio, Lab, admin, lessons** (`learn/`, the kit): 1,517, 467, 1,273 and 2,756 texts.
- **The older Ear Lab bench**, 316 texts in 61 files: `EAR_LAB_WITH_MERC` is on in every build, so it is never drawn.
- **What's New's news** (58) and the changelog: news of past versions, in English. New ones could be written in five
  languages from a date on; question 3 for the lead.
- **Names and data** (492), **spoken commands** (530), **thrown errors** (949), consoles and support (28), the server's own
  words. The app maps known server errors to messages by their code; the website uses the same map where it uses the
  same code. I did not count which errors reach a visitor of the website only.
- **Legal pages, `delete-account.html`, `withdrawal-wording.ts`**, mails.
- **`about.mercurypitch.com`**: linked from many pages, not in this repository. A visitor who comes from there comes from an
  English page.
- **Glassworks**, unlisted.
- **Pictures with words in them**: link previews, screenshots.

## 13. Questions for the lead

1. **Group by group** (section 2): may the first doors go before Home and the menus? It changes the brief's order in one place:
   33 and 38 come right after 2 and 4.
2. **160 em dashes** in today's English. The move keeps them, a translator must not. One pull request that takes them
   out before the translations would be cheapest; it changes English, so the owner's word.
3. **What's New**: English for good, or new entries in five languages from a day on?
4. **The older twins of exercises** (long note, warm-up, call and response, mirror melody) beside the new rooms: if some
   are to go, up to 125 texts need no translation. Parts 10 to 12 should know first.
5. **`SettingsPanel.tsx`** in one split by tab with part 15, or words alone?
6. **Voice control's new line** ("say these in English") is new copy. Yours to write or the owner's to see?
7. **Voice Mirror's weight**: load the result's panels later (a change in behavior to test), or raise the four ceilings by
   about 15 KB?

## 14. How to count again

In `/tmp/claude-0/s/005646870485/scratchpad/i18n/web/`. The scripts read a copy of the sources in `tree/`, which I removed because
of its size (122 MB). To make it again:

```bash
W=/tmp/claude-0/s/005646870485/scratchpad/i18n/web; mkdir -p $W/tree
git -C /home/user/mercurypitch archive origin/main src packages workers apps/mercurypitch/src learn tools scripts ':!*.dev.vars*' | tar -x -C $W/tree
cd $W && node files.mjs && node pages.mjs     # files.tsv, strings.tsv, pages.tsv: ten seconds each
node parts.mjs                                 # every file in exactly one part; "in no part" must stay small
node parts.mjs --files 33                      # one part's files: texts, with values, words, lines, pages
node reach-parts.mjs; node firstpaint.mjs      # which page loads which part before its first paint
node docs-by-part.mjs mirror@                  # one page's texts by part
node union.mjs                                 # the groups of section 2
node tests-by-part.mjs; python3 e2e.py         # tests that read a source; browser tests by area
```
