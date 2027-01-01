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
import { askPhonePlan, createUntilFirstTap, phonePays, } from '@/features/karaoke-room/phone-plan'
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
  /** Times this was come back to, from the background or the store's page. */
  const [returns, setReturns] = createSignal(0)
  const returned = (): void => {
    setReturns((times) => times + 1)
    void askPhonePlan()
    void askAgain()
  }
  const back = (): void => {
    if (document.visibilityState === 'visible') returned()
  }

  onMount(() => {
    void askPhonePlan()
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

  /** The phone's store account pays: held from the first tap, so an answer
   *  that comes late moves no row under the finger, and read anew for
   *  whoever signs in and each time this is come back to. */
  const paid = createUntilFirstTap(phonePays, () => `${whose()} ${returns()}`)
  /** And nobody on this phone has it here. */
  const onPhone = (): boolean => paid() && !karaokeSongs().subscribed

  /** Nobody to name, and somebody to expect: signed out of an account, or a
   *  phone whose store account pays, with nothing on its way here. */
  const signInDue = (): boolean => {
    authVersion()
    return needsSignIn() || (onPhone() && !accountHeld() && !songsOnTheWay())
  }

  /** The first row with nobody signed in. */
  const signInRow = (): { label: string; sub: string } => {
    if (planSignedOut()) {
      return { label: CLOUD_GROUP.onAccount, sub: CLOUD_GROUP.onAccountLine }
    }
    return onPhone()
      ? { label: CLOUD_GROUP.onPhone, sub: CLOUD_GROUP.onAccountLine }
      : { label: CLOUD_GROUP.signedOut, sub: CLOUD_GROUP.signedOutLine }
  }
  /** Songs left. Nobody signed in on a phone that pays is not told "None
   *  left" of an identity of the phone's own: the songs are the account's. */
  const songsRow = (): ReturnType<typeof songsOptionRow> => {
    const songs = karaokeSongs()
    if (onPhone() && !accountHeld() && songs.left === 0) return null
    return songsOptionRow(songs)
  }
  /** The same for an account, or with nobody to expect. */
  const standsRow = (): { label: string; sub?: string } => {
    if (onPhone()) {
      return {
        label: CLOUD_GROUP.onPhone,
        // Our server has to have said so, with nothing on its way here.
        sub:
          songsHeard() && !songsOnTheWay()
            ? CLOUD_GROUP.onPhoneWithout
            : undefined,
      }
    }
    const songs = karaokeSongs()
    return {
      label: subscriptionStatusLine(songs, planDate(), songsHeard()),
      sub: songs.subscribed
        ? KARAOKE_SONGS.perMonth(songs.perPeriod)
        : undefined,
    }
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
    const said = await openManagePage(open, () => {
      if (live) returned()
    })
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
          when={signInDue()}
          fallback={
            <SettingsRow
              id="cloud-status"
              icon={<CardIcon />}
              label={standsRow().label}
              sub={standsRow().sub}
            />
          }
        >
          <SettingsRow
            id="cloud-status"
            icon={<CardIcon />}
            label={signInRow().label}
            sub={signInRow().sub}
            onPress={openSignIn}
          />
        </Show>
        <Show when={songsRow()}>
          {(songs) => (
            <SettingsRow
              id="cloud-songs-left"
              icon={<NoteGlyphIcon />}
              label={songs().label}
              value={songs().value}
            />
          )}
        </Show>
        <Show when={!karaokeSongs().subscribed && !planSignedOut() && !paid()}>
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
        <Show when={managePage(paid())}>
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
