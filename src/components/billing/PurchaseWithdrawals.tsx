// ============================================================
// PurchaseWithdrawals — "Withdraw from contract here" in Settings › Credits
// ============================================================
//
// The withdrawal function EU law asks of an online seller (CRD Art. 11a):
// each credit pack that can still be cancelled, with a link to cancel it;
// the form names the buyer, the purchase and where the confirmation goes;
// "Confirm withdrawal" sends the statement
// (workers/db-worker/src/withdrawal.ts), and the panel says it arrived,
// whatever the refund then does. It says the confirmation email went only
// once it has, and the refund went back only once Stripe finished it. A
// pack keeps the terms its own checkout
// recorded, so the panel asks whatever WITHDRAWAL_MODE says now, and shows
// only while there is something to show, at the top of the Credits tab,
// where the purchase mail sends the buyer.
//
// The labels are the ones the law and the lawyer's draft use, from
// withdrawal-wording.ts.

import type { Component } from 'solid-js'
import { createMemo, createResource, createSignal, For, Show } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import type { CancellablePack, WithdrawalStatement, } from '@/db/services/billing-service'
import { fetchWithdrawals, submitWithdrawal, } from '@/db/services/billing-service'
import { formatPrice } from '@/lib/price-format'
import { balanceVersion, refreshBalance } from '@/stores/billing-store'
import { CONFIRM_WITHDRAWAL_LABEL, WITHDRAW_LINK_LABEL, WITHDRAWAL_RECEIVED, } from '../../../workers/db-worker/src/withdrawal-wording'
import { dayThatEnds, longDay } from './billing-days'
import { billingFailureLine } from './billing-refusals'
import { PURCHASE_WITHDRAWALS } from './purchase-withdrawals.messages'
import styles from './PurchaseWithdrawals.module.css'

/** How a sentence names the refund of a pack. */
type RefundCase = Parameters<typeof PURCHASE_WITHDRAWALS.willRefund>[0]

/** How a sentence says where a refund stands. */
type RefundStage = Parameters<typeof PURCHASE_WITHDRAWALS.refund>[0]

/** What cancelling the pack refunds. A pack with no consent on record
 *  refunds its price, less any refund made of it already: "the whole
 *  price" only when nothing was. */
function refundCase({ basis, refund }: CancellablePack): RefundCase {
  if (basis !== 'full') return refund === null ? 'unused' : 'sum'
  // An older db-worker sends no price to measure the refund against.
  if (refund === null || refund.priceMinor === undefined) return 'price'
  return refund.amountMinor === refund.priceMinor ? 'whole' : 'rest'
}

/** The sum of it, or nothing where the worker does not know it. */
const refundSum = ({ refund }: CancellablePack): string =>
  refund === null ? '' : formatPrice(refund.amountMinor, refund.currency)

/** "126 of 140 credits unused. Refund €18.00, until 23 October 2026." */
function packLine(pack: CancellablePack): string {
  const left = PURCHASE_WITHDRAWALS.unused(pack.unusedCredits, {
    paid: pack.paidCredits,
  })
  const refund = PURCHASE_WITHDRAWALS.refundUntil(refundCase(pack), {
    money: refundSum(pack),
    day: dayThatEnds(longDay(pack.deadline)),
  })
  return `${left} ${refund}`
}

/** What leaves the balance with the pack, or null when nothing is left. */
function creditsTaken(pack: CancellablePack): string | null {
  const { unusedCredits, bonusCredits } = pack
  const unused =
    unusedCredits === 0 ? null : PURCHASE_WITHDRAWALS.takenUnused(unusedCredits)
  const bonus =
    bonusCredits > 0 ? PURCHASE_WITHDRAWALS.takenBonus(bonusCredits) : null
  if (unused === null || bonus === null) return unused ?? bonus
  return PURCHASE_WITHDRAWALS.takenBoth({ unused, bonus })
}

/** What confirming does, said before the button. */
function consequence(pack: CancellablePack): string {
  const taken = creditsTaken(pack)
  const money = refundSum(pack)
  return taken === null
    ? PURCHASE_WITHDRAWALS.willRefund(refundCase(pack), { money })
    : PURCHASE_WITHDRAWALS.willTake(refundCase(pack), { taken, money })
}

/** Whether the confirmation email went. Only a sent one is called sent,
 *  and only one still being tried promises another try. */
function confirmationState({ mailStatus, email }: WithdrawalStatement): string {
  switch (mailStatus) {
    case 'sent':
      return PURCHASE_WITHDRAWALS.mail('sent', { email })
    case 'refused':
    case 'gave-up':
      return PURCHASE_WITHDRAWALS.mail('failed', { email })
    default:
      return PURCHASE_WITHDRAWALS.mail('waiting', { email })
  }
}

/** How far the refund of a statement is, and whether its sum is known. */
function refundStage(statement: WithdrawalStatement): RefundStage {
  const { basis, refundMinor, refundStatus, stripeRefundStatus } = statement
  if (refundStatus === 'none') return 'none'
  const known = refundMinor !== null
  // A refund of the whole price leaves out what an earlier refund gave back
  // already, so a sentence that does not know the sum says so.
  const full = basis === 'full'
  if (refundStatus !== 'refunded') {
    if (known) return 'owed'
    return full ? 'owedPrice' : 'owedUnused'
  }
  // Stripe has the refund; only once it succeeded has the money gone.
  if (stripeRefundStatus === 'succeeded') return known ? 'done' : 'doneUnnamed'
  if (known) return 'started'
  return full ? 'startedPrice' : 'startedUnused'
}

/** Where the refund of a statement stands. */
function refundState(statement: WithdrawalStatement): string {
  const { refundMinor, currency } = statement
  const money = refundMinor === null ? '' : formatPrice(refundMinor, currency)
  return PURCHASE_WITHDRAWALS.refund(refundStage(statement), { money })
}

export const PurchaseWithdrawals: Component = () => {
  const [data, { refetch }] = createResource(
    () => (accountHeld() ? balanceVersion() + 1 : false),
    () => fetchWithdrawals(),
  )
  const loaded = () =>
    !data.loading && data.error == null ? (data() ?? null) : null
  const packs = (): CancellablePack[] => loaded()?.packs ?? []
  const statements = (): WithdrawalStatement[] => loaded()?.statements ?? []

  const [chosen, setChosen] = createSignal<string | null>(null)
  const [name, setName] = createSignal('')
  const [email, setEmail] = createSignal('')
  const [busy, setBusy] = createSignal(false)
  // What the last try ended in, put into words where it is drawn.
  const [failure, setFailure] = createSignal<{ error: unknown } | null>(null)
  const [received, setReceived] = createSignal<WithdrawalStatement | null>(null)

  const chosenPack = createMemo(
    () => packs().find((pack) => pack.purchaseId === chosen()) ?? null,
  )

  function open(pack: CancellablePack): void {
    setChosen(pack.purchaseId)
    setEmail((current) => (current === '' ? (loaded()?.email ?? '') : current))
    setFailure(null)
    setReceived(null)
  }

  async function confirm(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    const pack = chosenPack()
    if (pack === null || busy()) return
    setBusy(true)
    setFailure(null)
    try {
      const answer = await submitWithdrawal({
        purchaseId: pack.purchaseId,
        name: name().trim(),
        email: email().trim(),
      })
      setReceived(answer.statement)
      setChosen(null)
      refreshBalance()
      void refetch()
    } catch (error) {
      setFailure({ error })
    } finally {
      setBusy(false)
    }
  }

  const visible = (): boolean =>
    packs().length > 0 || statements().length > 0 || received() !== null

  return (
    <Show when={visible()}>
      <section
        class={styles.card}
        aria-labelledby="withdrawals-title"
        data-testid="withdrawals"
      >
        <h4 id="withdrawals-title" class={styles.title}>
          {PURCHASE_WITHDRAWALS.title}
        </h4>

        <Show when={received()}>
          {(statement) => (
            <div
              class={styles.received}
              role="status"
              data-testid="withdrawal-received"
            >
              <p class={styles.receivedTitle}>{WITHDRAWAL_RECEIVED}</p>
              <p class={styles.text}>
                {confirmationState(statement())} {refundState(statement())}
              </p>
            </div>
          )}
        </Show>

        <Show when={packs().length > 0}>
          <p class={styles.text}>
            <Show
              when={packs().every((pack) => pack.basis === 'unused')}
              fallback={PURCHASE_WITHDRAWALS.canCancel}
            >
              {PURCHASE_WITHDRAWALS.canCancelUnused}
            </Show>
          </p>
          <ul class={styles.list}>
            <For each={packs()}>
              {(pack) => (
                <li class={styles.row} data-testid="cancellable-pack">
                  <div class={styles.rowText}>
                    <span class={styles.rowTitle}>
                      {PURCHASE_WITHDRAWALS.pack({
                        pack: pack.packLabel,
                        day: longDay(pack.purchasedAt),
                      })}
                    </span>
                    <span class={styles.rowSub}>{packLine(pack)}</span>
                  </div>
                  <button
                    type="button"
                    class={styles.link}
                    aria-expanded={chosen() === pack.purchaseId}
                    onClick={() => open(pack)}
                    data-testid="withdraw-link"
                  >
                    {WITHDRAW_LINK_LABEL}
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>

        <Show when={chosenPack()}>
          {(pack) => (
            <form
              class={styles.form}
              onSubmit={(event) => void confirm(event)}
              data-testid="withdrawal-form"
            >
              <label class={styles.field}>
                <span class={styles.label}>{PURCHASE_WITHDRAWALS.name}</span>
                <input
                  class={styles.input}
                  type="text"
                  autocomplete="name"
                  required
                  maxLength={200}
                  value={name()}
                  onInput={(e) => setName(e.currentTarget.value)}
                  data-testid="withdrawal-name"
                />
              </label>
              <label class={styles.field}>
                <span class={styles.label}>
                  {PURCHASE_WITHDRAWALS.purchase}
                </span>
                <select
                  class={styles.input}
                  value={pack().purchaseId}
                  onChange={(e) => setChosen(e.currentTarget.value)}
                  data-testid="withdrawal-purchase"
                >
                  <For each={packs()}>
                    {(option) => (
                      <option value={option.purchaseId}>
                        {PURCHASE_WITHDRAWALS.option(option.paidCredits, {
                          pack: option.packLabel,
                          day: longDay(option.purchasedAt),
                        })}
                      </option>
                    )}
                  </For>
                </select>
              </label>
              <label class={styles.field}>
                <span class={styles.label}>{PURCHASE_WITHDRAWALS.email}</span>
                <input
                  class={styles.input}
                  type="email"
                  autocomplete="email"
                  required
                  maxLength={254}
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                  data-testid="withdrawal-email"
                />
              </label>
              <p class={styles.text}>{consequence(pack())}</p>
              <Show when={failure()}>
                {(failed) => (
                  <p class={styles.error} role="alert">
                    {billingFailureLine(
                      failed().error,
                      PURCHASE_WITHDRAWALS.notSent,
                    )}
                  </p>
                )}
              </Show>
              <div class={styles.actions}>
                <button
                  type="submit"
                  class={styles.confirm}
                  disabled={busy()}
                  data-testid="confirm-withdrawal"
                >
                  {CONFIRM_WITHDRAWAL_LABEL}
                </button>
                <button
                  type="button"
                  class={styles.secondary}
                  onClick={() => setChosen(null)}
                >
                  {PURCHASE_WITHDRAWALS.keep}
                </button>
              </div>
            </form>
          )}
        </Show>

        <Show when={statements().length > 0}>
          <ul class={styles.history} aria-label={PURCHASE_WITHDRAWALS.history}>
            <For each={statements()}>
              {(statement) => (
                <li class={styles.rowSub}>
                  {PURCHASE_WITHDRAWALS.cancelled({
                    pack: statement.packLabel,
                    day: dayThatEnds(longDay(statement.submittedAt)),
                  })}{' '}
                  {refundState(statement)}
                </li>
              )}
            </For>
          </ul>
        </Show>
      </section>
    </Show>
  )
}
