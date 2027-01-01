// ============================================================
// Serves dist/ with the headers the live site sends
// ============================================================
//
// `serve dist` sends none of them, so a page that our own security rules stop
// passes every test there. Cloudflare reads them from dist/_headers; this
// reads the same file. Only for playwright.safari.config.ts.

import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
}

/** The rules under `/*`, which every page and every script gets. */
export function headersForAll(file) {
  const all = {}
  let inAll = false
  for (const line of file.split('\n')) {
    if (/^\s*(#|$)/u.test(line)) continue
    if (/^\S/u.test(line)) inAll = line.trim() === '/*'
    else if (inAll) {
      const [, name, value] = /^\s+([^:]+):\s*(.*)$/u.exec(line) ?? []
      if (name !== undefined) all[name] = value
    }
  }
  return all
}

/** The file an address stands for: a page is reached without its ending. */
function fileFor(dist, address) {
  const path = normalize(decodeURIComponent(address.split('?')[0]))
  return [path, `${path}.html`, join(path, 'index.html')]
    .map((candidate) => join(dist, candidate))
    .find((file) => existsSync(file) && statSync(file).isFile())
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const [, , dist = 'dist', port = '3005'] = process.argv
  const rules = headersForAll(readFileSync(join(dist, '_headers'), 'utf8'))
  createServer((request, answer) => {
    const file = fileFor(dist, request.url ?? '/')
    if (file === undefined) return answer.writeHead(404, rules).end()
    const type = TYPES[extname(file)] ?? 'application/octet-stream'
    answer.writeHead(200, { ...rules, 'Content-Type': type })
    createReadStream(file).pipe(answer)
  }).listen(Number(port), '127.0.0.1')
}
