## Why

Two tests failed now and then on a machine that was running the whole suite, and passed alone. Both wait for something that comes only after a lazy import, and both waited one second for it:

- `GuitarNightScoreReplacement.test.tsx`: the room imports its score view when it first draws it.
- `SettingsNativeBilling.test.tsx`: the web's Settings import the pricing panel the same way.

Nothing in the app is wrong, and no assertion changes.

## What changes

- The Guitar Night file imports the score view once before its tests, with thirty seconds for it.
- The wait for the pricing panel has the budget that file already gives its other imports.

## How it was checked

Each of the two lazy modules was made 1.5 seconds slower in a working copy, and nothing else was touched:

| Run | Result |
|---|---|
| Before the change, slower modules | 2 failed, 7 passed: "Unable to find" the panel, and the score's heading |
| With the change, slower modules | 9 passed |
| With the change, no delay, three runs | 9 passed each time |
| On this branch, together with the typecheck, ESLint and prettier | 9 passed, all exit 0 |
