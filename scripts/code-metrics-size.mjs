// ============================================================
// File size, for scripts/code-metrics.mjs
// ============================================================
//
// How long each production file is, and how many cross the per-file
// ratchets of 800 and 1500 lines.
//
// A surface's messages are exempt from those ratchets: `*.messages*.ts`,
// which is a surface's English (`<surface>.messages.ts`), Cloud's
// (`<surface>.cloud.messages.ts`) and each catalog in a language
// (`<surface>.messages.<lang>.ts`). Such a file is a surface's sentences
// and nothing else. It grows with the copy, not with logic, so a count of
// lines says nothing about how hard it is to read, and splitting it to stay
// under a line would split one surface's words across files that each of
// its catalogs then has to mirror. Its lines still count in the totals, and
// the report lists it among the exempt.

/** A test, or the browser suite's code. */
export const isTest = (file) =>
  /\.(test|spec)\.tsx?$/.test(file) || file.startsWith('src/e2e/')

/** A surface's messages, its catalogs and Cloud's: `*.messages*.ts`. */
export const isSizeExempt = (file) =>
  !isTest(file) && /^[^/]*\.messages[^/]*\.ts$/.test(file.split('/').pop())

/** Which architectural layer a file belongs to, for per-layer reporting. */
export function layerOf(file) {
  if (isTest(file)) return 'test'
  if (file.startsWith('src/lib/')) return 'lib'
  if (file.startsWith('src/features/')) return 'features'
  if (file.startsWith('src/components/')) return 'components'
  if (file.startsWith('src/stores/')) return 'stores'
  if (file.startsWith('src/db/')) return 'db'
  if (file.startsWith('src/pages/')) return 'pages'
  if (file.startsWith('workers/')) return 'workers'
  if (file.startsWith('packages/') || file.startsWith('apps/'))
    return 'beside-cue'
  return 'other'
}

/**
 * The size of every file, and the counts the ratchets read.
 *
 * @param {string[]} files repository-relative paths
 * @param {(file: string) => number} linesOf how many lines a file has
 */
export function fileSizeMetrics(files, linesOf) {
  const rows = files.map((file) => ({
    file,
    lines: linesOf(file),
    layer: layerOf(file),
    exempt: isSizeExempt(file),
  }))
  const prod = rows.filter((r) => r.layer !== 'test')
  const ratcheted = prod.filter((r) => !r.exempt)
  const sorted = [...ratcheted].sort((a, b) => b.lines - a.lines)
  const total = prod.reduce((n, r) => n + r.lines, 0)

  const byLayer = {}
  for (const r of rows) {
    const l = (byLayer[r.layer] ??= {
      files: 0,
      lines: 0,
      over800: 0,
      over1500: 0,
    })
    l.files += 1
    l.lines += r.lines
    if (r.exempt) continue
    if (r.lines > 800) l.over800 += 1
    if (r.lines > 1500) l.over1500 += 1
  }

  return {
    productionFiles: prod.length,
    productionLines: total,
    testFiles: rows.length - prod.length,
    testLines: rows
      .filter((r) => r.layer === 'test')
      .reduce((n, r) => n + r.lines, 0),
    filesOver500: ratcheted.filter((r) => r.lines > 500).length,
    filesOver800: ratcheted.filter((r) => r.lines > 800).length,
    filesOver1500: ratcheted.filter((r) => r.lines > 1500).length,
    largest: sorted.slice(0, 25).map((r) => ({ file: r.file, lines: r.lines })),
    exempt: prod
      .filter((r) => r.exempt)
      .sort((a, b) => b.lines - a.lines)
      .map((r) => ({ file: r.file, lines: r.lines })),
    byLayer,
  }
}
