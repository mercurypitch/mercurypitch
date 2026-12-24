// ── LyricsUploader: adding your own words ─────────────────────────────
// The web and the app ask for the same file in their own words: a phone has
// nothing to drop a file from and no Ctrl key to paste with.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

import { LyricsUploader } from './LyricsUploader'

const WORDS = [
  {
    where: 'the web',
    native: false,
    ask: 'Drop a .lrc or .txt, or browse',
    wrongType: 'That file type is not supported. Drop a .txt or .lrc.',
    noClipboard: 'Your browser blocked clipboard access. Paste with Ctrl+V.',
  },
  {
    where: 'the app',
    native: true,
    ask: 'Choose a .lrc or .txt file',
    wrongType: 'That file type is not supported. Choose a .txt or .lrc.',
    noClipboard:
      'The clipboard could not be read. Touch and hold the box to paste.',
  },
] as const

beforeEach(() => {
  // A clipboard that refuses, as one does with no permission.
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { readText: async () => Promise.reject(new Error('refused')) },
  })
})

afterEach(() => {
  cleanup()
  build.native = false
  Reflect.deleteProperty(navigator, 'clipboard')
})

for (const words of WORDS) {
  describe(`adding lyrics, on ${words.where}`, () => {
    beforeEach(() => {
      build.native = words.native
    })

    it('asks for a file the way it can be given', () => {
      const { container } = render(() => <LyricsUploader onUpload={vi.fn()} />)

      expect(container.querySelector('.lu-drop-label')?.textContent).toBe(
        words.ask,
      )
    })

    it('says which files it reads when given another', () => {
      const onUpload = vi.fn()
      const { container } = render(() => <LyricsUploader onUpload={onUpload} />)
      const input = container.querySelector('input[type="file"]')
      if (input === null) throw new Error('no file input')

      fireEvent.change(input, {
        target: { files: [new File(['words'], 'words.pdf')] },
      })

      expect(screen.getByText(words.wrongType)).toBeTruthy()
      expect(onUpload).not.toHaveBeenCalled()
    })

    it('says how to paste when the clipboard cannot be read', async () => {
      const { container } = render(() => <LyricsUploader onUpload={vi.fn()} />)

      // The chip reads the clipboard first, and opens the box when it cannot.
      fireEvent.click(screen.getByTitle('Paste lyrics'))
      fireEvent.click(await screen.findByTitle('Read from clipboard'))

      await waitFor(() => {
        expect(container.textContent).toContain(words.noClipboard)
      })
    })
  })
}

const seen = vi.fn()

/** jsdom has no scrollIntoView: here is one that says who was shown. */
function watchScrolls(): void {
  beforeEach(() => {
    seen.mockClear()
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value(this: Element, options: ScrollIntoViewOptions) {
        seen(this.textContent, options)
      },
    })
  })
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })
}

describe('the paste box', () => {
  watchScrolls()

  it('opens down to its buttons, each time', async () => {
    render(() => <LyricsUploader onUpload={vi.fn()} />)
    expect(seen).not.toHaveBeenCalled()

    fireEvent.click(screen.getByTitle('Paste lyrics'))
    fireEvent.click(await screen.findByText('Cancel'))
    fireEvent.click(await screen.findByTitle('Paste lyrics'))
    await screen.findByText('Use these lyrics')

    const buttons = ['CancelUse these lyrics', { block: 'nearest' }]
    expect(seen.mock.calls).toEqual([buttons, buttons])
  })
})

describe('why it could not be used', () => {
  watchScrolls()

  it('comes into view each time, and is said', () => {
    const { container } = render(() => <LyricsUploader onUpload={vi.fn()} />)
    const input = container.querySelector('input[type="file"]')
    if (input === null) throw new Error('no file input')
    const chooseWrong = (): void => {
      fireEvent.change(input, {
        target: { files: [new File(['words'], 'words.pdf')] },
      })
    }

    chooseWrong()
    chooseWrong()

    expect(seen.mock.calls).toEqual([
      [WORDS[0].wrongType, { block: 'nearest' }],
      [WORDS[0].wrongType, { block: 'nearest' }],
    ])
    expect(screen.getByRole('alert').textContent).toBe(WORDS[0].wrongType)
  })

  it('comes into view again when the clipboard refuses twice', async () => {
    render(() => <LyricsUploader onUpload={vi.fn()} />)
    fireEvent.click(screen.getByTitle('Paste lyrics'))
    const read = await screen.findByTitle('Read from clipboard')
    seen.mockClear()

    fireEvent.click(read)
    await waitFor(() => expect(seen).toHaveBeenCalledTimes(1))
    fireEvent.click(read)
    await waitFor(() => expect(seen).toHaveBeenCalledTimes(2))

    expect(seen).toHaveBeenLastCalledWith(WORDS[0].noClipboard, {
      block: 'nearest',
    })
  })
})
