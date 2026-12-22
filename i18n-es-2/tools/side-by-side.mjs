// side-by-side.mjs <worktree> <out.md> [locale]: every surface that has a
// catalog, each message in English and in the language, form by form, with
// its budget; then every English text that is translated in two ways.
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
const [wt, out, locale = 'es'] = process.argv.slice(2)
const files = execFileSync('git', ['-C', wt, 'ls-files', '--cached', '--others', '--exclude-standard', `*.messages.${locale}.ts`], { encoding: 'utf8' }).trim().split('\n').filter(Boolean)
const tmp = join(dirname(out), '.side-by-side'); mkdirSync(tmp, { recursive: true })
const entry = join(tmp, 'entry.ts'); const bundle = join(tmp, 'bundle.mjs')
writeFileSync(entry, [
  ...files.flatMap((f, i) => [`import * as en${i} from '${wt}/${f.replace(`.${locale}.ts`, '.ts')}'`, `import * as tr${i} from '${wt}/${f}'`]),
  `import { definedCopies, registeredCatalog } from '${wt}/src/lib/i18n/copy.ts'`,
  `export const keep = [${files.map((_, i) => `en${i}, tr${i}`).join(', ')}]`,
  'export { definedCopies, registeredCatalog }',
].join('\n'))
const pnpm = join(wt, 'node_modules/.pnpm')
const eb = readdirSync(pnpm).find((d) => /^esbuild@0\.25/.test(d))
const esbuild = createRequire(join(pnpm, eb, 'node_modules/esbuild/package.json'))('esbuild')
await esbuild.build({ entryPoints: [entry], outfile: bundle, bundle: true, format: 'esm', platform: 'node', alias: { '@': join(wt, 'src') }, define: { 'import.meta.env': '{"MODE":"production"}' }, loader: { '.css': 'empty', '.module.css': 'empty' }, external: ['*.jpg', '*.png', '*.webp', '*.svg'], nodePaths: [join(wt, 'node_modules')], logLevel: 'error', conditions: ['browser'] })
const mod = await import(pathToFileURL(bundle).href)
const flat = (m) => {
  if (typeof m === 'string') return { '': m }
  if (typeof m === 'function') return { '': `[function] ${m}` }
  const body = m.forms ?? m.cases ?? m
  return Object.fromEntries(Object.entries(body).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v]))
}
const show = (t) => (t === undefined ? '' : t.replaceAll('\u00a0', '⍽').replaceAll('|', '\\|').replaceAll('\n', '⏎'))
const lines = []; const seen = new Map(); let surfaces = 0; let count = 0
const ids = new Map([...mod.definedCopies()].map(([id, d]) => [id, d]))
const fileOf = new Map(files.map((f) => [f, f]))
for (const [id, def] of [...ids].sort((a, b) => a[0].localeCompare(b[0]))) {
  const cat = mod.registeredCatalog(`${id}.${locale}`)
  if (cat === undefined) continue
  surfaces += 1
  const en = def.messages ?? def.english ?? def.en
  const budgets = def.budgets ?? {}
  lines.push(`\n## ${id}\n`, '| Key | English | Spanish | Budget |', '| --- | --- | --- | --- |')
  for (const key of Object.keys(en)) {
    const a = flat(en[key]); const b = flat(cat[key] ?? '')
    const forms = [...new Set([...Object.keys(a), ...Object.keys(b)])]
    for (const form of forms) {
      count += 1
      const e = a[form] ?? a.other; const t = b[form]
      lines.push(`| ${key}${form ? `.${form}` : ''} | ${show(a[form])} | ${show(t)} | ${form === forms[0] ? (budgets[key] ?? '') : ''} |`)
      if (e !== undefined && t !== undefined) {
        const uses = seen.get(e) ?? new Map(); const at = uses.get(t) ?? []
        at.push(`${id}/${key}${form ? `.${form}` : ''}`); uses.set(t, at); seen.set(e, uses)
      }
    }
  }
}
const two = [...seen].filter(([, uses]) => uses.size > 1)
lines.push('\n## One English text, two translations\n')
for (const [e, uses] of two) { lines.push(`- "${show(e)}"`); for (const [t, at] of uses) lines.push(`  - "${show(t)}": ${at.join(', ')}`) }
writeFileSync(out, `# ${surfaces} surfaces, ${count} texts (${files.length} catalog files)\n\n"⍽" stands for a no-break space.\n${lines.join('\n')}\n`)
console.log(surfaces, 'surfaces', count, 'texts', two.length, 'English texts with two translations; def keys', Object.keys([...ids.values()][0]))
