// ============================================================
// Party phone songs — the songs on this phone, and their way to the TV
// ============================================================

import type { IceServer, PhoneSongInfo, PublicItem } from '../src/protocol'
import { loadScript, store } from './common'
import { hidesTvPage, isUploader, phone } from './guest-state'
import type { LibraryPlaylist, LibrarySong, OpenedPlaylist, OpenedSong, PhoneSongsModule, Sending, } from './phone-songs-api'
import type { Trouble } from './song-link'

const PROBLEM_TEXT = {
  not_a_song: 'That file isn’t a MercuryPitch song.',
  no_backing: 'That song has no backing track to sing to.',
  not_here: 'That song is no longer on this phone.',
  not_packed: 'This phone couldn’t get that song ready.',
  no_drive: 'Google Drive didn’t answer. Try again.',
  not_loaded: 'Can’t read songs right now. Try again in a second.',
} as const

/** What this page knows of a song on its way: how far it is, or why it didn't
 * get to the TV. */
type Trip =
  | { state: 'sending'; ratio: number }
  | { state: 'failed'; trouble: Trouble }
  | { state: 'full' }

/** What is wrong, and what helps. */
const TROUBLE_TEXT: Record<Trouble, [string, string]> = {
  quiet: ['The TV didn’t answer', ''],
  apart: [
    'This phone and the TV are on different networks',
    'Put both on the same one, without a VPN.',
  ],
  fenced: [
    'This network keeps the phone and the TV apart',
    'Guest Wi-Fi often does. Try another one.',
  ],
  unreached: [
    'The TV can’t reach this phone',
    'Put both on the same network, without a VPN.',
  ],
  broken: ['The song broke off on its way', 'Keep this page open.'],
}

/** What there is to say of a song that can't play yet. */
export interface SongNews {
  line: string
  /** What helps, or ''. */
  help: string
  /** It won't play the way things are. */
  isTrouble: boolean
}

let reader: Promise<PhoneSongsModule> | null = null
let songs: PhoneSongsModule | null = null
/** By item. */
const trips: Record<string, Trip> = {}
let sending: { itemId: string; n?: number; link: Sending } | null = null
/** The app's songs in this browser, empty anywhere but on its own address. */
let library: LibrarySong[] = []
/** The app's playlists in this browser. */
let libraryLists: LibraryPlaylist[] = []
/** Those in the owner's Google Drive. */
let inDrive: LibrarySong[] = []
/** `.mpplay` manifests found in the owner's Google Drive. */
let driveLists: LibraryPlaylist[] = []
export type DriveState = 'unasked' | 'asking' | 'none' | 'failed' | 'listed'
let driveIs: DriveState = 'unasked'
/** Upcoming uncached songs staged ahead on this phone (well inside MAX_PAGE_SONGS=12). */
const STAGING_WINDOW = 5
/** Where the app keeps its sign-in on its own address (storage-port.ts). */
const SIGN_IN_KEY = 'mp:authToken'
let lastAuthToken = ''
let accountAskedFor = ''
let accountName: string | null = null
let invalidAuthToken = false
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

/** Reads the picked song file. */
export function openSong(file: File): Promise<PhoneSongInfo | string> {
  return songOrProblem((module) => module.open(file))
}

/** Reads a picked `.mpplay` playlist file. */
export function openPlaylistFile(file: File): Promise<OpenedPlaylist> {
  return loadReader()
    .then((module) => module.openPlaylist(file))
    .catch(() => ({ ok: false, error: PROBLEM_TEXT.not_loaded }))
}

// ── The app's songs & playlists on this phone, and in its owner's Drive ──

export function mySongs(): LibrarySong[] {
  const here = library.map((song) => song.id)
  return library.concat(inDrive.filter((song) => here.indexOf(song.id) === -1))
}

export function myPlaylists(): LibraryPlaylist[] {
  const byId: Record<string, LibraryPlaylist> = {}
  const order: string[] = []
  const put = (list: LibraryPlaylist): void => {
    const prev = byId[list.id]
    if (prev === undefined) {
      byId[list.id] = list
      order.push(list.id)
      return
    }
    if (list.source === 'drive' && prev.source !== 'drive') {
      byId[list.id] = list
    } else if (list.updatedAt > prev.updatedAt) {
      byId[list.id] = list
    }
  }
  driveLists.forEach(put)
  libraryLists.forEach(put)
  return order
    .map((id) => byId[id])
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
}

export function hasLibrarySource(songId: string): boolean {
  return mySongs().some((song) => song.id === songId)
}

export function driveState(): DriveState {
  return driveIs
}

function readAuthToken(): string {
  return (store.get(SIGN_IN_KEY) ?? '').trim()
}

function isRealAccountToken(token: string): boolean {
  if (token === '') return false
  const parts = token.split('.')
  if (parts.length !== 3) return false
  try {
    const raw = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const pad = (4 - (raw.length % 4)) % 4
    const body = pad === 0 ? raw : raw + '='.repeat(pad)
    const payload = JSON.parse(atob(body)) as {
      provider?: unknown
      exp?: unknown
    }
    if (
      typeof payload.provider !== 'string' ||
      payload.provider === '' ||
      payload.provider === 'anonymous'
    ) {
      return false
    }
    if (
      typeof payload.exp === 'number' &&
      payload.exp <= Date.now() / 1000 + 30
    ) {
      return false
    }
    return true
  } catch {
    return false
  }
}

export function isSignedIn(): boolean {
  const token = readAuthToken()
  if (token !== lastAuthToken) {
    lastAuthToken = token
    invalidAuthToken = false
    accountName = null
    accountAskedFor = ''
    inDrive = []
    driveLists = []
    driveIs = 'unasked'
  }
  return !invalidAuthToken && isRealAccountToken(token)
}

export function accountLabel(): string | null {
  return isSignedIn() ? accountName : null
}

/** Reads the signed-in MercuryPitch account name/email once per token. */
export function refreshAccount(): void {
  if (phone.api === '' || !isSignedIn()) return
  const token = readAuthToken()
  if (accountAskedFor === token) return
  accountAskedFor = token
  if (typeof fetch !== 'function') return
  void fetch(`${phone.api}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => {
      if (readAuthToken() !== token) return null
      if (res.status === 401 || res.status === 403) {
        invalidAuthToken = true
        accountName = null
        inDrive = []
        driveLists = []
        driveIs = 'unasked'
        onChange()
        return null
      }
      return res.ok ? res.json() : null
    })
    .then(
      (
        data: {
          user?: { email?: unknown; authProvider?: unknown }
          profile?: { displayName?: unknown } | null
        } | null,
      ) => {
        if (data === null || readAuthToken() !== token) return
        if (data.user?.authProvider === 'anonymous') {
          invalidAuthToken = true
          accountName = null
          onChange()
          return
        }
        const display =
          typeof data.profile?.displayName === 'string'
            ? data.profile.displayName.trim()
            : ''
        const email =
          typeof data.user?.email === 'string' ? data.user.email.trim() : ''
        const next = display !== '' ? display : email !== '' ? email : null
        if (next !== accountName) {
          accountName = next
          onChange()
        }
      },
    )
    .catch(() => {
      if (accountAskedFor === token) accountAskedFor = ''
    })
}

/** Lists the songs in Drive, for a guest signed in to the app here. Asks once,
 * and again only after it failed. */
export function askDrive(): void {
  refreshAccount()
  if (driveIs !== 'unasked' && driveIs !== 'failed') return
  if (phone.api === '' || !isSignedIn()) return
  const token = readAuthToken()
  driveIs = 'asking'
  onChange()
  loadReader()
    .then((module) =>
      Promise.all([
        module.drive(phone.api),
        typeof module.drivePlaylists === 'function'
          ? module.drivePlaylists(phone.api).catch(() => null)
          : Promise.resolve(null),
      ]),
    )
    .then(([found, foundLists]) => {
      if (readAuthToken() !== token || invalidAuthToken) return
      inDrive = found ?? []
      driveLists = foundLists ?? []
      driveIs = found === null ? 'none' : 'listed'
    })
    .catch(() => {
      if (readAuthToken() !== token || invalidAuthToken) return
      driveIs = 'failed'
    })
    .then(() => {
      if (readAuthToken() === token) onChange()
    })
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
      return loadReader().then(
        (module): Promise<[LibrarySong[], LibraryPlaylist[]]> =>
          Promise.all([
            module.library(),
            typeof module.libraryPlaylists === 'function'
              ? module.libraryPlaylists().catch(() => [] as LibraryPlaylist[])
              : Promise.resolve([] as LibraryPlaylist[]),
          ]),
      )
    })
    .then((found) => {
      if (found === undefined) return
      const [localSongs, localPlaylists] = found
      if (localSongs.length === 0 && localPlaylists.length === 0) return
      library = localSongs
      libraryLists = localPlaylists
      onChange()
    })
    .catch(() => undefined)
}

/** Collects the next STAGING_WINDOW uncached songs owned by this phone. */
function upcomingWindow(): PublicItem[] {
  if (phone.party === null) return []
  const all =
    phone.party.current === null
      ? phone.party.queue
      : [phone.party.current].concat(phone.party.queue)
  const wanted: PublicItem[] = []
  for (let i = 0; i < all.length && wanted.length < STAGING_WINDOW; i += 1) {
    const each = all[i]
    if (
      isUploader(each) &&
      each.media.kind === 'phone' &&
      each.arrival !== 'here' &&
      lost.indexOf(each.media.id) === -1
    ) {
      wanted.push(each)
    }
  }
  return wanted
}

function pruneKeepIds(windowItems: readonly PublicItem[]): string[] {
  const keepIds = windowItems.map((each) => each.media.id)
  if (phone.party === null) return keepIds
  const allQueued =
    phone.party.current === null
      ? phone.party.queue
      : [phone.party.current].concat(phone.party.queue)
  // Preserve manually picked .mpsong files that cannot be reloaded from library/Drive.
  for (let i = 0; i < allQueued.length; i += 1) {
    const each = allQueued[i]
    if (
      isUploader(each) &&
      each.media.kind === 'phone' &&
      each.arrival !== 'here' &&
      !hasLibrarySource(each.media.id)
    ) {
      keepIds.push(each.media.id)
    }
  }
  return keepIds
}

/** Keeps the next STAGING_WINDOW songs staged on this phone (sliding window),
 * automatically pulling from local library or Google Drive as the queue moves. */
export function bringBack(): void {
  if (taking !== null || phone.party === null) return
  const windowItems = upcomingWindow()
  if (songs !== null && typeof songs.prune === 'function') {
    songs.prune(pruneKeepIds(windowItems))
  }
  const next = windowItems.find((each) => !hasSong(each.media.id))
  if (next === undefined) return
  const songId = next.media.id
  if (!hasLibrarySource(songId)) {
    // Not on this phone yet: it may live in Google Drive.
    if (driveIs === 'unasked') askDrive()
    return
  }
  void takeSong(songId).then((opened) => {
    if (typeof opened === 'string') lost.push(songId)
    else phone.send({ t: 'have', songIds: mySongIds() })
    onChange()
    bringBack()
  })
}

/** 0..1 active send or staging progress for a queue row's hairline bar, or null. */
export function transferProgress(item: PublicItem): number | null {
  if (item.arrival === 'here' || !isUploader(item)) return null
  const trip = trips[item.id]
  if (trip !== undefined && trip.state === 'sending') return trip.ratio
  const ready = readiness(item.media.id)
  return ready === null ? null : ready
}

/** Quiet 1-line sliding-window summary shown under Up next while playlist songs stage ahead. */
export function slidingWindowSummary(): string {
  if (phone.party === null) return ''
  const mineWaiting = phone.party.queue.filter(
    (each) =>
      isUploader(each) &&
      each.media.kind === 'phone' &&
      each.arrival !== 'here',
  )
  if (mineWaiting.length < 2) return ''
  const ahead = Math.min(STAGING_WINDOW, mineWaiting.length)
  return `Sending ${ahead} songs ahead to the TV as the queue moves.`
}

/** The songs this page can send, for the room. */
export function mySongIds(): string[] {
  return songs === null ? [] : songs.songIds()
}

export function hasSong(songId: string): boolean {
  return mySongIds().indexOf(songId) !== -1
}

const onItsWay = (line: string): SongNews => ({
  line,
  help: '',
  isTrouble: false,
})

/** Where a song of mine is, or null once the TV has it. */
export function tripNews(item: PublicItem): SongNews | null {
  if (item.arrival === 'here' || item.arrival === 'refused') return null
  const trip = trips[item.id]
  const ready = readiness(item.media.id)
  if (ready !== null)
    return onItsWay(`Getting it ready, ${Math.round(ready * 100)}%`)
  if (item.arrival === 'missing') {
    if (hasLibrarySource(item.media.id) && lost.indexOf(item.media.id) === -1) {
      return onItsWay('Queued ahead')
    }
    return onItsWay('No longer open on this phone')
  }
  if (trip === undefined || !isTvOn()) return onItsWay('Waiting for the TV')
  if (trip.state === 'full')
    return onItsWay('The TV is full. It takes this song once there’s room.')
  // No network is to blame.
  if (hidesTvPage() && !isMoving(item)) return onItsWay('Waiting for the TV')
  if (trip.state === 'sending')
    return onItsWay(`Sending to the TV, ${Math.round(trip.ratio * 100)}%`)
  const [line, help] = TROUBLE_TEXT[trip.trouble]
  return { line, help, isTrouble: true }
}

/** Without a TV in the party, nothing is wrong with this phone. */
function isTvOn(): boolean {
  return phone.party !== null && phone.party.tvOnline
}

function isStranded(item: PublicItem): boolean {
  return tripNews(item)?.isTrouble === true
}

/** The TV shows something else, or can't get a song of this phone's. Then the
 * page doesn't say "Connected". */
export function isCutOff(): boolean {
  const { party } = phone
  if (party === null) return false
  return party.tvBehind || party.queue.filter(isUploader).some(isStranded)
}

export function retry(itemId: string): void {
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
  const queue = phone.party === null ? [] : phone.party.queue
  const waiting = queue.filter(
    (item) =>
      item.arrival === 'coming' && hasSong(item.media.id) && !isMoving(item),
  )
  waiting.forEach((item) => retry(item.id))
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
  phone.isApart = relay !== null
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
  const refreshOnReturn = (): void => {
    if (document.visibilityState !== 'visible') return
    const signed = isSignedIn()
    refreshAccount()
    if (signed && driveIs === 'unasked') askDrive()
    else onChange()
    const queue = phone.party === null ? [] : phone.party.queue
    queue.filter(isStranded).forEach((item) => retry(item.id))
  }
  // A page in the background can't send; back in front, retry and check sign-in.
  document.addEventListener('visibilitychange', refreshOnReturn)
  window.addEventListener('focus', refreshOnReturn)
}
