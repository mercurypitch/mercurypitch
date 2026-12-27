// ============================================================
// Stage polyfills — built-ins older TV browsers lack
// ============================================================
//
// Imported first by stage/stage.ts and stage/video-lyrics.ts so the app's
// shared stage and song-name code runs unchanged on older Chromium TVs.

function def(proto: object, name: string, value: unknown): void {
  if (typeof (proto as Record<string, unknown>)[name] !== 'function') {
    Object.defineProperty(proto, name, {
      configurable: true,
      writable: true,
      value,
    })
  }
}

def(Array.prototype, 'at', function (this: unknown[], index: number): unknown {
  const from = Math.trunc(index) || 0
  return this[from < 0 ? this.length + from : from]
})

def(Array.prototype, 'findLastIndex', function <
  T,
>(this: T[], pred: (v: T, i: number, a: T[]) => unknown, thisArg?: unknown): number {
  for (let i = this.length - 1; i >= 0; i -= 1) {
    const ok = Boolean(pred.call(thisArg, this[i], i, this))
    if (ok) return i
  }
  return -1
})

const flatten = (list: unknown[], depth: number, out: unknown[]): void => {
  for (let i = 0; i < list.length; i += 1) {
    if (!(i in list)) continue
    const item = list[i]
    if (depth > 0 && Array.isArray(item)) flatten(item, depth - 1, out)
    else out.push(item)
  }
}
def(Array.prototype, 'flat', function (this: unknown[], depth = 1): unknown[] {
  const out: unknown[] = []
  flatten(this, depth < 0 ? 0 : Math.floor(depth), out)
  return out
})

def(Array.prototype, 'flatMap', function <
  T,
  U,
>(this: T[], map: (v: T, i: number, a: T[]) => U | readonly U[], thisArg?: unknown): U[] {
  const out: U[] = []
  for (let i = 0; i < this.length; i += 1) {
    if (!(i in this)) continue
    const mapped = map.call(thisArg, this[i], i, this)
    if (Array.isArray(mapped)) out.push(...mapped)
    else out.push(mapped as U)
  }
  return out
})

def(
  String.prototype,
  'matchAll',
  function (
    this: string,
    pattern: RegExp | string,
  ): IterableIterator<RegExpExecArray> {
    if (pattern instanceof RegExp && !pattern.global) {
      throw new TypeError('matchAll called with a non-global RegExp')
    }
    const flags = pattern instanceof RegExp ? pattern.flags : 'g'
    const re = new RegExp(
      pattern instanceof RegExp ? pattern.source : pattern,
      flags.indexOf('g') === -1 ? `${flags}g` : flags,
    )
    if (pattern instanceof RegExp) re.lastIndex = pattern.lastIndex
    const matches: RegExpExecArray[] = []
    for (let m = re.exec(this); m !== null; m = re.exec(this)) {
      matches.push(m)
      if (m[0].length === 0) re.lastIndex += 1
    }
    return matches[Symbol.iterator]()
  },
)

def(
  String.prototype,
  'padStart',
  function (this: string, length: number, fill = ' '): string {
    let pad = ''
    while (pad.length < length - this.length) pad += fill
    return pad.slice(0, Math.max(0, length - this.length)) + this
  },
)

def(String.prototype, 'trimEnd', function (this: string): string {
  return this.replace(/\s+$/, '')
})

export {}
