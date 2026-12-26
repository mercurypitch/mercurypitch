// The script every page carries, run in a scope that has had the functions
// taken away, as LG's 2022 televisions (Chromium 87) come without them. Each
// answer is held against this Node's own function.

import { webcrypto } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'
import { beforeAll, describe, expect, it } from 'vitest'
import { olderBrowsersPlugin, olderBrowsersScript } from './older-browsers'

const TAKE_AWAY = `
  for (const list of [Array.prototype, Object.getPrototypeOf(Uint8Array.prototype)]) {
    delete list.at
    delete list.findLast
    delete list.findLastIndex
  }
  delete String.prototype.at
  delete Object.hasOwn
  delete globalThis.structuredClone
  globalThis.AbortSignal = class {
    constructor(aborted) { this.aborted = aborted }
  }
`

/** A canvas that writes down each stroke, without roundRect: Chrome 99. */
const PEN = `
  globalThis.CanvasRenderingContext2D = class {
    strokes = []
    moveTo(...at) { this.strokes.push(['move', ...at]) }
    arcTo(...at) { this.strokes.push(['corner', ...at]) }
    closePath() { this.strokes.push(['close']) }
  }
  const drawn = (...box) => {
    const pen = new CanvasRenderingContext2D()
    pen.roundRect(...box)
    return JSON.stringify(pen.strokes)
  }
`

/** A scope like a 2022 television's, with `script` run in it. */
function television(script: string): (code: string) => unknown {
  const scope = createContext({
    Blob,
    DOMException,
    // Without randomUUID, which Chromium has since 92.
    crypto: {
      getRandomValues: (bytes: Uint8Array) => webcrypto.getRandomValues(bytes),
    },
  })
  runInContext(TAKE_AWAY + PEN, scope)
  runInContext(script, scope)
  return (code) => runInContext(code, scope) as unknown
}

let script = ''
let run: (code: string) => unknown

beforeAll(async () => {
  script = await olderBrowsersScript()
  run = television(script)
})

/** The same answer as this Node's own function gives. */
function expectSame(code: string): void {
  const own = runInContext(code, createContext({})) as unknown
  // Through JSON: the two scopes' arrays are not each other's.
  expect(JSON.stringify(run(code)), code).toBe(JSON.stringify(own))
}

describe('what a 2022 television gets', () => {
  it('starts without the functions, or this file proves nothing', () => {
    const bare = television('')
    expect(bare(`typeof [].at + typeof ''.at + typeof Object.hasOwn`)).toBe(
      'undefinedundefinedundefined',
    )
    expect(bare('typeof [].findLast + typeof structuredClone')).toBe(
      'undefinedundefined',
    )
    expect(bare('typeof crypto.randomUUID')).toBe('undefined')
  })

  it('reads a list from either end', () => {
    expectSame('[[1, 2, 3].at(-1), [1, 2, 3].at(0), [1, 2, 3].at(1.9)]')
    expectSame('[[1, 2].at(2) === undefined, [1, 2].at(-3) === undefined]')
    expectSame('[[].at(-1) === undefined, [4, 5].at(NaN), [4, 5].at()]')
    expectSame('["song".at(-1), "song".at(0), "".at(0) === undefined]')
    expectSame('[new Float32Array([0.5, 2]).at(-1), new Uint8Array(3).at(-3)]')
  })

  it('finds the last one that fits', () => {
    expectSame('[1, 2, 3, 4].findLast((n) => n % 2 === 1)')
    expectSame('[1, 2, 3, 4].findLastIndex((n) => n % 2 === 1)')
    expectSame('[[1, 2].findLast((n) => n > 5) === undefined]')
    expectSame(
      '[[1, 2].findLastIndex((n) => n > 5), [].findLastIndex(Boolean)]',
    )
    expectSame('new Uint8Array([7, 8, 9]).findLastIndex((n) => n < 9)')
    expectSame(
      'const seen = []; [5, 6].findLast((n, i, all) => { seen.push([n, i, all.length]) }); seen',
    )
  })

  it("tells an object's own keys from the inherited ones", () => {
    expectSame(
      `[Object.hasOwn({ a: 1 }, 'a'), Object.hasOwn({}, 'toString'), Object.hasOwn(Object.create(null), 'a')]`,
    )
  })

  it('makes a random id in the standard form, a new one each time', () => {
    const ids = run('Array.from({ length: 200 }, () => crypto.randomUUID())')
    const list = Array.from(ids as string[])
    for (const id of list) {
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      )
    }
    expect(new Set(list).size).toBe(200)
  })

  it('copies plain data all the way down', () => {
    expect(
      run(`
        const from = { list: [1, { deep: true }], at: new Date(5), none: undefined }
        from.itself = from
        const to = structuredClone(from)
        to.list[1].deep = false
        from.list[1].deep && to.itself === to && to.at !== from.at &&
          to.at.getTime() === 5 && 'none' in to && to.list.length === 2
      `),
    ).toBe(true)
    expect(
      run(`
        const map = structuredClone(new Map([['a', new Set([1, 2])]]))
        map.get('a').has(2) && map.size === 1
      `),
    ).toBe(true)
    expect(
      run(`
        const sound = new Float32Array([1, 2, 3, 4]).subarray(1, 3)
        const twin = structuredClone(sound)
        twin[0] = 9
        sound[0] === 2 && twin.length === 2 && twin[1] === 3
      `),
    ).toBe(true)
  })

  it('stops at what it cannot copy, instead of giving back an empty one', () => {
    expect(() => run('structuredClone(new Error("lost"))')).toThrow(
      'could not be cloned',
    )
    expect(() => run('structuredClone({ press() {} })')).toThrow(
      'could not be cloned',
    )
  })

  it('stops work that was called off', () => {
    expect(run('new AbortSignal(false).throwIfAborted()')).toBeUndefined()
    expect(() => run('new AbortSignal(true).throwIfAborted()')).toThrow(
      'aborted',
    )
  })

  it('draws a box with round corners', () => {
    const box = (...corners: number[]) => [
      ['move', 10 + corners[0], 20],
      ['corner', 110, 20, 110, 60, corners[1]],
      ['corner', 110, 60, 10, 60, corners[2]],
      ['corner', 10, 60, 10, 20, corners[3]],
      ['corner', 10, 20, 110, 20, corners[0]],
      ['close'],
    ]
    const drawn = (rest: string): unknown =>
      JSON.parse(run(`drawn(10, 20, 100, 40${rest})`) as string)
    expect(drawn('')).toEqual(box(0, 0, 0, 0))
    expect(drawn(', 5')).toEqual(box(5, 5, 5, 5))
    expect(drawn(', [1, 2, 3, 4]')).toEqual(box(1, 2, 3, 4))
    expect(drawn(', [1, 2]')).toEqual(box(1, 2, 1, 2))
    // Rounder than the box is high: all four shrink to half of it.
    expect(drawn(', 80')).toEqual(box(20, 20, 20, 20))
    expect(drawn(', [80, 0, 0, 0]')).toEqual(box(40, 0, 0, 0))
  })

  it('stays out of for...in', () => {
    expect(
      run(
        'const keys = []; for (const key in [1]) keys.push(key); keys.join()',
      ),
    ).toBe('0')
  })
})

it("leaves a newer browser's own functions alone", () => {
  const scope = createContext({ crypto: webcrypto })
  const names =
    '[Array.prototype.at, Array.prototype.findLast, String.prototype.at, Object.hasOwn, crypto.randomUUID]'
  const before = Array.from(runInContext(names, scope) as unknown[])
  runInContext(script, scope)
  const after = Array.from(runInContext(names, scope) as unknown[])
  expect(before.every((own) => typeof own === 'function')).toBe(true)
  expect(after.every((own, place) => own === before[place])).toBe(true)
})

it('is written into the head as a plain script, ahead of the modules', async () => {
  const hook = olderBrowsersPlugin().transformIndexHtml as (
    html: string,
    page: { filename: string },
  ) => Promise<
    { tag: string; attrs: object; children: string; injectTo: string }[]
  >
  const [tag] = await hook('', { filename: '/site/karaoke-night.html' })
  expect(tag).toMatchObject({ tag: 'script', injectTo: 'head' })
  // type="module" or defer would put it in line with the modules again.
  expect(Object.keys(tag.attrs)).toEqual(['data-older-browsers'])
  expect(tag.children).toBe(script)
  expect(script).not.toContain('</script')

  // The Cast receiver's own policy blocks a script in the page, so its entry
  // imports the file, ahead of everything else it imports.
  expect(await hook('', { filename: '/site/cast-receiver.html' })).toEqual([])
  const entry = readFileSync('src/cast-receiver/main.ts', 'utf8')
  expect(/^import .*$/m.exec(entry)?.[0]).toBe("import '@/lib/older-browsers'")
})
