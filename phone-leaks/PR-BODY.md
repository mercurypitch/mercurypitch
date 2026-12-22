## Why

Two of the website's own screens could still open in the app, over its rooms.

- **The run's result card.** The website has a setting for a card at the end of a run ("Run Complete!"). The setting belongs to the account, so a singer who switched it on in a browser also got the card on the phone, over the Sing room, with the website's scores and buttons. The Sing room already says how a take went, in a sheet of its own. The card at the end of a session hangs on the same setting and would have done the same.
- **The list of keys.** On an iPad with a keyboard, "?" opened the website's "Keyboard Shortcuts". It lists the two keys of voice control, which the app does not have.

## What changes

- The app draws none of the three. In `App.tsx` each is behind `IS_NATIVE_BUILD ? null : (...)`, so its code leaves the app's bundle too. Most of the lines there are indentation: the diff is short with whitespace hidden.
- "?" does nothing in the app and is left to the page, as the two V keys already are.
- `assert-bundle` checks that no app build carries the three.

The website is the same: both conditions are always false there.

## Proof

| Check | Result |
| --- | --- |
| Lint, typecheck, formatting, generated index | pass |
| Keyboard tests, and every root test that reads `App.tsx` | pass |
| App build with all contents, and its bundle checks | pass |

- The new keyboard test fails on main's `useKeyboardShortcuts.ts` and passes here.
- The new bundle check fails on a build of main's code and passes on this one.
- Tried in both builds at 390 x 844. With the setting on, a run on main ends under the "Run Complete!" card; here the Sing room stays as it is. "?" in the alley and in the Sing room opens the list on main and nothing here.

## Left for later

On the website, after a run with the card switched off (the default), the first Escape closes a result nobody sees. It was so before, and is a change to the website's keys alone.
