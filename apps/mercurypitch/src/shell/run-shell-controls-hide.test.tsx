// ============================================================
// Native run shell: one hider for Sing and Karaoke, and the Rooms switch
// ============================================================

import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import type * as VoiceTakeService from '@/db/services/voice-take-service'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_EAR_LAB, TAB_GUITAR, TAB_KARAOKE, TAB_PIANO, TAB_PROGRESS, TAB_SINGING, } from '@/features/tabs/constants'
import { CONTROLS_HIDE_DELAY_MS, CONTROLS_HIDE_TV_DELAY_MS, CONTROLS_STAY_ATTR, } from '@/lib/stage-controls-hider'
import { setAudioRouteForTests } from '@/stores/audio-route-store'
import type { NativeRunControls } from '@/stores/native-shell-store'
import { nativeControlsHidden, registerRunControls, } from '@/stores/native-shell-store'
import { resetNotifications, showNotification, } from '@/stores/notifications-store'
import { hideControlsWhileSinging, setHideControlsWhileSinging, } from '@/stores/settings-store'
import { setActiveTab } from '@/stores/ui-store'
import { bindControlsHider, controlsHidden } from './controls-hider'
import { CornerTabs } from './CornerTabs'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'
import { RoomHeader } from './RoomHeader'
import { openMore, pushScreen, resetRunShell, setOnboardingShown, } from './run-shell-store'
import type * as DeviceFactsModule from './settings/device-facts'
import { SettingsScreen } from './settings/SettingsScreen'
import { Transport } from './Transport'
import { fakeTv } from './tv/fake-tv.fixture'
import { installTvChoice, resetTvChoice, tvChoiceUp } from './tv/tv-choice'

vi.mock('@/db/services/auth-me-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthMeService>()),
  readMe: vi.fn(),
}))
vi.mock('@/db/services/voice-take-service', async (importOriginal) => ({
  ...(await importOriginal<typeof VoiceTakeService>()),
  getVoiceStorageSnapshot: vi.fn(),
}))
vi.mock('./settings/device-facts', async (importOriginal) => ({
  ...(await importOriginal<typeof DeviceFactsModule>()),
  deviceFacts: () => null,
  loadDeviceFacts: vi.fn(async () => null),
}))

let unregister: (() => void) | null = null
let view: RenderedShell | null = null

function fakeRoom(tab: ActiveTab, extra: Partial<NativeRunControls> = {}) {
  const [playing, setPlaying] = createSignal(false)
  const [paused, setPaused] = createSignal(false)
  const [overlayOpen, setOverlayOpen] = createSignal(false)
  const [loading, setLoading] = createSignal(false)
  const [hasError, setHasError] = createSignal(false)

  const controls: NativeRunControls = {
    tab,
    roomLabel: tab === TAB_SINGING ? 'Retro Analog Studio' : 'Karaoke',
    ownsTransport: tab === TAB_KARAOKE,
    isPlaying: playing,
    isPaused: paused,
    isRoomOverlayOpen: overlayOpen,
    isLoading: loading,
    hasError,
    pause: () => {
      setPlaying(false)
      setPaused(true)
    },
    resume: () => {
      setPlaying(true)
      setPaused(false)
    },
    stop: () => {
      setPlaying(false)
      setPaused(false)
    },
    park: () => {
      setPlaying(false)
      setPaused(true)
    },
    ...extra,
  }

  return {
    controls,
    setPlaying,
    setPaused,
    setOverlayOpen,
    setLoading,
    setHasError,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  resetNotifications()
  setHideControlsWhileSinging(true)
  setActiveTab(TAB_SINGING)
  resetRunShell()
})

afterEach(() => {
  view?.unmount()
  view = null
  unregister?.()
  unregister = null
  resetRunShell()
  resetNotifications()
  setHideControlsWhileSinging(true)
  vi.useRealTimers()
})

describe('run-shell single hider for Sing and Karaoke', () => {
  it('hides controls after 4 s during an active Sing run and mirrors nativeControlsHidden', () => {
    const room = fakeRoom(TAB_SINGING)
    unregister = registerRunControls(room.controls)

    // Browsing stays visible.
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(controlsHidden()).toBe(false)
    expect(nativeControlsHidden()).toBe(false)

    // Active run hides after 4 s.
    room.setPlaying(true)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS - 1)
    expect(controlsHidden()).toBe(false)
    vi.advanceTimersByTime(1)
    expect(controlsHidden()).toBe(true)
    expect(nativeControlsHidden()).toBe(true)

    // Pausing wakes immediately.
    room.setPlaying(false)
    room.setPaused(true)
    expect(controlsHidden()).toBe(false)
    expect(nativeControlsHidden()).toBe(false)
  })

  it('drives Karaoke through the same hider and holds on sheets, loading and notices', () => {
    setActiveTab(TAB_KARAOKE)
    const room = fakeRoom(TAB_KARAOKE)
    unregister = registerRunControls(room.controls)
    room.setPlaying(true)

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)
    expect(nativeControlsHidden()).toBe(true)

    // Room overlay holds controls up.
    room.setOverlayOpen(true)
    expect(controlsHidden()).toBe(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(controlsHidden()).toBe(false)
    room.setOverlayOpen(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)

    // Loading holds controls up.
    room.setLoading(true)
    expect(controlsHidden()).toBe(false)
    room.setLoading(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)

    // Error / notice holds controls up.
    showNotification('Check your headphones', 'info')
    expect(controlsHidden()).toBe(false)
    resetNotifications()
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)

    // Shell overlay holds controls up.
    openMore()
    expect(controlsHidden()).toBe(false)
    pushScreen('settings')
    expect(controlsHidden()).toBe(false)
  })

  it.each([
    ['the Guitar room', TAB_GUITAR],
    ['the Piano room', TAB_PIANO],
    ['the Ear Lab and its lessons', TAB_EAR_LAB],
  ])('hides nothing in %s', (_room, tab) => {
    setActiveTab(tab)
    const room = fakeRoom(tab)
    unregister = registerRunControls(room.controls)
    room.setPlaying(true)

    vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS * 3)

    expect([controlsHidden(), nativeControlsHidden()]).toEqual([false, false])
  })

  it.each(['long-note', 'first-note', 'warm-up'] as const)(
    'hides nothing of %s, pushed over a run',
    (screen) => {
      setActiveTab(TAB_SINGING)
      const room = fakeRoom(TAB_SINGING)
      unregister = registerRunControls(room.controls)
      room.setPlaying(true)
      pushScreen(screen)

      vi.advanceTimersByTime(CONTROLS_HIDE_TV_DELAY_MS * 3)

      expect(controlsHidden()).toBe(false)
    },
  )

  it('does not hide while parked on another tab or when the setting is off', () => {
    const room = fakeRoom(TAB_SINGING)
    unregister = registerRunControls(room.controls)
    room.setPlaying(true)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)

    setHideControlsWhileSinging(false)
    expect(controlsHidden()).toBe(false)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(controlsHidden()).toBe(false)

    setHideControlsWhileSinging(true)
    setActiveTab(TAB_PROGRESS)
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(controlsHidden()).toBe(false)
  })
})

describe('the one listener on the page', () => {
  let stop: (() => void) | null = null

  /** A finger down and up on it, and the click that follows. */
  function tap(target: Element): void {
    for (const [type, on] of [
      ['pointerdown', target],
      ['pointerup', window],
    ] as const) {
      const event = new Event(type, { bubbles: true, cancelable: true })
      Object.defineProperties(event, {
        pointerId: { value: 1 },
        pointerType: { value: 'touch' },
        button: { value: 0 },
      })
      on.dispatchEvent(event)
    }
    ;(target as HTMLElement).click()
  }

  function button(stays = false): {
    element: HTMLButtonElement
    pressed: ReturnType<typeof vi.fn>
  } {
    const element = document.createElement('button')
    if (stays) element.setAttribute(CONTROLS_STAY_ATTR, '')
    const pressed = vi.fn()
    element.addEventListener('click', pressed)
    document.body.append(element)
    return { element, pressed }
  }

  function sing(): void {
    const room = fakeRoom(TAB_SINGING)
    unregister = registerRunControls(room.controls)
    room.setPlaying(true)
    stop = bindControlsHider()
  }

  afterEach(() => {
    stop?.()
    stop = null
    resetTvChoice()
    setAudioRouteForTests(null)
    setOnboardingShown(false)
    document.body.replaceChildren()
  })

  it('spends the first touch on bringing the controls back, except on one that stayed', () => {
    sing()
    const away = button()
    const kept = button(true)

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)
    tap(away.element)
    expect(away.pressed).not.toHaveBeenCalled()
    expect(controlsHidden()).toBe(false)
    vi.advanceTimersByTime(1000)
    tap(away.element)
    expect(away.pressed).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS)
    expect(controlsHidden()).toBe(true)
    tap(kept.element)
    expect(kept.pressed).toHaveBeenCalledTimes(1)
  })

  it("keeps the controls under the TV's question, and its first touch answers", async () => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    const tv = fakeTv({ last: 'stage' })
    const off = installTvChoice(tv.device, { waitMs: 500 })
    sing()
    tv.connect()
    setAudioRouteForTests('airplay', 'Test TV')
    await vi.advanceTimersByTimeAsync(0)
    expect(tvChoiceUp()).toBe(true)
    const answer = button()

    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(controlsHidden()).toBe(false)
    tap(answer.element)
    expect(answer.pressed).toHaveBeenCalledTimes(1)
    off()
  })

  it('hides nothing behind the onboarding', () => {
    setOnboardingShown(true)
    sing()
    vi.advanceTimersByTime(CONTROLS_HIDE_DELAY_MS * 2)
    expect(controlsHidden()).toBe(false)
  })
})

describe('shell chrome while controls are hidden', () => {
  it('keeps Back marked stay and clickable in RoomHeader while controls hide', () => {
    const [hidden, setHidden] = createSignal(false)
    const onBack = vi.fn()
    view = renderShell(() => (
      <RoomHeader
        title={() => 'Retro Analog Studio'}
        onBack={onBack}
        onGear={vi.fn()}
        controlsHidden={hidden}
      />
    ))

    const header = view.container.querySelector(
      '[data-testid="shell-room-header"]',
    )!
    const back = view.container.querySelector<HTMLButtonElement>(
      '[data-testid="shell-room-back"]',
    )!
    expect(back.hasAttribute(CONTROLS_STAY_ATTR)).toBe(true)
    expect(header.classList.contains('is-controls-hidden')).toBe(false)

    setHidden(true)
    expect(header.classList.contains('is-controls-hidden')).toBe(true)
    back.click()
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('marks Transport stay buttons and toggles hidden styling on Transport and CornerTabs', () => {
    const [hidden, setHidden] = createSignal(true)
    view = renderShell(() => (
      <>
        <Transport
          elapsedMs={() => 12_000}
          playing={() => true}
          locked={() => false}
          controlsHidden={hidden}
          onStop={vi.fn()}
          onToggle={vi.fn()}
          onToggleLock={vi.fn()}
        />
        <CornerTabs
          visible={() => true}
          open={() => false}
          locked={() => false}
          controlsHidden={hidden}
          dot={() => false}
          current={() => 'stage'}
          stage={() => 'sing'}
          items={() => []}
          onToggle={vi.fn()}
          onPick={vi.fn()}
        />
      </>
    ))

    const transport = view.container.querySelector(
      '[data-testid="shell-transport"]',
    )!
    const corner = view.container.querySelector('[data-testid="shell-corner"]')!
    const buttons = [...transport.querySelectorAll('button')]
    expect(buttons.length).toBe(3)
    for (const btn of buttons) {
      expect(btn.hasAttribute(CONTROLS_STAY_ATTR)).toBe(true)
    }
    expect(transport.classList.contains('is-controls-hidden')).toBe(true)
    expect(corner.classList.contains('is-controls-hidden')).toBe(true)

    setHidden(false)
    expect(transport.classList.contains('is-controls-hidden')).toBe(false)
    expect(corner.classList.contains('is-controls-hidden')).toBe(false)
  })
})

describe('Settings -> Rooms switch', () => {
  it('places Hide controls while singing above Sing and Karaoke and shares the persisted signal', () => {
    view = renderShell(() => <SettingsScreen onPush={vi.fn()} />)

    const roomsSection = view.container
      .querySelector('[data-settings-row="rooms-sing"]')
      ?.closest('section')
    expect(roomsSection).not.toBeNull()

    const rows = [
      ...(roomsSection?.querySelectorAll<HTMLElement>('[data-settings-row]') ??
        []),
    ].map((el) => el.dataset.settingsRow)

    expect(rows).toEqual(['rooms-hide-controls', 'rooms-sing', 'rooms-karaoke'])

    const toggle = view.container.querySelector<HTMLButtonElement>(
      '[data-testid="rooms-hide-controls-switch"]',
    )!
    expect(toggle.getAttribute('aria-label')).toBe(
      'Hide controls while singing',
    )
    expect(toggle.getAttribute('aria-checked')).toBe('true')

    toggle.click()
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    expect(hideControlsWhileSinging()).toBe(false)
  })
})
