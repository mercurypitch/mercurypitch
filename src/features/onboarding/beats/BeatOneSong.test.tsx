import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { closeConsentSettings, openConsentSettings } from '@/lib/consent'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { layoutFor } from '../one-song/geometry'
import { begin, clearAway, onLeave, onOpenPage, open, settle, } from './one-song.fixture'
import { heard, mic } from './one-song-stand-ins.fixture'

// What is held here is the way through the rooms, what each room leaves to
// the visitor, and that every control works by touch, by key and by a click
// with no pointer.

vi.mock('@/db/services/billing-service', async (original) =>
  (await import('./one-song-stand-ins.fixture')).billingStandIn(original),
)
vi.mock('../one-song/song-sound', async () =>
  (await import('./one-song-stand-ins.fixture')).songSoundStandIn(),
)
vi.mock('../one-song/visitor-voice', async () =>
  (await import('./one-song-stand-ins.fixture')).visitorVoiceStandIn(),
)

beforeEach(begin)
afterEach(clearAway)

const button = (name: string | RegExp): HTMLElement =>
  screen.getByRole('button', { name })
/** The way on, which has the same words as the next room's tab. */
const nextButton = (): HTMLElement =>
  document.querySelector<HTMLElement>('button[class*="next"]') ?? document.body
const ON = 'Turn on the microphone'
const OFF = 'Turn off the microphone'
/** What stands there instead of a button while the microphone is on. */
const LISTENING = 'Sing. Merc is listening.'
/** What the page asks of the browser, without the rest of it. */
const navigatorFacts = () => ({
  userAgent: navigator.userAgent,
  permissions: navigator.permissions,
})
const title = (): string =>
  screen.getByRole('heading', { level: 1 }).textContent ?? ''
const press = (element: HTMLElement): void => {
  fireEvent.pointerDown(element, { clientX: 200, clientY: 500, pointerId: 1 })
  fireEvent.pointerUp(element, { clientX: 200, clientY: 500, pointerId: 1 })
  fireEvent.click(element)
}

describe('the way through the rooms', () => {
  it('goes from Sing to a song of their own, and on to Karaoke Night', async () => {
    await open()
    const way = [
      ['One word to sing: oh.', 'Karaoke Night'],
      ['Take the singer out.', 'Piano, guitar or drums'],
      ['Tap to play it.', 'Karaoke Party'],
      ['Make them cheer.', 'Your song'],
      ['Now your own song.', 'Add a song'],
    ] as const
    for (const [heading, next] of way) {
      expect(title()).toBe(heading)
      expect(nextButton().textContent).toBe(next)
      fireEvent.click(nextButton())
      await settle(500)
    }
    expect(onOpenPage.mock.calls).toEqual([['/karaoke-night']])
    expect(onLeave).not.toHaveBeenCalled()
  })

  it('speaks of no price in the rooms, and has Not now in every one', async () => {
    await open()
    for (const tab of ['Sing', 'Karaoke', 'Piano', 'Party']) {
      fireEvent.click(button(tab))
      await settle()
      expect(screen.queryByText(/free/i)).toBeNull()
      expect(button('Not now')).toBeTruthy()
    }
    fireEvent.click(button('Not now'))
    expect(onLeave.mock.calls).toEqual([['later', 'party']])
  })

  it('opens on its heading, for a screen reader', async () => {
    await open()
    expect(document.activeElement).toBe(screen.getByRole('heading'))
  })

  it('changes rooms with the arrows and stops at both ends', async () => {
    await open()
    const heading = screen.getByRole('heading')
    fireEvent.keyDown(heading, { key: 'ArrowLeft' })
    expect(title()).toBe('One word to sing: oh.')
    for (let i = 0; i < 7; i++)
      fireEvent.keyDown(heading, { key: 'ArrowRight' })
    await settle()
    expect(title()).toBe('Now your own song.')
    expect(onOpenPage).not.toHaveBeenCalled()
  })

  it('goes on with the arrows from a control that a room took with it', async () => {
    await open()
    const round = button(ON)
    round.focus()
    fireEvent.keyDown(round, { key: 'ArrowRight' })
    await settle()
    expect(document.activeElement).toBe(screen.getByRole('heading'))
    const on = document.activeElement ?? document.body
    fireEvent.keyDown(on, { key: 'ArrowRight' })
    await settle()
    expect(title()).toBe('Tap to play it.')
  })

  it('lights the way on once the room was played, and for a listener after a while', async () => {
    await open()
    fireEvent.click(button('Karaoke'))
    await settle()
    const next = button('Piano, guitar or drums')
    expect(next.dataset.lit).toBeUndefined()
    fireEvent.input(screen.getByRole('slider'), { target: { value: '0' } })
    expect(next.dataset.lit).toBe('')
    fireEvent.click(next)
    await settle(19_000)
    expect(button('Karaoke Party').dataset.lit).toBeUndefined()
    await settle(1_500)
    expect(button('Karaoke Party').dataset.lit).toBe('')
  })

  it('lights it once the example was heard and stopped, not while it sings', async () => {
    await open()
    const lit = (): string | undefined => button('Karaoke Night').dataset.lit
    fireEvent.click(button('Hear an example'))
    await settle(1000)
    fireEvent.click(button('Stop the example'))
    expect(lit()).toBeUndefined()
    fireEvent.click(button('Hear an example'))
    await settle(4000)
    expect(lit()).toBeUndefined()
    fireEvent.click(button('Stop the example'))
    expect(lit()).toBe('')
  })

  it('lets everything go on the way out', async () => {
    await open(true)
    expect(mic.isOpen).toBe(true)
    cleanup()
    expect(heard.left).toBe(1)
    expect(mic.isOpen).toBe(false)
  })
})

describe('the cookie question', () => {
  const ASKED = 'Answer the cookie question and the song starts.'
  afterEach(closeConsentSettings)

  it('comes before the song, which starts with the answer', async () => {
    openConsentSettings()
    await open()
    expect(screen.getByText(ASKED)).toBeTruthy()
    expect(heard.held).toBe(true)
    press(screen.getByRole('heading'))
    fireEvent.click(button('Turn the sound on'))
    fireEvent.keyDown(screen.getByRole('heading'), { key: ' ' })
    expect(heard.starts).toBe(0)

    closeConsentSettings()
    expect(heard.starts).toBe(1)
    expect(heard.held).toBe(false)
    expect(screen.queryByText(ASKED)).toBeNull()
    expect(button(ON)).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('heading'))
  })

  it('leaves the microphone shut until then, where it is theirs already', async () => {
    openConsentSettings()
    await open(true)
    press(screen.getByRole('heading'))
    await settle()
    expect(mic.asked).toBe(0)
    closeConsentSettings()
    await settle()
    expect(mic.asked).toBe(1)
  })

  it('keeps no room shut, and no instrument sounds', async () => {
    openConsentSettings()
    await open()
    fireEvent.click(button('Karaoke Night'))
    fireEvent.click(button('Piano, guitar or drums'))
    expect(screen.getByText(ASKED)).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: 'Play the next note' }),
    ).toBeNull()
    fireEvent.keyDown(screen.getByRole('heading'), { key: ' ' })
    expect(heard.shots).toEqual([])
    fireEvent.click(button('Not now'))
    expect(onLeave).toHaveBeenCalledWith('later', 'piano')
  })
})

describe('its languages', () => {
  it('are all connected, and turn a page that is open', async () => {
    await open()
    const said = [title()]
    for (const language of ['de', 'es', 'fr', 'hr', 'it'] as const) {
      vi.useRealTimers()
      await loadLocale(language)
      setAppLocale(language)
      said.push(title())
    }
    setAppLocale('en')
    expect(new Set(said).size).toBe(6)
  })
})

describe('Sing', () => {
  it('has an example voice until it is stopped, and asks for no microphone', async () => {
    await open()
    expect(heard.levels.voice).toBe(0)
    fireEvent.click(button('Hear an example'))
    expect(heard.levels.voice).toBe(1)
    expect(screen.getByText(/An example voice/).dataset.on).toBe('')
    await settle(900)
    fireEvent.click(button('Stop the example'))
    expect(heard.levels.voice).toBe(0)
    expect(button('Hear an example')).toBeTruthy()
    expect(mic.asked).toBe(0)
  })

  it('has the example where a tap would open a microphone that is allowed', async () => {
    mic.allowed = true
    vi.stubGlobal('navigator', {
      ...navigatorFacts(),
      userActivation: { hasBeenActive: false },
    })
    await open(false)
    fireEvent.click(button('Hear an example'))
    await settle()
    expect(heard.levels.voice).toBe(1)
    expect(mic.asked).toBe(0)
  })

  it('has the visitor’s own voice where they sang before, and turns it off', async () => {
    await open(true)
    press(button(OFF))
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(heard.levels.voice).toBe(0)
    press(button(ON))
    await settle()
    expect(mic.isOpen).toBe(true)
  })

  it('listens on where somebody presses what says so, to begin', async () => {
    await open(true)
    const sign = screen.getByText(LISTENING)
    expect(sign.closest('button')).toBeNull()
    press(sign)
    fireEvent.keyDown(screen.getByRole('heading'), { key: ' ' })
    await settle()
    expect(mic.isOpen).toBe(true)
    expect(screen.queryByRole('button', { name: ON })).toBeNull()
  })

  it('counts the notes on the line, and says nothing where there are none', async () => {
    for (const [midi, said] of [
      [64, 1],
      [null, 0],
    ] as const) {
      mic.midi = midi
      mic.hears = { singing: true, level: 0.5 }
      await open(true)
      // Long enough to hold every E of the song.
      await settle(20_000)
      expect(screen.getByText('Merc can hear you')).toBeTruthy()
      mic.hears = { singing: false, level: 0 }
      mic.midi = null
      await settle(1500)
      expect(screen.queryAllByText(/in tune/)).toHaveLength(said)
      cleanup()
    }
  })

  it('takes a key that is held for one press, on either button', async () => {
    await open(true)
    for (const name of [OFF, ON]) {
      const held = { key: 'Enter', repeat: true }
      expect(fireEvent.keyDown(button(name), { key: 'Enter' })).toBe(true)
      expect(fireEvent.keyDown(button(name), held)).toBe(false)
      fireEvent.click(button(name))
      await settle()
    }
  })

  it('has the focus on the other button, once one was pressed', async () => {
    await open(true)
    for (const [name, next] of [
      [OFF, ON],
      [ON, OFF],
    ]) {
      button(name).focus()
      fireEvent.click(button(name))
      await settle()
      expect(document.activeElement).toBe(button(next))
    }
  })

  it('closes a microphone that opens on a page nobody looks at, until they do', async () => {
    mic.asks = true
    await open(false)
    fireEvent.click(button(ON))
    await settle()
    const state = vi.spyOn(document, 'visibilityState', 'get')
    state.mockReturnValue('hidden')
    mic.answer()
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(button(ON)).toBeTruthy()
    mic.asks = false
    state.mockReturnValue('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    await settle()
    expect(mic.isOpen).toBe(true)
  })

  it('knows that a muted song still fades, and then is gone', async () => {
    await open(true)
    fireEvent.click(screen.getByRole('heading'))
    await settle(200)
    expect(mic.beds.at(-1)).not.toBeNull()
    fireEvent.click(button('Turn the sound off'))
    await settle(500)
    expect(mic.beds.at(-1)).not.toBeNull()
    await settle(1000)
    expect(mic.beds.at(-1)).toBeNull()
  })

  it('listens to nobody on a hidden page, and comes back with it', async () => {
    await open(true)
    const state = vi.spyOn(document, 'visibilityState', 'get')
    state.mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(mic.isOpen).toBe(false)
    state.mockReturnValue('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    await settle()
    expect(mic.isOpen).toBe(true)
    expect(screen.getByText(LISTENING)).toBeTruthy()
  })

  it('says it when the microphone is on and gives no sound', async () => {
    Object.assign(mic, { opens: false, says: 'silent' })
    await open(false)
    fireEvent.click(button(ON))
    await settle()
    expect(screen.getByText(/gives no sound/).dataset.on).toBe('')
  })

  it('keeps the focus when the example it was on makes way for the microphone', async () => {
    mic.asks = true
    await open(false)
    fireEvent.click(button(ON))
    await settle()
    button('Hear an example').focus()
    mic.answer()
    await settle()
    expect(document.activeElement).toBe(button(OFF))
  })

  it('ends the example they heard while the browser asked, once the microphone is theirs', async () => {
    mic.asks = true
    await open(false)
    fireEvent.click(button(ON))
    await settle()
    fireEvent.click(button('Hear an example'))
    expect(heard.levels.voice).toBe(1)
    mic.answer()
    await settle()
    expect(screen.getByText(LISTENING)).toBeTruthy()
    expect(heard.levels.voice).toBe(0)
  })

  it('closes a microphone that is allowed after they went on', async () => {
    mic.asks = true
    await open(false)
    fireEvent.click(button(ON))
    await settle()
    fireEvent.click(button('Karaoke'))
    mic.answer()
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(title()).toBe('Take the singer out.')
  })

  it('opens the microphone again when the app has closed it', async () => {
    await open(true)
    expect(mic.asked).toBe(1)
    mic.isOpen = false
    mic.opens = false
    await settle(50)
    expect(button(ON)).toBeTruthy()
    expect(mic.asked).toBe(2)
    mic.opens = true
    press(button(ON))
    await settle()
    expect(screen.getByText(LISTENING)).toBeTruthy()
  })

  it('says so when their own microphone does not come on again', async () => {
    await open(true)
    press(button(OFF))
    mic.opens = false
    press(button(ON))
    await settle()
    expect(screen.getByText(/The microphone stayed off/).dataset.on).toBe('')
  })

  it('waits for the first tap where no browser opens a microphone without one', async () => {
    vi.stubGlobal('navigator', {
      ...navigatorFacts(),
      userActivation: { hasBeenActive: false },
    })
    mic.allowed = true
    await open(false)
    expect(mic.asked).toBe(0)
    fireEvent.click(screen.getByRole('heading'))
    await settle()
    expect(mic.asked).toBe(1)
    expect(screen.getByText(LISTENING)).toBeTruthy()
  })

  it('leaves a microphone off that they turned off, in every room', async () => {
    await open(true)
    press(button(OFF))
    fireEvent.click(button('Karaoke'))
    fireEvent.click(button('Sing'))
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(mic.asked).toBe(1)
  })

  it('never asks a visitor who said no before, and says what a press does', async () => {
    await open(false)
    expect(mic.asked).toBe(0)
    expect(button(ON)).toBeTruthy()
    expect(button('Hear an example')).toBeTruthy()
  })

  it('asks for the microphone on the press, and then it is theirs', async () => {
    await open(false)
    fireEvent.click(button('Hear an example'))
    press(button(ON))
    await settle()
    expect(mic.asked).toBe(1)
    expect(mic.isOpen).toBe(true)
    expect(heard.levels.voice).toBe(0)
    expect(screen.getByText(LISTENING)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /example/ })).toBeNull()
  })

  it('offers the example after a no, never asks by itself again, and asks anew on a press', async () => {
    mic.opens = false
    await open(false)
    press(button(ON))
    await settle()
    expect(screen.getByText(/Hear the example instead/).dataset.on).toBe('')
    fireEvent.click(button('Hear an example'))
    expect(heard.levels.voice).toBe(1)
    fireEvent.click(button('Stop the example'))
    fireEvent.click(button('Karaoke'))
    fireEvent.click(button('Sing'))
    await settle()
    expect(mic.asked).toBe(1)
    mic.opens = true
    press(button(ON))
    await settle()
    expect(mic.isOpen).toBe(true)
  })

  it('says why after the example, where that was started while the browser asked', async () => {
    Object.assign(mic, { opens: false, asks: true })
    await open(false)
    press(button(ON))
    expect(button('Waiting for the microphone')).toBeTruthy()
    fireEvent.click(button('Hear an example'))
    mic.answer()
    await settle()
    expect(heard.levels.voice).toBe(1)
    fireEvent.click(button('Stop the example'))
    const why = screen.getByText(/The microphone stayed off/)
    expect(why.dataset.on).toBe('')
    // Read out as it comes.
    expect(why.getAttribute('role')).toBe('status')
    expect(button(ON)).toBeTruthy()
  })

  it('says that another tab has the microphone', async () => {
    Object.assign(mic, { opens: false, says: 'taken' })
    await open(false)
    press(button(ON))
    await settle()
    expect(screen.getByText(/Another tab has the microphone/).dataset.on).toBe(
      '',
    )
  })

  it('leaves the microphone off for the example, where they turned it off', async () => {
    await open(true)
    press(button(OFF))
    fireEvent.click(button('Hear an example'))
    fireEvent.click(button('Stop the example'))
    fireEvent.click(screen.getByRole('heading'))
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(mic.asked).toBe(1)
  })

  it('closes the microphone with the room, and opens it on the way back', async () => {
    await open(true)
    fireEvent.click(button('Karaoke'))
    await settle()
    expect(mic.isOpen).toBe(false)
    fireEvent.click(button('Sing'))
    await settle()
    expect(mic.isOpen).toBe(true)
  })
})

describe('the other rooms', () => {
  it('Karaoke Night gives the stage over as the singer goes', async () => {
    await open()
    fireEvent.click(button('Karaoke'))
    await settle()
    const fader = screen.getByRole('slider', { name: 'Singer volume' })
    fireEvent.input(fader, { target: { value: '40' } })
    expect(title()).toBe('Take the singer out.')
    expect(heard.levels.voice).toBeCloseTo(0.4)
    fireEvent.input(fader, { target: { value: '0' } })
    expect(title()).toBe("Now it's your stage.")
    expect(heard.levels.voice).toBe(0)
  })

  it('the instrument is picked by a click and by the arrows', async () => {
    await open()
    fireEvent.click(button('Piano'))
    await settle()
    fireEvent.click(screen.getByRole('radio', { name: 'Guitar Night' }))
    await settle()
    expect(title()).toBe('Strum it.')
    expect(heard.levels.guitar).toBeUndefined()
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Guitar Night' }), {
      key: 'ArrowRight',
    })
    await settle()
    expect(title()).toBe('Drum it.')
    expect(button('Drums')).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Drum Night' }).tabIndex).toBe(0)
  })

  it('the instrument is played by touch and by key', async () => {
    await open()
    fireEvent.click(button('Piano'))
    await settle()
    press(button('Play the next note'))
    expect(heard.shots.at(-1)).toMatch(/^key \d+$/)
    fireEvent.click(screen.getByRole('radio', { name: 'Guitar Night' }))
    heard.shots = []
    press(button('Strum the chord'))
    expect(heard.shots).toHaveLength(1)
    expect(heard.shots[0]).toMatch(/^g(G|Em|C|D)$/)
    fireEvent.click(screen.getByRole('radio', { name: 'Drum Night' }))
    heard.shots = []
    fireEvent.click(button('Hit the bass drum'))
    fireEvent.keyDown(screen.getByRole('heading'), { key: ' ' })
    expect(heard.shots).toEqual(['kick', 'kick'])
  })

  it('a sweep over the strings is one chord, however slow, until it turns', async () => {
    await open()
    fireEvent.click(button('Piano'))
    await settle()
    fireEvent.click(screen.getByRole('radio', { name: 'Guitar Night' }))
    await settle()
    const strings = button('Strum the chord')
    const { y, gap } = layoutFor(window.innerWidth, window.innerHeight).strings
    // A MouseEvent, as jsdom's pointer events carry no place.
    const finger = (type: string, row: number): void => {
      const clientY = y + row * gap
      strings.dispatchEvent(new MouseEvent(type, { bubbles: true, clientY }))
    }
    const sweep = async (from: number, to: number): Promise<void> => {
      const step = Math.sign(to - from) / 2
      for (let row = from; row !== to; row += step) {
        finger('pointermove', row + step)
        await settle(150)
      }
    }
    finger('pointerdown', -0.5)
    await sweep(-0.5, 5.5)
    expect(heard.shots).toHaveLength(1)
    await sweep(5.5, -0.5)
    expect(heard.shots).toHaveLength(2)
    fireEvent.pointerUp(strings, { pointerId: 1 })
    fireEvent.click(strings)
    expect(heard.shots).toHaveLength(2)
  })

  it('a guest cheers for as long as their button is held', async () => {
    await open()
    fireEvent.click(button('Party'))
    await settle()
    const grace = button('Grace cheers')
    fireEvent.pointerDown(grace)
    await settle(650)
    fireEvent.pointerUp(grace)
    fireEvent.click(grace)
    await settle(1000)
    expect(heard.shots).toHaveLength(3)
    fireEvent.click(grace)
    expect(heard.shots).toHaveLength(4)
  })

  it('one guest cheers by itself where nobody touched them, and that lights nothing', async () => {
    await open()
    fireEvent.click(button('Party'))
    await settle(2_000)
    expect(heard.shots).toEqual([])
    await settle(500)
    expect(heard.shots).toEqual(['hat'])
    expect(button('Grace cheers').dataset.lifted).toBe('')
    await settle(6_000)
    expect(heard.shots).toHaveLength(1)
    expect(button('Grace cheers').dataset.lifted).toBeUndefined()
    fireEvent.click(button('Jack cheers'))
    expect(nextButton().dataset.lit).toBeUndefined()
  })

  it('the first tap on the sign in the bar brings the song, and mutes nothing', async () => {
    await open()
    expect(heard.starts).toBe(0)
    fireEvent.click(button('Turn the sound on'))
    expect(heard.starts).toBe(1)
    expect(heard.muted).toBe(false)
    expect(button('Turn the sound off')).toBeTruthy()
  })

  it('a tap on the picture brings the song, and after a lost file again', async () => {
    await open()
    fireEvent.click(screen.getByRole('heading'))
    expect(heard.starts).toBe(1)
    heard.tell('lost')
    expect(button('Turn the sound on')).toBeTruthy()
    fireEvent.click(button('Turn the sound on'))
    expect(heard.starts).toBe(2)
    expect(button('Turn the sound off')).toBeTruthy()
  })

  it('the sound is turned off and on from the bar', async () => {
    await open()
    fireEvent.click(screen.getByRole('heading'))
    fireEvent.click(button('Turn the sound off'))
    expect(heard.muted).toBe(true)
    fireEvent.click(button('Turn the sound on'))
    expect(heard.muted).toBe(false)
  })
})
