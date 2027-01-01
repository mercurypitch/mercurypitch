// ============================================================
// A microphone that will not open, on the real session
// ============================================================
//
// The other tests of the check put a session of their own under it. Here the
// real one opens, on the real microphone manager, and only the browser is made
// up. What the two say of a failure stands on the card and in the list under
// it, and both follow the page to another language.

import { render } from 'solid-js/web'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./MicCheckStage', () => ({ MicCheckStage: () => null }))

import { PSEUDO_LOCALE, setAppLocale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import { saidIn } from '@/tests/helpers/said-in'
import { MicCheckPanel } from './MicCheckPanel'

class Context {
  state = 'running'
  close = () => Promise.resolve()
}

/** A browser that refuses a microphone under this name, in its own words. */
function refusing(name: string, message = ''): void {
  vi.stubGlobal('AudioContext', Context)
  vi.stubGlobal('navigator', {
    mediaDevices: {
      getUserMedia: () =>
        Promise.reject(Object.assign(new Error(message), { name })),
      enumerateDevices: () => Promise.resolve([]),
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  })
}

let dispose = () => {}

afterEach(() => {
  dispose()
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  setAppLocale('en')
})

describe('the mic check, where no microphone opens', () => {
  it.each([
    ['there is none', 'NotFoundError', 'No microphone was found.'],
    ['nobody can say why', 'OddError', 'The microphone is unavailable.'],
  ])('says it in the language of the moment: %s', async (_, name, sentence) => {
    refusing(name)
    const panel = document.body.appendChild(document.createElement('div'))
    dispose = render(() => <MicCheckPanel />, panel)
    const times = (line: string) =>
      saidIn(panel).filter((said) => said === line).length
    panel.querySelector('button')!.click()
    // On the card, and in the list of what changed.
    await vi.waitFor(() => expect(times(sentence)).toBe(2))

    setAppLocale(PSEUDO_LOCALE)
    expect([times(sentence), times(pseudoLocalize(sentence))]).toEqual([0, 2])
  })

  it("leaves the browser's own words as they are", async () => {
    refusing('OddError', 'The wind took it.')
    const panel = document.body.appendChild(document.createElement('div'))
    dispose = render(() => <MicCheckPanel />, panel)
    panel.querySelector('button')!.click()
    await vi.waitFor(() =>
      expect(panel.textContent).toContain('The wind took it.'),
    )
    setAppLocale(PSEUDO_LOCALE)
    expect(
      saidIn(panel).filter((line) => line === 'The wind took it.'),
    ).toHaveLength(2)
  })
})
