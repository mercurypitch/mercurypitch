// ============================================================
// Every native surface on its side, with the phone's own insets
// ============================================================
//
// iOS turns the app on an iPhone now (device round 4: Info.plist listed
// portrait alone). A phone on its side has its notch, or its island, at one
// end of every screen and the home indicator along the bottom, and headless
// Chromium resolves every `env(safe-area-inset-*)` to 0 — so a screen that
// ignores them looks right here and wrong in the hand. Chromium's DevTools
// protocol can set them (Emulation.setSafeAreaInsetsOverride), and this walk
// sets them to the phones' own in landscape: 59 at each side and 21 at the
// bottom on a 852 x 393 island phone, 47 and 21 on the 844 x 390 notch phone
// the owner holds.
//
// Then every surface is measured rather than looked at. Every run of text,
// every icon, picture and control that is showing must be
//   - clear of both side insets,
//   - clear of the home indicator's band, unless a scroll lifts it out,
//   - on top where it is drawn: not under the rail, a bar, or an empty slot
//     that still takes taps, unless a scroll brings it out,
//   - whole: not cut by a box that does not scroll,
// and nothing may scroll the page sideways. Each surface is measured where it
// opens and again scrolled to its end.
//
// Wired into probe-bundle.mjs, which owns the browser (with its fake voice,
// so the Sing room's run and its take sheet are real) and passes in its own
// seed, isolation and screenshot helpers.

import { readSideways } from './probe-karaoke.mjs'

/** The two phones the brief names, on their sides. */
export const LANDSCAPE_INSET_FRAMES = [
  { width: 852, height: 393, side: 59, bottom: 21 },
  { width: 844, height: 390, side: 47, bottom: 21 },
]

/**
 * Drawn where one of the rules does not apply, each for its own reason.
 *
 * - The alley's plate is the scene itself, cropped by the alley on purpose,
 *   and it runs under the status bar the way a room's picture does.
 * - The test build's console handle keeps to the bottom edge. Raised by the
 *   home indicator's inset it would sit on the rail's More, upright.
 */
export const EXEMPT = [
  {
    selector: '[data-testid="alley-plate"]',
    rules: ['clipped', 'home-indicator', 'covered', 'status-bar'],
  },
  {
    selector: '[data-testid="portable-console-handle"]',
    rules: ['home-indicator'],
  },
  // Merc's bench shows a slice of the Regulator Room's painting: the picture
  // is placed above its frame on purpose (bench.module.css `.painting`), and
  // it is hidden from a screen reader and takes no tap.
  {
    selector: '[data-testid="merc-bench-hero"] > img[aria-hidden="true"]',
    rules: ['clipped'],
  },
]

/**
 * In the page: every rule above, over one surface.
 *
 * `rules`, when given, names the only rules to apply. The safe-area walk
 * (probe-safe-areas.mjs) asks for the four insets alone: what sits under a
 * status bar, a notch or a home indicator, and nothing about what covers
 * what, which is this walk's question. It also passes `controls`, which
 * measures every control's box as well as the ink inside it.
 *
 * The status bar is the top inset, and the same shape as the home
 * indicator's: ink inside it is a finding unless its scroller has moved, so
 * that scrolling back brings it out. Not when it is stuck: a sticky row
 * stays under the bar however far its scroller goes.
 */
export const audit = ({ scope, exempt, rules = null, controls = false }) => {
  const vw = window.innerWidth
  const vh = window.innerHeight
  // The insets as the page resolves them, so a walk whose override did not
  // take says so instead of passing on zeros.
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;' +
    'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) ' +
    'env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'
  document.body.appendChild(probe)
  const read = getComputedStyle(probe)
  const inset = {
    top: parseFloat(read.paddingTop),
    right: parseFloat(read.paddingRight),
    bottom: parseFloat(read.paddingBottom),
    left: parseFloat(read.paddingLeft),
  }
  probe.remove()
  const root = scope === null ? document.body : document.querySelector(scope)
  if (root === null) return { inset, inks: 0, problems: [`no ${scope}`] }

  const round = (n) => Math.round(n * 10) / 10
  const name = (el) => {
    const id =
      el.getAttribute('data-testid') ?? el.getAttribute('data-rail-item')
    const raw =
      typeof el.className === 'string'
        ? el.className
        : (el.getAttribute('class') ?? '')
    const cls = raw.split(/\s+/u).filter(Boolean)[0]
    const text = (el.textContent ?? '').trim().replace(/\s+/gu, ' ')
    return `${el.tagName.toLowerCase()}${id ? `[${id}]` : ''}${cls ? `.${cls}` : ''}${text ? ` "${text.slice(0, 32)}"` : ''}`
  }
  const excused = (el, rule) =>
    (rules !== null && !rules.includes(rule)) ||
    exempt.some((e) => e.rules.includes(rule) && el.closest(e.selector))
  // Visually hidden text (the sr-only pattern) is for a screen reader.
  const srOnly = (el) => {
    for (let n = el; n instanceof Element; n = n.parentElement) {
      const s = getComputedStyle(n)
      const box = n.getBoundingClientRect()
      if (s.clip !== 'auto' && s.clip !== '') return true
      if (box.width <= 1 && box.height <= 1 && s.overflow === 'hidden') {
        return true
      }
    }
    return false
  }
  const opacity = (el) => {
    let o = 1
    for (let n = el; n instanceof Element; n = n.parentElement) {
      o *= Number(getComputedStyle(n).opacity)
    }
    return o
  }
  const showing = (el) =>
    el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
    el.closest('[inert]') === null &&
    opacity(el) > 0.1 &&
    !srOnly(el)
  const scrolls = (el, axis) => {
    const s = getComputedStyle(el)
    return axis === 'y'
      ? /(auto|scroll)/u.test(s.overflowY) &&
          el.scrollHeight > el.clientHeight + 1
      : /(auto|scroll)/u.test(s.overflowX) &&
          el.scrollWidth > el.clientWidth + 1
  }
  /** The box as drawn: cut by every clipping ancestor, then by the screen. */
  const drawn = (el, r) => {
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom }
    let cutBy = null
    let scroller = null
    let scrollerX = null
    // Held in place while its scroller moves: sticky, below the scroller.
    let stuck = getComputedStyle(el).position === 'sticky'
    for (
      let n = el.parentElement;
      n !== null && n !== document.documentElement;
      n = n.parentElement
    ) {
      const s = getComputedStyle(n)
      const y = scrolls(n, 'y')
      const x = scrolls(n, 'x')
      if (scroller === null && s.position === 'sticky') stuck = true
      if (scroller === null && y) scroller = n
      if (scrollerX === null && x) scrollerX = n
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
        const c = n.getBoundingClientRect()
        const was = (box.r - box.l) * (box.b - box.t)
        if (s.overflowX !== 'visible') {
          box = {
            ...box,
            l: Math.max(box.l, c.left),
            r: Math.min(box.r, c.right),
          }
        }
        if (s.overflowY !== 'visible') {
          box = {
            ...box,
            t: Math.max(box.t, c.top),
            b: Math.min(box.b, c.bottom),
          }
        }
        const now = Math.max(0, box.r - box.l) * Math.max(0, box.b - box.t)
        if (was - now > 1 && cutBy === null && !x && !y) cutBy = n
      }
      if (s.position === 'fixed') break
    }
    const cut = { ...box }
    box = {
      l: Math.max(box.l, 0),
      t: Math.max(box.t, 0),
      r: Math.min(box.r, vw),
      b: Math.min(box.b, vh),
    }
    return { box, cut, cutBy, scroller, scrollerX, stuck }
  }
  const area = (b) => Math.max(0, b.r - b.l) * Math.max(0, b.b - b.t)

  // Ink: runs of text, then icons, pictures and controls.
  const inks = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let t = walker.nextNode(); t !== null; t = walker.nextNode()) {
    if (!/\S/u.test(t.textContent ?? '')) continue
    const el = t.parentElement
    if (el === null || el.closest('svg,script,style,noscript,template')) {
      continue
    }
    if (!showing(el)) continue
    const range = document.createRange()
    range.selectNodeContents(t)
    for (const r of range.getClientRects()) {
      if (r.width >= 1 && r.height >= 1) inks.push({ el, r, what: name(el) })
    }
  }
  // With `controls`, every control's own box too, whatever it draws: a chip
  // that shows only a picture, or only its background, is still a thing a
  // finger has to reach.
  const pressable =
    'button, a[href], [role="button"], [role="switch"], [role="tab"], [role="checkbox"], [role="radio"], [role="link"]'
  const kinds =
    'svg, img, input, select, textarea, canvas, video, [role="slider"]' +
    (controls ? `, ${pressable}` : '')
  // An icon's ink is what it draws, inside its own box: a drawing fitted to
  // a box of another shape (preserveAspectRatio) leaves the rest of the box
  // empty. Measured off the box, the Ear Lab's Hairline gauge on its side
  // reached into the notch and the home indicator while its dial was drawn
  // clear of both.
  const SHAPES =
    'path, circle, ellipse, line, polyline, polygon, rect, text, use, image'
  const inkOf = (svg, box) => {
    let l = Infinity
    let t = Infinity
    let r = -Infinity
    let b = -Infinity
    for (const shape of svg.querySelectorAll(SHAPES)) {
      if (shape.closest('defs, clipPath, mask, symbol, pattern, marker')) {
        continue
      }
      // A shape with no paint draws nothing: a hit area, a spacer.
      const paint = getComputedStyle(shape)
      const bare = (value) =>
        value === 'none' || /rgba\([^)]*,\s*0\)$/u.test(value)
      if (
        (bare(paint.fill) && bare(paint.stroke)) ||
        paint.visibility === 'hidden' ||
        Number(paint.opacity) === 0
      ) {
        continue
      }
      const s = shape.getBoundingClientRect()
      if (s.width === 0 && s.height === 0) continue
      l = Math.min(l, s.left)
      t = Math.min(t, s.top)
      r = Math.max(r, s.right)
      b = Math.max(b, s.bottom)
    }
    if (l === Infinity) return box
    l = Math.max(l, box.left)
    t = Math.max(t, box.top)
    r = Math.min(r, box.right)
    b = Math.min(b, box.bottom)
    return r > l && b > t ? new DOMRect(l, t, r - l, b - t) : box
  }
  for (const el of root.querySelectorAll(kinds)) {
    const tag = el.tagName.toLowerCase()
    if (tag === 'svg' && el.parentElement?.closest('svg')) continue
    if (!showing(el)) continue
    const box = el.getBoundingClientRect()
    if (box.width < 2 || box.height < 2) continue
    // A full-bleed picture or trace is the room's, not content on it.
    if (box.width >= vw * 0.9 && /^(img|canvas|video|svg)$/u.test(tag)) {
      continue
    }
    const r = tag === 'svg' ? inkOf(el, box) : box
    inks.push({
      el,
      r,
      what: tag === 'svg' ? `the icon in ${name(el.parentElement)}` : name(el),
      control: controls && el.matches(pressable),
    })
  }

  const problems = new Set()
  const flag = (ink, rule, text) => {
    if (!excused(ink.el, rule)) problems.add(`${ink.what} ${text}`)
  }
  let counted = 0
  for (const ink of inks) {
    const d = drawn(ink.el, ink.r)
    if (area(d.box) < 1) continue // scrolled away, or not on the screen at all
    counted += 1
    const whole = {
      l: ink.r.left,
      t: ink.r.top,
      r: ink.r.right,
      b: ink.r.bottom,
    }
    if (d.cutBy !== null && area(d.cut) < area(whole) - 1) {
      flag(ink, 'clipped', `is cut by ${name(d.cutBy)}, which does not scroll`)
    }
    if (
      (ink.r.left < -0.5 || ink.r.right > vw + 0.5) &&
      d.scrollerX === null &&
      area(d.cut) > area(d.box) + 1
    ) {
      flag(ink, 'off-screen', 'runs off the side of the screen')
    }
    // A control's own box that runs from one inset to the other is a row
    // across the whole screen, the iOS table cell: its ground goes edge to
    // edge and its padding keeps what it draws clear. That ink is measured on
    // its own, so only the box is let off, and only across the axis it spans.
    const acrossX =
      ink.control === true &&
      d.box.l < inset.left - 0.5 &&
      d.box.r > vw - inset.right + 0.5
    const acrossY =
      ink.control === true &&
      d.box.t < inset.top - 0.5 &&
      d.box.b > vh - inset.bottom + 0.5
    if (inset.left > 0 && d.box.l < inset.left - 0.5 && !acrossX) {
      flag(
        ink,
        'notch',
        `starts at x ${round(d.box.l)}, inside the ${inset.left} px inset`,
      )
    }
    if (inset.right > 0 && d.box.r > vw - inset.right + 0.5 && !acrossX) {
      flag(
        ink,
        'notch',
        `ends at x ${round(d.box.r)}, inside the ${inset.right} px inset`,
      )
    }
    const s = d.scroller
    const below =
      s !== null && s.scrollTop + s.clientHeight < s.scrollHeight - 1
    const above = s !== null && s.scrollTop > 0
    if (
      inset.bottom > 0 &&
      d.box.b > vh - inset.bottom + 0.5 &&
      !below &&
      !acrossY
    ) {
      flag(
        ink,
        'home-indicator',
        `reaches y ${round(d.box.b)}, into the home indicator's ${inset.bottom} px`,
      )
    }
    if (
      inset.top > 0 &&
      d.box.t < inset.top - 0.5 &&
      (d.stuck || !above) &&
      !acrossY
    ) {
      flag(
        ink,
        'status-bar',
        `starts at y ${round(d.box.t)}, under the status bar's ${inset.top} px`,
      )
    }
    // Under something else. A sliver at a scroller's edge is not a finding,
    // and neither is anything a scroll towards the covering chrome reveals.
    const cx = (d.box.l + d.box.r) / 2
    const cy = (d.box.t + d.box.b) / 2
    if (d.box.r - d.box.l < 4 || d.box.b - d.box.t < 4) continue
    if (getComputedStyle(ink.el).pointerEvents === 'none') continue
    if (cy < vh / 2 ? above : below) continue
    // A control at the middle of its upper and lower edge as well: a button
    // with its last pixels under the tabs shows its whole label. The test
    // build's console handle may touch an edge: a store build has none.
    const handle = '[data-testid="portable-console-handle"]'
    const heights = ink.control === true ? [cy, d.box.t + 2, d.box.b - 2] : [cy]
    for (const y of heights) {
      const hit = document.elementFromPoint(cx, y)
      if (hit === null || ink.el.contains(hit) || hit.contains(ink.el)) continue
      if (y !== cy && hit.closest(handle) !== null) continue
      flag(ink, 'covered', `is under ${name(hit)} at ${round(cx)}, ${round(y)}`)
      break
    }
  }
  const page = document.scrollingElement
  if (
    (rules === null || rules.includes('off-screen')) &&
    page.scrollWidth > vw + 0.5
  ) {
    problems.add(`the page scrolls sideways by ${page.scrollWidth - vw} px`)
  }
  return { inset, inks: counted, problems: [...problems] }
}

/** Scrolls every scroller in scope, and the page, to its end. */
export const toEnd = (scope) => {
  const root = scope === null ? document.body : document.querySelector(scope)
  if (root === null) return 0
  let moved = 0
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const s = getComputedStyle(el)
    if (
      /(auto|scroll)/u.test(s.overflowY) &&
      el.scrollHeight > el.clientHeight + 1
    ) {
      el.scrollTop = el.scrollHeight
      moved += 1
    }
  }
  return moved
}

/**
 * The fake voice sings A4 and then C5: three semitones.
 *
 * Device round 5: on its side the Sing room drew the line as one flat row.
 * The canvas is 117 px tall there, and the stage's bands (34 px above the
 * view, 78 under it) left five of them for the whole range. A step that did
 * not read how far apart the line draws two notes would pass that picture.
 */
const TRACE_SEMITONES = 3
/** Upright the line moves about 10 px a semitone, and 2.4 on its side. */
const TRACE_MIN_PX_PER_SEMITONE = 1.5
/** Left of this the canvas draws the live marker, its pill and the row labels. */
const TRACE_LEFT_PX = 30

/**
 * In the page: how far apart the Sing trace draws its notes, in CSS px.
 *
 * Only the line itself is opaque and saturated there: its glow, the head's
 * halo, the grid and the labels are translucent, and the cores are white. So
 * each column right of the marker gives the line's centre, and the 5th and
 * 95th percentiles of those are the two notes. A detection glitch at an onset
 * is a few columns, and moves neither.
 */
const readTrace = (left) => {
  const canvas = document.querySelector('[data-testid="sing-stage"] canvas')
  if (!(canvas instanceof HTMLCanvasElement)) return null
  const { width, height } = canvas
  const data = canvas.getContext('2d').getImageData(0, 0, width, height).data
  const scale = height / canvas.clientHeight
  const centres = []
  for (let x = Math.ceil(left * scale); x < width; x += 1) {
    let sum = 0
    let count = 0
    for (let y = 0; y < height; y += 1) {
      const i = (y * width + x) * 4
      const hi = Math.max(data[i], data[i + 1], data[i + 2])
      const lo = Math.min(data[i], data[i + 1], data[i + 2])
      if (data[i + 3] < 200 || hi - lo < 60) continue
      sum += y
      count += 1
    }
    if (count > 0) centres.push(sum / count / scale)
  }
  centres.sort((a, b) => a - b)
  const at = (q) =>
    centres[Math.min(centres.length - 1, Math.floor(q * centres.length))]
  return {
    height: Math.round(canvas.clientHeight),
    columns: centres.length,
    spread: centres.length === 0 ? 0 : at(0.95) - at(0.05),
  }
}

/**
 * The free run's view: two octaves, opened on the voice type and moved by a
 * voice that settles outside it (src/lib/voice-window.ts).
 *
 * Owner, build 451 on its side: a low voice's view ran B1 to B4, three whole
 * octaves, every row a sliver. Nothing seeds a voice type here, so the room
 * opens on the default, tenor, C3 to C5. The fake voice then holds E5, four
 * semitones over the top row, and the view has to go up to it.
 */
const VOICE_WINDOW_SPAN = 24
const DEFAULT_WINDOW = { low: 48, high: 72 }
const E5 = 76

/** In the page: the window the stage says it is drawing, or null. */
const readWindow = () => {
  const stage = document.querySelector('[data-testid="sing-stage"]')
  const low = Number(stage?.getAttribute('data-window-low') ?? Number.NaN)
  const high = Number(stage?.getAttribute('data-window-high') ?? Number.NaN)
  return Number.isFinite(low) && Number.isFinite(high) ? { low, high } : null
}

/**
 * In the page: the coach mark, the pill it points at, and what it must not
 * cover on its side (device round 5): the key chip and the stage's line.
 */
const readCoachMark = () => {
  const box = (selector) => {
    const el = document.querySelector(selector)
    if (el === null) return null
    const r = el.getBoundingClientRect()
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
  }
  return {
    coach: box('[data-testid="sing-coach-mark"]'),
    pill: box('[data-testid="sing-note-chip"]'),
    key: box('[data-testid="sing-key-chip"]'),
    stage: box('[data-testid="sing-stage"]'),
  }
}

/** Whether two boxes share more than half a pixel each way. */
const overlaps = (a, b) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5

/**
 * In the page: where the hosted zen stage draws its song line, its play
 * button and its lyrics, as [left, right] and [top, bottom] in CSS px.
 */
const readColumns = () => {
  const box = (selector) => {
    const el = document.querySelector(selector)
    if (el === null) return null
    const r = el.getBoundingClientRect()
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  }
  const song = box('[data-testid="karaoke-songline"]')
  const play = box(
    '[data-testid="karaoke-mobile-stage"] button[aria-label="Play"], [data-testid="karaoke-mobile-stage"] button[aria-label="Pause"]',
  )
  const lyrics = box('[data-testid="karaoke-lyrics"]')
  const stage = box('[data-testid="karaoke-mobile-stage"]')
  const round = (n) => Math.round(n)
  return {
    song,
    play,
    lyricsBox: lyrics,
    stage,
    left:
      song === null || play === null
        ? null
        : [
            round(Math.min(song.left, play.left)),
            round(Math.max(song.right, play.right)),
          ],
    lyrics: lyrics === null ? null : [round(lyrics.left), round(lyrics.right)],
  }
}

/**
 * In the page: whether the shell's rail is up, and where it and the lyrics
 * column are drawn.
 */
const readRailOverLyrics = () => {
  const box = (el) => {
    if (el === null) return null
    const r = el.getBoundingClientRect()
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  }
  return {
    up: document.documentElement.getAttribute('data-shell-rail') === 'on',
    rail: box(document.querySelector('[data-testid="shell-rail"] .mp-rail')),
    lyrics: box(document.querySelector('[data-testid="karaoke-lyrics"]')),
  }
}

/** What is wrong with the columns `readColumns` read, if anything. */
const columnProblems = (c) => {
  if (c.song === null || c.play === null || c.lyricsBox === null) {
    return ['the song line, the play button or the lyrics is missing']
  }
  const problems = []
  if (c.song.right > c.lyricsBox.left + 0.5) {
    problems.push('the song line runs into the lyrics column')
  }
  if (c.play.right > c.lyricsBox.left + 0.5) {
    problems.push('the transport runs into the lyrics column')
  }
  if (!(c.play.top > c.song.bottom)) {
    problems.push('the transport is not under the song line')
  }
  const tall = c.lyricsBox.bottom - c.lyricsBox.top
  const stageTall = c.stage.bottom - c.stage.top
  if (tall < stageTall * 0.5) {
    problems.push(
      `the lyrics column is ${Math.round(tall)} px of ${Math.round(stageTall)}`,
    )
  }
  const leftWide = c.play.right - Math.min(c.song.left, c.play.left)
  if (c.lyricsBox.right - c.lyricsBox.left <= leftWide) {
    problems.push('the lyrics column is not the wider one')
  }
  return problems
}

/**
 * One frame: every surface the brief names, each measured where it opens and
 * scrolled to its end.
 */
export async function walkLandscapeSurfaces(browser, args, frame, kit) {
  const { isolate, seed, shoot, bootTimeoutMs, stepTimeoutMs, runTimeoutMs } =
    kit
  const viewport = { width: frame.width, height: frame.height }
  const ctx = { ...args, frame: viewport }
  const context = await isolate(
    await browser.newContext({
      viewport,
      // Both phones draw at 3x; the plate and the pictures pick their files by it.
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      colorScheme: args.theme,
      permissions: ['microphone'],
    }),
  )
  const failures = []
  const steps = []
  let at = 'boot'
  try {
    const page = await context.newPage()
    page.on('pageerror', (error) => {
      failures.push(`page error: ${error.message}`)
    })
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setSafeAreaInsetsOverride', {
      insets: {
        top: 0,
        left: frame.side,
        right: frame.side,
        bottom: frame.bottom,
      },
    })
    await page.addInitScript(seed, args.theme)
    await page.goto(args.baseUrl, { waitUntil: 'domcontentloaded' })
    await page
      .locator('#root.loaded')
      .waitFor({ state: 'attached', timeout: bootTimeoutMs })
    const visible = (selector, timeout = stepTimeoutMs) =>
      page
        .locator(selector)
        .first()
        .waitFor({ state: 'visible', timeout })
        .catch(() => {
          throw new Error(`${selector} never showed`)
        })
    const hidden = (selector) =>
      page
        .locator(selector)
        .first()
        .waitFor({ state: 'hidden', timeout: stepTimeoutMs })
        .catch(() => {
          throw new Error(`${selector} never went`)
        })
    const settle = (ms = 400) => page.waitForTimeout(ms)
    await visible('[data-testid="rooms-alley"]')
    await settle(600)

    const measure = async (
      name,
      scope,
      { end = false, controls = false } = {},
    ) => {
      at = `measuring ${name}`
      // With no signal the app says once that the servers are out of reach
      // (src/db/api-fetch.ts), for nine seconds. The notice and what it
      // moves are the notices walk's (probe-notices.mjs); this one measures
      // the surface without it.
      await page
        .locator('[data-testid="notice-line"], [data-testid="notice-pill"]')
        .waitFor({ state: 'hidden', timeout: 15_000 })
      const first = await page.evaluate(audit, {
        scope,
        exempt: EXEMPT,
        controls,
      })
      if (
        first.inset.left !== frame.side ||
        first.inset.bottom !== frame.bottom
      ) {
        throw new Error(
          `the insets did not take: the page reads ${JSON.stringify(first.inset)}`,
        )
      }
      await shoot(page, ctx, `landscape-${name}`)
      const problems = first.problems.map((p) => `${name}: ${p}`)
      let inks = first.inks
      if (end && (await page.evaluate(toEnd, scope)) > 0) {
        await settle(300)
        const last = await page.evaluate(audit, {
          scope,
          exempt: EXEMPT,
          controls,
        })
        problems.push(...last.problems.map((p) => `${name}, at its end: ${p}`))
        inks += last.inks
        await shoot(page, ctx, `landscape-${name}-end`)
      }
      if (problems.length > 0) failures.push(...problems)
      else {
        steps.push(
          `landscape ${name}: ${inks} runs of ink, all inside the ${frame.side} px insets, clear of the home indicator and of the chrome`,
        )
      }
    }
    const rail = async (id) => {
      await page.locator(`[data-rail-item="${id}"]`).click()
      await visible(`[data-rail-item="${id}"][aria-current="page"]`)
      await settle()
    }
    const more = async (item) => {
      await page.locator('[data-rail-item="more"]').click()
      await visible('[data-more-item="settings"]')
      await settle(300)
      if (item !== null)
        await page.locator(`[data-more-item="${item}"]`).click()
    }
    const back = async (selector) => {
      await page.locator('[data-testid="shell-pushed-back"]').click()
      await hidden(selector)
      await settle(300)
    }

    // ── The alley, and the rail under every tab ──
    await measure('alley', null)

    // ── The alley's doors on its side ──
    // Every door opens, and there is no word of a room to come (App Review
    // 2.1). The kit the picture paints between Piano and Karaoke is scenery,
    // as is the piano itself in a build without that room: a tap there
    // selects nothing. Then one door and its Enter. Piano's card stands in the
    // headline's column, and its Enter opens the Piano room at once, without
    // growing into it. A build without Piano takes Karaoke's door: that one
    // grows into its room, and has to leave neither the clone nor its hold
    // behind.
    at = 'the alley doors'
    const taken = kit.pianoGuitar
      ? {
          key: 'piano',
          name: 'Piano',
          ready: '[data-testid="piano-room"]',
          grows: false,
        }
      : {
          key: 'karaoke',
          name: 'Karaoke',
          ready: '[data-testid="karaoke-room"]',
          grows: true,
        }
    const beforeKit = kit.doors[kit.doors.indexOf('karaoke') - 1]
    const alley = await page.evaluate(
      ([left, taken]) => {
        const box = (key) => {
          const b = document
            .querySelector(`[data-testid="alley-door-${key}"]`)
            .getBoundingClientRect()
          return { l: b.left, r: b.right, t: b.top, b: b.bottom }
        }
        const root = document.querySelector('.mp-alley')
        return {
          doors: [...document.querySelectorAll('.mp-alley__key')].map(
            (key) => key.dataset.door,
          ),
          said: [
            root?.textContent ?? '',
            ...[...(root?.querySelectorAll('[aria-label]') ?? [])].map(
              (node) => node.getAttribute('aria-label') ?? '',
            ),
          ],
          left: box(left),
          karaoke: box('karaoke'),
          taken: box(taken),
        }
      },
      [beforeKit, taken.key],
    )
    if (alley.doors.join(' ') !== kit.doors.join(' ')) {
      failures.push(`alley: its doors are ${JSON.stringify(alley.doors)}`)
    }
    const promised = alley.said.filter((words) =>
      /\bsoon\b|on the way|to come/iu.test(words),
    )
    if (promised.length > 0) {
      failures.push(`alley: it promises a room: ${JSON.stringify(promised)}`)
    }
    const alleyState = () =>
      page.evaluate(() =>
        typeof window.mpAlley === 'function' ? window.mpAlley() : null,
      )
    const middle = (from, to) => (from + to) / 2
    await page.touchscreen.tap(
      middle(alley.left.r, alley.karaoke.l),
      middle(alley.left.t, alley.left.b),
    )
    await settle(400)
    const onKit = await alleyState()
    if (onKit?.phase !== 'rest' || onKit.door !== null) {
      failures.push(
        `alley: a tap on the painted kit selected ${JSON.stringify(onKit)}`,
      )
    }
    await page.touchscreen.tap(
      middle(alley.taken.l, alley.taken.r),
      middle(alley.taken.t, alley.taken.b),
    )
    await page
      .waitForFunction(
        (key) => {
          const now = window.mpAlley?.()
          return now?.phase === 'alive' && now.door === key
        },
        taken.key,
        { timeout: stepTimeoutMs },
      )
      .catch(async () => {
        throw new Error(
          `the ${taken.name} door was not picked: ${JSON.stringify(await alleyState())}`,
        )
      })
    await visible('[data-testid="alley-enter"]')
    await settle(500)
    await measure(`alley-${taken.key}`, null)
    at = `on the way to ${taken.name}, through its door`
    await page.locator('[data-testid="alley-enter"]').tap()
    await visible(taken.ready)
    if (taken.grows) {
      // Read below either way: what stays behind is what the failure says.
      await page
        .waitForFunction(
          () =>
            document.querySelector('[data-testid="alley-morph"]') === null &&
            window.mpAlley?.().held === false,
          undefined,
          { timeout: stepTimeoutMs },
        )
        .catch(() => {})
    }
    const through = await page.evaluate(() => ({
      hash: window.location.hash,
      clone: document.querySelector('[data-testid="alley-morph"]') !== null,
      held: window.mpAlley?.().held,
    }))
    if (through.clone || through.held !== false) {
      failures.push(
        `alley: the ${taken.name} door ${taken.grows ? 'left behind' : 'grew'} ${JSON.stringify(through)}`,
      )
    } else {
      steps.push(
        `landscape alley doors: ${alley.doors.join(', ')}, none promised; a tap on the painted kit selects nothing; ${taken.name}'s Enter opens ${through.hash} with no clone and no hold${taken.grows ? ' left' : ''}`,
      )
    }
    await rail('rooms')
    await visible('[data-testid="rooms-alley"]')
    await settle(600)

    // ── The Sing room: resting, the priming door, a live run, its end card ──
    at = 'on the way to the Sing room'
    await rail('stage')
    await visible('[data-testid="sing-room"]')
    // The room does not scroll, so its controls are measured whole as well: a
    // chip squeezed flat, or a button with its lower edge under the tabs, can
    // still draw every one of its words.
    await measure('sing-room', null, { controls: true })
    await page.locator('[data-testid="sing-capsule"]').click()
    await visible('[data-testid="sing-priming"]')
    await settle(300)
    await measure('sing-priming', '[data-testid="sing-priming"]', { end: true })
    await page.locator('[data-testid="sing-priming-continue"]').click()
    await hidden('[data-testid="sing-priming"]')
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-testid="sing-note-chip"]')
          ?.getAttribute('data-variant') !== 'quiet',
      undefined,
      { timeout: runTimeoutMs },
    )
    // Past the three seconds of voice a take needs to earn its card.
    await settle(4000)
    await measure('sing-live', null, { controls: true })
    // The first live run shows the coach mark. Under the pill it would sit on
    // the line, so on its side it goes beside the pill, arrow pointing left.
    at = 'reading the coach mark'
    const mark = await page.evaluate(readCoachMark)
    if (mark.coach === null || mark.pill === null) {
      throw new Error('no coach mark or no pitch pill on the first live run')
    }
    const markMiddle = (mark.coach.top + mark.coach.bottom) / 2
    const markGap = mark.coach.left - mark.pill.right
    // Near enough for its arrow to reach across the gap.
    const beside =
      markGap >= 4 &&
      markGap <= 20 &&
      markMiddle >= mark.pill.top &&
      markMiddle <= mark.pill.bottom
    const clear = [mark.pill, mark.key, mark.stage].every(
      (box) => box === null || !overlaps(mark.coach, box),
    )
    if (!beside || !clear) {
      failures.push(
        `coach mark: not beside the pill and clear of it, the key chip and the stage: ${JSON.stringify(mark)}`,
      )
    } else {
      steps.push(
        `coach mark: beside the pitch pill, ${Math.round(markGap)} px right of it, clear of the key chip and the stage`,
      )
    }
    at = 'reading the Sing trace'
    await page
      .waitForFunction(
        () =>
          (
            document
              .querySelector('[data-testid="sing-note-chip"]')
              ?.getAttribute('aria-label') ?? ''
          ).startsWith('C5'),
        undefined,
        { timeout: runTimeoutMs },
      )
      .catch(() => {
        throw new Error('the note chip never said C5')
      })
    await settle(800)
    const trace = await page.evaluate(readTrace, TRACE_LEFT_PX)
    if (trace === null) throw new Error('no canvas in the Sing stage')
    const perSemitone = trace.spread / TRACE_SEMITONES
    const read = `A4 and C5 drawn ${trace.spread.toFixed(1)} px apart on a ${trace.height} px canvas, ${perSemitone.toFixed(2)} px a semitone over ${trace.columns} columns`
    if (perSemitone < TRACE_MIN_PX_PER_SEMITONE) {
      failures.push(
        `sing trace: ${read}, under ${TRACE_MIN_PX_PER_SEMITONE}; the line is one flat row`,
      )
    } else steps.push(`sing trace: ${read}`)
    at = 'reading the free view'
    const opened = await page.evaluate(readWindow)
    if (
      opened === null ||
      opened.low !== DEFAULT_WINDOW.low ||
      opened.high !== DEFAULT_WINDOW.high
    ) {
      failures.push(
        `free view: opened on ${JSON.stringify(opened)}, not tenor's ${JSON.stringify(DEFAULT_WINDOW)}`,
      )
    } else {
      steps.push(
        `free view: opens on ${opened.low} to ${opened.high}, two octaves, with A4 and C5 inside`,
      )
    }
    // The voice goes on to E5, over the top row; the view follows it.
    const followed = await page
      .waitForFunction(
        (top) => {
          const high = Number(
            document
              .querySelector('[data-testid="sing-stage"]')
              ?.getAttribute('data-window-high'),
          )
          return Number.isFinite(high) && high > top
        },
        DEFAULT_WINDOW.high,
        { timeout: runTimeoutMs },
      )
      .then(() => page.evaluate(readWindow))
      .catch(() => null)
    if (
      followed === null ||
      followed.high - followed.low !== VOICE_WINDOW_SPAN ||
      followed.low > E5 ||
      followed.high < E5
    ) {
      failures.push(
        `free view: did not follow the voice to E5 (${E5}): ${JSON.stringify(followed)}`,
      )
    } else {
      // Past the ease, so the picture is the settled view.
      await settle(600)
      await shoot(page, ctx, 'landscape-sing-followed')
      steps.push(
        `free view: followed the voice up to ${followed.low} to ${followed.high}, still two octaves, E5 inside`,
      )
    }
    await page
      .locator('[data-testid="shell-transport"] [aria-label="Stop"]')
      .click()
    await visible('[data-testid="sing-take-sheet"]', runTimeoutMs)
    await settle(300)
    await measure('sing-take', '[data-testid="sing-take-sheet"]', { end: true })
    // Kept, so Keep, the account offer, rises over the room a beat later
    // (S6 2a, S7b §3.5): on its side it sits in the middle, two columns and
    // 720 wide at most, the room at both ends where there is any.
    await page.locator('[data-testid="sing-take-keep"]').click()
    await hidden('[data-testid="sing-take-sheet"]')
    at = 'on the way to Keep'
    await visible('[data-testid="account-offer"]')
    await settle()
    const offer = '[data-testid="sheet-panel"]'
    await measure('account-offer', offer, { end: true })
    const placed = await page.evaluate((selector) => {
      const r = document.querySelector(selector)?.getBoundingClientRect()
      return r === undefined
        ? null
        : {
            width: r.width,
            left: r.left,
            right: window.innerWidth - r.right,
          }
    }, offer)
    if (
      placed === null ||
      placed.width > 720.5 ||
      Math.abs(placed.left - placed.right) > 1
    ) {
      failures.push(`account offer on its side: ${JSON.stringify(placed)}`)
    } else {
      steps.push(
        `landscape account offer: ${Math.round(placed.width)} px wide, centred, the room showing ${Math.round(placed.left)} px at each end`,
      )
    }
    // Use email hands over to the sign-in sheet's email pane, on its side.
    await page.locator('[data-testid="keep-email"]').click()
    await visible('[data-testid="signin-sheet"][data-pane="email"]')
    await hidden('[data-testid="account-offer"]')
    await page.keyboard.press('Escape')
    await hidden('[data-testid="signin-sheet"]')

    // ── The Ear Lab: Merc's bench, a station, a drill and the report ──
    // The bench is Merc's (EAR_LAB_WITH_MERC): the session bar's chips and
    // the bridge that opened the rack fold away in his room, and a drill
    // opens from a station's sheet.
    at = 'on the way to the Ear Lab'
    await rail('ear')
    await visible('[data-testid="merc-bench"]')
    await measure('ear-lab', null, { end: true })
    const station = '[data-testid="merc-station-sheet"]'
    await page
      .locator('[data-testid="merc-station"][data-faculty="resolution"]')
      .click()
    await visible(station)
    await settle()
    await measure('ear-station', station, { end: true })
    await page
      .locator(`${station} [data-testid="merc-station-row"]`, {
        hasText: 'Hairline',
      })
      .first()
      .click()
    await visible('[data-testid="ear-stage"]')
    await settle(600)
    await measure('ear-drill', '[data-testid="ear-stage"]', { end: true })
    await page.locator('[data-testid="merc-close"]').click()
    // Mid-run, Close asks first (room-policy.ts closeAsksFirst): leave.
    const leave = page.locator('[data-testid="merc-exit"] button').first()
    if (
      await leave
        .waitFor({ state: 'visible', timeout: 3000 })
        .then(() => true)
        .catch(() => false)
    ) {
      await leave.click()
    }
    await hidden('[data-testid="ear-stage"]')
    // The bench opens again where the drill was opened from: the station.
    await visible(station)
    await page.keyboard.press('Escape')
    await hidden(station)
    await page.locator('[data-testid="merc-report"]').click()
    await visible('[data-testid="merc-report-screen"]')
    await settle(600)
    await measure('ear-report', '[data-testid="merc-report-screen"]', {
      end: true,
    })
    await page.locator('[data-testid="merc-report-back"]').click()
    await hidden('[data-testid="merc-report-screen"]')

    // ── Progress ──
    at = 'on the way to Progress'
    await rail('progress')
    // Measured loaded: the skeleton that stands in first has no words in it.
    await page.waitForFunction(
      () =>
        document.querySelector('section[aria-busy="true"]') === null &&
        [...document.querySelectorAll('h1')].some(
          (h) => (h.textContent ?? '').trim() === 'Progress',
        ),
      undefined,
      { timeout: stepTimeoutMs },
    )
    await measure('progress', null, { end: true })

    // ── More, and everything it pushes ──
    at = 'on the way to More'
    await more(null)
    await measure('more', '[role="dialog"][aria-label="More"]', { end: true })
    await page.keyboard.press('Escape')
    await hidden('[data-more-item="settings"]')

    const pushed = '[data-testid="shell-pushed"]'
    await more('settings')
    await visible(pushed)
    await settle()
    await measure('settings', pushed, { end: true })
    // Settings is a stack now (S6): a row pushes a screen of its own over it,
    // and each level is measured the same way before Back walks down it.
    at = 'on the way to Appearance'
    await page.locator('[data-settings-row="appearance"]').click()
    await visible('[data-testid="appearance-screen"]')
    await settle()
    await measure('appearance', pushed)
    await back('[data-testid="appearance-screen"]')
    await visible('[data-testid="settings-screen"]')
    await back(pushed)

    // More's Account tile lands on Account, with Settings under it.
    at = 'on the way to Account'
    await more('account')
    await visible('[data-testid="account-screen"]')
    await settle()
    await measure('account', pushed)
    // The way in is whole as the screen opens: it stood under the three
    // promises, sliced by the screen's edge with the dock over it.
    const wayIn = await page.evaluate(() => {
      const button = document.querySelector('[data-testid="account-sign-in"]')
      const box = button?.getBoundingClientRect()
      if (button == null || box === undefined) return 'missing'
      const x = box.left + box.width / 2
      const reached = [box.top + 2, box.bottom - 2].every((y) =>
        button.contains(document.elementFromPoint(x, y)),
      )
      return reached ? null : `covered or cut, ends at ${box.bottom}`
    })
    if (wayIn !== null) failures.push(`account's way in: ${wayIn}`)
    // Its one button opens the sign-in sheet over it (S6 step 3), measured
    // the way the web dialog it replaced was.
    at = 'on the way to the sign-in sheet'
    await page.locator('[data-testid="account-sign-in"]').click()
    await visible('[data-testid="signin-sheet"]')
    await settle()
    await measure('sign-in', '[role="dialog"][aria-label="Sign in"]', {
      end: true,
    })
    await page.keyboard.press('Escape')
    await hidden('[data-testid="signin-sheet"]')
    await back('[data-testid="account-screen"]')
    await visible('[data-testid="settings-screen"]')
    await back(pushed)

    await more('developer')
    await visible('[data-testid="shell-developer"]')
    await settle()
    // The Audio section says which way the screen is turned and what the
    // insets resolve to, as a phone's copied report will (device round 5).
    at = 'reading the Orientation rows'
    const rows = await page.evaluate(() => {
      const read = (label) =>
        document
          .querySelector(`[data-audio-row="${label}"] dd`)
          ?.textContent?.trim() ?? null
      return { orientation: read('Orientation'), insets: read('Safe insets') }
    })
    const size = `${frame.width} x ${frame.height}`
    const inUse = `in use 0 ${frame.side} ${frame.bottom} ${frame.side}`
    if (
      rows.orientation !== `landscape-primary · ${size}` ||
      !rows.insets?.endsWith(inUse)
    ) {
      failures.push(`developer rows: ${JSON.stringify(rows)}`)
    } else {
      steps.push(
        `landscape developer: Orientation "${rows.orientation}", Safe insets "${rows.insets}"`,
      )
    }
    await measure('developer', '[data-testid="shell-developer"]', { end: true })
    await back('[data-testid="shell-developer"]')

    // ── Piano and Guitar, from More, in a build with them ──
    // Rooms of the phone's own, each at its door.
    const instruments = [
      ['piano', '[data-testid="piano-room"]'],
      ['guitar', '[data-testid="guitar-room"]'],
    ]
    for (const [item, ready] of kit.pianoGuitar ? instruments : []) {
      at = `on the way to ${item}`
      await more(item)
      await visible(ready)
      await settle(600)
      await measure(item, null, { end: true })
    }
    // ── Karaoke, from More: the room on its side (plan S8 D3 A) ──
    // Two columns: the song, the bar and the transport on the left, the
    // lyrics on the right. Measured cued, and again playing, when the rail
    // has stepped aside and zen's bar is down on the home indicator's band.
    // Last, because a song paused in the room is a run: the rail stays
    // aside until it ends, and Back parks it under a session pill.
    at = 'on the way to karaoke'
    const stageButton = (label) =>
      `[data-testid="karaoke-mobile-stage"] button[aria-label="${label}"]`
    await more('karaoke')
    await visible('[data-testid="karaoke-room"]')
    await page
      .locator(`${stageButton('Play')}:not([disabled])`)
      .waitFor({ state: 'visible', timeout: runTimeoutMs })
      .catch(() => {
        throw new Error('no song ready to play in the room')
      })
    await settle(600)
    await measure('karaoke', null, { end: true })
    at = 'reading the two columns'
    const columns = await page.evaluate(readColumns)
    const problems = columnProblems(columns)
    if (problems.length > 0) {
      failures.push(
        `karaoke columns: ${problems.join('; ')} (${JSON.stringify(columns)})`,
      )
    } else {
      steps.push(
        `landscape karaoke: two columns, the song and the transport in ${columns.left.join('..')}, the lyrics in ${columns.lyrics.join('..')}`,
      )
    }
    // Cued, the rail is up (plan §4.2) and runs along the bottom under both
    // columns: the lyrics column has to stop above it, or the line being
    // read is under the rail (review V3).
    at = 'the rail beside the lyrics'
    const railed = await page.evaluate(readRailOverLyrics)
    const px = (b) =>
      b === null
        ? 'none'
        : `[${[b.left, b.top, b.right, b.bottom].map(Math.round).join(', ')}]`
    if (!railed.up || railed.rail === null) {
      failures.push(
        `karaoke cued: the rail is not up before the first play (${JSON.stringify(railed)})`,
      )
    } else if (railed.lyrics === null || overlaps(railed.rail, railed.lyrics)) {
      failures.push(
        `karaoke cued: the rail ${px(railed.rail)} covers the lyrics column ${px(railed.lyrics)}`,
      )
    } else {
      steps.push(
        `landscape karaoke cued: the rail ${px(railed.rail)} is clear of the lyrics column ${px(railed.lyrics)}`,
      )
    }
    at = 'playing on its side'
    await page.locator(stageButton('Play')).click()
    await visible(stageButton('Pause'))
    await settle(1200)
    await measure('karaoke-playing', null)
    await page.locator(stageButton('Pause')).click()
    await visible(stageButton('Play'))

    // The options, and the studio they push, which must not scroll sideways
    // on its side either (plan step 12).
    at = 'on the way to the karaoke options'
    const options = '[role="dialog"][aria-label="Karaoke options"]'
    await page.locator('[data-testid="shell-room-gear"]').click()
    await visible(options)
    await settle()
    await measure('karaoke-options', options, { end: true })
    at = 'on the way to the karaoke studio'
    await page.locator('button[aria-label="Manage songs"]').click()
    await visible('[data-testid="karaoke-studio"]')
    await visible('.history-list-inline .uvr-session-result')
    await settle(600)
    await measure('karaoke-studio', pushed, { end: true })
    const wide = await page.evaluate(readSideways, pushed)
    if (wide.over.length > 0) {
      failures.push(...wide.over.map((line) => `karaoke studio: ${line}`))
    } else {
      steps.push(
        `landscape karaoke studio: none of its ${wide.elements} elements is wider than its box`,
      )
    }
    // A longer language: the room button's words 40% longer must wrap
    // inside their card, not run out of it.
    const longer = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('.session-result-btn-room')]
      for (const button of buttons) {
        for (const node of button.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE || !/\S/u.test(node.data)) {
            continue
          }
          const words = node.data.trim()
          node.data = ` ${words} ${words.slice(0, Math.round(words.length * 0.4))}`
        }
      }
      return buttons.length
    })
    await settle(300)
    const longWide = await page.evaluate(readSideways, pushed)
    if (longer === 0) {
      failures.push('karaoke studio: no "Sing in the Karaoke room" button')
    } else if (longWide.over.length > 0) {
      failures.push(
        ...longWide.over.map(
          (line) => `karaoke studio, its button's words 40% longer: ${line}`,
        ),
      )
    } else {
      steps.push(
        `landscape karaoke studio: with ${longer} room buttons' words 40% longer, still none wider than its box`,
      )
    }
    await shoot(page, ctx, 'landscape-karaoke-studio-longer')
    await back('[data-testid="karaoke-studio"]')
    await visible('[data-testid="karaoke-room"]')
  } catch (error) {
    failures.push(`${at}: ${error.message.split('\n')[0]}`)
  } finally {
    await context.close()
  }
  if (failures.length > 0) throw new Error(failures.join('; '))
  return steps.map((step) => `[${frame.width}x${frame.height}] ${step}`)
}
