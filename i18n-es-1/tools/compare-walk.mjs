// compare-walk.mjs <outEn> <outEs>: what the Spanish screens break that the
// English ones do not, and every text the two share (English left behind).
import { readdirSync, readFileSync } from 'node:fs'
import { compare } from './lang-kit.mjs'
const [enDir, esDir] = process.argv.slice(2)
const read = (dir, lang) => Object.assign({}, ...readdirSync(dir).filter((f) => f.startsWith(`sweep-${lang}-`)).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))))
const en = read(enDir, 'en'), es = read(esDir, 'es')
console.log(`states: en ${Object.keys(en).length}, es ${Object.keys(es).length}; missing in es: ${Object.keys(en).filter((k) => !(k in es)).join(', ') || 'none'}; missing in en: ${Object.keys(es).filter((k) => !(k in en)).join(', ') || 'none'}`)
console.log('\n## Broken in Spanish only, or on more lines')
for (const row of new Set(compare(en, es))) console.log(row)
console.log('\n## The same words in both (English left, or a kept name)')
const same = new Map()
for (const [state, now] of Object.entries(es)) {
  const was = new Set((en[state]?.texts ?? []).map((t) => t.text))
  for (const t of now.texts) if (/\p{L}{2,}/u.test(t.text) && was.has(t.text)) same.set(t.text, [...(same.get(t.text) ?? []), state])
}
for (const [text, states] of same) console.log(`"${text}"  ${states.length} of them, first ${states[0]}`)
