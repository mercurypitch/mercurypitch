// ============================================================
// Manage subscription: the store's own page, and who is offered it
// ============================================================
//
// Two screens have the row: Settings' Mercury Pitch Cloud group
// (CloudGroup.tsx) and the Delete account screen (DeleteAccountCloud.tsx).
// Who is offered it, what it is called, how it opens and what is said when
// it does not are here once, so the two cannot come apart. The page is the
// store's, opened through the shell (karaoke-subscription.ts, `manage`),
// which answers only where the store has a page: without one there is no
// row to draw.
//
// Stage 2. Only screens behind a plain conditional on KARAOKE_IMPORT import
// this, so a build without Cloud folds it away with them.

import { karaokeSongs } from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { nativeShellApi } from '@/stores/native-shell-store'

/** The row's label, on either screen. */
export const MANAGE_LABEL = 'Manage subscription'

/** Said under the row's group when the store's page did not open. */
export const MANAGE_FAILED_NOTE =
  'The subscription page could not be opened. Try again in a moment.'

/** The shell's way to the store's page. */
export type ManagePage = NonNullable<KaraokeSubscriptionApi['manage']>

/**
 * The store's page for the subscription: for a subscriber, as the server
 * last said, where the store has a page. Undefined otherwise, and the row is
 * not drawn.
 */
export function managePage(): ManagePage | undefined {
  const api = nativeShellApi()?.karaokeSubscription
  return karaokeSongs().subscribed ? api?.manage : undefined
}

/** Open it: the line to say when it could not be opened, or null. */
export async function openManagePage(open: ManagePage): Promise<string | null> {
  const outcome = await open().catch(() => 'failed' as const)
  return outcome === 'failed' ? MANAGE_FAILED_NOTE : null
}
