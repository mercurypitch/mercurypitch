import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { SharedVoiceprintWelcome } from './SharedVoiceprintWelcome'

// The cookie banner's open state, driven by the test.
const banner = vi.hoisted(() => ({ setOpen: (_open: boolean): void => {} }))
vi.mock('@/lib/consent', async () => {
  const { createSignal } = await import('solid-js')
  const [open, setOpen] = createSignal(false)
  banner.setOpen = setOpen
  return { isConsentBannerOpen: open }
})

afterEach(cleanup)

// `ac` and `sd` are the card's two scores, out of a hundred. They are not
// cents, and the screen must not dress them as cents.
const FULL = { lo: 48, hi: 74, st: 26, ac: 87, sd: 92, tw: 'Freddie Mercury' }

describe('SharedVoiceprintWelcome', () => {
  it('leads with the voiceprint that was sent, not with an invitation to sing', () => {
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)

    expect(screen.getByText('Someone sent you this')).toBeTruthy()
    expect(screen.getByText('C3 to D5')).toBeTruthy()
    expect(screen.getByText('2 octaves + 2 semitones')).toBeTruthy()
    expect(screen.getByText('Freddie Mercury is their voice twin')).toBeTruthy()
    expect(screen.getByText('87 / 100')).toBeTruthy()
    expect(screen.getByText('92 / 100')).toBeTruthy()
  })

  it('never writes a score as cents', () => {
    // A take scoring 87 is a good one. "±87¢" says nearly a semitone out —
    // the opposite — and that is what this screen used to print.
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)
    expect(screen.queryByText(/¢/)).toBeNull()
    expect(screen.queryByText(/±/)).toBeNull()
  })

  it('stays anonymous unless the sender opted into a name', () => {
    // The heading names the twin, which is the half worth reading. With a
    // name it names both; "A voiceprint" -- the old nameless heading -- read
    // like a placeholder under "Someone sent you this".
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)
    expect(screen.getByText('Freddie Mercury is their voice twin')).toBeTruthy()
    expect(screen.queryByText('A voiceprint')).toBeNull()

    cleanup()
    render(() => (
      <SharedVoiceprintWelcome
        data={{ ...FULL, n: 'Marko' }}
        onStart={() => {}}
      />
    ))
    expect(
      screen.getByText("Freddie Mercury is Marko's voice twin"),
    ).toBeTruthy()
  })

  it('speaks of the sender in the third person, never in the first', () => {
    // The unfurl says "my voice twin" because a chat shows the sender's own
    // words. The page is the recipient reading about someone else.
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)
    expect(screen.queryByText(/is my voice twin/)).toBeNull()

    cleanup()
    render(() => (
      <SharedVoiceprintWelcome data={{ lo: 48, hi: 74 }} onStart={() => {}} />
    ))
    expect(screen.getByText('Their voiceprint')).toBeTruthy()
  })

  it('renders a partial take without empty rows', () => {
    // A take can measure accuracy without completing the glide. The card
    // must not show a blank range or a stray dash where a number goes.
    const { container } = render(() => (
      <SharedVoiceprintWelcome data={{ ac: 74 }} onStart={() => {}} />
    ))

    expect(screen.getByText('74 / 100')).toBeTruthy()
    expect(container.querySelector('.shared-vp-range')).toBeNull()
    expect(screen.queryByText(/–/)).toBeNull()
    expect(screen.queryByText(/Voice twin/)).toBeNull()
    expect(screen.queryByText('Steadiness')).toBeNull()
  })

  it('hands off to the recipient’s own take', () => {
    const onStart = vi.fn()
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={onStart} />)

    fireEvent.click(screen.getByRole('button', { name: 'Meet your voice' }))
    expect(onStart).toHaveBeenCalledTimes(1)
  })

  it('offers one primary action, the start screen’s pill', () => {
    // The same pill as every door's start screen, in the row that stays
    // pinned to the bottom of a phone while the card scrolls under it.
    const { container } = render(() => (
      <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />
    ))

    expect(
      Array.from(container.querySelectorAll('button'), (b) =>
        b.textContent?.trim(),
      ),
    ).toEqual(['Meet your voice'])
    expect(
      container.querySelector('.shared-vp-actions .mirror-pill')?.textContent,
    ).toBe('Meet your voice')
  })
})

describe('the pinned pill row', () => {
  it('drops its backing once it has come to rest at the end', () => {
    // jsdom has no IntersectionObserver: this one reports on demand.
    let report: ((entries: { isIntersecting: boolean }[]) => void) | undefined
    let watched: Element | undefined
    class ReportingObserver {
      constructor(callback: typeof report) {
        report = callback
      }
      observe(target: Element) {
        watched = target
      }
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', ReportingObserver)
    onTestFinished(() => {
      vi.unstubAllGlobals()
    })

    const { container } = render(() => (
      <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />
    ))
    const row = container.querySelector('.shared-vp-actions')

    // It watches the end of the section, not the row that moves.
    expect(watched).toBe(container.querySelector('.shared-vp-end'))
    expect(row?.getAttribute('data-settled')).toBe('false')

    report?.([{ isIntersecting: true }])
    expect(row?.getAttribute('data-settled')).toBe('true')

    report?.([{ isIntersecting: false }])
    expect(row?.getAttribute('data-settled')).toBe('false')

    // With the cookie banner up the row stands on it, above its place at
    // the end, so it keeps its backing even there.
    report?.([{ isIntersecting: true }])
    banner.setOpen(true)
    expect(row?.getAttribute('data-settled')).toBe('false')
    banner.setOpen(false)
    expect(row?.getAttribute('data-settled')).toBe('true')
  })
})

describe('when the card cannot be drawn', () => {
  it('falls back to the written numbers rather than an empty frame', async () => {
    // No portrait loads under jsdom, so this is the fallback path by
    // construction — the same path a payload naming an unknown twin takes.
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)

    expect(screen.getByText('C3 to D5')).toBeTruthy()
    expect(document.querySelector('.shared-vp-figure')).toBeNull()
  })
})

describe('the invitation under the card', () => {
  it('says what each take actually gives you, in order', () => {
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)

    const steps = document.querySelectorAll('.shared-vp-steps li')
    expect(steps).toHaveLength(2)
    expect(steps[0].textContent).toMatch(/range/)
    expect(steps[1].textContent).toMatch(/accuracy and steadiness/)
  })

  it('carries no account, privacy or on-device boilerplate', () => {
    // Policy copy belongs in the policy. This screen sells the next take.
    render(() => <SharedVoiceprintWelcome data={FULL} onStart={() => {}} />)

    const text = document.querySelector('.shared-vp')?.textContent ?? ''
    for (const fluff of [
      /no account/i,
      /on your device/i,
      /privacy/i,
      /free/i,
      /sign up/i,
    ]) {
      expect(text).not.toMatch(fluff)
    }
  })
})
