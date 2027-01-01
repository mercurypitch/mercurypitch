// ============================================================
// Which build am I in
// ============================================================
//
// The one place `__NATIVE_BUILD__` is read. Both Vite configs define it, so
// this constant-folds to a literal `true` or `false` before Rollup runs —
// which is the point: a branch guarded by it is dead code in one of the two
// builds and is eliminated outright, taking whatever it imports with it. A
// runtime flag would only hide the UI; this removes it from the bundle.
//
// Under vitest it is neither: `vitest.config.ts` has no `define` block, so the
// identifier survives and reading it bare would be a ReferenceError. The
// `typeof` guard is what makes the module safe to import from a test, and it
// is the same idiom `src/lib/defaults.ts` uses for `__COMMIT_SHA__`.

// Declared here as well as in src/vite-env.d.ts: the db worker type-checks
// this module through the background catalogue (workers/db-worker perks.ts),
// and its program has no Vite globals. Ambient, so it emits nothing.
declare const __NATIVE_BUILD__: boolean | undefined
declare const __UVR_ORIGIN__: string | undefined
// One per row of apps/mercurypitch/store-contents.mjs, which decides what a
// native build carries; the native config compiles each in as its own define.
declare const __KARAOKE_IMPORT__: boolean | undefined
declare const __PREMIUM_EXERCISES__: boolean | undefined
declare const __NATIVE_ONBOARDING__: boolean | undefined
declare const __EAR_LAB_WITH_MERC__: boolean | undefined
declare const __NATIVE_PROGRESS__: boolean | undefined
declare const __PIANO_GUITAR__: boolean | undefined
declare const __NATIVE_LEAGUES__: boolean | undefined
declare const __LEGEND_PORTRAITS__: boolean | undefined
declare const __NATIVE_COMMUNITY__: boolean | undefined
declare const __PARTY_HOST__: boolean | undefined

/** True only inside the `apps/mercurypitch` bundle. False on the web, and
 *  false under vitest — where a test that needs the other answer mocks
 *  `@/lib/native-build`. */
export const IS_NATIVE_BUILD: boolean =
  typeof __NATIVE_BUILD__ !== 'undefined' && __NATIVE_BUILD__

/**
 * Whether this build may offer a way to spend money — credit packs, the
 * supporter tiers, a donation link, or a button that only leads to one.
 *
 * Read this, not `IS_NATIVE_BUILD`, wherever the question is about money.
 * The two give the same answer today for different reasons, and only one of
 * them changes: when in-app purchase lands, credits become buyable inside
 * the store binary and exactly this constant flips. A call site that asked
 * "am I native?" would then have to be found and re-read one by one.
 *
 * A build that answers false must not merely hide the purchase: it must
 * not carry the link, the price, or the words either. App Store guideline
 * 3.1.1 and Play's billing policy are read against the binary.
 */
export const CAN_TAKE_PAYMENT: boolean = !IS_NATIVE_BUILD

/**
 * Whether this build has Hear Yourself, the page that plays the takes a
 * singer kept. The website has it; the app has no way in to it yet. A take
 * kept there could only be cleared again (Settings, Storage), so the app's
 * Karaoke records none and its score card offers none
 * (use-karaoke-voice-capture-controller.ts). Read this, not
 * `IS_NATIVE_BUILD`, wherever a take is offered to Hear Yourself: when the
 * app gets a page for them, this constant is what changes.
 */
export const HEAR_YOURSELF: boolean = !IS_NATIVE_BUILD

/**
 * Whether the Karaoke room offers to import a singer's own songs, which the
 * server separates (plan S8, Stage 2), and with them Mercury Pitch Cloud,
 * the subscription that pays for them: its offer, its price, its Settings
 * group. Cloud's row of the table (apps/mercurypitch/store-contents.mjs), on
 * in the store build since the owner's 1.0 (11 Dec 2026), and one row on
 * purpose: if 1.0 has to ship without Cloud, that row turns off. Never on
 * the web, which has its own upload. Compiled in or out like
 * `IS_NATIVE_BUILD`, so a build without it carries none of it
 * (assert-bundle.mjs STAGE 2).
 */
export const KARAOKE_IMPORT: boolean =
  IS_NATIVE_BUILD &&
  typeof __KARAOKE_IMPORT__ !== 'undefined' &&
  __KARAOKE_IMPORT__

/**
 * Whether this build carries the premium exercises: the Sing room's rooms
 * (Long note first) and the Warm-up. Their row of the table, on in the store
 * build since the owner's 1.0, where the free taste gate holds them back for
 * a singer without Cloud (`PREMIUM_GATE`). Folded like `KARAOKE_IMPORT`, so a
 * build without them carries none of their code (assert-bundle.mjs STAGE 2).
 */
export const PREMIUM_EXERCISES: boolean =
  IS_NATIVE_BUILD &&
  typeof __PREMIUM_EXERCISES__ !== 'undefined' &&
  __PREMIUM_EXERCISES__

/**
 * Whether this build opens the exercise rooms from the web's Exercises tab:
 * Long note, Echo and the others, with Merc and his voice, free. On in the
 * web build alone (owner, 15 Nov 2026: the web's exercises are to be as good
 * as the native app's, with nothing held back for it). The native app opens
 * the rooms its own way, from the Sing screen, behind `PREMIUM_EXERCISES`;
 * this constant folds to false there, and the web's way in goes with it, so
 * a native build carries none of it (web-rooms-fold.test.ts). False under
 * vitest, like the constants above: a test that needs the web's answer mocks
 * this module.
 */
export const WEB_ROOMS: boolean =
  typeof __NATIVE_BUILD__ !== 'undefined' && !__NATIVE_BUILD__

/**
 * Whether the premium rooms hold back once their free taste is used: so
 * many finished runs each (src/lib/free-taste.ts), then the Cloud offer in
 * the room's place, for a singer without the subscription. On wherever the
 * rooms and Cloud both are (the owner's free taste as built: one run in five
 * rooms, three in the four Ear rooms, then Cloud). Without Cloud there is
 * nothing to offer, so the rooms open to everyone, which is the owner's rule
 * for a 1.0 without Cloud. A build with the Developer screen can open every
 * room anyway (src/stores/free-taste-store.ts), which leaves this alone.
 */
export const PREMIUM_GATE: boolean = PREMIUM_EXERCISES && KARAOKE_IMPORT

/**
 * Whether this build carries the native app's own onboarding (plans S7 and
 * S7b): Merc, the first note and what follows it, from the first Sing door
 * of a new install, and the Cloud offer it ends on where Cloud is. Its row of
 * the table, on in the store build since the owner's 1.0. Folded like
 * `KARAOKE_IMPORT`, so a build without it carries none of it
 * (assert-bundle.mjs STAGE 2).
 */
export const NATIVE_ONBOARDING: boolean =
  IS_NATIVE_BUILD &&
  typeof __NATIVE_ONBOARDING__ !== 'undefined' &&
  __NATIVE_ONBOARDING__

/**
 * Whether this build carries the Ear Lab with Merc: the Ear Lab tab with
 * Merc (the room, the glass, Today and the six stations) and the drill room
 * every one of the nineteen instruments runs in, Merc at its console. It is
 * a new face on the same drills: their engines, their honesty rules and
 * their words are the old bench's. On in the web build since the owner's
 * decision of 15 Nov 2026 (the web's exercises as good as the native app's,
 * with nothing held back for it; docs/plans/web-rooms.md), and in a native
 * build its row of the table, on in the store build since the owner's 1.0.
 * Folded like `KARAOKE_IMPORT` and `WEB_ROOMS`, so a build without it
 * carries none of it (assert-bundle.mjs STAGE 2): the room and the tab are
 * one lazy chunk behind this constant (stage-switch.tsx, EarLabPage.tsx).
 */
export const EAR_LAB_WITH_MERC: boolean =
  (IS_NATIVE_BUILD &&
    typeof __EAR_LAB_WITH_MERC__ !== 'undefined' &&
    __EAR_LAB_WITH_MERC__) ||
  WEB_ROOMS

/**
 * Whether this build has the Piano and Guitar rooms. True on the web and in
 * the suite, and in a native build its row of the table
 * (apps/mercurypitch/store-contents.mjs), off in the store build until both
 * have a design of their own there. Off, neither tab exists
 * (`isTabAvailable` in src/features/tabs/constants.ts): their doors are
 * scenery, More lists neither, an address of either goes Home, and App.tsx
 * folds both pages out (assert-bundle.mjs STAGE 2). Like `NATIVE_LEAGUES`,
 * it reads its define only in a native build, so the web build folds it to
 * a literal.
 */
export const PIANO_GUITAR: boolean =
  !IS_NATIVE_BUILD ||
  typeof __PIANO_GUITAR__ === 'undefined' ||
  __PIANO_GUITAR__

/**
 * Whether this build carries Leagues and the weekly challenge on the phone
 * (docs/plans/native-more-and-community.md, slices 2 and 3): the More
 * sheet's Together group, the Leagues screen, the Legend room and the
 * league and Legend the group's rows name. In the store build since the
 * owner's go (3 Nov 2026: "as for leagues sure if we have things ready it
 * can go in"). Its row of the table in a native build (true where one does
 * not define it), and true on the web and in the suite, as it was before
 * the table. Like the switches around it, it reads its define only in a
 * native build, so the web build folds it to a literal: a read of a define
 * the web never makes would stay in every page that imports this module
 * (native-build-fold.test.ts). The screens are lazy chunks behind it
 * (NativeShell.tsx), so a build that never opens them never loads them.
 */
export const NATIVE_LEAGUES: boolean =
  !IS_NATIVE_BUILD ||
  typeof __NATIVE_LEAGUES__ === 'undefined' ||
  __NATIVE_LEAGUES__

/**
 * Whether the singers' portraits are in the app: the pictures under
 * public/legends/, drawn wherever a voice twin is shown. On in the web build
 * and, by its row of the table, in every native build. A native build with
 * the row off has none of the files (apps/mercurypitch/native-assets.mjs) and
 * asks for none: `legendTierSrc` (LegendCaricature.tsx), the one way from a
 * singer to a picture, answers nothing, and each singer is drawn as a
 * constellation.
 */
export const LEGEND_PORTRAITS: boolean =
  !IS_NATIVE_BUILD ||
  typeof __LEGEND_PORTRAITS__ === 'undefined' ||
  __LEGEND_PORTRAITS__

/**
 * Whether this build carries Community on the phone
 * (docs/plans/native-more-and-community.md, slice 4c): the More sheet's
 * Community row, the screens it pushes (what other singers shared, the
 * singer's own profile, a shared result) and the line the row says. A
 * switch of its own, because its store gate is the moderation work, not a
 * product call: never flipped before report, block, the name filter and
 * the contact line are live (App Store guideline 1.2). Its row of the table
 * is off in the store build, so every build carries none of it but one that
 * asks for all the contents (MERCURYPITCH_CONTENTS=all). Folded like
 * `KARAOKE_IMPORT` (assert-bundle.mjs STAGE 2): the screens are lazy chunks
 * behind this constant (NativeShell.tsx), and the store the row reads is
 * free of side effects in the native config.
 */
export const NATIVE_COMMUNITY: boolean =
  IS_NATIVE_BUILD &&
  typeof __NATIVE_COMMUNITY__ !== 'undefined' &&
  __NATIVE_COMMUNITY__

/**
 * Whether this build can join a karaoke party on a TV and run it
 * (apps/mercurypitch/src/shell/party): the row in the Karaoke room's
 * options and the screen it pushes. Its row of the table is off in the store
 * build. Folded like `KARAOKE_IMPORT` (assert-bundle.mjs STAGE 2): the screen
 * is a lazy chunk behind this constant (NativeShell.tsx), and the row's words
 * come with it through the shell's API, so the room carries none of them.
 */
export const PARTY_HOST: boolean =
  IS_NATIVE_BUILD && typeof __PARTY_HOST__ !== 'undefined' && __PARTY_HOST__

/**
 * Whether this build draws the Progress tab as the native app's own page
 * (apps/mercurypitch/src/shell/progress): the same record as the web's
 * page (useProgressRecord, progress-view-model.ts), in the native rooms'
 * cards, sheets and icons. Its row of the table, on in the store build
 * since the owner's 1.0; a build without it keeps the web page under the
 * shell. Folded like `KARAOKE_IMPORT`, so a build without it carries none
 * of it (assert-bundle.mjs STAGE 2): the page is a lazy chunk the shell
 * lends the app through the bridge (NativeShell.tsx, App.tsx), and a build
 * with it carries no chunk of the web page.
 */
export const NATIVE_PROGRESS: boolean =
  IS_NATIVE_BUILD &&
  typeof __NATIVE_PROGRESS__ !== 'undefined' &&
  __NATIVE_PROGRESS__

/**
 * The origin `/api/uvr/*` is asked on. Empty on the web, whose page is on
 * the worker that serves it. A native page is on capacitor://localhost, so
 * a native build names the web host that goes with its db-worker. The
 * karaoke party is on that host as well (shell/party/party-address.ts).
 */
export const UVR_ORIGIN: string =
  IS_NATIVE_BUILD && typeof __UVR_ORIGIN__ === 'string' ? __UVR_ORIGIN__ : ''
