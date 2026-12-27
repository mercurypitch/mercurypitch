// Renders two visually distinct 1920x1080 scoreboard proposals (A and B) at
// 3, 8 and 15 made-up singers into out/scoreboard/ using the real orb, voice
// corona, fireworks and guest-colour code.
//
// Run:
//   node workers/party-worker/scripts/scoreboard-proposals.mjs [out-dir]

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const repoDir = join(workerDir, '../..')
const publicDir = join(workerDir, 'public')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

const OUT = process.argv[2] || join(repoDir, 'out/scoreboard')
mkdirSync(OUT, { recursive: true })

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
}

/** Bundles the real client orb, corona, fireworks and colour modules so every
 * bubble and firework is rendered by the actual party code. */
async function buildProposalBundle() {
  const entry = `
    import { createScoreOrb } from './client/score-orb'
    import { coronaStars, CORONA_REACH, paintRing, paintWholeRing } from './client/voice-corona'
    import { ballShell, BRUSH, createDice, LIGHT, paintLight, paintShell } from './client/fireworks'
    import { inkOf, lightOf } from './client/guest-light'
    import { cheersLine } from './src/set-list'

    window.PartyProposal = {
      createScoreOrb,
      coronaStars,
      CORONA_REACH,
      paintRing,
      paintWholeRing,
      ballShell,
      BRUSH,
      createDice,
      LIGHT,
      paintLight,
      paintShell,
      inkOf,
      lightOf,
      cheersLine,
    }
  `
  const built = await esbuild.build({
    absWorkingDir: workerDir,
    stdin: { contents: entry, resolveDir: workerDir, loader: 'ts' },
    bundle: true,
    format: 'iife',
    target: ['chrome68'],
    write: false,
    logLevel: 'warning',
  })
  return built.outputFiles[0].text
}

const CAST_3 = [
  {
    guestId: 'g1',
    name: 'Marta',
    score: 97,
    songs: 3,
    cheers: 22,
    bestSong: 'Lanterns on the Quay',
    seed: 0.17,
  },
  {
    guestId: 'g3',
    name: 'Nora',
    score: 84,
    songs: 2,
    cheers: 12,
    bestSong: 'Harbour Wind',
    seed: 0.43,
  },
  {
    guestId: 'g4',
    name: 'Đurđica Novak',
    score: 76,
    songs: 2,
    cheers: 9,
    bestSong: 'Rain on the Pier',
    seed: 0.71,
  },
]

const CAST_8 = [
  {
    guestId: 'g1',
    name: 'Marta',
    score: 97,
    songs: 3,
    cheers: 22,
    bestSong: 'Lanterns on the Quay',
    seed: 0.17,
  },
  {
    guestId: 'g2',
    name: 'Tomáš',
    score: 92,
    songs: 2,
    cheers: 15,
    bestSong: 'Paper Boats',
    seed: 0.29,
  },
  {
    guestId: 'g3',
    name: 'Nora',
    score: 88,
    songs: 3,
    cheers: 12,
    bestSong: 'Harbour Wind',
    seed: 0.43,
  },
  {
    guestId: 'g4',
    name: 'Đurđica Novak',
    score: 84,
    songs: 2,
    cheers: 9,
    bestSong: 'Rain on the Pier',
    seed: 0.56,
  },
  {
    guestId: 'g5',
    name: 'Luka',
    score: 81,
    songs: 2,
    cheers: 17,
    bestSong: 'Late Tram Home',
    seed: 0.64,
  },
  {
    guestId: 'g6',
    name: 'Katarina-Magdalena',
    score: 77,
    songs: 2,
    cheers: 6,
    bestSong: 'Copper Bells',
    seed: 0.78,
  },
  {
    guestId: 'g1',
    name: 'Sora',
    score: 73,
    songs: 1,
    cheers: 8,
    bestSong: 'Midnight Ferry',
    seed: 0.85,
  },
  {
    guestId: 'g2',
    name: 'Ivo',
    score: null,
    songs: 2,
    cheers: 14,
    bestSong: 'Summer Radio',
    seed: 0.93,
  },
]

const CAST_15 = [
  ...CAST_8.slice(0, 7),
  {
    guestId: 'g2',
    name: 'Mateo',
    score: 70,
    songs: 1,
    cheers: 11,
    bestSong: 'North Pier',
    seed: 0.37,
  },
  {
    guestId: 'g3',
    name: 'Eleni',
    score: 66,
    songs: 2,
    cheers: 5,
    bestSong: 'Salt Air',
    seed: 0.51,
  },
  {
    guestId: 'g4',
    name: 'Łukasz',
    score: 62,
    songs: 1,
    cheers: 4,
    bestSong: 'Silver Trolley',
    seed: 0.62,
  },
  {
    guestId: 'g5',
    name: 'Hana',
    score: null,
    songs: 2,
    cheers: 14,
    bestSong: 'Summer Radio',
    seed: 0.81,
  },
  {
    guestId: 'g6',
    name: 'Ivo',
    score: null,
    songs: 1,
    cheers: 8,
    bestSong: 'Eastbound',
    seed: 0.92,
  },
  {
    guestId: 'g1',
    name: 'Pia',
    score: null,
    songs: 1,
    cheers: 6,
    bestSong: 'Evening Ferry',
    seed: 0.14,
  },
  {
    guestId: 'g2',
    name: 'Bram',
    score: null,
    songs: 1,
    cheers: 3,
    bestSong: 'Corner Café',
    seed: 0.23,
  },
  {
    guestId: 'g3',
    name: 'Tessa',
    score: null,
    songs: 1,
    cheers: 2,
    bestSong: 'Quiet Street',
    seed: 0.44,
  },
]

const CSS = `
* { box-sizing: border-box; }
html, body {
  margin: 0;
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  background: var(--ground);
  color: var(--ink);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.stage-bg {
  position: absolute;
  top: 0; left: 0; width: 1920px; height: 1080px;
  pointer-events: none;
}
/* Proposal A: Concert stage glow with subtle warm horizon sweep */
.mode-a .stage-bg {
  background:
    radial-gradient(ellipse 52% 46% at 50% 34%, rgba(255, 198, 102, 0.10), rgba(18, 8, 31, 0) 70%),
    radial-gradient(ellipse 78% 42% at 50% 88%, rgba(86, 38, 146, 0.34), rgba(18, 8, 31, 0) 72%),
    radial-gradient(ellipse 68% 58% at 50% 26%, rgba(62, 24, 108, 0.65), rgba(18, 8, 31, 0) 70%),
    linear-gradient(180deg, #1d0d33 0%, #12081f 58%, #0b0515 100%);
}
/* Proposal B: Deep planetarium night sky with asymmetric nebula pockets */
.mode-b .stage-bg {
  background:
    radial-gradient(ellipse 46% 48% at 28% 44%, rgba(255, 192, 92, 0.13), rgba(18, 8, 31, 0) 68%),
    radial-gradient(ellipse 58% 52% at 72% 38%, rgba(64, 34, 128, 0.48), rgba(18, 8, 31, 0) 72%),
    radial-gradient(ellipse 46% 42% at 80% 80%, rgba(45, 212, 191, 0.08), rgba(18, 8, 31, 0) 70%),
    linear-gradient(165deg, #140924 0%, #0c0518 58%, #070310 100%);
}
#sky-canvas, #corona-canvas {
  position: absolute;
  top: 0; left: 0; width: 1920px; height: 1080px;
  pointer-events: none;
}
#board {
  position: relative;
  width: 1920px;
  height: 1080px;
  padding: 50px 96px;
}

/* Header & Footer */
.sb-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 54px;
}
.sb-brand {
  display: flex;
  align-items: center;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.sb-brand .mark {
  width: 42px;
  height: 42px;
  margin-right: 14px;
}
.sb-title-tag {
  margin-left: 16px;
  padding-left: 16px;
  border-left: 1px solid var(--line);
  font-weight: 500;
  color: var(--warm);
}
.sb-summary {
  font-size: 23px;
  font-weight: 500;
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;
}
.sb-foot {
  position: absolute;
  right: 96px;
  bottom: 42px;
  left: 96px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
}
.sb-pages {
  display: flex;
  align-items: center;
  font-size: 21px;
  font-weight: 600;
  color: var(--ink-2);
}
.sb-dots {
  display: flex;
  align-items: center;
  margin-right: 14px;
}
.sb-dot {
  width: 10px;
  height: 10px;
  margin-right: 8px;
  border-radius: 999px;
  background: rgba(205, 189, 230, 0.28);
}
.sb-dot.is-on {
  width: 28px;
  background: var(--warm);
}
.sb-pill {
  display: inline-flex;
  align-items: center;
  height: 46px;
  padding: 0 18px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: rgba(26, 11, 46, 0.78);
  font-size: 20px;
  font-weight: 600;
  color: var(--ink);
}
.sb-key {
  margin-left: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(205, 189, 230, 0.14);
  font-size: 17px;
  font-weight: 700;
  color: var(--ink-2);
}

/* Singer node anchored by the exact center (x, y) of its bubble! */
.singer {
  position: absolute;
}
.singer-bubble {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%);
}
.singer-bubble .orb-unit {
  font-size: 0.088em;
}
.singer.is-small .orb-unit {
  display: none;
}
.singer.is-small .orb-text {
  transform: translateY(-50%);
}
.singer.is-small .orb-value {
  font-size: 0.36em;
}
.singer.is-medium .orb-unit {
  font-size: 0.095em;
}

/* Unscored singer: luminous cheer-light glass medallion, NEVER 0% */
.cheer-orb {
  position: relative;
  width: 1em;
  height: 1em;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 35% 28%, rgba(255, 255, 255, 0.20), rgba(255, 255, 255, 0) 44%),
    radial-gradient(circle at 50% 56%, rgba(var(--guest-rgb), 0.26), rgba(18, 9, 34, 0.90) 76%);
  border: 2px solid rgba(var(--guest-rgb), 0.56);
  box-shadow:
    0 0 0.26em rgba(var(--guest-rgb), 0.36),
    inset 0 0 0.24em rgba(var(--guest-rgb), 0.24);
}
.cheer-orb::after {
  content: '';
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%;
  background: url('/party/orb/glass.webp') center / 100% 100% no-repeat;
  opacity: 0.45;
  pointer-events: none;
}
.cheer-orb-val {
  position: relative;
  z-index: 1;
  font-size: 0.31em;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: #fff;
  letter-spacing: -0.03em;
}
.cheer-orb-word {
  position: relative;
  z-index: 1;
  margin-top: 0.16em;
  font-size: 0.115em;
  font-weight: 600;
  color: rgba(244, 236, 255, 0.88);
}

/* Labels placed cleanly BELOW the bubble's outer corona reach */
.singer-info {
  position: absolute;
  left: 0;
  transform: translateX(-50%);
  text-align: center;
  z-index: 2;
}
.singer-name {
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.015em;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.singer-rank {
  display: inline-block;
  margin-right: 0.3em;
  font-weight: 700;
  color: var(--warm);
}
.singer-meta {
  margin-top: 3px;
  font-weight: 500;
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.singer-song {
  margin-top: 2px;
  color: var(--ink-3);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`

const MARK_SVG = `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="sb-mark"><circle cx="12" cy="12" r="11.625"/></clipPath></defs><g clip-path="url(#sb-mark)"><circle class="mark-dome" cx="12" cy="12" r="11.625"/><path class="mark-liquid" d="M0.375 12C4.5 7.875 7.6875 7.875 12 12S19.5 16.125 23.625 12L24 24H0Z"/><path class="mark-wave" d="M0.375 12C4.5 7.875 7.6875 7.875 12 12S19.5 16.125 23.625 12"/><ellipse class="mark-shine" cx="8.25" cy="5.8" rx="2.625" ry="1.4" transform="rotate(-20 8.25 5.8)"/></g><circle class="mark-rim" cx="12" cy="12" r="11.55"/></svg>`

/** Distance from bubble center to top of label, clearing the outer corona reach (0.83 * orb). */
function labelOffset(orbPx, scored) {
  return Math.round(orbPx * (scored ? 0.87 : 0.66)) + 10
}

/** Proposal A: Symmetrical Stage Podium & Layered Gallery.
 * (x, y) is the exact center of the bubble itself. */
function layoutA(cast) {
  const shown = cast.slice(0, 12)
  const n = shown.length
  if (n <= 3) {
    // Grand elevated podium: #2 left, #1 gold hero center, #3 right.
    const slots = [
      {
        x: 960,
        y: 405,
        orb: 280,
        name: 40,
        meta: 23,
        song: 20,
        maxW: 440,
        cls: 'is-hero',
      },
      {
        x: 405,
        y: 515,
        orb: 214,
        name: 33,
        meta: 21,
        song: 19,
        maxW: 390,
        cls: 'is-medium',
      },
      {
        x: 1515,
        y: 530,
        orb: 204,
        name: 33,
        meta: 21,
        song: 19,
        maxW: 390,
        cls: 'is-medium',
      },
    ]
    return {
      items: shown.map((singer, i) => ({
        singer,
        rank: singer.score !== null ? i + 1 : null,
        ...slots[i],
        showSong: true,
      })),
      threads: [],
      stageArc: { y: 895, rx: 780 },
      fireworks: [
        {
          x: 0.2,
          y: 0.22,
          size: 0.22,
          kind: 'flower',
          color: 'blue',
          age: 0.65,
          seed: 0.21,
        },
        {
          x: 1.58,
          y: 0.22,
          size: 0.24,
          kind: 'willow',
          color: 'gold',
          age: 1.15,
          seed: 0.67,
        },
      ],
    }
  }
  if (n <= 8) {
    // Two-tier concert podium: Top 3 arch + 5 evenly spaced bubbles below.
    const topSlots = [
      {
        x: 960,
        y: 270,
        orb: 184,
        name: 30,
        meta: 19,
        song: 17,
        maxW: 330,
        cls: 'is-medium',
        showSong: true,
      },
      {
        x: 525,
        y: 302,
        orb: 154,
        name: 26,
        meta: 18,
        song: 16,
        maxW: 300,
        cls: 'is-medium',
        showSong: true,
      },
      {
        x: 1395,
        y: 302,
        orb: 154,
        name: 26,
        meta: 18,
        song: 16,
        maxW: 300,
        cls: 'is-medium',
        showSong: true,
      },
    ]
    const botCount = n - 3
    const span = 1480
    const startX = 960 - span / 2
    const step = botCount > 1 ? span / (botCount - 1) : 0
    const items = shown.map((singer, i) => {
      if (i < 3) {
        return {
          singer,
          rank: singer.score !== null ? i + 1 : null,
          ...topSlots[i],
        }
      }
      const k = i - 3
      const arch = Math.abs(k - (botCount - 1) / 2) * 8
      return {
        singer,
        rank: singer.score !== null ? i + 1 : null,
        x: startX + k * step,
        y: 720 + arch,
        orb: 112,
        name: 22,
        meta: 17,
        song: 0,
        maxW: 270,
        cls: 'is-small',
        showSong: false,
      }
    })
    return {
      items,
      threads: [],
      stageArc: { y: 925, rx: 820 },
      fireworks: [
        {
          x: 0.16,
          y: 0.25,
          size: 0.2,
          kind: 'flower',
          color: 'teal',
          age: 0.68,
          seed: 0.31,
        },
        {
          x: 1.62,
          y: 0.24,
          size: 0.22,
          kind: 'willow',
          color: 'gold',
          age: 1.12,
          seed: 0.54,
        },
      ],
    }
  }
  // 15 singers (Page 1 of 2, showing 12): Clean 3 staggered tiers of 4 with generous corona clearance.
  const rows = [
    { y: 215, orb: 108, name: 22, meta: 17, offset: -22 },
    { y: 500, orb: 102, name: 21, meta: 16, offset: 22 },
    { y: 775, orb: 100, name: 21, meta: 16, offset: -22 },
  ]
  const xs = [320, 745, 1175, 1600]
  const items = shown.map((singer, i) => {
    const r = Math.floor(i / 4)
    const c = i % 4
    const row = rows[r]
    const isTop = i === 0
    return {
      singer,
      rank: singer.score !== null ? i + 1 : null,
      x: xs[c] + row.offset,
      y: row.y + (isTop ? -4 : 0),
      orb: isTop ? 120 : row.orb,
      name: isTop ? 24 : row.name,
      meta: row.meta,
      song: 0,
      maxW: 320,
      cls: 'is-small',
      showSong: false,
    }
  })
  return {
    items,
    threads: [],
    stageArc: { y: 955, rx: 840 },
    fireworks: [
      {
        x: 0.11,
        y: 0.44,
        size: 0.19,
        kind: 'flower',
        color: 'blue',
        age: 0.62,
        seed: 0.27,
      },
      {
        x: 1.67,
        y: 0.46,
        size: 0.18,
        kind: 'willow',
        color: 'gold',
        age: 1.1,
        seed: 0.72,
      },
    ],
  }
}

/** Proposal B: Floating Night-Sky Constellation.
 * Bubble diameter scales with score, anchored by a huge glowing #1 moon on the
 * left and cascading across the whole sky along luminous constellation curves. */
function layoutB(cast) {
  const shown = cast.slice(0, 12)
  const n = shown.length
  if (n <= 3) {
    // Sweeping celestial triangle with generous breathing room.
    const slots = [
      {
        x: 590,
        y: 455,
        orb: 300,
        name: 42,
        meta: 23,
        song: 20,
        maxW: 440,
        cls: 'is-hero',
      },
      {
        x: 1215,
        y: 295,
        orb: 214,
        name: 32,
        meta: 21,
        song: 19,
        maxW: 360,
        cls: 'is-medium',
      },
      {
        x: 1520,
        y: 690,
        orb: 186,
        name: 29,
        meta: 20,
        song: 18,
        maxW: 360,
        cls: 'is-medium',
      },
    ]
    return {
      items: shown.map((singer, i) => ({
        singer,
        rank: null,
        ...slots[i],
        showSong: true,
      })),
      threads: [
        [0, 1],
        [1, 2],
        [0, 2],
      ],
      stageArc: null,
      fireworks: [
        {
          x: 0.16,
          y: 0.72,
          size: 0.22,
          kind: 'flower',
          color: 'pink',
          age: 0.64,
          seed: 0.19,
        },
        {
          x: 1.63,
          y: 0.22,
          size: 0.23,
          kind: 'willow',
          color: 'gold',
          age: 1.15,
          seed: 0.77,
        },
      ],
    }
  }
  if (n <= 8) {
    // Solar constellation: #1 huge gold sun on the left, #2-#8 orbiting across the night sky.
    const slots = [
      {
        x: 455,
        y: 425,
        orb: 244,
        name: 36,
        meta: 21,
        song: 19,
        maxW: 340,
        cls: 'is-hero',
        showSong: true,
      },
      {
        x: 905,
        y: 256,
        orb: 168,
        name: 27,
        meta: 18,
        song: 0,
        maxW: 260,
        cls: 'is-medium',
        showSong: false,
      },
      {
        x: 1445,
        y: 260,
        orb: 152,
        name: 25,
        meta: 18,
        song: 0,
        maxW: 270,
        cls: 'is-medium',
        showSong: false,
      },
      {
        x: 1170,
        y: 562,
        orb: 134,
        name: 23,
        meta: 17,
        song: 0,
        maxW: 260,
        cls: 'is-small',
        showSong: false,
      },
      {
        x: 1665,
        y: 565,
        orb: 124,
        name: 22,
        meta: 17,
        song: 0,
        maxW: 250,
        cls: 'is-small',
        showSong: false,
      },
      {
        x: 825,
        y: 795,
        orb: 114,
        name: 21,
        meta: 16,
        song: 0,
        maxW: 280,
        cls: 'is-small',
        showSong: false,
      },
      {
        x: 1405,
        y: 814,
        orb: 108,
        name: 21,
        meta: 16,
        song: 0,
        maxW: 240,
        cls: 'is-small',
        showSong: false,
      },
      {
        x: 205,
        y: 810,
        orb: 108,
        name: 21,
        meta: 16,
        song: 0,
        maxW: 200,
        cls: 'is-small',
        showSong: false,
      },
    ]
    return {
      items: shown.map((singer, i) => ({ singer, rank: null, ...slots[i] })),
      threads: [
        [0, 1],
        [1, 2],
        [0, 3],
        [1, 3],
        [2, 4],
        [3, 4],
        [3, 5],
        [4, 6],
        [5, 6],
        [0, 7],
      ],
      stageArc: null,
      fireworks: [
        {
          x: 0.15,
          y: 0.21,
          size: 0.2,
          kind: 'willow',
          color: 'gold',
          age: 1.15,
          seed: 0.55,
        },
        {
          x: 1.65,
          y: 0.17,
          size: 0.2,
          kind: 'flower',
          color: 'teal',
          age: 0.64,
          seed: 0.33,
        },
        {
          x: 1.6,
          y: 0.84,
          size: 0.17,
          kind: 'flower',
          color: 'violet',
          age: 0.72,
          seed: 0.88,
        },
      ],
    }
  }
  // 15 singers (Page 1 of 2, 12 bubbles): Solar-spiral constellation sweeping from the left gold moon
  // through an organic curved sky arc down to the unscored cheer medallions on the lower right.
  const slots = [
    {
      x: 325,
      y: 375,
      orb: 178,
      name: 28,
      meta: 18,
      maxW: 290,
      cls: 'is-medium',
    },
    {
      x: 755,
      y: 228,
      orb: 138,
      name: 24,
      meta: 17,
      maxW: 260,
      cls: 'is-small',
    },
    {
      x: 1145,
      y: 222,
      orb: 126,
      name: 23,
      meta: 17,
      maxW: 250,
      cls: 'is-small',
    },
    {
      x: 1540,
      y: 245,
      orb: 118,
      name: 22,
      meta: 16,
      maxW: 280,
      cls: 'is-small',
    },
    {
      x: 690,
      y: 520,
      orb: 114,
      name: 22,
      meta: 16,
      maxW: 240,
      cls: 'is-small',
    },
    {
      x: 1110,
      y: 500,
      orb: 108,
      name: 21,
      meta: 16,
      maxW: 285,
      cls: 'is-small',
    },
    {
      x: 1510,
      y: 525,
      orb: 104,
      name: 21,
      meta: 16,
      maxW: 240,
      cls: 'is-small',
    },
    {
      x: 295,
      y: 745,
      orb: 102,
      name: 21,
      meta: 16,
      maxW: 240,
      cls: 'is-small',
    },
    { x: 680, y: 795, orb: 98, name: 21, meta: 16, maxW: 230, cls: 'is-small' },
    {
      x: 1055,
      y: 790,
      orb: 96,
      name: 21,
      meta: 16,
      maxW: 230,
      cls: 'is-small',
    },
    {
      x: 1410,
      y: 800,
      orb: 102,
      name: 21,
      meta: 16,
      maxW: 220,
      cls: 'is-small',
    },
    {
      x: 1715,
      y: 710,
      orb: 94,
      name: 20,
      meta: 16,
      maxW: 200,
      cls: 'is-small',
    },
  ]
  return {
    items: shown.map((singer, i) => ({
      singer,
      rank: null,
      ...slots[i],
      song: 0,
      showSong: false,
    })),
    threads: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [1, 4],
      [2, 5],
      [3, 6],
      [4, 5],
      [5, 6],
      [0, 7],
      [4, 8],
      [5, 9],
      [6, 10],
      [6, 11],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
    ],
    stageArc: null,
    fireworks: [
      {
        x: 0.14,
        y: 0.2,
        size: 0.17,
        kind: 'willow',
        color: 'gold',
        age: 1.15,
        seed: 0.28,
      },
      {
        x: 1.66,
        y: 0.17,
        size: 0.18,
        kind: 'flower',
        color: 'blue',
        age: 0.64,
        seed: 0.61,
      },
      {
        x: 1.67,
        y: 0.44,
        size: 0.15,
        kind: 'flower',
        color: 'pink',
        age: 0.72,
        seed: 0.91,
      },
    ],
  }
}

function buildHtml(bundleJs) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <link rel="stylesheet" href="/party/brand.css" />
  <style>${CSS}</style>
</head>
<body>
  <div class="stage-bg"></div>
  <canvas id="sky-canvas" width="1920" height="1080"></canvas>
  <canvas id="corona-canvas" width="1920" height="1080"></canvas>
  <div id="board"></div>
  <script>${bundleJs}</script>
  <script>
    function makeVoicePoints(seed, score) {
      const dice = window.PartyProposal.createDice(seed)
      const points = []
      const hitRate = score / 100
      const phrases = 5 + Math.floor(dice() * 3)
      const baseMidi = 57 + Math.floor(dice() * 7)
      let cursor = 0.02
      for (let p = 0; p < phrases; p += 1) {
        const len = 18 + Math.floor(dice() * 14)
        let pitch = baseMidi + (dice() - 0.5) * 6
        const chorusBoost = p === Math.floor(phrases / 2) ? 4 : 0
        for (let i = 0; i < len; i += 1) {
          const at = cursor + (i / len) * (0.82 / phrases)
          if (at > 0.98) break
          if (i % 5 === 0) pitch += (dice() - 0.48) * 3.5
          const midi = Math.max(48, Math.min(80, pitch + chorusBoost + Math.sin(i * 0.6) * 0.3))
          const hit = dice() < hitRate ? 1 : 0
          points.push([at, midi, hit])
        }
        cursor += 0.95 / phrases
      }
      return points
    }

    function countWord(n, one) {
      return n === 1 ? '1\\u00a0' + one : n + '\\u00a0' + one + 's'
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    }

    window.renderProposal = function (cfg) {
      const P = window.PartyProposal
      document.body.className = 'mode-' + cfg.mode
      const skyCanvas = document.getElementById('sky-canvas')
      const ctx = skyCanvas.getContext('2d')
      const coronaCanvas = document.getElementById('corona-canvas')
      const cctx = coronaCanvas.getContext('2d')
      ctx.clearRect(0, 0, 1920, 1080)
      cctx.clearRect(0, 0, 1920, 1080)

      const dice = P.createDice(cfg.mode === 'a' ? 0.31 : 0.77)

      // 1. Subtle night-sky starfield.
      const starCount = cfg.mode === 'b' ? 165 : 70
      for (let s = 0; s < starCount; s += 1) {
        const sx = dice() * 1920
        const sy = dice() * 1080
        const sr = 0.7 + Math.pow(dice(), 3) * (cfg.mode === 'b' ? 2.1 : 1.4)
        const alpha = (cfg.mode === 'b' ? 0.14 : 0.08) + dice() * 0.34
        ctx.fillStyle = dice() > 0.72
          ? 'rgba(255,227,160,' + alpha.toFixed(2) + ')'
          : 'rgba(220,210,255,' + alpha.toFixed(2) + ')'
        ctx.beginPath()
        ctx.arc(sx, sy, sr, 0, Math.PI * 2)
        ctx.fill()
      }

      // 2. Proposal A subtle stage horizon arc OR Proposal B luminous constellation threads.
      if (cfg.stageArc) {
        ctx.save()
        const g = ctx.createLinearGradient(960 - cfg.stageArc.rx, cfg.stageArc.y, 960 + cfg.stageArc.rx, cfg.stageArc.y)
        g.addColorStop(0, 'rgba(255, 217, 160, 0)')
        g.addColorStop(0.25, 'rgba(205, 189, 230, 0.14)')
        g.addColorStop(0.5, 'rgba(255, 217, 160, 0.28)')
        g.addColorStop(0.75, 'rgba(205, 189, 230, 0.14)')
        g.addColorStop(1, 'rgba(255, 217, 160, 0)')
        ctx.strokeStyle = g
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.ellipse(960, cfg.stageArc.y + 420, cfg.stageArc.rx, 430, 0, Math.PI * 1.18, Math.PI * 1.82)
        ctx.stroke()
        ctx.restore()
      }

      if (cfg.threads.length > 0) {
        ctx.save()
        for (const [ai, bi] of cfg.threads) {
          const a = cfg.items[ai]
          const b = cfg.items[bi]
          if (!a || !b) continue
          const mx = (a.x + b.x) / 2
          const my = (a.y + b.y) / 2 - 26
          // Fade the constellation filaments softly before each orb's corona rim.
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
          grad.addColorStop(0, 'rgba(255, 224, 160, 0)')
          grad.addColorStop(0.22, 'rgba(255, 224, 160, 0.34)')
          grad.addColorStop(0.5, 'rgba(165, 205, 255, 0.24)')
          grad.addColorStop(0.78, 'rgba(205, 189, 230, 0.30)')
          grad.addColorStop(1, 'rgba(205, 189, 230, 0)')
          ctx.strokeStyle = 'rgba(145, 175, 255, 0.08)'
          ctx.lineWidth = 5
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.quadraticCurveTo(mx, my, b.x, b.y)
          ctx.stroke()
          ctx.strokeStyle = grad
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.quadraticCurveTo(mx, my, b.x, b.y)
          ctx.stroke()
        }
        ctx.restore()
      }

      // 3. Real fireworks (fireworks.ts) in the free sky corners.
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const sky = { ctx, scale: 1080, detail: 1, grain: 1, brush: P.BRUSH }
      const colorMap = {
        gold: P.LIGHT.gold,
        blue: P.LIGHT.blue,
        teal: P.LIGHT.teal,
        violet: P.LIGHT.violet,
        pink: P.LIGHT.pink,
      }
      for (const fw of cfg.fireworks) {
        const col = colorMap[fw.color] || P.LIGHT.gold
        const balls =
          fw.kind === 'willow'
            ? [
                { count: 85, color: P.LIGHT.gold, bright: 0.62 },
                { count: 32, color: P.LIGHT.cream, reach: 0.56, life: 0.85, bright: 0.48 },
              ]
            : [
                { count: 85, color: col, later: P.LIGHT.violet, bright: 0.62 },
                { count: 24, color: P.LIGHT.cream, reach: 0.42, life: 0.8, bright: 0.52 },
              ]
        const shell = P.ballShell(fw.kind, { x: fw.x, y: fw.y, size: fw.size }, balls, fw.seed)
        P.paintLight(sky, { x: fw.x, y: fw.y, radius: fw.size * 1.15 }, col, 0.16)
        P.paintShell(sky, shell, fw.age)
      }
      ctx.restore()

      // 4. DOM header, bubbles (real createScoreOrb), labels clear of coronas, and footer.
      const totalSongs = cfg.cast.reduce((sum, s) => sum + s.songs, 0)
      const totalCheers = cfg.cast.reduce((sum, s) => sum + s.cheers, 0)
      const summary =
        countWord(cfg.cast.length, 'singer') +
        ' · ' +
        countWord(totalSongs, 'song') +
        ' · ' +
        P.cheersLine(totalCheers)

      const paged = cfg.cast.length > 12
      const footLeft = paged
        ? '<div class="sb-pages"><div class="sb-dots"><span class="sb-dot is-on"></span><span class="sb-dot"></span></div>Page 1 of 2</div>'
        : '<div></div>'

      const board = document.getElementById('board')
      board.innerHTML =
        '<header class="sb-top">' +
          '<div class="sb-brand">${MARK_SVG}<span>MercuryPitch</span><span class="sb-title-tag">Scoreboard</span></div>' +
          '<div class="sb-summary">' + summary + '</div>' +
        '</header>' +
        '<div id="bubbles"></div>' +
        '<footer class="sb-foot">' +
          footLeft +
          '<div class="sb-pill">Close<span class="sb-key">Back</span></div>' +
        '</footer>'

      const host = document.getElementById('bubbles')
      const orbTargets = []

      cfg.items.forEach((item, idx) => {
        const s = item.singer
        const rgb = P.lightOf(s.guestId).join(',')
        const el = document.createElement('div')
        el.className = 'singer ' + item.cls
        el.style.left = item.x + 'px'
        el.style.top = item.y + 'px'

        const nameLen = s.name.length
        const nameSize = nameLen > 14 ? Math.max(18, Math.round(item.name * 0.88)) : item.name
        const rankHtml = item.rank !== null ? '<span class="singer-rank">#' + item.rank + '</span>' : ''
        const metaParts = [countWord(s.songs, 'song')]
        if (s.cheers > 0 && s.score !== null) metaParts.push(P.cheersLine(s.cheers))
        if (s.score === null && s.cheers === 0) metaParts.push('Not scored')
        const songHtml =
          item.showSong && s.bestSong
            ? '<div class="singer-song" style="font-size:' + item.song + 'px;max-width:' + item.maxW + 'px">' + escapeHtml(s.bestSong) + '</div>'
            : ''

        const bubbleInner =
          s.score === null
            ? '<div class="cheer-orb" style="font-size:' + item.orb + 'px;--guest-rgb:' + rgb + '">' +
                '<div class="cheer-orb-val">' + (s.cheers > 0 ? s.cheers : '♪') + '</div>' +
                '<div class="cheer-orb-word">' + (s.cheers === 1 ? 'cheer' : s.cheers > 0 ? 'cheers' : 'Not scored') + '</div>' +
              '</div>'
            : '<div class="orb-host" style="font-size:' + item.orb + 'px"></div>'

        const topOffset = item.labelTop
        el.innerHTML =
          '<div class="singer-bubble">' + bubbleInner + '</div>' +
          '<div class="singer-info" style="top:' + topOffset + 'px;width:' + item.maxW + 'px">' +
            '<div class="singer-name" style="font-size:' + nameSize + 'px;color:' + P.inkOf(s.guestId) + '">' + rankHtml + escapeHtml(s.name) + '</div>' +
            '<div class="singer-meta" style="font-size:' + item.meta + 'px">' + metaParts.join(' · ') + '</div>' +
            songHtml +
          '</div>'

        host.appendChild(el)

        if (s.score !== null) {
          const orbHost = el.querySelector('.orb-host')
          const orb = P.createScoreOrb(orbHost)
          orb.show('s-' + idx, s.score)
          orbTargets.push({ item, orbHost, singer: s })
        } else {
          orbTargets.push({ item, orbHost: el.querySelector('.cheer-orb'), singer: s })
        }
      })

      // 5. Paint real voiceprint coronas + quiet-box masking on fireworks so NO word is crossed by sparks!
      requestAnimationFrame(() => {
        // Softly clear firework sparks behind all text boxes (mirroring sky-sparks.ts quiet zones).
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        const quietEls = [
          ...document.querySelectorAll('.singer-info, .sb-top, .sb-foot'),
        ]
        for (const q of quietEls) {
          const r = q.getBoundingClientRect()
          if (r.width === 0 || r.height === 0) continue
          const cx = r.left + r.width / 2
          const cy = r.top + r.height / 2
          const rx = r.width / 2 + 24
          const ry = r.height / 2 + 16
          const grad = ctx.createRadialGradient(cx, cy, Math.min(rx, ry) * 0.4, cx, cy, Math.max(rx, ry) * 1.25)
          grad.addColorStop(0, 'rgba(0,0,0,0.92)')
          grad.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = grad
          ctx.fillRect(r.left - 40, r.top - 30, r.width + 80, r.height + 60)
        }
        ctx.restore()

        // Paint real voiceprint coronas centered strictly on each orb.
        cctx.save()
        cctx.globalCompositeOperation = 'lighter'
        for (const t of orbTargets) {
          const rect = t.orbHost.getBoundingClientRect()
          const cx = rect.left + rect.width / 2
          const cy = rect.top + rect.height / 2
          const scale = rect.width
          if (t.singer.score !== null) {
            const pts = makeVoicePoints(t.singer.seed, t.singer.score)
            const stars = P.coronaStars(pts, t.singer.score >= 90)
            cctx.save()
            cctx.translate(cx, cy)
            const coronaSky = { ctx: cctx, scale, detail: 1, grain: 1, brush: P.BRUSH }
            const painter = t.singer.score === 100 ? P.paintWholeRing : P.paintRing
            painter(coronaSky, stars, 0, stars.length)
            cctx.restore()
          } else {
            const rgb = P.lightOf(t.singer.guestId)
            const d = P.createDice(t.singer.seed)
            const cSky = { ctx: cctx, scale: 1080, detail: 1, grain: 1, brush: P.BRUSH }
            P.paintLight(cSky, { x: cx / 1080, y: cy / 1080, radius: (scale * 0.9) / 1080 }, rgb, 0.24)
            for (let k = 0; k < 18; k += 1) {
              const ang = (k / 18) * Math.PI * 2 + d() * 0.22
              const dist = scale * (0.58 + d() * 0.2)
              const px = cx + Math.cos(ang) * dist
              const py = cy + Math.sin(ang) * dist
              P.paintLight(cSky, { x: px / 1080, y: py / 1080, radius: (scale * (0.04 + d() * 0.035)) / 1080 }, rgb, 0.72)
            }
          }
        }
        cctx.restore()
      })
    }

    /** Measures geometry so we can verify zero corona-to-label or label-to-label collisions. */
    window.auditProposal = function () {
      const topBar = document.querySelector('.sb-top').getBoundingClientRect()
      const footBar = document.querySelector('.sb-foot').getBoundingClientRect()
      const nodes = [...document.querySelectorAll('.singer')].map((el) => {
        const bubble = el.querySelector('.orb, .cheer-orb').getBoundingClientRect()
        const info = el.querySelector('.singer-info').getBoundingClientRect()
        const scored = el.querySelector('.orb') !== null
        const r = bubble.width * (scored ? 0.84 : 0.64)
        return {
          name: el.querySelector('.singer-name').innerText.trim(),
          cx: bubble.left + bubble.width / 2,
          cy: bubble.top + bubble.height / 2,
          r,
          info: { left: info.left, top: info.top, right: info.right, bottom: info.bottom },
        }
      })
      const issues = []
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i]
        if (a.cy - a.r < topBar.bottom + 4) issues.push(a.name + ' corona near header')
        if (a.info.bottom > footBar.top - 4) issues.push(a.name + ' label near footer (' + Math.round(a.info.bottom) + ' vs ' + Math.round(footBar.top) + ')')
        if (a.info.top < a.cy + a.r) issues.push(a.name + ' label touches own corona')
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j]
          const dist = Math.hypot(a.cx - b.cx, a.cy - b.cy)
          if (dist < a.r + b.r) issues.push('corona overlap: ' + a.name + ' & ' + b.name)
          const labelHit =
            a.info.left < b.info.right &&
            a.info.right > b.info.left &&
            a.info.top < b.info.bottom &&
            a.info.bottom > b.info.top
          if (labelHit) issues.push('label overlap: ' + a.name + ' & ' + b.name)
          // Check a's label against b's corona circle and vice versa.
          for (const [lbl, cir] of [[a, b], [b, a]]) {
            const nx = Math.max(lbl.info.left, Math.min(cir.cx, lbl.info.right))
            const ny = Math.max(lbl.info.top, Math.min(cir.cy, lbl.info.bottom))
            if (Math.hypot(nx - cir.cx, ny - cir.cy) < cir.r) {
              issues.push('label-corona overlap: ' + lbl.name + ' & ' + cir.name)
            }
          }
        }
      }
      return issues
    }
  </script>
</body>
</html>`
}

async function launchBrowser() {
  let pw
  try {
    pw = require('playwright')
  } catch {
    pw = require('@playwright/test')
  }
  return pw.chromium.launch({
    headless: true,
    args: ['--class=agent-browser'],
  })
}

function attachLabelOffsets(plan) {
  return {
    ...plan,
    items: plan.items.map((item) => ({
      ...item,
      labelTop: labelOffset(item.orb, item.singer.score !== null),
    })),
  }
}

const bundleJs = await buildProposalBundle()
const html = buildHtml(bundleJs)
const browser = await launchBrowser()

const JOBS = [
  {
    name: 'a-3.png',
    mode: 'a',
    cast: CAST_3,
    plan: attachLabelOffsets(layoutA(CAST_3)),
  },
  {
    name: 'a-8.png',
    mode: 'a',
    cast: CAST_8,
    plan: attachLabelOffsets(layoutA(CAST_8)),
  },
  {
    name: 'a-15.png',
    mode: 'a',
    cast: CAST_15,
    plan: attachLabelOffsets(layoutA(CAST_15)),
  },
  {
    name: 'b-3.png',
    mode: 'b',
    cast: CAST_3,
    plan: attachLabelOffsets(layoutB(CAST_3)),
  },
  {
    name: 'b-8.png',
    mode: 'b',
    cast: CAST_8,
    plan: attachLabelOffsets(layoutB(CAST_8)),
  },
  {
    name: 'b-15.png',
    mode: 'b',
    cast: CAST_15,
    plan: attachLabelOffsets(layoutB(CAST_15)),
  },
]

try {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  await context.route('https://party.test/**', (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname === '/proposal') {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: html,
      })
    }
    const rel = pathname.replace(/^\//, '')
    const full = join(publicDir, rel)
    if (!existsSync(full))
      return route.fulfill({ status: 404, body: 'Not found' })
    return route.fulfill({
      status: 200,
      contentType: MIME[extname(full)] ?? 'application/octet-stream',
      body: readFileSync(full),
    })
  })
  const page = await context.newPage()
  page.on('pageerror', (err) => {
    console.error('PAGEERROR:', err.message)
    process.exitCode = 1
  })
  await page.goto('https://party.test/proposal')
  await page.evaluate(() => document.fonts.ready)

  for (const job of JOBS) {
    await page.evaluate((cfg) => window.renderProposal(cfg), {
      mode: job.mode,
      cast: job.cast,
      items: job.plan.items,
      threads: job.plan.threads,
      stageArc: job.plan.stageArc,
      fireworks: job.plan.fireworks,
    })
    await page.waitForTimeout(2500)
    const issues = await page.evaluate(() => window.auditProposal())
    const outPath = join(OUT, job.name)
    await page.screenshot({ path: outPath })
    console.log(
      'wrote',
      outPath,
      issues.length === 0 ? 'CLEAN' : `ISSUES: ${issues.join('; ')}`,
    )
  }
  await context.close()
} finally {
  await browser.close()
}
