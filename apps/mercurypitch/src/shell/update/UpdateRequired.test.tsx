// ============================================================
// Update Mercury Pitch: the screen a build below the version floor shows
// ============================================================
//
// One alert over everything, on an opaque layer: the title, the sentence with
// the running version and the device in hand, and one way on, the store page
// of this app. Nothing closes it, Escape included, and the focus stays in it.
// It waits for a run that is playing or counting in, so a take is never cut
// off. The App Store's link needs the app's Apple ID, which the listing does
// not have yet: until it does, the iOS screen says where to update in place
// of a link that would lead nowhere.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as StoreListingsModule from '@/lib/store-listings'

const listing = vi.hoisted(() => ({ appleId: '' }))

vi.mock('@/lib/store-listings', async (importOriginal) => {
  const actual = await importOriginal<typeof StoreListingsModule>()
  return {
    ...actual,
    STORE_LISTINGS: {
      appStore: {
        live: false,
        get appleId(): string {
          return listing.appleId
        },
      },
      googlePlay: actual.STORE_LISTINGS.googlePlay,
    },
  }
})

import { createSignal } from 'solid-js'
import { TAB_SINGING } from '@/features/tabs/constants'
import { registerRunControls } from '@/stores/native-shell-store'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { liftUpdateBlock, raiseUpdateBlock } from './update-block'
import { UpdateRequired } from './UpdateRequired'

const TITLE = 'Update Mercury Pitch'
const PHONE_LINE =
  "Version 1.0.0 no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone."
const PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.irchiinnuss.mercurypitch'

let rendered: RenderedShell | null = null
let unregister: (() => void) | null = null

function open(): RenderedShell {
  rendered = renderShell(() => <UpdateRequired />)
  return rendered
}

const screenIn = (root: ParentNode) =>
  root.querySelector<HTMLElement>('[data-testid="update-required"]')
const dialogIn = (root: ParentNode) =>
  root.querySelector<HTMLElement>('[role="alertdialog"]')

/** The words of the element an attribute of the dialog names. */
function named(dialog: HTMLElement, attribute: string): string {
  const id = dialog.getAttribute(attribute) ?? ''
  return document.getElementById(id)?.textContent ?? ''
}

/** Lets the focus the trap moves in a microtask arrive. */
async function settle(): Promise<void> {
  await Promise.resolve()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

beforeEach(() => {
  listing.appleId = ''
  vi.stubEnv('VITE_MERCURYPITCH_NATIVE_PLATFORM', '')
  resetRunShell()
})

afterEach(() => {
  rendered?.unmount()
  rendered = null
  unregister?.()
  unregister = null
  liftUpdateBlock()
  resetRunShell()
  vi.unstubAllEnvs()
})

describe('while the API serves this version', () => {
  it('draws nothing', () => {
    const { container } = open()

    expect(screenIn(container)).toBeNull()
  })
})

describe('when the API refuses this version', () => {
  it('covers the app with one alert: its title, the running version, and no way to close it', async () => {
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()
    await settle()
    const dialog = dialogIn(container)!

    dialog.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )
    await settle()

    expect(screenIn(container)).not.toBeNull()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(named(dialog, 'aria-labelledby')).toBe(TITLE)
    expect(named(dialog, 'aria-describedby')).toBe(PHONE_LINE)
    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(container.querySelectorAll('a')).toHaveLength(1)
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('')
  })

  it.each([
    ['this iPad', actAsIpad],
    ['this tablet', actAsAndroidTablet],
  ])('says the takes and songs stay on %s', (device, act) => {
    const restore = act()
    try {
      raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
      const { container } = open()

      expect(named(dialogIn(container)!, 'aria-describedby')).toBe(
        `Version 1.0.0 no longer works with Mercury Pitch's servers. Your takes and songs stay on ${device}.`,
      )
    } finally {
      restore()
    }
  })

  it('opens Google Play on Android, in the browser outside the app', () => {
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()
    const link = container.querySelector('a')!

    expect([
      link.getAttribute('href'),
      link.getAttribute('target'),
      link.getAttribute('rel'),
      link.textContent,
    ]).toEqual([PLAY_URL, '_blank', 'noopener noreferrer', 'Open Google Play'])
  })

  it("opens the app's App Store page on iOS once the listing has its Apple ID", () => {
    listing.appleId = '6740000000'
    raiseUpdateBlock({ platform: 'ios', version: '1.0.0' })
    const { container } = open()
    const link = container.querySelector('a')!

    expect([
      link.getAttribute('href'),
      link.getAttribute('target'),
      link.textContent,
    ]).toEqual([
      'https://apps.apple.com/app/id6740000000',
      '_blank',
      'Open the App Store',
    ])
  })

  it('says where to update on iOS while the listing has no Apple ID, and offers no link', () => {
    raiseUpdateBlock({ platform: 'ios', version: '1.0.0' })
    const { container } = open()

    expect(container.querySelectorAll('a, button')).toHaveLength(0)
    expect(screenIn(container)?.textContent).toContain(
      'Open the App Store and update Mercury Pitch there.',
    )
  })

  it('takes the store from the platform the build was made for, where it names one', () => {
    vi.stubEnv('VITE_MERCURYPITCH_NATIVE_PLATFORM', 'android')
    listing.appleId = '6740000000'
    raiseUpdateBlock({ platform: 'ios', version: '1.0.0' })
    const { container } = open()

    expect(container.querySelector('a')?.getAttribute('href')).toBe(PLAY_URL)
  })

  it('takes the focus onto its link, and keeps it there on Tab', async () => {
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()
    await settle()
    const link = container.querySelector('a')!
    const atOpen = document.activeElement

    link.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    )
    await settle()

    expect(atOpen).toBe(link)
    expect(dialogIn(container)!.contains(document.activeElement)).toBe(true)
  })

  it('takes the focus onto itself when it has no link to give it to', async () => {
    raiseUpdateBlock({ platform: 'ios', version: '1.0.0' })
    const { container } = open()
    await settle()

    expect(document.activeElement).toBe(dialogIn(container))
  })

  it('keeps the focus on its link when the same refusal comes again, at a return', async () => {
    // The control behind it that had the focus, which the trap gives it
    // back to when the screen goes.
    const behind = document.createElement('button')
    document.body.appendChild(behind)
    behind.focus()
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()
    await settle()
    const link = container.querySelector('a')!
    let blurs = 0
    link.addEventListener('blur', () => {
      blurs += 1
    })

    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    await settle()
    behind.remove()

    expect(blurs).toBe(0)
    expect(document.activeElement).toBe(link)
  })

  it('goes once the API serves this version again', () => {
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()

    liftUpdateBlock()

    expect(screenIn(container)).toBeNull()
  })
})

describe('during a run', () => {
  /** A room with a run of its own, playing or counting in as the test says. */
  function aRun(): {
    setPlaying: (on: boolean) => void
    setCountingIn: (on: boolean) => void
  } {
    const [playing, setPlaying] = createSignal(false)
    const [countingIn, setCountingIn] = createSignal(false)
    unregister = registerRunControls({
      tab: TAB_SINGING,
      roomLabel: 'Sing',
      isPlaying: playing,
      isPaused: () => !playing(),
      isCountingIn: countingIn,
      pause: vi.fn(),
      resume: vi.fn(),
      stop: vi.fn(),
      park: vi.fn(),
    })
    return { setPlaying, setCountingIn }
  }

  it('waits for a run that is playing, and shows as it stops', () => {
    const run = aRun()
    run.setPlaying(true)
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()
    const whilePlaying = screenIn(container)

    run.setPlaying(false)

    expect(whilePlaying).toBeNull()
    expect(screenIn(container)).not.toBeNull()
  })

  it('waits for the bars before the first note, too', () => {
    const run = aRun()
    run.setCountingIn(true)
    raiseUpdateBlock({ platform: 'android', version: '1.0.0' })
    const { container } = open()
    const whileCountingIn = screenIn(container)

    run.setCountingIn(false)

    expect(whileCountingIn).toBeNull()
    expect(screenIn(container)).not.toBeNull()
  })
})

/** What an Android tablet's web view says it is: Android, and no "Mobile". */
function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(
      'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    )
  return () => agent.mockRestore()
}
