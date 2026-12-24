// ============================================================
// Party phone songs — the songs on this phone, and their way to the TV
// ============================================================

import type { IceServer, PhoneSongInfo, PublicItem } from '../src/protocol'
import { inOwnKey } from '../src/song-key'
import { loadScript, store } from './common'
import { hidesTvPage, isMine, phone } from './guest-state'
import type { LibrarySong, OpenedSong, PhoneSongsModule, Sending, } from './phone-songs-api'
import type { Trouble } from './song-link'

const PROBLEM_TEXT = {
  not_a_song: 'That file isn’t a MercuryPitch song.',
  no_backing: 'That song has no backing track to sing to.',
  not_here: 'That song is no longer on this phone.',
  not_packed: 'This phone couldn’t get that song ready.',
  no_drive: 'Google Drive didn’t answer. Try again.',
  not_fetched: 'Couldn’t fetch that song. Try again.',
  not_moved: 'This phone couldn’t change the key.',
  not_loaded: 'Can’t read songs right now. Try again in a second.',
} as const

/** What this page knows of a song on its way: how far it is, or why it didn't
 * get to the TV. */
type Trip =
  | { state: 'sending'; ratio: number }
  | { state: 'failed'; trouble: Trouble }
  | { state: 'full' }

const TROUBLE_TEXT: Record<Trouble, string> = {
  quiet: 'The TV didn’t answer.',
  apart:
    'This phone and the TV are on different networks. Put both on the same one, without a VPN.',
  fenced:
    'This network keeps the phone and the TV apart, as guest Wi-Fi often does. Try another one.',
  unreached:
    'The TV can’t reach this phone. Put both on the same network, without a VPN.',
  broken: 'The song broke off on its way. Keep this page open.',
}

let reader: Promise<PhoneSongsModule> | null = null
let songs: PhoneSongsModule | null = null
/** By item. */
const trips: Record<string, Trip> = {}
let sending: { itemId: string; n?: number; link: Sending } | null = null
/** The app's songs in this browser, empty anywhere but on its own address. */
let library: LibrarySong[] = []
/** Those in the owner's Google Drive. */
let inDrive: LibrarySong[] = []
export type DriveState = 'unasked' | 'asking' | 'none' | 'failed' | 'listed'
let driveIs: DriveState = 'unasked'
/** Where the app keeps its sign-in on its own address (storage-port.ts). */
const SIGN_IN_KEY = 'mp:authToken'
/** The one being read and packed, 0 to 1. */
let taking: { songId: string; ratio: number } | null = null
/** Songs that couldn't be brought back after this page was reloaded. */
const lost: string[] = []
let onChange: () => void = () => undefined

function loadReader(): Promise<PhoneSongsModule> {
  if (reader !== null) return reader
  reader = loadScript('/party/build/phone-songs.js', true)
    .then(() => {
      const module = window.PartyPhoneSongs
      if (module === undefined) throw new Error('no reader')
      songs = module
      return module
    })
    .catch((error: unknown) => {
      reader = null
      throw error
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

// ── The app's songs on this phone, and in its owner's Drive ──

export function mySongs(): LibrarySong[] {
  const here = library.map((song) => song.id)
  return library.concat(inDrive.filter((song) => here.indexOf(song.id) === -1))
}

export function driveState(): DriveState {
  return driveIs
}

/** Lists the songs in Drive, for a guest signed in to the app here. Asks once,
 * and again only after it failed. */
export function askDrive(): void {
  if (driveIs !== 'unasked' && driveIs !== 'failed') return
  if (phone.api === '' || (store.get(SIGN_IN_KEY) ?? '') === '') return
  driveIs = 'asking'
  onChange()
  loadReader()
    .then((module) => module.drive(phone.api))
    .then((found) => {
      inDrive = found ?? []
      driveIs = found === null ? 'none' : 'listed'
    })
    .catch(() => {
      driveIs = 'failed'
    })
    .then(onChange)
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

/** Works out a song in another key. */
export function moveSong(
  songId: string,
  tell: (ratio: number) => void,
  stop: AbortSignal,
): Promise<PhoneSongInfo | string> {
  return songOrProblem((module) => module.take(songId, tell, stop))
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
  if (taking !== null || phone.party === null) return
  const { current, queue } = phone.party
  const songId = (current === null ? queue : [current, ...queue])
    .filter(isMine)
    .map(asWanted)
    .filter(({ arrival }) => arrival === 'missing')
    .map(({ media }) => media.id)
    .find((id) => !hasSong(id) && lost.indexOf(id) === -1)
  if (songId === undefined) return
  const own = inOwnKey({ kind: 'phone', id: songId })
  const isAtHand =
    own.kind === 'example' ||
    hasSong(own.id) ||
    mySongs().some((song) => song.id === own.id)
  if (!isAtHand) {
    // Not on this phone: it may have come from Drive.
    if (driveIs === 'unasked') askDrive()
    return
  }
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

/** A song as its singer wants it: one that changes its key is on its way to the
 * TV, though the TV has the old version. */
export function asWanted(item: PublicItem): PublicItem {
  if (item.next === undefined) return item
  const { id, arrival } = item.next
  return { ...item, media: { kind: 'phone', id }, arrival }
}

/** This phone no longer has it, and isn't getting it either. */
export function isLost({ arrival, media }: PublicItem): boolean {
  return (
    arrival === 'missing' && !hasSong(media.id) && readiness(media.id) === null
  )
}

/** Its singer has to pick its file again. One of our own songs in another key
 * comes from the web. */
export function needsPicking(item: PublicItem): boolean {
  return isLost(item) && inOwnKey(item.media).kind !== 'example'
}

/** Where a song of mine is, in words, or '' once the TV has it. */
export function tripText(item: PublicItem): string {
  if (item.arrival === 'here') return ''
  const trip = trips[item.id]
  const ready = readiness(item.media.id)
  if (ready !== null) return `Getting it ready, ${Math.round(ready * 100)}%`
  if (isLost(item))
    return needsPicking(item)
      ? 'No longer open on this phone'
      : 'Couldn’t get it ready'
  if (trip === undefined || !isTvOn()) return 'Waiting for the TV'
  if (trip.state === 'full')
    return 'The TV is full. It takes this song once there’s room.'
  // No network is to blame.
  if (hidesTvPage() && !isMoving(item)) return 'Waiting for the TV'
  return trip.state === 'sending'
    ? `Sending to the TV, ${Math.round(trip.ratio * 100)}%`
    : TROUBLE_TEXT[trip.trouble]
}

/** Without a TV in the party, nothing is wrong with this phone. */
function isTvOn(): boolean {
  return phone.party !== null && phone.party.tvOnline
}

export function isStranded(item: PublicItem): boolean {
  const isFailed = trips[item.id]?.state === 'failed'
  return item.arrival === 'coming' && isFailed && isTvOn() && !hidesTvPage()
}

export function retry(itemId: string): void {
  lost.length = 0
  if (phone.send({ t: 'retry', itemId })) delete trips[itemId]
  onChange()
}

/** Whether some of it has reached the TV already. */
function isMoving(item: PublicItem): boolean {
  const trip = trips[item.id]
  return trip !== undefined && trip.state === 'sending' && trip.ratio > 0
}

/** Back in the party after a while away. The TV may have given up on this
 * phone's songs, or still look for it on a network it has left. */
export function sendAgain(): void {
  lost.length = 0
  onTheirWay()
    .filter((item) => hasSong(item.media.id) && !isMoving(item))
    .forEach((item) => retry(item.id))
}

/** The songs this phone has to send, the one on stage first. */
function onTheirWay(): PublicItem[] {
  if (phone.party === null) return []
  const { current, queue } = phone.party
  return (current === null ? queue : [current, ...queue])
    .filter(isMine)
    .map(asWanted)
    .filter(({ arrival }) => arrival === 'coming')
}

/** The TV is ready for this song. With a relay, the direct way came to
 * nothing. */
export function onWant(
  itemId: string,
  songId: string,
  relay: IceServer[] | null = null,
  n?: number,
): void {
  if (songs === null) return
  if (sending !== null) sending.link.stop()
  sending = null
  const over = (): void => {
    if (sending !== null && sending.itemId === itemId) sending = null
    onChange()
  }
  const link = songs.send(
    songId,
    {
      onSignal: (sdp) => phone.send({ t: 'signal', itemId, n, sdp }),
      onProgress: (ratio) => {
        trips[itemId] = { state: 'sending', ratio }
        onChange()
      },
      onDone: () => {
        delete trips[itemId]
        over()
      },
      onFailed: (trouble) => {
        trips[itemId] = { state: 'failed', trouble }
        over()
      },
      onFull: () => {
        trips[itemId] = { state: 'full' }
        over()
      },
    },
    relay,
  )
  if (link === null) return
  sending = { itemId, n, link }
  // After a failure that stays up while the TV tries again, until it works.
  if (trips[itemId]?.state !== 'failed')
    trips[itemId] = { state: 'sending', ratio: 0 }
  onChange()
}

/** The TV's answer to the offer that was made for its try `n`. */
export function onAnswer(itemId: string, sdp: string, n?: number): void {
  if (sending === null || sending.itemId !== itemId) return
  if (n === undefined || n === sending.n) sending.link.onAnswer(sdp)
}

export function bindSongs(changed: () => void): void {
  onChange = changed
  findSongs()
  // A page in the background can't send. Back in front, it tries once more.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    onTheirWay()
      .filter(isStranded)
      .forEach((item) => retry(item.id))
  })
}
