// ============================================================
// Back with a sheet up that the screen under it opened
// ============================================================
//
// The Level sheet over an exercise room, First note's songs, the studio's
// options, the Legend's ask before a ranked take: each screen owns its own,
// and the shell knows none of them by name. Back closes the topmost one and
// leaves the screen standing, as it does for the shell's own sheets.

import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Sheet } from '@/components/mobile/Sheet'
import { LevelControl } from '@/components/room-kit/LevelControl'
import { TAB_SINGING } from '@/features/tabs/constants'
import { setActiveTab } from '@/stores/ui-store'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'
import { moreOpen, openMore, pushed, pushScreen, resetRunShell, } from './run-shell-store'
import { performBack } from './shell-navigation'

// The app's own build: the trap hands Back to a dialog only there.
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))

const LINES = { learning: 'Wide', singer: 'Close', professional: 'Exact' }

const host = () => ({ canGoBack: true, back: vi.fn(), minimize: vi.fn() })

const dialogs = (): string[] =>
  [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].map(
    (dialog) => dialog.getAttribute('aria-label') ?? '',
  )

let view: RenderedShell | null = null

beforeEach(() => {
  setActiveTab(TAB_SINGING)
  resetRunShell()
})

afterEach(() => {
  view?.unmount()
  view = null
  resetRunShell()
})

describe('Back with a room’s own sheet up', () => {
  it('closes the sheet before it leaves the room under it', () => {
    pushScreen('long-note')
    view = renderShell(() => <LevelControl lines={LINES} testId="level" />)
    document.querySelector<HTMLElement>('[data-testid="level"]')?.click()
    expect(dialogs()).toEqual(['Level'])
    const back = host()

    const first = performBack(back)
    const roomAfterFirst = pushed()
    const sheetsAfterFirst = dialogs()
    const second = performBack(back)

    expect(first).toBe('room-overlay')
    expect(sheetsAfterFirst).toEqual([])
    expect(roomAfterFirst).toBe('long-note')
    expect(second).toBe('pushed')
    expect(pushed()).toBeNull()
  })

  it('closes a question over a sheet first, then the sheet', () => {
    pushScreen('karaoke-studio')
    const [sheet, setSheet] = createSignal(true)
    const [question, setQuestion] = createSignal(false)
    view = renderShell(() => (
      <>
        <Sheet
          isOpen={sheet()}
          close={() => setSheet(false)}
          ariaLabel="Options"
        >
          <button type="button">Row</button>
        </Sheet>
        <ConfirmDialog
          open={question()}
          title="Remove it?"
          message="It goes."
          confirmLabel="Remove"
          onConfirm={() => undefined}
          onCancel={() => setQuestion(false)}
        />
      </>
    ))
    setQuestion(true)

    performBack(host())
    const afterFirst = [question(), sheet()]
    performBack(host())

    expect(afterFirst).toEqual([false, true])
    expect(sheet()).toBe(false)
    expect(pushed()).toBe('karaoke-studio')
  })

  it('leaves the room once its sheet was closed another way', () => {
    pushScreen('echo')
    const [open, setOpen] = createSignal(true)
    const close = vi.fn(() => setOpen(false))
    view = renderShell(() => (
      <Sheet isOpen={open()} close={close} ariaLabel="Level">
        <button type="button">Row</button>
      </Sheet>
    ))
    setOpen(false)

    expect(performBack(host())).toBe('pushed')
    expect(close).not.toHaveBeenCalled()
  })

  it('leaves the room’s sheet alone while the shell’s own is up', () => {
    pushScreen('echo')
    const close = vi.fn()
    view = renderShell(() => (
      <Sheet isOpen={true} close={close} ariaLabel="Level">
        <button type="button">Row</button>
      </Sheet>
    ))
    openMore()

    expect(performBack(host())).toBe('sheet')
    expect(moreOpen()).toBe(false)
    expect(close).not.toHaveBeenCalled()
  })

  it('leaves a sheet alone that a pushed screen covers', () => {
    // The Ear Lab's station sheet open, then Settings pushed over the tab.
    const close = vi.fn()
    view = renderShell(() => (
      <Sheet isOpen={true} close={close} ariaLabel="Station">
        <button type="button">Row</button>
      </Sheet>
    ))
    pushScreen('settings')

    expect(performBack(host())).toBe('pushed')
    expect(pushed()).toBeNull()
    expect(close).not.toHaveBeenCalled()

    expect(performBack(host())).toBe('room-overlay')
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('closes a sheet over a tab, and does not go back through history', () => {
    const close = vi.fn()
    view = renderShell(() => (
      <Sheet isOpen={true} close={close} ariaLabel="Level">
        <button type="button">Row</button>
      </Sheet>
    ))
    const back = host()

    expect(performBack(back)).toBe('room-overlay')
    expect(close).toHaveBeenCalledTimes(1)
    expect(back.back).not.toHaveBeenCalled()
  })
})
