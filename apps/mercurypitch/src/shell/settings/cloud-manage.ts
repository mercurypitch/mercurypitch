// ============================================================
// Manage subscription: the store's own page, and who is offered it
// ============================================================
//
// Two screens have the row: Settings' Mercury Pitch Cloud group
// (CloudGroup.tsx) and the Delete account screen (DeleteAccountCloud.tsx).
// Who is offered it, how it opens and what is said when it does not are here
// once, and its name is one message (`manage` in
// cloud-group.cloud.messages.ts), so the two cannot come apart. The page is the
// store's, opened through the shell (karaoke-subscription.ts, `manage`),
// which answers only where the store has a page: without one there is no
// row to draw.
//
// Stage 2. Only screens behind a plain conditional on KARAOKE_IMPORT import
// this, so a build without Cloud folds it away with them.

import { karaokeSongs } from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { nativeShellApi } from '@/stores/native-shell-store'
import { CLOUD_GROUP } from './cloud-group.cloud.messages'

/**
 * A line under a group, kept as what reads it: it follows the app's language
 * while it is up, and a Solid setter handed a bare function would call it.
 */
export interface GroupNote {
  readonly read: () => string
}

/** Said under the row's group when the store's page did not open. */
const MANAGE_FAILED: GroupNote = { read: () => CLOUD_GROUP.manageFailed }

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
export async function openManagePage(
  open: ManagePage,
): Promise<GroupNote | null> {
  const outcome = await open().catch(() => 'failed' as const)
  return outcome === 'failed' ? MANAGE_FAILED : null
}
