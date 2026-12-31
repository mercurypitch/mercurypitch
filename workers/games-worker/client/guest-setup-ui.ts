// ============================================================
// Phone host setup controls — choice rows, switches and the start bar
// ============================================================

import { escapeHtml } from '../../party-shared/client/dom'

export interface SetupOption {
  value: string | number | boolean
  label: string
}

/** A labelled row of choices; `attr` tells the click handler which game it belongs to. */
export function renderChoiceRow(
  label: string,
  attr: 'data-cfg' | 'data-qcfg',
  field: string,
  options: readonly SetupOption[],
  active: string | number | boolean,
): string {
  const buttons = options
    .map((opt) => {
      const isActive = String(opt.value) === String(active)
      return `<button type="button" class="seg-btn${isActive ? ' is-active' : ''}" aria-pressed="${String(isActive)}" ${attr}="${escapeHtml(field)}" data-val="${escapeHtml(String(opt.value))}">${escapeHtml(opt.label)}</button>`
    })
    .join('')
  return `
    <div class="cfg-row" role="group" aria-label="${escapeHtml(label)}">
      <div class="cfg-label" aria-hidden="true">${escapeHtml(label)}</div>
      <div class="seg-row">${buttons}</div>
    </div>`
}

/** A rule that is on or off; the whole row is the switch. */
export function renderSwitchRow(
  label: string,
  attr: 'data-toggle' | 'data-qtoggle',
  field: string,
  isOn: boolean,
): string {
  return `
    <button type="button" class="switch-row${isOn ? ' is-on' : ''}" role="switch" aria-checked="${String(isOn)}" ${attr}="${escapeHtml(field)}">
      <span>${escapeHtml(label)}</span>
      <span class="switch-track" aria-hidden="true"></span>
    </button>`
}

/** Start button that stays in reach at the bottom, with the reason when it can't start. */
export function renderStartBar(label: string, blockedBy: string): string {
  const reason =
    blockedBy === ''
      ? ''
      : `<p id="start-reason" class="start-reason">${escapeHtml(blockedBy)}</p>`
  const disabled =
    blockedBy === '' ? '' : ' disabled aria-describedby="start-reason"'
  return `
    <div class="start-bar">
      ${reason}
      <button type="button" class="primary" data-act="start-game"${disabled}>${escapeHtml(label)}</button>
    </div>`
}
