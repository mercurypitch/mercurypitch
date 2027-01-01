import { cleanup, fireEvent, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { layoutFor } from '../one-song/geometry'
import { begin, clearAway, onLeave, open, settle } from './one-song.fixture'
import { heard, mic } from './one-song-stand-ins.fixture'

// What is held here is the way through the rooms, what each room leaves to
// the visitor, and that every control works by touch, by key and by a click
// with no pointer.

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
  it('goes from Sing to the party, and then Home', async () => {
    await open()
    const way = [
      ['One word to sing: oh.', 'Karaoke Night'],
      ['Take the singer out.', 'Piano, guitar or drums'],
      ['Tap to play it.', 'Karaoke Party'],
      ['Now everybody.', 'Go to Home'],
    ] as const
    for (const [heading, next] of way) {
      expect(title()).toBe(heading)
      fireEvent.click(button(next))
      await settle()
    }
    expect(onLeave).toHaveBeenCalledOnce()
  })

  it('says each room is free, and has Not now in every one', async () => {
    await open()
    for (const tab of ['Sing', 'Karaoke', 'Piano', 'Party']) {
      fireEvent.click(button(tab))
      await settle()
      expect(screen.getByText('Free')).toBeTruthy()
      expect(button('Not now')).toBeTruthy()
    }
    fireEvent.click(button('Not now'))
    expect(onLeave).toHaveBeenCalledOnce()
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
    for (let i = 0; i < 6; i++)
      fireEvent.keyDown(heading, { key: 'ArrowRight' })
    await settle()
    expect(title()).toBe('Now everybody.')
    expect(onLeave).not.toHaveBeenCalled()
  })

  it('goes on with the arrows from a control that a room took with it', async () => {
    await open()
    const hold = button('Hold to sing')
    hold.focus()
    fireEvent.keyDown(hold, { key: 'ArrowRight' })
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

  it('lights it while the example voice still sings', async () => {
    await open()
    fireEvent.pointerDown(button('Hold to sing'), { pointerId: 1 })
    await settle(1000)
    expect(button('Karaoke Night').dataset.lit).toBeUndefined()
    await settle(1000)
    expect(button('Karaoke Night').dataset.lit).toBe('')
  })

  it('lets everything go on the way out', async () => {
    await open(true)
    expect(mic.isOpen).toBe(true)
    cleanup()
    expect(heard.left).toBe(1)
    expect(mic.isOpen).toBe(false)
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
  it('has the example voice only while the button is held', async () => {
    await open()
    const hold = button('Hold to sing')
    expect(heard.levels.voice).toBe(0)
    fireEvent.pointerDown(hold, { pointerId: 1 })
    expect(heard.levels.voice).toBe(1)
    expect(screen.getByText(/An example voice/).dataset.on).toBe('')
    await settle(900)
    fireEvent.pointerUp(hold, { pointerId: 1 })
    fireEvent.click(hold)
    expect(heard.levels.voice).toBe(0)
    expect(mic.asked).toBe(0)
  })

  it('goes on after a quick tap until the next one, and for a click by key', async () => {
    await open()
    const hold = button('Hold to sing')
    press(hold)
    expect(heard.levels.voice).toBe(1)
    await settle(900)
    press(hold)
    expect(heard.levels.voice).toBe(0)
    fireEvent.click(hold)
    expect(heard.levels.voice).toBe(1)
    expect(hold.getAttribute('aria-pressed')).toBe('true')
  })

  it('has the visitor’s own voice where they sang before, and turns it off', async () => {
    await open(true)
    const own = button('Your microphone is on')
    press(own)
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(button('Your microphone is off')).toBeTruthy()
    expect(heard.levels.voice).toBe(0)
    press(own)
    await settle()
    expect(mic.isOpen).toBe(true)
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
      expect(button('Merc can hear you')).toBeTruthy()
      mic.hears = { singing: false, level: 0 }
      mic.midi = null
      await settle(1500)
      expect(screen.queryAllByText(/in tune/)).toHaveLength(said)
      cleanup()
    }
  })

  it('stays on when it opened under a finger that held for the example', async () => {
    mic.allowed = true
    vi.stubGlobal('navigator', {
      ...navigatorFacts(),
      userActivation: { hasBeenActive: false },
    })
    await open(false)
    const hold = button('Hold to sing')
    fireEvent.pointerDown(hold, { pointerId: 1 })
    await settle(900)
    expect(button('Your microphone is on')).toBeTruthy()
    fireEvent.pointerUp(hold, { pointerId: 1 })
    fireEvent.click(hold)
    await settle(900)
    expect(mic.isOpen).toBe(true)
    expect(button('Your microphone is on')).toBeTruthy()
    press(hold)
    expect(mic.isOpen).toBe(false)
  })

  it('stays on when it opened under a space key that was held', async () => {
    mic.allowed = true
    vi.stubGlobal('navigator', {
      ...navigatorFacts(),
      userActivation: { hasBeenActive: false },
    })
    await open(false)
    const hold = button('Hold to sing')
    fireEvent.keyDown(hold, { key: ' ' })
    await settle(900)
    expect(button('Your microphone is on')).toBeTruthy()
    // A button's click comes as the key goes up.
    fireEvent.click(hold)
    await settle()
    expect(mic.isOpen).toBe(true)
    fireEvent.keyDown(hold, { key: ' ' })
    fireEvent.click(hold)
    expect(mic.isOpen).toBe(false)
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
    expect(button('Your microphone is on')).toBeTruthy()
  })

  it('says it when the microphone is on and gives no sound', async () => {
    Object.assign(mic, { opens: false, says: 'silent' })
    await open(false)
    fireEvent.click(button('Use my own voice'))
    await settle()
    expect(screen.getByText(/gives no sound/).dataset.on).toBe('')
  })

  it('keeps the focus when the words that held it make way for the microphone', async () => {
    mic.asks = true
    await open(false)
    const own = button('Use my own voice')
    own.focus()
    fireEvent.click(own)
    mic.answer()
    await settle()
    expect(document.activeElement).toBe(button('Your microphone is on'))
  })

  it('ends the example held while the browser asks, once the microphone is theirs', async () => {
    mic.asks = true
    await open(false)
    fireEvent.click(button('Use my own voice'))
    await settle()
    press(button('Hold to sing'))
    expect(heard.levels.voice).toBe(1)
    mic.answer()
    await settle()
    expect(button('Your microphone is on')).toBeTruthy()
    expect(heard.levels.voice).toBe(0)
  })

  it('closes a microphone that is allowed after they went on', async () => {
    mic.asks = true
    await open(false)
    fireEvent.click(button('Use my own voice'))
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
    expect(button('Your microphone is off')).toBeTruthy()
    expect(mic.asked).toBe(2)
    mic.opens = true
    press(button('Your microphone is off'))
    await settle()
    expect(button('Your microphone is on')).toBeTruthy()
  })

  it('says so when their own microphone does not come on again', async () => {
    await open(true)
    press(button('Your microphone is on'))
    mic.opens = false
    press(button('Your microphone is off'))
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
    expect(button('Your microphone is on')).toBeTruthy()
  })

  it('leaves a microphone off that they turned off, in every room', async () => {
    await open(true)
    press(button('Your microphone is on'))
    fireEvent.click(button('Karaoke'))
    fireEvent.click(button('Sing'))
    await settle()
    expect(mic.isOpen).toBe(false)
    expect(mic.asked).toBe(1)
  })

  it('never asks a visitor who said no, and keeps the example', async () => {
    await open(false)
    expect(mic.asked).toBe(0)
    expect(button('Hold to sing')).toBeTruthy()
  })

  it('has a way to the microphone that asks on the tap, and then it is theirs', async () => {
    await open(false)
    press(button('Hold to sing'))
    expect(
      screen.queryByRole('button', { name: 'Use my own voice' }),
    ).toBeNull()
    press(button('Keep holding'))
    fireEvent.click(button('Use my own voice'))
    await settle()
    expect(mic.asked).toBe(1)
    expect(mic.isOpen).toBe(true)
    expect(heard.levels.voice).toBe(0)
    expect(button('Your microphone is on')).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: 'Use my own voice' }),
    ).toBeNull()
  })

  it('says so when the microphone stays off, keeps the example and can be asked again', async () => {
    mic.opens = false
    await open(false)
    fireEvent.click(button('Use my own voice'))
    await settle()
    expect(screen.getByText(/The microphone stayed off/).dataset.on).toBe('')
    press(button('Hold to sing'))
    expect(heard.levels.voice).toBe(1)
    press(button('Keep holding'))
    mic.opens = true
    fireEvent.click(button('Use my own voice'))
    await settle()
    expect(mic.isOpen).toBe(true)
  })

  it('keeps the example where the microphone does not open', async () => {
    mic.opens = false
    await open(true)
    expect(mic.asked).toBe(1)
    fireEvent.click(button('Hold to sing'))
    expect(heard.levels.voice).toBe(1)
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
    const mila = button('Mila cheers')
    fireEvent.pointerDown(mila)
    await settle(650)
    fireEvent.pointerUp(mila)
    fireEvent.click(mila)
    await settle(1000)
    expect(heard.shots).toHaveLength(3)
    fireEvent.click(mila)
    expect(heard.shots).toHaveLength(4)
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
