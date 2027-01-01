import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { headersForAll } from './serve-dist-with-rules.mjs'

test('reads the rules every page gets, and no other path', () => {
  const rules = headersForAll(
    '# a comment\n/*\n  X-One: 1\n  # inside\n  X-Two: a: b\n\n/assets/*\n  X-Three: 3\n',
  )
  assert.deepEqual(rules, { 'X-One': '1', 'X-Two': 'a: b' })
})

test('finds the security rules the live site sends', () => {
  const rules = headersForAll(readFileSync('public/_headers', 'utf8'))
  assert.match(rules['Content-Security-Policy'], /script-src 'self'/u)
  assert.equal(rules['Cross-Origin-Embedder-Policy'], 'credentialless')
})
