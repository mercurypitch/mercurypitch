// seen.mjs <worktree> <sweepDir>[,<sweepDir>...] <catalog files...>: which texts of the
// Spanish catalogs a walk's sweeps drew (placeholders stand for anything), per catalog,
// and the ones no picture showed.
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
const [, , W, dirs, ...files] = process.argv
const ts = createRequire(W + '/')('typescript')
const norm = (s) => s.replace(/[\u00a0\u202f]/gu, ' ').replace(/\s+/gu, ' ').trim()
const drawn = new Set()
for (const d of dirs.split(','))
  for (const f of readdirSync(d).filter((n) => /^sweep-es-.*\.json$/u.test(n))) {
    const states = JSON.parse(readFileSync(`${d}/${f}`, 'utf8'))
    for (const s of Object.values(states)) for (const t of s.texts ?? []) drawn.add(norm(t.text))
  }
const all = [...drawn]
const blob = all.join('\n').toLowerCase()
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
let total = 0, hit = 0
for (const f of files) {
  const src = ts.createSourceFile(f, readFileSync(`${W}/${f}`, 'utf8'), ts.ScriptTarget.Latest, true)
  const missing = []
  let n = 0, seen = 0
  const visit = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === 'registerCatalog') {
      let obj = node.arguments[1]
      while (obj && !ts.isObjectLiteralExpression(obj)) obj = obj.expression
      for (const p of obj.properties) {
        const walk = (m) => {
          if (ts.isPropertyAssignment(m)) return walk(m.initializer)
          if (ts.isStringLiteral(m) || ts.isNoSubstitutionTemplateLiteral(m)) {
            n += 1
            const text = norm(m.text)
            const re = new RegExp(text.split(/\{[^}]+\}/u).map((x) => esc(x)).join('.{0,160}?'), 'iu')
            if (blob.includes(text.toLowerCase()) || re.test(blob)) seen += 1
            else missing.push(`${p.name.getText()}: ${m.text}`)
          } else ts.forEachChild(m, walk)
        }
        walk(p.initializer)
      }
      return
    }
    ts.forEachChild(node, visit)
  }
  visit(src)
  total += n; hit += seen
  console.log(`${String(seen).padStart(4)} of ${String(n).padStart(4)}  ${f}`)
  if (process.env.SHOW) for (const m of missing) console.log('        ', m)
}
console.log(`${hit} of ${total} texts drawn, from ${all.length} different texts on the pictures`)
