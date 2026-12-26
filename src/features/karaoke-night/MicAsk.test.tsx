// ============================================================
// MicAskCard: what the visitor sees, answers and is counted in with
// ============================================================
//
// mic-ask.test.ts has the steps and their timing. This is the card over them:
// what each step says, which answers it offers, and what every answer sends.
// The stage it stands on is a stand-in with signals for its microphone and
// its song.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as DeviceTier from '@/lib/device-tier'
import type { MicErrorKind } from '@/lib/mic-errors'
import type { FirstSungLine, StageOpening } from '@/lib/stage-opening'
import { COUNT_STEP_MS, HEAR_WAIT_MS, HEARD_HOLD_MS, HEARD_SHOW_MS, LEAD_IN_SEC, } from './mic-ask'
import { MIC_ASK, MIC_TROUBLE } from './mic-ask-words'
import type { MicAskCardProps } from './MicAsk'
import { MicAskCard } from './MicAsk'

const sent = vi.hoisted(() => ({ events: [] as string[] }))
vi.mock('./funnel', () => ({
  trackKaraokeSessionOnce: (event: string) => {
    if (!sent.events.includes(event)) sent.events.push(event)
  },
}))

const mic = vi.hoisted(() => ({ error: null as { kind: string } | null }))
vi.mock('@/lib/mic-manager', () => ({
  micManager: { getError: () => mic.error },
}))

const device = vi.hoisted(() => ({ tv: false }))
vi.mock('@/lib/device-tier', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceTier>()),
  isTvDevice: () => device.tv,
}))

const LINE: FirstSungLine = { time: 16, text: 'Lay, and put your weary soul' }

/** A stage whose song is in and whose microphone opens when it is asked. */
function fakeStage(opts: { opens?: boolean; ready?: boolean } = {}) {
  const [ready, setReady] = createSignal(opts.ready ?? true)
  const [percent, setPercent] = createSignal<number | null>(null)
  const [micOn, setMicOn] = createSignal(false)
  const [micLevel, setMicLevel] = createSignal(0)
  let opens = opts.opens ?? true
  const openMic = vi.fn(async () => {
    if (opens) setMicOn(true)
    return opens
  })
  const wake = vi.fn()
  const stage: StageOpening = {
    ready,
    failed: () => false,
    loadPercent: percent,
    firstLine: () => LINE,
    micOn,
    micLevel,
    openMic,
    wake,
  }
  return {
    stage,
    openMic,
    wake,
    setReady,
    setPercent,
    setMicLevel,
    letIn: () => {
      opens = true
    },
  }
}

function mount(props: Partial<MicAskCardProps> & { stage: StageOpening }) {
  const calls = {
    onSing: vi.fn(),
    onListen: vi.fn(),
    onLeave: vi.fn(),
  }
  render(() => <MicAskCard straightIn={false} {...calls} {...props} />)
  return calls
}

const heading = (): string | null => screen.getByRole('heading').textContent
const button = (name: string): HTMLElement =>
  screen.getByRole('button', { name })
/** The promise a tap on the microphone leaves behind, settled. */
const settle = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0)
}
/** Loud enough, for long enough, to be a voice. */
const speak = async (setMicLevel: (level: number) => void): Promise<void> => {
  setMicLevel(0.24)
  await vi.advanceTimersByTimeAsync(HEARD_HOLD_MS)
}

beforeEach(() => {
  vi.useFakeTimers()
  sent.events = []
  mic.error = null
  device.tv = false
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  device.tv = false
})

describe('the question', () => {
  it('asks for the microphone, says where the voice stays, and offers both ways on', async () => {
    const { stage } = fakeStage()
    mount({ stage })
    await settle()

    expect(screen.getByRole('dialog', { name: MIC_ASK.title })).toBeTruthy()
    expect(screen.getByText(/^Your voice stays on this \w+\.$/u)).toBeTruthy()
    expect(button(MIC_ASK.turnOn)).toHaveFocus()
    expect(button(MIC_ASK.listen)).toBeTruthy()
    // A phone has no mixer to open instead.
    expect(screen.queryByRole('button', { name: MIC_ASK.mixer })).toBeNull()
    expect(sent.events).toEqual(['karaoke_mic_asked'])
  })

  it.each([
    [
      'an Android TV',
      'Mozilla/5.0 (Linux; Android 11; SHIELD Android TV) AppleWebKit/537.36 Chrome/87.0.4280.141 Safari/537.36',
    ],
    [
      'an LG',
      'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/87.0.4280.88 Safari/537.36',
    ],
  ])('calls %s a TV, not a tablet or a computer', async (_name, agent) => {
    device.tv = true
    const userAgent = vi
      .spyOn(navigator, 'userAgent', 'get')
      .mockReturnValue(agent)
    const { stage } = fakeStage()
    mount({ stage })
    await settle()
    userAgent.mockRestore()

    expect(screen.getByText(/^Your voice stays/u)).toHaveTextContent(
      'Your voice stays on this TV.',
    )
  })

  it('opens the microphone inside the tap', () => {
    const { stage, openMic } = fakeStage()
    mount({ stage })

    fireEvent.click(button(MIC_ASK.turnOn))

    // No await between the tap and this: a browser asks, and iOS lets a page
    // sound, only from the tap itself.
    expect(openMic).toHaveBeenCalledTimes(1)
    expect(heading()).toBe(MIC_ASK.opening)
    expect(button(MIC_ASK.turnOn)).toBeDisabled()
    expect(button(MIC_ASK.listen)).toBeEnabled()
    expect(sent.events).toEqual(['karaoke_mic_asked', 'karaoke_mic_yes'])
  })

  it('plays the song for a visitor who would rather listen, sound woken in the tap', () => {
    const { stage, openMic, wake } = fakeStage()
    const { onListen, onSing } = mount({ stage })

    fireEvent.click(button(MIC_ASK.listen))

    expect(wake).toHaveBeenCalledTimes(1)
    expect(onListen).toHaveBeenCalledTimes(1)
    expect(onSing).not.toHaveBeenCalled()
    expect(openMic).not.toHaveBeenCalled()
    expect(sent.events).toEqual(['karaoke_mic_asked', 'karaoke_mic_listen'])
  })

  it('offers the mixer where there is one, as another way to say no', () => {
    const { stage, wake } = fakeStage()
    const onMixer = vi.fn()
    const { onListen } = mount({ stage, onMixer })

    fireEvent.click(button(MIC_ASK.mixer))

    expect(wake).toHaveBeenCalledTimes(1)
    expect(onMixer).toHaveBeenCalledTimes(1)
    expect(onListen).not.toHaveBeenCalled()
    expect(sent.events).toEqual(['karaoke_mic_asked', 'karaoke_mic_listen'])
  })

  it('goes back to the songs by the X and by Escape, and by nothing else', async () => {
    const { stage } = fakeStage()
    const { onLeave } = mount({ stage })
    await settle()

    fireEvent.click(screen.getByTestId('mic-ask-layer'))
    expect(onLeave).not.toHaveBeenCalled()

    fireEvent.click(button(MIC_ASK.leave))
    expect(onLeave).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: 'Escape',
    })
    expect(onLeave).toHaveBeenCalledTimes(2)
  })
})

describe('after a yes', () => {
  it('hears the singer, counts them in with the first line, and starts just before it', async () => {
    const { stage, setMicLevel } = fakeStage()
    const { onSing } = mount({ stage })
    fireEvent.click(button(MIC_ASK.turnOn))
    await settle()

    expect(heading()).toBe(MIC_ASK.sayHello)
    // No sound yet, so nothing claims to have heard one.
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '0')
    expect(screen.queryByRole('button', { name: MIC_ASK.listen })).toBeNull()

    await speak(setMicLevel)
    expect(heading()).toBe(MIC_ASK.hearYou)
    expect(
      Number(screen.getByRole('meter').getAttribute('aria-valuenow')),
    ).toBeGreaterThan(20)

    await vi.advanceTimersByTimeAsync(HEARD_SHOW_MS)
    const shown = [screen.getByTestId('count').textContent]
    expect(screen.getByText(LINE.text, { exact: false })).toBeTruthy()
    for (let i = 0; i < 2; i++) {
      await vi.advanceTimersByTimeAsync(COUNT_STEP_MS)
      shown.push(screen.getByTestId('count').textContent)
    }
    expect(shown).toEqual(['3', '2', '1'])
    expect(onSing).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(COUNT_STEP_MS)
    expect(onSing).toHaveBeenCalledTimes(1)
    expect(onSing).toHaveBeenCalledWith(LINE.time - LEAD_IN_SEC)
  })

  it('counts in a singer who says nothing, and says only that the mic is on', async () => {
    const { stage } = fakeStage()
    mount({ stage })
    fireEvent.click(button(MIC_ASK.turnOn))
    await settle()

    await vi.advanceTimersByTimeAsync(HEAR_WAIT_MS)

    expect(screen.getByTestId('count').textContent).toBe('3')
    expect(heading()).toBe(MIC_ASK.micOn)
  })

  it('says how far the song has got while the singer waits for it', async () => {
    const { stage, setReady, setPercent } = fakeStage({ ready: false })
    mount({ stage })
    fireEvent.click(button(MIC_ASK.turnOn))
    await settle()
    const card = screen.getByTestId('mic-ask')

    expect(card.textContent).toContain('The song is on its way')
    setPercent(40)
    expect(card.textContent).toContain('The song is on its way: 40%')
    await vi.advanceTimersByTimeAsync(HEAR_WAIT_MS * 2)
    expect(screen.queryByTestId('count')).toBeNull()

    setReady(true)
    expect(card.textContent).toContain(MIC_ASK.headphones)
    expect(screen.getByTestId('count').textContent).toBe('3')
  })
})

describe('its keys', () => {
  it('stay with the card at every step, so Space never starts the song behind it', async () => {
    const heard = vi.fn()
    document.addEventListener('keydown', heard)
    const press = (): void => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: ' ' })
    }
    const { stage } = fakeStage()
    mount({ stage })
    const card = screen.getByTestId('mic-ask')

    // The question; its yes disabled while the browser asks; the answers gone
    // for the meter; the count. The control with the focus goes twice.
    await settle()
    press()
    fireEvent.click(button(MIC_ASK.turnOn))
    await settle()
    expect(card.contains(document.activeElement)).toBe(true)
    press()
    await vi.advanceTimersByTimeAsync(HEAR_WAIT_MS)
    expect(screen.getByTestId('count')).toBeTruthy()
    expect(card.contains(document.activeElement)).toBe(true)
    press()

    expect(heard).not.toHaveBeenCalled()
    document.removeEventListener('keydown', heard)
  })
})

describe('no microphone', () => {
  it('says the browser refused it, offers another try, and still plays the song', async () => {
    const { stage, openMic, letIn } = fakeStage({ opens: false })
    mic.error = { kind: 'permission-denied' }
    const { onListen } = mount({ stage })
    fireEvent.click(button(MIC_ASK.turnOn))
    await settle()

    expect(heading()).toBe(MIC_TROUBLE['permission-denied'].title)
    expect(screen.getByText(MIC_TROUBLE['permission-denied'].help)).toBeTruthy()
    expect(sent.events).toEqual([
      'karaoke_mic_asked',
      'karaoke_mic_yes',
      'karaoke_mic_refused',
    ])

    letIn()
    mic.error = null
    fireEvent.click(button(MIC_ASK.tryAgain))
    await settle()
    expect(openMic).toHaveBeenCalledTimes(2)
    expect(heading()).toBe(MIC_ASK.sayHello)
    expect(onListen).not.toHaveBeenCalled()
  })

  it.each([
    'no-device',
    'device-busy',
    'held-elsewhere',
    'unknown',
  ] satisfies MicErrorKind[])(
    'counts %s as a microphone that failed, not one refused',
    async (kind) => {
      const { stage } = fakeStage({ opens: false })
      mic.error = { kind }
      const { onListen } = mount({ stage })
      fireEvent.click(button(MIC_ASK.turnOn))
      await settle()

      expect(heading()).toBe(MIC_TROUBLE[kind].title)
      expect(sent.events).toContain('karaoke_mic_failed')
      expect(sent.events).not.toContain('karaoke_mic_refused')
      fireEvent.click(button(MIC_ASK.listen))
      expect(onListen).toHaveBeenCalledTimes(1)
    },
  )
})

describe("a singer's next song", () => {
  it('asks nothing: the microphone opens by itself and the count starts', async () => {
    const { stage, openMic } = fakeStage()
    const { onSing } = mount({ stage, straightIn: true })

    expect(openMic).toHaveBeenCalledTimes(1)
    // Not the browser's question, which it has answered already.
    expect(heading()).toBe(MIC_ASK.again)
    expect(screen.queryByRole('button', { name: MIC_ASK.turnOn })).toBeNull()

    await settle()
    expect(screen.getByTestId('count').textContent).toBe('3')
    await vi.advanceTimersByTimeAsync(COUNT_STEP_MS * 3)
    expect(onSing).toHaveBeenCalledTimes(1)
    expect(sent.events).toEqual([])
  })

  it('asks after all when the microphone does not open', async () => {
    const { stage } = fakeStage({ opens: false })
    mic.error = { kind: 'no-device' }
    mount({ stage, straightIn: true })
    await settle()

    expect(heading()).toBe(MIC_TROUBLE['no-device'].title)
    fireEvent.click(button(MIC_ASK.tryAgain))
    expect(heading()).toBe(MIC_ASK.opening)
  })
})

describe('its words', () => {
  it('keeps to plain copy: no dash, no mood words', () => {
    const lines = [
      ...Object.values(MIC_ASK).map((line) =>
        typeof line === 'function' ? line(50 as never) : line,
      ),
      ...Object.values(MIC_TROUBLE).flatMap(({ title, help }) => [title, help]),
    ]
    for (const line of lines) {
      expect(line).not.toMatch(/[\u2013\u2014]/u)
      expect(line).not.toMatch(/\bcalm|seamless|effortless|\bunlock/iu)
    }
  })
})
