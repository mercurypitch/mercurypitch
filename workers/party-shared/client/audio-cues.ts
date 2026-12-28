// ============================================================
// Party TV audio cues — pop-free Web Audio game sounds for TV stages
// ============================================================
//
// Follows MercuryPitch audible-envelope rules: exponential attack from 1e-4
// floor, release via setTargetAtTime(0, end, release / 5), and oscillator
// stop only after the release tail + slack so TV speakers never pop.

type AudioCtor = new () => AudioContext

const FLOOR = 0.0001
const STOP_SLACK = 0.03

export interface AudioCues {
  unlock(): void
  setMuted(muted: boolean): void
  isMuted(): boolean
  tick(): void
  urgentTick(): void
  startChime(): void
  buzzer(): void
  twistHit(): void
  votePop(): void
  revealFanfare(): void
}

function audioContextCtor(): AudioCtor | null {
  const win = window as Window & {
    AudioContext?: AudioCtor
    webkitAudioContext?: AudioCtor
  }
  return win.AudioContext ?? win.webkitAudioContext ?? null
}

export function createAudioCues(): AudioCues {
  let ctx: AudioContext | null = null
  let muted = false

  function ensureContext(): AudioContext | null {
    if (muted) return null
    if (ctx === null) {
      const Ctor = audioContextCtor()
      if (Ctor === null) return null
      try {
        ctx = new Ctor()
      } catch {
        return null
      }
    }
    if (ctx.state === 'suspended') {
      const resumed = ctx.resume() as Promise<void> | undefined
      if (resumed !== undefined && typeof resumed.catch === 'function') {
        resumed.catch(() => undefined)
      }
    }
    return ctx
  }

  function tone(
    freq: number,
    delay: number,
    hold: number,
    release: number,
    gainPeak: number,
    type: OscillatorType = 'triangle',
    endFreq?: number,
  ): void {
    const audio = ensureContext()
    if (audio === null) return
    const start = audio.currentTime + delay
    const attack = 0.012
    const releaseAt = start + attack + hold
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, releaseAt)
    }
    gain.gain.setValueAtTime(FLOOR, start)
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + attack)
    gain.gain.setValueAtTime(gainPeak, releaseAt)
    gain.gain.setTargetAtTime(0, releaseAt, release / 5)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(start)
    osc.stop(releaseAt + release + STOP_SLACK)
  }

  return {
    unlock(): void {
      ensureContext()
    },
    setMuted(next: boolean): void {
      muted = next
    },
    isMuted(): boolean {
      return muted
    },
    tick(): void {
      tone(660, 0, 0.025, 0.05, 0.09, 'sine')
    },
    urgentTick(): void {
      tone(880, 0, 0.035, 0.06, 0.14, 'triangle')
      tone(1320, 0.04, 0.02, 0.05, 0.07, 'sine')
    },
    startChime(): void {
      tone(523.25, 0, 0.07, 0.16, 0.14, 'triangle')
      tone(659.25, 0.08, 0.08, 0.18, 0.14, 'triangle')
      tone(783.99, 0.16, 0.14, 0.28, 0.16, 'triangle')
    },
    buzzer(): void {
      tone(220, 0, 0.22, 0.22, 0.16, 'sawtooth', 165)
      tone(146.83, 0, 0.24, 0.24, 0.14, 'triangle', 110)
    },
    twistHit(): void {
      tone(311.13, 0, 0.07, 0.14, 0.15, 'sawtooth')
      tone(466.16, 0.09, 0.09, 0.18, 0.15, 'triangle')
      tone(622.25, 0.18, 0.16, 0.34, 0.17, 'triangle')
    },
    votePop(): void {
      tone(740, 0, 0.02, 0.06, 0.07, 'sine', 920)
    },
    revealFanfare(): void {
      tone(523.25, 0, 0.09, 0.18, 0.13, 'triangle')
      tone(659.25, 0.09, 0.09, 0.18, 0.13, 'triangle')
      tone(783.99, 0.18, 0.11, 0.22, 0.14, 'triangle')
      tone(1046.5, 0.28, 0.26, 0.48, 0.17, 'triangle')
    },
  }
}
