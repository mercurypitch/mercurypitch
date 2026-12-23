// ============================================================
// Party phone songs — the songs on this phone, and their way to the TV
// ============================================================

import type { PhoneSongInfo, PublicItem } from '../src/protocol'
import type { LibrarySong, OpenedSong, PhoneSongsModule, Sending, } from './phone-songs-api'
import { phone } from './guest-state'

const PROBLEM_TEXT = {
  not_a_song: 'That file isn’t a MercuryPitch song.',
  no_backing: 'That song has no backing track to sing to.',
  not_here: 'That song is no longer on this phone.',
  not_packed: 'This phone couldn’t get that song ready.',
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
/** The app's songs in this browser, empty anywhere but on its own address. */
let library: LibrarySong[] = []
/** The one being read and packed, 0 to 1. */
let taking: { songId: string; ratio: number } | null = null
/** Songs that couldn't be brought back after this page was reloaded. */
const lost: string[] = []
let onChange: () => void = () => undefined

function loadReader(): Promise<PhoneSongsModule> {
  if (reader !== null) return reader
  reader = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.type = 'module'
    script.src = '/party/build/phone-songs.js'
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

/** The song, or the words for what is wrong with it. */
function songOrProblem(
  open: (module: PhoneSongsModule) => Promise<OpenedSong>,
): Promise<PhoneSongInfo | string> {
  return loadReader()
    .then(open)
    .then((opened) => (opened.ok ? opened.song : PROBLEM_TEXT[opened.problem]))
    .catch(() => PROBLEM_TEXT.not_loaded)
}

/** Reads the picked file. */
export function openSong(file: File): Promise<PhoneSongInfo | string> {
  return songOrProblem((module) => module.open(file))
}

// ── The app's songs on this phone ────────────────────────────

export function mySongs(): LibrarySong[] {
  return library
}

/** How far the song being got ready is, 0 to 1, or null for any other. */
export function readiness(songId: string): number | null {
  return taking !== null && taking.songId === songId ? taking.ratio : null
}

/** Gets one of them ready to send, one at a time. */
export function takeSong(songId: string): Promise<PhoneSongInfo | string> {
  taking = { songId, ratio: 0 }
  onChange()
  return songOrProblem((module) =>
    module.take(songId, (ratio) => {
      taking = { songId, ratio }
      onChange()
    }),
  ).then((opened) => {
    taking = null
    return opened
  })
}

/** Looks for them, at the cost of a script only where the app has a database. */
function findSongs(): void {
  const storage = window.indexedDB as IDBFactory | undefined
  if (storage === undefined || typeof storage.databases !== 'function') return
  storage
    .databases()
    .then((all) => {
      if (!all.some((each) => each.name === 'MercuryPitchDB')) return undefined
      return loadReader().then((module) => module.library())
    })
    .then((found) => {
      if (found === undefined || found.length === 0) return
      library = found
      onChange()
    })
    .catch(() => undefined)
}

/** After a reload this page holds no song. Those of the app come back by
 * themselves, for as long as they wait in the queue. */
export function bringBack(): void {
  if (taking !== null || library.length === 0 || phone.party === null) return
  const item = phone.party.queue.find(
    (each) =>
      each.guestId === phone.guestId &&
      each.arrival === 'missing' &&
      each.media.kind === 'phone' &&
      !hasSong(each.media.id) &&
      lost.indexOf(each.media.id) === -1 &&
      library.some((song) => song.id === each.media.id),
  )
  if (item === undefined) return
  const songId = item.media.id
  void takeSong(songId).then((opened) => {
    if (typeof opened === 'string') lost.push(songId)
    else phone.send({ t: 'have', songIds: mySongIds() })
    onChange()
  })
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
  const ready = readiness(item.media.id)
  if (ready !== null) return `Getting it ready, ${Math.round(ready * 100)}%`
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
  findSongs()
  // A page in the background can't send. Back in front, it tries once more.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    const queue = phone.party === null ? [] : phone.party.queue
    queue.filter(isStranded).forEach((item) => retry(item.id))
  })
}
