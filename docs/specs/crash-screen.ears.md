# The Crash Screen: EARS Requirements

What the app shows when it has met an error it cannot go on from: a card
over everything, with the error for support, the log, and three ways out.
Whoever reads it was singing a moment ago, so it must be readable whole on
the smallest phone, and nothing on it may cost them their record by one
slip of a finger.

**Source:** `src/components/CrashModal.tsx`,
`src/components/CrashModal.module.css`, `src/components/crash.messages.ts`,
`src/lib/clear-settings.ts`, `src/lib/unregister-workers.ts`
**Tests:** `src/components/__tests__/CrashModal.test.tsx`,
`src/components/__tests__/crash-english.test.tsx`,
`src/components/__tests__/crash-screen.css.test.ts`

EARS keywords: **WHEN** (event), **WHILE** (state), **IF/THEN** (unwanted
behavior), **WHERE** (optional feature), otherwise ubiquitous ("shall").

## REQ-CRASH-001: The whole card can be reached

**WHILE** the card is taller than the screen, which it is on a phone with
its log open, the system shall let it scroll from its heading to its last
button. **IF** it were centered as it is while it fits, **THEN** its heading
would stand over the edge of the screen, where no scrolling reaches.
_Tests:_ `crash-screen.css`.

## REQ-CRASH-002: Copy works without a clipboard

**WHERE** the browser offers no clipboard, as on an insecure origin or in
an old WebView, Copy shall hand over the error by the browser's older way,
and say that it could not where that is refused too.
_Tests:_ `CrashModal`: "Copy without a clipboard".

## REQ-CRASH-003: The reset asks first

**WHEN** a person presses Reset App Data, the system shall clear nothing and
ask: one line that says what goes and what stays, over Cancel, which has the
focus, and Reset App Data once more. **WHEN** they press Cancel, the card
shall be as it was. The question is a part of the card, because the app's
own dialog lies under it. The line shall name each kind of thing a singer
made or earned that the reset takes, in every language; on the phone, only
what the app there has. **WHILE** somebody is signed in to an account, it
shall also say that what the account keeps comes back, and that the settings
(REQ-CRASH-004) and the melodies, which are never sent there, do not.
_Tests:_ `CrashModal`: "the question before the crash card clears
anything"; `crash-english`: "asks before it clears the app, and says what
goes and what stays"; `src/tests/reset-question.test.tsx`.

## REQ-CRASH-004: The reset keeps who the singer is

**WHEN** the reset is confirmed, the system shall remove every key of
localStorage but the device's identity and its sign-in (`mp:*`), and
sessionStorage, the caches and the service worker with them, and then load
the app anew. **WHILE** somebody is signed in, it shall leave a mark, so that
the account brings back no setting from before the reset (REQ-SET-023), for
one of them may be what crashed the app. **IF** the identity went too, **THEN** the songs in the
database would stay on the device under an owner nobody can be again. **IF**
a step fails, the system shall load the app anew all the same.
_Tests:_ `CrashModal`: "keeps who the singer is, and clears the rest",
"still reloads when the teardown itself fails";
`src/tests/settings-after-reset.test.ts`.

## REQ-CRASH-005: Starting again never waits for an install

**WHEN** a person presses Reload or confirms the reset **WHILE** the browser
is still installing a service worker, the system shall load the app anew
within two seconds. The browser lets a worker go only once its install is
over: on a slow line the reset cleared everything and then stood there until
the download was done. **IF** the worker cannot go yet, **THEN** Reload shall
take the page that the active worker would answer with out of the cache, so
that it asks the origin instead of serving the build that has just crashed.
That counts on a first visit too, where the worker is active and does not
control the page yet. Everything else stays in the cache: the build coming
in keeps its offline copy, and another tab the files it has yet to load. The
restart after a missing file (`src/lib/chunk-load-recovery.ts`) and the card
"A new version of Mercury Pitch is ready"
(`src/components/StaleBuildRecovery.tsx`) go the same way. The factory reset
in Settings waits no longer either; it empties every cache, as the reset here
does.
_Tests:_ `CrashModal`: "starts again while the browser is still installing a
worker"; `src/lib/unregister-workers.test.ts`;
`src/lib/pwa-service-worker.test.ts`: "takes the old page out of the cache,
so the origin answers", "does so in the session that installed the worker,
too", "leaves the build coming in its page where that one is running",
"leaves the cache alone during the very first install";
`src/tests/reset-app-data.test.ts`: "finishes while the browser is still
installing a worker".
