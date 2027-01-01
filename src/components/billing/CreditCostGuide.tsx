// ============================================================
// How credits are spent — a chip that opens the cost guide
// ============================================================
//
// Sits under the processing cards in Settings › Credits. Closed, it is one
// small chip; open, it lists what a song costs, from the live pricing
// (credit-cost-model.ts). A link can ask for it open: Karaoke Night's
// "what a song costs" (#/settings/credits?open=costs).

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, createUniqueId, Show, } from 'solid-js'
import { ChevronDown, Info } from '@/components/icons'
import type { Pricing } from '@/db/services/billing-service'
import { PRICE_FORMAT } from '@/lib/price-format.messages'
import { creditCostGuideRequested, setCreditCostGuideRequested, } from '@/stores/ui-store'
import { CREDIT_COST_GUIDE } from './credit-cost-guide.messages'
import type { CreditCosts } from './credit-cost-model'
import { creditCosts } from './credit-cost-model'
import styles from './CreditCostGuide.module.css'

/** The worked example: "A 15-minute song counts twice: 2 credits as 2 stems,
 *  6 as the full band." */
function exampleLine(example: CreditCosts['example']): string {
  const { minutes, times, twoStems, fullBand } = example
  return CREDIT_COST_GUIDE.example(fullBand === null ? 'stems' : 'band', {
    minutes,
    times:
      times === 2 ? CREDIT_COST_GUIDE.twice : CREDIT_COST_GUIDE.times(times),
    credits: CREDIT_COST_GUIDE.credits(twoStems),
    band: fullBand ?? '',
  })
}

export const CreditCostGuide: Component<{ pricing: Pricing }> = (props) => {
  const [open, setOpen] = createSignal(false)
  const panelId = createUniqueId()
  const costs = createMemo(() => creditCosts(props.pricing))
  let guideRef: HTMLDivElement | undefined

  // The link promised what a song costs, and on a phone the guide sits below
  // the first screen: open it and bring it into view. Taking the request
  // clears it, so a plain visit to Credits finds the chip folded.
  createEffect(() => {
    if (!creditCostGuideRequested()) return
    setCreditCostGuideRequested(false)
    setOpen(true)
    // A frame later, once the open panel is laid out, and after the scroll
    // the Settings tab strip queued on arrival, which would otherwise cut
    // this one short.
    requestAnimationFrame(() => {
      const reduce =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
      guideRef?.scrollIntoView({
        block: 'start',
        behavior: reduce ? 'auto' : 'smooth',
      })
    })
  })

  return (
    <Show when={costs()}>
      {(c) => (
        <div class={styles.guide} ref={guideRef}>
          <button
            type="button"
            class={styles.chip}
            aria-expanded={open()}
            aria-controls={panelId}
            onClick={() => setOpen(!open())}
            data-testid="credit-cost-chip"
          >
            {/* The glyph is drawn for a round button; the ring keeps it from
                reading as a letter. */}
            <span class={styles.infoMark} aria-hidden="true">
              <Info size={10} />
            </span>
            <span>{CREDIT_COST_GUIDE.open}</span>
            <span
              class={styles.chevron}
              classList={{ [styles.chevronOpen]: open() }}
              aria-hidden="true"
            >
              <ChevronDown size={14} />
            </span>
          </button>

          <Show when={open()}>
            <div
              id={panelId}
              class={styles.panel}
              data-testid="credit-cost-guide"
            >
              <p class={styles.lead}>{CREDIT_COST_GUIDE.title}</p>
              <ul class={styles.rows}>
                <li class={styles.row}>
                  <div class={styles.rowHead}>
                    <span class={styles.rowLabel}>
                      {CREDIT_COST_GUIDE.twoStems}
                    </span>
                    <span class={styles.price}>
                      {CREDIT_COST_GUIDE.credits(c().twoStems)}
                    </span>
                  </div>
                  <p class={styles.rowDesc}>{CREDIT_COST_GUIDE.twoStemsText}</p>
                </li>
                <Show when={c().fullBand}>
                  {(band) => (
                    <li class={styles.row}>
                      <div class={styles.rowHead}>
                        <span class={styles.rowLabel}>
                          {CREDIT_COST_GUIDE.fullBand}
                        </span>
                        <span class={styles.price}>
                          {CREDIT_COST_GUIDE.credits(band())}
                        </span>
                      </div>
                      <p class={styles.rowDesc}>
                        {CREDIT_COST_GUIDE.fullBandText}
                      </p>
                    </li>
                  )}
                </Show>
                <li class={styles.row}>
                  <div class={styles.rowHead}>
                    <span class={styles.rowLabel}>
                      {CREDIT_COST_GUIDE.longSongs}
                    </span>
                  </div>
                  <p class={styles.rowDesc}>
                    {CREDIT_COST_GUIDE.included(c().includedMinutes)}{' '}
                    {CREDIT_COST_GUIDE.beyond(c().extraBlockMinutes)}
                  </p>
                  <p class={styles.example} data-testid="credit-cost-example">
                    {exampleLine(c().example)}
                  </p>
                </li>
                <li class={styles.row}>
                  <div class={styles.rowHead}>
                    <span class={styles.rowLabel}>
                      {CREDIT_COST_GUIDE.onDevice}
                    </span>
                    <span class={styles.price}>{PRICE_FORMAT.free}</span>
                  </div>
                  <p class={styles.rowDesc}>{CREDIT_COST_GUIDE.onDeviceText}</p>
                </li>
              </ul>
              <p class={styles.note}>{CREDIT_COST_GUIDE.comeBack}</p>
            </div>
          </Show>
        </div>
      )}
    </Show>
  )
}
