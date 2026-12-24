// ============================================================
// Party TV view — draws the lobby, the intro, the queue and the button row
// ============================================================
//
// Everything on screen follows from one TvView, so what the TV shows never
// depends on how it got there.

import type { PublicItem, PublicPlayed, PublicState } from '../src/protocol'
import { bestOf, cheersLine, cheersOf, loudestOf, setList, setListLine, } from '../src/set-list'
import { displayTitle } from '../src/title-text'
import { byId, escapeHtml, setHtml, setText } from './common'
import type { ScoreOrb } from './score-orb'
import { createScoreOrb } from './score-orb'
import type { ScoreSky } from './score-sky'
import { createScoreSky } from './score-sky'
import type { AfterCard } from './tv-after'
import type { TvSession } from './tv-saved'
import { renderBigCode } from './tv-session'
import type { WaitingCard } from './tv-waiting'
import type { VoicePrint } from './voice-print'

export type Screen =
  | 'loading'
  | 'welcome'
  | 'idle'
  | 'waiting'
  | 'intro'
  | 'playing'
  | 'score'
  | 'ended'
  | 'moved'
  | 'error'

export interface TvView {
  screen: Screen
  session: TvSession | null
  party: PublicState | null
  /** The song on stage, or being called up. */
  current: PublicItem | null
  /** What "Sing again" brings back. */
  again: PublicPlayed | null
  /** The singer's phone is the microphone. */
  mic: boolean
  /** The song that just ended, when it has a score or cheers. */
  after: AfterCard | null
  online: boolean
  wasOnline: boolean
  /** A song of ours is up, on our own stage. */
  song: boolean
  /** The picture takes the screen and the queue steps aside. */
  wide: boolean
  /** What this page asked for counts before the room has said it. */
  paused: boolean
  /** Nothing but the picture: nobody has touched the remote for a while. */
  bare: boolean
  hostCode: boolean
  skipArmed: boolean
  /** The browser won't start this song without a press. */
  stuck: boolean
  notice: string
  introLine: string
  /** The next song, still on its singer's phone. */
  waiting: WaitingCard | null
  /** A phone's song that doesn't come through. */
  isStuck(item: PublicItem): boolean
  /** The singer's voice through a song, where this page heard it. */
  print(itemId: string): VoicePrint | null
}

const QUEUE_ROWS = 8

const phoneIcon = (kind: string, label: string): string =>
  `<svg class="${kind}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label}"><rect x="6" y="2" width="12" height="20" rx="2.5" /><path d="M12 18h.01" /></svg>`
const ICON_PHONE = phoneIcon('on-phone', 'Still on the phone')
const ICON_STUCK = phoneIcon('on-phone is-stuck', 'Can’t reach the phone')

const ICON_CHEER =
  '<svg class="cheer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" role="img" aria-label="Cheers" focusable="false"><path d="M12 9h.01M12 5V2.5M16 9h2.5M8 9H5.5M14.8 6.2l1.8-1.8M9.2 6.2 7.4 4.4M14.8 11.8l1.8 1.8M9.2 11.8l-1.8 1.8M12 13.5c.3 2.7-.1 5.3-.8 8" /></svg>'

const ICON_MIC =
  '<svg class="mic-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" /></svg>'

// ── Lobby ────────────────────────────────────────────────────

/** Songs already waiting for the first OK. */
function songsWaiting(party: PublicState | null): number {
  if (party === null) return 0
  return party.queue.length + (party.current === null ? 0 : 1)
}

function joinTitle(view: TvView): string {
  if (view.hostCode) return 'Scan to host'
  if (songsWaiting(view.party) > 0) return 'Scan to add yours'
  if (view.screen !== 'idle') return 'Scan to add songs'
  return view.party !== null && view.party.history.length > 0
    ? 'Scan to add the next song'
    : 'Scan to add the first song'
}

/** The small line above the headline. */
function joinCount(view: TvView): string {
  const waiting = view.screen === 'welcome' ? songsWaiting(view.party) : 0
  if (waiting === 0) return ''
  return waiting === 1 ? '1 song waiting' : `${waiting} songs waiting`
}

/** Who is in, by name: "Marta, Ivo and 3 more are in". */
function joinPeople(party: PublicState | null): string {
  const names = (party === null ? [] : party.guests)
    .filter((guest) => guest.online)
    .map((guest) => guest.name)
  const [first, second, third] = names
  if (first === undefined) return ''
  if (second === undefined) return `${first} is in`
  if (third === undefined) return `${first} and ${second} are in`
  return names.length === 3
    ? `${first}, ${second} and ${third} are in`
    : `${first}, ${second} and ${names.length - 2} more are in`
}

function renderLobby(view: TvView): void {
  setText('join-count', joinCount(view))
  setText('join-title', joinTitle(view))
  setText('join-people', joinPeople(view.party))
  byId('join-alt').style.display = view.hostCode ? 'none' : ''
  if (view.session !== null) renderBigCode(view.session, view.hostCode)
}

// ── Intro ────────────────────────────────────────────────────

function renderIntro(view: TvView): void {
  if (view.current === null) return
  setText('intro-singer', view.current.guestName)
  setText('intro-title', displayTitle(view.current.title))
  setText('intro-by', view.current.by)
  setHtml('intro-mic', view.mic ? `${ICON_MIC}Mic on` : '')
  const isNumber = /^\d+$/.test(view.introLine)
  const count = byId('intro-count')
  count.textContent = view.introLine
  count.className = isNumber ? 'intro-count is-number' : 'intro-count'
}

// ── The next song is still on a phone ────────────────────────

function renderWaiting(view: TvView): void {
  const card = view.waiting
  if (card === null) return
  setText('waiting-singer', card.item.guestName)
  setText('waiting-title', displayTitle(card.item.title))
  setText('waiting-line', card.line)
  setText('waiting-help', card.help)
  const trip = byId('waiting-trip')
  trip.className = `trip${card.share === null ? '' : ' is-moving'}${card.isStuck ? ' is-stuck' : ''}`
  // The way from the phone has no part in it when YouTube is to blame.
  const isRefused = card.item.arrival === 'refused'
  byId('waiting').className =
    `intro${card.isStuck ? ' is-stuck' : ''}${isRefused ? ' is-refused' : ''}`
  byId('waiting-share').style.width = `${Math.round((card.share ?? 0) * 100)}%`
}

// ── Score ────────────────────────────────────────────────────

/** What has to stay readable while sparks fly behind it. */
const SCORE_WORDS = ['score-singer', 'score-title']
const NIGHT_WORDS = [
  'brand',
  'ended-title',
  'ended-count',
  'best-label',
  'best-singer',
  'best-title',
  'set-list',
  'new-party',
]

let scoreOrb: ScoreOrb | null = null
let bestOrb: ScoreOrb | null = null
let sky: ScoreSky | null = null

const orbIn = (id: string): HTMLElement =>
  byId(id).firstElementChild as HTMLElement

/** The count jumps a little with every cheer that comes in. */
function renderCheers(cheers: number): void {
  const host = byId('score-cheers')
  const words = cheers === 0 ? '' : cheersLine(cheers)
  if (host.textContent === words) return
  const [count, what] = words.split(' ')
  setHtml(
    'score-cheers',
    words === '' ? '' : `<span class="count">${count}</span> ${what}`,
  )
}

/** Both screens with a score on them have the same sky. */
function skyOf(): ScoreSky {
  if (sky === null) sky = createScoreSky(byId('sky'))
  return sky
}

function renderScore(view: TvView): void {
  if (scoreOrb === null) scoreOrb = createScoreOrb(byId('score-orb'))
  const card = view.screen === 'score' ? view.after : null
  if (card !== null) {
    byId('score').className =
      card.score === null ? 'intro score is-cheered' : 'intro score'
    setText('score-singer', card.item.guestName)
    setText('score-title', displayTitle(card.item.title))
    renderCheers(card.cheers)
  }
  if (card === null || card.score === null) {
    scoreOrb.clear()
    if (view.screen !== 'ended') skyOf().clear()
    return
  }
  scoreOrb.show(card.item.id, card.score)
  skyOf().play(card.item.id, {
    scene: 'score',
    orb: orbIn('score-orb'),
    score: card.score,
    print: view.print(card.item.id),
    quiet: SCORE_WORDS.map((id) => byId(id)),
  })
}

// ── Queue ────────────────────────────────────────────────────

function nowLabel(view: TvView): string {
  if (view.stuck) return 'Up now'
  return view.paused ? 'Paused' : 'Now singing'
}

type Stuck = TvView['isStuck']

/** Over the list while the stage itself says who is up next. */
const THEN = 'Then'

function whereabouts(item: PublicItem, isStuck: Stuck): string {
  if (item.arrival === 'here' || item.arrival === 'refused') return ''
  return isStuck(item) ? ICON_STUCK : ICON_PHONE
}

/** A singer's name in the queue, and what keeps their song. */
function whoHtml(item: PublicItem, isFirst: boolean, isStuck: Stuck): string {
  const name = `${escapeHtml(item.guestName)}${whereabouts(item, isStuck)}`
  if (item.arrival !== 'refused') return `<span class="who">${name}</span>`
  return isFirst
    ? `<span class="who is-waiting"><span class="name">${name}</span> <span class="waits">Waits for YouTube</span></span>`
    : `<span class="who">${name}</span><span class="waits">waits</span>`
}

function nextHtml(
  label: string,
  queue: PublicItem[],
  shown: number,
  isStuck: Stuck,
): string {
  const head = `<div class="label">${label}</div>`
  if (queue.length === 0)
    return label === THEN ? '' : `${head}<p class="empty">Nothing yet</p>`
  // The next singer gets two lines; one line each for those after.
  const rows = queue
    .slice(0, shown)
    .map(
      (item, index) =>
        `<li${index === 0 ? ' class="is-first"' : ''}>${whoHtml(item, index === 0, isStuck)}<span class="what">${escapeHtml(displayTitle(item.title))}</span></li>`,
    )
    .join('')
  const more =
    queue.length > shown
      ? `<li class="more">and ${queue.length - shown} more</li>`
      : ''
  return `${head}<ol>${rows}${more}</ol>`
}

let fittedFor = ''

/** As many rows as fit whole, and the rest as a number. */
function renderNext(label: string, queue: PublicItem[], isStuck: Stuck): void {
  const box = byId('next')
  // Measuring costs a TV a layout, so only when the rows or the room changed.
  const fit = `${label} ${box.clientHeight} ${queue.map((item) => `${item.id}${item.guestName}${item.arrival}${isStuck(item)}`).join(' ')}`
  if (fit === fittedFor) return
  fittedFor = fit
  for (let shown = QUEUE_ROWS; shown > 0; shown -= 1) {
    setHtml('next', nextHtml(label, queue, shown, isStuck))
    if (box.clientHeight === 0 || box.scrollHeight <= box.clientHeight + 1)
      return
  }
}

function renderSide(view: TvView): void {
  const current = view.current
  setHtml(
    'now',
    current === null
      ? ''
      : `<div class="label">${nowLabel(view)}</div>` +
          `<div class="singer">${escapeHtml(current.guestName)}${view.mic ? ICON_MIC : ''}</div>` +
          `<div class="song">${escapeHtml(displayTitle(current.title))}</div>`,
  )
  const { waiting } = view
  // Then the stage itself says who is on, or up next.
  const isOnStage = view.screen === 'intro' || waiting !== null
  byId('now').style.display = isOnStage ? 'none' : ''
  const queue = view.party === null ? [] : view.party.queue
  renderNext(
    waiting === null ? 'Up next' : THEN,
    queue.filter((item) => waiting === null || item.id !== waiting.item.id),
    view.isStuck,
  )
}

// ── The end ──────────────────────────────────────────────────

/** More songs than this stand in two columns, and this few in larger type. */
const ONE_COLUMN = 8
const SHORT_NIGHT = 5

type Best = ReturnType<typeof bestOf>
type Loudest = ReturnType<typeof loudestOf>

/** Beside the list: the best score, or else the song they cheered for most. */
function renderBest(best: Best, loudest: Loudest): void {
  if (bestOrb === null) bestOrb = createScoreOrb(byId('best-orb'))
  const song = best ?? loudest
  if (song !== null) {
    setText('best-singer', song.guestName)
    setText('best-title', displayTitle(song.title))
  }
  if (best !== null) {
    byId('best').className = 'best'
    setText('best-label', 'Tonight’s best')
    bestOrb.show(best.id, best.score)
    return
  }
  bestOrb.clear()
  byId('best').className =
    loudest === null ? 'best is-hidden' : 'best is-cheered'
  if (loudest === null) return
  setText('best-label', 'Loudest cheers')
  setText('best-cheers', String(loudest.cheers))
}

/** A song nobody scored has a dash, among others that have a score. */
function hitOf(score: number | null, isScored: boolean): string {
  if (score !== null) return `<span class="hit">${score}%</span>`
  return `<span class="hit is-unscored">${isScored ? '–' : ''}</span>`
}

function cheersCell(song: PublicPlayed, isCheered: boolean): string {
  if (!isCheered) return ''
  const cheers = cheersOf(song)
  return `<span class="cheers">${cheers === 0 ? '' : `${ICON_CHEER}${cheers}`}</span>`
}

function renderSetList(songs: ReturnType<typeof setList>): void {
  const isScored = songs.some(({ score }) => score !== null)
  const isCheered = songs.some((song) => cheersOf(song) > 0)
  let columns = 'set-list'
  if (songs.length > ONE_COLUMN) columns = 'set-list is-long'
  else if (songs.length <= SHORT_NIGHT) columns = 'set-list is-short'
  byId('set-list').className = columns
  setHtml(
    'set-list',
    songs
      .map(
        (song) =>
          `<li><span class="who">${escapeHtml(song.guestName)}</span>` +
          `<span class="what">${escapeHtml(displayTitle(song.title))}</span>` +
          `${cheersCell(song, isCheered)}${hitOf(song.score, isScored)}</li>`,
      )
      .join(''),
  )
}

function playNight(view: TvView, best: Best): void {
  skyOf().play('night', {
    scene: 'night',
    orb: best === null ? null : orbIn('best-orb'),
    score: best === null ? 0 : best.score,
    print: best === null ? null : view.print(best.id),
    quiet: NIGHT_WORDS.map((id) => byId(id)),
  })
}

function renderEnd(view: TvView): void {
  const songs = view.screen === 'ended' ? setList(view.party) : []
  // Two columns of songs need the room the orb would take.
  const isLong = songs.length > ONE_COLUMN
  const best = isLong ? null : bestOf(songs)
  renderBest(best, isLong ? null : loudestOf(songs))
  setText(
    'ended-title',
    songs.length === 0 ? 'This party is over' : 'Good night',
  )
  setText('ended-count', setListLine(songs))
  renderSetList(songs)
  if (view.screen !== 'ended') return
  // Last, when the page stands: the sky finds its way by the words on it.
  if (songs.length === 0) skyOf().clear()
  else playNight(view, best)
}

// ── Button row ───────────────────────────────────────────────

function pill(id: string, shown: boolean, state = ''): void {
  byId(id).className = `pill${state}${shown ? '' : ' is-hidden'}`
}

function renderPills(view: TvView): void {
  const lobby = view.screen === 'welcome' || view.screen === 'idle'
  const playing = view.screen === 'playing'
  const plays = !playing || view.paused || view.stuck
  if (view.screen === 'waiting') {
    const isRefused = view.waiting?.item.arrival === 'refused'
    setText('pill-ok-label', isRefused ? 'Try again' : 'Try now')
    pill(
      'pill-ok',
      view.waiting !== null && view.waiting.isStuck,
      ' shows-again is-primary',
    )
  } else {
    setText('pill-ok-label', !playing ? 'Start now' : plays ? 'Play' : 'Pause')
    pill(
      'pill-ok',
      !lobby,
      `${plays ? ' shows-play' : ''}${playing && plays ? ' is-primary' : ''}`,
    )
  }
  setText('pill-skip-label', view.skipArmed ? 'Press again to skip' : 'Skip')
  pill('pill-skip', !lobby, view.skipArmed ? ' is-armed' : '')
  setText('pill-wide-label', view.wide ? 'Show queue' : 'Full screen')
  pill('pill-wide', playing, view.wide ? ' is-on' : '')
  const again = view.screen === 'idle' ? view.again : null
  setText('pill-again-title', again === null ? '' : displayTitle(again.title))
  pill('pill-again', again !== null)
  setText('pill-host-label', view.hostCode ? 'Party code' : 'Host code')
  pill('pill-host', lobby || view.screen === 'waiting')
}

/** A notice takes the row; the buttons come back when it clears. */
function renderRow(view: TvView): void {
  setText('hint-text', view.notice)
  const pills =
    view.notice === '' &&
    ['welcome', 'idle', 'waiting', 'intro', 'playing'].indexOf(view.screen) !==
      -1
  byId('hint').className =
    `hint${view.notice === '' ? '' : ' is-alert'}${pills ? ' has-controls' : ''}`
  if (pills) renderPills(view)
}

export function renderTv(view: TvView): void {
  const playing = view.screen === 'playing'
  document.body.className =
    `screen-${view.screen}${view.song ? ' is-song' : ''}` +
    `${playing && view.wide ? ' is-wide' : ''}` +
    `${playing && view.wide && view.bare ? ' is-bare' : ''}`
  // The mark's waterline and the pill beside it show while there is no
  // connection; a party that works needs no word about it.
  byId('top').className = view.online ? 'top is-online' : 'top is-waiting'
  setText('conn', view.wasOnline ? 'Reconnecting' : 'Connecting')
  renderLobby(view)
  renderIntro(view)
  renderWaiting(view)
  renderScore(view)
  renderSide(view)
  renderRow(view)
  renderEnd(view)
}
