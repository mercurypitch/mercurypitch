// ============================================================
// Party stage settings — original singer, theme, layout and video lyrics
// ============================================================
//
// Host and TV controls that shape how the room looks and sounds across songs.

import { isPartyThemeId } from '../../party-shared/src/themes'
import { ORIGINAL_AT_FIRST, originalId, originalLevel } from './original'
import type { Actor, Outcome, PartyState } from './party-core'
import { isHostLike } from './party-core'
import { readStageLayout } from './stage-layout'
import type { VideoLyricsAsk } from './video-lyrics'
import { changeVideoLyrics } from './video-lyrics'

const OK: Outcome = { ok: true }

/** The original singer on or off, and how loud. It holds for the songs after
 * this one too, so it is up to whoever runs the party. */
export function setOriginal(
  state: PartyState,
  actor: Actor,
  asked: { on?: unknown; level?: unknown; id?: unknown },
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  const before = state.original ?? ORIGINAL_AT_FIRST
  const id =
    actor.kind === 'tv'
      ? (originalId(asked.id) ?? originalId(state.original?.id))
      : originalId(state.original?.id)
  state.original = {
    on: typeof asked.on === 'boolean' ? asked.on : before.on,
    level: originalLevel(asked.level) ?? before.level,
    ...(id === undefined ? {} : { id }),
  }
  return OK
}

/** Host or TV: switch the shared 4-theme stage palette for TV and phones. */
export function setTheme(
  state: PartyState,
  actor: Actor,
  theme: unknown,
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  if (!isPartyThemeId(theme)) return { ok: false, error: 'bad_message' }
  state.theme = theme
  return OK
}

/** Which TV layout our songs use: for the whole party, or just the song on
 * stage (cleared automatically when the next song starts). */
export function setLayout(
  state: PartyState,
  actor: Actor,
  asked: { layout?: unknown; scope?: unknown; itemId?: string },
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  const next = readStageLayout(asked.layout)
  const party = readStageLayout(state.layout?.party)
  if (asked.scope === 'song') {
    if (state.current === null) return OK
    if (
      asked.itemId !== undefined &&
      asked.itemId !== '' &&
      state.current.id !== asked.itemId
    ) {
      return OK
    }
    state.layout = next === party ? { party } : { party, song: next }
    return OK
  }
  const song = state.layout?.song
  state.layout =
    song !== undefined && song !== next
      ? { party: next, song }
      : { party: next }
  return OK
}

export function setVideoLyrics(
  state: PartyState,
  actor: Actor,
  asked: VideoLyricsAsk & { itemId?: string },
): Outcome {
  if (!isHostLike(state, actor)) return { ok: false, error: 'not_allowed' }
  if (asked.scope === 'song') {
    const current = state.current
    if (current?.media.kind !== 'youtube') return OK
    if (
      asked.itemId !== undefined &&
      asked.itemId !== '' &&
      current.id !== asked.itemId
    ) {
      return OK
    }
  }
  state.videoLyrics = changeVideoLyrics(state.videoLyrics, asked)
  return OK
}
