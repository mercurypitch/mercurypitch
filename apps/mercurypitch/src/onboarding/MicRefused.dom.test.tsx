// ============================================================
// A refused mic in the first run, on the phone: one wide Open Settings
// ============================================================
//
// Where the shell can open the app's own Settings (it registers
// openAppSettings on the phone), a refused mic has one way back that
// works: Open Settings, the one wide button. The app looks at the mic
// again by itself when it comes back in front, so there is no Try again
// beside it, and Continue without the mic stays the small way on under it.

import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { announceAppReturn } from '@/components/room-kit/app-leave'
import { MercView } from '@/components/room-kit/MercView'
import controls from '@/components/room-kit/RoomControls.module.css'
import { CaptureError } from '@/components/room-kit/useExerciseCapture'
import { setAppLocale } from '@/lib/i18n/locale'
import { untranslatedText } from '@/lib/i18n/testing'
import type * as MicSentinel from '@/lib/mic-sentinel'
import { registerShellApi } from '@/stores/native-shell-store'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { FirstNoteView, noteSays } from './FirstNoteView'
import styles from './NativeOnboarding.module.css'
import type { Stand } from './onboarding-capture.test-fixtures'
import { settle, stand, stubFrames } from './onboarding-capture.test-fixtures'
import { ONBOARDING_COPY } from './onboarding-copy'
import type { FirstNoteController } from './useFirstNote'
import { useFirstNote } from './useFirstNote'

vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: false,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    setStill: () => undefined,
    destroy: () => undefined,
  }),
}))

vi.mock('@/lib/mic-sentinel', async (importOriginal) => ({
  ...(await importOriginal<typeof MicSentinel>()),
  registerMicIndicator: () => () => undefined,
}))

let view: RenderedShell | null = null
let controller: FirstNoteController | null = null
let unregister: (() => void) | null = null

function show(s: Stand, onWithoutMic: () => void): void {
  const Harness = (): JSX.Element => {
    const note = useFirstNote({ capture: s.capture, still: () => false })
    controller = note
    return (
      <FirstNoteView
        controller={note}
        line={noteSays(note)}
        onRange={() => undefined}
        onSkip={() => undefined}
        onWithoutMic={onWithoutMic}
        skipped={false}
        merc={
          <MercView
            state={note.mercState}
            voice={note.mercVoice}
            testId="onboarding-merc"
          />
        }
      />
    )
  }
  view = renderShell(() => <Harness />)
}

const q = (id: string): HTMLElement | null =>
  view?.container.querySelector(`[data-testid="${id}"]`) ?? null

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
  })
  stubFrames()
  localStorage.clear()
  // The phone's shell: it can open this app's row in the system Settings.
  unregister = registerShellApi({
    pushSettings: () => undefined,
    openAppSettings: async () => Promise.resolve(true),
  })
})

afterEach(() => {
  view?.unmount()
  view = null
  controller = null
  unregister?.()
  unregister = null
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
})

describe('a refused mic in the first run, on the phone', () => {
  it('has one wide Open Settings, with Continue without the mic the small way on under it', async () => {
    const s = stand()
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    show(s, () => undefined)
    q('onboarding-mic')?.click()
    await settle()
    expect(controller?.state().phase).toBe('blocked')

    const settings = q('mic-open-settings')
    expect(settings?.className).toBe(controls.done)
    expect(q('onboarding-retry')).toBeNull()
    const onward = q('onboarding-without-mic')
    expect(onward?.textContent).toBe(ONBOARDING_COPY.withoutMic)
    expect(onward?.className).toBe(styles.secondary)
    // The wide button first, the small way on after it.
    expect(
      (settings?.compareDocumentPosition(onward as Node) ?? 0) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('looks at the mic again when the app comes back, and listens once it is allowed', async () => {
    const s = stand()
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    show(s, () => undefined)
    q('onboarding-mic')?.click()
    await settle()
    expect(s.calls.acquire).toBe(1)

    // The phone's own prompt brought the app back as the refusal landed:
    // nothing is asked again for it.
    announceAppReturn()
    expect(s.calls.acquire).toBe(1)

    // Allowed in Settings, then back in the app.
    q('mic-open-settings')?.click()
    s.answer = async () => Promise.resolve()
    announceAppReturn()
    expect(s.calls.acquire).toBe(2)
    await settle()

    expect(controller?.state().phase).toBe('listen')
    expect(q('mic-open-settings')).toBeNull()
  })

  it('says it is still off when the app comes back without it', async () => {
    const s = stand()
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    show(s, () => undefined)
    q('onboarding-mic')?.click()
    await settle()

    q('mic-open-settings')?.click()
    announceAppReturn()
    await settle()

    expect(controller?.state().phase).toBe('blocked')
    expect(q('onboarding-line')?.textContent).toBe(ONBOARDING_COPY.micStillOff)
    expect(q('mic-open-settings')).not.toBeNull()
  })

  it("says why in the layer's words, as the pseudo-language shows", async () => {
    setAppLocale('en-XA')
    const s = stand()
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    show(s, () => undefined)
    q('onboarding-mic')?.click()
    await settle()
    expect(controller?.state().phase).toBe('blocked')
    expect(q('onboarding-without-mic')?.textContent).toMatch(/^⟦.*⟧$/su)
    // Open Settings is the room kit's button (RoomControls.tsx), which says
    // its words through the layer too (room-kit.messages.ts).
    expect(q('mic-open-settings')?.textContent).toMatch(/^⟦.*⟧$/su)
    expect(untranslatedText(view?.container as HTMLElement)).toEqual([])
  })
})
