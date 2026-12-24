// ============================================================
// Party phone key — a singer's own song, higher or lower
// ============================================================
//
// The phone works the song out in the key its singer tapped (stage/
// song-in-key.ts), then tells the room, which has the TV fetch it. Until the
// TV has it, the song stays as it was: nobody loses their turn over a key.

import type { ClientMessage, PhoneSongInfo, PublicItem, PublicState, } from '../src/protocol'
import { sameMedia } from '../src/protocol'
import { inKey, keyOf, MAX_KEY } from '../src/song-key'

/** The singer has stopped tapping after this long. */
const SETTLED_MS = 700

interface KeyEvents {
  send(message: ClientMessage): boolean
  /** The songs this page can send. */
  songIds(): string[]
  /** Works out a song in another key, or says in words why it can't. `stop`
   * says when nobody wants it any more. */
  workOut(
    songId: string,
    tell: (ratio: number) => void,
    stop: AbortSignal,
  ): Promise<PhoneSongInfo | string>
  onChange(): void
}

export interface Keys {
  /** The key to show: the one they want, or the one it is in. */
  keyFor(item: PublicItem): number
  /** One tap on higher (1) or lower (-1). */
  tap(item: PublicItem, by: number): void
  /** What is being done about it, or went wrong. '' for nothing. */
  line(item: PublicItem): string
  follow(party: PublicState): void
  /** Back in the party: the room may have missed what was said last. */
  sayAgain(): void
}

interface Wish {
  key: number
  /** When it is no longer about to change. */
  settledAt: number
  ratio: number
  /** It is ready, and the room was told, or couldn't be. */
  told: 'no' | 'unheard' | 'yes'
  problem: string
}

/** The song as its singer wants it, as far as the room knows. */
const latest = (item: PublicItem) =>
  item.next === undefined
    ? item.media
    : ({ kind: 'phone', id: item.next.id } as const)

export function createKeys(events: KeyEvents): Keys {
  let party: PublicState | null = null
  const wishes: Record<string, Wish | undefined> = {}
  /** The wish the phone is working on. */
  let working: { itemId: string; wish: Wish; stop: AbortController } | null =
    null
  let timer = 0

  /** The song on stage first, then those that wait. */
  function items(): PublicItem[] {
    if (party === null) return []
    return (party.current === null ? [] : [party.current]).concat(party.queue)
  }

  function tellRoom(item: PublicItem, wish: Wish): void {
    const song = inKey(item.media, wish.key)
    const isHeard =
      (song.kind !== 'phone' ||
        events.send({ t: 'have', songIds: events.songIds() })) &&
      events.send({ t: 'key', itemId: item.id, key: wish.key })
    wish.told = isHeard ? 'yes' : 'unheard'
    wish.ratio = 1
  }

  /** What the phone works on is no use once they tapped on, or took the song
   * out. */
  function dropStale(): void {
    if (working !== null && wishes[working.itemId] !== working.wish)
      working.stop.abort()
  }

  /** Gets the next wish done that nobody taps on any more. */
  function takeNext(): void {
    let wait = Infinity
    for (const item of items()) {
      const wish = wishes[item.id]
      if (wish === undefined || wish.told !== 'no' || wish.problem !== '')
        continue
      const left = wish.settledAt - Date.now()
      if (left > 0) {
        wait = Math.min(wait, left)
        continue
      }
      const song = inKey(item.media, wish.key)
      if (sameMedia(song, latest(item))) delete wishes[item.id]
      else if (
        song.kind !== 'phone' ||
        events.songIds().indexOf(song.id) !== -1
      )
        tellRoom(item, wish)
      else {
        workOut(song.id, item.id, wish)
        return
      }
    }
    if (wait !== Infinity) timer = window.setTimeout(work, wait)
  }

  function work(): void {
    window.clearTimeout(timer)
    if (working === null) takeNext()
    events.onChange()
  }

  function workOut(songId: string, itemId: string, wish: Wish): void {
    const stop = new AbortController()
    working = { itemId, wish, stop }
    void events
      .workOut(
        songId,
        (ratio) => {
          wish.ratio = ratio
          events.onChange()
        },
        stop.signal,
      )
      .then((result) => {
        working = null
        if (typeof result === 'string') wish.problem = result
        work()
      })
  }

  return {
    keyFor(item) {
      const wish = wishes[item.id]
      return wish === undefined || wish.problem !== ''
        ? keyOf(latest(item))
        : wish.key
    },
    tap(item, by) {
      const now = this.keyFor(item)
      const key = Math.max(-MAX_KEY, Math.min(MAX_KEY, now + by))
      if (key === now) return
      wishes[item.id] = {
        key,
        settledAt: Date.now() + SETTLED_MS,
        ratio: 0,
        told: 'no',
        problem: '',
      }
      dropStale()
      work()
    },
    line(item) {
      const wish = wishes[item.id]
      if (wish === undefined) return ''
      return wish.problem === ''
        ? `Changing the key, ${Math.round(wish.ratio * 100)}%`
        : wish.problem
    },
    follow(now) {
      party = now
      const live = items()
      for (const id of Object.keys(wishes)) {
        const item = live.filter((each) => each.id === id)[0]
        const wish = wishes[id]
        if (item === undefined) delete wishes[id]
        else if (wish?.told === 'unheard') tellRoom(item, wish)
        else if (wish?.told === 'yes' && keyOf(latest(item)) === wish.key)
          delete wishes[id]
      }
      dropStale()
    },
    sayAgain() {
      items().forEach((item) => {
        const wish = wishes[item.id]
        if (wish !== undefined && wish.told !== 'no') tellRoom(item, wish)
      })
    },
  }
}
