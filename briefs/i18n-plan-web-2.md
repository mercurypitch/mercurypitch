# Addendum of 31 December to the planner's brief for the website (read `i18n-plan-web.md` first)

## What changed since 24 December

- The app is translated into Spanish, German, French, Italian and Croatian: every surface a store build carries (222) has its catalog on main.
  Main is `6a6f89c03`. The website still ships `['en']`. `/home/user/wt/base` is a week old (011af8ec3): read today's code with
  `git show origin/main:<path>` and `git grep … origin/main -- …`, or in `/home/user/wt/six` (a checkout of today's main with all six
  languages switched on, read-only for you like every folder under `/home/user/wt/`).
- `docs/agent/CONVENTIONS.md` section 9 on main is the rule now (a new key needs all five languages in the same pull request).
- `scripts/i18n-english-diff.mjs` compares the English before and after a move. It cannot follow every case yet; nobody edits it until the owner
  says so. Name the parts where it will need that.
- Other sessions work on the website: open pull requests #1853 (animated museum welcome screen), #1855 (auth flow), #1854 (worker
  observability). Read their file lists (`gh api repos/mercurypitch/mercurypitch/pulls/<n>/files?per_page=100 --jq '.[].filename'`) and order the
  parts so that ours do not run into them.
- The party games have languages of their own since December (`workers/games-worker/src/i18n-*.ts`): say how a visitor meets them and whether
  the website's language and theirs should agree.

## What I want besides the parts

1. **What stands already.** Many surfaces the website draws are shared with the app and translated. For every entry of the website (page or
   app) say, in one table: how many strings it draws, how many of them are messages with all five languages, how many are still in the code. So we
   see which pages would be whole with little work and which are far off. Count with a script; keep the script in
   `/tmp/claude-0/s/005646870485/scratchpad/i18n/web/`.
2. **Two ways to go, side by side**, with their numbers: move the English first and translate afterwards, or move and translate a part into all
   five languages in one pull request. Recommend one. For scale: one part of the app held about 1,000 to 1,500 texts per language and was one pull
   request per language; its writer worked two to three hours and a second reader one to two.
3. **What could be released first**: a small set of pages that a visitor meets first and that would be whole in all languages, so that the website does
   not have to wait for its last page. Say what a visitor sees when a page is not translated yet.
4. **What the owner has to decide**, at most six questions, each with your recommendation and what it changes. Money, legal pages, the
   addresses of translated pages (`/es/…`, a parameter, or the browser's language alone) and search engines are theirs.
5. **Small finds that wait for the website's phase**: `/tmp/claude-0/s/005646870485/scratchpad/drafts/next-copy-fix.md` (sections 5 and 6), and these:
   the website's "Sing in time" says "Ready for the next level." at its tenth level (`src/features/exercises/sing-in-time/in-time-words.ts:163`);
   the level line sends a singer to a heading that is still English (`SettingsPanel.tsx:730`); `WeeklyLegendHero.tsx:419` has an em dash; the
   website's song separation shows "Failed to fetch"; `KaraokePlaylistOverlay.tsx` is fixed English. Give each to a part.

## Your file and your last message

Your file stays `/tmp/claude-0/s/005646870485/scratchpad/i18n/web-parts.md`. Begin it with half a page in plain words that the owner can read without
the rest: what a visitor would see, how much it is, what could come first, what they decide. Your last message to me: at most 40 lines.

Rules as in the brief: read-only but for your file and the folder named above; no pnpm; no agents of your own; no em or en dashes, no emojis; never open
`.env*` or `.dev.vars`; nothing goes to GitHub; scripts of yours finish in about a minute. If a permission is denied, say so and go on without it.
