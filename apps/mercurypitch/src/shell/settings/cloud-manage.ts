// ============================================================
// Manage subscription: the store's own page, and who is offered it
// ============================================================
//
// Two screens have the row: Settings' Mercury Pitch Cloud group
// (CloudGroup.tsx) and the Delete account screen (DeleteAccountCloud.tsx).
// Who is offered it, how it opens and what is said after it are here
// once, and its name is one message (`manage` in
// cloud-group.cloud.messages.ts), so the two cannot come apart. The page is the
// store's, opened through the shell (karaoke-subscription.ts, `manage`),
// which answers only where the store has a page: without one there is no
// row to draw.
//
// Stage 2. Only screens behind a plain conditional on KARAOKE_IMPORT import
// this, so a build without Cloud folds it away with them.

import { Capacitor } from '@capacitor/core'
import { karaokeSongs } from '@/features/karaoke-room/karaoke-songs'
import { planSignedOut } from '@/features/karaoke-room/plan-note'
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

/** Said under the row's group once the store's own page was asked for, which
 *  the app cannot see open or not: the way to it by hand. */
const BY_HAND: GroupNote = {
  read: () =>
    CLOUD_GROUP.managePath(
      Capacitor.getPlatform() === 'ios' ? 'appStore' : 'googlePlay',
    ),
}

/** The shell's way to the store's page. */
export type ManagePage = NonNullable<KaraokeSubscriptionApi['manage']>

/**
 * The store's page for the subscription: for a subscriber, as the server
 * last said, signed in or out, and on a phone whose store account pays
 * (`phonePays`, held by the screen from its first tap: phone-plan.ts), where
 * the store has a page. Undefined otherwise, and the row is not drawn.
 */
export function managePage(phonePays: boolean): ManagePage | undefined {
  const api = nativeShellApi()?.karaokeSubscription
  return karaokeSongs().subscribed || planSignedOut() || phonePays
    ? api?.manage
    : undefined
}

/** Open it: the line to say unless it opened over the app, or null.
 *  `closed`: one that did has closed again, after the answer. */
export async function openManagePage(
  open: ManagePage,
  closed?: () => void,
): Promise<GroupNote | null> {
  const outcome = await open(closed).catch(() => 'failed' as const)
  return outcome === 'opened' ? null : BY_HAND
}
