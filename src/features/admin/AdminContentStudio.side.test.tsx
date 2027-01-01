// The Content Studio's side — folding, hiding, what lies over the page, and the focus

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AdminSection } from '@/stores/ui-store'
import { AdminContentStudio } from './AdminContentStudio'
import { SIDE_CHOICE_KEY } from './console/console-side'

vi.mock('@/features/challenges/weekly-service', () => ({
  getAdminKey: () => '',
  setAdminKey: () => {},
  listAllWeekly: () => Promise.resolve([]),
}))
vi.mock('@/features/zen/guided-content-store', () => ({
  refreshGuidedContent: () => {},
}))
vi.mock('./AdminExercisesPage', () => ({
  AdminExercisesPage: (p: { onDirtyChange: (dirty: boolean) => void }) => (
    <>
      <button type="button" onClick={() => p.onDirtyChange(true)}>
        Change something
      </button>
      <input aria-label="Title" />
    </>
  ),
}))
vi.mock('./AdminAscentPage', () => ({
  AdminAscentPage: () => <div data-testid="ascent" />,
}))
vi.mock('./AdminGamesPage', () => ({
  AdminGamesPage: () => <div data-testid="games" />,
}))

const PC = { width: 1440, hover: true }
const TABLET = { width: 820, hover: false }
const PHONE = { width: 390, hover: false }

/** A window on a PC, pulled as narrow as a phone. */
const NARROW = { width: 600, hover: true }

let screenNow = PC
const queries = new Set<() => void>()

function onScreen(size: typeof PC): void {
  screenNow = size
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      const { width, hover } = screenNow
      return query.split(', ').some((part) => {
        if (part === '(hover: none)') return !hover
        const max = /^\(max-width: (\d+)px\)$/.exec(part)
        const min = /^\(min-width: (\d+)px\)$/.exec(part)
        if (max !== null) return width <= Number(max[1])
        return min !== null && width >= Number(min[1])
      })
    },
    addEventListener: (_: string, heard: () => void) => queries.add(heard),
    removeEventListener: (_: string, heard: () => void) =>
      queries.delete(heard),
  }))
}

/** Turned or resized while the studio is open. */
function turnTo(size: typeof PC): void {
  screenNow = size
  for (const heard of [...queries]) heard()
}

const closed = vi.fn(() => true)

async function openStudio(first: AdminSection = 'exercises'): Promise<void> {
  const [section, setSection] = createSignal(first)
  render(() => (
    <AdminContentStudio
      section={section()}
      onNavigate={setSection}
      onClose={closed}
    />
  ))
  await vi.waitFor(() =>
    expect(screen.getByRole('main').getAttribute('aria-busy')).toBe('false'),
  )
}

const button = (name: string | RegExp): HTMLElement =>
  screen.getByRole('button', { name })
const maybe = (name: string | RegExp): HTMLElement | null =>
  screen.queryByRole('button', { name })
const press = (key: string, on: Element = document.activeElement!): boolean =>
  fireEvent.keyDown(on, { key })
const side = (): string | null =>
  screen.getByRole('dialog').getAttribute('data-side')
/** jsdom has no `inert` of its own: Solid sets it as a plain property. */
const pageIsOut = (): boolean =>
  screen.getByRole('main').parentElement?.inert === true
/** jsdom has no PointerEvent either. */
const pointer = (type: string, on: Node, clientX = 0): boolean =>
  fireEvent(
    on,
    Object.assign(new MouseEvent(type, { bubbles: true, clientX }), {
      pointerType: 'mouse',
    }),
  )
const strip = (): HTMLElement =>
  screen
    .getByRole('dialog')
    .querySelector<HTMLElement>('[aria-controls="admin-console-side"]')!

beforeEach(() => {
  localStorage.clear()
  closed.mockClear()
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({
      authorized: true,
      mode: 'access',
      identity: { subject: 'owner@example.com', kind: 'user' },
      accessConfigured: true,
      accessStrict: true,
    }),
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
  queries.clear()
})

describe('the sections', () => {
  it('keep their names, their order and where they lead', async () => {
    onScreen(PC)
    await openStudio()

    const names = within(
      screen.getByRole('navigation', { name: 'Content Studio sections' }),
    )
      .getAllByRole('button')
      .map((token) => token.textContent)
    expect(names).toEqual([
      'Exercises',
      'Ascent',
      'Weekly',
      'Achievements',
      'Demo',
      'Perks',
      'Lessons',
      'Features',
      'Party Games',
    ])

    fireEvent.click(button('Ascent'))
    expect(screen.getByTestId('ascent')).toBeTruthy()
    expect(
      screen.getByRole('heading', { level: 2, name: 'The Ascent' }),
    ).toBeTruthy()
    expect(button('Ascent').getAttribute('aria-current')).toBe('page')
    expect(button('Exercises').getAttribute('aria-current')).toBeNull()
  })
})

describe('on a PC', () => {
  beforeEach(() => onScreen(PC))

  it('folds to icons and back with its button and with [, and remembers it', async () => {
    await openStudio()
    expect(side()).toBe('names')

    const fold = button('Fold to icons')
    fold.focus()
    fireEvent.click(fold)
    expect(side()).toBe('icons')
    expect(localStorage.getItem(SIDE_CHOICE_KEY)).toBe('icons')
    // The same button, still under the finger and the keyboard.
    expect(document.activeElement).toBe(button('Show names'))

    press('[')
    expect(side()).toBe('names')
    expect(localStorage.getItem(SIDE_CHOICE_KEY)).toBe('names')
  })

  it('leaves [ to whoever is typing, and to a question on top', async () => {
    await openStudio()
    press('[', screen.getByLabelText('Title'))
    expect(side()).toBe('names')

    fireEvent.click(button('Change something'))
    fireEvent.click(button('Ascent'))
    press('[', await screen.findByRole('alertdialog'))
    expect(side()).toBe('names')
  })

  it('hides, slides over the page, and goes with Escape before the studio does', async () => {
    await openStudio()
    fireEvent.click(button('Hide'))
    expect(side()).toBe('hidden')
    expect(localStorage.getItem(SIDE_CHOICE_KEY)).toBe('hidden')
    const menu = button('Show the sections')
    expect(document.activeElement).toBe(menu)

    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')
    expect(pageIsOut()).toBe(true)
    expect(document.activeElement).toBe(button('Exercises'))

    press('Escape')
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(pageIsOut()).toBe(false)
    expect(document.activeElement).toBe(menu)
    expect(closed).not.toHaveBeenCalled()

    press('Escape')
    expect(closed).toHaveBeenCalledOnce()
  })

  it('stays for a pointer that leaves it, when its button opened it', async () => {
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    await openStudio()
    vi.useFakeTimers()
    fireEvent.click(button('Show the sections'))
    pointer('pointermove', document, 100)
    pointer('pointermove', document, 700)
    vi.advanceTimersByTime(2000)
    expect(maybe('Close the sections')).not.toBeNull()
  })

  it('goes with a tap beside it and with a choice, and stays hidden', async () => {
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    await openStudio()
    const menu = button('Show the sections')

    fireEvent.click(menu)
    fireEvent.click(button('Close the sections'))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(menu)

    fireEvent.click(menu)
    fireEvent.click(button('Ascent'))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(menu)
    expect(screen.getByTestId('ascent')).toBeTruthy()
    expect(side()).toBe('hidden')
  })

  it('stays when it is kept open', async () => {
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    await openStudio()
    fireEvent.click(button('Show the sections'))
    fireEvent.click(button('Keep it open'))

    expect(side()).toBe('names')
    expect(pageIsOut()).toBe(false)
    expect(document.activeElement).toBe(button('Hide'))
  })

  it('gives the focus back to the page when unsaved work keeps somebody here', async () => {
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    await openStudio()
    fireEvent.click(button('Change something'))
    fireEvent.click(button('Show the sections'))
    fireEvent.click(button('Ascent'))

    const question = await screen.findByRole('alertdialog')
    fireEvent.click(within(question).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByTestId('ascent')).toBeNull()
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(button('Show the sections')),
    )
  })

  it('comes up for a pointer that rests at the edge, and goes when it leaves', async () => {
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    await openStudio()
    vi.useFakeTimers()
    const title = screen.getByLabelText('Title')
    title.focus()
    const edge = (): HTMLElement => screen.getByTestId('admin-console-edge')

    // Only passing, as on the way to another screen.
    pointer('pointerenter', edge())
    vi.advanceTimersByTime(60)
    pointer('pointerleave', edge())
    vi.advanceTimersByTime(500)
    expect(maybe('Keep it open')).not.toBeNull()
    expect(maybe('Close the sections')).toBeNull()

    pointer('pointerenter', edge())
    vi.advanceTimersByTime(150)
    expect(maybe('Close the sections')).not.toBeNull()
    // Nobody asked for the focus, so the words being typed keep it.
    expect(pageIsOut()).toBe(false)
    expect(document.activeElement).toBe(title)

    pointer('pointermove', document, 700)
    vi.advanceTimersByTime(500)
    expect(maybe('Close the sections')).toBeNull()
    expect(document.activeElement).toBe(title)
  })

  it.each([
    ['Hide', 'auto', 'Show names'],
    ['Account: owner@example.com', 'auto', 'Show names'],
    ['Account: owner@example.com', 'icons', 'Fold to icons'],
    ['Show the sections', 'hidden', 'Fold to icons'],
  ])(
    'keeps the keyboard when [ takes "%s" away from %s',
    async (name, choice, next) => {
      localStorage.setItem(SIDE_CHOICE_KEY, choice)
      await openStudio()
      button(name).focus()
      press('[')
      expect(document.activeElement).toBe(button(next))

      press('Escape')
      expect(closed).toHaveBeenCalledOnce()
    },
  )

  it('keeps the keyboard when [ takes the open account card away', async () => {
    await openStudio()
    fireEvent.click(button('Account: owner@example.com'))
    expect(document.activeElement).toBe(button('Sign out of Access'))
    press('[')
    expect(maybe('Sign out of Access')).toBeNull()
    expect(document.activeElement).toBe(button('Show names'))

    press('Escape')
    expect(closed).toHaveBeenCalledOnce()
  })

  it('leaves the focus in the page when [ folds the side', async () => {
    await openStudio()
    const own = button('Change something')
    own.focus()
    press('[')
    expect(side()).toBe('icons')
    expect(document.activeElement).toBe(own)
  })

  it('keeps the keyboard when the window gets narrow under an open side', async () => {
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    await openStudio()
    fireEvent.click(button('Show the sections'))
    expect(document.activeElement).toBe(button('Exercises'))
    turnTo(NARROW)
    expect(side()).toBe('sheet')
    expect(strip().getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(strip())
  })

  it('shows who is signed in, and the way out, in names and in icons', async () => {
    await openStudio()
    for (const fold of [false, true]) {
      if (fold) fireEvent.click(button('Fold to icons'))
      const account = button('Account: owner@example.com')
      fireEvent.click(account)
      expect(document.activeElement).toBe(button('Sign out of Access'))

      press('Escape')
      expect(maybe('Sign out of Access')).toBeNull()
      expect(document.activeElement).toBe(account)

      fireEvent.click(account)
      pointer('pointerdown', screen.getByRole('main'))
      expect(maybe('Sign out of Access')).toBeNull()
    }
    expect(closed).not.toHaveBeenCalled()
  })
})

describe('on a tablet', () => {
  beforeEach(() => onScreen(TABLET))

  it('has the names under the icons, and only hides', async () => {
    await openStudio()
    expect(side()).toBe('captions')
    expect(maybe('Fold to icons')).toBeNull()

    fireEvent.click(button('Hide'))
    expect(side()).toBe('hidden')
    fireEvent.click(button('Show the sections'))
    fireEvent.click(button('Keep it open'))
    expect(side()).toBe('captions')
  })
})

describe('on a tablet with a keyboard', () => {
  beforeEach(() => onScreen(TABLET))

  it('keeps the focus when [ hides the side and brings it back', async () => {
    await openStudio()
    button('Ascent').focus()
    press('[')
    expect(side()).toBe('hidden')
    expect(document.activeElement).toBe(button('Show the sections'))
    press('[')
    expect(side()).toBe('captions')
    expect(document.activeElement).toBe(button('Hide'))
  })
})

describe('on a phone', () => {
  beforeEach(() => onScreen(PHONE))

  it('keeps the focus when it is turned to a wider screen', async () => {
    await openStudio('games')
    strip().focus()
    turnTo(TABLET)
    expect(side()).toBe('captions')
    expect(document.activeElement).toBe(button('Hide'))
  })

  it('names the page on a strip, and opens all nine in a sheet', async () => {
    await openStudio('games')
    expect(strip().textContent).toBe('Party Games')
    expect(strip().getAttribute('aria-expanded')).toBe('false')
    expect(maybe('Close Content Studio')).toBeNull()

    fireEvent.click(strip())
    expect(strip().getAttribute('aria-expanded')).toBe('true')
    expect(pageIsOut()).toBe(true)
    fireEvent.click(
      within(
        screen.getByRole('navigation', { name: 'Content Studio sections' }),
      ).getByRole('button', { name: 'Ascent' }),
    )
    expect(screen.getByTestId('ascent')).toBeTruthy()
    expect(strip().getAttribute('aria-expanded')).toBe('false')
    expect(strip().textContent).toBe('Ascent')
    expect(document.activeElement).toBe(strip())
  })

  it('has who is signed in, the way out and the close at the foot of the sheet', async () => {
    await openStudio('games')
    fireEvent.click(strip())
    expect(screen.getByText('owner@example.com')).toBeTruthy()
    expect(button('Sign out of Access')).toBeTruthy()

    press('Escape')
    expect(closed).not.toHaveBeenCalled()
    fireEvent.click(strip())
    fireEvent.click(button('Close'))
    expect(closed).toHaveBeenCalledOnce()
  })
})

describe('before Cloudflare has let anybody in', () => {
  it('starts on the studio itself, not on a section', async () => {
    onScreen(PC)
    vi.mocked(globalThis.fetch).mockResolvedValue(
      Response.json({ authorized: false, accessStrict: true }, { status: 403 }),
    )
    await openStudio('games')
    expect(button('Continue with Cloudflare Access')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('dialog'))
  })
})

describe('for somebody who came in with a key', () => {
  it('gives the page back when the key is changed from a side over it', async () => {
    onScreen(PC)
    localStorage.setItem(SIDE_CHOICE_KEY, 'hidden')
    vi.mocked(globalThis.fetch).mockResolvedValue(
      Response.json({ authorized: false }, { status: 401 }),
    )
    await openStudio()
    fireEvent.input(screen.getByLabelText('Admin key'), {
      target: { value: 'made-up' },
    })
    fireEvent.click(button('Unlock studio'))
    await screen.findByLabelText('Title')

    fireEvent.click(button('Show the sections'))
    fireEvent.click(button('Account: Owner access'))
    fireEvent.click(button('Change admin key'))
    expect(pageIsOut()).toBe(false)
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(screen.getByLabelText('Admin key')),
    )
  })
})
