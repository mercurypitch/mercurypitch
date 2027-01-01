// ============================================================
// Delete account: cancel Mercury Pitch Cloud first
// ============================================================
//
// Deleting an account does not cancel a subscription the store bills: Apple
// or Google keeps billing until the singer cancels it with them. The web's
// delete-account page says so (delete-account.html), and this says it in the
// same words on the Delete account screen, above the button. Everyone in a
// build with Cloud reads it: the title already says who it is for, so nobody
// is asked first. The line names both stores on either phone, as the web
// does, because the subscription goes with the account and may be the other
// store's.
//
// Manage subscription is the row Settings' Mercury Pitch Cloud group has,
// offered to the same singers and opened the same way (cloud-manage.ts). How
// the subscription stands is what the server last said, and Settings, which
// pushes this screen, asks as it opens (CloudGroup.tsx).
//
// Stage 2. DeleteAccountScreen reaches it through a plain conditional on
// KARAOKE_IMPORT, which a build without Cloud folds away with all this
// imports. The words are read here for that reason, from
// cloud-group.cloud.messages.ts, not in account-copy.ts, which every build
// carries.

import type { JSX } from 'solid-js'
import { createSignal, onCleanup, Show } from 'solid-js'
import { createUntilFirstTap, phonePays, } from '@/features/karaoke-room/phone-plan'
import { CardIcon, ExternalIcon } from '../icons'
import { CLOUD_GROUP } from './cloud-group.cloud.messages'
import type { GroupNote, ManagePage } from './cloud-manage'
import { managePage, openManagePage } from './cloud-manage'
import { GroupStatus } from './GroupStatus'
import { SettingsGroup, SettingsRow } from './SettingsList'

/** The web page's words (delete-account.html, its first section). */
export const DELETE_ACCOUNT_CLOUD = {
  get title(): string {
    return CLOUD_GROUP.deleteTitle
  },
  get label(): string {
    return CLOUD_GROUP.deleteLabel
  },
  get sub(): string {
    return CLOUD_GROUP.deleteLine
  },
}

export function DeleteAccountCloud(): JSX.Element {
  const [note, setNote] = createSignal<GroupNote | null>(null)
  const [opening, setOpening] = createSignal(false)
  /** Held from the first tap: no row comes up under the finger. */
  const paid = createUntilFirstTap(phonePays, () => true)
  let live = true
  onCleanup(() => {
    live = false
  })

  const openManage = async (open: ManagePage): Promise<void> => {
    setNote(null)
    setOpening(true)
    const said = await openManagePage(open)
    setOpening(false)
    if (live && said !== null) setNote(said)
  }

  return (
    <>
      <SettingsGroup id="delete-cloud" title={DELETE_ACCOUNT_CLOUD.title}>
        <SettingsRow
          id="delete-cloud-billing"
          icon={<CardIcon />}
          label={DELETE_ACCOUNT_CLOUD.label}
          sub={DELETE_ACCOUNT_CLOUD.sub}
        />
        <Show when={managePage(paid())}>
          {(open) => (
            <SettingsRow
              id="delete-cloud-manage"
              icon={<ExternalIcon />}
              label={CLOUD_GROUP.manage}
              busy={opening()}
              onPress={() => {
                if (!opening()) void openManage(open())
              }}
            />
          )}
        </Show>
      </SettingsGroup>
      <Show when={note()}>
        {(said) => <GroupStatus>{said().read()}</GroupStatus>}
      </Show>
    </>
  )
}
