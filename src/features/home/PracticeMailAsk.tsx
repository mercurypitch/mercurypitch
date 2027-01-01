// ============================================================
// PracticeMailAsk — one-time practice-mail prompt at the top of Home
// ============================================================
//
// Asked once of every account with an address, whichever way it was made:
// Google, Apple and a passkey have no box at sign-up. Only "Yes, please" is a
// yes, and what the card says goes with it as the words it was given to. The
// × says no.

import type { Component } from 'solid-js'
import { createEffect, createSignal, Show } from 'solid-js'
import { PRACTICE_MAILS } from '@/components/account/practice-mails.messages'
import { X } from '@/components/icons'
import type { MeResponse } from '@/db/services/auth-service'
import { accountHeld, fetchMe, isRegisteredProvider, } from '@/db/services/auth-service'
import { setPracticeMailOptIn } from '@/db/services/practice-mail-service'
import { authVersion } from '@/db/services/user-service'
import { API_BASE_URL } from '@/lib/defaults'
import { failureLine } from '@/lib/no-answer-copy'
import { showNotification } from '@/stores/notifications-store'
import styles from './PracticeMailAsk.module.css'

export const PracticeMailAsk: Component = () => {
  const cloudConfigured = API_BASE_URL != null && API_BASE_URL !== ''
  const [me, setMe] = createSignal<MeResponse | null>(null)
  const [settled, setSettled] = createSignal(false)
  const [busy, setBusy] = createSignal(false)
  const [error, setError] = createSignal('')
  let generation = 0

  createEffect(() => {
    authVersion()
    const held = accountHeld()
    const currentGen = ++generation
    setSettled(false)
    setError('')
    if (!cloudConfigured || !held) {
      setMe(null)
      return
    }
    void (async () => {
      try {
        const res = await fetchMe()
        if (currentGen !== generation) return
        setMe(res)
      } catch {
        if (currentGen !== generation) return
        setMe(null)
      }
    })()
  })

  const visible = (): boolean => {
    if (settled()) return false
    const user = me()?.user
    if (user == null) return false
    if (!isRegisteredProvider(user.authProvider)) return false
    if (user.email == null || user.email === '') return false
    return (
      user.practiceMailOptIn === false && user.practiceMailPrompted === false
    )
  }

  async function answer(optIn: boolean): Promise<void> {
    if (busy()) return
    const currentGen = generation
    setBusy(true)
    setError('')
    try {
      await setPracticeMailOptIn(
        optIn
          ? {
              source: 'home',
              words: `${PRACTICE_MAILS.question} ${PRACTICE_MAILS.about}`,
            }
          : null,
      )
      if (currentGen !== generation) return
      setSettled(true)
      if (optIn) {
        showNotification(PRACTICE_MAILS.turnedOn, 'info')
      }
    } catch (err) {
      if (currentGen !== generation) return
      setError(failureLine(err))
    } finally {
      if (currentGen === generation) setBusy(false)
    }
  }

  return (
    <Show when={visible()}>
      <section
        class={styles.card}
        aria-label={PRACTICE_MAILS.title}
        data-testid="practice-mail-ask"
      >
        <div class={styles.head}>
          <p class={styles.question}>{PRACTICE_MAILS.question}</p>
          <button
            type="button"
            class={styles.close}
            aria-label={PRACTICE_MAILS.close}
            title={PRACTICE_MAILS.close}
            disabled={busy()}
            onClick={() => void answer(false)}
            data-testid="practice-mail-ask-close"
          >
            <X />
          </button>
        </div>

        <p class={styles.about}>{PRACTICE_MAILS.about}</p>

        <div class={styles.actions}>
          <button
            type="button"
            class={styles.yes}
            disabled={busy()}
            onClick={() => void answer(true)}
            data-testid="practice-mail-ask-yes"
          >
            {PRACTICE_MAILS.yes}
          </button>
          <button
            type="button"
            class={styles.no}
            disabled={busy()}
            onClick={() => void answer(false)}
            data-testid="practice-mail-ask-no"
          >
            {PRACTICE_MAILS.no}
          </button>
        </div>

        <Show when={error() !== ''}>
          <p
            class={styles.error}
            role="alert"
            data-testid="practice-mail-ask-error"
          >
            {error()}
          </p>
        </Show>
      </section>
    </Show>
  )
}
