// The demo line's picture stretches to whatever box the stage leaves it. Its
// letters, dots and dashes must not: upright they stood twice as tall as they
// are wide, on its side they lay flat.

import { render } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SingTrace } from './SingTrace'

const CSS = readFileSync(
  resolve(process.cwd(), 'src/features/sing-room/sing-room.module.css'),
  'utf8',
)

describe('the line without a voice', () => {
  it('writes its note names beside the stretched drawing, at their rows', () => {
    const { container } = render(() => <SingTrace variant="demo" labelled />)

    expect(container.querySelector('svg text')).toBeNull()
    const names = [...container.querySelectorAll('span')]
    expect(names.map((name) => [name.textContent, name.style.top])).toEqual([
      ['B3', '25%'],
      ['A3', '50%'],
      ['G3', '75%'],
    ])
    // The picture's own name says what it is; three loose letters would not.
    for (const name of names) {
      expect(name.getAttribute('aria-hidden')).toBe('true')
    }
  })

  it('names no notes while it is silent', () => {
    const { container } = render(() => <SingTrace variant="silent" />)
    expect(container.querySelectorAll('span, text')).toHaveLength(0)
  })

  it.each(['.traceSilent', '.traceDemo', '.traceTarget', '.traceGrid line'])(
    'keeps the strokes of %s as they are drawn',
    (selector) => {
      const body = CSS.split(`\n${selector} {`)[1]?.split('}')[0] ?? ''
      expect(body).toContain('vector-effect: non-scaling-stroke;')
    },
  )
})
