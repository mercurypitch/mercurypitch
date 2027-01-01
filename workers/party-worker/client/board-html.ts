// ============================================================
// Party scoreboard markup — the head, the podium, the rows
// ============================================================

import type { PublicSinger } from '../src/protocol'
import { displayTitle } from '../src/title-text'
import type { BubbleSizes, Ranked } from './board-list'
import { PODIUM, tallyLine } from './board-list'
import { escapeHtml } from './common'
import type { Rgb } from './fireworks'
import { inkOf, lightOf } from './guest-light'
import { waveHigh } from './score-orb'
import { GOLD_FROM } from './score-show'

const MARK =
  `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">` +
  `<defs><clipPath id="board-mark"><circle cx="12" cy="12" r="11.625" /></clipPath></defs>` +
  `<g clip-path="url(#board-mark)"><circle class="mark-dome" cx="12" cy="12" r="11.625" />` +
  `<path class="mark-liquid" d="M0.375 12C4.5 7.875 7.6875 7.875 12 12S19.5 16.125 23.625 12L24 24H0Z" />` +
  `<path class="mark-wave" d="M0.375 12C4.5 7.875 7.6875 7.875 12 12S19.5 16.125 23.625 12" />` +
  `<ellipse class="mark-shine" cx="8.25" cy="5.8" rx="2.625" ry="1.4" transform="rotate(-20 8.25 5.8)" /></g>` +
  `<circle class="mark-rim" cx="12" cy="12" r="11.55" /></svg>`

/** The page around the list: what is in it comes with every drawing. */
export const BOARD =
  `<div class="board-sky" aria-hidden="true"></div>` +
  `<div class="board-page">` +
  `<div class="board-head"><div class="board-brand">${MARK}<span>MercuryPitch</span><span class="board-tag">Scoreboard</span></div>` +
  `<div class="board-totals"></div></div>` +
  `<div class="board-main"></div>` +
  `<div class="board-foot"><div class="board-pages" aria-hidden="true"></div></div></div>`

/** The ribbon's two halves, the metal from its light side to its dark one, the
 * rim, and the number on it. */
const MEDALS = [
  ['#b45309', '#f59e0b', '#fff4c4', '#f5be48', '#b86b0d', '#fff7d6', '#260f00'],
  ['#64748b', '#cbd5e1', '#ffffff', '#e8eef6', '#a8b6c8', '#ffffff', '#070c18'],
  ['#7c2d12', '#c2410c', '#ffdfc0', '#df8048', '#8c3614', '#ffedd5', '#220900'],
] as const

/** A medal for the first three places, nothing for anybody else. */
function medal(place: number | null): string {
  const metal = place === null ? undefined : MEDALS[place - 1]
  if (metal === undefined) return ''
  const [dark, light, high, body, low, rim, number] = metal
  return (
    `<svg class="board-medal" viewBox="0 0 48 52" aria-hidden="true" focusable="false">` +
    `<defs><linearGradient id="board-medal-${place}" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0" stop-color="${high}" /><stop offset="0.5" stop-color="${body}" /><stop offset="1" stop-color="${low}" /></linearGradient></defs>` +
    `<path d="M13 2h8l2.5 15h-8z" fill="${dark}" /><path d="M27 2h8l-2.5 15h-8z" fill="${light}" />` +
    `<circle cx="24" cy="33" r="17.5" fill="url(#board-medal-${place})" stroke="${rim}" stroke-width="2.2" />` +
    `<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(30,16,8,0.38)" stroke-width="1.3" />` +
    `<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="${number}">${place}</text></svg>`
  )
}

/** Where a singer's songs and cheers stand, to change them in place. */
const tally = (singer: PublicSinger): string =>
  `<span data-tally="${escapeHtml(singer.guestId)}">${tallyLine(singer)}</span>`

const bar = (singer: PublicSinger): string =>
  singer.score === null
    ? ''
    : `<div class="board-bar"><i style="width:${singer.score}%;background:${inkOf(singer.guestId)}"></i></div>`

/** A bubble and the ring of its voice, `size` of the scoreboard's pixels wide.
 * What stands in them is drawn by board.ts. */
const bubble = (singer: PublicSinger, size: number): string =>
  `<div class="board-bubble" style="font-size:calc(${size} * var(--u))">` +
  `<canvas class="board-voice" data-item="${escapeHtml(singer.itemId)}" data-singer="${escapeHtml(singer.guestId)}"></canvas>` +
  `<div class="board-orb" data-item="${escapeHtml(singer.itemId)}"></div></div>`

/** One of the first three. Where there is room, it says which song it was. */
function card(
  { singer, place }: Ranked,
  kind: 'is-first' | 'is-other',
  size: number,
  hasSong: boolean,
): string {
  const title = hasSong
    ? `<div class="board-song">${escapeHtml(displayTitle(singer.title))}</div>`
    : ''
  return (
    `<div class="board-card ${kind}">${bubble(singer, size)}` +
    `<div class="board-plate"><div class="board-dim">` +
    `<div class="board-who">${medal(place)}<span class="board-name">${escapeHtml(singer.name)}</span></div>` +
    `${title}<div class="board-tally">${tally(singer)}</div>${hasSong ? bar(singer) : ''}</div></div></div>`
  )
}

const mix = (from: Rgb, to: Rgb, share: number): string =>
  `rgb(${from.map((part, n) => Math.round(part + (to[n] - part) * share)).join(',')})`

const WAVE = 'M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5'

/** The small bubble of a row, in the singer's own colour: too small for a
 * number, which stands beside it. */
function ball({ guestId, score }: PublicSinger, size: number): string {
  const rgb = lightOf(guestId)
  const own = `--ball:${rgb.join(',')};font-size:calc(${size} * var(--u))`
  if (score === null) return `<div class="board-ball" style="${own}"></div>`
  const level = score === 0 ? -15 : 6 + 0.9 * score
  const body = mix(rgb, [24, 10, 44], 0.25)
  const deep = mix(rgb, [16, 7, 34], 0.62)
  const crest = mix(rgb, [255, 255, 255], 0.28)
  return (
    `<div class="board-ball is-scored" style="${own}"><div class="board-ball-glass">` +
    `<div class="board-ball-fill" style="transform:translateY(${(100 - level).toFixed(1)}%);background:linear-gradient(180deg,${body} 0%,${deep} 100%)">` +
    `<svg viewBox="0 0 96 10" preserveAspectRatio="none" style="height:${waveHigh(score).toFixed(1)}%" aria-hidden="true" focusable="false">` +
    `<path fill="${body}" d="${WAVE}V11H0Z" />` +
    `<path fill="none" stroke="${crest}" stroke-width="0.08em" opacity="0.82" vector-effect="non-scaling-stroke" d="${WAVE}" />` +
    `<path fill="none" stroke="#fff" stroke-width="0.022em" vector-effect="non-scaling-stroke" d="${WAVE}" /></svg></div></div></div>`
  )
}

function result(singer: PublicSinger): string {
  if (singer.score === null)
    return `<div class="board-score is-none">Not scored</div>`
  const gold = singer.score >= GOLD_FROM ? ' is-gold' : ''
  return `<div class="board-score${gold}">${singer.score}%</div>${bar(singer)}`
}

function row({ singer, place }: Ranked, size: number): string {
  const ink = inkOf(singer.guestId)
  const title = escapeHtml(displayTitle(singer.title))
  const number =
    place === null ? '' : `<span class="board-dim is-tight">${place}</span>`
  return (
    `<div class="board-row"><div class="board-place">${number}</div>` +
    `<div class="board-small" style="font-size:calc(${size} * var(--u))">` +
    `<canvas class="board-voice is-tinted" data-item="${escapeHtml(singer.itemId)}" data-singer="${escapeHtml(singer.guestId)}"></canvas>${ball(singer, size)}</div>` +
    `<div class="board-what"><div class="board-dim"><div class="board-who"><i class="board-dot" style="background:${ink};color:${ink}"></i>` +
    `<span class="board-name">${escapeHtml(singer.name)}</span></div>` +
    `<div class="board-tally">${tally(singer)}<span class="board-title"> \u00b7 ${title}</span></div></div></div>` +
    `<div class="board-result"><div class="board-dim is-tight">${result(singer)}</div></div></div>`
  )
}

/** The rows of one page. */
export const rowsHtml = (rows: readonly Ranked[], sizes: BubbleSizes): string =>
  rows.map((ranked) => row(ranked, sizes.row)).join('')

/** The first three, and room for the list beside them if there is one. */
export function mainHtml(
  ranked: readonly Ranked[],
  sizes: BubbleSizes,
): string {
  const [first, ...rest] = ranked
  if (first === undefined) return ''
  const others = rest.slice(0, PODIUM - 1)
  const isFew = ranked.length <= PODIUM
  const cards = others
    .map((other) => card(other, 'is-other', sizes.others, isFew))
    .join('')
  const winner = card(first, 'is-first', sizes.first, isFew)
  const list =
    cards === '' ? '' : `<section class="board-list">${cards}</section>`
  if (isFew) return `<section class="board-podium">${winner}</section>${list}`
  return (
    `<section class="board-podium">${winner}<div class="board-others">${cards}</div></section>` +
    `<section class="board-list"></section>`
  )
}

/** "1/3 2/3 3/3", the one that shows lit. Nothing for a single page. */
export const pagesHtml = (count: number, shown: number): string =>
  count < 2
    ? ''
    : Array.from({ length: count })
        .map(
          (_, n) =>
            `<span${n === shown ? ' class="is-on"' : ''}>${n + 1}/${count}</span>`,
        )
        .join('')
