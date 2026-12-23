// ============================================================
// UpdateRequired: "Update Mercury Pitch", over everything
// ============================================================
//
// What a build the API no longer serves shows, once the version floor's
// check has said so (update-check.ts): the Keep alert's parts on an opaque
// layer of its own, above every sheet, alert and notice, so nothing of the
// app shows behind it or takes a tap. Once a build is refused, every call it
// makes is refused too, and the notices of those failures must not land on
// the one thing the singer can act on. One way on, the store page. No close,
// no tap outside, no Escape, and Back minimizes the app
// (shell-navigation.ts). It waits while a run is playing or counting in,
// and shows as the run stops (update-block.ts).
//
// Over the crash screen too, when both could show: the crash card's Reload
// App starts the same refused build, and its Reset App Data would clear the
// settings and the history the update keeps (update-over-crash.test.ts).
//
// The link opens outside the app, as About's web pages do: Capacitor hands
// any address that is not the app's own to the system. While the listing
// has no Apple ID, the iOS screen says where to update in place of a link
// that would lead nowhere (update-link.ts).
//
// Drawn inside ShellRoot, last, so the shell's tokens reach it, reduced
// motion included.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { AppPlatform } from '@/lib/app-version'
import { deviceNoun } from '@/lib/device-noun'
import { isolateKeys } from '@/lib/keyboard-isolation'
import { useFocusTrap } from '@/lib/use-focus-trap'
import { UPDATE } from './update.messages'
import { updateBlock, updateScreenUp } from './update-block'
import { updateLinkFor } from './update-link'

export function UpdateRequired(): JSX.Element {
  let alertRef: HTMLDivElement | undefined
  useFocusTrap(() => alertRef, {
    isOpen: updateScreenUp,
    // Every key stays in the alert: a Space or an M must not reach a room
    // behind it (keyboard-isolation.ts).
    isolateKeyboard: isolateKeys,
    // The link, or the alert itself where there is none to give it to.
    initialFocus: () => alertRef?.querySelector<HTMLElement>('a') ?? alertRef,
  })

  return (
    <Show when={updateScreenUp() ? updateBlock() : null}>
      {(block) => (
        <div class="mp-update" data-testid="update-required">
          <div
            class="mp-alert mp-update__alert"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="shell-update-title"
            aria-describedby="shell-update-text"
            tabindex="-1"
            ref={alertRef}
          >
            <div class="mp-alert__body">
              <img
                class="mp-update__mark"
                src="/brand-mark.svg"
                alt=""
                width="56"
                height="56"
              />
              <div class="mp-alert__title" id="shell-update-title">
                {UPDATE.title}
              </div>
              <div class="mp-alert__text" id="shell-update-text">
                {UPDATE.text(deviceNoun(), { version: block().version })}
              </div>
            </div>
            <UpdateWay platform={block().platform} />
          </div>
        </div>
      )}
    </Show>
  )
}

interface UpdateWayProps {
  platform: AppPlatform
}

/** The way to the update: the store page's link, or where to go by hand. */
function UpdateWay(props: UpdateWayProps): JSX.Element {
  const link = () => updateLinkFor(props.platform)

  return (
    <Show
      when={link()}
      fallback={<div class="mp-update__line">{UPDATE.updateInStore}</div>}
    >
      {(found) => (
        <div class="mp-alert__actions mp-alert__actions--one">
          <a href={found().url} target="_blank" rel="noopener noreferrer">
            {UPDATE.open(found().store)}
          </a>
        </div>
      )}
    </Show>
  )
}
