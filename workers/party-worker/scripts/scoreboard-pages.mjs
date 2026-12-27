// Builds the self-contained moving scoreboard proposal B (out/scoreboard/b.html)
// using the real client/score-orb.ts, client/voice-corona.ts,
// client/fireworks.ts, client/guest-light.ts, stage/legend-faces.ts and the
// melted voiceprint portraits in public/party/build/faces/*.webp (with their
// mattes), with every font, orb texture and portrait inlined as data URLs so
// b.html makes zero external requests. Leaves out/scoreboard/a.html untouched.
//
// Run:
//   node workers/party-worker/scripts/scoreboard-pages.mjs [out-dir]

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const repoDir = join(workerDir, '../..')
const publicDir = join(workerDir, 'public')
const facesDir = join(publicDir, 'party/build/faces')
const require = createRequire(import.meta.url)
const esbuild = createRequire(require.resolve('vite'))('esbuild')

const OUT = process.argv[2] || join(repoDir, 'out/scoreboard')
mkdirSync(OUT, { recursive: true })

function toDataUrl(absPath, mime) {
  const b64 = readFileSync(absPath).toString('base64')
  return `data:${mime};base64,${b64}`
}

/** Reads brand.css and inlines every local orb texture and Inter font file as a
 * base64 data URL so the generated HTML makes zero network requests. */
function inlineBrandCss() {
  const raw = readFileSync(join(publicDir, 'party/brand.css'), 'utf8')
  const assetMap = {
    '/party/build/inter-latin.woff2': toDataUrl(
      join(publicDir, 'party/build/inter-latin.woff2'),
      'font/woff2',
    ),
    '/party/build/inter-latin-ext.woff2': toDataUrl(
      join(publicDir, 'party/build/inter-latin-ext.woff2'),
      'font/woff2',
    ),
    '/party/orb/glass.webp': toDataUrl(
      join(publicDir, 'party/orb/glass.webp'),
      'image/webp',
    ),
    '/party/orb/ring.webp': toDataUrl(
      join(publicDir, 'party/orb/ring.webp'),
      'image/webp',
    ),
    '/party/orb/ring-gold.webp': toDataUrl(
      join(publicDir, 'party/orb/ring-gold.webp'),
      'image/webp',
    ),
    '/party/orb/glint.webp': toDataUrl(
      join(publicDir, 'party/orb/glint.webp'),
      'image/webp',
    ),
    '/party/orb/water.webp': toDataUrl(
      join(publicDir, 'party/orb/water.webp'),
      'image/webp',
    ),
    '/party/orb/water-gold.webp': toDataUrl(
      join(publicDir, 'party/orb/water-gold.webp'),
      'image/webp',
    ),
  }
  let css = raw
  for (const [urlPath, dataUrl] of Object.entries(assetMap)) {
    css = css.split(urlPath).join(dataUrl)
  }
  return { css, glassDataUrl: assetMap['/party/orb/glass.webp'] }
}

/** Inlines every melted portrait (*.webp) and matte (*-matte.webp) from
 * public/party/build/faces/ as data URLs so b.html stays one offline file. */
function loadFaceAssets() {
  const faces = {}
  const mattes = {}
  const files = readdirSync(facesDir).sort()
  for (const file of files) {
    if (!file.endsWith('.webp')) continue
    const dataUrl = toDataUrl(join(facesDir, file), 'image/webp')
    if (file.endsWith('-matte.webp')) {
      mattes[file.slice(0, -'-matte.webp'.length)] = dataUrl
    } else {
      faces[file.slice(0, -'.webp'.length)] = dataUrl
    }
  }
  return { faces, mattes }
}

/** Bundles the real party modules (score-orb, voice-corona, fireworks,
 * guest-light, legend-faces, common, set-list) compiled down to Chromium 53. */
async function buildRealPartyBundle() {
  const entry = `
    import { createScoreOrb, waveHigh } from './client/score-orb'
    import {
      ARC,
      arcStars,
      CORONA_REACH,
      coronaStars,
      HIT,
      paintArc,
      paintRing,
      paintWholeRing,
    } from './client/voice-corona'
    import {
      BRUSH,
      createDice,
      ease,
      LIGHT,
      paintLight,
      softLight,
    } from './client/fireworks'
    import { GUEST_LIGHTS, inkOf, lightOf } from './client/guest-light'
    import { movesLess } from './client/common'
    import { cheersLine } from './src/set-list'
    import { faceOf, legendFaces } from './stage/legend-faces'

    window.PartyEngine = {
      createScoreOrb,
      waveHigh,
      ARC,
      arcStars,
      CORONA_REACH,
      coronaStars,
      HIT,
      paintArc,
      paintRing,
      paintWholeRing,
      BRUSH,
      createDice,
      ease,
      LIGHT,
      paintLight,
      softLight,
      GUEST_LIGHTS,
      inkOf,
      lightOf,
      movesLess,
      cheersLine,
      faceOf,
      legendFaces,
    }
  `
  const built = await esbuild.build({
    absWorkingDir: workerDir,
    stdin: { contents: entry, resolveDir: workerDir, loader: 'ts' },
    alias: { '@': join(repoDir, 'src') },
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['chrome53'],
    write: false,
    logLevel: 'warning',
  })
  return built.outputFiles[0].text
}

const MARK_SVG =
  '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">' +
  '<defs><clipPath id="sb-mark"><circle cx="12" cy="12" r="11.625"/></clipPath></defs>' +
  '<g clip-path="url(#sb-mark)">' +
  '<circle class="mark-dome" cx="12" cy="12" r="11.625"/>' +
  '<path class="mark-liquid" d="M0.375 12C4.5 7.875 7.6875 7.875 12 12S19.5 16.125 23.625 12L24 24H0Z"/>' +
  '<path class="mark-wave" d="M0.375 12C4.5 7.875 7.6875 7.875 12 12S19.5 16.125 23.625 12"/>' +
  '<ellipse class="mark-shine" cx="8.25" cy="5.8" rx="2.625" ry="1.4" transform="rotate(-20 8.25 5.8)"/>' +
  '</g><circle class="mark-rim" cx="12" cy="12" r="11.55"/></svg>'

function proposalBStyle(glassDataUrl) {
  return `
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body {
  margin: 0;
  width: 100%;
  min-height: 100%;
  background: #12081f linear-gradient(180deg, #1d0d33 0, #12081f 48%, #0b0416 100%) no-repeat;
  color: #f7f1ff;
  font-family: var(--font);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
body {
  position: relative;
  min-height: 100vh;
}

/* Portrait sky: GPU-composited img + tiny glow + small arc layers only.
   No mix-blend-mode, no filter while moving, no large canvas repainted per frame. */
.portrait-sky {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
}
.star-field {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.star-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  will-change: opacity, transform;
  -webkit-animation: star-drift 18s ease-in-out infinite alternate;
  animation: star-drift 18s ease-in-out infinite alternate;
}
.star-layer.is-alt {
  -webkit-animation: star-drift-alt 22s ease-in-out infinite alternate;
  animation: star-drift-alt 22s ease-in-out infinite alternate;
}
.sky-dot {
  position: absolute;
  border-radius: 50%;
  background: rgba(235, 224, 255, 0.68);
}
.sky-dot.is-warm {
  background: rgba(255, 228, 168, 0.74);
}
@-webkit-keyframes star-drift {
  0% { opacity: 0.45; -webkit-transform: translate3d(0, 0, 0); transform: translate3d(0, 0, 0); }
  100% { opacity: 0.85; -webkit-transform: translate3d(14px, -10px, 0); transform: translate3d(14px, -10px, 0); }
}
@keyframes star-drift {
  0% { opacity: 0.45; transform: translate3d(0, 0, 0); }
  100% { opacity: 0.85; transform: translate3d(14px, -10px, 0); }
}
@-webkit-keyframes star-drift-alt {
  0% { opacity: 0.78; -webkit-transform: translate3d(0, 0, 0); transform: translate3d(0, 0, 0); }
  100% { opacity: 0.38; -webkit-transform: translate3d(-12px, 8px, 0); transform: translate3d(-12px, 8px, 0); }
}
@keyframes star-drift-alt {
  0% { opacity: 0.78; transform: translate3d(0, 0, 0); }
  100% { opacity: 0.38; transform: translate3d(-12px, 8px, 0); }
}

.p-glow,
.p-face,
.p-arc {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  will-change: opacity, transform;
}
.p-face {
  display: block;
}

.shell {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  padding: 18px 50px 14px;
}
@media (min-width: 1361px) {
  .shell {
    height: 100vh;
    overflow: hidden;
  }
}

/* Header & stage */
.sb-head {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
}
.scrim-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.sb-brand {
  display: flex;
  align-items: center;
  padding: 6px 18px 6px 12px;
  border-radius: 999px;
  background: rgba(11, 4, 22, 0.80);
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: #f7f1ff;
}
.sb-brand .mark {
  width: 34px;
  height: 34px;
  margin-right: 12px;
}
.sb-tag {
  margin-left: 14px;
  padding-left: 14px;
  border-left: 1px solid rgba(218, 200, 248, 0.28);
  color: #ffe2a8;
  font-weight: 600;
}
.sb-totals {
  padding: 7px 18px;
  border-radius: 999px;
  background: rgba(11, 4, 22, 0.80);
  font-size: 26px;
  font-weight: 600;
  color: #e6dbfa;
  font-variant-numeric: tabular-nums;
}

/* Tight soft edge-less dimming strictly behind static text blocks (zero boxes,
   zero large panels — portraits and arcs blend right up to the lettering). */
.txt-soft {
  position: relative;
  display: inline-block;
  max-width: 100%;
  z-index: 1;
}
.txt-soft::before {
  content: '';
  position: absolute;
  top: -11px;
  right: -22px;
  bottom: -11px;
  left: -22px;
  z-index: -1;
  border-radius: 26px;
  pointer-events: none;
  background: rgba(10, 4, 20, 0.86);
  -webkit-filter: blur(16px);
  filter: blur(16px);
}
.txt-soft.is-tight::before {
  top: -10px;
  right: -18px;
  bottom: -10px;
  left: -18px;
  border-radius: 999px;
  background: rgba(10, 4, 20, 0.90);
  -webkit-filter: blur(13px);
  filter: blur(13px);
}

.singer-name,
.hero-name,
.champ-meta,
.champ-song,
.runner-meta,
.lb-sub,
.lb-score,
.lb-rank,
.trio-song,
.trio-meta {
  text-shadow:
    0 2px 8px rgba(7, 2, 16, 0.98),
    0 0 22px rgba(7, 2, 16, 0.90),
    0 0 38px rgba(7, 2, 16, 0.72);
}

/* Hide sub-26px "of the notes" label inside hero orbs so every glyph >= 26px on 1080p */
.orb .orb-unit { display: none; }
.orb .orb-text { transform: translateY(-50%); }

/* Let secondary orbs settle after landing so only #1's water keeps flowing */
.runner-card .orb.is-landed .orb-liquid,
.runner-card .orb.is-landed .orb-wave,
.trio-card .orb.is-landed .orb-liquid,
.trio-card .orb.is-landed .orb-wave {
  animation: none;
}

/* Mini singer-coloured liquid ball & unscored glass sphere (no inner number) */
.mini-orb-wrap {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
}
.mini-corona {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.singer-ball {
  position: relative;
  width: 1em;
  height: 1em;
  border-radius: 50%;
  box-shadow: 0 0 0.34em rgba(var(--ball-rgb), 0.48);
}
.singer-ball-glass {
  position: absolute;
  top: 3%;
  left: 3%;
  width: 94%;
  height: 94%;
  border-radius: 50%;
  overflow: hidden;
  transform: translateZ(0);
  background: radial-gradient(
    circle at 50% 42%,
    rgba(22, 10, 44, 0.92) 0%,
    rgba(13, 6, 28, 0.96) 75%,
    rgba(var(--ball-rgb), 0.22) 100%
  );
}
.singer-ball-fill,
.singer-ball-liquid,
.singer-ball-shine,
.singer-ball-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
.singer-ball-wave {
  display: block;
  position: absolute;
  bottom: 99%;
  left: -15%;
  width: 130%;
  overflow: visible;
}
.singer-ball-shine {
  border-radius: 50%;
  background: url('${glassDataUrl}') center / 100% 100% no-repeat;
  opacity: 0.72;
  pointer-events: none;
}
.singer-ball-ring {
  border-radius: 50%;
  border: 2px solid var(--ball-rim);
  box-shadow: inset 0 0 0.18em rgba(var(--ball-rgb), 0.45);
  pointer-events: none;
}
.unscored-orb {
  position: relative;
  width: 1em;
  height: 1em;
  border-radius: 50%;
  background:
    radial-gradient(circle at 34% 26%, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0) 44%),
    radial-gradient(circle at 50% 58%, rgba(var(--guest-rgb), 0.24), rgba(14, 6, 28, 0.88) 78%);
  border: 2px solid rgba(var(--guest-rgb), 0.72);
  box-shadow: 0 0 0.28em rgba(var(--guest-rgb), 0.42);
}
.unscored-orb::after {
  content: '';
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%;
  background: url('${glassDataUrl}') center / 100% 100% no-repeat;
  opacity: 0.48;
  pointer-events: none;
}

/* Dedicated bottom trial strip (never overlaps rows) */
.trial-strip {
  position: relative;
  z-index: 5;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 6px;
}
.pager-pill,
.count-switch {
  display: inline-flex;
  align-items: center;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(11, 4, 22, 0.86);
}
.count-switch {
  margin-left: auto;
}
.corner-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: #e2d6f8;
  font-family: inherit;
  font-size: 26px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 5px 15px;
  border-radius: 999px;
  cursor: pointer;
  line-height: 1.1;
}
.corner-btn.is-on {
  background: #58a6ff;
  color: #0b111a;
}

/* Proposal B layout: left persistent podium rail + right ranked list */
.split {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  width: 100%;
  max-width: 1820px;
  margin: 10px auto 0;
}

.podium-rail {
  width: 39%;
  flex: none;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: 36px;
}
.split.is-trio-only .podium-rail {
  width: 44%;
  padding-right: 32px;
}

.champ-block {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.champ-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.champ-corona,
.runner-corona {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.champ-plate {
  position: relative;
  z-index: 2;
  width: 100%;
  margin-top: 2px;
  text-align: center;
  transform: translateZ(0);
}
.champ-plate .txt-soft {
  padding: 6px 16px 8px;
}
.champ-title-row {
  display: flex;
  align-items: center;
  justify-content: center;
}
.champ-title-row .medal-svg {
  width: 54px;
  height: 58px;
  margin-right: 12px;
  flex: none;
}
.hero-name {
  font-size: 46px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.champ-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #e6dbfa;
  font-variant-numeric: tabular-nums;
}
.champ-song {
  margin-top: 4px;
  font-size: 27px;
  font-weight: 600;
  color: #ffe2a8;
}
.champ-bar {
  width: 240px;
  height: 9px;
  margin: 10px auto 0;
  border-radius: 999px;
  background: rgba(218, 200, 248, 0.22);
  overflow: hidden;
}
.champ-bar-fill {
  height: 100%;
  border-radius: 999px;
}

/* Runners-up (#2 and #3) on the left podium rail */
.runners-pair {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-top: 10px;
}
.runner-card {
  width: 48.5%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.runner-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.runner-plate {
  position: relative;
  z-index: 2;
  width: 100%;
  margin-top: 2px;
  transform: translateZ(0);
}
.runner-plate .txt-soft {
  padding: 5px 10px 6px;
}
.runner-head {
  display: flex;
  align-items: center;
  justify-content: center;
}
.runner-head .medal-svg {
  width: 46px;
  height: 50px;
  margin-right: 9px;
  flex: none;
}
.runner-card .singer-name {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.018em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.runner-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 500;
  color: #e4d8fa;
  font-variant-numeric: tabular-nums;
}

/* Right Column: Open-sky ranked list starting at Place 4 */
.board-col {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: stretch;
  padding: 6px 20px;
  transform: translateZ(0);
}
.lb-row {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  padding: 6px 10px 6px 6px;
}
.lb-rank {
  width: 56px;
  flex: none;
  text-align: center;
  font-size: 32px;
  font-weight: 800;
  color: #ece2fc;
  font-variant-numeric: tabular-nums;
}
.lb-row .mini-orb-wrap {
  margin: 0 18px 0 6px;
}
.lb-main {
  flex: 1;
  min-width: 0;
  padding-right: 16px;
}
.lb-main .txt-soft {
  padding: 4px 12px 5px;
}
.lb-name-line {
  display: flex;
  align-items: center;
}
.lb-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  margin-right: 12px;
  flex: none;
  box-shadow: 0 0 10px currentColor;
}
.lb-row .singer-name {
  font-size: 38px;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.018em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.board-col.is-roomy .lb-row .singer-name {
  font-size: 42px;
}
.lb-sub {
  margin-top: 3px;
  padding-left: 23px;
  font-size: 26px;
  font-weight: 500;
  color: #e4d8fa;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.lb-right {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 170px;
}
.lb-right .txt-soft {
  padding: 5px 10px;
}
.lb-score-inner {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.lb-score {
  font-size: 42px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.025em;
  color: #f7f1ff;
  line-height: 1;
}
.lb-score.is-gold {
  color: #ffe29e;
}
.lb-score.is-unscored {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0;
  color: #e6dbfa;
}
.lb-bar {
  width: 146px;
  height: 8px;
  margin-top: 8px;
  border-radius: 999px;
  background: rgba(218, 200, 248, 0.22);
  overflow: hidden;
}
.lb-bar-fill {
  height: 100%;
  border-radius: 999px;
}

/* 3-singer mode in B: spacious balanced right side, full-width presence */
.trio-right {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  padding: 18px 24px 18px 10px;
}
.trio-card {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 16px 12px;
}
.trio-orb-stage {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 32px;
}
.trio-info {
  flex: 1;
  min-width: 0;
}
.trio-info .txt-soft {
  padding: 10px 18px 12px;
}
.trio-head {
  display: flex;
  align-items: center;
}
.trio-head .medal-svg {
  width: 52px;
  height: 56px;
  margin-right: 14px;
  flex: none;
}
.trio-info .singer-name {
  font-size: 46px;
  font-weight: 800;
  line-height: 1.1;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.trio-song {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 600;
  color: #ffe2a8;
}
.trio-meta {
  margin-top: 5px;
  font-size: 26px;
  font-weight: 500;
  color: #e6dbfa;
  font-variant-numeric: tabular-nums;
}
.trio-bar {
  width: 300px;
  max-width: 100%;
  height: 9px;
  margin-top: 12px;
  border-radius: 999px;
  background: rgba(218, 200, 248, 0.22);
  overflow: hidden;
}
.trio-bar-fill {
  height: 100%;
  border-radius: 999px;
}

/* Responsive: Tablet Landscape (<= 1360px) */
@media (max-width: 1360px) {
  .shell { padding: 10px 20px 10px; }
  .sb-brand { font-size: 20px; padding: 5px 14px 5px 10px; }
  .sb-brand .mark { width: 26px; height: 26px; margin-right: 9px; }
  .sb-totals { font-size: 17px; padding: 6px 14px; }
  .corner-btn { font-size: 16px; padding: 5px 11px; }
  .trial-strip { margin-top: 4px; padding-top: 4px; }
  .split { margin-top: 6px; }
  .podium-rail { width: 41%; padding-right: 18px; }
  .hero-name { font-size: 28px; }
  .champ-meta, .champ-song { font-size: 16px; }
  .champ-title-row .medal-svg { width: 34px; height: 37px; margin-right: 8px; }
  .runner-head .medal-svg { width: 30px; height: 33px; margin-right: 7px; }
  .runner-card .singer-name { font-size: 22px; }
  .runner-meta { font-size: 15px; }
  .board-col { padding: 4px 10px; }
  .lb-row { padding: 4px 6px 4px 4px; }
  .lb-rank { width: 36px; font-size: 21px; }
  .lb-row .mini-orb-wrap { margin: 0 12px 0 4px; }
  .lb-main .txt-soft { padding: 2px 8px 3px; }
  .lb-row .singer-name,
  .board-col.is-roomy .lb-row .singer-name { font-size: 23px; }
  .lb-sub { font-size: 15px; padding-left: 18px; }
  .lb-right { min-width: 110px; }
  .lb-score { font-size: 27px; }
  .lb-score.is-unscored { font-size: 17px; }
  .lb-bar { width: 98px; height: 6px; margin-top: 5px; }
  .trio-head .medal-svg { width: 36px; height: 39px; margin-right: 10px; }
  .trio-info .singer-name { font-size: 30px; }
  .trio-song, .trio-meta { font-size: 17px; }
  .trio-bar { width: 190px; height: 7px; margin-top: 8px; }
}

/* Responsive: Tablet Portrait (<= 960px) */
@media (max-width: 960px) {
  .split { flex-direction: column; }
  .podium-rail,
  .split.is-trio-only .podium-rail { width: 100%; padding-right: 0; margin-bottom: 10px; }
  .runners-pair { max-width: 680px; margin: 8px auto 0; width: 100%; }
}

/* Responsive: Phone (<= 640px) — all 8 singers + trial strip fit cleanly in 390x844! */
@media (max-width: 640px) {
  .shell { padding: 8px 10px 8px; min-height: 100vh; }
  .sb-head { flex-direction: row; flex-wrap: wrap; align-items: center; }
  .sb-brand { font-size: 16px; padding: 4px 10px 4px 8px; }
  .sb-brand .mark { width: 20px; height: 20px; margin-right: 7px; }
  .sb-tag { margin-left: 8px; padding-left: 8px; }
  .sb-totals { font-size: 13px; padding: 4px 10px; margin-top: 4px; }
  .split { margin-top: 2px; }
  .podium-rail,
  .split.is-trio-only .podium-rail { margin-bottom: 4px; }
  .champ-plate { margin-top: -2px; }
  .champ-plate .txt-soft { padding: 2px 10px 3px; }
  .champ-title-row .medal-svg { width: 26px; height: 28px; margin-right: 6px; }
  .hero-name { font-size: 20px; }
  .champ-meta, .champ-song { font-size: 14px; margin-top: 1px; }
  .champ-bar { width: 140px; height: 5px; margin-top: 5px; }
  .runners-pair { margin-top: 4px; }
  .runner-card { width: 49%; }
  .runner-plate { margin-top: -2px; }
  .runner-plate .txt-soft { padding: 2px 5px 3px; }
  .runner-head .medal-svg { width: 24px; height: 26px; margin-right: 5px; }
  .runner-card .singer-name { font-size: 17px; line-height: 1.12; }
  .runner-meta { font-size: 15px; margin-top: 1px; }
  .board-col { padding: 2px 0 0; }
  .lb-row { padding: 4px 2px 4px 0; }
  .lb-rank { width: 20px; font-size: 16px; }
  .lb-row .mini-orb-wrap { margin: 0 7px 0 2px; }
  .lb-dot { display: none; }
  .lb-main { padding-right: 6px; }
  .lb-main .txt-soft { padding: 1px 6px; }
  .lb-row .singer-name,
  .board-col.is-roomy .lb-row .singer-name {
    font-size: 17px;
    line-height: 1.12;
  }
  .lb-sub {
    font-size: 13px;
    margin-top: 1px;
    padding-left: 0;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
  }
  .lb-right { min-width: 56px; }
  .lb-right .txt-soft { padding: 1px 5px; }
  .lb-score { font-size: 19px; }
  .lb-score.is-unscored { font-size: 13px; }
  .lb-bar { display: none; }
  .trio-right { padding: 6px 0; }
  .trio-card { padding: 8px 4px; }
  .trio-orb-stage { margin-right: 12px; }
  .trio-head .medal-svg { width: 28px; height: 30px; margin-right: 7px; }
  .trio-info .singer-name { font-size: 19px; }
  .trio-song, .trio-meta { font-size: 15px; margin-top: 2px; }
  .trio-bar { width: 140px; height: 6px; margin-top: 6px; }
  .trial-strip { margin-top: 4px; padding-top: 2px; }
  .corner-btn { font-size: 14px; padding: 4px 10px; }
  .txt-soft::before { top: -6px; right: -12px; bottom: -6px; left: -12px; -webkit-filter: blur(11px); filter: blur(11px); }
  .txt-soft.is-tight::before { top: -5px; right: -9px; bottom: -5px; left: -9px; -webkit-filter: blur(9px); filter: blur(9px); }
}

@media (prefers-reduced-motion: reduce) {
  .orb-liquid, .orb-wave, .orb-glint, .orb-glow.is-gold, .orb-value,
  .sky-corona, .sky-face, .star-layer {
    -webkit-animation: none !important;
    animation: none !important;
  }
}
`
}

function proposalBRuntimeJs() {
  return `
(function () {
  var P = window.PartyEngine;
  var ASSETS = window.__SB_FACES;

  // ── Made-up singers with voice ranges and own voiceprint twins ──
  // bruce-dickinson, johnny-cash and michael-jackson appear ONLY as a singer's
  // own twin (enforced by stage/legend-faces.ts OWN_ONLY).
  var ALL_SINGERS = [
    { id: 's1',  guestId: 'g1', name: 'Marta',                   score: 97,   songs: 4, cheers: 24, bestSong: 'Lanterns on the Quay', style: 'ballad',  seed: 0.13, ownFace: 'adele',            range: [58, 78] },
    { id: 's2',  guestId: 'g2', name: 'Tomáš',                   score: 92,   songs: 3, cheers: 18, bestSong: 'Paper Boats',          style: 'anthem',  seed: 0.24, ownFace: 'freddie',          range: [50, 71] },
    { id: 's3',  guestId: 'g3', name: 'Nora',                    score: 92,   songs: 3, cheers: 15, bestSong: 'Harbour Wind',         style: 'soul',    seed: 0.35, ownFace: 'whitney-houston',  range: [58, 79] },
    { id: 's4',  guestId: 'g4', name: 'Đurđica Novak-Kovačević', score: 88,   songs: 3, cheers: 13, bestSong: 'Rain on the Pier',     style: 'ballad',  seed: 0.46, ownFace: 'aretha-franklin',  range: [57, 78] },
    { id: 's5',  guestId: 'g5', name: 'Luka',                    score: 84,   songs: 3, cheers: 19, bestSong: 'Late Tram Home',       style: 'pop',     seed: 0.57, ownFace: 'david-bowie',      range: [45, 66] },
    { id: 's6',  guestId: 'g6', name: 'Katarina-Magdalena',      score: 84,   songs: 2, cheers: 11, bestSong: 'Copper Bells',         style: 'soul',    seed: 0.68, ownFace: 'amy-winehouse',    range: [53, 74] },
    { id: 's7',  guestId: 'g1', name: 'Sora',                    score: 79,   songs: 2, cheers: 10, bestSong: 'Midnight Ferry',       style: 'pop',     seed: 0.79, ownFace: 'ariana-grande',    range: [62, 83] },
    { id: 's8',  guestId: 'g2', name: 'Bartłomiej Kowalczyk',    score: 76,   songs: 2, cheers: 9,  bestSong: 'North Pier',           style: 'anthem',  seed: 0.19, ownFace: 'elvis',            range: [44, 65] },
    { id: 's9',  guestId: 'g3', name: 'Eleni',                   score: 73,   songs: 2, cheers: 8,  bestSong: 'Salt Air',             style: 'ballad',  seed: 0.31, ownFace: 'edith-piaf',       range: [57, 77] },
    { id: 's10', guestId: 'g4', name: 'Łukasz',                  score: 73,   songs: 2, cheers: 6,  bestSong: 'Silver Trolley',       style: 'pop',     seed: 0.42, ownFace: 'prince',           range: [51, 72] },
    { id: 's11', guestId: 'g5', name: 'Anastasiya Petrovskaya',  score: 69,   songs: 2, cheers: 7,  bestSong: 'Winter Radio',         style: 'soul',    seed: 0.53, ownFace: 'celine-dion',      range: [61, 82] },
    { id: 's12', guestId: 'g6', name: 'Mateo',                   score: 66,   songs: 2, cheers: 12, bestSong: 'Glass Harbour',        style: 'anthem',  seed: 0.64, ownFace: 'michael-jackson',  range: [50, 72] },
    { id: 's13', guestId: 'g1', name: 'Freja',                   score: 63,   songs: 1, cheers: 5,  bestSong: 'Blue Station',         style: 'pop',     seed: 0.75, ownFace: 'lady-gaga',        range: [58, 79] },
    { id: 's14', guestId: 'g2', name: 'Yusuf',                   score: 59,   songs: 1, cheers: 6,  bestSong: 'Amber Street',         style: 'soul',    seed: 0.86, ownFace: 'barry-white',      range: [41, 62] },
    { id: 's15', guestId: 'g3', name: 'Mireia',                  score: 54,   songs: 1, cheers: 4,  bestSong: 'Evening Bells',        style: 'ballad',  seed: 0.91, ownFace: 'nina-simone',      range: [53, 75] },
    { id: 's16', guestId: 'g4', name: 'Ivo',                     score: null, songs: 2, cheers: 14, bestSong: 'Summer Radio',         style: 'pop',     seed: 0.27, ownFace: 'johnny-cash',      range: [41, 63] },
    { id: 's17', guestId: 'g5', name: 'Hana',                    score: null, songs: 2, cheers: 11, bestSong: 'Eastbound',            style: 'soul',    seed: 0.38, ownFace: 'dolly-parton',     range: [61, 82] },
    { id: 's18', guestId: 'g6', name: 'Pia',                     score: null, songs: 1, cheers: 7,  bestSong: 'Evening Ferry',        style: 'ballad',  seed: 0.49, ownFace: 'billie-holiday',   range: [54, 74] },
    { id: 's19', guestId: 'g1', name: 'Bram',                    score: null, songs: 1, cheers: 3,  bestSong: 'Corner Café',          style: 'anthem',  seed: 0.61, ownFace: 'bruce-dickinson',  range: [50, 72] },
    { id: 's20', guestId: 'g2', name: 'Tessa',                   score: null, songs: 1, cheers: 0,  bestSong: 'After Rain',           style: 'pop',     seed: 0.72, ownFace: null,               range: [54, 75] }
  ];

  function castFor(count) {
    if (count === 3) return [ALL_SINGERS[0], ALL_SINGERS[2], ALL_SINGERS[3]];
    if (count === 8) return ALL_SINGERS.slice(0, 7).concat([ALL_SINGERS[15]]);
    if (count === 15) {
      return ALL_SINGERS.slice(0, 11).concat([
        ALL_SINGERS[15],
        ALL_SINGERS[16],
        ALL_SINGERS[17],
        ALL_SINGERS[19]
      ]);
    }
    return ALL_SINGERS.slice(0, 20);
  }

  function rankCast(list) {
    var sorted = list.slice().sort(function (a, b) {
      if (a.score === null && b.score === null) return b.cheers - a.cheers || b.songs - a.songs;
      if (a.score === null) return 1;
      if (b.score === null) return -1;
      if (b.score !== a.score) return b.score - a.score;
      return b.cheers - a.cheers || b.songs - a.songs;
    });
    var out = [];
    var lastScore = null;
    var lastPlace = 0;
    for (var i = 0; i < sorted.length; i += 1) {
      var s = sorted[i];
      var place = null;
      if (s.score !== null) {
        if (lastScore !== null && s.score === lastScore) {
          place = lastPlace;
        } else {
          place = i + 1;
          lastPlace = place;
          lastScore = s.score;
        }
      }
      out.push({ singer: s, place: place, index: i });
    }
    return out;
  }

  function splitBalanced(items, maxPerPage) {
    if (items.length === 0) return [];
    var pages = Math.max(1, Math.ceil(items.length / maxPerPage));
    var base = Math.floor(items.length / pages);
    var extra = items.length % pages;
    var out = [];
    var idx = 0;
    for (var p = 0; p < pages; p += 1) {
      var len = base + (p < extra ? 1 : 0);
      out.push(items.slice(idx, idx + len));
      idx += len;
    }
    return out;
  }

  // ── Real-shape vocal contours (for orb coronas & near portrait arcs) ──
  var STYLE_INTERVALS = {
    ballad: [0, 2, 4, 5, 7, 7, 9, 7, 5, 4, 2, 0],
    anthem: [0, 0, 4, 5, 7, 9, 12, 12, 9, 7, 5, 4],
    soul:   [0, 3, 5, 6, 7, 10, 7, 5, 3, 2, 0, 3],
    pop:    [0, 2, 4, 4, 7, 9, 7, 5, 4, 2, 4, 2]
  };

  function makeVoicePoints(seed, style, score, range) {
    var dice = P.createDice(seed);
    var scale = STYLE_INTERVALS[style] || STYLE_INTERVALS.ballad;
    var lo = range ? range[0] : 55;
    var hi = range ? range[1] : 76;
    var baseMidi = lo + Math.floor(dice() * Math.max(1, Math.min(8, hi - lo - 10)));
    var phraseCount = style === 'ballad' ? 5 : style === 'pop' ? 7 : 6;
    var totalBins = 236;
    var breathBins = Math.round(totalBins * (0.024 + dice() * 0.012));
    var usableBins = totalBins - breathBins * (phraseCount - 1);
    var raw = [];
    var binCursor = 1;
    var chorusIdx = Math.floor(phraseCount * 0.56);

    for (var p = 0; p < phraseCount; p += 1) {
      var remainPhrases = phraseCount - p;
      var ideal = Math.floor(usableBins / phraseCount);
      var pBins = p === phraseCount - 1
        ? Math.max(20, totalBins - 2 - binCursor)
        : Math.max(20, Math.round(ideal * (0.88 + dice() * 0.24)));
      if (binCursor + pBins > totalBins - 2) pBins = Math.max(0, totalBins - 2 - binCursor);
      if (pBins < 14) break;

      var lift = p === chorusIdx ? 4 : p === chorusIdx + 1 ? 2 : p === 0 ? -1 : 0;
      var noteCount = 3 + Math.floor(dice() * 2);
      var offset = Math.floor(dice() * scale.length);
      var prevPitch = baseMidi + lift + scale[offset % scale.length];
      var events = [];

      for (var n = 0; n < noteCount; n += 1) {
        var idx = (offset + n * 2 + Math.floor(dice() * 2)) % scale.length;
        var target = baseMidi + lift + scale[idx];
        if (Math.abs(target - prevPitch) > 6) {
          target = prevPitch + (target > prevPitch ? 5 : -5);
        }
        if (p === chorusIdx && n === noteCount - 2) {
          target = Math.min(prevPitch + 5, baseMidi + 11);
        }
        if (n === noteCount - 1 && style !== 'anthem') {
          target = Math.max(baseMidi - 2, prevPitch - (1 + dice() * 2.5));
        }
        var isSlide = n > 0 && Math.abs(target - prevPitch) >= 2 && dice() > 0.3;
        var weight = n === noteCount - 1 ? 2.0 : (p === chorusIdx && n === noteCount - 2 ? 1.85 : 1.0);
        events.push({ from: prevPitch, to: target, slide: isSlide, weight: weight });
        prevPitch = target;
      }

      var totalW = 0;
      for (var ew = 0; ew < events.length; ew += 1) totalW += events[ew].weight;

      var hitRate = score === null ? null : score / 100;
      var localBin = 0;
      for (var e = 0; e < events.length; e += 1) {
        var ev = events[e];
        var eBins = Math.max(6, Math.round((ev.weight / totalW) * pBins));
        var vibAmp = ev.weight > 1.3 ? 0.22 : 0.12;
        var vibFreq = 0.45 + dice() * 0.2;
        var slideFrac = ev.slide ? 0.26 : 0.08;
        var noteHit = hitRate === null ? null : (score === 100 ? 1 : (dice() < hitRate ? 1 : 0));

        for (var k = 0; k < eBins && localBin < pBins; k += 1, localBin += 1) {
          var at = (binCursor + localBin + 0.5) / totalBins;
          var u = k / Math.max(1, eBins - 1);
          var midi;
          if (u < slideFrac) {
            midi = ev.from + (ev.to - ev.from) * P.ease(0, slideFrac, u);
          } else {
            var holdU = (u - slideFrac) / Math.max(0.01, 1 - slideFrac);
            midi = ev.to + Math.sin(k * vibFreq) * vibAmp * Math.min(1, holdU * 2.2);
          }
          var hit = noteHit;
          if (hitRate !== null && score < 100 && u < slideFrac && Math.abs(ev.to - ev.from) >= 4 && dice() > hitRate + 0.1) {
            hit = 0;
          }
          raw.push([at, Math.max(lo, Math.min(hi, midi)), hit]);
        }
      }
      binCursor += pBins + Math.max(4, Math.round(breathBins * (0.8 + dice() * 0.4)));
      if (remainPhrases <= 1 || binCursor >= totalBins - 16) break;
    }

    if (score !== null && raw.length > 0) {
      var wantHits = Math.round((score / 100) * raw.length);
      var gotHits = 0;
      for (var r = 0; r < raw.length; r += 1) if (raw[r][2] === 1) gotHits += 1;
      for (var r2 = 0; r2 < raw.length && gotHits !== wantHits; r2 += 1) {
        if (gotHits < wantHits && raw[r2][2] === 0) {
          raw[r2][2] = 1;
          gotHits += 1;
        } else if (gotHits > wantHits && raw[r2][2] === 1) {
          raw[r2][2] = 0;
          gotHits -= 1;
        }
      }
    }
    return raw;
  }

  // ── Helpers & colour tinting ───────────────────────────────
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function countWord(n, one) {
    return n === 1 ? '1\\u00a0' + one : n + '\\u00a0' + one + 's';
  }

  function mixRgb(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  function rgbHex(rgb) {
    return '#' + rgb.map(function (v) {
      var h = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return h.length === 1 ? '0' + h : h;
    }).join('');
  }

  // Matches client/sky-glows.ts onGround() so singer colours never turn muddy on plum.
  var GROUND = [0.62, 0.36, 0.9];
  function onGround(rgb) {
    var back = [rgb[0] * GROUND[0], rgb[1] * GROUND[1], rgb[2] * GROUND[2]];
    var most = Math.max(1, back[0], back[1], back[2]);
    return [
      Math.round(0.8 * rgb[0] + (0.2 * back[0] * 255) / most),
      Math.round(0.8 * rgb[1] + (0.2 * back[1] * 255) / most),
      Math.round(0.8 * rgb[2] + (0.2 * back[2] * 255) / most)
    ];
  }

  function makeStarLooks(rgb) {
    var main = mixRgb(rgb, [255, 240, 210], 0.20);
    var mainCore = mixRgb(rgb, [255, 253, 246], 0.80);
    var cool = mixRgb(rgb, [130, 174, 255], 0.40);
    var coolCore = mixRgb(cool, [242, 247, 255], 0.72);
    return {
      hit: {
        color: main,
        later: main,
        bright: 1,
        line: main.join(','),
        glow: rgb,
        core: rgbHex(mainCore),
        ray: 0.4,
        shine: 1.05
      },
      miss: {
        color: cool,
        later: cool,
        bright: 0.82,
        line: cool.join(','),
        glow: cool,
        core: rgbHex(coolCore),
        ray: 0.28,
        shine: 0.78
      }
    };
  }

  function tintStars(stars, rgb) {
    var looks = makeStarLooks(rgb);
    return stars.map(function (st) {
      var isHit = st.light === P.HIT;
      return {
        at: st.at,
        x: st.x,
        y: st.y,
        light: isHit ? looks.hit : looks.miss,
        weight: st.weight,
        joined: st.joined,
        phrase: st.phrase
      };
    });
  }

  // ── Evening portrait roster using the real stage/legend-faces.ts rules ──
  // Each singer's own voiceprint twin comes first (marked isOwn: true so it
  // emerges larger and stays longer), followed by band-matched song companions
  // picked by legendFaces() (which enforces OWN_ONLY and smilesFirst).
  function buildEveningPortraits(ranked, singerPointsMap) {
    var seen = {};
    var roster = [];
    var MAX_POOL = 22; // Keeps decoded bitmap memory well under 60 MB.

    // Pass 1: every singer's own twin first (ranked order: podium first).
    for (var i = 0; i < ranked.length; i += 1) {
      var s = ranked[i].singer;
      if (s.ownFace && ASSETS.faces[s.ownFace] && !seen[s.ownFace]) {
        seen[s.ownFace] = true;
        roster.push({
          face: s.ownFace,
          isOwn: true,
          singer: s,
          rgb: P.lightOf(s.guestId),
          points: singerPointsMap[s.id] || []
        });
      }
    }

    // Pass 2: song companions from the real legendFaces(sung, ownFace) function
    // (deterministic Math.random override during build for repeatable screenshots).
    var origRandom = Math.random;
    var det = P.createDice(0.41);
    Math.random = function () { return det(); };
    try {
      var perSingerLists = [];
      for (var j = 0; j < ranked.length; j += 1) {
        var sg = ranked[j].singer;
        var pts = singerPointsMap[sg.id] || [];
        var sung = [];
        for (var p = 0; p < pts.length; p += 1) sung.push(pts[p][1]);
        var names = P.legendFaces(sung, sg.ownFace);
        perSingerLists.push({ singer: sg, names: names });
      }
      // Interleave round-robin so every singer contributes companions evenly.
      for (var depth = 0; depth < 8 && roster.length < MAX_POOL; depth += 1) {
        for (var k = 0; k < perSingerLists.length && roster.length < MAX_POOL; k += 1) {
          var cand = perSingerLists[k].names[depth];
          if (cand && ASSETS.faces[cand] && !seen[cand]) {
            seen[cand] = true;
            var owner = perSingerLists[k].singer;
            roster.push({
              face: cand,
              isOwn: false,
              singer: owner,
              rgb: P.lightOf(owner.guestId),
              points: singerPointsMap[owner.id] || []
            });
          }
        }
      }
    } finally {
      Math.random = origRandom;
    }

    return roster;
  }

  // ── Portrait Sky Engine (GPU-only img/canvas layers, 3 depths, < 60 MB) ──
  // Matches client/sky-faces.ts anatomy: 580x720, hair at 0.24, eyes/arc middle
  // at 0.46, chin at 0.685, shoulders fading out 0.66..0.93.
  var FACE_SHAPE = 580 / 720;
  var FACE_HAIR = 0.24;
  var ARC_MIDDLE = 0.46;
  var ARC_REACH = P.ARC.highest + 0.03;

  // Desktop / tablet landscape: 11 slots across 3 depths (3 far, 5 mid, 3 near).
  // Near slots sit strictly where names & rows are not: left margin beside #1,
  // open center valley between podium and list, and open corridor between list
  // names and right-hand scores. Mid slots frame corners & open gaps without
  // placing faces behind the percentage column.
  var DESKTOP_SLOTS_LIST = [
    // Far depth (3 large, faint atmospheric portraits)
    { depth: 0, nx: 0.21,  ny: 0.46, nh: 0.60, peak: 0.19, dx: 24,  dy: -16, period: 17.5, phase: 2.2,  arcSide: 1 },
    { depth: 0, nx: 0.59,  ny: 0.54, nh: 0.62, peak: 0.18, dx: -22, dy: -14, period: 18.8, phase: 9.4,  arcSide: -1 },
    { depth: 0, nx: 0.77,  ny: 0.30, nh: 0.56, peak: 0.18, dx: -20, dy: 14,  period: 16.6, phase: 13.0, arcSide: -1 },

    // Mid depth (5 medium soft portraits filling corners & open zones)
    { depth: 1, nx: 0.09,  ny: 0.76, nh: 0.43, peak: 0.31, dx: 28,  dy: -20, period: 14.2, phase: 4.5,  arcSide: 1 },
    { depth: 1, nx: 0.38,  ny: 0.77, nh: 0.43, peak: 0.30, dx: -24, dy: -18, period: 15.0, phase: 11.2, arcSide: 1 },
    { depth: 1, nx: 0.57,  ny: 0.25, nh: 0.40, peak: 0.26, dx: 24,  dy: 14,  period: 13.8, phase: 7.4,  arcSide: -1 },
    { depth: 1, nx: 0.77,  ny: 0.25, nh: 0.42, peak: 0.29, dx: -26, dy: 16,  period: 14.6, phase: 1.6,  arcSide: -1 },
    { depth: 1, nx: 0.67,  ny: 0.80, nh: 0.42, peak: 0.28, dx: -24, dy: -18, period: 15.4, phase: 8.8,  arcSide: -1 },

    // Near depth (3 clear hero portraits with singer voice arc & soft coloured light!)
    { depth: 2, nx: 0.095, ny: 0.32, nh: 0.48, peak: 0.50, dx: 34,  dy: -22, period: 12.6, phase: 1.6,  arcSide: 1 },
    { depth: 2, nx: 0.365, ny: 0.32, nh: 0.48, peak: 0.49, dx: -28, dy: -20, period: 13.6, phase: 6.4,  arcSide: 1 },
    { depth: 2, nx: 0.785, ny: 0.61, nh: 0.50, peak: 0.52, dx: -34, dy: -24, period: 13.0, phase: 10.2, arcSide: -1 }
  ];

  // Desktop / tablet 3-singer layout: near slots frame Marta on the left,
  // the lower-middle valley, and the open right margin beside the 2 runner cards.
  var DESKTOP_SLOTS_TRIO = [
    { depth: 0, nx: 0.23,  ny: 0.48, nh: 0.62, peak: 0.19, dx: 24,  dy: -16, period: 17.5, phase: 2.2,  arcSide: 1 },
    { depth: 0, nx: 0.64,  ny: 0.50, nh: 0.62, peak: 0.18, dx: -22, dy: -14, period: 18.8, phase: 9.4,  arcSide: -1 },
    { depth: 0, nx: 0.82,  ny: 0.32, nh: 0.56, peak: 0.18, dx: -20, dy: 14,  period: 16.6, phase: 13.0, arcSide: -1 },

    { depth: 1, nx: 0.09,  ny: 0.74, nh: 0.43, peak: 0.32, dx: 28,  dy: -20, period: 14.2, phase: 4.5,  arcSide: 1 },
    { depth: 1, nx: 0.42,  ny: 0.26, nh: 0.42, peak: 0.31, dx: -24, dy: 14,  period: 15.0, phase: 11.2, arcSide: 1 },
    { depth: 1, nx: 0.72,  ny: 0.22, nh: 0.40, peak: 0.27, dx: 22,  dy: 14,  period: 13.8, phase: 7.4,  arcSide: -1 },
    { depth: 1, nx: 0.89,  ny: 0.25, nh: 0.43, peak: 0.32, dx: -26, dy: 16,  period: 14.6, phase: 1.6,  arcSide: -1 },
    { depth: 1, nx: 0.73,  ny: 0.79, nh: 0.42, peak: 0.30, dx: -24, dy: -16, period: 15.4, phase: 8.8,  arcSide: -1 },

    { depth: 2, nx: 0.095, ny: 0.32, nh: 0.50, peak: 0.52, dx: 34,  dy: -22, period: 12.6, phase: 1.6,  arcSide: 1 },
    { depth: 2, nx: 0.375, ny: 0.73, nh: 0.50, peak: 0.50, dx: -28, dy: -20, period: 13.6, phase: 6.4,  arcSide: 1 },
    { depth: 2, nx: 0.90,  ny: 0.56, nh: 0.52, peak: 0.52, dx: -30, dy: -24, period: 13.0, phase: 10.2, arcSide: -1 }
  ];

  // Phone (<= 640px): 5 portrait slots (1 far, 2 mid, 2 near flanking #1 orb).
  var PHONE_SLOTS = [
    { depth: 0, nx: 0.50, ny: 0.48, nh: 0.42, peak: 0.18, dx: 14,  dy: -12, period: 17.0, phase: 3.0,  arcSide: 1 },
    { depth: 1, nx: 0.22, ny: 0.73, nh: 0.31, peak: 0.28, dx: 16,  dy: -14, period: 14.5, phase: 6.4,  arcSide: 1 },
    { depth: 1, nx: 0.79, ny: 0.62, nh: 0.31, peak: 0.28, dx: -16, dy: -12, period: 15.2, phase: 10.5, arcSide: -1 },
    { depth: 2, nx: 0.20, ny: 0.22, nh: 0.31, peak: 0.46, dx: 16,  dy: -12, period: 12.8, phase: 1.8,  arcSide: 1 },
    { depth: 2, nx: 0.80, ny: 0.22, nh: 0.31, peak: 0.46, dx: -16, dy: -12, period: 13.6, phase: 6.8,  arcSide: -1 }
  ];

  function createPortraitSky(host) {
    var imgCache = {};
    var matteCache = {};
    var slots = [];
    var roster = [];
    var reduced = P.movesLess();
    var rafId = 0;
    var simTime = 2.0;
    var lastTs = 0;
    var frameLog = [];
    var isTrioMode = false;
    var starFieldEl = null;

    function preloadRoster(list) {
      // Evict portraits not in the current evening so decoded memory stays low.
      var keep = {};
      for (var i = 0; i < list.length; i += 1) keep[list[i].face] = true;
      var oldKeys = Object.keys(imgCache);
      for (var k = 0; k < oldKeys.length; k += 1) {
        if (!keep[oldKeys[k]]) {
          delete imgCache[oldKeys[k]];
          delete matteCache[oldKeys[k]];
        }
      }
      for (var j = 0; j < list.length; j += 1) {
        var name = list[j].face;
        if (!imgCache[name] && ASSETS.faces[name]) {
          var im = new Image();
          im.decoding = 'sync';
          im.src = ASSETS.faces[name];
          if (im.decode) im.decode().catch(function () {});
          imgCache[name] = im;
        }
        if (!matteCache[name] && ASSETS.mattes[name]) {
          var mt = new Image();
          mt.decoding = 'sync';
          mt.src = ASSETS.mattes[name];
          if (mt.decode) mt.decode().catch(function () {});
          matteCache[name] = mt;
        }
      }
    }

    function isLoaded(name) {
      var im = imgCache[name];
      return !!(im && im.complete && im.naturalWidth > 0);
    }

    function isMatteLoaded(name) {
      var mt = matteCache[name];
      return !!(mt && mt.complete && mt.naturalWidth > 0);
    }

    function buildStars() {
      if (starFieldEl && starFieldEl.parentNode) {
        starFieldEl.parentNode.removeChild(starFieldEl);
      }
      var wrap = document.createElement('div');
      wrap.className = 'star-field';
      var layerA = document.createElement('div');
      layerA.className = 'star-layer';
      var layerB = document.createElement('div');
      layerB.className = 'star-layer is-alt';
      var dice = P.createDice(0.29);
      var count = window.innerWidth <= 640 ? 12 : 24;
      for (var i = 0; i < count; i += 1) {
        var dot = document.createElement('span');
        var sz = 1.6 + Math.pow(dice(), 2) * 2.1;
        dot.className = 'sky-dot' + (dice() > 0.62 ? ' is-warm' : '');
        dot.style.width = sz.toFixed(1) + 'px';
        dot.style.height = sz.toFixed(1) + 'px';
        dot.style.left = (2 + dice() * 96).toFixed(2) + '%';
        dot.style.top = (4 + dice() * 92).toFixed(2) + '%';
        (i % 2 === 0 ? layerA : layerB).appendChild(dot);
      }
      wrap.appendChild(layerA);
      wrap.appendChild(layerB);
      host.appendChild(wrap);
      starFieldEl = wrap;
    }

    // Clamp portrait center so forehead (0.24*H), chin (0.685*H), and face
    // sides (+/-0.30*W) NEVER clip off any viewport edge even at max drift & scale.
    function safeCenter(def, hPx, vw, vh) {
      var wPx = hPx * FACE_SHAPE;
      var maxScale = 1.08;
      var maxDx = Math.abs(def.dx) * (vw / 1920) * 0.6;
      var maxDy = Math.abs(def.dy) * (vh / 1080) * 0.6;
      var minCx = 0.32 * wPx * maxScale + maxDx + 10;
      var maxCx = vw - 0.32 * wPx * maxScale - maxDx - 10;
      var minCy = 0.27 * hPx * maxScale + maxDy + 10;
      var maxCy = vh - 0.20 * hPx * maxScale - maxDy - 10;
      var cx = Math.max(minCx, Math.min(maxCx, def.nx * vw));
      var cy = Math.max(minCy, Math.min(maxCy, def.ny * vh));
      return { cx: cx, cy: cy, w: wPx, h: hPx };
    }

    function clearDom() {
      // Evaluate near slots FIRST so top singers' own twins claim near hero
      // slots before mid/far slots draw from the evening roster.
      var order = [];
      for (var oi = slots.length - 1; oi >= 0; oi -= 1) order.push(oi);

      for (var oi2 = 0; oi2 < order.length; oi2 += 1) {
        var i = order[oi2];
        var sl = slots[i];
        if (sl.glow) {
          sl.glow.width = sl.glow.height = 0;
          if (sl.glow.parentNode) sl.glow.parentNode.removeChild(sl.glow);
        }
        if (sl.img && sl.img.parentNode) sl.img.parentNode.removeChild(sl.img);
        if (sl.arc) {
          sl.arc.width = sl.arc.height = 0;
          if (sl.arc.parentNode) sl.arc.parentNode.removeChild(sl.arc);
        }
        if (sl.arcWhole) {
          sl.arcWhole.width = sl.arcWhole.height = 0;
          sl.arcWhole = null;
        }
      }
      slots = [];
    }

    function pickEntryFor(slotIdx, cycleNum, excludeMap) {
      if (roster.length === 0) return null;
      var len = roster.length;
      var sl = slots[slotIdx];
      var nearCount = window.innerWidth <= 640 ? 2 : 3;
      var nearStart = slots.length - nearCount;
      var base;
      if (sl && sl.def.depth === 2) {
        // Near slots open directly with the evening's top singers' own twins!
        var nearRank = Math.max(0, slotIdx - nearStart);
        base = (nearRank + cycleNum * 3) % len;
      } else {
        // Mid & far slots start right after the podium twins and step cleanly.
        var step = slotIdx < 3 ? 5 : 3;
        base = (nearCount + slotIdx * 2 + cycleNum * step) % len;
      }
      for (var tries = 0; tries < len; tries += 1) {
        var cand = roster[(base + tries) % len];
        if (!excludeMap[cand.face]) return cand;
      }
      return roster[base];
    }

    function paintGlowCanvas(canvas, rgb) {
      var soft = P.softLight(onGround(rgb));
      if (canvas.width !== soft.width || canvas.height !== soft.height) {
        canvas.width = soft.width;
        canvas.height = soft.height;
      }
      var gctx = canvas.getContext('2d');
      if (gctx) {
        gctx.clearRect(0, 0, canvas.width, canvas.height);
        gctx.drawImage(soft, 0, 0);
      }
    }

    // Prepares the offscreen full arc (exact client/voice-corona.ts paintArc +
    // destination-out matte cut matching client/sky-faces.ts) for a near slot.
    function prepareArc(sl, entry, hPx) {
      if (!sl.arc || !entry || !entry.points || entry.points.length === 0) {
        sl.arcReady = false;
        return;
      }
      var side = Math.round(2 * ARC_REACH * hPx);
      sl.arcSide = side;
      sl.arc.width = side;
      sl.arc.height = side;
      sl.arc.style.width = side + 'px';
      sl.arc.style.height = side + 'px';
      var arcCy = sl.box.cy + (ARC_MIDDLE - 0.5) * hPx;
      sl.arc.style.left = (sl.box.cx - side / 2).toFixed(1) + 'px';
      sl.arc.style.top = (arcCy - side / 2).toFixed(1) + 'px';
      var below = (0.5 - ARC_MIDDLE) * hPx;
      sl.arc.style.transformOrigin = '50% ' + (side / 2 + below).toFixed(1) + 'px';

      var whole = document.createElement('canvas');
      whole.width = side;
      whole.height = side;
      var ctx = whole.getContext('2d');
      if (!ctx) {
        sl.arcReady = false;
        return;
      }
      ctx.translate(side / 2, side / 2);
      ctx.globalCompositeOperation = 'lighter';
      var sky = { ctx: ctx, scale: hPx, detail: 1, grain: 1, brush: P.BRUSH };
      var rawArc = P.arcStars(entry.points);
      var tinted = tintStars(rawArc, entry.rgb);
      P.paintArc(sky, tinted, 0, tinted.length);

      // Cut out the person using their real *-matte.webp so stars sit behind hair.
      var matte = matteCache[entry.face];
      if (matte && matte.complete && matte.naturalWidth > 0) {
        ctx.globalCompositeOperation = 'destination-out';
        var mw = hPx * FACE_SHAPE;
        var mtop = (0.5 - ARC_MIDDLE) * hPx - hPx / 2;
        ctx.drawImage(matte, -mw / 2, mtop, mw, hPx);
      }

      if (sl.arcWhole) sl.arcWhole.width = sl.arcWhole.height = 0;
      sl.arcWhole = whole;
      sl.arcShareDrawn = -1;
      sl.arcReady = true;
    }

    function revealArcShare(sl, share) {
      if (!sl.arc || !sl.arcWhole || !sl.arcReady) return;
      var q = Math.round(share * 32) / 32;
      if (q === sl.arcShareDrawn) return;
      sl.arcShareDrawn = q;
      var shown = sl.arc.getContext('2d');
      if (!shown) return;
      var side = sl.arcSide;
      var middle = side / 2;
      shown.clearRect(0, 0, side, side);
      if (q <= 0.001) return;
      if (q >= 0.999) {
        shown.drawImage(sl.arcWhole, 0, 0);
        // Free temporary whole buffer once arc is 100% painted (saves RAM!).
        sl.arcWhole.width = sl.arcWhole.height = 0;
        sl.arcWhole = null;
        return;
      }
      var from = (P.ARC.from - 0.1) * Math.PI;
      var to = (P.ARC.to + 0.1) * Math.PI;
      var open = q * (to - from);
      var isLeft = sl.def.arcSide > 0;
      shown.save();
      shown.beginPath();
      shown.moveTo(middle, middle);
      shown.arc(middle, middle, side, isLeft ? to - open : from, isLeft ? to : from + open);
      shown.closePath();
      shown.clip();
      shown.drawImage(sl.arcWhole, 0, 0);
      shown.restore();
    }

    function applySlotEntry(sl, entry, vw, vh) {
      sl.entry = entry;
      // Own twins emerge slightly larger (+7%) and linger longer!
      var ownBoost = entry.isOwn ? 1.07 : 1.0;
      var hPx = Math.round(sl.def.nh * vh * ownBoost);
      sl.box = safeCenter(sl.def, hPx, vw, vh);
      sl.img.style.width = sl.box.w.toFixed(1) + 'px';
      sl.img.style.height = sl.box.h.toFixed(1) + 'px';
      sl.img.style.left = (sl.box.cx - sl.box.w / 2).toFixed(1) + 'px';
      sl.img.style.top = (sl.box.cy - sl.box.h / 2).toFixed(1) + 'px';
      if (ASSETS.faces[entry.face]) {
        sl.img.src = ASSETS.faces[entry.face];
      }

      // Coloured soft light behind near portraits (128x128 stretched by GPU).
      if (sl.glow) {
        var glowSide = Math.round(hPx * 1.48);
        var glowCy = sl.box.cy + (ARC_MIDDLE - 0.5) * hPx;
        sl.glow.style.width = glowSide + 'px';
        sl.glow.style.height = glowSide + 'px';
        sl.glow.style.left = (sl.box.cx - glowSide / 2).toFixed(1) + 'px';
        sl.glow.style.top = (glowCy - glowSide / 2).toFixed(1) + 'px';
        paintGlowCanvas(sl.glow, entry.rgb);
      }

      if (sl.arc) {
        prepareArc(sl, entry, hPx);
      }
    }

    function buildSlots() {
      clearDom();
      buildStars();
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      var defs = vw <= 640
        ? PHONE_SLOTS
        : (isTrioMode ? DESKTOP_SLOTS_TRIO : DESKTOP_SLOTS_LIST);

      for (var i = 0; i < defs.length; i += 1) {
        var def = defs[i];
        var zBase = def.depth === 0 ? 1 : def.depth === 1 ? 4 : 8;

        var glow = null;
        if (def.depth === 2) {
          glow = document.createElement('canvas');
          glow.className = 'p-glow';
          glow.style.zIndex = String(zBase);
          host.appendChild(glow);
        }

        var img = document.createElement('img');
        img.className = 'sky-face p-face';
        img.alt = '';
        img.decoding = 'sync';
        img.style.zIndex = String(zBase + 1);
        host.appendChild(img);

        var arc = null;
        if (def.depth === 2) {
          arc = document.createElement('canvas');
          arc.className = 'sky-face p-arc';
          arc.style.zIndex = String(zBase + 2);
          host.appendChild(arc);
        }

        slots.push({
          idx: i,
          def: def,
          glow: glow,
          img: img,
          arc: arc,
          arcWhole: null,
          arcReady: false,
          arcSide: 0,
          arcShareDrawn: -1,
          entry: null,
          cycleNum: -1,
          box: { cx: def.nx * vw, cy: def.ny * vh, w: 300, h: 372 },
          _op: 0,
          _dx: 0,
          _dy: 0,
          _scale: 1
        });
      }
    }

    // Evaluates all slots at wall time t (seconds) with zero duplicate faces.
    function renderAt(t) {
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      var sx = vw / 1920;
      var sy = vh / 1080;

      // Track currently active face names so no two slots show the same portrait.
      var activeFaces = {};
      for (var a = 0; a < slots.length; a += 1) {
        if (slots[a].entry) activeFaces[slots[a].entry.face] = true;
      }

      // Evaluate near slots FIRST so top singers' own twins claim near hero
      // slots before mid/far slots draw from the evening roster.
      var order = [];
      for (var oi = slots.length - 1; oi >= 0; oi -= 1) order.push(oi);

      for (var oi2 = 0; oi2 < order.length; oi2 += 1) {
        var i = order[oi2];
        var sl = slots[i];
        var def = sl.def;
        var basePeriod = def.period;
        // Own twins linger ~25% longer than companions.
        var period = (sl.entry && sl.entry.isOwn) ? basePeriod * 1.24 : basePeriod;
        var shifted = t + def.phase;
        var cyc = Math.floor(shifted / period);
        var age = shifted - cyc * period;

        if (cyc !== sl.cycleNum || !sl.entry) {
          if (sl.entry) delete activeFaces[sl.entry.face];
          var next = pickEntryFor(i, cyc, activeFaces);
          if (next) {
            activeFaces[next.face] = true;
            sl.cycleNum = cyc;
            applySlotEntry(sl, next, vw, vh);
            // Recompute age with the chosen entry's own/companion period cleanly.
            period = next.isOwn ? basePeriod * 1.24 : basePeriod;
            age = shifted - cyc * period;
            if (age < 0) age = ((age % period) + period) % period;
          }
        }

        if (!sl.entry) continue;
        // Never show a portrait before its image is decoded.
        var ready = isLoaded(sl.entry.face);
        var u = Math.max(0, Math.min(1, age / period));

        var op = 0;
        var glowOp = 0;
        var arcOp = 0;
        var arcGrow = 1;
        var scale = 1;
        var dx = 0;
        var dy = 0;

        if (reduced) {
          // Still, serene gallery portrait composition under prefers-reduced-motion.
          op = ready ? def.peak : 0;
          glowOp = ready ? (def.depth === 2 ? 0.24 : def.depth === 1 ? 0.14 : 0.08) : 0;
          arcOp = ready && sl.arc ? 0.80 : 0;
          arcGrow = 1;
          scale = 1;
          dx = 0;
          dy = 0;
        } else if (ready) {
          var fadeIn = 2.1;
          var fadeOut = 2.7;
          var rise = P.ease(0, fadeIn, age);
          var fall = 1 - P.ease(period - fadeOut, period, age);
          var env = rise * fall;
          // Soft gentle arrival lift on entry, settling into luminous afterglow
          // (just like sky-faces.ts AFTERGLOW + FLASH).
          var flash = age < 3.0 ? 0.14 * P.ease(0, 0.7, age) * Math.exp(-age * 1.1) : 0;
          op = Math.min(0.62, (def.peak + flash) * env);

          var gBase = def.depth === 2 ? 0.28 : def.depth === 1 ? 0.17 : 0.10;
          var gLift = age < 3.4 ? 0.18 * P.ease(0, 0.65, age) * Math.exp(-age * 0.9) : 0;
          glowOp = (gBase + gLift) * env;

          // Gentle continuous drift and subtle growth while emerging & lingering.
          var driftU = u - 0.5;
          dx = def.dx * sx * driftU;
          dy = def.dy * sy * driftU;
          scale = 0.96 + 0.08 * P.ease(0, 1, u);

          if (sl.arc) {
            // Voice arc draws itself over 0.95 s as the portrait rises, then fades with it.
            arcGrow = P.ease(0, 0.95, age);
            arcOp = 0.84 * rise * fall;
          }
        }

        sl._op = op;
        sl._dx = dx;
        sl._dy = dy;
        sl._scale = scale;

        var visible = op >= 0.004;
        var tf = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
        sl.img.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          sl.img.style.opacity = op.toFixed(3);
          sl.img.style.transform = tf;
        }
        if (sl.glow) {
          sl.glow.style.visibility = glowOp >= 0.004 ? 'visible' : 'hidden';
          if (glowOp >= 0.004) {
            sl.glow.style.opacity = glowOp.toFixed(3);
            sl.glow.style.transform = tf;
          }
        }
        if (sl.arc) {
          if (sl.arcWhole && ready && isMatteLoaded(sl.entry.face)) {
            revealArcShare(sl, reduced ? 1 : arcGrow);
          }
          sl.arc.style.visibility = arcOp >= 0.004 ? 'visible' : 'hidden';
          if (arcOp >= 0.004) {
            sl.arc.style.opacity = arcOp.toFixed(3);
            sl.arc.style.transform = tf;
          }
        }
      }
    }

    function step(ts) {
      var drawStart = performance.now();
      var rawDtMs = lastTs === 0 ? 0 : Math.max(0, ts - lastTs);
      lastTs = ts;
      var dtSec = Math.min(0.1, rawDtMs / 1000);
      simTime += dtSec;
      renderAt(simTime);
      var drawMs = performance.now() - drawStart;
      if (rawDtMs > 0 && frameLog.length < 240) {
        frameLog.push({ ts: ts, dtMs: rawDtMs, drawMs: drawMs });
      }
      rafId = window.requestAnimationFrame(step);
    }

    function start(eveningRoster, trioMode) {
      stop();
      reduced = P.movesLess();
      roster = eveningRoster;
      isTrioMode = !!trioMode;
      preloadRoster(roster);
      buildSlots();
      simTime = 2.0;
      renderAt(simTime);
      // Re-run once images decode (data URLs decode almost immediately, async).
      var checkDecodes = function () {
        renderAt(simTime);
      };
      var keys = Object.keys(imgCache);
      for (var i = 0; i < keys.length; i += 1) {
        var im = imgCache[keys[i]];
        if (!im.complete) im.onload = checkDecodes;
      }
      var mkeys = Object.keys(matteCache);
      for (var m = 0; m < mkeys.length; m += 1) {
        var mt = matteCache[mkeys[m]];
        if (!mt.complete) mt.onload = checkDecodes;
      }
      if (!reduced) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(step);
      }
    }

    function stop() {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function getState() {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var items = [];
      // Evaluate near slots FIRST so top singers' own twins claim near hero
      // slots before mid/far slots draw from the evening roster.
      var order = [];
      for (var oi = slots.length - 1; oi >= 0; oi -= 1) order.push(oi);

      for (var oi2 = 0; oi2 < order.length; oi2 += 1) {
        var i = order[oi2];
        var sl = slots[i];
        var h = sl.box.h * sl._scale;
        var w = sl.box.w * sl._scale;
        var cx = sl.box.cx + sl._dx;
        var cy = sl.box.cy + sl._dy;
        var top = cy - h / 2;
        items.push({
          idx: i,
          depth: sl.def.depth,
          face: sl.entry ? sl.entry.face : null,
          isOwn: sl.entry ? sl.entry.isOwn : false,
          opacity: Number(sl._op.toFixed(3)),
          cx: Number(cx.toFixed(1)),
          cy: Number(cy.toFixed(1)),
          w: Number(w.toFixed(1)),
          h: Number(h.toFixed(1)),
          foreheadY: Number((top + FACE_HAIR * h).toFixed(1)),
          eyesY: Number((top + ARC_MIDDLE * h).toFixed(1)),
          chinY: Number((top + 0.685 * h).toFixed(1)),
          leftFaceX: Number((cx - 0.30 * w).toFixed(1)),
          rightFaceX: Number((cx + 0.30 * w).toFixed(1)),
          vw: vw,
          vh: vh
        });
      }
      return items;
    }

    function getMemoryStats() {
      var portraitBytes = 0;
      var matteBytes = 0;
      var uniquePortraits = 0;
      var uniqueMattes = 0;
      var pKeys = Object.keys(imgCache);
      for (var i = 0; i < pKeys.length; i += 1) {
        var im = imgCache[pKeys[i]];
        if (im && im.naturalWidth > 0) {
          uniquePortraits += 1;
          portraitBytes += im.naturalWidth * im.naturalHeight * 4;
        }
      }
      var mKeys = Object.keys(matteCache);
      for (var j = 0; j < mKeys.length; j += 1) {
        var mt = matteCache[mKeys[j]];
        if (mt && mt.naturalWidth > 0) {
          uniqueMattes += 1;
          matteBytes += mt.naturalWidth * mt.naturalHeight * 4;
        }
      }
      var allCanvases = document.querySelectorAll('canvas');
      var canvasBytes = 0;
      for (var c = 0; c < allCanvases.length; c += 1) {
        canvasBytes += allCanvases[c].width * allCanvases[c].height * 4;
      }
      var totalBytes = portraitBytes + matteBytes + canvasBytes;
      return {
        portraitSlots: slots.length,
        glowLayers: host.querySelectorAll('.p-glow').length,
        faceLayers: host.querySelectorAll('.p-face').length,
        arcLayers: host.querySelectorAll('.p-arc').length,
        totalSkyLayers: host.querySelectorAll('.p-glow, .p-face, .p-arc').length,
        uniqueDecodedPortraits: uniquePortraits,
        uniqueDecodedMattes: uniqueMattes,
        liveCanvases: allCanvases.length,
        portraitMB: Number((portraitBytes / (1024 * 1024)).toFixed(2)),
        matteMB: Number((matteBytes / (1024 * 1024)).toFixed(2)),
        canvasMB: Number((canvasBytes / (1024 * 1024)).toFixed(2)),
        totalDecodedMB: Number((totalBytes / (1024 * 1024)).toFixed(2))
      };
    }

    return {
      start: start,
      stop: stop,
      jumpTo: function (sec) {
        simTime = sec;
        // Re-prepare arcs cleanly at target timestamp so screenshots show full arcs.
        for (var i = 0; i < slots.length; i += 1) {
          slots[i].cycleNum = -1;
        }
        renderAt(sec);
      },
      getState: getState,
      getMemoryStats: getMemoryStats,
      resetLog: function () { frameLog = []; },
      getLog: function () { return frameLog.slice(); }
    };
  }

  // ── Larger, high-contrast Medal SVGs (silver 2 crisp from a sofa!) ──
  function medalSvg(place) {
    if (place === 1) {
      return '<svg class="medal-svg is-gold" viewBox="0 0 48 52" aria-hidden="true">' +
        '<path d="M13 2h8l2.5 15h-8z" fill="#b45309"/><path d="M27 2h8l-2.5 15h-8z" fill="#f59e0b"/>' +
        '<circle cx="24" cy="33" r="17.5" fill="url(#mg1)" stroke="#fff7d6" stroke-width="2.2"/>' +
        '<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(120,53,15,0.42)" stroke-width="1.3"/>' +
        '<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="#260f00">1</text>' +
        '<defs><linearGradient id="mg1" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#fff4c4"/><stop offset="0.45" stop-color="#f5be48"/><stop offset="1" stop-color="#b86b0d"/>' +
        '</linearGradient></defs></svg>';
    }
    if (place === 2) {
      return '<svg class="medal-svg is-silver" viewBox="0 0 48 52" aria-hidden="true">' +
        '<path d="M13 2h8l2.5 15h-8z" fill="#64748b"/><path d="M27 2h8l-2.5 15h-8z" fill="#cbd5e1"/>' +
        '<circle cx="24" cy="33" r="17.5" fill="url(#mg2)" stroke="#ffffff" stroke-width="2.4"/>' +
        '<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(15,23,42,0.34)" stroke-width="1.4"/>' +
        '<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="#070c18">2</text>' +
        '<defs><linearGradient id="mg2" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#ffffff"/><stop offset="0.52" stop-color="#e8eef6"/><stop offset="1" stop-color="#a8b6c8"/>' +
        '</linearGradient></defs></svg>';
    }
    if (place === 3) {
      return '<svg class="medal-svg is-bronze" viewBox="0 0 48 52" aria-hidden="true">' +
        '<path d="M13 2h8l2.5 15h-8z" fill="#7c2d12"/><path d="M27 2h8l-2.5 15h-8z" fill="#c2410c"/>' +
        '<circle cx="24" cy="33" r="17.5" fill="url(#mg3)" stroke="#ffedd5" stroke-width="2.2"/>' +
        '<circle cx="24" cy="33" r="13.4" fill="none" stroke="rgba(67,20,7,0.42)" stroke-width="1.3"/>' +
        '<text x="24" y="40.5" text-anchor="middle" font-size="22" font-weight="900" fill="#220900">3</text>' +
        '<defs><linearGradient id="mg3" x1="7" y1="15" x2="41" y2="50" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#ffdfc0"/><stop offset="0.50" stop-color="#df8048"/><stop offset="1" stop-color="#8c3614"/>' +
        '</linearGradient></defs></svg>';
    }
    return '';
  }

  // ── Singer-coloured liquid balls for list rows (no inner number) ──
  var MINI_WAVE = 'M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5';

  function singerLiquidOrbHtml(score, rgb, orbPx) {
    var lvl = score === 0 ? -15 : 6 + (90 * score) / 100;
    var wh = P.waveHigh(score).toFixed(2);
    var deep = mixRgb(rgb, [16, 7, 34], 0.62);
    var mid = mixRgb(rgb, [24, 10, 44], 0.25);
    var crest = mixRgb(rgb, [255, 255, 255], 0.28);
    var rimHex = rgbHex(mixRgb(rgb, [255, 255, 255], 0.35));
    var rgbCss = rgb.join(',');

    return '<div class="singer-ball" style="font-size:' + orbPx + 'px;--ball-rgb:' + rgbCss + ';--ball-rim:' + rimHex + '">' +
      '<div class="singer-ball-glass">' +
        '<div class="singer-ball-fill" style="transform:translateY(' + (100 - lvl).toFixed(2) + '%)">' +
          '<div class="singer-ball-liquid" style="background:linear-gradient(180deg,' + rgbHex(mid) + ' 0%,' + rgbHex(deep) + ' 100%)"></div>' +
          '<svg class="singer-ball-wave" style="height:' + wh + '%" viewBox="0 0 96 10" preserveAspectRatio="none" aria-hidden="true">' +
            '<path fill="' + rgbHex(mid) + '" d="' + MINI_WAVE + 'V11H0Z"/>' +
            '<path fill="none" stroke-linecap="round" d="' + MINI_WAVE + '" stroke="' + rgbHex(crest) + '" stroke-width="0.08em" opacity="0.82" vector-effect="non-scaling-stroke"/>' +
            '<path fill="none" stroke-linecap="round" d="' + MINI_WAVE + '" stroke="#ffffff" stroke-width="0.022em" opacity="0.95" vector-effect="non-scaling-stroke"/>' +
          '</svg>' +
        '</div>' +
      '</div>' +
      '<div class="singer-ball-shine"></div>' +
      '<div class="singer-ball-ring"></div>' +
    '</div>';
  }

  function miniBubbleHtml(entry, orbPx) {
    var s = entry.singer;
    var rgb = P.lightOf(s.guestId);
    var coronaSide = Math.round(orbPx * 2 * P.CORONA_REACH);
    var boxSide = Math.round(orbPx * 1.52);
    if (s.score === null) {
      return '<div class="mini-orb-wrap" style="width:' + boxSide + 'px;height:' + boxSide + 'px">' +
        '<canvas class="mini-corona" data-singer="' + s.id + '" width="' + coronaSide + '" height="' + coronaSide + '" style="width:' + coronaSide + 'px;height:' + coronaSide + 'px"></canvas>' +
        '<div class="unscored-orb" style="font-size:' + orbPx + 'px;--guest-rgb:' + rgb.join(',') + '"></div>' +
      '</div>';
    }
    return '<div class="mini-orb-wrap" style="width:' + boxSide + 'px;height:' + boxSide + 'px">' +
      '<canvas class="mini-corona" data-singer="' + s.id + '" width="' + coronaSide + '" height="' + coronaSide + '" style="width:' + coronaSide + 'px;height:' + coronaSide + 'px"></canvas>' +
      singerLiquidOrbHtml(s.score, rgb, orbPx) +
    '</div>';
  }

  function drawStaticCorona(canvas, points, isGold, singerRgbOrNull) {
    var w = canvas.width;
    var h = canvas.height;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.globalCompositeOperation = 'lighter';
    var scale = w / (2 * P.CORONA_REACH);
    var sky = { ctx: ctx, scale: scale, detail: 1, grain: 1, brush: P.BRUSH };
    if (points && points.length > 0) {
      var raw = P.coronaStars(points, isGold);
      if (singerRgbOrNull !== null) {
        var tinted = tintStars(raw, singerRgbOrNull);
        P.paintWholeRing(sky, tinted, 0, tinted.length);
      } else {
        P.paintWholeRing(sky, raw, 0, raw.length);
      }
    }
    ctx.restore();
  }

  function paintMiniCoronas(root, singerPointsMap, singerMap) {
    var canvases = root.querySelectorAll('canvas.mini-corona');
    for (var c = 0; c < canvases.length; c += 1) {
      var cv = canvases[c];
      var sid = cv.getAttribute('data-singer');
      var pts = singerPointsMap[sid] || [];
      var sObj = singerMap[sid];
      var rgb = sObj ? P.lightOf(sObj.guestId) : null;
      drawStaticCorona(cv, pts, sObj && sObj.score !== null && sObj.score >= 90, rgb);
    }
  }

  function rowSubLine(s, showBestSong) {
    var parts = [countWord(s.songs, 'song')];
    if (s.cheers > 0) parts.push(P.cheersLine(s.cheers));
    if (showBestSong && s.bestSong) parts.push(escapeHtml(s.bestSong));
    return parts.join(' · ');
  }

  // ── Proposal B Page Controller ─────────────────────────────
  var count = 8;
  var page = 0;
  var pageTimer = 0;
  var portraitSky = createPortraitSky(document.getElementById('portrait-sky'));
  var currentRanked = [];
  var currentPages = [];
  var currentSingerMap = {};
  var currentSingerPoints = {};
  var currentEveningRoster = [];
  var reduced = P.movesLess();

  function parseInitialCount() {
    var m = /[?&]n=(3|8|15|20)\b/.exec(window.location.search);
    return m ? parseInt(m[1], 10) : 8;
  }

  function maxPerPageForViewport(total) {
    if (window.innerWidth <= 1200) return Math.max(20, total);
    return 6;
  }

  function sizesFor(total, rowCount) {
    var w = window.innerWidth;
    if (w <= 640) return { c1: 92, r2: 64, row: 30, trio: 96 };
    if (w <= 1360) return { c1: 140, r2: 86, row: 38, trio: 126 };
    if (total <= 3) return { c1: 262, r2: 152, row: 60, trio: 196 };
    return { c1: 184, r2: 112, row: rowCount <= 5 ? 56 : 46, trio: 196 };
  }

  function stopAutoPage() {
    window.clearInterval(pageTimer);
    pageTimer = 0;
  }

  function renderRowsOnly() {
    var col = document.getElementById('board-col');
    if (!col) return;
    var totalPages = Math.max(1, currentPages.length);
    if (page >= totalPages) page = 0;
    var shown = currentPages[page] || [];
    var sz = sizesFor(currentRanked.length, shown.length);
    var roomy = shown.length <= 5;

    col.className = 'board-col' + (roomy ? ' is-roomy' : '');
    col.innerHTML = shown.map(function (entry) {
      var s = entry.singer;
      var ink = P.inkOf(s.guestId);
      var isUnscored = s.score === null;
      var rankHtml = entry.place !== null
        ? '<span class="txt-soft is-tight">' + entry.place + '</span>'
        : '';
      var rightHtml = isUnscored
        ? '<div class="txt-soft is-tight"><div class="lb-score is-unscored">Not scored</div></div>'
        : '<div class="txt-soft is-tight"><div class="lb-score-inner">' +
            '<div class="lb-score' + (s.score >= 90 ? ' is-gold' : '') + '">' + s.score + '%</div>' +
            '<div class="lb-bar"><div class="lb-bar-fill" style="width:' + s.score + '%;background:' + ink + '"></div></div>' +
          '</div></div>';

      return '<div class="lb-row">' +
        '<div class="lb-rank">' + rankHtml + '</div>' +
        miniBubbleHtml(entry, sz.row) +
        '<div class="lb-main">' +
          '<div class="txt-soft">' +
            '<div class="lb-name-line">' +
              '<span class="lb-dot" style="background:' + ink + ';color:' + ink + '"></span>' +
              '<span class="singer-name">' + escapeHtml(s.name) + '</span>' +
            '</div>' +
            '<div class="lb-sub">' + rowSubLine(s, roomy && window.innerWidth > 1200) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lb-right">' + rightHtml + '</div>' +
      '</div>';
    }).join('');

    paintMiniCoronas(col, currentSingerPoints, currentSingerMap);
    renderStrip(totalPages);
  }

  function renderAll(rebuildSky) {
    var cast = castFor(count);
    currentRanked = rankCast(cast);
    currentSingerMap = {};
    currentSingerPoints = {};
    for (var i = 0; i < currentRanked.length; i += 1) {
      var s = currentRanked[i].singer;
      currentSingerMap[s.id] = s;
      currentSingerPoints[s.id] = makeVoicePoints(s.seed, s.style, s.score, s.range);
    }

    var totalSongs = 0;
    var totalCheers = 0;
    for (var t = 0; t < currentRanked.length; t += 1) {
      totalSongs += currentRanked[t].singer.songs;
      totalCheers += currentRanked[t].singer.cheers;
    }

    var top3 = currentRanked.slice(0, 3);
    var rest = currentRanked.slice(3);
    currentPages = splitBalanced(rest, maxPerPageForViewport(rest.length));
    if (page >= currentPages.length) page = 0;

    if (rebuildSky) {
      currentEveningRoster = buildEveningPortraits(currentRanked, currentSingerPoints);
      portraitSky.start(currentEveningRoster, rest.length === 0);
    }

    var sz = sizesFor(currentRanked.length, currentPages[0] ? currentPages[0].length : 0);
    var champ = top3[0];
    var cs = champ.singer;
    var champCoronaSide = Math.round(sz.c1 * 2 * P.CORONA_REACH);
    var isPhone = window.innerWidth <= 640;

    document.getElementById('sb-totals').textContent =
      countWord(currentRanked.length, 'singer') + ' · ' +
      countWord(totalSongs, 'song') + ' · ' +
      P.cheersLine(totalCheers);

    var main = document.getElementById('stage-main');

    if (rest.length === 0) {
      var champInk = P.inkOf(cs.guestId);
      var rightTrio = top3.slice(1).map(function (entry) {
        var sg = entry.singer;
        var ink = P.inkOf(sg.guestId);
        var cSide = Math.round(sz.trio * 2 * P.CORONA_REACH);
        return '<div class="trio-card">' +
          '<div class="trio-orb-stage" style="width:' + cSide + 'px;height:' + Math.round(sz.trio * 1.56) + 'px">' +
            '<canvas class="runner-corona" data-singer="' + sg.id + '" data-gold="' + (sg.score >= 90 ? '1' : '0') + '" width="' + cSide + '" height="' + cSide + '" style="width:' + cSide + 'px;height:' + cSide + 'px"></canvas>' +
            '<div class="podium-orb-host" data-pid="' + sg.id + '" data-score="' + sg.score + '" style="font-size:' + sz.trio + 'px"></div>' +
          '</div>' +
          '<div class="trio-info">' +
            '<div class="txt-soft">' +
              '<div class="trio-head">' + medalSvg(entry.place || 2) + '<span class="singer-name">' + escapeHtml(sg.name) + '</span></div>' +
              '<div class="trio-song">' + escapeHtml(sg.bestSong) + '</div>' +
              '<div class="trio-meta">' + rowSubLine(sg, false) + '</div>' +
              '<div class="trio-bar"><div class="trio-bar-fill" style="width:' + sg.score + '%;background:' + ink + '"></div></div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      main.innerHTML =
        '<main class="split is-trio-only">' +
          '<aside class="podium-rail">' +
            '<div class="champ-block">' +
              '<div class="champ-stage" style="width:' + champCoronaSide + 'px;height:' + Math.round(sz.c1 * (isPhone ? 1.32 : 1.54)) + 'px">' +
                '<canvas class="champ-corona" data-singer="' + cs.id + '" data-gold="' + (cs.score >= 90 ? '1' : '0') + '" width="' + champCoronaSide + '" height="' + champCoronaSide + '" style="width:' + champCoronaSide + 'px;height:' + champCoronaSide + 'px"></canvas>' +
                '<div class="hero-orb-host" id="champ-orb" style="font-size:' + sz.c1 + 'px"></div>' +
              '</div>' +
              '<div class="champ-plate">' +
                '<div class="txt-soft">' +
                  '<div class="champ-title-row">' + medalSvg(champ.place || 1) + '<span class="hero-name">' + escapeHtml(cs.name) + '</span></div>' +
                  '<div class="champ-song">' + escapeHtml(cs.bestSong) + '</div>' +
                  '<div class="champ-meta">' + rowSubLine(cs, false) + '</div>' +
                  '<div class="champ-bar"><div class="champ-bar-fill" style="width:' + cs.score + '%;background:' + champInk + '"></div></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</aside>' +
          '<section class="trio-right">' + rightTrio + '</section>' +
        '</main>';
    } else {
      var runnersHtml = top3.slice(1).map(function (entry) {
        var sg = entry.singer;
        var rSide = Math.round(sz.r2 * 2 * P.CORONA_REACH);
        var rStageH = Math.round(sz.r2 * (isPhone ? 1.24 : 1.44));
        return '<div class="runner-card">' +
          '<div class="runner-stage" style="width:' + rSide + 'px;height:' + rStageH + 'px">' +
            '<canvas class="runner-corona" data-singer="' + sg.id + '" data-gold="' + (sg.score >= 90 ? '1' : '0') + '" width="' + rSide + '" height="' + rSide + '" style="width:' + rSide + 'px;height:' + rSide + 'px"></canvas>' +
            '<div class="podium-orb-host" data-pid="' + sg.id + '" data-score="' + sg.score + '" style="font-size:' + sz.r2 + 'px"></div>' +
          '</div>' +
          '<div class="runner-plate">' +
            '<div class="txt-soft">' +
              '<div class="runner-head">' + medalSvg(entry.place || 2) + '<span class="singer-name">' + escapeHtml(sg.name) + '</span></div>' +
              '<div class="runner-meta">' + rowSubLine(sg, false) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      var cStageH = Math.round(sz.c1 * (isPhone ? 1.22 : 1.40));
      main.innerHTML =
        '<main class="split">' +
          '<aside class="podium-rail">' +
            '<div class="champ-block">' +
              '<div class="champ-stage" style="width:' + champCoronaSide + 'px;height:' + cStageH + 'px">' +
                '<canvas class="champ-corona" data-singer="' + cs.id + '" data-gold="' + (cs.score >= 90 ? '1' : '0') + '" width="' + champCoronaSide + '" height="' + champCoronaSide + '" style="width:' + champCoronaSide + 'px;height:' + champCoronaSide + 'px"></canvas>' +
                '<div class="hero-orb-host" id="champ-orb" style="font-size:' + sz.c1 + 'px"></div>' +
              '</div>' +
              '<div class="champ-plate">' +
                '<div class="txt-soft">' +
                  '<div class="champ-title-row">' + medalSvg(champ.place || 1) + '<span class="hero-name">' + escapeHtml(cs.name) + '</span></div>' +
                  '<div class="champ-meta">' + rowSubLine(cs, false) + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="runners-pair">' + runnersHtml + '</div>' +
          '</aside>' +
          '<section id="board-col" class="board-col"></section>' +
        '</main>';
    }

    var champHost = document.getElementById('champ-orb');
    if (champHost && cs.score !== null) {
      var orb1 = P.createScoreOrb(champHost);
      orb1.show('champ-b-' + count + '-' + cs.id, cs.score);
    }

    var otherOrbs = main.querySelectorAll('.podium-orb-host');
    for (var k = 0; k < otherOrbs.length; k += 1) {
      var h = otherOrbs[k];
      var pid = h.getAttribute('data-pid');
      var sc = parseInt(h.getAttribute('data-score') || '0', 10);
      var orb = P.createScoreOrb(h);
      orb.show('pod-b-' + count + '-' + pid, sc);
    }

    var coronas = main.querySelectorAll('canvas.champ-corona, canvas.runner-corona');
    for (var c = 0; c < coronas.length; c += 1) {
      var rc = coronas[c];
      var sid = rc.getAttribute('data-singer');
      drawStaticCorona(rc, currentSingerPoints[sid] || [], rc.getAttribute('data-gold') === '1', null);
    }

    if (rest.length > 0) {
      renderRowsOnly();
    } else {
      renderStrip(1);
    }
  }

  function renderStrip(totalPages) {
    var pager = document.getElementById('pager');
    if (totalPages > 1) {
      pager.hidden = false;
      var btns = '';
      for (var p = 0; p < totalPages; p += 1) {
        btns += '<button type="button" class="corner-btn' + (p === page ? ' is-on' : '') + '" data-page="' + p + '">' + (p + 1) + '/' + totalPages + '</button>';
      }
      pager.innerHTML = btns;
    } else {
      pager.hidden = true;
      pager.innerHTML = '';
    }
    var sw = document.querySelectorAll('#switcher button[data-n]');
    for (var i = 0; i < sw.length; i += 1) {
      var n = parseInt(sw[i].getAttribute('data-n'), 10);
      sw[i].classList.toggle('is-on', n === count);
    }
    stopAutoPage();
    if (totalPages > 1 && !reduced) {
      pageTimer = window.setInterval(function () {
        page = (page + 1) % totalPages;
        renderRowsOnly();
      }, 9000);
    }
  }

  document.getElementById('switcher').addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-n]');
    if (!btn) return;
    count = parseInt(btn.getAttribute('data-n'), 10);
    page = 0;
    renderAll(true);
  });
  document.getElementById('pager').addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-page]');
    if (!btn) return;
    page = parseInt(btn.getAttribute('data-page'), 10);
    renderRowsOnly();
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      renderAll(true);
    }, 120);
  });

  window.__sb = {
    setCount: function (n) { count = n; page = 0; renderAll(true); },
    setPage: function (p) { page = p; renderRowsOnly(); },
    pageCount: function () { return Math.max(1, currentPages.length); },
    jumpTo: function (sec) { portraitSky.jumpTo(sec); },
    getPortraits: function () { return portraitSky.getState(); },
    getRoster: function () {
      return currentEveningRoster.map(function (r) {
        return { face: r.face, isOwn: r.isOwn, singer: r.singer.name };
      });
    },
    getMemory: function () { return portraitSky.getMemoryStats(); },
    resetPerf: function () { portraitSky.resetLog(); },
    getPerf: function () { return portraitSky.getLog(); }
  };

  count = parseInitialCount();
  renderAll(true);
})();
`
}

function buildPageHtml({
  title,
  brandCss,
  pageCss,
  faceAssets,
  partyBundle,
  pageScript,
}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>${brandCss}\n${pageCss}</style>
</head>
<body>
  <div id="portrait-sky" class="portrait-sky" aria-hidden="true"></div>
  <div class="shell">
    <header class="sb-head">
      <div class="sb-brand">${MARK_SVG}<span>MercuryPitch</span><span class="sb-tag">Scoreboard</span></div>
      <div id="sb-totals" class="sb-totals"></div>
    </header>
    <div id="stage-main" class="scrim-stage"></div>
    <footer class="trial-strip">
      <div id="pager" class="pager-pill" hidden></div>
      <div id="switcher" class="count-switch" role="group" aria-label="Singers">
        <button type="button" class="corner-btn" data-n="3">3</button>
        <button type="button" class="corner-btn is-on" data-n="8">8</button>
        <button type="button" class="corner-btn" data-n="15">15</button>
        <button type="button" class="corner-btn" data-n="20">20</button>
      </div>
    </footer>
  </div>
  <script>window.__SB_FACES=${JSON.stringify(faceAssets)};</script>
  <script>${partyBundle}</script>
  <script>${pageScript}</script>
</body>
</html>`
}

const { css: brandCss, glassDataUrl } = inlineBrandCss()
const faceAssets = loadFaceAssets()
const partyBundle = await buildRealPartyBundle()

const htmlB = buildPageHtml({
  title: 'MercuryPitch Scoreboard (B)',
  brandCss,
  pageCss: proposalBStyle(glassDataUrl),
  faceAssets,
  partyBundle,
  pageScript: proposalBRuntimeJs(),
})

const pathB = join(OUT, 'b.html')
writeFileSync(pathB, htmlB, 'utf8')
console.log(
  `built ${pathB} (${Math.round(Buffer.byteLength(htmlB) / 1024)} KB, ${Object.keys(faceAssets.faces).length} portraits embedded)`,
)
