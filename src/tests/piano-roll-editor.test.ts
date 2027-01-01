import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadMIDI, PianoRollEditor } from '../lib/piano-roll'

const notificationMocks = vi.hoisted(() => ({
  showNotification: vi.fn(),
}))

vi.mock('@/stores/notifications-store', () => notificationMocks)

describe('PianoRollEditor', () => {
  let container: HTMLElement
  let editor: PianoRollEditor

  beforeEach(() => {
    notificationMocks.showNotification.mockReset()
    // Mock canvas context for jsdom
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      clearRect: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      arc: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn().mockReturnValue({ width: 10 }),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
      clip: vi.fn(),
      setLineDash: vi.fn(),
      setTransform: vi.fn(),
      createLinearGradient: vi.fn().mockReturnValue({
        addColorStop: vi.fn(),
      }),
      roundRect: vi.fn(),
      rect: vi.fn(),
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext

    container = document.createElement('div')
    document.body.appendChild(container)
    editor = new PianoRollEditor({
      container,
      scale: [],
      bpm: 120,
      totalBeats: 16,
    })
  })

  it('initializes correctly', () => {
    expect(editor).toBeDefined()
    expect(editor.getMelody()).toEqual([])
  })

  it('sets and gets melody correctly', () => {
    const melody = [
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
        startBeat: 0,
        duration: 1,
      },
    ]
    editor.setMelody(melody)
    expect(editor.getMelody()).toHaveLength(1)
    expect(editor.getMelody()[0].note?.midi).toBe(60)
  })

  it('defers destructive beat trimming until the user confirms', () => {
    let acceptTrim: (() => void) | undefined
    const onMelodyChange = vi.fn()
    const guardedEditor = new PianoRollEditor({
      container,
      scale: [],
      bpm: 120,
      totalBeats: 16,
      onMelodyChange,
      onConfirm: (message, accept) => {
        expect(message).toContain('12 beats')
        acceptTrim = accept
      },
    })
    guardedEditor.setMelody([
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C', octave: 4 },
        startBeat: 11,
        duration: 4,
      },
    ])

    guardedEditor.removeBeats(4)

    expect(guardedEditor.getMelody()[0].duration).toBe(4)
    expect(onMelodyChange).not.toHaveBeenCalled()

    acceptTrim?.()

    expect(guardedEditor.getMelody()[0].duration).toBe(1)
    expect(onMelodyChange).toHaveBeenCalledTimes(1)
  })

  it('never falls back to a native confirmation dialog', () => {
    const nativeConfirm = vi.spyOn(window, 'confirm')
    editor.setMelody([
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C', octave: 4 },
        startBeat: 15,
        duration: 1,
      },
    ])

    editor.removeBeats(4)

    expect(nativeConfirm).not.toHaveBeenCalled()
    expect(editor.getMelody()).toHaveLength(1)
    expect(notificationMocks.showNotification).toHaveBeenCalledWith(
      expect.stringContaining('not changed'),
      'warning',
    )
  })

  it('uses an in-app warning when there is no melody to export', () => {
    expect(downloadMIDI([], 120, 'empty.mid')).toBe(false)
    expect(notificationMocks.showNotification).toHaveBeenCalledWith(
      'No melody to export. Add some notes first.',
      'warning',
    )
  })

  describe('the WAV button', () => {
    const page = window as unknown as { pianoRollAudioEngine?: unknown }
    const tone = (isRest?: boolean) => ({
      id: 1,
      note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
      startBeat: 0,
      duration: 1,
      isRest,
    })
    const press = async (save: () => Promise<boolean>): Promise<void> => {
      page.pianoRollAudioEngine = { downloadMelodyAsWAV: save }
      container.querySelector<HTMLButtonElement>('#roll-export-wav')!.click()
      await Promise.resolve()
      await Promise.resolve()
    }

    afterEach(() => {
      delete page.pianoRollAudioEngine
    })

    it('says so when the file breaks off', async () => {
      const logged = vi.spyOn(console, 'error').mockReturnValue(undefined)
      const reason = new Error('no audio')
      editor.setMelody([tone()])
      await press(() => Promise.reject(reason))

      expect(logged).toHaveBeenCalledWith(expect.any(String), reason)
      logged.mockRestore()
      expect(notificationMocks.showNotification).toHaveBeenCalledWith(
        'Audio engine not ready. Please try again.',
        'error',
      )
    })

    it('asks for notes when nothing in the melody can be played', async () => {
      editor.setMelody([tone(true)])
      await press(() => Promise.resolve(false))

      expect(notificationMocks.showNotification).toHaveBeenCalledWith(
        'No melody to export. Add some notes first.',
        'warning',
      )
    })
  })

  it('shifts octave and transposes notes', () => {
    const melody = [
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
        startBeat: 0,
        duration: 1,
      },
    ]
    editor.setMelody(melody)

    // Simulate octave up click
    const upBtn = container.querySelector(
      '#roll-octave-up',
    ) as HTMLButtonElement
    upBtn.click()

    const newMelody = editor.getMelody()
    expect(newMelody[0].note?.midi).toBe(72) // 60 + 12
    expect(newMelody[0].note?.name).toBe('C')
    expect(newMelody[0].note?.octave).toBe(5)

    // Octave value display should not exist
    const octaveSpan = container.querySelector('#roll-octave-value')
    expect(octaveSpan).toBeNull()
  })

  it('changes duration on duration button click', () => {
    // 1/8 note is 0.5
    const durBtn = container.querySelector(
      'button[data-dur="0.5"]',
    ) as HTMLButtonElement
    durBtn.click()

    expect(durBtn.classList.contains('active')).toBe(true)
  })

  it('changes number of octaves displayed', () => {
    // initial should be 2
    const octavesSpan = container.querySelector(
      '#roll-octaves-value',
    ) as HTMLSpanElement
    expect(octavesSpan.textContent).toBe('2')

    const plusBtn = container.querySelector(
      '#roll-octaves-plus',
    ) as HTMLButtonElement
    plusBtn.click()

    expect(octavesSpan.textContent).toBe('3')

    const minusBtn = container.querySelector(
      '#roll-octaves-minus',
    ) as HTMLButtonElement
    minusBtn.click()
    expect(octavesSpan.textContent).toBe('2')
    minusBtn.click()
    expect(octavesSpan.textContent).toBe('1')
  })

  it('reduces rows intelligently, trimming empty octaves from top first', () => {
    const plusBtn = container.querySelector(
      '#roll-octaves-plus',
    ) as HTMLButtonElement
    const minusBtn = container.querySelector(
      '#roll-octaves-minus',
    ) as HTMLButtonElement
    const octavesSpan = container.querySelector(
      '#roll-octaves-value',
    ) as HTMLSpanElement

    // Expand to 4 octaves starting at octave 1 (covers octaves 1-4)
    plusBtn.click() // octave=2, rows=3
    plusBtn.click() // octave=1, rows=4
    expect(octavesSpan.textContent).toBe('4')

    // Place a melody with notes only in octave 2 (C2=36, D2=38)
    editor.setMelody([
      {
        id: 1,
        note: { midi: 36, freq: 65.41, name: 'C' as const, octave: 2 },
        startBeat: 0,
        duration: 1,
      },
      {
        id: 2,
        note: { midi: 38, freq: 73.42, name: 'D' as const, octave: 2 },
        startBeat: 1,
        duration: 1,
      },
    ])

    // Reduce rows: should trim empty octave 4 from top -> rows=3
    minusBtn.click()
    expect(octavesSpan.textContent).toBe('3')

    // Reduce again: should trim empty octave 3 from top -> rows=2
    minusBtn.click()
    expect(octavesSpan.textContent).toBe('2')

    // Reduce again: only octave 2 has notes, window should shift
    // so note-bearing octave 2 stays visible -> rows=1
    minusBtn.click()
    expect(octavesSpan.textContent).toBe('1')
    const melody = editor.getMelody()
    // Notes should still be present
    expect(melody.length).toBe(2)
  })

  it('handles undo and redo correctly', () => {
    const melody = [
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
        startBeat: 0,
        duration: 1,
      },
    ]
    editor.setMelody(melody)

    expect(editor.canUndo()).toBe(false)
    expect(editor.canRedo()).toBe(false)

    // Simulate octave up click
    const upBtn = container.querySelector(
      '#roll-octave-up',
    ) as HTMLButtonElement
    upBtn.click()

    expect(editor.canUndo()).toBe(true)
    expect(editor.canRedo()).toBe(false)
    expect(editor.getMelody()[0].note?.midi).toBe(72)

    // Undo
    editor.undo()
    expect(editor.canUndo()).toBe(false)
    expect(editor.canRedo()).toBe(true)
    expect(editor.getMelody()[0].note?.midi).toBe(60)

    // Redo
    editor.redo()
    expect(editor.canUndo()).toBe(true)
    expect(editor.canRedo()).toBe(false)
    expect(editor.getMelody()[0].note?.midi).toBe(72)
  })

  it('applyMelody commits as a single undo step that restores the previous melody', () => {
    const noteA = {
      id: 1,
      note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
      startBeat: 0,
      duration: 1,
    }
    const noteB = {
      id: 1,
      note: { midi: 67, freq: 392.0, name: 'G' as const, octave: 4 },
      startBeat: 0,
      duration: 2,
    }

    // setMelody is an external sync: it resets history.
    editor.setMelody([noteA])
    expect(editor.canUndo()).toBe(false)

    // applyMelody (the take-commit path) snapshots the previous melody first.
    editor.applyMelody([noteB])
    expect(editor.getMelody()[0].note?.midi).toBe(67)
    expect(editor.canUndo()).toBe(true)

    // One undo restores the pre-take melody.
    editor.undo()
    expect(editor.getMelody()[0].note?.midi).toBe(60)
    expect(editor.getMelody()[0].duration).toBe(1)
  })

  it('a value-equal setMelody round-trip after applyMelody does not wipe history', () => {
    const noteA = {
      id: 1,
      note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
      startBeat: 0,
      duration: 1,
    }
    const noteB = {
      id: 1,
      note: { midi: 64, freq: 329.63, name: 'E' as const, octave: 4 },
      startBeat: 0,
      duration: 1,
    }
    editor.setMelody([noteA])
    editor.applyMelody([noteB])
    expect(editor.canUndo()).toBe(true)

    // The store round-trip re-syncs the same melody (new ids, equal values).
    // melodyEquals matches by value, so history must survive.
    editor.setMelody([{ ...noteB, id: 999 }])
    expect(editor.canUndo()).toBe(true)
    editor.undo()
    expect(editor.getMelody()[0].note?.midi).toBe(60)
  })

  it('transposes notes downward multiple octaves', () => {
    const melody = [
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
        startBeat: 0,
        duration: 1,
      },
    ]
    editor.setMelody(melody)

    const downBtn = container.querySelector(
      '#roll-octave-down',
    ) as HTMLButtonElement
    // Click 3 times: MIDI 60 -> 48 -> 36 -> 24
    for (let i = 0; i < 3; i++) downBtn.click()

    expect(editor.getMelody()[0].note?.midi).toBe(24) // 60 - 36
    expect(editor.getMelody()[0].note?.octave).toBe(1)
  })

  it('transposes notes upward multiple octaves', () => {
    const melody = [
      {
        id: 1,
        note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
        startBeat: 0,
        duration: 1,
      },
    ]
    editor.setMelody(melody)

    const upBtn = container.querySelector(
      '#roll-octave-up',
    ) as HTMLButtonElement
    // Click 5 times: MIDI 60 -> 72 -> 84 -> 96 -> 108 -> 120
    for (let i = 0; i < 5; i++) upBtn.click()

    expect(editor.getMelody()[0].note?.midi).toBe(120) // 60 + 60
    expect(editor.getMelody()[0].note?.octave).toBe(9)
  })

  it('setNumOctaves caps at MAX_OCTAVE_ROWS (11)', () => {
    const plusBtn = container.querySelector(
      '#roll-octaves-plus',
    ) as HTMLButtonElement
    // Click 10 times (from 2 to 11) - octave starts at 3, so 2 clicks
    // bring it to 1, then 7 more increase rows to 11 (the cap)
    for (let i = 0; i < 10; i++) plusBtn.click()

    const octavesSpan = container.querySelector(
      '#roll-octaves-value',
    ) as HTMLSpanElement
    expect(octavesSpan.textContent).toBe('11')

    // One more click should not increase past the cap
    plusBtn.click()
    expect(octavesSpan.textContent).toBe('11')
  })

  it('scrollable mode toggle exists and toggles active class on main area', () => {
    const scrollToggle = container.querySelector(
      '#roll-scroll-toggle',
    ) as HTMLButtonElement
    expect(scrollToggle).toBeDefined()
    expect(scrollToggle.classList.contains('active')).toBe(false)

    // Toggle on - container gets scrollable-container, grid gets scrollable, rows disabled
    scrollToggle.click()
    expect(scrollToggle.classList.contains('active')).toBe(true)
    expect(
      container.classList.contains('piano-roll-scrollable-container'),
    ).toBe(true)
    const gridContainer = container.querySelector('.roll-grid-container')
    expect(gridContainer?.classList.contains('piano-roll-scrollable')).toBe(
      true,
    )
    expect(editor.isScrollable()).toBe(true)
    const rowsGroup = container.querySelector('.roll-octaves-group')
    expect(rowsGroup?.classList.contains('disabled')).toBe(true)

    // Toggle off - rows group re-enabled
    scrollToggle.click()
    expect(scrollToggle.classList.contains('active')).toBe(false)
    expect(
      container.classList.contains('piano-roll-scrollable-container'),
    ).toBe(false)
    expect(gridContainer?.classList.contains('piano-roll-scrollable')).toBe(
      false,
    )
    expect(editor.isScrollable()).toBe(false)
    expect(rowsGroup?.classList.contains('disabled')).toBe(false)
  })

  describe('Note ID uniqueness', () => {
    it('setMelody regenerates IDs so external collisions cannot leak in', () => {
      // Simulate a MIDI import that always produces IDs starting from 1.
      // The editor must regenerate IDs so they never collide with existing
      // notes or across successive imports.
      editor.setMelody([
        {
          id: 1,
          note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
          startBeat: 0,
          duration: 1,
        },
        {
          id: 1, // duplicate ID from a buggy source - must not matter
          note: { midi: 62, freq: 293.66, name: 'D' as const, octave: 4 },
          startBeat: 1,
          duration: 1,
        },
      ])

      const ids = editor.getMelody().map((n) => n.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
      // IDs should be regenerated starting from the editor's counter,
      // not from the incoming values.
      expect(ids[0]).not.toBe(ids[1])
    })

    it('successive setMelody calls never produce overlapping IDs', () => {
      // First melody
      editor.setMelody([
        {
          id: 99,
          note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
          startBeat: 0,
          duration: 1,
        },
      ])
      const firstIds = editor.getMelody().map((n) => n.id)

      // Second melody (simulating loading a different song)
      editor.setMelody([
        {
          id: 99,
          note: { midi: 64, freq: 329.63, name: 'E' as const, octave: 4 },
          startBeat: 0,
          duration: 1,
        },
      ])
      const secondIds = editor.getMelody().map((n) => n.id)

      // No overlap between first and second melody IDs
      const allIds = new Set([...firstIds, ...secondIds])
      expect(allIds.size).toBe(firstIds.length + secondIds.length)
    })

    it('getMelody returns all unique IDs after setMelody', () => {
      editor.setMelody([
        {
          id: 5,
          note: { midi: 60, freq: 261.63, name: 'C' as const, octave: 4 },
          startBeat: 0,
          duration: 1,
        },
        {
          id: 10,
          note: { midi: 62, freq: 293.66, name: 'D' as const, octave: 4 },
          startBeat: 1,
          duration: 1,
        },
        {
          id: 7,
          note: { midi: 64, freq: 329.63, name: 'E' as const, octave: 4 },
          startBeat: 2,
          duration: 1,
        },
      ])

      const melody = editor.getMelody()
      const ids = melody.map((n) => n.id)
      const uniqueIds = new Set(ids)
      expect(uniqueIds.size).toBe(ids.length)
    })
  })
})
