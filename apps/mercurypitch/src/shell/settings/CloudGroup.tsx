// ============================================================
// Settings: Mercury Pitch Cloud, the standing row (plan S7b §5)
// ============================================================
//
// Where Settings answers for the subscription, whatever uses it: the Karaoke
// room's own songs, and the premium exercises that ride the same one (owner,
// 9 Oct). How it stands, the songs left, "See the plan" for a singer without
// it, Manage where the store has a page for it, and Restore purchase.
//
// The status and the songs left are what /me last said, and what the date of
// it means is the store's to say (plan-runs-out.ts). Signed out of an
// account the server names nobody: the first row says whose subscription it
// is, as it stood at the sign-out (plan-note.ts), and opens the
// sign-in. "See the plan"
// opens the same offer the Karaoke room's Import does (CloudOffer.tsx), and
// asks first, as every offer does (cloud-offer-store askBeforeOffering): a
// purchase the server has not heard of yet opens what follows a yes, never
// the offer again (S7 §3.9). Manage and Restore go to the store through the
// shell (karaoke-subscription.ts), and Restore says "not available yet"
// where the build sells nothing. Manage is the Delete account screen's row
// too, so who is offered it and how it opens are in cloud-manage.ts. A
// restore is said at once; the songs follow when the store's word reaches
// the server (awaitSubscription keeps asking for a while). On a phone signed
// out of an account it opens the sign-in sheet, and goes on after it.
//
// Stage 2. SettingsScreen reaches it through a plain conditional on
// KARAOKE_IMPORT, which a build without Cloud folds away with all this
// imports.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, on, onCleanup, onMount, Show, } from 'solid-js'
import { accountHeld, needsSignIn } from '@/db/services/auth-service'
import { authVersion } from '@/db/services/user-service'
import { CLOUD_OFFER } from '@/features/karaoke-room/cloud-offer.cloud.messages'
import { askBeforeOffering, openCloudOffer, } from '@/features/karaoke-room/cloud-offer-store'
import { awaitSubscription, CLOUD_NAME, karaokeSongs, refreshKaraokeSongs, restoreNote, songsHeard, songsOnTheWay, songsOptionRow, songsOwner, subscriptionStatusLine, } from '@/features/karaoke-room/karaoke-songs'
import { KARAOKE_SONGS } from '@/features/karaoke-room/karaoke-songs.cloud.messages'
import { planSignedOut } from '@/features/karaoke-room/plan-note'
import { askPlanDate, planDate } from '@/features/karaoke-room/plan-runs-out'
import { nativeShellApi } from '@/stores/native-shell-store'
import { CardIcon, CloudIcon, ExternalIcon, NoteGlyphIcon, RefreshIcon, } from '../icons'
import { CLOUD_GROUP } from './cloud-group.cloud.messages'
import type { GroupNote, ManagePage } from './cloud-manage'
import { managePage, openManagePage } from './cloud-manage'
import { GroupStatus } from './GroupStatus'
import { SettingsGroup, SettingsRow } from './SettingsList'
import { openSignIn, openSignInFor } from './sign-in-state'

export function CloudGroup(): JSX.Element {
  const [note, setNote] = createSignal<GroupNote | null>(null)
  /** The row waiting on the store, which can take seconds to answer. */
  const [waiting, setWaiting] = createSignal<'plan' | 'manage' | 'restore'>()
  let live = true
  onCleanup(() => {
    live = false
  })

  /** Back from the store's page, where it may have been canceled: the
   *  server's word again, then the store's on its date. */
  const askAgain = async (): Promise<void> => {
    const songs = await refreshKaraokeSongs()
    if (live && songs.subscribed) await askPlanDate()
  }
  const back = (): void => {
    if (document.visibilityState === 'visible') void askAgain()
  }

  onMount(() => {
    document.addEventListener('visibilitychange', back)
    onCleanup(() => {
      document.removeEventListener('visibilitychange', back)
    })
  })
  // As it opens, and for whoever the session is of while it is up: signed
  // in, or given the identity a restore needs. An account made of that
  // identity keeps its id. A session the server turned down leaves nobody,
  // and is not asked about again.
  const whose = createMemo(() => {
    const held = accountHeld()
    return `${songsOwner()} ${held}`
  })
  createEffect(on(whose, () => void refreshKaraokeSongs()))
  // The store's word on the date, for each month there is one to name:
  // bought or restored while this is up, too.
  const month = createMemo(() => {
    const songs = karaokeSongs()
    return songs.subscribed ? `${songsOwner()} ${songs.renewsAt}` : null
  })
  createEffect(
    on(month, (named) => {
      if (named !== null) void askPlanDate()
    }),
  )

  const signedOut = (): boolean => {
    authVersion()
    return needsSignIn()
  }

  const subscription = () => nativeShellApi()?.karaokeSubscription

  /** The offer, once the server and the store have been asked. */
  const seePlan = async (): Promise<void> => {
    setNote(null)
    if (songsOnTheWay()) {
      openCloudOffer('settings', 'subscribed')
      return
    }
    setWaiting('plan')
    const { songs, storeHolds } = await askBeforeOffering()
    setWaiting(undefined)
    if (!live) return
    if (storeHolds) openCloudOffer('settings', 'subscribed')
    else if (!songs.subscribed) openCloudOffer('settings')
  }

  const restore = async (): Promise<void> => {
    setNote(null)
    const api = subscription()
    setWaiting('restore')
    const outcome =
      api === undefined
        ? 'unavailable'
        : await api.restore().catch(() => 'failed' as const)
    setWaiting(undefined)
    if (outcome === 'sign-in') {
      // Settings left meanwhile: no sheet opens over wherever that was.
      if (!live) return
      // Signed out of an account: nobody to restore for until it is back.
      openSignInFor((end) => {
        if (end === 'signed-in' && live) void restore()
      })
      return
    }
    if (live) setNote({ read: () => restoreNote(outcome) })
    if (outcome === 'restored') {
      // The first read is the press's own, so it goes even while the API is
      // out of reach; the asks after it wait on the store's word.
      await awaitSubscription(async (asked) =>
        refreshKaraokeSongs({ identify: true, userAction: asked === 0 }),
      )
    }
  }

  const openManage = async (open: ManagePage): Promise<void> => {
    setNote(null)
    setWaiting('manage')
    const said = await openManagePage(open)
    setWaiting(undefined)
    if (!live) return
    if (said !== null) setNote(said)
    // Canceled there, over the app: it has left no visibility to hear of.
    else void askAgain()
  }

  return (
    <>
      <SettingsGroup title={CLOUD_NAME}>
        <Show
          when={signedOut()}
          fallback={
            <SettingsRow
              id="cloud-status"
              icon={<CardIcon />}
              label={subscriptionStatusLine(
                karaokeSongs(),
                planDate(),
                songsHeard(),
              )}
              sub={
                karaokeSongs().subscribed
                  ? KARAOKE_SONGS.perMonth(karaokeSongs().perPeriod)
                  : undefined
              }
            />
          }
        >
          <SettingsRow
            id="cloud-status"
            icon={<CardIcon />}
            label={
              planSignedOut() ? CLOUD_GROUP.onAccount : CLOUD_GROUP.signedOut
            }
            sub={
              planSignedOut()
                ? CLOUD_GROUP.onAccountLine
                : CLOUD_GROUP.signedOutLine
            }
            onPress={openSignIn}
          />
        </Show>
        <Show when={songsOptionRow(karaokeSongs())}>
          {(songs) => (
            <SettingsRow
              id="cloud-songs-left"
              icon={<NoteGlyphIcon />}
              label={songs().label}
              value={songs().value}
            />
          )}
        </Show>
        <Show when={!karaokeSongs().subscribed && !planSignedOut()}>
          <SettingsRow
            id="cloud-plan"
            icon={<CloudIcon />}
            label={CLOUD_GROUP.seePlan}
            sub={CLOUD_OFFER.title}
            busy={waiting() === 'plan'}
            onPress={() => {
              if (waiting() === undefined) void seePlan()
            }}
          />
        </Show>
        <Show when={managePage()}>
          {(open) => (
            <SettingsRow
              id="cloud-manage"
              icon={<ExternalIcon />}
              label={CLOUD_GROUP.manage}
              busy={waiting() === 'manage'}
              onPress={() => {
                if (waiting() === undefined) void openManage(open())
              }}
            />
          )}
        </Show>
        <SettingsRow
          id="cloud-restore"
          icon={<RefreshIcon />}
          label={CLOUD_OFFER.restorePurchase}
          busy={waiting() === 'restore'}
          onPress={() => {
            if (waiting() === undefined) void restore()
          }}
        />
      </SettingsGroup>
      <Show when={note()}>
        {(said) => <GroupStatus>{said().read()}</GroupStatus>}
      </Show>
    </>
  )
}
