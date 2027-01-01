// ============================================================
// Mic check verdict — the one sentence that says what is wrong
// ============================================================
//
// A mic check can see a dozen things at once: a permission, a track that is
// live, muted or ended, a level, a default that moved, another tab holding
// the lock. Shown as a dozen indicators they would leave the person to work
// out which one matters. So they are ranked, and the first that applies is
// the verdict: a title, one line of what to do, and the action that does it.
//
// The ranking runs from "nothing can work" to "it works": a blocked or
// vanished device outranks a muted one, which outranks digital silence (a
// muted track reads as silence too, and the mute is the better explanation),
// which outranks a merely quiet room.
//
// A verdict keeps what it found (its kind, the inputs' names) and reads its
// two sentences from mic-verdict.messages.ts each time they are drawn, so it
// follows a change of language.

import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import type { RosterInput } from '@/lib/audio-input/mic-roster'
import type { InputHealth } from '@/lib/input-health'
import type { MicErrorKind } from '@/lib/mic-manager'
import { MIC_CHANGES } from './mic-changes.messages'
import { MIC_VERDICT } from './mic-verdict.messages'

export type VerdictKind =
  | 'idle'
  | 'opening'
  | 'denied'
  | 'other-tab'
  | 'busy'
  | 'no-device'
  | 'failed'
  | 'taken'
  | 'closed'
  | 'ended'
  | 'paused'
  | 'interrupted'
  | 'dead'
  | 'default-moved'
  | 'silent'
  | 'waiting'
  | 'hearing'
  | 'singing'

export type VerdictTone = 'neutral' | 'good' | 'warn' | 'bad'

/** What the panel offers next to the verdict. */
export type VerdictAction =
  | 'start'
  | 'restart'
  | 'take-over'
  | 'listen-to-default'

export interface Verdict {
  kind: VerdictKind
  tone: VerdictTone
  readonly title: string
  readonly detail: string
  action: VerdictAction | null
}

/** Why a check that was listening stopped without being asked to. */
export type LostReason = 'other-tab' | 'ended' | 'closed'

export interface VerdictFacts {
  phase: 'idle' | 'opening' | 'listening'
  /** Why the last open failed, or null. */
  openError: { kind: MicErrorKind; readonly message: string } | null
  lost: LostReason | null
  /** What the other MercuryPitch tab said it was doing. */
  otherTabLabel: string | null
  permission: PermissionState | 'unknown'
  trackMuted: boolean
  trackEnded: boolean
  /** The AudioContext was interrupted (a call, Siri) — Safari's own state. */
  contextInterrupted: boolean
  /** The input has delivered exact zeros for a while. */
  digitalSilence: boolean
  health: InputHealth
  /** True unless the check was pointed at one particular input. */
  followingDefault: boolean
  listening: RosterInput | null
  systemDefault: RosterInput | null
  singing: boolean
}

const verdict = (
  kind: VerdictKind,
  tone: VerdictTone,
  action: VerdictAction | null,
  title: () => string,
  detail: () => string,
): Verdict => ({
  kind,
  tone,
  action,
  get title() {
    return title()
  },
  get detail() {
    return detail()
  },
})

/** What the other tab is doing with the microphone, where it said so. */
const inUse = (label: string | null): ['known' | 'plain', { what: string }] =>
  label === null ? ['plain', { what: '' }] : ['known', { what: label }]

function idleVerdict(facts: VerdictFacts): Verdict {
  const other = inUse(facts.otherTabLabel)
  if (facts.lost === 'other-tab') {
    return verdict(
      'taken',
      'warn',
      'start',
      () => MIC_CHANGES.taken,
      () => MIC_VERDICT.takenMore(...other),
    )
  }
  if (facts.lost === 'ended') {
    return verdict(
      'ended',
      'bad',
      'start',
      () => MIC_CHANGES.gone,
      () => MIC_VERDICT.goneMore,
    )
  }
  if (facts.lost === 'closed') {
    return verdict(
      'closed',
      'warn',
      'start',
      () => MIC_VERDICT.closed,
      () => MIC_VERDICT.closedMore,
    )
  }
  const error = facts.openError
  if (error !== null) {
    switch (error.kind) {
      case 'permission-denied':
        // A prompt closed without an answer is refused the same way, but
        // leaves the permission at "ask": nothing is blocked yet.
        if (facts.permission === 'prompt') {
          return verdict(
            'denied',
            'warn',
            'start',
            () => MIC_VERDICT.unanswered,
            () => MIC_VERDICT.unansweredMore,
          )
        }
        return verdict(
          'denied',
          'bad',
          'start',
          () => MIC_VERDICT.blocked,
          () => MIC_VERDICT.blockedMore,
        )
      case 'held-elsewhere':
        return verdict(
          'other-tab',
          'warn',
          'take-over',
          () => MIC_VERDICT.otherTab,
          () => MIC_VERDICT.otherTabMore(...other),
        )
      case 'device-busy':
        return verdict(
          'busy',
          'bad',
          'start',
          () => MIC_VERDICT.busy,
          () => MIC_VERDICT.busyMore,
        )
      case 'no-device':
        return verdict(
          'no-device',
          'bad',
          'start',
          () => MIC_VERDICT.none,
          () => error.message,
        )
      default:
        return verdict(
          'failed',
          'bad',
          'start',
          () => MIC_VERDICT.failed,
          () => error.message,
        )
    }
  }
  return verdict(
    'idle',
    'neutral',
    'start',
    () => MIC_VERDICT.idle,
    () => MIC_VERDICT.idleMore,
  )
}

/** The check hears `name`, and the system's default is `next` by now. */
function movedVerdict(name: string, next: string): Verdict {
  const toNamed = name === '' ? 'this' : 'named'
  const toUnnamed = name === '' ? 'neither' : 'another'
  return verdict(
    'default-moved',
    'warn',
    'listen-to-default',
    () => MIC_VERDICT.moved(next === '' ? 'another' : 'named', { next }),
    () =>
      MIC_VERDICT.movedMore(next === '' ? toUnnamed : toNamed, { name, next }),
  )
}

/** The single most useful thing to say about the microphone right now. */
export function decideVerdict(facts: VerdictFacts): Verdict {
  if (facts.phase === 'idle') return idleVerdict(facts)
  if (facts.phase === 'opening') {
    return verdict(
      'opening',
      'neutral',
      null,
      () => ROOM_KIT.micOpening,
      () => MIC_VERDICT.openingMore,
    )
  }

  const name = facts.listening?.name ?? ''
  const which = name === '' ? 'this' : 'named'
  if (facts.permission === 'denied') {
    return verdict(
      'denied',
      'bad',
      'restart',
      () => MIC_VERDICT.permissionOff,
      () => MIC_VERDICT.permissionOffMore,
    )
  }
  if (facts.trackEnded) {
    return verdict(
      'ended',
      'bad',
      'restart',
      () => MIC_VERDICT.ended(which, { name }),
      () => MIC_VERDICT.endedMore,
    )
  }
  if (facts.trackMuted) {
    return verdict(
      'paused',
      'bad',
      null,
      () => MIC_CHANGES.paused(which, { name }),
      () => MIC_VERDICT.pausedMore,
    )
  }
  if (facts.contextInterrupted) {
    return verdict(
      'interrupted',
      'warn',
      'restart',
      () => MIC_VERDICT.interrupted,
      () => MIC_VERDICT.interruptedMore,
    )
  }
  if (facts.digitalSilence) {
    return verdict(
      'dead',
      'bad',
      'restart',
      () => MIC_VERDICT.dead(which, { name }),
      () => MIC_VERDICT.deadMore,
    )
  }
  if (
    facts.followingDefault &&
    facts.listening !== null &&
    facts.systemDefault !== null &&
    facts.listening.deviceId !== facts.systemDefault.deviceId
  ) {
    return movedVerdict(name, facts.systemDefault.name)
  }
  if (facts.health === 'silent') {
    return verdict(
      'silent',
      'warn',
      'restart',
      () => MIC_VERDICT.silent(which, { name }),
      () => MIC_VERDICT.silentMore,
    )
  }
  if (facts.singing) {
    return verdict(
      'singing',
      'good',
      null,
      () => MIC_VERDICT.singing(which, { name }),
      () => MIC_VERDICT.singingMore,
    )
  }
  if (facts.health === 'healthy') {
    return verdict(
      'hearing',
      'good',
      null,
      () => MIC_VERDICT.hearing(which, { name }),
      () => MIC_VERDICT.hearingMore,
    )
  }
  return verdict(
    'waiting',
    'neutral',
    null,
    () => MIC_CHANGES.listening(which, { name }),
    () => MIC_VERDICT.listeningMore,
  )
}
