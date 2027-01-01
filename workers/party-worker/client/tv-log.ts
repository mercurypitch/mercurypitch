// ============================================================
// Party TV log — what a TV says about itself, only with ?debug=1
// ============================================================
//
// A TV browser has no console to read, so the TV sends its log to the room,
// which prints it in the server log and shows it on the hosts' phones. So no
// line says which song it is. And the party goes first: what this page has to say
// for the song has to get through, so the log keeps still while there is much of
// that.
//
// Tests: tv-log.test.ts.

import type { ClientMessage, PublicItem } from '../src/protocol'
import { PARTY_LIMITS } from '../src/protocol'
import { heapLine } from './tv-device'
import type { StagePlayer } from './tv-player'

/** How often the player says how it goes, where that changed. */
const EVERY_MS = 2000
/** With so many messages sent, the log leaves the rest to the party. */
const ENOUGH = PARTY_LIMITS.maxMessages - 15

/** Counts what this page sends, as the room does. */
export function createTraffic() {
  let last: number[] = []
  return {
    add(): void {
      last = last.concat(performance.now()).slice(-ENOUGH)
    },
    isHeavy: (): boolean =>
      last.length === ENOUGH &&
      performance.now() - last[0] < PARTY_LIMITS.messageWindowMs,
  }
}

type Described = Pick<StagePlayer, 'describe'>

export interface TvLog {
  say(line: string): void
  /** This player has a song now. */
  watch(item: PublicItem, player: Described): void
  /** The song leaves the stage. */
  rest(): void
}

export function createTvLog(
  isOn: boolean,
  send: (message: ClientMessage) => void,
): TvLog {
  let watched: Described | null = null
  let timer = 0

  function say(line: string): void {
    if (isOn) send({ t: 'log', text: line })
  }

  const lineOf = (player: Described): string => player.describe() + heapLine()

  if (isOn) {
    window.addEventListener('error', (event) => {
      say(`page error: ${event.message} (${event.filename}:${event.lineno})`)
    })
    window.addEventListener('unhandledrejection', (event) => {
      say(`unhandled rejection: ${String(event.reason)}`)
    })
  }

  return {
    say,
    watch(item, player) {
      if (!isOn) return
      say(`load ${item.id}, ${item.media.kind}`)
      watched = player
      let last = ''
      timer = window.setInterval(() => {
        const line = lineOf(player)
        if (line === last) return
        last = line
        say(line)
      }, EVERY_MS)
    },
    rest() {
      if (watched === null) return
      say(`unload | ${lineOf(watched)}`)
      watched = null
      window.clearInterval(timer)
    },
  }
}
