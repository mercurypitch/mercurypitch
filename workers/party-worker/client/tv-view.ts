// ============================================================
// Party TV view — draws the lobby, the intro, the queue and the button row
// ============================================================
//
// Everything on screen follows from one TvView, so what the TV shows never
// depends on how it got there.

import type { PublicGuest, PublicItem, PublicPlayed, PublicState, } from '../src/protocol'
import type { Fan } from '../src/set-list'
import { bestOf, cheersLine, cheersOf, fansOf, favouriteOf, setList, setListLine, } from '../src/set-list'
import { displayTitle } from '../src/title-text'
import { byId, escapeHtml, movesLess, setHtml, setText } from './common'
import { inkAttr, nameHtml, namesHtml, setName } from './guest-light'
import type { ScoreOrb } from './score-orb'
import { createScoreOrb } from './score-orb'
import { COUNT_SEC, VOICE_SHOW } from './score-show'
import type { ScoreSky } from './score-sky'
import { createScoreSky } from './score-sky'
import type { AfterCard } from './tv-after'
import type { OriginalView } from './tv-original'
import type { SongState, TvQueue } from './tv-queue'
import { createTvQueue } from './tv-queue'
import { showOf } from './tv-queue-line'
import type { TvSession } from './tv-saved'
import { FAST_COUNT_SEC, glideVertically, isScoreBarHidden, isSkyWaiting, renderScoreBar, REPLAY_COUNT_SEC, resetScoreGlide, setScoreSkyWaiting, } from './tv-score-bar'
import { renderBigCode } from './tv-session'
import type { WaitingCard } from './tv-waiting'
import type { VoicePrint } from './voice-print'

export { glideVertically, isScoreBarHidden, REPLAY_COUNT_SEC }

export type Screen =
  | 'loading'
  | 'welcome'
  | 'idle'
  | 'waiting'
  | 'intro'
  | 'playing'
  | 'score'
  | 'board'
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
  /** The scoreboard can come up. */
  hasBoard: boolean
  /** A song of ours is up, on our own stage. */
  song: boolean
  /** The picture takes the screen and the queue steps aside. */
  wide: boolean
  /** The artist's own voice, on or off and how loud. */
  original: OriginalView
  /** What this page asked for counts before the room has said it. */
  paused: boolean
  /** Nothing but the picture: nobody has touched the remote for a while. */
  bare: boolean
  hostCode: boolean
  skipArmed: boolean
  /** The browser won't start this song without a press. */
  stuck: boolean
  notice: string
  /** Stands there where no notice does. */
  thanks: string
  introLine: string
  /** Remaining intro countdown in ms while counting, else null. */
  introLeftMs?: number | null
  /** The next song, still on its singer's phone. */
  waiting: WaitingCard | null
  /** Somebody pressed "Try again" for it, and it hasn't failed since. */
  isTrying: boolean
  /** A phone's song that doesn't come through. */
  isStuck(item: PublicItem): boolean
  /** The singer's voice through a song, where this page heard it. */
  print(itemId: string): VoicePrint | null
  /** The night is over, and had no score: its cheers go up once more. */
  encore(fans: readonly Fan[]): void
}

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

function renderLobby(view: TvView): void {
  setText('join-title', joinTitle(view))

  byId('join-alt').style.display = view.hostCode ? 'none' : ''
  if (view.session !== null) renderBigCode(view.session, view.hostCode)
}

// ── Intro ────────────────────────────────────────────────────

function renderIntro(view: TvView): void {
  if (view.screen !== 'intro' || view.current === null) return
  setName('intro-singer', view.current)
  setText('intro-title', displayTitle(view.current.title))
  setText('intro-by', view.current.by)
  setHtml('intro-mic', view.mic ? `${ICON_MIC}Mic on` : '')
  // The singer's glass has the number (tv-queue.ts).
  const isCounting = /^\d+$/.test(view.introLine)
  setText('intro-count', isCounting ? 'Starts in' : view.introLine)
}

// ── The next song is still on a phone ────────────────────────

function renderWaiting(view: TvView): void {
  const card = view.waiting
  if (card === null) return
  setName('waiting-singer', card.item)
  setText('waiting-title', displayTitle(card.item.title))
  setText('waiting-line', card.line)
  setText('waiting-help', card.help)
  byId('waiting').className = `intro${card.isStuck ? ' is-stuck' : ''}`
}

let queue: TvQueue | null = null
let lastView: TvView | null = null

// ── Score ────────────────────────────────────────────────────

/** What has to stay readable while sparks fly behind it. */
export const SCORE_WORDS = [
  'score-singer',
  'score-title',
  'score-fans',
  'score-next-box',
  'score-act',
]
const NIGHT_WORDS = [
  'brand',
  'ended-title',
  'ended-count',
  'best-label',
  'best-singer',
  'best-title',
  'set-list',
  'new-party',
  'ended-games',
]

let scoreOrb: ScoreOrb | null = null
let bestOrb: ScoreOrb | null = null
let sky: ScoreSky | null = null

const orbIn = (id: string): HTMLElement =>
  byId(id).firstElementChild as HTMLElement

/** The most who fit in a line with what each of them cheered. */
const MOST_FANS = 5

/** "Ben 4  Mia 2", and "and 3 more" when they don't all fit. The number of the
 * only one is the count above. */
function fansHtml(fans: readonly Fan[]): string {
  if (fans.length === 1) return `from ${nameHtml(fans[0])}`
  const shown = fans.length > MOST_FANS ? MOST_FANS - 1 : fans.length
  const more = fans.length - shown
  const names = fans
    .slice(0, shown)
    .map(
      (fan) => `<span class="fan">${nameHtml(fan)}<b>${fan.count}</b></span>`,
    )
    .join('')
  return more === 0
    ? names
    : `${names}<span class="fan">and ${more} more</span>`
}

/** What the others cheered. Without an orb the count has its place, and jumps
 * a little with every cheer that comes in. An uncheered unscored song leaves
 * both empty rather than showing "0 cheers" or "0%". */
function renderCheers(
  { cheers, score, voice }: AfterCard,
  guests: readonly PublicGuest[],
): void {
  const hasOrb = score !== null || voice !== undefined
  const total = cheersOf({ cheers })
  const line = cheersLine(total)
  const fans = fansOf([{ cheers }], guests)
  const [count, what] = line.split(/\s/)
  setHtml(
    'score-count',
    hasOrb || total === 0 ? '' : `<span class="count">${count}</span> ${what}`,
  )
  let who = ''
  if (!hasOrb) who = total === 0 ? '' : fansHtml(fans)
  else if (fans.length > 0) who = `${line} from ${namesHtml(fans)}`
  setHtml('score-fans', who)
}

let scoreSkyKey: string | null = null
let lastCheeredItem = ''
let lastCheerTotal = 0
let scoreCheeringIn = false

/** Both screens with a score on them have the same sky. */
function skyOf(): ScoreSky {
  if (sky === null) sky = createScoreSky(byId('sky'))
  return sky
}

function scoreCardClassName(hasOrb: boolean): string {
  if (hasOrb) return 'intro score has-orb'
  return scoreCheeringIn
    ? 'intro score is-cheered is-cheering-in'
    : 'intro score is-cheered'
}

function updateScoreHeader(
  card: AfterCard | null,
  hasOrb: boolean,
  guests: readonly PublicGuest[],
): void {
  if (card === null) {
    lastCheeredItem = ''
    lastCheerTotal = 0
    scoreCheeringIn = false
    resetScoreGlide()
    return
  }
  const total = cheersOf({ cheers: card.cheers })
  const glideFirstCheer =
    !hasOrb &&
    card.item.id === lastCheeredItem &&
    lastCheerTotal === 0 &&
    total > 0
  if (hasOrb || card.item.id !== lastCheeredItem) {
    resetScoreGlide()
    scoreCheeringIn = false
  }
  if (glideFirstCheer) scoreCheeringIn = true
  const glideEls = [byId('score-singer'), byId('score-title')]
  const beforeTops = glideFirstCheer
    ? glideEls.map((el) => el.getBoundingClientRect().top)
    : []
  byId('score').className = scoreCardClassName(hasOrb)
  setName('score-singer', card.item)
  setText('score-title', displayTitle(card.item.title))
  renderCheers(card, guests)
  if (glideFirstCheer) {
    glideVertically(byId('score'), glideEls, beforeTops, movesLess())
  }
  lastCheeredItem = hasOrb ? '' : card.item.id
  lastCheerTotal = hasOrb ? 0 : total
}

function scoreCountSec(card: AfterCard): number {
  if (card.room?.replay === true) return REPLAY_COUNT_SEC
  if (card.room !== undefined && card.room.revealMs === 0) return FAST_COUNT_SEC
  return COUNT_SEC
}

const showOfScore = ({ item, room }: AfterCard): string =>
  room?.replay === true ? `replay:${item.id}` : item.id

/** Not for a song shown once more, nor on a TV page that was loaded anew. */
const hasFullShow = ({ room }: AfterCard): boolean =>
  room === undefined || (room.replay !== true && room.revealMs !== 0)

function playScoreOrbAndSky(
  view: TvView,
  card: AfterCard,
  orb: ScoreOrb,
): void {
  const countSec = scoreCountSec(card)
  const key = showOfScore(card)
  if (key !== scoreSkyKey) {
    setScoreSkyWaiting(hasFullShow(card))
    scoreSkyKey = key
  }
  renderScoreBar(card)
  orb.show(key, card.score, card.voice, countSec)
  skyOf().play(key, {
    scene: 'score',
    orb: orbIn('score-orb'),
    score: card.score ?? VOICE_SHOW,
    print: view.print(card.item.id),
    quiet: SCORE_WORDS.map((id) => byId(id)),
    countSec,
    onDone: () => {
      if (scoreSkyKey !== key) return
      setScoreSkyWaiting(false)
      tickScore(lastView?.after ?? card)
    },
  })
}

const hasOrb = (card: AfterCard | null): card is AfterCard =>
  card !== null && (card.score !== null || card.voice !== undefined)

/** Who is next waits for the score's show, also while the singer's glass is
 * still on its way there. */
function expectShow(view: TvView): void {
  const card = view.screen === 'score' ? view.after : null
  if (hasOrb(card) && showOfScore(card) !== scoreSkyKey)
    setScoreSkyWaiting(hasFullShow(card))
}

let orbTimer = 0

function renderScore(view: TvView): void {
  if (scoreOrb === null) scoreOrb = createScoreOrb(byId('score-orb'))
  const card = view.screen === 'score' ? view.after : null
  window.clearTimeout(orbTimer)
  const guests = view.party === null ? [] : view.party.guests
  updateScoreHeader(card, hasOrb(card), guests)
  if (!hasOrb(card)) {
    scoreSkyKey = null
    setScoreSkyWaiting(false)
    renderScoreBar(card)
    scoreOrb.clear()
    if (view.screen !== 'ended') skyOf().clear()
    return
  }
  // The singer's glass becomes the orb: the count begins as it gets there.
  const wait = queue === null ? 0 : queue.orbIn()
  if (wait > 0) {
    scoreOrb.clear()
    orbTimer = window.setTimeout(() => {
      if (lastView !== null) renderScore(lastView)
    }, wait)
  } else playScoreOrbAndSky(view, card, scoreOrb)
}

// ── Queue ────────────────────────────────────────────────────

function renderQueue(view: TvView): void {
  lastView = view
  if (queue === null) queue = createTvQueue(movesLess())
  const { after } = view
  queue.show(
    showOf(view, after !== null && isScoreBarHidden(after, isSkyWaiting())),
  )
}

/** Between two songs: the time that is left, and who is next, as soon as the
 * score has had its show. */
export function tickScore(card: AfterCard | null): void {
  renderScoreBar(card)
  if (card === null || lastView === null) return
  renderQueue({ ...lastView, after: card })
}

/** Once a second, during a song: how it goes, for the glasses. */
export const followSong = (song: SongState): void => queue?.follow(song)

// ── The end ──────────────────────────────────────────────────

/** More songs than this stand in two columns, this few in larger type, and
 * these beside the orb and not below the portrait. */
const ONE_COLUMN = 8
const SHORT_NIGHT = 5
const FEW_SONGS = 3
/** A name longer than this many letters is cut there. */
const LONG_NAME = 12

type Best = ReturnType<typeof bestOf>

/** Beside the list: the best score, or else the song they cheered for most. */
function renderBest(best: Best, favourite: PublicPlayed | null): void {
  if (bestOrb === null) bestOrb = createScoreOrb(byId('best-orb'))
  const song = best ?? favourite
  if (song !== null) {
    setName('best-singer', song)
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
    favourite === null ? 'best is-hidden' : 'best is-cheered'
  if (favourite === null) return
  const [count, what] = cheersLine(cheersOf(favourite)).split(/\s/)
  setText('best-label', 'Most cheers')
  setHtml('best-cheers', `<span class="count">${count}</span> ${what}`)
}

/** Nobody's last word of the night in front of everybody is that they missed
 * more notes than they hit. Their phone still tells them. */
const WORTH_SHOWING = 50

/** The scores and the cheers of a night stand in two columns, each there if any
 * of its songs has something in it. */
function cellHtml(
  name: string,
  songs: readonly PublicPlayed[],
  textOf: (song: PublicPlayed) => string,
): (song: PublicPlayed) => string {
  if (songs.every((song) => textOf(song) === '')) return () => ''
  return (song) => `<span class="${name}">${textOf(song)}</span>`
}

/** `marked` is the song that stands out of a long list. */
function renderSetList(
  songs: readonly PublicPlayed[],
  marked: PublicPlayed | null,
): void {
  let columns = 'set-list'
  if (songs.length > ONE_COLUMN) columns = 'set-list is-long'
  else if (songs.length <= FEW_SONGS) columns = 'set-list is-short is-few'
  else if (songs.length <= SHORT_NIGHT) columns = 'set-list is-short'
  const list = byId('set-list')
  list.className = columns
  const longest = Math.max(0, ...songs.map(({ guestName }) => guestName.length))
  list.style.setProperty('--longest', String(Math.min(LONG_NAME, longest)))
  const cheersCell = cellHtml('cheers', songs, (song) =>
    cheersOf(song) === 0 ? '' : cheersLine(cheersOf(song)),
  )
  const hitCell = cellHtml('hit', songs, ({ score }) =>
    score === null || score < WORTH_SHOWING ? '' : `${score}%`,
  )
  const badge = `<span class="badge">${marked?.score == null ? 'Most cheers' : 'Best'}</span>`
  setHtml(
    'set-list',
    songs
      .map((song) => {
        const isMarked = marked !== null && song.id === marked.id
        return (
          `<li${isMarked ? ' class="is-best"' : ''}>` +
          `<span class="who" ${inkAttr(song.guestId)}>${escapeHtml(song.guestName)}</span>` +
          `<span class="what">${escapeHtml(displayTitle(song.title))}</span>` +
          `${isMarked ? badge : ''}${cheersCell(song)}${hitCell(song)}</li>`
        )
      })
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
  const top = bestOf(
    songs.filter(({ score }) => score !== null && score >= WORTH_SHOWING),
  )
  const best = isLong ? null : top
  renderBest(best, isLong ? null : favouriteOf(songs))
  setText(
    'ended-title',
    songs.length === 0 ? 'This party is over' : 'Good night',
  )
  setText('ended-count', setListLine(songs))
  renderSetList(songs, isLong ? (top ?? favouriteOf(songs)) : null)
  if (view.screen !== 'ended') return
  // Last, when the page stands: the sky finds its way by the words on it.
  if (songs.length === 0) skyOf().clear()
  else playNight(view, best)
  if (top === null && view.party !== null)
    view.encore(fansOf(songs, view.party.guests))
}

// ── Button row ───────────────────────────────────────────────

function pill(id: string, shown: boolean, state = ''): void {
  byId(id).className = `pill${state}${shown ? '' : ' is-hidden'}`
}

/** The button alone while the slider is closed, and its slider beside it for a
 * few seconds after a change or press. */
function renderOriginal(original: OriginalView, playing: boolean): void {
  const { here, on, level, hasArrows } = original
  const shown = playing && here
  const open = shown && hasArrows
  byId('original-group').className = shown
    ? 'original-group'
    : 'original-group is-hidden'
  pill('pill-original', shown, on ? ' is-lit' : '')
  byId('original-slider').className =
    `slider${open ? ' has-arrows' : ' is-hidden'}${on ? '' : ' is-off'}`
  byId('original-off').setAttribute('aria-pressed', String(!on))
  byId('original-keys').className = open
    ? 'slider-keys'
    : 'slider-keys is-hidden'
  // The track runs from 5 to 95 (tv.css).
  byId('original-knob').style.left = `${((level - 5) / 90) * 100}%`
}

function renderOkPill(view: TvView, lobby: boolean, playing: boolean): void {
  if (view.screen === 'board') {
    setText('pill-ok-label', 'Close scoreboard')
    pill('pill-ok', true, ' shows-close')
    return
  }
  if (view.screen === 'waiting') {
    const isStuck = view.waiting !== null && view.waiting.isStuck
    setText('pill-ok-label', 'Try again')
    // Under a second press of it there would be Skip.
    pill(
      'pill-ok',
      isStuck || view.isTrying,
      ` shows-again ${isStuck ? 'is-primary' : 'is-trying'}`,
    )
    return
  }
  const plays = !playing || view.paused || view.stuck
  const label = !playing ? 'Start now' : plays ? 'Play' : 'Pause'
  const state = `${plays ? ' shows-play' : ''}${playing && plays ? ' is-primary' : ''}`
  setText('pill-ok-label', label)
  pill('pill-ok', !lobby, state)
}

function renderPills(view: TvView): void {
  const isBoard = view.screen === 'board'
  const lobby = view.screen === 'welcome' || view.screen === 'idle'
  const playing = view.screen === 'playing'
  renderOkPill(view, lobby, playing)
  setText('pill-skip-label', view.skipArmed ? 'Press again to skip' : 'Skip')
  pill('pill-skip', !lobby && !isBoard, view.skipArmed ? ' is-armed' : '')
  setText('pill-wide-label', view.wide ? 'Show queue' : 'Full screen')
  pill('pill-wide', playing, view.wide ? ' is-on' : '')
  renderOriginal(view.original, playing)
  const again = view.screen === 'idle' ? view.again : null
  setText('pill-again-title', again === null ? '' : displayTitle(again.title))
  pill('pill-again', again !== null)
  setText('pill-host-label', view.hostCode ? 'Party code' : 'Host code')
  pill('pill-host', lobby || view.screen === 'waiting')
  pill('pill-board', view.hasBoard && !isBoard)
}

/** The others say on the page itself what the remote does. */
const PILL_SCREENS: readonly Screen[] = [
  'welcome',
  'idle',
  'waiting',
  'intro',
  'playing',
  'board',
]

/** A notice takes the row; the buttons come back when it clears. On the
 * scoreboard the one that closes it stays. */
function renderRow(view: TvView): void {
  const said = view.notice || view.thanks
  setText('hint-text', said)
  byId('hint-text').className =
    `hint-text${view.notice === '' && said !== '' ? ' is-thanks' : ''}`
  const pills =
    (said === '' || view.screen === 'board') &&
    PILL_SCREENS.indexOf(view.screen) !== -1
  byId('hint').className =
    `hint${said === '' ? '' : ' is-alert'}${pills ? ' has-controls' : ''}`
  if (pills) renderPills(view)
}

export function renderTv(view: TvView): void {
  const playing = view.screen === 'playing'
  // The lyrics panel puts these on and takes them off itself. Without them here
  // the queue would be counted for a column that isn't there.
  const lyrics = ['has-video-lyrics', 'is-vl-below']
    .filter((name) => document.body.classList.contains(name))
    .map((name) => ` ${name}`)
    .join('')
  document.body.className =
    `screen-${view.screen}${view.song ? ' is-song' : ''}` +
    `${playing && view.wide ? ' is-wide' : ''}` +
    `${playing && view.wide && view.bare ? ' is-bare' : ''}` +
    `${playing && view.original.hasArrows ? ' is-sliding' : ''}${lyrics}`
  // The mark's waterline and the pill beside it show while there is no
  // connection; a party that works needs no word about it.
  byId('top').className = view.online ? 'top is-online' : 'top is-waiting'
  setText('conn', view.wasOnline ? 'Reconnecting' : 'Connecting')
  renderLobby(view)
  renderIntro(view)
  renderWaiting(view)
  expectShow(view)
  renderQueue(view)
  renderScore(view)
  renderRow(view)
  pill('score-board', view.hasBoard)
  renderEnd(view)
}
