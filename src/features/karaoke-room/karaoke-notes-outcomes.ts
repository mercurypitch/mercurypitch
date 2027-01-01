// ============================================================
// What reading a song's vocal came to, as the phone keeps it
// ============================================================
//
// The Karaoke room keeps why a song has no notes where reading it again would
// come to the same (karaoke-notes-wanted.ts). The karaoke party asks the same
// of a song it sends to the TV, in a script of its own beside the app's data
// (workers/party-worker/stage/phone-library.ts). So the key, the shape and the
// reading of it stand here, with nothing of the app in reach.

/** What reads came to that reading again would not change, by song. */
export const KARAOKE_NOTES_OUTCOMES_KEY = 'mp_karaoke_notes_outcomes'

/** What a read came to that reading the same vocal again would not change. */
export type FixedNotesOutcome =
  | 'too-long'
  | 'no-vocal'
  | 'no-stream'
  | 'no-notes'

const FIXED: readonly string[] = [
  'too-long',
  'no-vocal',
  'no-stream',
  'no-notes',
]

/** A song's fixed outcome, and the vocal it was read from (`vocalKeyOf`). */
export interface KeptOutcome {
  readonly vocal: string
  readonly outcome: FixedNotesOutcome
}

export type KeptOutcomes = Readonly<Record<string, KeptOutcome>>

/**
 * The vocal a read was on, as a key: its size and length as the session
 * row keeps them. The notes come from the vocal alone, so a vocal replaced
 * (the song split again) is a new read, and the band changing is not.
 */
export function vocalKeyOf(
  vocal: { readonly size?: number; readonly duration?: number } | undefined,
): string {
  return `${vocal?.size ?? '-'}/${vocal?.duration ?? '-'}`
}

/** Nobody sings in it: there is no vocal, or not one note was heard in it. */
export const isNobodySinging = (outcome: FixedNotesOutcome | null): boolean =>
  outcome === 'no-vocal' || outcome === 'no-notes'

function isKeptOutcome(value: unknown): value is KeptOutcome {
  if (typeof value !== 'object' || value === null) return false
  const kept = value as Record<string, unknown>
  return typeof kept.vocal === 'string' && FIXED.includes(String(kept.outcome))
}

/** The outcomes kept on the phone; one that does not read as one is let go. */
export function readOutcomes(): KeptOutcomes {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(KARAOKE_NOTES_OUTCOMES_KEY) ?? '{}',
    ) as unknown
    if (typeof parsed !== 'object' || parsed === null) return {}
    return Object.fromEntries(
      Object.entries(parsed).filter(([, kept]) => isKeptOutcome(kept)),
    ) as KeptOutcomes
  } catch {
    return {}
  }
}
