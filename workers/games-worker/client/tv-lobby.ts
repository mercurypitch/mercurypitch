// ============================================================
// TV lobby — chosen packs and topics, rules line, roster and character preview
// ============================================================

import { byId, escapeHtml, setHtml, setText, } from '../../party-shared/client/dom'
import { presetNameOf } from '../games/quiz/topics'
import type { GamesLocale } from '../src/i18n'
import { copyForLocale } from '../src/i18n'
import type { PublicRoomState } from '../src/protocol'
import { livePacksFor, lookUpLivePacks, refreshLivePacks, } from './live-packs-store'
import type { LobbyContent } from './pack-selection'
import { countSelected, itemsText, lobbyContentOf, selectionOf, topicsText, } from './pack-selection'
import { renderDebateLobbyPreview, renderDebateLobbyRoster, roundsLabel, } from './tv-debate'
import { renderQuizLobbyPreview, renderQuizLobbyRoster } from './tv-quiz'

const MAX_PACK_NAMES = 3

const COPY = {
  hr: {
    allTopics: 'Sve teme',
    nothing: 'Domaćin bira pakete i teme',
    clock: (time: string) => `Sat ${time}`,
    voice: 'Glas voditelja',
    waitRead: 'Čekaj čitanje',
    questions: (n: number, pool: number) => `${n} od ${pool} pitanja`,
    stealOn: 'Krađa uklj.',
    speeches: (s: number, r: number) => `${s}s govor / ${r}s replika`,
    matches: (n: number) => `${n} ${n === 1 ? 'dvoboj' : 'dvoboja'}`,
    personas: 'Persone',
    twistOn: 'Preokret uklj.',
  },
  en: {
    allTopics: 'All topics',
    nothing: 'The host is picking packs and topics',
    clock: (time: string) => `Clock ${time}`,
    voice: 'Host voice',
    waitRead: 'Wait for read',
    questions: (n: number, pool: number) => `${n} of ${pool} questions`,
    stealOn: 'Steal on',
    speeches: (s: number, r: number) => `${s}s speech / ${r}s rebuttal`,
    matches: (n: number) => `${n} ${n === 1 ? 'match' : 'matches'}`,
    personas: 'Personas',
    twistOn: 'Twist on',
  },
} as const

function clockText(sec: number): string {
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const rest = sec % 60
  return rest === 0 ? `${m} min` : `${m}m ${rest}s`
}

function topicsPart(room: PublicRoomState, content: LobbyContent): string {
  const { locale, quizConfig } = room
  const on = content.topics.filter((t) => t.on)
  if (on.length === 0) return ''
  const filter =
    room.gameId === 'quiz' && quizConfig.preset !== 'all'
      ? presetNameOf(quizConfig.preset, locale)
      : ''
  if (on.length === content.topics.length) {
    return filter === '' ? COPY[locale].allTopics : filter
  }
  const names =
    on.length === 1 ? (on[0]?.title ?? '') : topicsText(on.length, locale)
  return filter === '' ? names : `${names} (${filter})`
}

/** Names of the packs in play and the topics: "Filmski", "Moj kviz", "5 tema". */
export function lobbyContentParts(
  room: PublicRoomState,
  content: LobbyContent,
): string[] {
  if (countSelected(content) === 0) return [COPY[room.locale].nothing]
  const packs = content.packs.filter((p) => p.on).map((p) => p.title)
  const more = packs.length - MAX_PACK_NAMES
  return [
    ...packs.slice(0, MAX_PACK_NAMES),
    more > 0 ? `+${more}` : '',
    topicsPart(room, content),
  ].filter(Boolean)
}

function quizRuleParts(room: PublicRoomState, content: LobbyContent): string[] {
  const cfg = room.quizConfig
  const { quiz } = copyForLocale(room.locale)
  const c = COPY[room.locale]
  return [
    cfg.tacticalMode === true ? quiz.tacticalPill : quiz.classicPill,
    c.clock(clockText(cfg.answerSec)),
    cfg.voiceHost && room.contentPack !== 'en' ? c.voice : '',
    cfg.waitForRead ? c.waitRead : '',
    cfg.autoAdvanceSec > 0 ? `Auto ${cfg.autoAdvanceSec}s` : '',
    content.total === 0 || content.unseenPacks > 0
      ? itemsText(cfg.questionCount, 'quiz', room.locale)
      : c.questions(Math.min(cfg.questionCount, content.total), content.total),
    cfg.teamMode ? quiz.teamMode : quiz.soloMode,
    cfg.stealEnabled ? c.stealOn : '',
  ].filter(Boolean)
}

function debateRuleParts(
  room: PublicRoomState,
  content: LobbyContent,
): string[] {
  const cfg = room.debateConfig
  const { debate } = copyForLocale(room.locale)
  const c = COPY[room.locale]
  const personas = {
    secret: debate.personaSecret,
    audience: debate.personaAudience,
    public: debate.personaPublic,
  } as const
  return [
    content.total === 0 || content.unseenPacks > 0
      ? ''
      : itemsText(content.total, 'debate', room.locale),
    c.speeches(cfg.speechSec, cfg.rebuttalSec),
    roundsLabel(cfg.roundsPerMatch, room.locale),
    c.matches(cfg.matchesCount),
    `${c.personas}: ${personas[cfg.personaMode]}`,
    cfg.rotationMode === 'winner_stays'
      ? debate.rotationWinnerStays
      : debate.rotationFresh,
    cfg.twistRound ? c.twistOn : '',
  ].filter(Boolean)
}

function dotted(parts: readonly string[]): string {
  return parts
    .map((part) => `<span>${escapeHtml(part)}</span>`)
    .join('<span class="spec-sep">·</span>')
}

/** What is about to be played, above the rules it is played by. */
export function renderLobbySummary(
  room: PublicRoomState,
  content: LobbyContent,
): string {
  const rules =
    room.gameId === 'quiz'
      ? quizRuleParts(room, content)
      : debateRuleParts(room, content)
  return `<div class="config-pills is-content">${dotted(lobbyContentParts(room, content))}</div><div class="config-pills">${dotted(rules)}</div>`
}

function contentOf(room: PublicRoomState): LobbyContent {
  return lobbyContentOf(room, livePacksFor(room.gameId, room.contentPack))
}

/** False while the host has switched every pack and topic off. */
export function lobbyHasContent(room: PublicRoomState): boolean {
  return countSelected(contentOf(room)) > 0
}

function renderPreview(room: PublicRoomState, locale: GamesLocale): string {
  return room.gameId === 'quiz'
    ? renderQuizLobbyPreview(locale, room.quizConfig.tacticalMode === true)
    : renderDebateLobbyPreview(locale)
}

/** Draws the right side of the lobby; the QR card stays with the stage. */
export function renderTvLobby(room: PublicRoomState): void {
  refreshLivePacks()
  lookUpLivePacks(selectionOf(room).selectedOfficialPackIds ?? [])
  const copy = copyForLocale(room.locale)
  const isQuiz = room.gameId === 'quiz'
  const title = isQuiz ? copy.quiz.title : copy.debate.title
  setText('brand-game', title)
  setText('lobby-title', title)
  setText('lobby-count', copy.playersJoined(room.players.length))
  setHtml('lobby-config-summary', renderLobbySummary(room, contentOf(room)))

  const isEmpty = room.players.length === 0
  byId('lobby-roster').hidden = isEmpty
  setHtml(
    'lobby-roster',
    isQuiz ? renderQuizLobbyRoster(room) : renderDebateLobbyRoster(room),
  )
  byId('lobby-quiz-preview').hidden = !isEmpty
  if (isEmpty) setHtml('lobby-quiz-preview', renderPreview(room, room.locale))
}
