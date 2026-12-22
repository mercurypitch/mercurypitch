// reach.mjs <commit> <distDir> <out.tsv> [list file]: every readable string of the app's own source
// (src, packages, apps/mercurypitch/src) at a commit that the bundle in distDir still carries, by file.
// A template counts by its longest literal piece. One row per string: file, line, kind, text, chunks.
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
const require = createRequire(import.meta.url)
const ts = require('/opt/node-tools/node_modules/typescript')
const [commit, dist, out, list] = process.argv.slice(2)
const REPO = '/home/user/mercurypitch'
const sh = (...a) => execFileSync('git', ['-C', REPO, ...a], { encoding: 'utf8', maxBuffer: 1e9 })
const files = (list && existsSync(list) ? readFileSync(list, 'utf8') : sh('ls-tree', '-r', '--name-only', commit, 'src', 'packages', 'apps/mercurypitch/src'))
  .trim().split('\n').filter((f) => /\.tsx?$/u.test(f) && !/\.(test|spec|d)\.tsx?$/u.test(f) && !/\/(tests|e2e|__tests__)\//u.test(f) && !/\.messages(\.[a-z]{2})?\.ts$/u.test(f) && !/^src\/(admin|studio)\//u.test(f))
const js = []
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.js$/u.test(e.name)) js.push([e.name.replace(/-[\w-]{8}\.js$/u, ''), readFileSync(p, 'utf8')]) } }
walk(dist)
// Every literal of the bundle, by its own text: a template's pieces too.
const seen = new Map()
for (const [name, text] of js) {
  const sf = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
  const one = (t) => { let s = seen.get(t); if (!s) seen.set(t, (s = new Set())); s.add(name) }
  const plain = (t) => t.replace(/&lt;/gu, '<').replace(/&gt;/gu, '>').replace(/&quot;/gu, '"').replace(/&#39;/gu, "'").replace(/&nbsp;/gu, '\u00a0').replace(/&amp;/gu, '&')
  const add = (t) => {
    if (!/[A-Za-z]{2,}/u.test(t)) return
    one(t)
    if (!t.includes('<')) return
    // Markup: its texts, and the values of its attributes.
    for (const piece of t.split(/<[^>]*>/u)) if (/[A-Za-z]{2,}/u.test(piece)) one(plain(piece))
    for (const m of t.matchAll(/(?:aria-label|title|placeholder|alt|label|content|value|aria-description|aria-roledescription)=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gu)) one(plain(m[1] ?? m[2] ?? m[3]))
  }
  const visit = (n) => {
    if (n.kind === ts.SyntaxKind.StringLiteral || n.kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral) add(n.text)
    else if (n.kind === ts.SyntaxKind.TemplateHead || n.kind === ts.SyntaxKind.TemplateMiddle || n.kind === ts.SyntaxKind.TemplateTail) add(n.text)
    ts.forEachChild(n, visit)
  }
  visit(sf)
}
const norm = (t) => t.replace(/\s+/gu, ' ').trim()
const byNorm = new Map(); for (const [k, v] of seen) { const n = norm(k); byNorm.set(n, new Set([...(byNorm.get(n) ?? []), ...v])) }
const inBundle = (t) => {
  const n = norm(t); return byNorm.has(n) ? [...byNorm.get(n)] : null
}
const SKIP_ATTR = new Set(['class', 'className', 'data-testid', 'id', 'type', 'role', 'href', 'rel', 'target', 'd', 'viewBox', 'fill', 'stroke', 'for', 'name', 'src', 'style', 'key', 'as', 'variant', 'kind', 'size', 'stroke-linecap', 'stroke-linejoin'])
const words = (t) => /[A-Za-z]{2,}/u.test(t) && (/\s/u.test(t.trim()) || /^[A-Z][a-z]/u.test(t.trim()) || /[….?!]$/u.test(t.trim()))
const rows = []
const raw = execFileSync('git', ['-C', REPO, 'cat-file', '--batch'], { input: files.map((f) => `${commit}:${f}\n`).join(''), maxBuffer: 1e9 })
const text = new Map(); { let at = 0; for (const f of files) { const nl = raw.indexOf(10, at); const head = raw.subarray(at, nl).toString(); const size = Number(head.split(' ')[2]); if (head.endsWith('missing')) { at = nl + 1; continue } text.set(f, raw.subarray(nl + 1, nl + 1 + size).toString('utf8')); at = nl + 1 + size + 1 } }
for (const f of files) {
  const src = text.get(f); if (src === undefined) continue
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const at = (n) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1
  const put = (n, kind, t, probe = t) => { const where = inBundle(probe); if (where) rows.push([f, at(n), kind, norm(t), where.slice(0, 3).join(',')]) }
  const visit = (n) => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isLiteralTypeNode(n)) return
    if (ts.isJsxAttribute(n) && SKIP_ATTR.has(n.name.getText())) return
    if (ts.isCallExpression(n)) {
      const name = n.expression.getText()
      if (/^(trackEvent|console\.|querySelector|matchMedia|require|import|lazy)/u.test(name) || /\.(querySelector|querySelectorAll|matches|closest|addEventListener|removeEventListener|setAttribute|getAttribute|warn|info|debug)$/u.test(name)) return
    }
    if (ts.isJsxText(n)) { const t = norm(n.text); if (/[A-Za-z]{2,}/u.test(t)) put(n, 'jsx', t) }
    else if (ts.isStringLiteralLike(n)) { if (words(n.text)) { const thrown = ts.isNewExpression(n.parent) && /Error$/u.test(n.parent.expression.getText()); put(n, ts.isJsxAttribute(n.parent) ? `@${n.parent.name.getText()}` : thrown ? 'error' : 'str', n.text) } }
    else if (ts.isTemplateExpression(n)) {
      const pieces = [n.head.text, ...n.templateSpans.map((s) => s.literal.text)]
      if (words(pieces.join(' '))) { const longest = pieces.slice().sort((a, b) => b.length - a.length)[0]; const thrown = ts.isNewExpression(n.parent) && /Error$/u.test(n.parent.expression.getText()); put(n, thrown ? 'error' : 'tpl', n.head.text + n.templateSpans.map((s) => `\${${norm(s.expression.getText()).slice(0, 40)}}${s.literal.text}`).join(''), longest) }
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
}
writeFileSync(out, rows.map((r) => r.join('\t')).join('\n') + '\n')
const per = new Map(); for (const r of rows) per.set(r[0], (per.get(r[0]) ?? 0) + 1)
console.log(files.length, 'files read,', js.length, 'chunks,', rows.length, 'strings in the bundle, from', per.size, 'files')
