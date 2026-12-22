// count-new.mjs <worktree> <base>: the messages and strings of the catalogs a branch adds.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const [root, base] = process.argv.slice(2)
const files = execFileSync('git', ['-C', root, 'diff', '--name-only', '--diff-filter=A', base, 'HEAD'], { encoding: 'utf8' }).split('\n').filter((f) => f.endsWith('.messages.es.ts'))
console.log(files.length, 'catalogs')
