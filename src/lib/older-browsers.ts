// ============================================================
// What the oldest browsers we promise do not have yet
// ============================================================
//
// LG's televisions of 2022 came with Chromium 87, from November 2020 (webOS 22),
// and a television often keeps the browser it came with. The app is built for
// today's, so the first `list.at(-1)` on the way to the first screen stopped it
// there. This adds the missing standard functions, each only where the browser
// has none of its own.
//
// It has no imports, so that it can run in two places:
//   - in every page: tools/older-browsers.ts writes it into the head as a plain
//     script, ahead of every module. The Cast receiver's page allows no such
//     script, so its entry imports this file first;
//   - in a worker, which has a global scope of its own: one that needs a
//     function from here has to import this file. None does yet.
//
// What may be used without being added here is checked in the built files, by
// scripts/assert-oldest-browser.mjs. A new entry goes into both, and into
// tools/older-browsers.test.ts, which runs this in a browser scope that has had
// the functions taken away.

/** Any function this file adds: `this` is the object it is called on. */
type Added = (this: never, ...args: never[]) => unknown

/** Adds `fill` to each target that has no `name`, as the standard defines it:
 *  hidden from for...in. */
function add(targets: readonly object[], name: string, fill: Added): void {
  for (const target of targets) {
    if (name in target) continue
    Object.defineProperty(target, name, {
      value: fill,
      configurable: true,
      writable: true,
    })
  }
}

const lists = [
  Array.prototype,
  Object.getPrototypeOf(Uint8Array.prototype) as object,
]

// Chrome 92
add(
  [...lists, String.prototype],
  'at',
  function (this: ArrayLike<unknown>, index: number) {
    const whole = Math.trunc(index) || 0
    return this[whole < 0 ? whole + this.length : whole]
  },
)

// Chrome 93
add([Object], 'hasOwn', (target: object, key: PropertyKey) =>
  Object.prototype.hasOwnProperty.call(target, key),
)

/** The last place the test holds for, or -1. */
function lastIndex(
  list: ArrayLike<unknown>,
  test: (item: unknown, index: number, list: ArrayLike<unknown>) => boolean,
  self: unknown,
): number {
  let index = list.length - 1
  while (index >= 0 && !test.call(self, list[index], index, list)) index -= 1
  return index
}

// Chrome 97
add(
  lists,
  'findLastIndex',
  function (this: ArrayLike<unknown>, test: () => boolean, self?: unknown) {
    return lastIndex(this, test, self)
  },
)
add(
  lists,
  'findLast',
  function (this: ArrayLike<unknown>, test: () => boolean, self?: unknown) {
    return this[lastIndex(this, test, self)]
  },
)

// Chrome 92, and there on secure pages alone.
const { crypto: random } = globalThis
if (typeof random === 'object') {
  add([random], 'randomUUID', () => {
    const bytes = random.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    return Array.from(bytes, (byte, place) =>
      (byte + 0x100)
        .toString(16)
        .slice(1)
        .padStart([4, 6, 8, 10].includes(place) ? 3 : 2, '-'),
    ).join('')
  })
}

function refuse(value: unknown): never {
  throw new DOMException(
    `${String(value)} could not be cloned.`,
    'DataCloneError',
  )
}

/** A copy of what the app hands to structuredClone: plain data, dates, maps,
 *  sets and sound buffers. A file cannot change, so its copy is itself. */
function copy(value: unknown, seen: Map<unknown, unknown>): unknown {
  if (typeof value === 'function' || typeof value === 'symbol') refuse(value)
  if (typeof value !== 'object' || value === null) return value
  if (seen.has(value)) return seen.get(value)
  const keep = <T>(made: T): T => {
    seen.set(value, made)
    return made
  }
  if (Array.isArray(value)) {
    const made = keep(new Array<unknown>(value.length))
    for (const key of Object.keys(value)) {
      made[key as never] = copy(value[key as never], seen) as never
    }
    return made
  }
  if (value instanceof Date) return keep(new Date(value.getTime()))
  if (value instanceof RegExp)
    return keep(new RegExp(value.source, value.flags))
  if (value instanceof ArrayBuffer) return keep(value.slice(0))
  if (ArrayBuffer.isView(value)) {
    const view = value as Uint8Array
    const Kind = view.constructor as Uint8ArrayConstructor
    const buffer = copy(view.buffer, seen) as ArrayBuffer
    return keep(
      new Kind(buffer, view.byteOffset, view.length ?? view.byteLength),
    )
  }
  if (value instanceof Map) {
    const made = keep(new Map<unknown, unknown>())
    value.forEach((item, key) => made.set(copy(key, seen), copy(item, seen)))
    return made
  }
  if (value instanceof Set) {
    const made = keep(new Set<unknown>())
    value.forEach((item) => made.add(copy(item, seen)))
    return made
  }
  if (value instanceof Blob) return value
  // Better to stop than to hand back an empty copy of what this doesn't know.
  if (Object.prototype.toString.call(value) !== '[object Object]') refuse(value)
  const made = keep<Record<string, unknown>>({})
  for (const [key, item] of Object.entries(value)) made[key] = copy(item, seen)
  return made
}

// Chrome 98
add([globalThis], 'structuredClone', (value: unknown) => copy(value, new Map()))

// Chrome 100
if (typeof AbortSignal === 'function') {
  add([AbortSignal.prototype], 'throwIfAborted', function (this: AbortSignal) {
    if (!this.aborted) return
    throw (
      (this.reason as unknown) ??
      new DOMException('signal is aborted without reason', 'AbortError')
    )
  })
}

/** A box with round corners: one radius, or up to four from the top left on.
 *  Corners that do not fit are made smaller together, as the standard says. */
function roundRect(
  this: CanvasPath,
  x: number,
  y: number,
  width: number,
  height: number,
  radii: number | readonly number[] = 0,
): void {
  const [topLeft = 0, topRight = topLeft, low = topLeft, lowLeft = topRight] =
    typeof radii === 'number' ? [radii] : radii
  const fit = (side: number, one: number, other: number): number =>
    one + other > Math.abs(side) ? Math.abs(side) / (one + other) : 1
  const scale = Math.min(
    fit(width, topLeft, topRight),
    fit(width, lowLeft, low),
    fit(height, topLeft, lowLeft),
    fit(height, topRight, low),
  )
  const right = x + width
  const foot = y + height
  this.moveTo(x + Math.sign(width) * topLeft * scale, y)
  this.arcTo(right, y, right, foot, topRight * scale)
  this.arcTo(right, foot, x, foot, low * scale)
  this.arcTo(x, foot, x, y, lowLeft * scale)
  this.arcTo(x, y, right, y, topLeft * scale)
  this.closePath()
}

// Chrome 99. A worker has no page canvas, and may have none at all.
add(
  [
    typeof CanvasRenderingContext2D === 'function' && CanvasRenderingContext2D,
    typeof OffscreenCanvasRenderingContext2D === 'function' &&
      OffscreenCanvasRenderingContext2D,
    typeof Path2D === 'function' && Path2D,
  ].flatMap((kind) => (kind === false ? [] : [kind.prototype])),
  'roundRect',
  roundRect,
)

export {}
