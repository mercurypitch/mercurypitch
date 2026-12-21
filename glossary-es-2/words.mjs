// words.mjs <repo>: how often each content word shows in the English of
// every *.messages.ts of the phone's surfaces, to find terms the
// glossary has no row for.
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
const repo = process.argv[2]
const files = execSync(`git -C ${repo} ls-tree -r origin/main --name-only`).toString().split('\n').filter((f) => /messages\.ts$/.test(f) && !/beside-cue|glass-game/.test(f))
const count = new Map(); const where = new Map()
const stop = new Set('the a an and or to of in on it is you your that this with for as at from by be are was not no one its his her he she they them their then than so if up out off all any can do does has have had will would each more less most after before while when where what which who how there here now again back only just still over under into about'.split(' '))
for (const f of files) {
  const src = execSync(`git -C ${repo} show origin/main:${f}`, { maxBuffer: 1e8 }).toString()
  const body = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  for (const m of body.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)) {
    const s = m[1] ?? m[2]
    if (!/[a-z]/.test(s) || /^i18n:|^@\/|^\.\.?\//.test(s)) continue
    for (const w of s.toLowerCase().match(/[a-z][a-z'’-]+/g) ?? []) {
      if (stop.has(w)) continue
      count.set(w, (count.get(w) ?? 0) + 1)
      if (!where.has(w)) where.set(w, new Set())
      where.get(w).add(f.split('/').pop().replace('.messages.ts', ''))
    }
  }
}
const g = readFileSync(process.argv[3], 'utf8').toLowerCase()
const rows = [...count].filter(([w, n]) => n >= 4).sort((a, b) => b[1] - a[1])
const missing = rows.filter(([w]) => !new RegExp(`\\b${w.replace(/s$/, '')}`).test(g))
console.log(`files ${files.length}, words seen 4+ ${rows.length}, not in the glossary ${missing.length}`)
console.log(missing.map(([w, n]) => `${w} ${n} [${[...where.get(w)].slice(0, 4).join(', ')}]`).join('\n'))
