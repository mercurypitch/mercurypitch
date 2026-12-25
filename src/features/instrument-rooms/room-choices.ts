// ============================================================
// Room choices: what a player set once for every song of a room
// ============================================================

import { createPersistedSignal } from '@/lib/storage'

const isFlag = (value: unknown): value is boolean => typeof value === 'boolean'

/** The letters on every white key, not on the Cs alone. */
export const [noteNames, setNoteNames] = createPersistedSignal(
  'mercurypitch.rooms.noteNames',
  false,
  { validator: isFlag },
)

/** The player's own part sounds with the others. */
export const [hearMine, setHearMine] = createPersistedSignal(
  'mercurypitch.rooms.hearMine',
  true,
  { validator: isFlag },
)
