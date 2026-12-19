// ============================================================
// Why there is no percent here — the rulers, in two paragraphs.
// The older bench's rack says it (the store build); Merc's room's "?"
// says it too, in the same words.
// ============================================================

import type { JSX } from 'solid-js'
import { EAR_ROOM } from './ear-room.messages'

export function RulersNote(): JSX.Element {
  return (
    <>
      <p>{EAR_ROOM.rulersScore}</p>
      <p>{EAR_ROOM.rulersSeal}</p>
    </>
  )
}
