## Why

The third part of the Spanish: the Sing room, Settings, the account and More. With the first two parts, which are
merged, a singer can go from the welcome through every singing room to their account in Spanish.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **34 catalogs, 986 texts**: the Sing room with its takes and options, the microphone with its check and its latency,
  the bars and the melody library, Settings and all its screens, signing in and the account, song sync, More, the TV
  sheet, and blocking and reporting a singer. Each stands beside the English file it translates.
- **They were read a second time** against their English before this went up, and 33 corrections are in: a line that said
  something else on a second look, an unclear order of words, a text too long for its field. The glossary has the rules
  that would have caught them.

Walking these screens found four things that are not translations, each in a commit of its own:

- **Copy details writes English whatever the app's language.** Whoever answers a message reads it.
- **Start fresh has an answer of its own.** The alert's button is half of a narrow alert, and the row's words filled it
  from edge to edge in Spanish. The English is the same.
- **More's second line wraps on a phone narrower than 360 px.** It has 190 px there, which the English fits and a
  translation may not, and it ended in dots.
- **A notice's button takes a line of its own when the words beside it would keep less than 150 px.** On a 320 px phone
  "Open mic settings" left them 75 px, twelve lines of broken words. It is four lines now. The rooms on the website
  show their notices the same way.

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- `scripts/i18n-english-diff.mjs`: the static English held. "Start fresh" is written twice now, once for the row and
  once for the answer.
- The screens walked on a phone in both languages, 74 states at 390 px wide and 88 at 320, signed out and signed in
  against a stand-in for the server. Every text was compared with the English for being cut, covered or pushed off the
  screen. Not reached that way: the TV sheet, the sheet about a
  singer, the window that sends songs to another device, and a melody picked in the Sing room.

| Gate | Result |
| --- | --- |
| Tests of these screens, the shared parts and the language layer | 0, 663 tests |
| App tests | 0, 3,329 tests |
| The app's `pnpm check` (types, lint, format) | 0 |
| `pnpm run test:scripts` | 0 |

The native builds, each with its assert, run on this pull request.

## Left for later

- Words other parts own are still English on these screens: the plan rows, the rooms' names and descriptions in the
  room picker, the melodies' names, the marks under a new password.
- Decimals and dates that code writes still use the English form ("13.4 MB"). They move for every language in one
  change.
