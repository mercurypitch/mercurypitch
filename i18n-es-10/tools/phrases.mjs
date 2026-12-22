// phrases.mjs <worktree>: which strings of the Spanish catalogs the new phrases
// find, in Cloud's modules and in the plain ones, beside what the list finds already.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'
const W = process.argv[2]
const { CLOUD_WORDS, CLOUD_WORDS_BY_LANGUAGE } = await import(`${W}/apps/mercurypitch/scripts/cloud-words.mjs`)
const NEW = [
  /\bus(?:a|ar|ado) (?:una|ninguna) canci[oó]n\b/iu,
  /\bcanciones (?:de )?este mes\b/iu,
  /\bquedan canciones\b/iu,
  /\bsepara(?:r)? (?:esta canci[oó]n|estas canciones)\b/iu,
  /\bseparar(?:la|las)? otra vez\b/iu,
  /\bcanciones que (?:importas|has importado)\b/iu,
  /\bsuscr[ií]be/iu,
]
const files = ['src', 'apps/mercurypitch/src'].flatMap((root) => readdirSync(join(W, root), { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.messages.es.ts')).map((f) => `${root}/${f}`))
const text = (s) => s.replace(/\\u00a0/gu, '\u00a0').replace(/\\'/gu, "'")
const known = [...CLOUD_WORDS, ...CLOUD_WORDS_BY_LANGUAGE.es]
const count = new Map(NEW.map((r) => [String(r), { cloud: 0, plain: [] , added: 0}]))
const missed = []
for (const file of files) {
  const src = readFileSync(join(W, file), 'utf8').replace(/^\s*\/\/.*$/gmu, '')
  const cloud = file.includes('.cloud.')
  const strings = [...src.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/gu)].map((m) => text(m[1] ?? m[2])).filter((s) => / /u.test(s))
  for (const s of strings) {
    const found = known.some((r) => r.test(s))
    for (const r of NEW) if (r.test(s)) { const c = count.get(String(r)); if (cloud) { c.cloud += 1; if (!found) c.added += 1 } else c.plain.push(`${file}: ${s}`) }
    if (cloud && !found && !NEW.some((r) => r.test(s))) missed.push(`${file.split('/').pop()}: ${s}`)
    if (!cloud && CLOUD_WORDS_BY_LANGUAGE.es.some((r) => r.test(s))) console.log('PLAIN, KNOWN LIST', file, s)
  }
}
for (const [r, c] of count) console.log(r, 'cloud', c.cloud, 'new finds', c.added, 'plain', c.plain)
if (process.argv[3]) console.log(missed.filter((m) => m.includes(process.argv[3])).join('\n'))
