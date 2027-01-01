import { describe, expect, it, vi } from 'vitest'
import { createFrameTask, markCutLines, scrollClearOfEdge } from './cut-lines'

const at = (
  top: number,
  height: number,
  left = 0,
  width = 390,
): HTMLElement => {
  const el = document.createElement('p')
  el.getBoundingClientRect = () => new DOMRect(left, top, width, height)
  return el
}
const cut = (lines: Map<number, HTMLElement>): number[] =>
  [...lines].filter(([, el]) => el.hasAttribute('data-cut')).map(([i]) => i)

/** The stage's head, `top` down from its edge. */
const headAt = (top: number, height: number): HTMLElement => {
  const el = document.createElement('div')
  Object.defineProperty(el, 'offsetTop', { value: top })
  Object.defineProperty(el, 'offsetHeight', { value: height })
  return el
}

describe('the lines the head or the pitch strip would cut', () => {
  const nothing = {
    scroller: at(0, 844),
    head: undefined,
    headAway: false,
    strip: undefined,
  }
  const strip = at(58, 56)
  const lines = (): Map<number, HTMLElement> =>
    new Map([
      [0, at(-20, 80)],
      [1, at(40, 80)],
      [2, at(100, 80)],
      [3, at(114, 80)],
      [4, at(300, 80)],
    ])

  it('takes away every line the strip would cut, and no other', () => {
    const all = lines()
    markCutLines({ ...nothing, strip }, all, 4)
    expect(cut(all)).toEqual([0, 1, 2])
  })

  it('never takes the line being sung', () => {
    const all = lines()
    markCutLines({ ...nothing, strip }, all, 2)
    expect(cut(all)).toEqual([0, 1])
  })

  it('brings them back when the strip goes', () => {
    const all = lines()
    markCutLines({ ...nothing, strip }, all, 4)
    markCutLines(nothing, all, 4)
    expect(cut(all)).toEqual([])
  })

  it('leaves the words alone when the strip stands beside or above them', () => {
    const all = lines()
    const beside = { scroller: at(0, 390, 359, 438), strip: at(58, 56, 0, 320) }
    markCutLines({ ...nothing, ...beside }, all, 4)
    expect(cut(all)).toEqual([])
    markCutLines({ ...nothing, scroller: at(114, 600), strip }, all, 4)
    expect(cut(all)).toEqual([])
  })

  it('takes what the head would cut, and only what its top would once it is away', () => {
    const all = lines()
    const head = headAt(0, 58)
    markCutLines({ ...nothing, head }, all, 4)
    expect(cut(all)).toEqual([0, 1])
    markCutLines({ ...nothing, head, headAway: true }, all, 4)
    expect(cut(all)).toEqual([0])
  })

  it("keeps the words clear of the app's Back, which stands above the head", () => {
    const all = lines()
    markCutLines({ ...nothing, head: headAt(99, 44), headAway: true }, all, 4)
    expect(cut(all)).toEqual([0, 1])
  })
})

describe('the line being sung', () => {
  // 320x568 in the app, in large letters: the strip ends at 167.
  const scroller = at(0, 568, 0, 320)
  scroller.style.scrollPaddingTop = '167px'
  scroller.style.scrollPaddingBottom = '186px'
  scroller.scrollTop = 300
  const over = {
    scroller,
    head: undefined,
    headAway: true,
    strip: at(102, 65, 0, 320),
  }

  it('begins right under the strip when it is too long for the middle', () => {
    expect(scrollClearOfEdge(over, at(400, 235))).toBe(300 + 400 - 167)
  })

  it('begins where the words have their room, when that is further down than the strip', () => {
    const lower = at(0, 568, 0, 320)
    lower.style.scrollPaddingTop = '200px'
    lower.style.scrollPaddingBottom = '186px'
    lower.scrollTop = 300
    const under = { ...over, scroller: lower }
    expect(scrollClearOfEdge(under, at(400, 235))).toBe(300 + 400 - 200)
    expect(scrollClearOfEdge(under, at(400, 180))).toBeNull()
  })

  it('reads a padding given as a share of the height', () => {
    const shared = at(0, 400, 0, 320)
    shared.style.scrollPaddingBottom = '20%'
    const under = { ...over, scroller: shared, strip: at(60, 60, 0, 320) }
    expect(scrollClearOfEdge(under, at(200, 80))).toBeNull()
    expect(scrollClearOfEdge(under, at(200, 90))).toBe(200 - 120)
  })

  it('stays in the middle when there is room, or nothing lies over it', () => {
    expect(scrollClearOfEdge(over, at(400, 200))).toBeNull()
    const nothing = { ...over, strip: undefined }
    expect(scrollClearOfEdge(nothing, at(400, 560))).toBeNull()
  })
})

it('works once per frame, and not after it was stopped', () => {
  const frames: FrameRequestCallback[] = []
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) =>
    frames.push(cb),
  )
  vi.stubGlobal('cancelAnimationFrame', () => frames.pop())
  const work = vi.fn()
  const { ask, stop } = createFrameTask(work)
  ask()
  ask()
  expect(frames).toHaveLength(1)
  frames.pop()?.(0)
  expect(work).toHaveBeenCalledTimes(1)
  ask()
  stop()
  expect(frames).toHaveLength(0)
  vi.unstubAllGlobals()
})
