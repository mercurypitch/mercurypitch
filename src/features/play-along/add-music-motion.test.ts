// The Add music dialog's movements: where they start and end, and that they leave nothing behind.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setPerformanceMode } from '@/lib/device-tier'
import { fold, growWithContent, homeOf, unfold } from './add-music-motion'

interface Movement {
  element: HTMLElement
  frames: Keyframe[]
  finish: () => void
  cancel: () => void
}

let movements: Movement[]
let reduced: boolean
let sheet: boolean

/** An element with a place of its own, which jsdom gives none. */
function placed(
  tag: string,
  [left, top, width, height]: [number, number, number, number],
): HTMLElement {
  const element = document.createElement(tag)
  element.getBoundingClientRect = () => new DOMRect(left, top, width, height)
  return element
}

function dialog(): { scrim: HTMLElement; panel: HTMLElement } {
  const scrim = document.createElement('div')
  scrim.className = 'scrim'
  scrim.dataset.room = 'karaoke'
  const panel = placed('div', [400, 200, 464, 240])
  panel.setAttribute('role', 'dialog')
  panel.textContent = 'Add music'
  scrim.append(panel)
  document.body.append(scrim)
  return { scrim, panel }
}

const last = () => movements[movements.length - 1]

beforeEach(() => {
  movements = []
  reduced = false
  sheet = false
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') ? reduced : sheet,
  }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  Element.prototype.animate = function (this: HTMLElement, frames) {
    const animation = {
      onfinish: null as (() => void) | null,
      oncancel: null as (() => void) | null,
      cancel: () => animation.oncancel?.(),
    }
    movements.push({
      element: this,
      frames: frames as Keyframe[],
      finish: () => animation.onfinish?.(),
      cancel: animation.cancel,
    })
    return animation as unknown as Animation
  }
})

afterEach(() => {
  document.body.replaceChildren()
  setPerformanceMode('auto')
  Reflect.deleteProperty(Element.prototype, 'animate')
  vi.unstubAllGlobals()
})

describe('where it comes from', () => {
  it('is the button that was pressed', () => {
    const pressed = placed('button', [10, 10, 90, 34])
    const add = placed('button', [900, 10, 110, 34])
    add.dataset.addMusic = ''
    document.body.append(add, pressed)
    expect(homeOf(pressed)).toBe(pressed)
  })

  it('is the room’s own Add music, the one on screen, when nothing was pressed or the pressed one has gone', () => {
    const hidden = placed('button', [0, 0, 0, 0])
    const add = placed('button', [900, 10, 110, 34])
    hidden.dataset.addMusic = add.dataset.addMusic = ''
    document.body.append(hidden, add)
    expect(homeOf(null)).toBe(add)
    expect(homeOf(placed('button', [0, 0, 0, 0]))).toBe(add)
  })

  it('is nowhere in a room without one in sight', () => {
    expect(homeOf(null)).toBeNull()
  })
})

describe('unfold', () => {
  it('sends an empty shape from the button to the dialog, and takes it away after', () => {
    const { scrim, panel } = dialog()
    const home = placed('button', [900, 10, 110, 34])
    home.style.borderRadius = '999px'
    document.body.append(home)
    unfold(panel, home)

    const shape = panel.previousElementSibling as HTMLElement
    expect(shape).toHaveAttribute('aria-hidden', 'true')
    expect(shape).toBeEmptyDOMElement()
    const travel = movements.find(({ element }) => element === shape)!
    expect(travel.frames[0]).toMatchObject({
      left: '900px',
      top: '10px',
      width: '110px',
      height: '34px',
      borderRadius: '17px',
    })
    expect(travel.frames[1]).toMatchObject({
      left: '400px',
      top: '200px',
      width: '464px',
      height: '240px',
    })
    travel.finish()
    expect(scrim.children).toHaveLength(1)
  })

  it('has the button’s colour only as it sets out, and again as it gets home', () => {
    const { panel } = dialog()
    const home = placed('button', [900, 10, 110, 34])
    home.style.backgroundColor = 'rgb(232, 220, 250)'
    panel.style.backgroundColor = 'rgb(24, 12, 40)'
    document.body.append(home)
    const tints = () =>
      movements
        .filter(({ frames }) => 'backgroundColor' in frames[0])
        .map(({ frames }) => frames.map((frame) => frame.backgroundColor))
    unfold(panel, home)
    fold(panel, home)
    expect(tints()).toEqual([
      ['rgb(232, 220, 250)', 'rgb(24, 12, 40)'],
      ['rgb(24, 12, 40)', 'rgb(232, 220, 250)'],
    ])
  })

  it('comes up where it stands, a little smaller, with no button in sight', () => {
    const { panel } = dialog()
    unfold(panel, null)
    const { left, top, width, height } = movements[0].frames[0]
    expect([left, width].map((side) => parseFloat(String(side)))).toEqual([
      expect.closeTo(418.56),
      expect.closeTo(426.88),
    ])
    expect([top, height].map((side) => parseFloat(String(side)))).toEqual([
      expect.closeTo(209.6),
      expect.closeTo(220.8),
    ])
  })

  it('rises as a sheet on a phone, with no shape', () => {
    sheet = true
    const { scrim, panel } = dialog()
    unfold(panel, null)
    expect(scrim.children).toHaveLength(1)
    expect(movements).toHaveLength(1)
    expect(last().element).toBe(panel)
    expect(last().frames[0].transform).toContain('translateY(')
  })
})

describe('fold', () => {
  it('leaves an empty copy that no one can press or hear, and then nothing', () => {
    const { scrim, panel } = dialog()
    const home = placed('button', [900, 10, 110, 34])
    document.body.append(home)
    fold(panel, home)
    scrim.remove()

    const copy = document.body.lastElementChild as HTMLElement
    expect(copy).not.toBe(home)
    expect(copy).toHaveAttribute('aria-hidden', 'true')
    expect(copy).toHaveAttribute('data-room', 'karaoke')
    expect(copy.style.pointerEvents).toBe('none')
    expect(copy).toHaveTextContent('')
    expect(copy.querySelector('[role="dialog"]')).toBeNull()
    expect(movements[0].frames[1]).toMatchObject({ left: '900px' })
    last().finish()
    expect(copy.isConnected).toBe(false)
  })

  it('turns round where it is when the dialog is closed while it opens', () => {
    const { panel } = dialog()
    const home = placed('button', [900, 10, 110, 34])
    document.body.append(home)
    unfold(panel, home)
    const shape = panel.previousElementSibling as HTMLElement
    shape.getBoundingClientRect = () => new DOMRect(700, 90, 250, 120)
    movements = []
    fold(panel, home)
    expect(movements[0].frames[0]).toMatchObject({
      left: '700px',
      top: '90px',
      width: '250px',
      height: '120px',
    })
  })

  it('has nothing to fold once the dialog is out of the page', () => {
    const { scrim, panel } = dialog()
    scrim.remove()
    fold(panel, null)
    expect(movements).toHaveLength(0)
    expect(document.body).toBeEmptyDOMElement()
  })
})

describe('growing with what it holds', () => {
  function measured(panel: HTMLElement) {
    let height = 240
    Object.defineProperty(panel, 'offsetHeight', { get: () => height })
    return (next: number) => {
      height = next
      panel.append(document.createElement('p'))
      return Promise.resolve()
    }
  }

  it('moves from the height it had to the one it needs', async () => {
    const { panel } = dialog()
    const become = measured(panel)
    const stop = growWithContent(panel)
    await become(380)
    expect(last().frames).toEqual([{ height: '240px' }, { height: '380px' }])
    expect(panel).toHaveAttribute('data-growing')
    last().finish()
    expect(panel).not.toHaveAttribute('data-growing')
    stop()
    await become(500)
    expect(movements).toHaveLength(1)
  })

  it('stands still for a change that needs no room', async () => {
    const { panel } = dialog()
    const become = measured(panel)
    growWithContent(panel)
    await become(241)
    expect(movements).toHaveLength(0)
  })
})

describe('without movement', () => {
  it.each([
    ['a visitor who asked for less', () => (reduced = true)],
    ['a device with nothing to spare', () => setPerformanceMode('low')],
    [
      'a browser that cannot',
      () => Reflect.deleteProperty(Element.prototype, 'animate'),
    ],
  ])('for %s', async (_who, set) => {
    set()
    const { scrim, panel } = dialog()
    unfold(panel, null)
    const stop = growWithContent(panel)
    panel.append('more')
    await Promise.resolve()
    fold(panel, null)
    stop()
    expect(movements).toHaveLength(0)
    expect(scrim.children).toHaveLength(1)
    expect(document.body.children).toHaveLength(1)
  })
})
