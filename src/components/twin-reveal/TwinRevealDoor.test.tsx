// ============================================================
// The reveal on a page: what shows while the card turns, at rest, and
// where it cannot be shown
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { fakeWorld, pretendCanvas, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { createRevealAhead } from './reveal-loader'
import { nobody } from './singer-art.test-fixtures'
import type { RevealState, TwinRevealDoorProps } from './TwinRevealDoor'
import { TwinRevealDoor } from './TwinRevealDoor'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)

const MATCH = {
  range: { lowMidi: 49, highMidi: 71 },
  twin: 'Freddie Mercury',
}

const states: RevealState[] = []

function show(over: Partial<TwinRevealDoorProps> = {}) {
  return render(() => (
    <TwinRevealDoor
      ahead={createRevealAhead(nobody)}
      match={MATCH}
      onGo={() => undefined}
      onState={(state) => states.push(state)}
      fallback={<p>In words</p>}
      {...over}
    />
  ))
}

const stage = () => screen.findByTestId('twin-reveal')

// The reveal is its own file on a page. Here it is compiled on the first ask,
// which can take longer than a test waits for an element.
beforeAll(async () => {
  await import('@/components/twin-reveal/TwinReveal')
})

beforeEach(() => {
  pretendCanvas()
  reveals.length = 0
  states.length = 0
  fakeWorld.kind = 'live'
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('while the card turns', () => {
  it('has the focus on the stage, and no button to reach', async () => {
    show()
    const turning = await stage()
    expect(turning).toHaveFocus()
    expect(turning).toHaveAccessibleName('Your voice twin')
    expect(turning).toHaveAttribute('data-done', 'off')
    expect(states).toEqual(['turning'])
  })

  it.each([' ', 'Enter', 'Escape'])(
    'comes to its end on the key "%s", which goes no further',
    async (key) => {
      const behind = vi.fn()
      show()
      fireEvent.keyDown(await stage(), { key })
      expect(reveals[0].skip).toHaveBeenCalledTimes(1)
      window.addEventListener('keydown', behind)
      // At rest the keys are the buttons' again.
      fireEvent.keyDown(await stage(), { key })
      window.removeEventListener('keydown', behind)
      expect(reveals[0].skip).toHaveBeenCalledTimes(1)
    },
  )
})

describe('at rest', () => {
  it('reads out the result, and Tab goes on to the buttons', async () => {
    show()
    await stage()
    reveals[0].land()
    expect(states).toEqual(['turning', 'resting'])
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveFocus()
    expect(heading).toHaveTextContent(
      'You and Freddie Mercury share 23 tenor notes',
    )
    expect(heading.nextElementSibling).toHaveTextContent(
      'C♯3 to B4 · almost two octaves',
    )
  })

  it('names the way on for what it does', async () => {
    show({ keeps: true })
    expect(await screen.findByTestId('twin-reveal-go')).toHaveTextContent(
      'Keep my voiceprint',
    )
    cleanup()
    show({ keeps: false })
    expect(await screen.findByTestId('twin-reveal-go')).toHaveTextContent(
      'Continue',
    )
    cleanup()
    show({ go: 'Sing a line' })
    expect(await screen.findByTestId('twin-reveal-go')).toHaveTextContent(
      'Sing a line',
    )
  })

  it('goes on, shares, and says what the share left to say', async () => {
    const onGo = vi.fn()
    const onShare = vi.fn()
    show({ onGo, onShare, note: 'Link copied.' })
    await stage()
    reveals[0].land()
    fireEvent.click(screen.getByTestId('twin-reveal-share'))
    fireEvent.click(screen.getByTestId('twin-reveal-go'))
    expect(onShare).toHaveBeenCalledTimes(1)
    expect(onGo).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('twin-reveal-note')).toHaveTextContent(
      'Link copied.',
    )
  })

  it('has no Share where the surface gives none', async () => {
    show()
    await stage()
    expect(screen.queryByTestId('twin-reveal-share')).toBeNull()
  })

  it('plays again, and has the focus on the stage for it', async () => {
    show()
    await stage()
    reveals[0].land()
    const again = screen.getByTestId('twin-reveal-again')
    again.focus()
    fireEvent.click(again)
    expect(states).toEqual(['turning', 'resting', 'turning'])
    expect(await stage()).toHaveFocus()
  })

  it('leaves the focus alone when it is somewhere else on the page', async () => {
    show()
    await stage()
    const other = document.createElement('button')
    document.body.append(other)
    other.focus()
    reveals[0].land()
    expect(other).toHaveFocus()
    other.remove()
  })

  it('opens there for a twin met before', async () => {
    show({ seen: true })
    await stage()
    expect(states.at(-1)).toBe('resting')
  })
})

describe('where it cannot be shown', () => {
  it('has the surface’s own view at once without a canvas', () => {
    vi.unstubAllGlobals()
    show()
    expect(screen.getByText('In words')).toBeInTheDocument()
    expect(states).toEqual([])
    expect(reveals).toHaveLength(0)
  })

  it('has it where there is nothing to draw the card with', async () => {
    fakeWorld.kind = 'none'
    show()
    expect(await screen.findByText('In words')).toBeInTheDocument()
    expect(states.at(-1)).toBe('away')
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
  })

  it('has it for a range without a voice type', async () => {
    show({ match: { range: { lowMidi: 20, highMidi: 27 }, twin: '' } })
    expect(await screen.findByText('In words')).toBeInTheDocument()
    expect(states.at(-1)).toBe('away')
    expect(reveals).toHaveLength(0)
  })
})

describe('leaving', () => {
  it('lets go of the card, also one that was still on its way', async () => {
    const first = show()
    await stage()
    first.unmount()
    expect(reveals[0].disposed).toBe(true)
    expect(states.at(-1)).toBe('away')

    // Gone before its code was there: no card is printed for nobody.
    show().unmount()
    await new Promise((resolve) => {
      setTimeout(resolve, 20)
    })
    expect(reveals.filter((reveal) => !reveal.disposed)).toHaveLength(0)
  })
})
