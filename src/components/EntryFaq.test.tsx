// ============================================================
// EntryFaq: the document's questions, borrowed into the room and given back
// ============================================================

import { cleanup, render, screen } from '@solidjs/testing-library'
import { createSignal, Show } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { withLocale } from '@/lib/i18n/testing'
import { EntryFaq } from './EntryFaq'

// Whether any page of the build offers more than English.
const build = vi.hoisted(() => ({ inLanguages: false }))

vi.mock('@/lib/i18n/page-language', () => ({
  get PAGES_IN_LANGUAGES() {
    return build.inLanguages
  },
}))

/** The prelude an entry document carries after #root, as render-entry-page.ts writes it. */
function prelude(keeps: string): HTMLElement {
  const host = document.createElement('div')
  host.className = 'entry-prelude'
  host.dataset.keeps = keeps
  host.innerHTML = `
    <h1>Voice type test</h1>
    <section class="entry-prelude__faq">
      <h2>How do I find out my voice type?</h2>
      <p>Sing a comfortable siren from low to high and back down.</p>
    </section>
    <nav class="entry-prelude__legal" aria-label="Legal"></nav>`
  document.body.append(host)
  return host
}

afterEach(() => {
  cleanup()
  build.inLanguages = false
  document.querySelector('.entry-prelude')?.remove()
})

describe('EntryFaq', () => {
  it('moves the kept questions into the room, the same node, where it stands', () => {
    const host = prelude('faq')
    const faq = host.querySelector('.entry-prelude__faq')

    render(() => (
      <main>
        <p>The room</p>
        <EntryFaq />
        <nav aria-label="Room foot" />
      </main>
    ))

    const slot = document.querySelector('.entry-faq')
    expect(slot?.firstElementChild).toBe(faq)
    expect(host.querySelector('.entry-prelude__faq')).toBeNull()
    expect(slot?.nextElementSibling).toBe(
      screen.getByRole('navigation', { name: 'Room foot' }),
    )
  })

  it('gives them back to the prelude, in their place, when it unmounts, and borrows them again', () => {
    const host = prelude('faq')
    const [shown, setShown] = createSignal(true)
    render(() => (
      <Show when={shown()}>
        <EntryFaq />
      </Show>
    ))

    setShown(false)
    const returned = [...host.children].map((child) => child.className)
    setShown(true)

    expect(returned).toEqual(['', 'entry-prelude__faq', 'entry-prelude__legal'])
    expect(
      document.querySelector('.entry-faq > .entry-prelude__faq h2')
        ?.textContent,
    ).toBe('How do I find out my voice type?')
  })

  it('draws the document’s English questions on a page in English alone', () => {
    build.inLanguages = true
    prelude('faq')
    const { container } = render(() => <EntryFaq />)
    const inEnglish = container.querySelectorAll('.entry-prelude__faq').length

    withLocale('es', () => {
      expect(container).toBeEmptyDOMElement()
    })

    expect(inEnglish).toBe(1)
    expect(container.querySelector('.entry-prelude__faq')).not.toBeNull()
  })

  // Every other document hides its whole prelude once the room is up.
  it.each([
    ['keeps nothing', null],
    ['keeps its h1', 'h1'],
  ])('draws nothing on a document that %s', (_, keeps) => {
    if (keeps !== null) prelude(keeps)

    const { container } = render(() => <EntryFaq />)

    expect(container.innerHTML).toBe('')
  })
})
