## Why

In the app's Manage songs, a failed song's **Retry** and an interrupted song's **Process again** ran the
web's own separation, round the Karaoke room's queue. That had four consequences:

- a second send could run beside the one the queue was making;
- with no songs left on the plan, the card said so in the web's words and offered no plans;
- the song had no row in the Karaoke room while it was separated;
- a song the server still kept was separated, and paid for, a second time.

Several lines the app shares with the web also named the web's things: sessions and a browser's storage
in the delete questions, Ctrl+V where a phone has no such keys, an upload and a browser where a song's
original or its replay is gone.

## What changes in the app

- The studio hands a card's retry to the room's queue. A song the queue never listed becomes a row of
  it, a song the server still keeps is collected for free, and with no songs left the room answers as
  it does for a new import.
- A song deleted in Manage songs while it is being sent stops being sent.
- While one song is separated, only that song's card is disabled. The queue takes the others in turn;
  running one at a time is the web's rule alone.
- A song is announced as ready only after its state has changed. Listed a moment too early, a song sent
  again was said to be ready at once.
- The shared lines say "song" and name the device in hand (phone, iPad or tablet): the delete questions
  and their notices, adding lyrics, songs separated elsewhere, a replay that cannot be made, and the two
  cards for a song whose original is still wanted or is gone.

## What changes on the web

Three failure notices said "session" for a song: they now read "Could not change the group.", "Could not
remove the song from its group." and "Could not update the group." Every other line of the web's, and how
its retry works, is as it was.

## Proof

- Six new tests of a retry in the queue fail on the code before the change, and pass now.
- The root: `pnpm check` exits 0 (no errors, the same 13 warnings as before), 390 component test files
  with 3,909 tests pass, and so do the script tests and the metrics check.
- The app: `pnpm check` exits 0, and its 312 test files with 3,247 tests pass.
- Two native builds with their bundle checks: the store's contents, and the store's contents without
  Mercury Pitch Cloud, which carries none of the new Cloud sentences.
- After the last small change, which trimmed one file and strengthened one test, the typecheck, the
  metrics check and the four test files it touches (83 tests) ran again.

## Left for later

- Deleting every song does not stop one the server is already separating, only a send still under way.
- The cards' heading "Available Stems" is shared with the web and stays until these screens move to the
  language layer.
