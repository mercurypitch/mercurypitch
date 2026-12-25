// ============================================================
// The language the app shows: before the first frame, and on a change
// ============================================================
//
// Each case sets the languages a build offers and which of them are
// complete (the two build constants, through a mock of locale.ts), the
// singer's stored choice and what the phone says, and reads what a person
// would: a message of a test surface whose Spanish catalog loads through the
// language layer as a real one does, `<html lang>`, and the app drawn again.

import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TAB_PROGRESS, TAB_SINGING } from '@/features/tabs/constants'
import { defineCopy, registerCatalog } from '@/lib/i18n/copy'
import { appLocale } from '@/lib/i18n/locale'
import type { LanguageChoice } from '@/stores/locale-store'
import { LANGUAGE_CHOICE_KEY, setLanguageChoice } from '@/stores/locale-store'
import type { NativeRunControls } from '@/stores/native-shell-store'
import { consumeRunParked, registerRunControls, } from '@/stores/native-shell-store'
import { setActiveTab } from '@/stores/ui-store'
import { chooseLanguage, followLanguageChanges, LOCALE_DEADLINE_MS, phoneLocale, prepareLocale, takeChoiceFocus, } from './app-language'
import { parked, parkRun, resetRunShell, runOwner, runState, } from './run-shell-store'

/** The two build constants, as a build would compile them. */
const build = vi.hoisted(() => ({
  shipped: ['en'] as string[],
  complete: ['en'] as string[],
}))

vi.mock('@/lib/i18n/locale', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get SHIPPED_LOCALES() {
    return build.shipped
  },
  get COMPLETE_LOCALES() {
    return build.complete
  },
}))

/** How the Spanish catalog arrives: at once, not at all, or when released. */
const arrival = vi.hoisted(() => ({
  mode: 'at-once' as 'at-once' | 'fails' | 'held',
  release: (): void => undefined,
}))

/** A surface with a Spanish catalog, loaded the way a real one is. */
const SURFACE = defineCopy(
  'i18n:test-app-language',
  { hello: 'Hello' },
  {
    es: () => {
      const arrive = () => ({
        MESSAGES: registerCatalog('i18n:test-app-language.es', {
          hello: 'Hola',
        }),
      })
      if (arrival.mode === 'fails') {
        return Promise.reject(new Error('chunk missing'))
      }
      if (arrival.mode === 'held') {
        return new Promise((resolve) => {
          arrival.release = () => {
            resolve(arrive())
          }
        })
      }
      return Promise.resolve().then(arrive)
    },
  },
)

/** The phone's own languages, as the device plugin answers. */
const phone = (...tags: string[]) => vi.fn(async () => tags)

/** Every promise already settled has run its callbacks. */
async function settle(): Promise<void> {
  for (let turn = 0; turn < 20; turn += 1) await Promise.resolve()
}

let unfollow: () => void = () => undefined
let unregister: () => void = () => undefined

/** The app as main.tsx draws it, with one line written once at setup. */
function drawApp(): { line: () => string; redraws: () => number } {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const App = () => {
    // Read once, as a component that computes its words while it is set up
    // does: only drawing the app again writes it in a new language.
    const once = SURFACE.hello
    return <p>{once}</p>
  }
  let dispose = render(() => <App />, container)
  let count = 0
  unfollow = followLanguageChanges({
    redraw: () => {
      count += 1
      dispose()
      dispose = render(() => <App />, container)
    },
  })
  const stop = unfollow
  unfollow = () => {
    stop()
    dispose()
    container.remove()
  }
  return { line: () => container.textContent ?? '', redraws: () => count }
}

/** A room on the tab with a run of its own, as the Sing room registers one. */
function roomWithRun(order: string[]): { play: () => void } {
  const [playing, setPlaying] = createSignal(false)
  const [paused, setPaused] = createSignal(false)
  const controls: NativeRunControls = {
    tab: TAB_SINGING,
    roomLabel: 'Sing',
    isPlaying: playing,
    isPaused: paused,
    pause: () => {
      setPlaying(false)
      setPaused(true)
    },
    resume: () => {
      setPlaying(true)
      setPaused(false)
    },
    stop: () => {
      order.push('stop')
      setPlaying(false)
      setPaused(false)
    },
    park: () => {
      order.push('park')
      setPlaying(false)
      setPaused(true)
    },
  }
  unregister = registerRunControls(controls)
  return {
    play: () => {
      setPlaying(true)
      setPaused(false)
    },
  }
}

beforeEach(() => {
  build.shipped = ['en']
  build.complete = ['en']
  arrival.mode = 'at-once'
  setActiveTab(TAB_SINGING)
  resetRunShell()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  unfollow()
  unfollow = () => undefined
  unregister()
  unregister = () => undefined
  resetRunShell()
  consumeRunParked(TAB_SINGING)
  takeChoiceFocus()
  setLanguageChoice('device')
  localStorage.removeItem(LANGUAGE_CHOICE_KEY)
  document.documentElement.lang = 'en'
})

describe('before the first frame, in a build that offers English alone', () => {
  for (const shipped of [['en'], ['en', 'en-XA']]) {
    it(`asks nothing, loads nothing and waits for nothing (${shipped.join(', ')})`, async () => {
      build.shipped = shipped
      vi.useFakeTimers()
      const device = phone('es-ES')
      const load = vi.fn(async () => undefined)

      const started = prepareLocale({ deviceTags: device, load })
      const timers = vi.getTimerCount()

      await expect(started).resolves.toBe('en')
      expect(timers).toBe(0)
      expect(device).not.toHaveBeenCalled()
      expect(load).not.toHaveBeenCalled()
      expect(SURFACE.hello).toBe('Hello')
      expect(document.documentElement.lang).toBe('en')
    })
  }
})

describe('before the first frame, in a build that offers more', () => {
  it('follows a phone set to a complete language, its words loaded first', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']

    const shown = await prepareLocale({ deviceTags: phone('es-MX') })

    expect(shown).toBe('es')
    expect(SURFACE.hello).toBe('Hola')
    expect(document.documentElement.lang).toBe('es')
  })

  it('keeps a phone set to a language still being translated in English, without asking it', async () => {
    build.shipped = ['en', 'es', 'en-XA']
    build.complete = ['en']
    const device = phone('es-ES')

    const shown = await prepareLocale({ deviceTags: device })

    expect(shown).toBe('en')
    expect(device).not.toHaveBeenCalled()
    expect(SURFACE.hello).toBe('Hello')
    expect(document.documentElement.lang).toBe('en')
  })

  it('shows a language still being translated to a singer who chose it', async () => {
    build.shipped = ['en', 'es', 'en-XA']
    build.complete = ['en']
    setLanguageChoice('es')
    const device = phone('en-GB')

    const shown = await prepareLocale({ deviceTags: device })

    expect(shown).toBe('es')
    expect(device).not.toHaveBeenCalled()
    expect(SURFACE.hello).toBe('Hola')
    expect(document.documentElement.lang).toBe('es')
  })

  it('gives English to a phone set to a language the build does not offer', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    const device = phone('de-DE', 'pt-BR')

    const shown = await prepareLocale({ deviceTags: device })

    expect(shown).toBe('en')
    expect(device).toHaveBeenCalledTimes(1)
    expect(SURFACE.hello).toBe('Hello')
  })

  it('follows the phone where the stored language is one the build no longer offers', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    setLanguageChoice('hr')

    const shown = await prepareLocale({ deviceTags: phone('es-ES') })

    expect(shown).toBe('es')
    expect(SURFACE.hello).toBe('Hola')
  })

  it('shows the pseudo-language where it was chosen, in a build that has it', async () => {
    build.shipped = ['en', 'es', 'en-XA']
    setLanguageChoice('en-XA')

    const shown = await prepareLocale({ deviceTags: phone('es-ES') })

    expect(shown).toBe('en-XA')
    expect(SURFACE.hello).toMatch(/^⟦Ĥéļļö·+⟧$/u)
    expect(document.documentElement.lang).toBe('en-XA')
  })

  it('starts in English past the deadline, and switches when the words arrive', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    arrival.mode = 'held'
    vi.useFakeTimers()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    let started: string | null = null
    void prepareLocale({ deviceTags: phone('es-ES') }).then((shown) => {
      started = shown
    })

    await vi.advanceTimersByTimeAsync(LOCALE_DEADLINE_MS - 1)
    const stillWaiting = started
    await vi.advanceTimersByTimeAsync(1)
    const app = drawApp()
    const firstFrame = app.line()
    arrival.release()
    await settle()

    expect(LOCALE_DEADLINE_MS).toBe(1500)
    expect(stillWaiting).toBeNull()
    expect(started).toBe('en')
    expect(firstFrame).toBe('Hello')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(app.line()).toBe('Hola')
    expect(app.redraws()).toBe(1)
    expect(document.documentElement.lang).toBe('es')
  })

  it('switches in place past the deadline while a run is going, and draws nothing again', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    arrival.mode = 'held'
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const order: string[] = []
    const room = roomWithRun(order)
    void prepareLocale({ deviceTags: phone('es-ES') })
    await vi.advanceTimersByTimeAsync(LOCALE_DEADLINE_MS)
    const app = drawApp()
    room.play()

    arrival.release()
    await settle()

    expect(SURFACE.hello).toBe('Hola')
    expect(app.redraws()).toBe(0)
    expect(order).toEqual([])
    expect(runState()).toBe('active')
  })

  it('leaves a choice made while the words were late to decide', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    arrival.mode = 'held'
    vi.useFakeTimers()
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    void prepareLocale({ deviceTags: phone('es-ES') })
    await vi.advanceTimersByTimeAsync(LOCALE_DEADLINE_MS)
    const app = drawApp()

    await chooseLanguage('en')
    arrival.release()
    await settle()

    expect(appLocale()).toBe('en')
    expect(app.line()).toBe('Hello')
    expect(app.redraws()).toBe(0)
  })

  it('goes on in English when the words fail to load, and says so once', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    arrival.mode = 'fails'
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    const started = prepareLocale({ deviceTags: phone('es-ES') })

    await expect(started).resolves.toBe('es')
    expect(SURFACE.hello).toBe('Hello')
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]?.[0])).toContain(
      '"es" catalogs did not load',
    )
  })

  it('starts in English when the phone will not say its language, and says so once', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    const started = prepareLocale({
      deviceTags: () => Promise.reject(new Error('plugin gone')),
    })

    await expect(started).resolves.toBe('en')
    expect(SURFACE.hello).toBe('Hello')
    expect(warn).toHaveBeenCalledTimes(1)
  })
})

describe("the names of the singer's badges, before the first frame", () => {
  /** A launch, with nothing loaded before it: a badge's name in the first
   *  frame, and whether the table of the names was asked for. */
  async function launch(
    choice: LanguageChoice,
    tag: string,
    table?: () => Promise<object>,
  ) {
    vi.resetModules()
    let asked = false
    vi.doMock('@/lib/mark-table', async (importOriginal) => {
      asked = true
      return table === undefined ? importOriginal() : table()
    })
    const store = await import('@/stores/locale-store')
    const { markName } = await import('@/lib/mark-words')
    const app = await import('./app-language')
    store.setLanguageChoice(choice)
    await app.prepareLocale({ deviceTags: phone(tag) })
    return { name: markName('First Victory'), asked }
  }

  afterEach(() => {
    vi.doUnmock('@/lib/mark-table')
  })

  it('come with a language that is not English', async () => {
    build.shipped = ['en', 'es', 'en-XA']

    const frame = await launch('en-XA', 'en-GB')

    expect(frame.asked).toBe(true)
    expect(frame.name).toMatch(/^⟦Ƒîŕšţ Ṽîçţöŕý·+⟧$/u)
  })

  it('come with their translation, which is loaded once the table is in', async () => {
    build.shipped = ['en', 'es']

    const frame = await launch('es', 'en-GB', async () => {
      const copy = await import('@/lib/i18n/copy')
      const MARKS = copy.defineCopy(
        'i18n:test-marks',
        { victory: 'First Victory' },
        {
          es: async () => ({
            MESSAGES: copy.registerCatalog('i18n:test-marks.es', {
              victory: 'NAME',
            }),
          }),
        },
      )
      return {
        markText: () => MARKS.victory,
        legendText: () => MARKS.victory,
      }
    })

    expect(frame).toEqual({ name: 'NAME', asked: true })
  })

  it('are the ones the server sent on a phone in English, and nothing is loaded for them', async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']

    const frame = await launch('device', 'en-GB')

    expect(frame).toEqual({ name: 'First Victory', asked: false })
  })
})

describe('a change of language', () => {
  beforeEach(() => {
    build.shipped = ['en', 'es', 'en-XA']
    build.complete = ['en']
  })

  it('draws the app again once, in the new language', async () => {
    const app = drawApp()
    const before = app.line()

    await chooseLanguage('es')

    expect(before).toBe('Hello')
    expect(app.line()).toBe('Hola')
    expect(app.redraws()).toBe(1)
    expect(appLocale()).toBe('es')
  })

  it('tells VoiceOver and TalkBack the language, on <html lang>', async () => {
    drawApp()

    await chooseLanguage('es')
    const spanish = document.documentElement.lang
    await chooseLanguage('en-XA')

    expect(spanish).toBe('es')
    expect(document.documentElement.lang).toBe('en-XA')
  })

  it('lays the reminders out again, in the language now shown', async () => {
    drawApp()
    const words: string[] = []
    const stop = followLanguageChanges({
      redraw: () => undefined,
      reminders: async () => {
        words.push(SURFACE.hello)
      },
    })

    await chooseLanguage('es')
    stop()

    expect(words).toEqual(['Hola'])
  })

  it('draws nothing again for the language already shown', async () => {
    const app = drawApp()
    const reminders = vi.fn(async () => undefined)
    const stop = followLanguageChanges({ redraw: () => undefined, reminders })

    await chooseLanguage('en')
    await chooseLanguage('device')
    stop()

    expect(app.redraws()).toBe(0)
    expect(reminders).not.toHaveBeenCalled()
  })

  it('takes the later of two quick choices', async () => {
    const app = drawApp()
    arrival.mode = 'held'

    const first = chooseLanguage('es')
    await settle()
    await chooseLanguage('en-XA')
    arrival.release()
    await first

    expect(appLocale()).toBe('en-XA')
    expect(app.redraws()).toBe(1)
  })

  it('ends a run on screen as Stop does, before the app is drawn again', async () => {
    const order: string[] = []
    const room = roomWithRun(order)
    room.play()
    unfollow = followLanguageChanges({
      redraw: () => {
        order.push(`redraw while ${runState()}`)
      },
    })

    await chooseLanguage('es')

    expect(order).toEqual(['stop', 'redraw while browsing'])
    expect(runOwner()).toBeNull()
  })

  it('lets go of a parked run, which the drawing again could not bring back', async () => {
    const order: string[] = []
    const room = roomWithRun(order)
    room.play()
    // The singer left the room, as a rail tab leaves it: the run is parked,
    // and its room unmounted.
    parkRun()
    setActiveTab(TAB_PROGRESS)
    unregister()
    unregister = () => undefined
    const before = [parked(), runState()]
    unfollow = followLanguageChanges({ redraw: () => undefined })

    await chooseLanguage('es')

    expect(before).toEqual([true, 'paused'])
    expect(order).toEqual(['park'])
    expect(parked()).toBe(false)
    expect(runOwner()).toBeNull()
  })

  it('hands the focus to the row that was chosen, once, after the redraw', async () => {
    drawApp()

    await chooseLanguage('es')

    expect(takeChoiceFocus()).toBe('es')
    expect(takeChoiceFocus()).toBeNull()
  })
})

describe('what "Match this phone" names', () => {
  it('is English without asking, while English is the only complete language', async () => {
    build.shipped = ['en', 'es', 'en-XA']
    const device = phone('es-ES')

    await expect(phoneLocale(device)).resolves.toBe('en')
    expect(device).not.toHaveBeenCalled()
  })

  it("is the phone's own language once that language is complete", async () => {
    build.shipped = ['en', 'es']
    build.complete = ['en', 'es']

    await expect(phoneLocale(phone('es-AR'))).resolves.toBe('es')
  })
})
