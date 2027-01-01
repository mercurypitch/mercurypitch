// ── The note on what the microphone hears, in the phone app ──────────
//
// The app's rooms say it in their own places, and its Karaoke sings on the
// full-screen stage, where the mixer draws no pill. App.tsx and the mixer
// compile the website's note in, so a native build draws nothing of it.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

import { MicInsightHint } from './MicInsightHint'

afterEach(cleanup)

it('draws nothing in the app, though there is something to say', () => {
  const { container } = render(() => (
    <MicInsightHint message={() => 'The hint'} insight={() => 'mic-off'} />
  ))

  expect(container.innerHTML).toBe('')
  expect(document.body.textContent).toBe('')
})
