// ============================================================
// UpdateScreenRow: the Developer screen's "Show the update screen"
// ============================================================
//
// The update screen, seen without two tagged builds and a raised floor. The
// row asks the real check claiming iOS's version 0.0.0 (askAsVersionZero in
// update-check.ts), which only the dev server's probe refuses, so a tap walks
// the whole path: the header, Cloudflare's edge, the db-worker, CORS, the web
// view, the check and the screen. Like the real block, the screen it shows
// ends only when the app is closed. Any other answer shows no screen, and the
// row says what came back.
//
// A test build's alone: main.tsx registers it behind the console flag, which
// a store build folds away with the import. English only, like the rest of
// the Developer screen.

import type { JSX } from 'solid-js'
import { createSignal } from 'solid-js'
import type { FloorAnswer } from './update-check'
import { askAsVersionZero } from './update-check'

const DETAIL =
  'Asks the server as version 0.0.0. Close the app to leave the screen.'

/** What the row says after an answer that showed no screen. */
function answerLine(answer: FloorAnswer): string {
  switch (answer.kind) {
    case 'refused':
      return DETAIL
    case 'answered':
      return `The server answered ${answer.status}. Only the dev server refuses 0.0.0.`
    case 'no-answer':
      return 'The server did not answer.'
    case 'no-identity':
      return 'This build reads no app version, so it cannot ask.'
  }
}

export function UpdateScreenRow(): JSX.Element {
  const [said, setSaid] = createSignal(DETAIL)

  const ask = (): void => {
    void askAsVersionZero().then((answer) => {
      setSaid(answerLine(answer))
    })
  }

  return (
    <button
      type="button"
      class="mp-dev__row"
      data-testid="dev-update-screen"
      onClick={ask}
    >
      <span class="mp-dev__row-title">Show the update screen</span>
      <span class="mp-dev__row-sub">{said()}</span>
    </button>
  )
}
