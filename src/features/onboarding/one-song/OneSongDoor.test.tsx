import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
  const { OneSongDoor } = await import('./OneSongDoor')
  const page = render(() => <OneSongDoor heardBefore onLeave={onLeave} />)
  return { onLeave, page }
}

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
    expect(onLeave).toHaveBeenCalledOnce()
  })

  it('lets the visitor go on when it cannot be fetched', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    fails()
    const { onLeave } = await open()
    await vi.waitFor(() => expect(onLeave).toHaveBeenCalledOnce())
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
