// ============================================================
// Party phone songs — picking a song on this phone, and its way to the TV
// ============================================================

import type { PhoneSongInfo, PublicItem } from '../src/protocol'
import type { PhoneSongsModule, Sending } from './phone-songs-api'
import { phone } from './guest-state'

const PROBLEM_TEXT = {
  not_a_song: 'That file isn’t a MercuryPitch song.',
  no_backing: 'That song has no backing track to sing to.',
  not_loaded: 'Can’t read songs right now. Try again in a second.',
} as const

/** What this page knows of a song on its way: how far it is, or that the TV
 * couldn't be reached. */
type Trip = { state: 'sending'; ratio: number } | { state: 'failed' }

let reader: Promise<PhoneSongsModule> | null = null
let songs: PhoneSongsModule | null = null
/** By item. */
const trips: Record<string, Trip> = {}
let sending: { itemId: string; link: Sending } | null = null
let onChange: () => void = () => undefined

function loadReader(): Promise<PhoneSongsModule> {
  if (reader !== null) return reader
  reader = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = '/build/phone-songs.js'
    script.onload = () => {
      const module = window.PartyPhoneSongs
      if (module === undefined) reject(new Error('no reader'))
      else {
        songs = module
        resolve(module)
      }
    }
    script.onerror = () => {
      reader = null
      reject(new Error('not loaded'))
    }
    document.head.appendChild(script)
  })
  return reader
}

/** Reads the picked file: the song, or the words for what is wrong with it. */
export function openSong(file: File): Promise<PhoneSongInfo | string> {
  return loadReader()
    .then((module) => module.open(file))
    .then((opened) => (opened.ok ? opened.song : PROBLEM_TEXT[opened.problem]))
    .catch(() => PROBLEM_TEXT.not_loaded)
}

/** The songs this page can send, for the room. */
export function mySongIds(): string[] {
  return songs === null ? [] : songs.songIds()
}

export function hasSong(songId: string): boolean {
  return mySongIds().indexOf(songId) !== -1
}

/** Where a song of mine is, in words, or '' once the TV has it. */
export function tripText(item: PublicItem): string {
  if (item.arrival === 'here') return ''
  const trip = trips[item.id]
  if (item.arrival === 'missing') return 'No longer open on this phone'
  if (trip === undefined) return 'Waiting for the TV'
  return trip.state === 'failed'
    ? 'The TV can’t reach this phone. Is it on the TV’s Wi-Fi?'
    : `Sending to the TV, ${Math.round(trip.ratio * 100)}%`
}

export function isStranded(item: PublicItem): boolean {
  const trip = trips[item.id]
  return (
    item.arrival === 'coming' && trip !== undefined && trip.state === 'failed'
  )
}

export function retry(itemId: string): void {
  if (phone.send({ t: 'retry', itemId })) delete trips[itemId]
  onChange()
}

/** The TV is ready for this song. */
export function onWant(itemId: string, songId: string): void {
  if (songs === null) return
  if (sending !== null) sending.link.stop()
  sending = null
  const over = (): void => {
    if (sending !== null && sending.itemId === itemId) sending = null
    onChange()
  }
  const link = songs.send(songId, {
    onSignal: (sdp) => phone.send({ t: 'signal', itemId, sdp }),
    onProgress: (ratio) => {
      trips[itemId] = { state: 'sending', ratio }
      onChange()
    },
    onDone: () => {
      delete trips[itemId]
      over()
    },
    onFailed: () => {
      trips[itemId] = { state: 'failed' }
      over()
    },
  })
  if (link === null) return
  sending = { itemId, link }
  trips[itemId] = { state: 'sending', ratio: 0 }
  onChange()
}

export function onAnswer(itemId: string, sdp: string): void {
  if (sending !== null && sending.itemId === itemId) sending.link.onAnswer(sdp)
}

export function bindSongs(changed: () => void): void {
  onChange = changed
  // A page in the background can't send. Back in front, it tries once more.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    const queue = phone.party === null ? [] : phone.party.queue
    queue.filter(isStranded).forEach((item) => retry(item.id))
  })
}
