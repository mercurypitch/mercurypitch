// ============================================================
// The reveal on a page: what shows while the card turns, at rest, and
// where it cannot be shown
// ============================================================

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { JSX } from 'solid-js'
import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import { fakeWorld, pretendCanvas, resetReveals, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { stageLayout } from '@/lib/twin-reveal/reveal-frame'
import type { ReadyReveal } from './reveal-loader'
import { createRevealAhead } from './reveal-loader'
import { NOTE_MS } from './RevealButtons'
import { nobody } from './singer-art.test-fixtures'
import type { RevealState, TwinRevealDoorProps } from './TwinRevealDoor'
import { TwinRevealDoor } from './TwinRevealDoor'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)

const MATCH = {
  range: { lowMidi: 49, highMidi: 71 },
  twin: 'Freddie Mercury',
}

const states: RevealState[] = []

function show(over: Partial<TwinRevealDoorProps> = {}) {
  return render(() => (
    <TwinRevealDoor
      ahead={createRevealAhead(nobody)}
      match={MATCH}
      onGo={() => undefined}
      onState={(state) => states.push(state)}
      fallback={<p>In words</p>}
      {...over}
    />
  ))
}

const stage = () => screen.findByTestId('twin-reveal')

/** The card comes when the test says so. */
function lateCard(): () => void {
  let bring = (): void => undefined
  fakeWorld.late = new Promise<void>((resolve) => {
    bring = resolve
  })
  return bring
}

/** A phone whose setting for less motion the test can turn. */
function motionSetting(less: boolean) {
  const heard = new Set<() => void>()
  const setting = {
    matches: less,
    addEventListener: (_: string, hear: () => void) => heard.add(hear),
    removeEventListener: (_: string, hear: () => void) => heard.delete(hear),
  }
  vi.stubGlobal('matchMedia', () => setting)
  return {
    turn: (to: boolean) => {
      setting.matches = to
      heard.forEach((hear) => hear())
    },
  }
}

// The reveal is its own file on a page. Here it is compiled on the first ask,
// which can take longer than a test waits for an element.
beforeAll(async () => {
  await import('@/components/twin-reveal/TwinReveal')
})

beforeEach(() => {
  pretendCanvas()
  resetReveals()
  states.length = 0
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('while the card turns', () => {
  it('has the focus on the stage, and no button to reach', async () => {
    show()
    const turning = await stage()
    expect(turning).toHaveFocus()
    expect(turning).toHaveAccessibleName('Your voice twin')
    expect(turning).toHaveAttribute('data-done', 'off')
    expect(states).toEqual(['turning'])
  })

  it.each([' ', 'Enter', 'Escape'])(
    'comes to its end on the key "%s", which goes no further',
    async (key) => {
      const behind = vi.fn()
      show()
      fireEvent.keyDown(await stage(), { key })
      expect(reveals[0].skip).toHaveBeenCalledTimes(1)
      window.addEventListener('keydown', behind)
      // At rest the keys are the buttons' again.
      fireEvent.keyDown(await stage(), { key })
      window.removeEventListener('keydown', behind)
      expect(reveals[0].skip).toHaveBeenCalledTimes(1)
    },
  )
})

describe('while the card is on its way', () => {
  it('has the night up, and the keys, before there is anything else', () => {
    show({ box: { 'data-testid': 'box' } })
    const box = screen.getByTestId('box')
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
    expect(box.style.position).toBe('absolute')
    expect(box.style.background).toContain('linear-gradient')
    expect(box).toHaveFocus()
    expect(states).toEqual(['turning'])
  })

  it.each([
    ['goes on breathing', false, Infinity],
    ['only comes up where less motion is asked for', true, 1],
  ])(
    'has a light where the card will stand, until it does: it %s',
    async (_, less, iterations) => {
      motionSetting(less)
      const animate = vi.fn()
      HTMLElement.prototype.animate = animate
      const bring = lateCard()
      show()
      expect(screen.getByTestId('twin-reveal-light')).toBeInTheDocument()
      expect(animate).toHaveBeenCalledExactlyOnceWith(
        expect.anything(),
        expect.objectContaining({ iterations }),
      )
      await stage()
      expect(screen.getByTestId('twin-reveal-light')).toBeInTheDocument()
      bring()
      await waitFor(() =>
        expect(screen.queryByTestId('twin-reveal-light')).toBeNull(),
      )
      Reflect.deleteProperty(HTMLElement.prototype, 'animate')
    },
  )

  it.each(['a tap', 'Enter', 'Escape'])(
    'takes %s for the end, where the card then opens',
    async (sign) => {
      show({ box: { 'data-testid': 'box' } })
      const box = screen.getByTestId('box')
      if (sign === 'a tap') fireEvent.pointerDown(box)
      else expect(fireEvent.keyDown(box, { key: sign })).toBe(false)
      await stage()
      expect(reveals[0].stage?.seen).toBe(true)
      expect(states).toEqual(['turning', 'resting'])
    },
  )

  it('gives way to the surface’s own view after six seconds, whatever is late', async () => {
    lateCard()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    show()
    await vi.advanceTimersByTimeAsync(5900)
    expect(screen.getByTestId('twin-reveal')).toBeInTheDocument()
    expect(screen.queryByText('In words')).toBeNull()
    await vi.advanceTimersByTimeAsync(200)
    expect(screen.getByText('In words')).toBeInTheDocument()
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
    expect(reveals[0].disposed).toBe(true)
    expect(states).toEqual(['turning', 'away'])
  })

  it('does so for its code too, and lets go of a card that comes after', async () => {
    let bring = (_: ReadyReveal): void => undefined
    const take = async (): Promise<ReadyReveal> =>
      new Promise((resolve) => {
        bring = resolve
      })
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    show({ ahead: { fetch: vi.fn(), prepare: vi.fn(), take } })
    await vi.advanceTimersByTimeAsync(6100)
    expect(screen.getByText('In words')).toBeInTheDocument()
    vi.useRealTimers()

    await createRoot(async (dispose) => {
      const late = await createRevealAhead(nobody).take(MATCH)
      if (late === null) throw new Error('No card')
      dispose()
      expect(reveals[0].disposed).toBe(false)
      bring(late)
    })
    await waitFor(() => expect(reveals[0].disposed).toBe(true))
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
  })

  it('has no limit on a card that is there', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    show()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(screen.getByTestId('twin-reveal')).toBeInTheDocument()
    expect(screen.queryByText('In words')).toBeNull()
  })
})

describe('at rest', () => {
  // A browser gives the focus to nothing hidden, and jsdom does.
  it.each([
    ['met before', () => show({ seen: true })],
    ['drawn flat', () => ((fakeWorld.kind = 'flat'), show())],
    ['shown with less motion', () => (motionSetting(true), show())],
  ])(
    'has the words in view before the heading gets the focus, for a twin %s',
    async (_, open) => {
      const seen: (string | undefined)[] = []
      const look = (e: FocusEvent): void => {
        if (!(e.target instanceof HTMLHeadingElement)) return
        seen.push(screen.getByTestId('twin-reveal').dataset.done)
      }
      document.addEventListener('focusin', look)
      open()
      await stage()
      await waitFor(() =>
        expect(screen.getByRole('heading', { level: 1 })).toHaveFocus(),
      )
      document.removeEventListener('focusin', look)
      expect(seen).toEqual(['on'])
    },
  )

  it('reads out the result, and Tab goes on to the buttons', async () => {
    show()
    await stage()
    reveals[0].land()
    expect(states).toEqual(['turning', 'resting'])
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveFocus()
    expect(heading).toHaveTextContent(
      'You and Freddie Mercury share 23 tenor notes',
    )
    expect(heading.nextElementSibling).toHaveTextContent(
      'C♯3 to B4 · almost two octaves',
    )
  })

  it('names the way on for what it does', async () => {
    show({ keeps: true })
    expect(await screen.findByTestId('twin-reveal-go')).toHaveTextContent(
      'Keep my voiceprint',
    )
    cleanup()
    show({ keeps: false })
    expect(await screen.findByTestId('twin-reveal-go')).toHaveTextContent(
      'Continue',
    )
    cleanup()
    show({ go: 'Sing a line' })
    expect(await screen.findByTestId('twin-reveal-go')).toHaveTextContent(
      'Sing a line',
    )
  })

  it('says under the way on what it takes, to a screen reader with its name, and only where the surface has a word for it', async () => {
    show({ go: 'Sing a line', takes: 'Ten seconds.' })
    const go = await screen.findByTestId('twin-reveal-go')
    expect(go).toHaveAccessibleName('Sing a line')
    expect(go).toHaveAccessibleDescription('Ten seconds.')
    expect(go.nextElementSibling).toHaveTextContent(/^Ten seconds\.$/u)
    cleanup()
    show({ go: 'Sing a line' })
    const bare = await screen.findByTestId('twin-reveal-go')
    expect(bare).not.toHaveAttribute('aria-describedby')
    expect(bare.nextElementSibling).toContainElement(
      screen.getByTestId('twin-reveal-again'),
    )
  })

  it('goes on, shares, and says what the share left to say', async () => {
    const onGo = vi.fn()
    const onShare = vi.fn()
    show({ onGo, onShare, note: 'Link copied.' })
    await stage()
    reveals[0].land()
    fireEvent.click(screen.getByTestId('twin-reveal-share'))
    fireEvent.click(screen.getByTestId('twin-reveal-go'))
    expect(onShare).toHaveBeenCalledTimes(1)
    expect(onGo).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('twin-reveal-note')).toHaveTextContent(
      'Link copied.',
    )
  })

  it('has the place for a word in the page before there is one, or it is not read out, and on the screen', async () => {
    show()
    await stage()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    // Raw CSS: jsdom has no styles from a module, and would not miss it.
    const css = readFileSync(
      resolve(__dirname, 'RevealStage.module.css'),
      'utf-8',
    )
    expect(css).not.toMatch(/\.note:empty/)
    // A phone on its side has no room under the buttons: it goes above them.
    const low = css.slice(css.indexOf('@media (max-height: 560px)'))
    expect(low.slice(0, low.indexOf('\n}'))).toMatch(
      /\[data-wide='on'\] \.note \{\s*top: auto;\s*bottom: 100%;/,
    )
  })

  it('takes a word away after a moment, and leaves what keeps the way shut', async () => {
    const [note, setNote] = createSignal<string | null>(null)
    const [trouble, setTrouble] = createSignal<string | null>(null)
    show({
      get note() {
        return note()
      },
      get trouble() {
        return trouble()
      },
    })
    await stage()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const said = screen.getByTestId('twin-reveal-note')
    setNote('Link copied.')
    expect(said).toHaveTextContent('Link copied.')
    vi.advanceTimersByTime(NOTE_MS)
    expect(said).toBeEmptyDOMElement()

    setTrouble('The microphone is off.')
    vi.advanceTimersByTime(NOTE_MS * 4)
    expect(said).toHaveTextContent('The microphone is off.')
  })

  it('draws the card anew for a button, before the button is heard: its surface may copy the screen', async () => {
    const order: string[] = []
    show({ onGo: () => order.push('go') })
    await stage()
    reveals[0].land()
    vi.mocked(reveals[0].relayout).mockImplementation(() => order.push('draw'))
    fireEvent.click(screen.getByTestId('twin-reveal-go'))
    expect(order).toEqual(['draw', 'go'])
  })

  it('leaves a key on a button to the button', async () => {
    show()
    await stage()
    reveals[0].land()
    for (const key of ['Enter', ' ']) {
      // False is what it answers where somebody took the key.
      const go = screen.getByTestId('twin-reveal-go')
      expect(fireEvent.keyDown(go, { key })).toBe(true)
    }
  })

  it('has no Share where the surface gives none', async () => {
    show()
    await stage()
    expect(screen.queryByTestId('twin-reveal-share')).toBeNull()
  })

  it('plays again, and has the focus on the stage for it', async () => {
    show()
    await stage()
    reveals[0].land()
    const again = screen.getByTestId('twin-reveal-again')
    again.focus()
    fireEvent.click(again)
    expect(states).toEqual(['turning', 'resting', 'turning'])
    expect(await stage()).toHaveFocus()
  })

  it('offers it only where there is something to play, as that changes', async () => {
    show()
    await stage()
    reveals[0].land()
    reveals[0].stage?.onCanPlay(false)
    expect(screen.queryByTestId('twin-reveal-again')).toBeNull()
    reveals[0].stage?.onCanPlay(true)
    expect(screen.getByTestId('twin-reveal-again')).toBeInTheDocument()
  })

  it('leaves the focus alone when it is somewhere else on the page', async () => {
    show()
    await stage()
    const other = document.createElement('button')
    document.body.append(other)
    other.focus()
    reveals[0].land()
    expect(other).toHaveFocus()
    other.remove()
  })

  it('opens there for a twin met before', async () => {
    show({ seen: true })
    await stage()
    expect(states.at(-1)).toBe('resting')
  })
})

describe('the phone under it', () => {
  it('is asked for less motion as the card comes up, and heard when it changes', async () => {
    const motion = motionSetting(true)
    const page = show()
    await stage()
    const { setStill } = reveals[0]
    expect(setStill).toHaveBeenLastCalledWith(true)
    motion.turn(false)
    expect(setStill).toHaveBeenLastCalledWith(false)
    motion.turn(true)
    expect(setStill).toHaveBeenLastCalledWith(true)
    page.unmount()
    motion.turn(false)
    expect(setStill).toHaveBeenLastCalledWith(true)
  })

  it('keeps its foot, and so does a cookie banner that comes and goes', async () => {
    const watched = new Map<Element, () => void>()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private readonly call: () => void) {}
        observe = (el: Element) => watched.set(el, this.call)
        disconnect = vi.fn()
      },
    )
    show({ insets: { top: 50, bottom: 20 } })
    const night = await stage()
    const needs = () => reveals[0].stage?.needs()
    expect(needs()).toMatchObject({ top: 50, bottom: 20 })
    night.style.paddingBottom = '148px'
    expect(needs()).toMatchObject({ top: 50, bottom: 148 })
    vi.mocked(reveals[0].relayout).mockClear()
    watched.get(night)?.()
    expect(reveals[0].relayout).toHaveBeenCalledTimes(1)
    // Words that grow take their place from the card too.
    const words = screen.getByRole('heading', { hidden: true }).parentElement
    watched.get(words as Element)?.()
    expect(reveals[0].relayout).toHaveBeenCalledTimes(2)
  })

  it('keeps its camera’s strip on its side, and has tighter words where little room is left', async () => {
    show()
    const night = await stage()
    night.style.padding = '0 32px 0 47px'
    expect(reveals[0].stage?.needs()).toMatchObject({ left: 47, right: 32 })
    const low = { top: 72, bottom: 16, foot: 245 }
    reveals[0].stage?.onLayout(stageLayout(640, 360, low))
    expect(night).toHaveAttribute('data-low', '1')
    reveals[0].stage?.onLayout(stageLayout(1440, 900))
    expect(night).not.toHaveAttribute('data-low')
  })
})

describe('where it cannot be shown', () => {
  it('has the surface’s own view at once without a canvas', () => {
    vi.unstubAllGlobals()
    show()
    expect(screen.getByText('In words')).toBeInTheDocument()
    expect(states).toEqual([])
    expect(reveals).toHaveLength(0)
  })

  it('has it where there is nothing to draw the card with', async () => {
    fakeWorld.kind = 'none'
    show()
    expect(await screen.findByText('In words')).toBeInTheDocument()
    // It never rested: a surface does something then, for a card on screen.
    expect(states).toEqual(['turning', 'away'])
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
  })

  it('has it for a card that breaks as it comes up, and lets go of that', async () => {
    const ahead = createRoot(() => createRevealAhead(nobody))
    const broken = (): never => {
      throw new Error('no such button')
    }
    show({
      ahead: {
        ...ahead,
        take: async (match) => {
          const ready = await ahead.take(match)
          return ready === null ? null : { ...ready, View: broken }
        },
      },
    })
    expect(await screen.findByText('In words')).toBeInTheDocument()
    expect(states).toEqual(['turning', 'away'])
    expect(reveals[0].disposed).toBe(true)
  })

  it('has the last word, also where the card was at rest as its view broke', async () => {
    const ahead = createRoot(() => createRevealAhead(nobody))
    const View = (props: { onRest?: (now: boolean) => void }): JSX.Element => {
      props.onRest?.(true)
      throw new Error('broken after its rest')
    }
    show({
      ahead: {
        ...ahead,
        take: async (match) => {
          const ready = await ahead.take(match)
          return ready === null ? null : { ...ready, View }
        },
      },
    })
    expect(await screen.findByText('In words')).toBeInTheDocument()
    await reveals[0].ready
    await Promise.resolve()
    expect(states).toEqual(['turning', 'away'])
  })

  it('has it for a range without a voice type', async () => {
    show({ match: { range: { lowMidi: 20, highMidi: 27 }, twin: '' } })
    expect(await screen.findByText('In words')).toBeInTheDocument()
    expect(states.at(-1)).toBe('away')
    expect(reveals).toHaveLength(0)
  })
})

describe('leaving', () => {
  it('lets go of the card, also one that was still on its way', async () => {
    const first = show()
    await stage()
    first.unmount()
    expect(reveals[0].disposed).toBe(true)
    expect(states.at(-1)).toBe('away')

    // Gone before its code was there: no card is printed for nobody.
    show().unmount()
    await new Promise((resolve) => {
      setTimeout(resolve, 20)
    })
    expect(reveals.filter((reveal) => !reveal.disposed)).toHaveLength(0)
  })

  it('says nothing more of a card left just as it came to rest', async () => {
    const bring = lateCard()
    const page = show({ seen: true })
    await stage()
    const on = reveals[0].stage
    const rest = on?.onDone
    Object.assign(on ?? {}, {
      onDone: (now: boolean) => {
        rest?.(now)
        page.unmount()
      },
    })
    bring()
    await reveals[0].ready
    await Promise.resolve()
    expect(states).toEqual(['turning', 'away'])
  })
})
