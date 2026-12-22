// self-container.mjs <root>: every rule inside an @container block whose subject is the element that
// declares that container. Such a rule never applies.
import { existsSync, readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
const root = process.argv[2]
const files = execSync("git ls-files '*.css'", { cwd: root, encoding: 'utf8' }).trim().split('\n')
/** Blocks of a stylesheet: [prelude, body, parents]. */
function* blocks(css, parents = []) {
  let i = 0
  while (i < css.length) {
    const open = css.indexOf('{', i)
    if (open === -1) return
    let depth = 1, end = open + 1
    for (; depth > 0 && end < css.length; end += 1) { if (css[end] === '{') depth += 1; if (css[end] === '}') depth -= 1 }
    const prelude = css.slice(i, open).split(';').pop().trim()
    const body = css.slice(open + 1, end - 1)
    yield [prelude, body, parents]
    yield* blocks(body, [...parents, prelude])
    i = end
  }
}
const subjects = (prelude) => prelude.split(/,(?![^(]*\))/u).map((s) => s.trim().split(/\s*[>+~]\s*|\s+(?![^([]*[)\]])/u).pop())
const classes = (compound) => compound.replace(/:(?:has|not)\([^()]*(?:\([^()]*\)[^()]*)*\)/gu, '').match(/\.[\w-]+/gu) ?? []
let found = 0
for (const file of files.filter((f) => existsSync(`${root}/${f}`))) {
  const css = readFileSync(`${root}/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//gu, '')
  const all = [...blocks(css)]
  const named = new Map(), anonymous = []
  for (const [prelude, body, parents] of all) {
    if (prelude.startsWith('@')) continue
    const own = body.replace(/\{[^{}]*\}/gu, '')
    const short = /(?:^|;)\s*container\s*:\s*([\w-]+)\s*(?:\/\s*([\w-]+))?/u.exec(own)
    const name = short?.[1] ?? /(?:^|;)\s*container-name\s*:\s*([\w-]+)/u.exec(own)?.[1]
    const typed = short !== null || /container-type\s*:\s*(?:inline-size|size)/u.test(own)
    if (!typed && !name) continue
    for (const s of subjects(prelude)) for (const c of classes(s)) { if (name && name !== 'none') named.set(name, [...(named.get(name) ?? []), c]); else anonymous.push(c) }
  }
  for (const [prelude, , parents] of all) {
    if (prelude.startsWith('@')) continue
    for (const p of parents) {
      const q = /^@container\s+(?:([\w-]+)\s+)?\(/u.exec(p)
      if (q === null) continue
      const own = q[1] ? (named.get(q[1]) ?? []) : anonymous
      for (const s of subjects(prelude)) if (classes(s).some((c) => own.includes(c))) { found += 1; console.log(`${file}: ${p.slice(0, 60)} { ${prelude.replace(/\s+/gu, ' ').slice(0, 90)} }`) }
    }
  }
}
console.log(files.length, 'sheets,', found, 'rules on their own container')
