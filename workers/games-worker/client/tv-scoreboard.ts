// ============================================================
// Shared TV Scoreboard B stage — starry portrait sky, medals & open-sky rows
// ============================================================
//
// Powers both Kviz na Eks and Bez Filtera final/peek scoreboards using
// flexbox + margins only so 2018 TV browsers (Chromium 53) and 4K sets scale
// identically from sofa distance.

import { escapeHtml } from '../../party-shared/client/dom'

export interface ScoreboardEntry {
  id: string
  name: string
  ink: string
  points: number
  pointsLabel: string
  image: string | null
  accent: string
  roleLabel: string
  statsLine: string
  teamBadgeHtml?: string
}

export interface ScoreboardStageOptions {
  entries: readonly ScoreboardEntry[]
  skyImages: readonly string[]
  teamBannerHtml?: string
  peekTitle?: string
}

export function medalSvg(place: 1 | 2 | 3): string {
  if (place === 1) {
    return (
      '<svg class="medal-svg" viewBox="0 0 48 52" aria-hidden="true">' +
      '<path d="M13 2h8l2.5 15h-8z" fill="#b45309"/>' +
      '<path d="M27 2h8l-2.5 15h-8z" fill="#f59e0b"/>' +
      '<circle cx="24" cy="33" r="17.5" fill="url(#sb-mg1)" stroke="#fff7d6" stroke-width="2.2"/>' +
      '<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(120,53,15,0.42)" stroke-width="1.3"/>' +
      '<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="#260f00">1</text>' +
      '<defs><linearGradient id="sb-mg1" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#fff4c4"/><stop offset="0.45" stop-color="#f5be48"/><stop offset="1" stop-color="#b86b0d"/>' +
      '</linearGradient></defs></svg>'
    )
  }
  if (place === 2) {
    return (
      '<svg class="medal-svg" viewBox="0 0 48 52" aria-hidden="true">' +
      '<path d="M13 2h8l2.5 15h-8z" fill="#64748b"/>' +
      '<path d="M27 2h8l-2.5 15h-8z" fill="#cbd5e1"/>' +
      '<circle cx="24" cy="33" r="17.5" fill="url(#sb-mg2)" stroke="#ffffff" stroke-width="2.4"/>' +
      '<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(15,23,42,0.34)" stroke-width="1.4"/>' +
      '<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="#070c18">2</text>' +
      '<defs><linearGradient id="sb-mg2" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#ffffff"/><stop offset="0.52" stop-color="#e8eef6"/><stop offset="1" stop-color="#a8b6c8"/>' +
      '</linearGradient></defs></svg>'
    )
  }
  return (
    '<svg class="medal-svg" viewBox="0 0 48 52" aria-hidden="true">' +
    '<path d="M13 2h8l2.5 15h-8z" fill="#7c2d12"/>' +
    '<path d="M27 2h8l-2.5 15h-8z" fill="#c2410c"/>' +
    '<circle cx="24" cy="33" r="17.5" fill="url(#sb-mg3)" stroke="#ffedd5" stroke-width="2.2"/>' +
    '<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(67,20,7,0.42)" stroke-width="1.3"/>' +
    '<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="#220900">3</text>' +
    '<defs><linearGradient id="sb-mg3" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#ffdfc0"/><stop offset="0.50" stop-color="#df8048"/><stop offset="1" stop-color="#8c3614"/>' +
    '</linearGradient></defs></svg>'
  )
}

function initialOf(name: string): string {
  const trimmed = name.trim()
  return trimmed !== '' ? trimmed.charAt(0).toUpperCase() : '?'
}

function renderPortraitDisc(
  entry: ScoreboardEntry,
  cls: string,
  ringColor: string,
): string {
  if (entry.image !== null) {
    return `<div class="${cls}" style="border-color:${ringColor}"><img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.roleLabel !== '' ? entry.roleLabel : entry.name)}" /></div>`
  }
  return `<div class="${cls} is-monogram" style="border-color:${ringColor};color:${entry.ink}"><span>${escapeHtml(initialOf(entry.name))}</span></div>`
}

function barPct(points: number, maxPoints: number): number {
  if (maxPoints <= 0) return points > 0 ? 100 : 12
  return Math.max(10, Math.min(100, Math.round((points / maxPoints) * 100)))
}

function starDotsHtml(): string {
  const parts: string[] = []
  for (let i = 0; i < 42; i += 1) {
    const x = ((i * 37 + 11) % 96) + 2
    const y = ((i * 53 + 7) % 92) + 4
    const s = i % 5 === 0 ? 4 : i % 3 === 0 ? 3 : 2
    const warm = i % 4 === 0
    const op = warm ? '0.72' : '0.46'
    parts.push(
      `<i class="sb-dot ${warm ? 'is-warm' : ''}" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;opacity:${op}"></i>`,
    )
  }
  return parts.join('')
}

/** Builds the starry portrait backdrop HTML mounted in #sb-sky behind #app. */
export function renderScoreboardSky(skyImages: readonly string[]): string {
  const uniq: string[] = []
  for (let i = 0; i < skyImages.length; i += 1) {
    const src = skyImages[i]
    if (src !== undefined && src !== '' && uniq.indexOf(src) === -1) {
      uniq.push(src)
    }
    if (uniq.length >= 3) break
  }
  const slotClasses = ['is-left', 'is-right', 'is-mid']
  const portraits = uniq
    .map(
      (src, idx) =>
        `<div class="sb-sky-portrait ${slotClasses[idx] ?? 'is-mid'}"><img src="${escapeHtml(src)}" alt="" /></div>`,
    )
    .join('')
  return `${starDotsHtml()}${portraits}`
}

/** Renders the Scoreboard B podium & open-sky ranked stage. */
export function renderStageScoreboard(options: ScoreboardStageOptions): string {
  const { entries, teamBannerHtml = '', peekTitle = '' } = options
  if (entries.length === 0) return ''

  const maxPts = Math.max(1, entries[0]?.points ?? 1)
  const peekHtml =
    peekTitle !== ''
      ? `<div class="sb-peek-kicker">${escapeHtml(peekTitle)}</div>`
      : ''

  // Solo player edge case
  if (entries.length === 1) {
    const solo = entries[0] as ScoreboardEntry
    return `
      ${peekHtml}
      ${teamBannerHtml}
      <div class="sb-solo">
        <div class="sb-champ-block">
          ${renderPortraitDisc(solo, 'sb-champ-portrait is-hero', '#ffd980')}
          <div class="sb-champ-plate">
            <div class="txt-soft">
              <div class="sb-champ-head">
                ${medalSvg(1)}
                <span class="sb-champ-name" style="color:${solo.ink}">${escapeHtml(solo.name)}</span>
                ${solo.teamBadgeHtml ?? ''}
              </div>
              <div class="sb-champ-pts">${escapeHtml(solo.pointsLabel)}</div>
              ${solo.statsLine !== '' ? `<div class="sb-champ-meta">${escapeHtml(solo.statsLine)}</div>` : ''}
              <div class="sb-bar is-champ"><div class="sb-bar-fill" style="width:100%;background:${solo.ink}"></div></div>
            </div>
          </div>
        </div>
      </div>`
  }

  const champ = entries[0] as ScoreboardEntry
  const top3 = entries.slice(0, 3)
  const rest = entries.slice(3)

  // 2-3 players: Champion hero on left, #2 & #3 huge horizontal showcases on right
  if (rest.length === 0) {
    const rightCards = top3
      .slice(1)
      .map((p, idx) => {
        const place: 2 | 3 = idx === 0 ? 2 : 3
        const ring = place === 2 ? '#e2e8f0' : '#df8048'
        const pct = barPct(p.points, maxPts)
        return `
          <div class="sb-trio-card">
            ${renderPortraitDisc(p, 'sb-trio-portrait', ring)}
            <div class="sb-trio-info">
              <div class="txt-soft">
                <div class="sb-trio-head">
                  ${medalSvg(place)}
                  <span class="sb-trio-name" style="color:${p.ink}">${escapeHtml(p.name)}</span>
                  ${p.teamBadgeHtml ?? ''}
                </div>
                <div class="sb-trio-pts">${escapeHtml(p.pointsLabel)}</div>
                ${p.statsLine !== '' ? `<div class="sb-trio-meta">${escapeHtml(p.statsLine)}</div>` : ''}
                <div class="sb-bar is-trio"><div class="sb-bar-fill" style="width:${pct}%;background:${p.ink}"></div></div>
              </div>
            </div>
          </div>`
      })
      .join('')

    return `
      ${peekHtml}
      ${teamBannerHtml}
      <div class="sb-split is-trio">
        <div class="sb-podium-rail">
          <div class="sb-champ-block">
            ${renderPortraitDisc(champ, 'sb-champ-portrait is-hero', '#ffd980')}
            <div class="sb-champ-plate">
              <div class="txt-soft">
                <div class="sb-champ-head">
                  ${medalSvg(1)}
                  <span class="sb-champ-name" style="color:${champ.ink}">${escapeHtml(champ.name)}</span>
                  ${champ.teamBadgeHtml ?? ''}
                </div>
                <div class="sb-champ-pts">${escapeHtml(champ.pointsLabel)}</div>
                ${champ.statsLine !== '' ? `<div class="sb-champ-meta">${escapeHtml(champ.statsLine)}</div>` : ''}
                <div class="sb-bar is-champ"><div class="sb-bar-fill" style="width:100%;background:${champ.ink}"></div></div>
              </div>
            </div>
          </div>
        </div>
        <div class="sb-trio-right">${rightCards}</div>
      </div>`
  }

  // 4+ players: Left Top-3 Podium Rail + Right Open-Sky Ranked Column
  const runnersHtml = top3
    .slice(1)
    .map((p, idx) => {
      const place: 2 | 3 = idx === 0 ? 2 : 3
      const ring = place === 2 ? '#e2e8f0' : '#df8048'
      return `
        <div class="sb-runner-card">
          ${renderPortraitDisc(p, 'sb-runner-portrait', ring)}
          <div class="sb-runner-plate">
            <div class="txt-soft">
              <div class="sb-runner-head">
                ${medalSvg(place)}
                <span class="sb-runner-name" style="color:${p.ink}">${escapeHtml(p.name)}</span>
              </div>
              <div class="sb-runner-pts">${escapeHtml(p.pointsLabel)}</div>
              ${p.roleLabel !== '' ? `<div class="sb-runner-role" style="color:${p.accent}">${escapeHtml(p.roleLabel)}</div>` : ''}
            </div>
          </div>
        </div>`
    })
    .join('')

  const visibleRest = rest.slice(0, 6)
  const hiddenCount = rest.length - visibleRest.length
  const compact = visibleRest.length >= 6
  const rowsHtml = visibleRest
    .map((p, idx) => {
      const place = idx + 4
      const pct = barPct(p.points, maxPts)
      return `
        <div class="sb-row">
          <div class="sb-row-rank"><span class="txt-soft is-tight">${place}</span></div>
          ${renderPortraitDisc(p, 'sb-row-avatar', p.accent)}
          <div class="sb-row-main">
            <div class="txt-soft">
              <div class="sb-row-name-line">
                <span class="sb-row-name" style="color:${p.ink}">${escapeHtml(p.name)}</span>
                ${p.teamBadgeHtml ?? ''}
              </div>
              ${p.statsLine !== '' ? `<div class="sb-row-sub">${escapeHtml(p.statsLine)}</div>` : ''}
            </div>
          </div>
          <div class="sb-row-right">
            <div class="txt-soft is-tight">
              <div class="sb-row-score">${escapeHtml(p.pointsLabel)}</div>
              <div class="sb-bar is-row"><div class="sb-bar-fill" style="width:${pct}%;background:${p.ink}"></div></div>
            </div>
          </div>
        </div>`
    })
    .join('')

  const moreHtml =
    hiddenCount > 0
      ? `<div class="sb-row-more">+${hiddenCount} ostalih igrača</div>`
      : ''

  return `
    ${peekHtml}
    ${teamBannerHtml}
    <div class="sb-split ${teamBannerHtml !== '' ? 'has-teams' : ''}">
      <div class="sb-podium-rail">
        <div class="sb-champ-block">
          ${renderPortraitDisc(champ, 'sb-champ-portrait', '#ffd980')}
          <div class="sb-champ-plate">
            <div class="txt-soft">
              <div class="sb-champ-head">
                ${medalSvg(1)}
                <span class="sb-champ-name" style="color:${champ.ink}">${escapeHtml(champ.name)}</span>
                ${champ.teamBadgeHtml ?? ''}
              </div>
              <div class="sb-champ-pts">${escapeHtml(champ.pointsLabel)}</div>
              ${champ.statsLine !== '' ? `<div class="sb-champ-meta">${escapeHtml(champ.statsLine)}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="sb-runners-pair">${runnersHtml}</div>
      </div>
      <div class="sb-board-col ${compact ? 'is-compact' : ''}">
        ${rowsHtml}
        ${moreHtml}
      </div>
    </div>`
}
