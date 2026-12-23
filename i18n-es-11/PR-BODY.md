## Why

The eleventh part of the Spanish: what two linked devices say to each other, the words the TV draws, the server's answers
and the account's own lines when a call fails, and the notice on the practice left on a device. The words of all five moved
to messages before; this is their translation.

Nobody sees it yet. The Language row stays hidden in the store build, and the store build and the website carry no
Spanish at all. It is on in the build that offers every content, for review.

## What changes

- **Ten catalogs, 126 messages**, each beside the English file it translates.
- **14 rows in the glossary** for words these lines use for the first time: a session that ended is `Tu sesión ha caducado`,
  our servers are `Mercury Pitch` where they do not answer, one line of the lyrics is `un verso`.
- **A device takes its article in Spanish** (`Conexión lista con el teléfono Android`), so its name may be 19 characters
  where it was 16. The sync chip's line gives the three back, and its 40 characters hold.
- **What stands on both devices names neither as "this one".** The English says "this device" in a few reasons that the
  other device shows too; the Spanish says `el dispositivo que envía` and `el que recibe`.
- **The note to support stays English in every language** (a commit of its own). A singer who signed in to an account made on
  another device can ask us to move the practice left behind, and the button opens the contact form with a note already
  written. That note came through the messages, so another language would have sent it in that language to whoever answers.
  The English is the same to the letter, and its test did not change.

## The lines on deletion and money

These are the ones to read first in every language.

| English | Spanish |
| --- | --- |
| Your refund for a cancelled credit pack is still in progress. You can delete your account once it has gone through. | El reembolso de un paquete de créditos cancelado sigue en curso. Podrás eliminar tu cuenta cuando se complete. |
| The confirmation email for your cancelled credit pack hasn't gone out yet. You can delete your account once it has. | Aún no ha salido el correo que confirma la cancelación de un paquete de créditos. Podrás eliminar tu cuenta después. |
| Account deletion temporarily unavailable | Ahora mismo no se puede eliminar la cuenta |
| Could not delete account ({status}) | No se ha podido eliminar la cuenta ({status}) |
| Nothing was deleted. Sign out and it is all back, exactly as it was. | No se ha eliminado nada. Cierra sesión y todo vuelve, tal como estaba. |

## How it was checked

- The catalog tests hold every translation to its English: the same messages, the same placeholders in every form, all
  the plural forms Spanish has, no text over its budget, none left in English, and no word the glossary bans.
- Two phones linked for real in the app, at 390 and at 320 px: a song sent and kept, both chips, a device with no room left
  that tells the other why, and one that leaves. Once with one phone in Spanish and the other in English: each reads its own.
- The TV's stage in six states, fed as a phone and as a tablet feed it.
- The account's failures at 390 and at 320 px against a stand-in server: 34 lines, from a wrong password to a deletion held
  for a refund. Then again against a server that sends no codes yet, where the app says its own line for the call.
- The notice on the practice left behind, at both widths.

Every picture was looked at. No line is cut, and none pushes a button off its screen.

| Gate | Result |
| --- | --- |
| The module map, `gen-agent-index.mjs --check` | up to date |
| The tests of the messages, the sync, the TV's stage, the stores, the account and its services | 1,656 tests pass |
| The app's catalog tests and its bundle scripts' tests | 3 files, 61 tests pass |
| Native build with all contents, and its asserts | pass |
| `pnpm pr:validate` | pass |

The typecheck, the lint, both test suites and the other builds run on this pull request.

## Left for later

- Numbers that code writes still use the English form: "1486.0 MB", "0.1 s".
- The notices, the crash screen and a few shared names are the last English in the app's rooms. They move next, and their
  Spanish follows.
