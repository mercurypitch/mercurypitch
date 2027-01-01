import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BeatMuseum } from './BeatMuseum'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('BeatMuseum', () => {
  it('routes first-time singers from Sing straight into voice onboarding with one CTA', async () => {
    vi.useFakeTimers()
    const onContinue = vi.fn()
    const onEnterRoom = vi.fn()
    const onSkip = vi.fn()

    render(() => (
      <BeatMuseum
        voiceIntroDone={() => false}
        onContinue={onContinue}
        onEnterRoom={onEnterRoom}
        onSkip={onSkip}
      />
    ))

    const primary = screen.getByRole('button', { name: 'Start singing' })
    expect(screen.queryByRole('button', { name: 'New voiceprint' })).toBeNull()
    expect(screen.queryByRole('button', { name: '60s voice check' })).toBeNull()

    fireEvent.click(primary)
    vi.advanceTimersByTime(260)

    expect(onContinue).toHaveBeenCalledTimes(1)
    expect(onEnterRoom).not.toHaveBeenCalled()
  })

  it('offers Open Singing and New voiceprint on Sing once onboarding is done', () => {
    vi.useFakeTimers()
    const onContinue = vi.fn()
    const onEnterRoom = vi.fn()
    const onAnotherVoiceprint = vi.fn()

    render(() => (
      <BeatMuseum
        voiceIntroDone={() => true}
        onContinue={onContinue}
        onEnterRoom={onEnterRoom}
        onAnotherVoiceprint={onAnotherVoiceprint}
        onSkip={vi.fn()}
      />
    ))

    fireEvent.click(screen.getByRole('button', { name: 'New voiceprint' }))
    expect(onAnotherVoiceprint).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Open Singing' }))
    vi.advanceTimersByTime(260)
    expect(onEnterRoom).toHaveBeenCalledWith({ kind: 'tab', tab: 'singing' })
    expect(onContinue).not.toHaveBeenCalled()
  })

  it('opens an instrument room directly with a single CTA and switches atmosphere', async () => {
    vi.useFakeTimers()
    const onEnterRoom = vi.fn()

    const { container } = render(() => (
      <BeatMuseum
        voiceIntroDone={() => false}
        onContinue={vi.fn()}
        onEnterRoom={onEnterRoom}
        onSkip={vi.fn()}
      />
    ))

    fireEvent.click(screen.getByRole('button', { name: /^Day$/ }))
    const root = container.querySelector('[data-museum-onboarding]')
    expect(root?.getAttribute('data-atmosphere')).toBe('day')

    fireEvent.click(
      screen.getByRole('button', { name: 'Guitar, Rehearsal Hall' }),
    )
    const enterGuitar = screen.getByRole('button', {
      name: 'Enter Guitar Night',
    })
    expect(screen.queryByRole('button', { name: 'New voiceprint' })).toBeNull()

    fireEvent.click(enterGuitar)
    vi.advanceTimersByTime(260)
    expect(onEnterRoom).toHaveBeenCalledWith({
      kind: 'page',
      href: '/guitar-night',
    })
  })

  it('cycles studio bays with native ArrowLeft and ArrowRight keydown', async () => {
    const { container } = render(() => (
      <BeatMuseum
        voiceIntroDone={() => false}
        onContinue={vi.fn()}
        onEnterRoom={vi.fn()}
        onSkip={vi.fn()}
      />
    ))

    const root = container.querySelector(
      '[data-museum-onboarding]',
    ) as HTMLElement
    fireEvent.keyDown(root, { key: 'ArrowRight' })
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Enter Guitar Night' }),
      ).toHaveTextContent('Enter Guitar Night')
    })

    fireEvent.keyDown(root, { key: 'ArrowLeft' })
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Start singing' }),
      ).toHaveTextContent('Start singing')
    })
  })

  it('cancels the delayed enter navigation timer on unmount', () => {
    vi.useFakeTimers()
    const onContinue = vi.fn()
    const onEnterRoom = vi.fn()

    const { unmount } = render(() => (
      <BeatMuseum
        voiceIntroDone={() => false}
        onContinue={onContinue}
        onEnterRoom={onEnterRoom}
        onSkip={vi.fn()}
      />
    ))

    fireEvent.click(screen.getByRole('button', { name: 'Start singing' }))
    unmount()
    vi.advanceTimersByTime(300)

    expect(onContinue).not.toHaveBeenCalled()
    expect(onEnterRoom).not.toHaveBeenCalled()
  })

  it('handles arrows from an enclosing onboarding dialog and keeps CTA focus across bay swaps', async () => {
    const { container } = render(() => (
      <div data-onboarding-flow tabIndex={-1}>
        <BeatMuseum
          voiceIntroDone={() => false}
          onContinue={vi.fn()}
          onEnterRoom={vi.fn()}
          onSkip={vi.fn()}
        />
      </div>
    ))

    const flow = container.querySelector(
      '[data-onboarding-flow]',
    ) as HTMLElement
    flow.focus()
    fireEvent.keyDown(flow, { key: 'ArrowRight' })

    const cta = await screen.findByRole('button', {
      name: 'Enter Guitar Night',
    })
    cta.focus()
    expect(cta).toHaveFocus()

    // The hall ends at Guitar, as it does for a finger.
    fireEvent.keyDown(cta, { key: 'ArrowRight' })
    expect(cta).toHaveTextContent('Enter Guitar Night')

    fireEvent.keyDown(cta, { key: 'Home' })
    await waitFor(() => expect(cta).toHaveTextContent('Open Ear Lab'))
    expect(cta).toHaveFocus()

    fireEvent.keyDown(cta, { key: 'ArrowRight' })
    await waitFor(() => expect(cta).toHaveTextContent('Enter Piano Night'))
    expect(cta).toHaveFocus()
  })

  it('ignores modified arrow keys such as Alt+ArrowLeft', () => {
    const { container } = render(() => (
      <BeatMuseum
        voiceIntroDone={() => false}
        onContinue={vi.fn()}
        onEnterRoom={vi.fn()}
        onSkip={vi.fn()}
      />
    ))

    const root = container.querySelector(
      '[data-museum-onboarding]',
    ) as HTMLElement
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      altKey: true,
      bubbles: true,
      cancelable: true,
    })
    root.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(false)
    expect(
      screen.getByRole('button', { name: 'Start singing' }),
    ).toBeInTheDocument()
  })
})
