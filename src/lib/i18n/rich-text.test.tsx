// ============================================================
// Rich text puts an element where its message's slot is
// ============================================================

import { render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it } from 'vitest'
import { defineCopy } from './copy'
import { setAppLocale } from './locale'
import { slots, withSlots } from './rich-text'
import { resetLocaleForTests } from './testing'

const COPY = /* @__PURE__ */ defineCopy('i18n:rich-text-test', {
  sent: 'A code is on its way to {email}. It expires in {minutes} minutes.',
  fine: 'You accept the {terms} and the {privacy}.',
} as const)

afterEach(() => {
  resetLocaleForTests()
})

describe('rich text', () => {
  it('leaves the named slots as written and fills the rest', () => {
    expect(COPY.sent({ ...slots('email'), minutes: 10 })).toBe(
      'A code is on its way to {email}. It expires in 10 minutes.',
    )
  })

  it('draws each slot where the text has it, the words around it plain text', () => {
    const { container } = render(() => (
      <p>
        {withSlots(COPY.sent({ ...slots('email'), minutes: 10 }), {
          email: () => <strong>singer@example.test</strong>,
        })}
      </p>
    ))
    const line = container.querySelector('p')

    expect(line?.textContent).toBe(
      'A code is on its way to singer@example.test. It expires in 10 minutes.',
    )
    expect(line?.querySelector('strong')?.textContent).toBe(
      'singer@example.test',
    )
    expect([...(line?.childNodes ?? [])].map((node) => node.nodeName)).toEqual([
      '#text',
      'STRONG',
      '#text',
    ])
  })

  it('draws two slots in the order a language puts them', () => {
    const drawn = withSlots('The {privacy} and the {terms}, accepted.', {
      terms: () => 'Terms',
      privacy: () => 'Privacy policy',
    })

    expect(drawn).toEqual([
      'The ',
      'Privacy policy',
      ' and the ',
      'Terms',
      ', accepted.',
    ])
  })

  it('leaves a slot it has nothing to draw for as written, and a value in a slot as given', () => {
    expect(
      withSlots('Sent to {email} by {sender}', {
        email: () => 'a{sender}@example.test',
      }),
    ).toEqual(['Sent to ', 'a{sender}@example.test', ' by {sender}'])
  })

  it('keeps the slots in the pseudo-language, whose brackets wrap the whole sentence', () => {
    setAppLocale('en-XA')
    const drawn = withSlots(COPY.fine(slots('terms', 'privacy')), {
      terms: () => 'T',
      privacy: () => 'P',
    })

    expect(drawn).toHaveLength(5)
    expect(drawn[0]).toMatch(/^⟦/u)
    expect(drawn[1]).toBe('T')
    expect(drawn[3]).toBe('P')
    expect(drawn[4]).toMatch(/⟧$/u)
  })
})
