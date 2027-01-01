import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TransportBar } from '@/components/mobile/TransportBar'
import { FIRST_VISIT_SPACE, PAGE_DOCK_SPACE } from '@/lib/foot-space'
import type * as Viewport from '@/lib/use-viewport'
import { BeatMuseum } from './BeatMuseum'

// The first visit opens over whatever page the address names, so a stage with
// a transport of its own at the foot can be mounted under it. Both say how
// much of the foot they take (src/lib/foot-space.ts). jsdom lays nothing out,
// so every element here is 76 px tall.

vi.mock('@/lib/use-viewport', async (original) => ({
  ...(await original<typeof Viewport>()),
  isNarrow: () => true,
}))

const taken = (name: string): number =>
  Number.parseFloat(document.documentElement.style.getPropertyValue(name))

const firstVisit = () =>
  render(() => (
    <BeatMuseum onContinue={vi.fn()} onEnterRoom={vi.fn()} onSkip={vi.fn()} />
  ))
const stage = () =>
  render(() => <TransportBar dock={() => true}>transport</TransportBar>)

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(76)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('style')
})

describe("the first visit's room at the foot of a phone", () => {
  it("leaves a stage's own behind when it closes", () => {
    stage()
    const before = taken(PAGE_DOCK_SPACE)
    expect(before).toBeGreaterThanOrEqual(76)

    const visit = firstVisit()
    expect(taken(FIRST_VISIT_SPACE)).toBeGreaterThanOrEqual(76)

    visit.unmount()
    expect(taken(FIRST_VISIT_SPACE)).toBeNaN()
    expect(taken(PAGE_DOCK_SPACE)).toBe(before)
  })

  it('keeps its own when a stage arrives under it, and when that goes', () => {
    firstVisit()
    const before = taken(FIRST_VISIT_SPACE)
    expect(before).toBeGreaterThanOrEqual(76)

    const late = stage()
    expect(taken(FIRST_VISIT_SPACE)).toBe(before)

    late.unmount()
    expect(taken(FIRST_VISIT_SPACE)).toBe(before)
  })
})
