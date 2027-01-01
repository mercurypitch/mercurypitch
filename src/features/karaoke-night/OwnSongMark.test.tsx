// ============================================================
// Own song mark: shown only while the song's card is out of sight
// ============================================================

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { setFirstCard, setOwnSongMark } from './own-song-mark'
import { OwnSongFloat } from './OwnSongMark'

let see: (inSight: boolean) => void = () => {}
const scrollIntoView = vi.fn()

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(tell: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => tell([{ isIntersecting }])
      }
      observe(): void {}
      disconnect(): void {}
    },
  )
})
afterEach(() => {
  cleanup()
  setOwnSongMark(null)
  setFirstCard(null)
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it('comes when the card is scrolled away, and leads back to it', () => {
  render(() => (
    <>
      <section id="card" ref={setFirstCard} tabindex={-1} />
      <OwnSongFloat />
    </>
  ))
  setOwnSongMark({ short: '4 min', label: 'Night Tram: 4 left.', percent: 20 })
  see(true)
  expect(screen.queryByRole('button')).toBeNull()

  see(false)
  const mark = screen.getByRole('button', { name: 'Night Tram: 4 left.' })
  expect(mark).toHaveTextContent('4 min')
  fireEvent.click(mark)
  expect(scrollIntoView).toHaveBeenCalledOnce()
  expect(document.activeElement?.id).toBe('card')

  // Folded, the panel takes the card with it: its button has the time then.
  setFirstCard(null)
  expect(screen.queryByRole('button')).toBeNull()
})
