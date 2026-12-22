// cloud-scan.mjs <worktree>: which Spanish catalogs say a word of Cloud, by the build's own list.
import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const root = process.argv[2]
const ts = createRequire('/opt/node-tools/node_modules/')('typescript')
const { bundleLiterals, cloudWordsIn } = await import(`${root}/apps/mercurypitch/scripts/cloud-words.mjs`)
const files = execSync("git ls-files --cached --others --exclude-standard '*.messages.es.ts'", { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean)
for (const file of files) {
  const js = ts.transpileModule(readFileSync(`${root}/${file}`, 'utf8'), { compilerOptions: { module: 'esnext', target: 'es2022' } }).outputText
  const all = bundleLiterals(js).map((literal) => ({ file, literal }))
  const { said } = cloudWordsIn(all)
  const cloud = file.includes('.cloud.')
  if (!cloud && said.length) console.log('SHARED says Cloud:', said.join('\n   '))
  if (cloud) console.log(`${said.length} of ${all.length}  ${file.split('/').pop()}`)
}
