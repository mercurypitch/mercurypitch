import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

/** One song as the door finds it: there, or not to be had. */
const comes = (): void => {
  vi.doMock('../beats/BeatOneSong', () => ({
    BeatOneSong: (props: { heardBefore: boolean }) => (
      <p>{props.heardBefore ? 'heard before' : 'not heard'}</p>
    ),
  }))
}
const fails = (): void => {
  vi.doMock('../beats/BeatOneSong', () => {
    throw new Error('offline')
  })
}

beforeEach(() => {
  vi.resetModules()
})
afterEach(() => {
  cleanup()
  vi.doUnmock('../beats/BeatOneSong')
  vi.restoreAllMocks()
})

async function open(onLeave = vi.fn()) {
  const [held, setHeld] = createSignal(false)
  const { OneSongDoor } = await import('./OneSongDoor')
  const page = render(() => (
    <OneSongDoor heardBefore held={held()} onLeave={onLeave} />
  ))
  return { onLeave, page, setHeld }
}

// The first load on a busy machine takes longer than a test may.
beforeAll(async () => {
  await import('./OneSongDoor')
}, 30_000)

describe('the door to One song', () => {
  it('draws One song once it is here, and hands over what it knows', async () => {
    comes()
    const { onLeave, page } = await open()
    expect(page.container.textContent).toBe('Not now')
    expect(await screen.findByText('heard before')).toBeTruthy()
    expect(screen.queryByText('Not now')).toBeNull()
    expect(onLeave).not.toHaveBeenCalled()
  })

  it('has the way out while One song is on its way', async () => {
    comes()
    const { onLeave } = await open()
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }))
    expect(onLeave).toHaveBeenCalledWith('later')
  })

  it('waits while something lies over it, and comes up after', async () => {
    comes()
    const { page, setHeld } = await open()
    setHeld(true)
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(page.container.textContent).toBe('')
    setHeld(false)
    expect(await screen.findByText('heard before')).toBeTruthy()
  })

  it('has nothing said over it, until it is left or lies under the sign-up', async () => {
    comes()
    const { page, setHeld } = await open()
    const { notifications, resetNotifications, showNotification } =
      await import('@/stores/notifications-store')
    const said = (): string[] => notifications().map((one) => one.message)
    showNotification('Your stats are saved.', 'success')
    showNotification('No connection.', 'error')
    expect(said()).toEqual([])
    setHeld(true)
    expect(said()).toEqual(['Your stats are saved.', 'No connection.'])
    setHeld(false)
    expect(said()).toEqual([])
    page.unmount()
    expect(said()).toEqual(['Your stats are saved.', 'No connection.'])
    resetNotifications()
  })

  it('holds back the word about practice on another device', async () => {
    comes()
    const notice = await import('@/features/account/progress-notice-state')
    const hold = vi.spyOn(notice, 'holdProgressNotice')
    const { page, setHeld } = await open()
    const isHeld = hold.mock.calls[0][0]
    expect(isHeld()).toBe(true)
    setHeld(true)
    expect(isHeld()).toBe(false)
    page.unmount()
  })

  it('lets the visitor go on when it cannot be fetched', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    fails()
    const { onLeave } = await open()
    await vi.waitFor(() => expect(onLeave).toHaveBeenCalledWith('later'))
    expect(warn).toHaveBeenCalled()
  })

  it('takes nobody anywhere who left while it was being fetched', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    fails()
    const { onLeave, page } = await open()
    page.unmount()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(onLeave).not.toHaveBeenCalled()
  })
})
