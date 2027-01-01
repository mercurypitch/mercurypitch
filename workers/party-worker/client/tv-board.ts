// ============================================================
// Party TV scoreboard — fetches it when it comes up first, and takes it down
// ============================================================
//
// The room says when the scoreboard stands and who is on it. What draws it is a
// script and a style sheet of its own (client/board.ts), which most evenings
// never ask for.

import type { PublicSinger, PublicState } from '../src/protocol'
import type { PartyBoard } from './board-api'
import { byId, loadScript } from './common'
import type { VoicePrint } from './voice-print'

/** A TV that is offline for a moment asks again this often. */
const RETRY_MS = 4000

type Singers = readonly PublicSinger[]

/** The party goes on, and nothing is on stage. */
const isBetweenSongs = (party: PublicState | null): party is PublicState =>
  party !== null && party.status === 'open' && party.current === null

/** Everybody on the scoreboard while it stands. */
export const boardShown = (party: PublicState | null): Singers | undefined =>
  isBetweenSongs(party) ? party.scoreboard : undefined

/** The screens between two songs. */
const BETWEEN = ['score', 'waiting', 'idle']

/** The remote can put it up: somebody sang, and nothing is on stage. A room
 * from before the scoreboard never says that anybody sang. */
export const canShowBoard = (
  party: PublicState | null,
  screen: string,
): boolean =>
  isBetweenSongs(party) &&
  (party.singers ?? 0) > 0 &&
  BETWEEN.indexOf(screen) !== -1

export interface TvBoard {
  /** Everybody who sang while the scoreboard stands, and nothing when it
   * doesn't. */
  follow(singers: Singers | undefined): void
  /** It couldn't be fetched, and is asked for again. */
  isStuck(): boolean
}

export interface TvBoardHost {
  printOf(itemId: string): VoicePrint | null
  onNote(line: string): void
  /** It got stuck, or came after all. */
  onChange(): void
}

function loadStyle(href: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.onload = () => resolve()
    link.onerror = () => {
      document.head.removeChild(link)
      reject(new Error(href))
    }
    link.href = href
    document.head.appendChild(link)
  })
}

export function createTvBoard(host: TvBoardHost): TvBoard {
  let board: PartyBoard | null = null
  let wanted: Singers | undefined
  let isLoading = false
  let hasStyle = false
  let isStuck = false
  let retry = 0

  function setStuck(now: boolean): void {
    if (isStuck === now) return
    isStuck = now
    host.onChange()
  }

  async function load(): Promise<void> {
    if (!hasStyle) await loadStyle('/party/scoreboard.css')
    hasStyle = true
    await loadScript('/party/build/scoreboard.js')
    if (window.PartyBoard === undefined) throw new Error('no scoreboard')
  }

  function draw(): void {
    if (wanted === undefined) return
    const module = window.PartyBoard
    if (module !== undefined && hasStyle) {
      if (board === null) board = module.open(byId('board'))
      board.show(wanted, host.printOf)
      return
    }
    if (isLoading || retry !== 0) return
    isLoading = true
    load()
      .then(() => {
        isLoading = false
        setStuck(false)
        draw()
      })
      .catch((error: unknown) => {
        isLoading = false
        host.onNote(`scoreboard: ${String(error)}`)
        if (wanted === undefined) return
        setStuck(true)
        retry = window.setTimeout(() => {
          retry = 0
          draw()
        }, RETRY_MS)
      })
  }

  return {
    follow(singers) {
      wanted = singers
      if (singers !== undefined) {
        draw()
        return
      }
      // Whoever puts it up again starts afresh.
      window.clearTimeout(retry)
      retry = 0
      isStuck = false
      if (board === null) return
      board.close()
      board = null
    },
    isStuck: () => isStuck,
  }
}
