// ============================================================
// Party scoreboard — everybody who sang tonight, on the TV
// ============================================================
//
// A script of its own (board-api.ts): the first three large, with the rings of
// their voices, the others in a list beside them, and portraits behind it all.
// Drawn for 1920x1080. --u is one of those pixels on this screen, so a smaller
// TV shows the same picture, and styles and places both count in it.

import type { PublicSinger } from '../src/protocol'
import type { PartyBoard } from './board-api'
import { BOARD, mainHtml, pagesHtml, rowsHtml } from './board-html'
import type { Ranked } from './board-list'
import { bubbleSizes, pagesOf, PODIUM, rankAll, TALL_PAGE, tallyLine, totalsLine, WIDE_PAGE, } from './board-list'
import type { Box, Circle, Layout, Obstacles } from './board-places'
import type { BoardSky } from './board-sky'
import { createBoardSky } from './board-sky'
import { paintVoice } from './board-voices'
import { createScoreOrb } from './score-orb'
import { GOLD_FROM } from './score-show'
import type { VoicePrint } from './voice-print'

type PrintOf = (itemId: string) => VoicePrint | null

/** A page of the list stands this long. */
const PAGE_MS = 9000
const RESIZE_MS = 150
const WIDE = { width: 1920, height: 1080 }
/** A phone held upright. */
const TALL = { width: 390, height: 800 }
/** A long name gets this much smaller at a time, and no smaller than that. */
const NAME_STEP = 0.07
const NAME_LEAST = 0.5

const isTall = (): boolean => window.innerWidth < window.innerHeight

/** One of the scoreboard's pixels, in the page's. */
function unitNow(): number {
  const { width, height } = isTall() ? TALL : WIDE
  return Math.min(window.innerWidth / width, window.innerHeight / height)
}

function all(root: HTMLElement, selector: string): HTMLElement[] {
  return Array.prototype.slice.call(root.querySelectorAll(selector))
}

/** One line in the list and two beside a medal: a longer name gets smaller. Only
 * when that isn't enough does a word break. */
function fitName(name: HTMLElement): void {
  const lines = name.closest('.board-row') === null ? 2 : 1
  name.style.fontSize = ''
  name.style.overflowWrap = 'normal'
  for (let size = 1; size > NAME_LEAST; size -= NAME_STEP) {
    const line = parseFloat(window.getComputedStyle(name).lineHeight)
    const isTooWide = name.scrollWidth > name.clientWidth + 1
    if (!isTooWide && name.clientHeight < (lines + 0.5) * line) return
    name.style.fontSize = `${(size - NAME_STEP).toFixed(2)}em`
  }
  name.style.overflowWrap = ''
}

const boxOf = (el: Element, air = 0): Box => {
  const { left, top, right, bottom } = el.getBoundingClientRect()
  return {
    left: left - air,
    top: top - air,
    right: right + air,
    bottom: bottom + air,
  }
}

const glassOf = (el: Element): Circle => {
  const { left, top, width, height } = el.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2, radius: width / 2 + 2 }
}

/** What no portrait beside the winner may lie on. */
function obstaclesIn(host: HTMLElement): Obstacles {
  const boxes = all(
    host,
    '.board-head, .board-foot, .board-medal, .board-name, .board-tally, .board-song, .board-bar, .board-score, .board-place span',
  )
  return {
    glasses: all(host, '.board-orb, .board-ball').map(glassOf),
    boxes: boxes.map((el) => boxOf(el, 4)).filter((box) => box.right > 8),
  }
}

function layoutFor(singers: number): Layout {
  if (isTall()) return 'tall'
  if (singers === 1) return 'solo'
  return singers <= PODIUM ? 'few' : 'list'
}

function open(host: HTMLElement): PartyBoard {
  host.innerHTML = BOARD
  const main = host.querySelector('.board-main') as HTMLElement
  const part = (name: string): HTMLElement =>
    host.querySelector(`.board-${name}`) as HTMLElement
  const sky: BoardSky = createBoardSky(part('sky'))
  let singers: readonly PublicSinger[] = []
  let ranked: Ranked[] = []
  let pages: Ranked[][] = []
  let printOf: PrintOf = () => null
  let page = 0
  let pageTimer = 0
  let resizeTimer = 0
  /** What is drawn, but for the songs and cheers in it. */
  let drawn = ''
  /** The songs whose bubbles have filled up. Drawn again, they are full. */
  const filled: string[] = []

  const sizes = (): ReturnType<typeof bubbleSizes> =>
    bubbleSizes(singers.length, pages[0]?.length ?? 0, isTall())

  function paintVoices(within: HTMLElement): void {
    for (const el of all(within, 'canvas.board-voice')) {
      const canvas = el as HTMLCanvasElement
      const itemId = canvas.getAttribute('data-item') ?? ''
      const singer = singers.find((one) => one.itemId === itemId)
      const isRow = canvas.classList.contains('is-tinted')
      paintVoice(
        canvas,
        // One em is the bubble's width.
        parseFloat(window.getComputedStyle(canvas).fontSize),
        printOf(itemId),
        singer !== undefined && (singer.score ?? 0) >= GOLD_FROM,
        isRow ? canvas.getAttribute('data-singer') : null,
      )
    }
  }

  function drawRows(): void {
    const list = host.querySelector<HTMLElement>('.board-list')
    if (singers.length <= PODIUM || list === null) return
    const rows = pages[page] ?? []
    list.className = `board-list${rows.length <= 5 ? ' is-roomy' : ''}${rows.length > WIDE_PAGE.some ? ' is-full' : ''}`
    list.innerHTML = rowsHtml(rows, sizes())
    all(list, '.board-name').forEach(fitName)
    paintVoices(list)
  }

  function turnPage(): void {
    page = (page + 1) % pages.length
    drawRows()
    part('pages').innerHTML = pagesHtml(pages.length, page)
  }

  /** The portraits' places follow from where everything else stands. */
  function arrangeSky(): void {
    const winner = host.querySelector('.is-first .board-orb')
    if (winner === null) return
    const list = host.querySelector('.board-list') ?? main
    const other = host.querySelector('.is-other .board-orb')
    const layout = layoutFor(singers.length)
    const own = printOf(singers[0].itemId)
    sky.arrange({
      layout,
      unit: unitNow(),
      winner: boxOf(winner),
      main: boxOf(main),
      beside: (layout === 'few' && other !== null ? boxOf(other) : boxOf(list))
        .left,
      list: boxOf(list),
      around: obstaclesIn(host),
      own: own?.faces[0] ?? null,
    })
  }

  function sizeUp(): void {
    host.style.setProperty('--u', `${unitNow().toFixed(4)}px`)
    host.className = isTall() ? 'board is-tall' : 'board'
  }

  function measure(): void {
    sizeUp()
    all(main, '.board-name').forEach(fitName)
    paintVoices(main)
    arrangeSky()
  }

  function sortIn(): void {
    ranked = rankAll(singers)
    pages = pagesOf(ranked.slice(PODIUM), isTall() ? TALL_PAGE : WIDE_PAGE)
  }

  function draw(): void {
    sortIn()
    page = Math.min(page, pages.length - 1)
    sizeUp()
    const few = singers.length <= PODIUM ? ' has-few' : ''
    const solo = singers.length === 1 ? ' is-solo' : ''
    main.className = `board-main${few}${solo}`
    main.innerHTML = mainHtml(ranked, sizes())
    for (const box of all(main, '.board-orb')) {
      const itemId = box.getAttribute('data-item') ?? ''
      const singer = singers.find((one) => one.itemId === itemId)
      const isFull = filled.indexOf(itemId) !== -1
      const orb = createScoreOrb(box)
      orb.show(itemId, singer?.score ?? null, undefined, isFull ? 0 : undefined)
      if (!isFull) filled.push(itemId)
    }
    drawRows()
    part('pages').innerHTML = pagesHtml(pages.length, page)
    window.clearInterval(pageTimer)
    if (pages.length > 1) pageTimer = window.setInterval(turnPage, PAGE_MS)
    measure()
  }

  /** Cheers come in while it stands. They change a number, not the picture. */
  function countAgain(): void {
    sortIn()
    for (const el of all(main, '[data-tally]')) {
      const guestId = el.getAttribute('data-tally')
      const singer = singers.find((one) => one.guestId === guestId)
      if (singer !== undefined) el.textContent = tallyLine(singer)
    }
  }

  function onResize(): void {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      if (host.classList.contains('is-tall') !== isTall()) draw()
      else measure()
    }, RESIZE_MS)
  }

  window.addEventListener('resize', onResize)
  return {
    show(next, prints) {
      singers = next
      printOf = prints
      if (singers.length === 0) return
      part('totals').textContent = totalsLine(singers)
      const now = singers
        .map(({ guestId, name, score, itemId, title }) =>
          [guestId, name, score, itemId, title].join('\n'),
        )
        .join('\n\n')
      if (now === drawn) {
        countAgain()
        return
      }
      drawn = now
      draw()
    },
    close() {
      window.removeEventListener('resize', onResize)
      window.clearInterval(pageTimer)
      window.clearTimeout(resizeTimer)
      sky.end()
      host.innerHTML = ''
    },
  }
}

window.PartyBoard = { open }
