// ============================================================
// A scroller's edges: more to see above, below, both or neither
// ============================================================
//
// jsdom lays nothing out, so each case gives the scroller its sizes.

import { afterEach, describe, expect, it } from 'vitest'
import { watchScrollEdges } from './scroll-edge'

/** A scroller `client` px tall over `content` px of content. */
function scroller(client: number, content: number): HTMLElement {
  const element = document.createElement('div')
  Object.defineProperty(element, 'clientHeight', { value: client })
  fill(element, content)
  document.body.append(element)
  return element
}

/** Its content is `content` px tall from now on. */
function fill(element: HTMLElement, content: number): void {
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    value: content,
  })
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('the edges of a scroller', () => {
  it('marks nothing where everything fits', () => {
    const element = scroller(400, 400)
    const stop = watchScrollEdges(element)
    expect(element.hasAttribute('data-more-above')).toBe(false)
    expect(element.hasAttribute('data-more-below')).toBe(false)
    stop()
  })

  it('marks the edge there is more past, as it scrolls, until stopped', () => {
    const element = scroller(400, 600)
    const stop = watchScrollEdges(element)
    expect(element.hasAttribute('data-more-above')).toBe(false)
    expect(element.hasAttribute('data-more-below')).toBe(true)

    element.scrollTop = 100
    element.dispatchEvent(new Event('scroll'))
    expect(element.hasAttribute('data-more-above')).toBe(true)
    expect(element.hasAttribute('data-more-below')).toBe(true)

    element.scrollTop = 200
    element.dispatchEvent(new Event('scroll'))
    expect(element.hasAttribute('data-more-above')).toBe(true)
    expect(element.hasAttribute('data-more-below')).toBe(false)

    stop()
    element.scrollTop = 0
    element.dispatchEvent(new Event('scroll'))
    expect(element.hasAttribute('data-more-above')).toBe(true)
  })

  it.each(['animationend', 'transitionend'])(
    'measures again when something in it has come to rest (%s)',
    (rest) => {
      // Arrange: a card that starts 14 px low, and makes the body that much
      // taller until it is in place.
      const element = scroller(528, 535)
      const card = document.createElement('div')
      element.append(card)
      const stop = watchScrollEdges(element)
      const onTheWay = element.hasAttribute('data-more-below')

      // Act
      fill(element, 528)
      card.dispatchEvent(new Event(rest, { bubbles: true }))
      const inPlace = element.hasAttribute('data-more-below')
      stop()
      fill(element, 535)
      card.dispatchEvent(new Event(rest, { bubbles: true }))

      // Assert
      expect(onTheWay).toBe(true)
      expect(inPlace).toBe(false)
      expect(element.hasAttribute('data-more-below')).toBe(false)
    },
  )
})
