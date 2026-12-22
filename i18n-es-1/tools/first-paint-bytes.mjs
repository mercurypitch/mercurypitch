// first-paint-bytes.mjs <before dist> <after dist>: each page's first paint in
// bytes, before and after, measured the way assert-first-paint-budgets.mjs
// measures it, with its ceiling and the room left, and the chunks that changed
// on the pages that grew.
import {
  FIRST_PAINT_BUDGETS_KB,
  measureFirstPaint,
} from '/home/user/wt/i18n-es-1/scripts/assert-first-paint-budgets.mjs'

const [before, after] = process.argv.slice(2)
const a = await measureFirstPaint(before)
const b = await measureFirstPaint(after)
const names = [...new Set([...a.keys(), ...b.keys()])].sort()
const base = (file) => file.replace(/-[A-Za-z0-9_-]{8}\.js$/, '.js')
console.log(
  'page'.padEnd(40),
  'before'.padStart(9),
  'after'.padStart(9),
  'delta'.padStart(7),
  'ceiling'.padStart(9),
  'left'.padStart(8),
  ' i18n chunk',
)
for (const name of names) {
  const x = a.get(name)
  const y = b.get(name)
  const budget = FIRST_PAINT_BUDGETS_KB[name]
  const ceiling = budget === undefined ? null : budget * 1024
  const i18n = (y?.chunks ?? []).some((c) => /(^|\/)i18n-[^/]+\.js$/.test(c.file))
  console.log(
    name.padEnd(40),
    String(x?.bytes ?? '-').padStart(9),
    String(y?.bytes ?? '-').padStart(9),
    String((y?.bytes ?? 0) - (x?.bytes ?? 0)).padStart(7),
    String(ceiling ?? '-').padStart(9),
    String(ceiling === null ? '-' : ceiling - (y?.bytes ?? 0)).padStart(8),
    i18n ? ' yes' : ' no',
  )
  if (x && y && x.bytes !== y.bytes) {
    const before = new Map(x.chunks.map((c) => [base(c.file), c.bytes]))
    const afterMap = new Map(y.chunks.map((c) => [base(c.file), c.bytes]))
    for (const key of [...new Set([...before.keys(), ...afterMap.keys()])].sort()) {
      const p = before.get(key)
      const q = afterMap.get(key)
      if (p !== q) console.log('    ', key.padEnd(52), String(p ?? '-').padStart(9), String(q ?? '-').padStart(9), String((q ?? 0) - (p ?? 0)).padStart(7))
    }
  }
}
