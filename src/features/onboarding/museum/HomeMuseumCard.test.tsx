import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flowOpen, resetOnboarding } from '@/stores/onboarding-store'
import { setPracticeScope, setUiMode } from '@/stores/settings-store'
import { activeTab, setActiveTab } from '@/stores/ui-store'
import { HomeMuseumCard } from './HomeMuseumCard'

beforeEach(() => {
  setActiveTab('home')
  setPracticeScope('all')
  setUiMode('advanced')
  resetOnboarding()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  setPracticeScope('all')
  setUiMode('advanced')
  resetOnboarding()
})

describe('HomeMuseumCard', () => {
  it('renders all six arched rooms and opens a tab room directly on click', () => {
    render(() => <HomeMuseumCard />)

    expect(
      screen.getByRole('button', {
        name: 'Enter Ear Lab, Chronometer Workshop',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Enter Sing, Vocal Sanctuary' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Enter Guitar, Rehearsal Hall' }),
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Enter Ear Lab, Chronometer Workshop',
      }),
    )
    expect(activeTab()).toBe('ear-lab')
  })

  it('hides the Sing arch when practiceScope hides Singing so tapping never bounces Home', () => {
    setPracticeScope('guitar')
    render(() => <HomeMuseumCard />)

    expect(
      screen.queryByRole('button', { name: 'Enter Sing, Vocal Sanctuary' }),
    ).toBeNull()
    expect(
      screen.getByRole('button', {
        name: 'Enter Ear Lab, Chronometer Workshop',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Enter Guitar, Rehearsal Hall' }),
    ).toBeInTheDocument()
  })

  it('maps scroll ratio across all visible bays so desktop reaches Ear Lab, Sing and Guitar', () => {
    const { container } = render(() => <HomeMuseumCard />)
    const scroller = screen.getByTestId('home-museum-scroller')
    Object.defineProperty(scroller, 'clientWidth', {
      value: 886,
      configurable: true,
    })
    Object.defineProperty(scroller, 'scrollWidth', {
      value: 1184,
      configurable: true,
    })

    // Left end -> Ear Lab
    scroller.scrollLeft = 0
    fireEvent.scroll(scroller)
    expect(
      container
        .querySelector('[data-home-museum-bay="ear"]')
        ?.getAttribute('data-active'),
    ).toBe('true')
    expect(
      screen
        .getByRole('button', { name: 'Pan hall left' })
        .getAttribute('aria-disabled'),
    ).toBe('true')
    expect(
      screen
        .getByRole('button', { name: 'Pan hall right' })
        .getAttribute('aria-disabled'),
    ).toBe('false')

    // Resting 78% -> Sing
    scroller.scrollLeft = Math.round(298 * 0.78)
    fireEvent.scroll(scroller)
    expect(
      container
        .querySelector('[data-home-museum-bay="sing"]')
        ?.getAttribute('data-active'),
    ).toBe('true')

    // Right end -> Guitar
    scroller.scrollLeft = 298
    fireEvent.scroll(scroller)
    expect(
      container
        .querySelector('[data-home-museum-bay="guitar"]')
        ?.getAttribute('data-active'),
    ).toBe('true')
    expect(
      screen
        .getByRole('button', { name: 'Pan hall right' })
        .getAttribute('aria-disabled'),
    ).toBe('true')
  })

  it('mounts only the active marble plate at first paint with accurate sizes, and mounts the second on toggle', () => {
    const { container } = render(() => <HomeMuseumCard />)
    const initialImgs = container.querySelectorAll('img')
    expect(initialImgs.length).toBe(1)
    expect(initialImgs[0].getAttribute('loading')).toBe('lazy')
    expect(initialImgs[0].getAttribute('sizes')).toBe(
      '(max-width: 640px) 928px, 1184px',
    )

    const card = container.querySelector('[data-home-museum-card]')
    const before = card?.getAttribute('data-atmosphere')
    fireEvent.click(
      screen.getByRole('button', {
        name:
          before === 'night'
            ? 'Switch hall sky to daylight'
            : 'Switch hall sky to starry night',
      }),
    )
    expect(container.querySelectorAll('img').length).toBe(2)
  })

  it('does not swallow Ctrl+wheel zoom events on the scroller', () => {
    render(() => <HomeMuseumCard />)
    const scroller = screen.getByTestId('home-museum-scroller')
    Object.defineProperty(scroller, 'clientWidth', {
      value: 886,
      configurable: true,
    })
    Object.defineProperty(scroller, 'scrollWidth', {
      value: 1184,
      configurable: true,
    })
    scroller.scrollLeft = 100

    const ev = new WheelEvent('wheel', {
      deltaY: 120,
      ctrlKey: true,
      cancelable: true,
    })
    scroller.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(false)
    expect(scroller.scrollLeft).toBe(100)
  })

  it('navigates directly to standalone room pages when tapped', () => {
    const location = {
      href: '',
      assign: (to: string) => void (location.href = to),
    }
    vi.stubGlobal('location', location)

    render(() => <HomeMuseumCard />)

    fireEvent.click(
      screen.getByRole('button', { name: 'Enter Guitar, Rehearsal Hall' }),
    )
    expect(location.href).toBe('/guitar-night')
  })

  it('toggles day/night atmosphere and opens the full-screen museum hall', () => {
    const { container } = render(() => <HomeMuseumCard />)
    const card = container.querySelector('[data-home-museum-card]')
    const before = card?.getAttribute('data-atmosphere')

    fireEvent.click(
      screen.getByRole('button', {
        name:
          before === 'night'
            ? 'Switch hall sky to daylight'
            : 'Switch hall sky to starry night',
      }),
    )
    expect(card?.getAttribute('data-atmosphere')).toBe(
      before === 'night' ? 'day' : 'night',
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Open full-screen room hall' }),
    )
    expect(flowOpen()).toBe(true)
  })
})
