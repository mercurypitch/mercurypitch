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

/* Portrait sky: GPU-composited img + pop-out light + burst + star halo layers.
   No mix-blend-mode, no moving filter, no full-screen canvas repainted per frame. */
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
  background: rgba(242, 232, 255, 0.80);
  box-shadow: 0 0 6px rgba(210, 190, 255, 0.65);
}
.sky-dot.is-warm {
  background: rgba(255, 236, 184, 0.88);
  box-shadow: 0 0 8px rgba(255, 208, 120, 0.72);
}
@-webkit-keyframes star-drift {
  0% { opacity: 0.45; -webkit-transform: translate3d(0, 0, 0); transform: translate3d(0, 0, 0); }
  100% { opacity: 0.88; -webkit-transform: translate3d(14px, -10px, 0); transform: translate3d(14px, -10px, 0); }
}
@keyframes star-drift {
  0% { opacity: 0.45; transform: translate3d(0, 0, 0); }
  100% { opacity: 0.88; transform: translate3d(14px, -10px, 0); }
}
@-webkit-keyframes star-drift-alt {
  0% { opacity: 0.82; -webkit-transform: translate3d(0, 0, 0); transform: translate3d(0, 0, 0); }
  100% { opacity: 0.40; -webkit-transform: translate3d(-12px, 8px, 0); transform: translate3d(-12px, 8px, 0); }
}
@keyframes star-drift-alt {
  0% { opacity: 0.82; transform: translate3d(0, 0, 0); }
  100% { opacity: 0.40; transform: translate3d(-12px, 8px, 0); }
}

.p-glow,
.p-burst,
.p-face,
.p-fx {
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
  padding: 16px 36px 12px;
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
  background: rgba(14, 6, 26, 0.78);
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: #f9f5ff;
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
  background: rgba(14, 6, 26, 0.78);
  font-size: 26px;
  font-weight: 600;
  color: #f1eaff;
  font-variant-numeric: tabular-nums;
}

/* Compact whisper-soft backing behind text blocks — shrunk sharply now that
   portraits stay out of the way, leaving zero dark smudges on faces. */
.txt-soft {
  position: relative;
  display: inline-block;
  max-width: 100%;
  z-index: 1;
}
.txt-soft::before {
  content: '';
  position: absolute;
  top: -2px;
  right: -6px;
  bottom: -2px;
  left: -6px;
  z-index: -1;
  border-radius: 18px;
  pointer-events: none;
  background: rgba(12, 5, 24, 0.78);
  -webkit-filter: blur(7px);
  filter: blur(7px);
}
.txt-soft.is-tight::before {
  top: -3px;
  right: -6px;
  bottom: -3px;
  left: -6px;
  border-radius: 999px;
  background: rgba(12, 5, 24, 0.80);
  -webkit-filter: blur(6px);
  filter: blur(6px);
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
    0 2px 7px rgba(8, 3, 18, 0.96),
    0 0 16px rgba(8, 3, 18, 0.80);
}

.orb .orb-unit { display: none; }
.orb .orb-text { transform: translateY(-50%); }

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
  margin-top: 6px;
  padding-top: 4px;
}
.pager-pill,
.count-switch {
  display: inline-flex;
  align-items: center;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(14, 6, 26, 0.84);
}
.count-switch {
  margin-left: auto;
}
.corner-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: #ede4ff;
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

/* Proposal B layout — keeps exact order and hierarchy while carving generous
   open sky pockets (outer-left, center valley, outer-right, below-list) so
   portraits pop out with clean air and zero orb/text overlap. */
.split {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: flex-start;
  width: 100%;
  margin: 12px auto 0;
  padding: 0 216px 0 206px;
}
.split.is-trio-only {
  align-items: center;
  padding: 0 220px 104px 216px;
}

.podium-rail {
  width: 526px;
  flex: none;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  margin-top: 14px;
  margin-right: 152px;
}
.split.is-trio-only .podium-rail {
  width: 410px;
  margin-top: 0;
  margin-right: 178px;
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
  margin-top: 10px;
  text-align: center;
  transform: translateZ(0);
}
.champ-plate .txt-soft {
  padding: 4px 12px 5px;
}
.champ-title-row {
  display: flex;
  align-items: center;
  justify-content: center;
}
.champ-title-row .medal-svg {
  width: 54px;
  height: 58px;
  margin-right: 11px;
  flex: none;
}
.hero-name {
  font-size: 46px;
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.02em;
  color: #faf6ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.champ-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #f3ecff;
  font-variant-numeric: tabular-nums;
}
.champ-song {
  margin-top: 4px;
  font-size: 27px;
  font-weight: 600;
  color: #ffe4ab;
}
.champ-bar {
  width: 224px;
  height: 9px;
  margin: 10px auto 0;
  border-radius: 999px;
  background: rgba(226, 212, 255, 0.24);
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
  margin-top: 12px;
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
  margin-top: 8px;
  transform: translateZ(0);
}
.runner-plate .txt-soft {
  padding: 4px 8px 5px;
}
.runner-head {
  display: flex;
  align-items: center;
  justify-content: center;
}
.runner-head .medal-svg {
  width: 46px;
  height: 50px;
  margin-right: 8px;
  flex: none;
}
.runner-card .singer-name {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.018em;
  color: #faf6ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.runner-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #f1eaff;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* Right Column: compact open-sky ranked list starting at Place 4 */
.board-col {
  position: relative;
  flex: 1;
  min-width: 0;
  height: 700px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2px 4px;
  transform: translateZ(0);
}
.lb-row {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  padding: 4px 4px 4px 0;
}
.lb-rank {
  width: 46px;
  flex: none;
  text-align: center;
  font-size: 32px;
  font-weight: 800;
  color: #f3ecff;
  font-variant-numeric: tabular-nums;
}
.lb-row .mini-orb-wrap {
  margin: 0 14px 0 4px;
}
.lb-main {
  flex: 1;
  min-width: 0;
  padding-right: 12px;
}
.lb-main .txt-soft {
  padding: 3px 9px 4px;
}
.lb-name-line {
  display: flex;
  align-items: center;
}
.lb-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 10px;
  flex: none;
  box-shadow: 0 0 10px currentColor;
}
.lb-row .singer-name {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #faf6ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.board-col.is-roomy .lb-row .singer-name {
  font-size: 38px;
}
.lb-sub {
  margin-top: 3px;
  padding-left: 20px;
  font-size: 26px;
  font-weight: 600;
  color: #f1eaff;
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
  min-width: 148px;
}
.lb-right .txt-soft {
  padding: 4px 8px;
}
.lb-score-inner {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.lb-score {
  font-size: 40px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.025em;
  color: #faf6ff;
  line-height: 1;
}
.lb-score.is-gold {
  color: #ffe3a0;
}
.lb-score.is-unscored {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0;
  color: #f3ecff;
}
.lb-bar {
  width: 132px;
  height: 8px;
  margin-top: 7px;
  border-radius: 999px;
  background: rgba(226, 212, 255, 0.24);
  overflow: hidden;
}
.lb-bar-fill {
  height: 100%;
  border-radius: 999px;
}

/* 3-singer mode in B: spacious balanced right side, clean outer & center sky */
.trio-right {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  padding: 6px 0;
}
.trio-card {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 16px 0;
}
.trio-orb-stage {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 26px;
}
.trio-info {
  flex: 1;
  min-width: 0;
}
.trio-info .txt-soft {
  padding: 6px 12px 8px;
}
.trio-head {
  display: flex;
  align-items: center;
}
.trio-head .medal-svg {
  width: 52px;
  height: 56px;
  margin-right: 12px;
  flex: none;
}
.trio-info .singer-name {
  font-size: 42px;
  font-weight: 800;
  line-height: 1.08;
  color: #faf6ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.trio-song {
  margin-top: 7px;
  font-size: 27px;
  font-weight: 600;
  color: #ffe4ab;
}
.trio-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #f3ecff;
  font-variant-numeric: tabular-nums;
}
.trio-bar {
  width: 260px;
  max-width: 100%;
  height: 9px;
  margin-top: 10px;
  border-radius: 999px;
  background: rgba(226, 212, 255, 0.24);
  overflow: hidden;
}
.trio-bar-fill {
  height: 100%;
  border-radius: 999px;
}

/* Responsive: Tablet Landscape (<= 1360px) — keeps real open pockets for portraits! */
@media (max-width: 1360px) {
  .shell { padding: 10px 18px 10px; }
  .sb-brand { font-size: 20px; padding: 5px 14px 5px 10px; }
  .sb-brand .mark { width: 26px; height: 26px; margin-right: 9px; }
  .sb-totals { font-size: 17px; padding: 6px 14px; }
  .corner-btn { font-size: 16px; padding: 5px 11px; }
  .trial-strip { margin-top: 4px; padding-top: 4px; }
  .split { margin-top: 6px; padding: 0 150px 0 144px; }
  .split.is-trio-only { padding: 0 146px 56px 144px; }
  .podium-rail { width: 300px; margin-top: 8px; margin-right: 112px; }
  .split.is-trio-only .podium-rail { width: 280px; margin-right: 120px; }
  .hero-name { font-size: 26px; }
  .champ-meta, .champ-song { font-size: 16px; }
  .champ-title-row .medal-svg { width: 34px; height: 37px; margin-right: 8px; }
  .runner-head .medal-svg { width: 30px; height: 33px; margin-right: 6px; }
  .runner-card .singer-name { font-size: 21px; }
  .runner-meta { font-size: 15px; }
  .board-col { height: 530px; padding: 2px 0; }
  .lb-row { padding: 3px 0; }
  .lb-rank { width: 28px; font-size: 19px; }
  .lb-row .mini-orb-wrap { margin: 0 9px 0 3px; }
  .lb-main { padding-right: 8px; }
  .lb-main .txt-soft { padding: 2px 6px 3px; }
  .lb-dot { width: 8px; height: 8px; margin-right: 7px; }
  .lb-row .singer-name,
  .board-col.is-roomy .lb-row .singer-name { font-size: 20px; }
  .lb-sub { font-size: 14px; padding-left: 15px; }
  .lb-right { min-width: 86px; }
  .lb-score { font-size: 24px; }
  .lb-score.is-unscored { font-size: 15px; }
  .lb-bar { width: 78px; height: 6px; margin-top: 4px; }
  .trio-head .medal-svg { width: 36px; height: 39px; margin-right: 9px; }
  .trio-info .singer-name { font-size: 28px; }
  .trio-song, .trio-meta { font-size: 16px; }
  .trio-bar { width: 170px; height: 7px; margin-top: 7px; }
}

/* Responsive: Tablet Portrait (<= 960px) */
@media (max-width: 960px) {
  .split,
  .split.is-trio-only { flex-direction: column; padding: 0; align-items: stretch; }
  .podium-rail,
  .split.is-trio-only .podium-rail { width: 100%; margin: 0 0 8px 0; }
  .runners-pair { max-width: 680px; margin: 8px auto 0; width: 100%; }
  .board-col { height: auto; }
}

/* Responsive: Phone (<= 640px) — all 8 singers + trial strip fit cleanly in 390x844
   with room for two whole, clear, turn-taking faces (top beside #1, lower open pocket). */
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
  .champ-plate .txt-soft { padding: 2px 8px 3px; }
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
  .txt-soft::before { top: -2px; right: -5px; bottom: -2px; left: -5px; -webkit-filter: blur(6px); filter: blur(6px); }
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

  // ── Real-shape vocal contours (for orb coronas & full-room arcs) ──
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

  // ── Colour & formatting helpers ────────────────────────────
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

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')';
  }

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
    var main = mixRgb(rgb, [255, 240, 210], 0.24);
    var mainCore = mixRgb(rgb, [255, 253, 246], 0.84);
    var cool = mixRgb(rgb, [142, 184, 255], 0.38);
    var coolCore = mixRgb(cool, [246, 250, 255], 0.78);
    return {
      hit: {
        color: main,
        later: main,
        bright: 1,
        line: main.join(','),
        glow: rgb,
        core: rgbHex(mainCore),
        ray: 0.4,
        shine: 1.15
      },
      miss: {
        color: cool,
        later: cool,
        bright: 0.85,
        line: cool.join(','),
        glow: cool,
        core: rgbHex(coolCore),
        ray: 0.28,
        shine: 0.86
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

  // ── Evening portrait roster via real stage/legend-faces.ts rules ──
  // Every singer's own twin first (isOwn: true), then band-matched companions
  // picked by legendFaces() (OWN_ONLY + smilesFirst). Pool capped at 21 so
  // decoded bitmap RAM always stays comfortably under 60 MB.
  function buildEveningPortraits(ranked, singerPointsMap) {
    var seen = {};
    var roster = [];
    var MAX_POOL = 21;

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
        perSingerLists.push({ singer: sg, names: P.legendFaces(sung, sg.ownFace) });
      }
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

  // ── Geometry helpers (overlap = 0 guaranteed!) ─────────────
  var FACE_SHAPE = 580 / 720;
  var FACE_HAIR = 0.24;
  var ARC_MIDDLE = 0.46;
  var ARC_REACH = P.ARC.highest + 0.03;

  function rectOverlapArea(a, b) {
    var w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    var h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  }

  function expandRect(r, pad) {
    return { left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad };
  }

  function faceRectOf(cx, cy, h) {
    var w = h * FACE_SHAPE;
    var top = cy - h / 2;
    return {
      left: cx - 0.30 * w,
      right: cx + 0.30 * w,
      top: top + 0.22 * h,
      bottom: top + 0.70 * h
    };
  }

  function eyesRectOf(cx, cy, h) {
    var w = h * FACE_SHAPE;
    var top = cy - h / 2;
    return {
      left: cx - 0.26 * w,
      right: cx + 0.26 * w,
      top: top + 0.33 * h,
      bottom: top + 0.68 * h
    };
  }

  function softRectOf(cx, cy, h) {
    var w = h * FACE_SHAPE;
    var top = cy - h / 2;
    return {
      left: cx - 0.43 * w,
      right: cx + 0.43 * w,
      top: top + 0.12 * h,
      bottom: top + 0.85 * h
    };
  }

  function arcBoxOf(cx, cy, h) {
    var r = ARC_REACH * h;
    var arcCy = cy + (ARC_MIDDLE - 0.5) * h;
    return {
      left: cx - r,
      right: cx + r,
      top: arcCy - r,
      bottom: arcCy + 0.10 * h
    };
  }

  // Draws bright tapered 4-point star glints matching client/fireworks.ts GLINT
  // plus luminous soft-light star halos (same sizes & feel as score-sky.ts!).
  var GLINT_PASSES = [
    { arm: 1.0, thick: 0.5, light: 0.34 },
    { arm: 0.52, thick: 0.85, light: 0.56 },
    { arm: 0.18, thick: 1.5, light: 0.96 }
  ];

  function paintFourPointStar(ctx, x, y, armPx, sparkThick, color, strength) {
    ctx.lineCap = 'round';
    for (var i = 0; i < GLINT_PASSES.length; i += 1) {
      var g = GLINT_PASSES[i];
      var r = armPx * g.arm;
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x + r, y);
      ctx.moveTo(x, y - r);
      ctx.lineTo(x, y + r);
      ctx.lineWidth = Math.max(0.8, sparkThick * g.thick);
      ctx.strokeStyle = rgbaStr(color, Math.min(1, g.light * strength));
      ctx.stroke();
    }
  }

  // Paints the 1-shot pop-out spark burst (organic firework streaks + bright
  // 4-point glints matching client/fireworks.ts) expanding via GPU transform.
  function paintBurstCanvas(canvas, rgb, seed, hPx, matte) {
    var side = Math.min(320, Math.max(190, Math.round(hPx * 1.02)));
    canvas.width = side;
    canvas.height = side;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var mid = side / 2;
    ctx.translate(mid, mid);
    ctx.globalCompositeOperation = 'lighter';
    var dice = P.createDice(seed);
    var warm = mixRgb(rgb, P.LIGHT.white, 0.44);
    var cream = P.LIGHT.cream;
    var sky = { ctx: ctx, scale: side, detail: 1, grain: 1, brush: P.BRUSH };

    P.paintLight(sky, { x: 0, y: 0, radius: 0.34 }, P.LIGHT.white, 0.48);
    P.paintLight(sky, { x: 0, y: 0, radius: 0.46 }, onGround(rgb), 0.42);

    // Organic, varied spark trails (irregular angles & reaches, never stiff spokes)
    var rays = 18;
    for (var i = 0; i < rays; i += 1) {
      var ang = -Math.PI * 1.12 + dice() * Math.PI * 1.24;
      var inner = side * (0.19 + dice() * 0.08);
      var outer = side * (0.28 + Math.pow(dice(), 0.7) * 0.17);
      var sx = Math.cos(ang) * inner;
      var sy = Math.sin(ang) * inner;
      var ex = Math.cos(ang) * outer;
      var ey = Math.sin(ang) * outer;
      var col = dice() > 0.38 ? warm : cream;

      var grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, rgbaStr(col, 0));
      grad.addColorStop(0.65, rgbaStr(col, 0.44));
      grad.addColorStop(1, rgbaStr(P.LIGHT.white, 0.80));
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.0, side * (0.0038 + dice() * 0.0028));
      ctx.strokeStyle = grad;
      ctx.stroke();

      var arm = side * (0.022 + Math.pow(dice(), 2.2) * 0.044);
      paintFourPointStar(ctx, ex, ey, arm, Math.max(1.0, side * 0.0048), col, 0.88);
    }

    if (matte && matte.complete && matte.naturalWidth > 0) {
      var scaleRatio = side / (hPx * 1.02);
      var mh = hPx * scaleRatio;
      var mw = mh * FACE_SHAPE;
      var mtop = (0.5 - ARC_MIDDLE) * mh - mh / 2;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(matte, -mw / 2, mtop, mw, mh);
    }
  }

  // Paints the lingering star halo (+ full singer paintArc ONLY when hasArc is
  // verified to fit cleanly with zero edge clip and zero obstacle crossing).
  function paintHaloCanvas(canvas, entry, hPx, hasArc, seed, matte) {
    var reachMult = hasArc ? 2 * ARC_REACH : 0.94;
    var side = Math.min(440, Math.max(190, Math.round(hPx * reachMult)));
    canvas.width = side;
    canvas.height = side;
    var ctx = canvas.getContext('2d');
    if (!ctx) return side;
    var mid = side / 2;
    ctx.translate(mid, mid);
    ctx.globalCompositeOperation = 'lighter';
    var drawScale = side / reachMult;
    var sky = { ctx: ctx, scale: drawScale, detail: 1, grain: 1, brush: P.BRUSH };

    if (hasArc && entry.points && entry.points.length > 0) {
      var rawArc = P.arcStars(entry.points);
      var tinted = tintStars(rawArc, entry.rgb);
      P.paintArc(sky, tinted, 0, tinted.length);
    }

    // Bright lingering 4-point star glints strictly inside safe halo radius
    var dice = P.createDice(seed + 0.17);
    var starCount = hasArc ? 12 : 18;
    var warm = mixRgb(entry.rgb, P.LIGHT.white, 0.48);
    var starBase = Math.max(1.1, drawScale * 0.0052);
    for (var i = 0; i < starCount; i += 1) {
      var u = i / Math.max(1, starCount - 1);
      var ang = -Math.PI * 1.06 + u * Math.PI * 1.12 + (dice() - 0.5) * 0.18;
      var rad = (hasArc ? 0.33 : 0.28) + dice() * 0.12;
      var px = Math.cos(ang) * rad * drawScale;
      var py = Math.sin(ang) * rad * drawScale;
      if (Math.abs(px) > mid - 14 || Math.abs(py) > mid - 14) continue;
      var col = dice() > 0.38 ? warm : P.LIGHT.cream;
      var isBig = dice() > 0.60;
      var armPx = drawScale * (isBig ? (0.032 + dice() * 0.022) : (0.016 + dice() * 0.014));
      P.paintLight(sky, { x: px / drawScale, y: py / drawScale, radius: isBig ? 0.05 : 0.028 }, col, isBig ? 0.48 : 0.32);
      paintFourPointStar(ctx, px, py, armPx, starBase, col, isBig ? 0.94 : 0.76);
    }

    if (matte && matte.complete && matte.naturalWidth > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      var mw = drawScale * FACE_SHAPE;
      var mtop = (0.5 - ARC_MIDDLE) * drawScale - drawScale / 2;
      ctx.drawImage(matte, -mw / 2, mtop, mw, drawScale);
    }
    return side;
  }

  // ── Portrait Sky Engine: Zero-Overlap Free-Area Placement + Turn-Taking ──
  function createPortraitSky(host) {
    var imgCache = {};
    var matteCache = {};
    var slots = [];
    var roster = [];
    var reduced = P.movesLess();
    var rafId = 0;
    var simTime = 3.0;
    var lastTs = 0;
    var frameLog = [];
    var isTrioMode = false;
    var starFieldEl = null;

    function preloadRoster(list) {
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

    function buildStars(obs) {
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
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      var count = vw <= 640 ? 18 : 34;
      var texts = obs ? obs.texts : [];
      var placed = 0;
      for (var tries = 0; tries < count * 4 && placed < count; tries += 1) {
        var lx = 2 + dice() * 96;
        var ty = 4 + dice() * 92;
        var px = (lx / 100) * vw;
        var py = (ty / 100) * vh;
        var blocked = false;
        for (var ti = 0; ti < texts.length; ti += 1) {
          var tr = texts[ti];
          if (px >= tr.left - 18 && px <= tr.right + 18 && py >= tr.top - 18 && py <= tr.bottom + 18) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        var dot = document.createElement('span');
        var sz = 2.0 + Math.pow(dice(), 2) * 2.8;
        dot.className = 'sky-dot' + (dice() > 0.52 ? ' is-warm' : '');
        dot.style.width = sz.toFixed(1) + 'px';
        dot.style.height = sz.toFixed(1) + 'px';
        dot.style.left = lx.toFixed(2) + '%';
        dot.style.top = ty.toFixed(2) + '%';
        (placed % 2 === 0 ? layerA : layerB).appendChild(dot);
        placed += 1;
      }
      wrap.appendChild(layerA);
      wrap.appendChild(layerB);
      host.appendChild(wrap);
      starFieldEl = wrap;
    }

    // Measures REAL DOM obstacle boxes (every orb + corona, every text block,
    // header, trial strip) so portrait windows are solved strictly in open air.
    function measureObstacles() {
      var orbRects = [];
      var orbs = document.querySelectorAll('.orb');
      for (var i = 0; i < orbs.length; i += 1) {
        var r = orbs[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          // Include subtle breathing pad around the glass orb itself.
          orbRects.push(expandRect(r, Math.round(r.width * 0.10)));
        }
      }
      var textRects = [];
      var texts = document.querySelectorAll(
        '.singer-name, .hero-name, .champ-meta, .champ-song, .runner-meta, .lb-sub, .lb-score, .lb-rank, .trio-song, .trio-meta, .sb-head, .trial-strip'
      );
      for (var j = 0; j < texts.length; j += 1) {
        var tr = texts[j].getBoundingClientRect();
        if (tr.width > 0 && tr.height > 0) {
          textRects.push(expandRect(tr, 4));
        }
      }
      var arcBlockers = orbRects.slice();
      var rows = document.querySelectorAll('.lb-row, .trio-card, .champ-plate, .runner-plate, .sb-head, .trial-strip');
      for (var k = 0; k < rows.length; k += 1) {
        var rr = rows[k].getBoundingClientRect();
        if (rr.width > 0 && rr.height > 0) arcBlockers.push(rr);
      }
      return { orbs: orbRects, texts: textRects, arcBlockers: arcBlockers };
    }

    // Fits a portrait cleanly into its free-area pocket: largest h in
    // [minH .. targetH] whose max-scale+drift face box clears EVERY orb, EVERY
    // text block, EVERY viewport edge, AND EVERY previously placed slot's soft box!
    function solveFreeSlot(cand, placedSoftBoxes, obs, vw, vh) {
      var maxScale = 1.07; // Accounts for own-twin + growth peak
      var driftPadX = Math.abs(cand.dx) * 0.65;
      var driftPadY = Math.abs(cand.dy) * 0.65;

      function fitsAt(cx, cy, h) {
        var hMax = h * maxScale;
        var fBox = expandRect(faceRectOf(cx, cy, hMax), 2);
        var fDrift = {
          left: fBox.left - driftPadX,
          right: fBox.right + driftPadX,
          top: fBox.top - driftPadY,
          bottom: fBox.bottom + driftPadY
        };
        if (fDrift.left < 8 || fDrift.right > vw - 8 || fDrift.top < 8 || fDrift.bottom > vh - 8) {
          return false;
        }
        // Face (hair to chin, ears included) must NEVER touch any orb!
        for (var i = 0; i < obs.orbs.length; i += 1) {
          if (rectOverlapArea(fDrift, obs.orbs[i]) > 0) return false;
        }
        // Eyes/nose/mouth must NEVER be crossed by any text block!
        var eBox = eyesRectOf(cx, cy, hMax);
        var eDrift = {
          left: eBox.left - driftPadX,
          right: eBox.right + driftPadX,
          top: eBox.top - driftPadY,
          bottom: eBox.bottom + driftPadY
        };
        for (var j = 0; j < obs.texts.length; j += 1) {
          if (rectOverlapArea(eDrift, obs.texts[j]) > 0) return false;
        }
        // Soft outer portrait box (with drift + max scale) must NOT overlap any
        // already-placed slot's soft box — guarantees 0 double-exposures!
        var sBox = softRectOf(cx, cy, hMax);
        var sDrift = {
          left: sBox.left - driftPadX,
          right: sBox.right + driftPadX,
          top: sBox.top - driftPadY,
          bottom: sBox.bottom + driftPadY
        };
        for (var p = 0; p < placedSoftBoxes.length; p += 1) {
          if (rectOverlapArea(sDrift, placedSoftBoxes[p]) > 0) return false;
        }
        return true;
      }

      var offsets = [
        [0, 0],
        [-14, 0], [14, 0], [0, -14], [0, 14],
        [-28, 0], [28, 0], [0, -28], [0, 28],
        [-18, -18], [18, -18], [-18, 18], [18, 18],
        [-42, 0], [42, 0], [0, -42], [0, 42]
      ];
      for (var h = Math.round(cand.maxH); h >= Math.round(cand.minH); h -= 12) {
        for (var oi = 0; oi < offsets.length; oi += 1) {
          var cx = cand.cx + offsets[oi][0];
          var cy = cand.cy + offsets[oi][1];
          if (fitsAt(cx, cy, h)) {
            var hMax = h * maxScale;
            var sBox = softRectOf(cx, cy, hMax);
            var sDrift = {
              left: sBox.left - driftPadX,
              right: sBox.right + driftPadX,
              top: sBox.top - driftPadY,
              bottom: sBox.bottom + driftPadY
            };
            // Check whether a full voice arc fits 100% inside viewport AND clear
            // of orbs/list rows (Requirement 5: never stray scribbles!).
            var aBox = expandRect(arcBoxOf(cx, cy, hMax), 2);
            var hasArc = !!(cand.wantArc &&
              aBox.left >= 6 && aBox.right <= vw - 6 &&
              aBox.top >= 6 && aBox.bottom <= vh - 6);
            if (hasArc) {
              for (var ab = 0; ab < obs.arcBlockers.length; ab += 1) {
                if (rectOverlapArea(aBox, obs.arcBlockers[ab]) > 0) {
                  hasArc = false;
                  break;
                }
              }
            }
            return {
              cx: cx,
              cy: cy,
              h: h,
              w: h * FACE_SHAPE,
              hasArc: hasArc,
              softDriftBox: sDrift
            };
          }
        }
      }
      return null;
    }

    function clearDom() {
      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var els = [sl.glow, sl.burst, sl.img, sl.fx];
        for (var e = 0; e < els.length; e += 1) {
          var el = els[e];
          if (!el) continue;
          if (el.tagName === 'CANVAS') el.width = el.height = 0;
          if (el.parentNode) el.parentNode.removeChild(el);
        }
      }
      slots = [];
    }

    function candidateDefs(vw, vh, obs) {
      var headerBottom = 72;
      var stripTop = vh - 56;
      var headEl = document.querySelector('.sb-head');
      if (headEl) headerBottom = Math.max(48, Math.round(headEl.getBoundingClientRect().bottom));
      var stripEl = document.querySelector('.trial-strip');
      if (stripEl) stripTop = Math.min(vh - 36, Math.round(stripEl.getBoundingClientRect().top));

      if (vw <= 640) {
        // Phone: 2 whole, clear faces — one at the top beside Marta's orb, and
        // one lower down, half-period staggered so both share the stage cleanly
        // and the lower two thirds is alive at 3, 9, 18 and 27 s.
        var champOrb = document.querySelector('#champ-orb .orb');
        var topY = champOrb ? Math.round(champOrb.getBoundingClientRect().top + champOrb.getBoundingClientRect().height * 0.56) : Math.round(vh * 0.19);
        return [
          {
            id: 'phone-top', tier: 'near', side: 'top',
            cx: Math.round(vw * 0.19), altCx: Math.round(vw * 0.81), cy: topY,
            maxH: 215, minH: 145, peak: 0.56, dx: 12, dy: -10,
            period: 7.4, phase: 0.8, wantArc: false
          },
          {
            id: 'phone-low', tier: 'near', side: 'bottom',
            cx: Math.round(vw * (isTrioMode ? 0.24 : 0.67)),
            cy: Math.round(vh * (isTrioMode ? 0.82 : 0.74)),
            maxH: 220, minH: 120, peak: 0.52, dx: -12, dy: -10,
            period: 7.4, phase: 3.6, wantArc: false
          }
        ];
      }

      // Measure live layout columns so 1920x1080 and 1180x820 both carve exact gaps!
      var rail = document.querySelector('.podium-rail');
      var list = document.querySelector('#board-col, .trio-right');
      var rr = rail ? rail.getBoundingClientRect() : { left: vw * 0.14, right: vw * 0.38, bottom: vh * 0.74 };
      var lr = list ? list.getBoundingClientRect() : { left: vw * 0.48, right: vw * 0.86, bottom: vh * 0.78 };

      var leftCenter = Math.round(rr.left * 0.50);
      var gapCenter = Math.round((rr.right + lr.left) * 0.50);
      var rightCenter = Math.round((lr.right + vw) * 0.50);
      var upperY = Math.round(headerBottom + (stripTop - headerBottom) * 0.25);
      var lowerY = Math.round(headerBottom + (stripTop - headerBottom) * 0.74);

      var bigH = Math.round(vh * 0.41);
      var midH = Math.round(vh * 0.37);
      var lowH = Math.round(vh * 0.31);
      var minH = Math.round(vh * 0.21);
      var driftX = Math.round(vw * 0.015);
      var driftY = Math.round(vh * 0.020);

      // 7 completely disjoint open pockets phase-locked on 7.7 s period (1.1 s
      // apart!): keeps 5-7 faces bright at EVERY instant, 0 empty-side moments,
      // and pops a fresh portrait every ~1.1 s (15-21 unique faces in 20 s!).
      var cands = [
        // 3 NEAR clear hero slots (left upper, center gap upper, right upper)
        {
          id: 'left-upper', tier: 'near', side: 'left',
          cx: leftCenter, cy: upperY,
          maxH: bigH, minH: minH, peak: 0.58, dx: driftX, dy: -driftY,
          period: 7.7, phase: 0.0, wantArc: true
        },
        {
          id: 'gap-upper', tier: 'near', side: 'center',
          cx: gapCenter, cy: upperY,
          maxH: bigH, minH: minH, peak: 0.56, dx: -driftX * 0.7, dy: -driftY,
          period: 7.7, phase: 2.2, wantArc: true
        },
        {
          id: 'right-upper', tier: 'near', side: 'right',
          cx: rightCenter, cy: upperY,
          maxH: bigH, minH: minH, peak: 0.56, dx: -driftX, dy: -driftY,
          period: 7.7, phase: 4.4, wantArc: true
        },
        // 4 MID recognisable slots (never ghosts < 0.30 — peak 0.40-0.44!)
        {
          id: 'left-lower', tier: 'mid', side: 'left',
          cx: leftCenter, cy: lowerY,
          maxH: midH, minH: minH, peak: 0.44, dx: driftX, dy: -driftY,
          period: 7.7, phase: 3.3, wantArc: false
        },
        {
          id: 'gap-lower', tier: 'mid', side: 'center',
          cx: gapCenter, cy: lowerY,
          maxH: midH, minH: minH, peak: 0.42, dx: driftX * 0.7, dy: -driftY,
          period: 7.7, phase: 5.5, wantArc: false
        },
        {
          id: 'right-lower', tier: 'mid', side: 'right',
          cx: rightCenter, cy: lowerY,
          maxH: midH, minH: minH, peak: 0.44, dx: -driftX, dy: -driftY,
          period: 7.7, phase: 1.1, wantArc: false
        }
      ];

      // 7th slot: open sky pocket below the list (on 8/15/20 singers) or below
      // the podium (on 3 singers), giving 6-7 active faces on 1920x1080!
      if (!isTrioMode) {
        cands.push({
          id: 'below-list', tier: 'mid', side: 'right',
          cx: Math.round((lr.left + lr.right) * 0.52),
          cy: Math.round(lr.bottom + (stripTop - lr.bottom) * 0.52),
          maxH: lowH, minH: Math.round(vh * 0.19), peak: 0.42, dx: driftX, dy: -Math.round(vh * 0.012),
          period: 7.7, phase: 6.6, wantArc: false
        });
      } else {
        cands.push({
          id: 'below-podium', tier: 'mid', side: 'left',
          cx: Math.round((rr.left + rr.right) * 0.50),
          cy: Math.round(rr.bottom + (stripTop - rr.bottom) * 0.50),
          maxH: lowH, minH: Math.round(vh * 0.19), peak: 0.42, dx: driftX, dy: -Math.round(vh * 0.012),
          period: 7.7, phase: 6.6, wantArc: false
        });
      }

      return cands;
    }

    var cachedTextObs = [];

    function hushCanvasOverText(canvas, domLeft, domTop, domSide) {
      if (!cachedTextObs.length || canvas.width <= 0) return;
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      var sx = canvas.width / Math.max(1, domSide);
      var pad = 26;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      for (var i = 0; i < cachedTextObs.length; i += 1) {
        var r = cachedTextObs[i];
        var x0 = (r.left - pad - domLeft) * sx;
        var y0 = (r.top - pad - domTop) * sx;
        var x1 = (r.right + pad - domLeft) * sx;
        var y1 = (r.bottom + pad - domTop) * sx;
        if (x1 <= 0 || y1 <= 0 || x0 >= canvas.width || y0 >= canvas.height) continue;
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      ctx.restore();
    }

    function buildSlotsFromDom() {
      clearDom();
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      var obs = measureObstacles();
      cachedTextObs = obs.texts;
      buildStars(obs);
      var cands = candidateDefs(vw, vh, obs);
      var placedSoft = [];

      for (var i = 0; i < cands.length; i += 1) {
        var cand = cands[i];
        var solved = solveFreeSlot(cand, placedSoft, obs, vw, vh);
        if (!solved) continue;
        placedSoft.push(solved.softDriftBox);

        // On phone top slot, also check alternate side (top-right beside winner)
        // so the top face can alternate cleanly left/right of the winner's orb!
        var altSolved = null;
        if (cand.altCx) {
          var altCand = {
            id: cand.id + '-alt', tier: cand.tier, side: cand.side,
            cx: cand.altCx, cy: cand.cy, maxH: cand.maxH, minH: cand.minH,
            peak: cand.peak, dx: -cand.dx, dy: cand.dy,
            period: cand.period, phase: cand.phase, wantArc: cand.wantArc
          };
          altSolved = solveFreeSlot(altCand, placedSoft.slice(0, placedSoft.length - 1), obs, vw, vh);
        }

        var zBase = cand.tier === 'near' ? 8 : 3;

        var glow = document.createElement('canvas');
        glow.className = 'p-glow';
        glow.style.zIndex = String(zBase);
        host.appendChild(glow);

        var burst = document.createElement('canvas');
        burst.className = 'p-burst';
        burst.style.zIndex = String(zBase + 1);
        host.appendChild(burst);

        var img = document.createElement('img');
        img.className = 'sky-face p-face';
        img.alt = '';
        img.decoding = 'sync';
        img.style.zIndex = String(zBase + 2);
        host.appendChild(img);

        var fx = document.createElement('canvas');
        fx.className = 'p-fx';
        fx.style.zIndex = String(zBase + 3);
        host.appendChild(fx);

        slots.push({
          idx: slots.length,
          def: cand,
          solved: solved,
          altSolved: altSolved,
          box: { cx: solved.cx, cy: solved.cy, w: solved.w, h: solved.h, hasArc: solved.hasArc },
          glow: glow,
          burst: burst,
          img: img,
          fx: fx,
          entry: null,
          cycleNum: -1,
          _op: 0,
          _dx: 0,
          _dy: 0,
          _scale: 1
        });
      }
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

    function pickEntryFor(slotIdx, cycleNum, excludeMap) {
      if (roster.length === 0) return null;
      var len = roster.length;
      // Cycle 0 opens with the top singers' own twins in the 3 near slots;
      // subsequent cycles step cleanly through the entire evening roster so
      // 15+ different portraits pop out within 20 s without ever duplicating.
      var stride = Math.max(5, slots.length);
      var base = (slotIdx + cycleNum * stride) % len;
      for (var tries = 0; tries < len; tries += 1) {
        var cand = roster[(base + tries) % len];
        if (!excludeMap[cand.face]) return cand;
      }
      return roster[base];
    }

    function applySlotEntry(sl, entry, cyc) {
      sl.entry = entry;
      // Alternate left/right of winner on phone top slot when both sides fit!
      var useBox = (sl.altSolved && cyc % 2 === 1) ? sl.altSolved : sl.solved;
      var ownBoost = entry.isOwn ? 1.03 : 1.0;
      var hPx = Math.round(useBox.h * ownBoost);
      var wPx = hPx * FACE_SHAPE;
      sl.box = {
        cx: useBox.cx,
        cy: useBox.cy,
        w: wPx,
        h: hPx,
        hasArc: useBox.hasArc
      };

      sl.img.style.width = wPx.toFixed(1) + 'px';
      sl.img.style.height = hPx.toFixed(1) + 'px';
      sl.img.style.left = (useBox.cx - wPx / 2).toFixed(1) + 'px';
      sl.img.style.top = (useBox.cy - hPx / 2).toFixed(1) + 'px';
      if (ASSETS.faces[entry.face]) sl.img.src = ASSETS.faces[entry.face];

      var headCy = useBox.cy + (ARC_MIDDLE - 0.5) * hPx;
      var below = (0.5 - ARC_MIDDLE) * hPx;

      // Bright pop-out light behind the head (128x128 stretched by GPU).
      var glowSide = Math.round(hPx * 1.48);
      sl.glow.style.width = glowSide + 'px';
      sl.glow.style.height = glowSide + 'px';
      sl.glow.style.left = (useBox.cx - glowSide / 2).toFixed(1) + 'px';
      sl.glow.style.top = (headCy - glowSide / 2).toFixed(1) + 'px';
      sl.glow.style.transformOrigin = '50% ' + (glowSide / 2 + below).toFixed(1) + 'px';
      paintGlowCanvas(sl.glow, entry.rgb);

      // 1-shot pop-out spark burst around the head (expands via GPU scale!),
      // hushed cleanly over text boxes so sparks never wash out names/ranks.
      var matte = matteCache[entry.face];
      var burstDomSide = Math.round(hPx * 1.02);
      var burstLeft = useBox.cx - burstDomSide / 2;
      var burstTop = headCy - burstDomSide / 2;
      paintBurstCanvas(sl.burst, entry.rgb, entry.singer.seed + cyc * 0.13, hPx, matte);
      hushCanvasOverText(sl.burst, burstLeft, burstTop, burstDomSide);
      sl.burst.style.width = burstDomSide + 'px';
      sl.burst.style.height = burstDomSide + 'px';
      sl.burst.style.left = burstLeft.toFixed(1) + 'px';
      sl.burst.style.top = burstTop.toFixed(1) + 'px';
      sl.burst.style.transformOrigin = '50% 50%';

      // Lingering crisp 4-point star halo (+ verified unclipped arc if hasArc).
      var reachMult = useBox.hasArc ? 2 * ARC_REACH : 0.94;
      var fxDomSide = Math.round(hPx * reachMult);
      var fxLeft = useBox.cx - fxDomSide / 2;
      var fxTop = headCy - fxDomSide / 2;
      paintHaloCanvas(sl.fx, entry, hPx, useBox.hasArc, entry.singer.seed + sl.idx * 0.09 + cyc * 0.17, matte);
      hushCanvasOverText(sl.fx, fxLeft, fxTop, fxDomSide);
      sl.fx.style.width = fxDomSide + 'px';
      sl.fx.style.height = fxDomSide + 'px';
      sl.fx.style.left = fxLeft.toFixed(1) + 'px';
      sl.fx.style.top = fxTop.toFixed(1) + 'px';
      sl.fx.style.transformOrigin = '50% ' + (fxDomSide / 2 + below).toFixed(1) + 'px';
    }

    function renderAt(t) {
      var activeFaces = {};
      for (var a = 0; a < slots.length; a += 1) {
        if (slots[a].entry) activeFaces[slots[a].entry.face] = true;
      }

      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var def = sl.def;
        // Phase-locked period keeps all 7 slots evenly staggered forever
        // (zero empty-side moments, 5-7 visible at every instant, fresh pop every 1.1 s).
        var period = def.period;
        var shifted = t + def.phase;
        var cyc = Math.floor(shifted / period);
        var age = shifted - cyc * period;

        if (cyc !== sl.cycleNum || !sl.entry) {
          if (sl.entry) delete activeFaces[sl.entry.face];
          var next = pickEntryFor(i, cyc, activeFaces);
          if (next) {
            activeFaces[next.face] = true;
            sl.cycleNum = cyc;
            applySlotEntry(sl, next, cyc);
          }
        }

        if (!sl.entry) continue;
        var ready = isLoaded(sl.entry.face);
        var u = Math.max(0, Math.min(1, age / period));

        var op = 0;
        var glowOp = 0;
        var burstOp = 0;
        var burstScale = 1;
        var fxOp = 0;
        var scale = 1;
        var dx = 0;
        var dy = 0;

        if (reduced) {
          op = ready ? def.peak : 0;
          glowOp = ready ? (def.tier === 'near' ? 0.32 : 0.24) : 0;
          burstOp = 0;
          fxOp = ready ? (def.tier === 'near' ? 0.90 : 0.72) : 0;
          scale = 1;
          dx = 0;
          dy = 0;
        } else if (ready) {
          // Pops out like score-sky.ts / sky-faces.ts: bright light flash opens
          // first (0..0.42 s), sparks let go round the head (0..1.9 s), face
          // rises sharply with the flash, drifts & grows 8% (0.95 -> 1.03),
          // then sinks smoothly back into the dark over the last 1.15 s so
          // 5-7 faces stay bright at once with zero empty-side moments.
          var rise = P.ease(0.04, 0.62, age);
          var fall = 1 - P.ease(period - 1.15, period, age);
          var env = rise * fall;
          var flash = age < 2.2 ? 0.16 * P.ease(0, 0.38, age) * Math.exp(-age * 1.55) : 0;
          op = Math.min(0.68, (def.peak + flash) * env);

          var gRise = P.ease(0, 0.36, age);
          var gFlash = 0.44 * gRise * Math.exp(-age * 1.65);
          var gHold = (def.tier === 'near' ? 0.30 : 0.22) * env;
          glowOp = Math.min(0.76, (gFlash + gHold) * fall);

          if (age >= 0.04 && age <= 2.0) {
            var bu = (age - 0.04) / 1.96;
            burstOp = P.ease(0, 0.18, bu) * (1 - P.ease(0.36, 1, bu)) * 0.86;
            burstScale = 0.64 + 0.44 * P.ease(0, 1, bu);
          }

          var fxRise = P.ease(0.10, 0.65, age);
          fxOp = (def.tier === 'near' ? 0.92 : 0.78) * fxRise * fall;

          var driftSign = (sl.altSolved && sl.cycleNum % 2 === 1) ? -1 : 1;
          var driftU = u - 0.5;
          dx = def.dx * driftSign * driftU;
          dy = def.dy * driftU;
          // Visible 8% growth over each stay (0.95 -> 1.03).
          scale = 0.95 + 0.08 * P.ease(0, 1, u);
        }

        sl._op = op;
        sl._dx = dx;
        sl._dy = dy;
        sl._scale = scale;

        var tf = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
        var showImg = op >= 0.005;
        sl.img.style.visibility = showImg ? 'visible' : 'hidden';
        if (showImg) {
          sl.img.style.opacity = op.toFixed(3);
          sl.img.style.transform = tf;
        }

        var showGlow = glowOp >= 0.005;
        sl.glow.style.visibility = showGlow ? 'visible' : 'hidden';
        if (showGlow) {
          sl.glow.style.opacity = glowOp.toFixed(3);
          sl.glow.style.transform = tf;
        }

        var showBurst = burstOp >= 0.005;
        sl.burst.style.visibility = showBurst ? 'visible' : 'hidden';
        if (showBurst) {
          sl.burst.style.opacity = burstOp.toFixed(3);
          sl.burst.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) scale(' + burstScale.toFixed(4) + ')';
        }

        var showFx = fxOp >= 0.005;
        sl.fx.style.visibility = showFx ? 'visible' : 'hidden';
        if (showFx) {
          sl.fx.style.opacity = fxOp.toFixed(3);
          sl.fx.style.transform = tf;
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
      buildSlotsFromDom();
      simTime = 3.0;
      renderAt(simTime);
      var recheck = function () { renderAt(simTime); };
      var keys = Object.keys(imgCache);
      for (var i = 0; i < keys.length; i += 1) {
        if (!imgCache[keys[i]].complete) imgCache[keys[i]].onload = recheck;
      }
      var mkeys = Object.keys(matteCache);
      for (var m = 0; m < mkeys.length; m += 1) {
        if (!matteCache[mkeys[m]].complete) matteCache[mkeys[m]].onload = recheck;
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
      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var h = sl.box.h * sl._scale;
        var w = sl.box.w * sl._scale;
        var cx = sl.box.cx + sl._dx;
        var cy = sl.box.cy + sl._dy;
        var fBox = faceRectOf(cx, cy, h);
        var eBox = eyesRectOf(cx, cy, h);
        var sBox = softRectOf(cx, cy, h);
        var aBox = sl.box.hasArc ? arcBoxOf(cx, cy, h) : null;
        items.push({
          idx: i,
          id: sl.def.id,
          tier: sl.def.tier,
          side: sl.def.side,
          face: sl.entry ? sl.entry.face : null,
          isOwn: sl.entry ? sl.entry.isOwn : false,
          peak: sl.def.peak,
          hasArc: sl.box.hasArc,
          opacity: Number(sl._op.toFixed(3)),
          cx: Number(cx.toFixed(1)),
          cy: Number(cy.toFixed(1)),
          w: Number(w.toFixed(1)),
          h: Number(h.toFixed(1)),
          faceBox: fBox,
          eyesBox: eBox,
          softBox: sBox,
          arcBox: aBox,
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
        arcSlots: slots.filter(function (s) { return s.box.hasArc; }).length,
        totalSkyLayers: host.querySelectorAll('.p-glow, .p-burst, .p-face, .p-fx').length,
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
        for (var i = 0; i < slots.length; i += 1) slots[i].cycleNum = -1;
        renderAt(sec);
      },
      evalAt: function (sec) {
        simTime = sec;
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
    var boxSide = Math.round(orbPx * 1.48);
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
    if (w <= 1360) return { c1: 118, r2: 76, row: 32, trio: 112 };
    if (total <= 3) return { c1: 230, r2: 146, row: 56, trio: 174 };
    return { c1: 170, r2: 106, row: rowCount <= 5 ? 50 : 44, trio: 174 };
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
            '<div class="lb-sub">' + rowSubLine(s, false) + '</div>' +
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
          '<div class="trio-orb-stage" style="width:' + cSide + 'px;height:' + Math.round(sz.trio * 1.48) + 'px">' +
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
              '<div class="champ-stage" style="width:' + champCoronaSide + 'px;height:' + Math.round(sz.c1 * (isPhone ? 1.30 : 1.48)) + 'px">' +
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
        var rStageH = Math.round(sz.r2 * (isPhone ? 1.24 : 1.38));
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

      var cStageH = Math.round(sz.c1 * (isPhone ? 1.22 : 1.56));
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

    // Measure live DOM boxes AFTER layout so portrait pockets avoid every orb & text!
    if (rebuildSky) {
      currentEveningRoster = buildEveningPortraits(currentRanked, currentSingerPoints);
      portraitSky.start(currentEveningRoster, rest.length === 0);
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
    evalAt: function (sec) { portraitSky.evalAt(sec); },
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
