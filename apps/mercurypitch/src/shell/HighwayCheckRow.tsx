// ============================================================
// HighwayCheckRow: the Developer screen's "Time the 3D highway"
// ============================================================
//
// The Guitar room will play on the web app's 3D highway, and nobody had read
// its frame rate off a phone. The row opens the screen that does
// (src/features/guitar-tab-3d/highway-check): a made-up tab of 14,000 notes, played three
// times in 30 seconds, and the numbers to copy. Edge to edge over the shell,
// as the room will be, so it is drawn at the size the room will have.
//
// A test build's alone: main.tsx registers it behind the console flag, which
// a store build folds away with the import. English only, like the rest of
// the Developer screen.

import type { JSX } from 'solid-js'
import { createSignal, lazy, Show, Suspense } from 'solid-js'
import { Portal } from 'solid-js/web'

const HighwayCheck = lazy(() =>
  import('@/features/guitar-tab-3d/highway-check/HighwayCheck').then(
    (module) => ({
      default: module.HighwayCheck,
    }),
  ),
)

export function HighwayCheckRow(): JSX.Element {
  const [open, setOpen] = createSignal(false)

  return (
    <>
      <button
        type="button"
        class="mp-dev__row"
        data-testid="dev-highway-check"
        onClick={() => setOpen(true)}
      >
        <span class="mp-dev__row-title">Time the 3D highway</span>
        <span class="mp-dev__row-sub">
          Frames a second over 14,000 made-up notes, with every effect and with
          fewer.
        </span>
      </button>
      <Show when={open()}>
        <Portal>
          <Suspense>
            <HighwayCheck onClose={() => setOpen(false)} />
          </Suspense>
        </Portal>
      </Show>
    </>
  )
}
