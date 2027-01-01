// ============================================================
// The phone's own word: its store account pays for the subscription
// ============================================================
//
// Our server knows accounts, and plan-note.ts what this install once heard.
// After a new install there is neither, and the offer came up for somebody
// who already pays. The phone's store account is still there, and an iPhone
// can be asked what it pays for (the shell's `phoneSubscribed`), with no
// password and nothing moved. Android has no such question, so there this
// stays silent and everything is as without it.
//
// It names no account. The subscription may be on an account of ours, on
// this phone's earlier install, or on somebody else's who shares the store
// account. So it says only that this phone is subscribed, and what to do:
// sign in, or Restore purchase, which alone moves it.
//
// Only a yes counts. A no can be a phone that has not heard from the store
// yet (phone-subscriptions.ts). It is asked where it matters, never at app
// start: as the first visit, the account page, the offer and Settings open.
//
// A LATE ANSWER never changes a page under the finger: `createUntilFirstTap`.

import type { Accessor } from 'solid-js'
import { createComputed, createMemo, createSignal, on, onCleanup, } from 'solid-js'
import { nativeShellApi } from '@/stores/native-shell-store'
import { karaokeSongs, songsOnTheWay } from './karaoke-songs'

const [pays, setPays] = createSignal(false)

/** The phone's store account pays, whoever is signed in here. Reactive. */
export const phonePays: Accessor<boolean> = pays

let asking: Promise<boolean> | null = null

async function ask(): Promise<boolean> {
  const said = await nativeShellApi()
    ?.karaokeSubscription?.phoneSubscribed?.()
    .catch(() => null)
  // Cannot say: what it said before stands.
  if (typeof said === 'boolean') setPays(said)
  return said === true
}

/** Ask the phone. False where it does not pay, or cannot say. */
export async function askPhonePlan(): Promise<boolean> {
  asking ??= ask().finally(() => {
    asking = null
  })
  return asking
}

/**
 * The phone's store account pays for the subscription, and whoever is on the
 * phone does not have it: nobody is signed in, or an account without it.
 * Reactive.
 */
export function planOnPhone(): boolean {
  return pays() && !karaokeSongs().subscribed && !songsOnTheWay()
}

/**
 * `read` while `open`, held from the first touch or key on: an answer that
 * comes late may change a page only before somebody uses it. Each opening
 * starts over, and so does a page that stays open for somebody new or is come
 * back to: `open` then names the turn, and false is closed.
 */
export function createUntilFirstTap(
  read: Accessor<boolean>,
  open: Accessor<boolean | string>,
): Accessor<boolean> {
  const [used, setUsed] = createSignal(false)
  createComputed(
    on(open, (now) => {
      setUsed(false)
      if (now === false) return
      const use = (): void => {
        setUsed(true)
      }
      document.addEventListener('pointerdown', use, true)
      document.addEventListener('keydown', use, true)
      onCleanup(() => {
        document.removeEventListener('pointerdown', use, true)
        document.removeEventListener('keydown', use, true)
      })
    }),
  )
  const shown = createMemo(
    (before: boolean) => (used() ? before : read()),
    false,
  )
  return shown
}

/** Tests only: nothing asked, nothing known. */
export function resetPhonePlanForTests(): void {
  asking = null
  setPays(false)
}
