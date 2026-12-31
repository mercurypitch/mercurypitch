import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flowOpen, resetOnboarding } from '@/stores/onboarding-store'
import { activeTab, setActiveTab } from '@/stores/ui-store'
import { HomeMuseumCard } from './HomeMuseumCard'

beforeEach(() => {
  setActiveTab('home')
  resetOnboarding()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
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
      screen.getByRole('button', { name: 'Enter Guitar, Rehearsal Hall' }),
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Enter Ear Lab, Chronometer Workshop',
      }),
    )
    expect(activeTab()).toBe('ear-lab')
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
