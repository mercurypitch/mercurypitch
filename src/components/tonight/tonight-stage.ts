// ============================================================
// Tonight's stage: the stage that is on, and what the page keeps for it
// ============================================================
//
// The plus's sheet is the page's and not the stage's (Tonight.tsx). A song
// takes its whole stage with it when it ends, and just then somebody may be
// typing the next singer's name. So each stage that has a plus says here that
// it is on, and the sheet asks whichever is.

import { createSignal } from 'solid-js'
import { waitingOnlyHere } from '@/stores/karaoke-playlist-store'
import type { StageSongs } from './sing-now'

/** A song on the device, as the library keeps it. */
export interface TonightSong {
  sessionId: string
  originalFile?: { name: string }
}

export interface TonightStage extends StageSongs {
  /** The device's songs, in the library's order. */
  songs: () => readonly TonightSong[]
  /** The plus: the sheet opens out of it. */
  plus: () => HTMLElement | undefined
  /** The button that stands for it just now, for the focus to go back to. */
  opener: () => HTMLElement | undefined
}

const [tonightStage, setTonightStage] = createSignal<TonightStage>()
const [tonightOpen, setTonightOpen] = createSignal(false)
export { tonightOpen, tonightStage }

/** This stage is on. It stays the one the sheet asks until the next one is. */
export const standOnStage = (stage: TonightStage): void => {
  setTonightStage(stage)
}

let press: MouseEvent | undefined
/** The press that opened the sheet. */
export const tonightPress = (): MouseEvent | undefined => press

export const openTonight = (by: MouseEvent): void => {
  press = by
  setTonightOpen(true)
}

export const closeTonight = (): void => {
  setTonightOpen(false)
}

interface Leaving {
  go: () => void
  stay?: () => void
}

const [leaving, setLeaving] = createSignal<Leaving | null>(null)
/** Songs are about to be lost with their list, and somebody is being asked. */
export { leaving }

/** Does what ends the list: at once, or once somebody has said that the songs
 *  added on the stage may go with it. `stay` is for a stage that has gone
 *  already. */
export function askToEndList(go: () => void, stay?: () => void): void {
  if (waitingOnlyHere() === 0) go()
  else setLeaving({ go, stay })
}

/** Nothing waits any more, and there is nothing to ask. */
export const dropLeaving = (): void => {
  setLeaving(null)
}

export const answerLeaving = (goes: boolean): void => {
  const asked = leaving()
  setLeaving(null)
  if (goes) asked?.go()
  else asked?.stay?.()
}
