// ============================================================
// Party TV log — what a TV says about itself, only with ?debug=1
// ============================================================
//
// A TV browser has no console to read, so the TV sends its log to the room,
// which prints it in the server log and shows it on the hosts' phones. So no
// line says which song it is.
//
// Tests: tv-log.test.ts.

import type { ClientMessage, PublicItem } from '../src/protocol'
import { heapLine } from './tv-device'
import type { StagePlayer } from './tv-player'

/** How often the player says how it goes, where that changed. */
const EVERY_MS = 2000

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
  let last = ''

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
      last = ''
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
