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
import { useFocusTrap } from '@/lib/use-focus-trap'
import type { NativeRunControls } from '@/stores/native-shell-store'
import { registerRunControls } from '@/stores/native-shell-store'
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

const roomControls = (own: Partial<NativeRunControls>): NativeRunControls => ({
  tab: TAB_SINGING,
  roomLabel: 'Studio',
  isPlaying: () => false,
  isPaused: () => false,
  pause: vi.fn(),
  resume: vi.fn(),
  stop: vi.fn(),
  park: vi.fn(),
  ...own,
})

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
    const open = (): boolean[] => [question(), sheet()]

    performBack(host())
    const afterFirst = open()
    performBack(host())

    expect(afterFirst).toEqual([false, true])
    expect(open()).toEqual([false, false])
    expect(pushed()).toBe('karaoke-studio')
  })

  it('closes the question over a room’s own list before the list', () => {
    // Karaoke's songs, with "Delete this song?" over them: the room answers
    // for its list itself, and was asked before the dialog on top.
    const [list, setList] = createSignal(true)
    const [question, setQuestion] = createSignal(false)
    const release = registerRunControls(
      roomControls({
        closeRoomOverlay: () => {
          const had = list()
          setList(false)
          return had
        },
      }),
    )
    view = renderShell(() => (
      <ConfirmDialog
        open={question()}
        title="Delete this song?"
        message="It goes."
        confirmLabel="Delete"
        onConfirm={() => undefined}
        onCancel={() => setQuestion(false)}
      />
    ))
    setQuestion(true)
    const open = (): boolean[] => [question(), list()]

    performBack(host())
    const afterFirst = open()
    performBack(host())
    release()

    expect(afterFirst).toEqual([false, true])
    expect(open()).toEqual([false, false])
  })

  it('asks the room before a card that came up under its sheet', () => {
    // Karaoke's result card, at the end of a song with the song list open.
    // It opened last, and stands under the list: only the room knows that.
    const [card, setCard] = createSignal(false)
    const closeRoomOverlay = vi.fn(() => true)
    const release = registerRunControls(roomControls({ closeRoomOverlay }))
    view = renderShell(() => (
      <Sheet isOpen={card()} close={() => setCard(false)} ariaLabel="Result">
        <button type="button">Done</button>
      </Sheet>
    ))
    setCard(true)

    performBack(host())
    release()

    expect(closeRoomOverlay).toHaveBeenCalledTimes(1)
    expect(dialogs()).toEqual(['Result'])
  })

  it('closes a question before a card that came up while it stood', () => {
    // The song ends while "Delete this song?" stands over the list: the
    // result card opened last, and is under both.
    const order: string[] = []
    const [question, setQuestion] = createSignal(false)
    const [card, setCard] = createSignal(false)
    const closeRoomOverlay = vi.fn(() => {
      order.push('list')
      return true
    })
    const release = registerRunControls(roomControls({ closeRoomOverlay }))
    view = renderShell(() => (
      <>
        <ConfirmDialog
          open={question()}
          title="Delete this song?"
          message="It goes."
          confirmLabel="Delete"
          onConfirm={() => undefined}
          onCancel={() => {
            order.push('question')
            setQuestion(false)
          }}
        />
        <Sheet isOpen={card()} close={() => setCard(false)} ariaLabel="Result">
          <button type="button">Done</button>
        </Sheet>
      </>
    ))
    setQuestion(true)
    setCard(true)

    performBack(host())
    performBack(host())
    release()

    expect(order).toEqual(['question', 'list'])
    expect(card()).toBe(true)
  })

  it('leaves a question alone while a sheet of the shell’s is over it', () => {
    const [question, setQuestion] = createSignal(true)
    view = renderShell(() => (
      <ConfirmDialog
        open={question()}
        title="Delete this song?"
        message="It goes."
        confirmLabel="Delete"
        onConfirm={() => undefined}
        onCancel={() => setQuestion(false)}
      />
    ))
    openMore()

    expect(performBack(host())).toBe('sheet')
    expect(moreOpen()).toBe(false)
    expect(question()).toBe(true)
  })

  it('leaves the screen where a dialog has to be answered', () => {
    // No `onClose`: the trap has nothing to close, so the press is not for it.
    const Ask = () => {
      let dialog: HTMLDivElement | undefined
      useFocusTrap(() => dialog, { isOpen: () => true })
      return (
        <div ref={dialog} role="dialog" aria-modal="true" aria-label="Answer">
          <button type="button">Yes</button>
        </div>
      )
    }
    pushScreen('echo')
    view = renderShell(() => <Ask />)

    expect(performBack(host())).toBe('pushed')
    expect(pushed()).toBeNull()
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
