// ============================================================
// Settings: Mercury Pitch Cloud, the standing row (plan S7b §5)
// ============================================================
//
// Where Settings answers for the subscription, whatever uses it: the Karaoke
// room's own songs, and the premium exercises that ride the same one (owner,
// 9 Oct). How it stands, the songs left, "See the plan" for a singer without
// it, Manage where the store has a page for it, and Restore purchase.
//
// The status and the songs left are what /me last said. "See the plan"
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
import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import { CLOUD_OFFER } from '@/features/karaoke-room/cloud-offer.cloud.messages'
import { askBeforeOffering, openCloudOffer, } from '@/features/karaoke-room/cloud-offer-store'
import { awaitSubscription, CLOUD_NAME, karaokeSongs, refreshKaraokeSongs, restoreNote, songsOnTheWay, songsOptionRow, subscriptionStatusLine, } from '@/features/karaoke-room/karaoke-songs'
import { KARAOKE_SONGS } from '@/features/karaoke-room/karaoke-songs.cloud.messages'
import { nativeShellApi } from '@/stores/native-shell-store'
import { CardIcon, CloudIcon, ExternalIcon, NoteGlyphIcon, RefreshIcon, } from '../icons'
import { CLOUD_GROUP } from './cloud-group.cloud.messages'
import type { GroupNote, ManagePage } from './cloud-manage'
import { managePage, openManagePage } from './cloud-manage'
import { SettingsGroup, SettingsRow } from './SettingsList'
import { openSignInFor } from './sign-in-state'

export function CloudGroup(): JSX.Element {
  const [note, setNote] = createSignal<GroupNote | null>(null)
  const [asking, setAsking] = createSignal(false)
  let live = true
  onCleanup(() => {
    live = false
  })

  onMount(() => {
    void refreshKaraokeSongs()
  })

  const subscription = () => nativeShellApi()?.karaokeSubscription

  /** The offer, once the server and the store have been asked. */
  const seePlan = async (): Promise<void> => {
    setNote(null)
    if (songsOnTheWay()) {
      openCloudOffer('settings', 'subscribed')
      return
    }
    setAsking(true)
    const { songs, storeHolds } = await askBeforeOffering()
    setAsking(false)
    if (!live) return
    if (storeHolds) openCloudOffer('settings', 'subscribed')
    else if (!songs.subscribed) openCloudOffer('settings')
  }

  const restore = async (): Promise<void> => {
    setNote(null)
    const api = subscription()
    const outcome =
      api === undefined
        ? 'unavailable'
        : await api.restore().catch(() => 'failed' as const)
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
    const failed = await openManagePage(open)
    if (live && failed !== null) setNote(failed)
  }

  return (
    <>
      <SettingsGroup title={CLOUD_NAME}>
        <SettingsRow
          id="cloud-status"
          icon={<CardIcon />}
          label={subscriptionStatusLine(karaokeSongs())}
          sub={
            karaokeSongs().subscribed
              ? KARAOKE_SONGS.perMonth(karaokeSongs().perPeriod)
              : undefined
          }
        />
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
        <Show when={!karaokeSongs().subscribed}>
          <SettingsRow
            id="cloud-plan"
            icon={<CloudIcon />}
            label={CLOUD_GROUP.seePlan}
            sub={CLOUD_OFFER.title}
            onPress={() => {
              if (!asking()) void seePlan()
            }}
          />
        </Show>
        <Show when={managePage()}>
          {(open) => (
            <SettingsRow
              id="cloud-manage"
              icon={<ExternalIcon />}
              label={CLOUD_GROUP.manage}
              onPress={() => void openManage(open())}
            />
          )}
        </Show>
        <SettingsRow
          id="cloud-restore"
          icon={<RefreshIcon />}
          label={CLOUD_OFFER.restorePurchase}
          onPress={() => void restore()}
        />
      </SettingsGroup>
      <Show when={note()}>
        {(said) => (
          <p class="mp-set__caption" role="status">
            {said().read()}
          </p>
        )}
      </Show>
    </>
  )
}
