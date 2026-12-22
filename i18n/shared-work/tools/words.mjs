// words.mjs <commit> <file>...: every string of a file at a commit that a
// person could read, with its line: JSX text, string literals and templates,
// without imports, ids, class names, test ids and event names.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
const require = createRequire(import.meta.url)
const ts = require('/opt/node-tools/node_modules/typescript')
const [commit, ...files] = process.argv.slice(2)
const git = (f) => execFileSync('git', ['-C', '/home/user/mercurypitch', 'show', `${commit}:${f}`], { encoding: 'utf8', maxBuffer: 1e8 })
const SKIP_ATTR = new Set(['class', 'className', 'data-testid', 'id', 'type', 'role', 'href', 'rel', 'target', 'd', 'viewBox', 'fill', 'stroke', 'for', 'name', 'src', 'style', 'key', 'as', 'variant', 'kind', 'size', 'stroke-linecap', 'stroke-linejoin'])
const words = (t) => /[A-Za-z]{2,}/u.test(t) && (/\s/u.test(t.trim()) || /^[A-Z][a-z]/u.test(t.trim()) || /[….?!]$/u.test(t.trim()))
let total = 0
for (const f of files) {
  let src
  try { src = git(f) } catch { console.log(`== ${f}: not on this commit`); continue }
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const out = []
  const at = (n) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1
  const visit = (n) => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return
    if (ts.isJsxAttribute(n) && SKIP_ATTR.has(n.name.getText())) return
    if (ts.isCallExpression(n)) {
      const name = n.expression.getText()
      if (/^(trackEvent|console\.|querySelector|describe|it|expect|addEventListener|matchMedia|require|import)/u.test(name) || /\.(querySelector|querySelectorAll|matches|closest|addEventListener|removeEventListener|setAttribute|getAttribute)$/u.test(name)) return
    }
    if (ts.isJsxText(n)) { const t = n.text.replace(/\s+/gu, ' ').trim(); if (/[A-Za-z]{2,}/u.test(t)) out.push([at(n), 'jsx', t]) }
    else if (ts.isStringLiteralLike(n)) { if (words(n.text)) out.push([at(n), ts.isJsxAttribute(n.parent) ? `@${n.parent.name.getText()}` : 'str', n.text]) }
    else if (ts.isTemplateExpression(n)) {
      const t = n.head.text + n.templateSpans.map((s) => `\${${s.expression.getText().replace(/\s+/gu, ' ').slice(0, 60)}}${s.literal.text}`).join('')
      if (/[A-Za-z]{2,}/u.test(n.head.text + n.templateSpans.map((s) => s.literal.text).join(' '))) out.push([at(n), 'tpl', t])
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
  total += out.length
  console.log(`== ${f} (${src.split('\n').length} lines, ${out.length} strings)`)
  for (const [l, k, t] of out) console.log(`${String(l).padStart(5)} ${k.padEnd(12)} ${t.slice(0, 230)}`)
}
console.log(`total ${total}`)
