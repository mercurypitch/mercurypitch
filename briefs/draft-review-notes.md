# Brief: App Review notes for both stores (draft-review-notes)

## The job

Write the notes the owner pastes into the two stores' review forms for Mercury Pitch 1.0, so a
reviewer at Apple and at Google can sign in, find the paid feature, try it, and pass the app on the
first go. The owner's list line says: "How to sign in, where the password field is, a sample song to
import, what the subscription gives."

- Output: `/tmp/claude-0/s/005646870485/scratchpad/drafts/review-notes.md`.
- Stores and fields:
  - App Store Connect, App Review Information: "Sign-in required" with its user name and password
    fields (the owner types those, never you), and "Notes" (check Apple's limit; 4000 characters as
    far as we know).
  - Google Play Console, App content, App access: "All or some functionality is restricted", with
    one or more instruction sets (name, user name, password, any other information). Check Play's
    current field names and limits from Google's help pages if you can reach them; say which you
    could not check.
- The notes are in English only.

You work alone and read-only. Do not commit, push, open a pull request, or post on GitHub. Do not
open or grep `.env` files or `.dev.vars` (exclude them in every `git grep`:
`-- ':!*.env*' ':!**/.dev.vars*'`). Never call a production server. Network: only Apple's and
Google's own developer help pages, and only to check field names and limits.

## Read the code at origin/main, without a checkout

The main checkout at `/home/user/mercurypitch` is on an old branch. Read main through git:
`git -C /home/user/mercurypitch show origin/main:<path>`, `git -C /home/user/mercurypitch grep -n
<pattern> origin/main -- <paths>`, `git -C ... ls-tree -r --name-only origin/main -- <dir>`. Start
with `docs/agent/INDEX.md` (a module map). Do not run pnpm anywhere. The native app is the Capacitor
shell in `apps/mercurypitch`, which reuses the root `src/`; build flags live in
`src/lib/native-build.ts` (`IS_NATIVE_BUILD`; `KARAOKE_IMPORT` means the build carries Mercury Pitch
Cloud). The 1.0 store builds carry Cloud (the owner's call: "With Cloud, no gate").

## What the notes must cover (find each in the code and cite file:line in section 4)

1. Sign-in. Apple's reviewer uses a test account the owner makes on the website with an email and a
   password (list line `rev-account`). Say exactly where in the app a person signs in with an email
   and a password: the screen, the row or button, and whether the password field shows at once or
   after a tap. Also say that Sign in with Apple and Google sign-in exist, and that most of the app
   works without an account (guest).
2. Play's review access. The app has a review code field for Play only (list line `rev-play-code`:
   "Karaoke settings, the review access field. Android only. Pass when it grants access to Cloud").
   Find the field and say how a reviewer reaches it and what it grants. The code itself goes in the
   form, never in the notes: write `[REVIEW CODE: the owner adds it in the form]`.
3. What Mercury Pitch Cloud gives, how much, and for how long (read the offer and paywall copy and
   the subscription code; the list says monthly at 4.99). How to subscribe, how to restore, and where
   to manage or cancel it.
4. A sample song to import. Cloud's import takes a song file from the phone. Say which formats and
   lengths the app takes (find the limits), and propose how a reviewer gets a file: a short,
   license-clear audio file the owner can host or attach. If nothing suitable exists in the repo, say
   so and mark it `[OWNER: ...]`. The three bundled example songs show what a separated song looks
   like without importing; say where they are.
5. What a reviewer could trip on, with the one-line answer for each: the microphone permission and
   why the app needs it; audio that keeps playing in the background, if the app does that; account
   deletion inside the app (where); the report sheet and how reports are handled, if users can post
   anything others see; anything that needs a second device, a network, or a long wait (a separation
   job's time); the version floor (an old build is refused); anything the iPhone and the Android build
   do differently.
6. Do not claim anything the code does not show. Where you are unsure, say so in section 1.

## The shape of the file

1. For the owner: what to fill in and where, the open points (`[OWNER: ...]`), and anything you could
   not verify.
2. App Store: the Notes text, ready to paste, with its character count; what goes in the user name
   and password fields (described, no values).
3. Google Play: each App access instruction set, ready to paste, with counts.
4. Claims table: every sentence in sections 2 and 3, with the file:line it rests on.

## Copy rules (the product voice)

Plain, short sentences a reviewer can follow step by step. No em dashes or en dashes in the paste-ready
text. US spelling. Never use "calm" or its forms. No filler (seamless, unlock, journey, powerful,
crucial). Never say the app uses AI. Names: "Mercury Pitch" (the app), "Mercury Pitch Cloud" (the
subscription), "Mercury Sing" (find a song by singing it). Use the app's own on-screen words for every
button and screen, exactly as the code renders them. No passwords, codes, release dates, internal plan
paths, people's names or email addresses anywhere.

For consistency, read the approved listing `/tmp/claude-0/s/005646870485/scratchpad/drafts/listing-en.md`
and the privacy answers `/tmp/claude-0/s/005646870485/scratchpad/drafts/privacy.md`, and do not
contradict them.

When done, reply with: the output path, the two counts, the open points, and anything you could not
check.
