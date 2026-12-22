// A second `--right`, for a margin, once took the teal off every right answer.
// The later of two wins without a word, so each name is one thing here.

import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('gives each of its own properties one meaning', () => {
  const sheet = readFileSync(
    'src/features/ear-quiz/ear-quiz.module.css',
    'utf8',
  )
  const page = /\n\.page \{([^}]*)\}/u.exec(sheet)?.[1] ?? ''
  const names = [...page.matchAll(/^ {2}(--[\w-]+):/gmu)].map(
    ([, name]) => name,
  )
  expect(names).toContain('--right')
  expect(names).toEqual([...new Set(names)])
})
