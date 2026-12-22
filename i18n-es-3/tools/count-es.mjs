// count-es.mjs <worktree> <files...>: messages and strings in Spanish catalogs (registerCatalog's object).
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const W = process.argv[2]
const ts = createRequire(W + '/')('typescript')
let keys = 0, strings = 0
for (const f of process.argv.slice(3)) {
  const src = ts.createSourceFile(f, readFileSync(`${W}/${f}`, 'utf8'), ts.ScriptTarget.Latest, true)
  const visit = (n) => {
    if (ts.isCallExpression(n) && n.expression.getText() === 'registerCatalog') {
      let obj = n.arguments[1]
      while (obj && !ts.isObjectLiteralExpression(obj)) obj = obj.expression
      for (const p of obj.properties) {
        keys += 1
        const count = (m) => {
          if (ts.isPropertyAssignment(m)) count(m.initializer)
          else if (ts.isStringLiteral(m) || ts.isNoSubstitutionTemplateLiteral(m)) strings += 1
          else ts.forEachChild(m, count)
        }
        count(p.initializer)
      }
      return
    }
    ts.forEachChild(n, visit)
  }
  visit(src)
}
console.log(process.argv.length - 3, 'catalogs', keys, 'messages', strings, 'strings')
