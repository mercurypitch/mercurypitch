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
// imports. The words are here for that reason, not in account-copy.ts, which
// every build carries.

import type { JSX } from 'solid-js'
import { createSignal, onCleanup, Show } from 'solid-js'
import { CardIcon, ExternalIcon } from '../icons'
import type { ManagePage } from './cloud-manage'
import { MANAGE_LABEL, managePage, openManagePage } from './cloud-manage'
import { SettingsGroup, SettingsRow } from './SettingsList'

/** The web page's words (delete-account.html, its first section). */
export const DELETE_ACCOUNT_CLOUD = {
  title: 'If you subscribe to Mercury Pitch Cloud',
  label: 'Deleting your account does not cancel it',
  sub: 'Apple or Google bills it and keeps billing until you cancel it with them, so cancel it before you delete your account.',
} as const

export function DeleteAccountCloud(): JSX.Element {
  const [note, setNote] = createSignal<string | null>(null)
  let live = true
  onCleanup(() => {
    live = false
  })

  const openManage = async (open: ManagePage): Promise<void> => {
    setNote(null)
    const failed = await openManagePage(open)
    if (live && failed !== null) setNote(failed)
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
        <Show when={managePage()}>
          {(open) => (
            <SettingsRow
              id="delete-cloud-manage"
              icon={<ExternalIcon />}
              label={MANAGE_LABEL}
              onPress={() => void openManage(open())}
            />
          )}
        </Show>
      </SettingsGroup>
      <Show when={note()}>
        {(said) => (
          <p class="mp-set__caption" role="status">
            {said()}
          </p>
        )}
      </Show>
    </>
  )
}
