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
  background: #0e051b linear-gradient(180deg, #160928 0, #0e051b 50%, #090313 100%) no-repeat;
  color: #f7f1ff;
  font-family: var(--font);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
body {
  position: relative;
  min-height: 100vh;
}

/* Portrait sky: GPU-composited double-buffered img + shell-flash light + spark
   burst + star halo layers. No mix-blend-mode, no moving filter, no full-screen
   canvas repainted every frame. */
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
/* Narrow static edge-feather strips (32 px wide) so portraits whose hair or
   shoulders reach the screen edge melt smoothly into the dark without adding a
   full-screen composited overlay. */
.portrait-sky::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 34px;
  z-index: 40;
  pointer-events: none;
  background: linear-gradient(90deg, #0e051b 0%, rgba(14, 5, 27, 0) 100%);
}
.portrait-sky::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: 34px;
  z-index: 40;
  pointer-events: none;
  background: linear-gradient(270deg, #0e051b 0%, rgba(14, 5, 27, 0) 100%);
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
  background: rgba(242, 232, 255, 0.78);
  box-shadow: 0 0 6px rgba(210, 190, 255, 0.62);
}
.sky-dot.is-warm {
  background: rgba(255, 236, 184, 0.86);
  box-shadow: 0 0 8px rgba(255, 208, 120, 0.70);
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

/* Exact b-v3 shell & layout dimensions */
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
  background: rgba(13, 5, 25, 0.82);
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
  background: rgba(13, 5, 25, 0.82);
  font-size: 26px;
  font-weight: 600;
  color: #f2ebff;
  font-variant-numeric: tabular-nums;
}

/* Compact soft dimming strictly behind text -- fades smoothly on all sides
   with no visible box or pill edge and keeps >= 4.5:1 contrast even where a
   large background portrait sweeps behind rows. */
.txt-soft {
  position: relative;
  display: inline-block;
  max-width: 100%;
  z-index: 1;
}
.txt-soft::before {
  content: '';
  position: absolute;
  top: -4px;
  right: -10px;
  bottom: -4px;
  left: -10px;
  z-index: -1;
  border-radius: 22px;
  pointer-events: none;
  background: rgba(11, 4, 22, 0.80);
  -webkit-filter: blur(10px);
  filter: blur(10px);
}
.txt-soft.is-tight::before {
  top: -4px;
  right: -9px;
  bottom: -4px;
  left: -9px;
  border-radius: 999px;
  background: rgba(10, 4, 20, 0.88);
  -webkit-filter: blur(8px);
  filter: blur(8px);
}
.lb-main .txt-soft::before,
.trio-info .txt-soft::before {
  background: rgba(10, 4, 20, 0.86);
  -webkit-filter: blur(11px);
  filter: blur(11px);
}
.lb-right .txt-soft.is-tight::before {
  background: rgba(9, 3, 18, 0.90);
  -webkit-filter: blur(9px);
  filter: blur(9px);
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
    0 0 16px rgba(8, 3, 18, 0.84);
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

/* Dedicated bottom trial strip (exact b-v3 geometry) */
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
  background: rgba(13, 5, 25, 0.86);
}
.count-switch {
  margin-left: auto;
}
.corner-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: #eee6ff;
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

/* Proposal B exact b-v3 layout */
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
  padding-right: 44px;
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
  margin-top: 4px;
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
  width: 50px;
  height: 54px;
  margin-right: 11px;
  flex: none;
}
.hero-name {
  font-size: 46px;
  font-weight: 800;
  line-height: 1.1;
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
  margin-top: 3px;
  font-size: 26px;
  font-weight: 600;
  color: #ffe4ab;
}
.champ-bar {
  width: 244px;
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
  margin-top: 4px;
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
  width: 41px;
  height: 45px;
  margin-right: 8px;
  flex: none;
}
.runner-card .singer-name {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.018em;
  color: #faf6ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.runner-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #f2ebff;
  font-variant-numeric: tabular-nums;
}

/* Right Column: exact b-v3 open-sky ranked list starting at Place 4 */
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
  color: #f3ecff;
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
  color: #faf6ff;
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
  font-weight: 600;
  color: #f2ebff;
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
  color: #faf6ff;
  line-height: 1;
}
.lb-score.is-gold {
  color: #ffe3a0;
}
.lb-score.is-unscored {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0;
  color: #f3ecff;
}
.lb-bar {
  width: 146px;
  height: 8px;
  margin-top: 8px;
  border-radius: 999px;
  background: rgba(226, 212, 255, 0.24);
  overflow: hidden;
}
.lb-bar-fill {
  height: 100%;
  border-radius: 999px;
}

/* 3-singer mode in B: fuller balanced right side (kept from post-v3 polish) */
.trio-right {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  padding: 12px 24px;
}
.trio-card {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  padding: 16px 20px;
}
.trio-orb-stage {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 30px;
}
.trio-info {
  flex: 1;
  min-width: 0;
}
.trio-info .txt-soft {
  padding: 8px 16px 10px;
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
  font-size: 46px;
  font-weight: 800;
  line-height: 1.1;
  color: #faf6ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.trio-song {
  margin-top: 7px;
  font-size: 28px;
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
  width: 280px;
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

/* Responsive: Tablet Landscape (<= 1360px) — exact b-v3 boxes + readable medals */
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
  .runner-head .medal-svg { width: 29px; height: 32px; margin-right: 6px; }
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
  .trio-head .medal-svg { width: 38px; height: 41px; margin-right: 9px; }
  .trio-info .singer-name { font-size: 32px; }
  .trio-song, .trio-meta { font-size: 17px; }
  .trio-bar { width: 190px; height: 7px; margin-top: 7px; }
}

/* Responsive: Tablet Portrait (<= 960px) */
@media (max-width: 960px) {
  .split { flex-direction: column; }
  .podium-rail,
  .split.is-trio-only .podium-rail { width: 100%; padding-right: 0; margin-bottom: 12px; }
  .runners-pair { max-width: 680px; margin: 10px auto 0; width: 100%; }
}

/* Responsive: Phone (<= 640px) — keeps post-v3 no-cutoff fit for 8 singers */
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

  // ── Real-shape vocal contours (for orb coronas & verified arcs) ──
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

  // ── Geometry helpers ───────────────────────────────────────
  var FACE_SHAPE = 580 / 720;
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

  function fullImgRectOf(cx, cy, h) {
    var w = h * FACE_SHAPE;
    return { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2 };
  }

  function coreFaceRectOf(cx, cy, h) {
    var w = h * FACE_SHAPE;
    var top = cy - h / 2;
    return {
      left: cx - 0.21 * w,
      right: cx + 0.21 * w,
      top: top + 0.27 * h,
      bottom: top + 0.67 * h
    };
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
      left: cx - 0.19 * w,
      right: cx + 0.19 * w,
      top: top + 0.34 * h,
      bottom: top + 0.63 * h
    };
  }

  function softRectOf(cx, cy, h) {
    var w = h * FACE_SHAPE;
    var top = cy - h / 2;
    return {
      left: cx - 0.42 * w,
      right: cx + 0.42 * w,
      top: top + 0.12 * h,
      bottom: top + 0.84 * h
    };
  }

  // ── One-time portrait brightness preparation (zero per-frame filter) ──
  // Measures the mean perceptual luminance inside each portrait's face box
  // when loaded and lifts dark portraits (such as Amy Winehouse and cool/dark
  // renderings) once via a chroma-preserving midtone gamma curve with soft
  // highlight roll-off and pure-black toe protection, so all portraits stand
  // about equally bright without turning skin grey or burning out highlights.
  var TARGET_FACE_MEAN = 0.43;

  function softHighlightCap(v) {
    if (v <= 228) return v;
    return 228 + 26 * (1 - Math.exp(-(v - 228) / 26));
  }

  function smoothToe(a, b, x) {
    if (x <= a) return 0;
    if (x >= b) return 1;
    var u = (x - a) / (b - a);
    return u * u * (3 - 2 * u);
  }

  function preparePortraitOnce(rawImg) {
    var w = rawImg.naturalWidth;
    var h = rawImg.naturalHeight;
    if (!w || !h) {
      return { src: rawImg.src, beforeMean: 0, afterMean: 0, gamma: 1, lifted: false, peakChannel: 0 };
    }
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    var ctx = cv.getContext('2d');
    if (!ctx) {
      cv.width = cv.height = 0;
      return { src: rawImg.src, beforeMean: 0, afterMean: 0, gamma: 1, lifted: false, peakChannel: 0 };
    }
    ctx.drawImage(rawImg, 0, 0, w, h);
    var imgData = ctx.getImageData(0, 0, w, h);
    var d = imgData.data;

    var fx0 = Math.round(w * 0.27);
    var fx1 = Math.round(w * 0.73);
    var fy0 = Math.round(h * 0.25);
    var fy1 = Math.round(h * 0.67);

    var hist = new Uint32Array(256);
    var sumLum = 0;
    var sumR = 0;
    var sumG = 0;
    var sumB = 0;
    var count = 0;
    var peakBefore = 0;

    for (var y = fy0; y < fy1; y += 1) {
      var rowOff = y * w * 4;
      for (var x = fx0; x < fx1; x += 1) {
        var idx = rowOff + x * 4;
        var a = d[idx + 3];
        if (a < 96) continue;
        var r = d[idx];
        var g = d[idx + 1];
        var b = d[idx + 2];
        var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        if (lum < 0.03) continue;
        sumLum += lum;
        sumR += r;
        sumG += g;
        sumB += b;
        count += 1;
        var bin = Math.min(255, Math.max(0, Math.round(lum * 255)));
        hist[bin] += 1;
        if (r > peakBefore) peakBefore = r;
        if (g > peakBefore) peakBefore = g;
        if (b > peakBefore) peakBefore = b;
      }
    }

    var beforeMean = count > 0 ? sumLum / count : TARGET_FACE_MEAN;
    var meanR = count > 0 ? sumR / count : 100;
    var meanG = count > 0 ? sumG / count : 85;

    // Only lift portraits whose face box sits noticeably dimmer than TARGET_FACE_MEAN
    if (beforeMean >= TARGET_FACE_MEAN - 0.015) {
      cv.width = cv.height = 0;
      return {
        src: rawImg.src,
        beforeMean: Number(beforeMean.toFixed(3)),
        afterMean: Number(beforeMean.toFixed(3)),
        gamma: 1,
        lifted: false,
        peakChannel: peakBefore
      };
    }

    // Bisect gamma on the 256-bin face-box luminance histogram so lifted mean
    // lands tightly on TARGET_FACE_MEAN (clamped >= 0.50 to protect natural tone).
    var loG = 0.50;
    var hiG = 0.98;
    for (var it = 0; it < 10; it += 1) {
      var midG = (loG + hiG) * 0.5;
      var estSum = 0;
      for (var bIdx = 1; bIdx < 256; bIdx += 1) {
        var cBin = hist[bIdx];
        if (!cBin) continue;
        var lv = bIdx / 255;
        var toe = smoothToe(0.015, 0.085, lv);
        estSum += cBin * (lv + toe * (Math.pow(lv, midG) - lv));
      }
      var estMean = estSum / Math.max(1, count);
      if (estMean < TARGET_FACE_MEAN) {
        hiG = midG;
      } else {
        loG = midG;
      }
    }
    var gamma = (loG + hiG) * 0.5;

    // Gentle warmth correction ONLY when a dark portrait also has a greenish/cool
    // grey skin cast (G close to or above R in the face box), applied solely in
    // midtones so dark edges stay dark and bright highlights stay clean.
    var gRatio = meanG / Math.max(1, meanR);
    var coolExcess = Math.max(0, gRatio - 0.86);
    var warmBoostR = Math.min(0.11, coolExcess * 0.72);
    var coolCutG = Math.min(0.035, coolExcess * 0.22);

    for (var p = 0; p < d.length; p += 4) {
      var alpha = d[p + 3];
      if (alpha === 0) continue;
      var pr = d[p];
      var pg = d[p + 1];
      var pb = d[p + 2];
      var pl = (0.2126 * pr + 0.7152 * pg + 0.0722 * pb) / 255;
      if (pl <= 0.008) continue;
      var pToe = smoothToe(0.015, 0.085, pl);
      if (pToe <= 0) continue;
      var liftedL = pl + pToe * (Math.pow(pl, gamma) - pl);
      var ratio = liftedL / pl;
      var nr = pr * ratio;
      var ng = pg * ratio;
      var nb = pb * ratio;
      if (warmBoostR > 0) {
        var mw = 4 * pl * (1 - pl) * pToe;
        nr *= 1 + mw * warmBoostR;
        ng *= 1 - mw * coolCutG;
      }
      // Preserve chroma balance when any channel enters the soft highlight knee
      var maxC = Math.max(nr, ng, nb);
      if (maxC > 228) {
        var capped = softHighlightCap(maxC);
        var scaleC = capped / maxC;
        nr *= scaleC;
        ng *= scaleC;
        nb *= scaleC;
      }
      d[p] = Math.min(254, Math.max(0, Math.round(nr)));
      d[p + 1] = Math.min(254, Math.max(0, Math.round(ng)));
      d[p + 2] = Math.min(254, Math.max(0, Math.round(nb)));
    }

    // Gentle outer edge feathering on the lower chest (bottom 12% of height)
    // when baking a lifted portrait so large backdrop portraits melt softly into
    // the dark without a sharp horizontal waist line.
    var fadeStartY = Math.round(h * 0.86);
    for (var fy = fadeStartY; fy < h; fy += 1) {
      var uFade = 1 - smoothToe(fadeStartY, h - 1, fy);
      var fRow = fy * w * 4;
      for (var fx = 0; fx < w; fx += 1) {
        var aIdx2 = fRow + fx * 4 + 3;
        if (d[aIdx2] > 0) d[aIdx2] = Math.round(d[aIdx2] * uFade);
      }
    }

    // Re-measure face box after lift to verify equal brightness & zero burnout
    var afterSum = 0;
    var afterCount = 0;
    var peakAfter = 0;
    for (var ay = fy0; ay < fy1; ay += 1) {
      var aRow = ay * w * 4;
      for (var ax = fx0; ax < fx1; ax += 1) {
        var aIdx = aRow + ax * 4;
        if (d[aIdx + 3] < 96) continue;
        var ar = d[aIdx];
        var ag = d[aIdx + 1];
        var ab = d[aIdx + 2];
        var al = (0.2126 * ar + 0.7152 * ag + 0.0722 * ab) / 255;
        if (al < 0.03) continue;
        afterSum += al;
        afterCount += 1;
        if (ar > peakAfter) peakAfter = ar;
        if (ag > peakAfter) peakAfter = ag;
        if (ab > peakAfter) peakAfter = ab;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    var outSrc = cv.toDataURL('image/webp', 0.92);
    if (!outSrc || outSrc.indexOf('data:image/webp') !== 0) {
      outSrc = cv.toDataURL('image/png');
    }
    cv.width = cv.height = 0;
    return {
      src: outSrc,
      beforeMean: Number(beforeMean.toFixed(3)),
      afterMean: Number((afterCount > 0 ? afterSum / afterCount : beforeMean).toFixed(3)),
      gamma: Number(gamma.toFixed(3)),
      lifted: true,
      peakChannel: peakAfter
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

  // Tapered 4-point star glints matching client/fireworks.ts GLINT
  var GLINT_PASSES = [
    { arm: 1.0, thick: 0.5, light: 0.36 },
    { arm: 0.52, thick: 0.85, light: 0.58 },
    { arm: 0.18, thick: 1.5, light: 0.98 }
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

  // Soft slow singer-coloured glow behind the head (pure onGround colour,
  // zero white flash core).
  function paintSoftGlowCanvas(canvas, rgb) {
    var side = 128;
    if (canvas.width !== side || canvas.height !== side) {
      canvas.width = side;
      canvas.height = side;
    }
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, side, side);
    var soft = P.softLight(onGround(rgb));
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(soft, 0, 0, side, side);
  }

  // Strict "complete arc or none at all" builder:
  // Evaluates every star along the real voiceprint arc in screen coordinates.
  // If more than 10% of the arc would be hidden by text, a bubble, a medal, or
  // the viewport edge -- OR if an obstacle cuts the middle of the arc into
  // disconnected fragments -- returns { buf: null, shown: false } so the
  // portrait gets ONLY its soft light, with zero loose pieces anywhere.
  function bakeArcIfComplete(entry, hPx, seed, matte, cx, cy, vw, vh, obs) {
    if (!entry.points || entry.points.length === 0) {
      return { buf: null, blockedFrac: 1, shown: false };
    }
    var rawArc = P.arcStars(entry.points);
    if (rawArc.length === 0) {
      return { buf: null, blockedFrac: 1, shown: false };
    }

    var headCy = cy + (ARC_MIDDLE - 0.5) * hPx;
    var edgeMargin = 14;
    var orbBlocks = [];
    var textBlocks = [];
    if (obs) {
      for (var oi = 0; oi < obs.orbs.length; oi += 1) {
        orbBlocks.push(expandRect(obs.orbs[oi], 18));
      }
      for (var mi = 0; mi < obs.medals.length; mi += 1) {
        orbBlocks.push(expandRect(obs.medals[mi], 14));
      }
      for (var ti = 0; ti < obs.texts.length; ti += 1) {
        textBlocks.push(expandRect(obs.texts[ti], 16));
      }
    }

    function isPointBlocked(sx, sy) {
      if (sx < edgeMargin || sx > vw - edgeMargin || sy < edgeMargin || sy > vh - edgeMargin) {
        return true;
      }
      for (var b = 0; b < orbBlocks.length; b += 1) {
        var r = orbBlocks[b];
        if (sx >= r.left && sx <= r.right && sy >= r.top && sy <= r.bottom) return true;
      }
      for (var t = 0; t < textBlocks.length; t += 1) {
        var tr = textBlocks[t];
        if (sx >= tr.left && sx <= tr.right && sy >= tr.top && sy <= tr.bottom) return true;
      }
      return false;
    }

    // Check every star along the arc in angular order
    var visibleFlags = [];
    var blockedCount = 0;
    for (var i = 0; i < rawArc.length; i += 1) {
      var st = rawArc[i];
      var px = cx + st.x * hPx;
      var py = headCy + st.y * hPx;
      var blk = isPointBlocked(px, py);
      visibleFlags.push(!blk);
      if (blk) blockedCount += 1;
    }

    var blockedFrac = blockedCount / rawArc.length;
    if (blockedFrac > 0.10) {
      return { buf: null, blockedFrac: Number(blockedFrac.toFixed(3)), shown: false };
    }

    // Reject if an obstacle cuts the middle of the arc into loose fragments:
    // allow at most ONE contiguous visible run (trimmed slightly at ends only).
    var runs = 0;
    var firstVis = -1;
    var lastVis = -1;
    for (var j = 0; j < visibleFlags.length; j += 1) {
      if (visibleFlags[j]) {
        if (j === 0 || !visibleFlags[j - 1]) runs += 1;
        if (firstVis === -1) firstVis = j;
        lastVis = j;
      }
    }
    if (runs !== 1 || firstVis === -1) {
      return { buf: null, blockedFrac: Number(blockedFrac.toFixed(3)), shown: false };
    }

    // Render ONLY the single unbroken visible arc (zero mid-arc chopping,
    // zero loose pieces anywhere).
    var reachMult = 2 * ARC_REACH;
    var side = Math.min(400, Math.max(200, Math.round(hPx * reachMult)));
    var buf = document.createElement('canvas');
    buf.width = side;
    buf.height = side;
    var ctx = buf.getContext('2d');
    if (!ctx) return { buf: null, blockedFrac: 1, shown: false };

    var mid = side / 2;
    var drawScale = side / reachMult;
    ctx.save();
    ctx.translate(mid, mid);
    ctx.globalCompositeOperation = 'lighter';
    var sky = { ctx: ctx, scale: drawScale, detail: 1, grain: 1, brush: P.BRUSH };

    var keptStars = rawArc.slice(firstVis, lastVis + 1);
    var tinted = tintStars(keptStars, entry.rgb);
    P.paintArc(sky, tinted, 0, tinted.length);

    // Delicate 4-point glints tucked strictly inside the unobstructed arc span
    var dice = P.createDice(seed + 0.17);
    var warm = mixRgb(entry.rgb, P.LIGHT.white, 0.48);
    var starBase = Math.max(1.0, drawScale * 0.0048);
    var uMin = firstVis / Math.max(1, rawArc.length - 1);
    var uMax = lastVis / Math.max(1, rawArc.length - 1);
    for (var g = 0; g < 10; g += 1) {
      var u = uMin + 0.04 + (g / 9) * Math.max(0.05, uMax - uMin - 0.08);
      var ang = Math.PI * (P.ARC.from + u * (P.ARC.to - P.ARC.from));
      var rad = P.ARC.lowest + (P.ARC.highest - P.ARC.lowest) * (0.35 + dice() * 0.65);
      var gxScreen = cx + Math.cos(ang) * rad * hPx;
      var gyScreen = headCy + Math.sin(ang) * rad * hPx;
      if (isPointBlocked(gxScreen, gyScreen)) continue;
      var gx = Math.cos(ang) * rad * drawScale;
      var gy = Math.sin(ang) * rad * drawScale;
      if (Math.abs(gx) > mid - 12 || Math.abs(gy) > mid - 12) continue;
      var col = dice() > 0.4 ? warm : P.LIGHT.cream;
      var isBig = dice() > 0.62;
      var armPx = drawScale * (isBig ? (0.024 + dice() * 0.014) : (0.013 + dice() * 0.009));
      paintFourPointStar(ctx, gx, gy, armPx, starBase, col, isBig ? 0.88 : 0.70);
    }

    // Punch out portrait silhouette (same matte rule as client/sky-faces.ts)
    if (matte && matte.complete && matte.naturalWidth > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      var mw = drawScale * FACE_SHAPE;
      var mtop = (0.5 - ARC_MIDDLE) * drawScale - drawScale / 2;
      ctx.drawImage(matte, -mw / 2, mtop, mw, drawScale);
    }
    ctx.restore();
    return { buf: buf, blockedFrac: Number(blockedFrac.toFixed(3)), shown: true };
  }

  // Sweeps the self-drawing arc reveal (0..1) from arcBuf onto visible fx canvas
  // using the exact angular wedge from client/sky-faces.ts.
  function drawArcReveal(fxCanvas, arcBuf, progress, sweepFromRight) {
    if (!arcBuf || arcBuf.width === 0) return;
    if (fxCanvas.width !== arcBuf.width || fxCanvas.height !== arcBuf.height) {
      fxCanvas.width = arcBuf.width;
      fxCanvas.height = arcBuf.height;
    }
    var ctx = fxCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (progress <= 0.002) return;
    if (progress >= 0.998) {
      ctx.drawImage(arcBuf, 0, 0);
      return;
    }
    var mid = fxCanvas.width / 2;
    var fromAng = (P.ARC.from - 0.1) * Math.PI;
    var toAng = (P.ARC.to + 0.1) * Math.PI;
    var span = progress * (toAng - fromAng);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mid, mid);
    if (sweepFromRight) {
      ctx.arc(mid, mid, fxCanvas.width, toAng - span, toAng);
    } else {
      ctx.arc(mid, mid, fxCanvas.width, fromAng, fromAng + span);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(arcBuf, 0, 0);
    ctx.restore();
  }

  // ── Slow Sequential Portrait Sky Engine ────────────────────
  // At most 3 fixed iconic places on 1920x1080 & 1280x720, 2 on 1180x820,
  // 1 on phone. One place swaps at a time every 5 s (7.5 s for 2, 15 s for 1)
  // in a non-circular order; old portrait sinks into dark (1.05 s) before the
  // new one rises softly (1.15 s) with a slow singer-coloured glow and a
  // self-drawing arc of stars. All standing portraits hold >= 0.65 opacity.
  var SINK_DUR = 1.05;
  var DARK_BEAT = 0.15;
  var RISE_DUR = 1.15;
  var SWAP_TOTAL = SINK_DUR + DARK_BEAT + RISE_DUR; // 2.35 s
  var ORDER_3 = [2, 1, 0, 2, 0, 1, 2, 1, 0, 1, 2, 0];

  function createPortraitSky(host) {
    var imgCache = {};
    var preparedMeta = {};
    var preparePromises = [];
    var matteCache = {};
    var slots = [];
    var roster = [];
    var schedule = [];
    var cadenceSec = 5.0;
    var scheduledUpToSwap = 0;
    var reduced = P.movesLess();
    var rafId = 0;
    var simTime = 0.0;
    var lastTs = 0;
    var frameLog = [];
    var isTrioMode = false;
    var starFieldEl = null;
    var cachedObs = null;

    function refreshShownSlot(name) {
      for (var si = 0; si < slots.length; si += 1) {
        if (slots[si].entry && slots[si].entry.face === name) {
          slots[si].eventId = -1;
        }
      }
      renderAt(simTime);
    }

    function preloadRoster(list) {
      var keep = {};
      for (var i = 0; i < list.length; i += 1) keep[list[i].face] = true;
      var oldKeys = Object.keys(imgCache);
      for (var k = 0; k < oldKeys.length; k += 1) {
        if (!keep[oldKeys[k]]) {
          delete imgCache[oldKeys[k]];
          delete preparedMeta[oldKeys[k]];
          delete matteCache[oldKeys[k]];
        }
      }
      preparePromises = [];
      for (var j = 0; j < list.length; j += 1) {
        (function (name) {
          if (!imgCache[name] && ASSETS.faces[name]) {
            var raw = new Image();
            raw.decoding = 'sync';
            var p = new Promise(function (resolve) {
              function finishRaw() {
                if (!raw.naturalWidth) {
                  resolve();
                  return;
                }
                var prep = preparePortraitOnce(raw);
                preparedMeta[name] = {
                  src: prep.src,
                  beforeMean: prep.beforeMean,
                  afterMean: prep.afterMean,
                  gamma: prep.gamma,
                  lifted: prep.lifted,
                  peakChannel: prep.peakChannel
                };
                if (prep.lifted) {
                  var liftedImg = new Image();
                  liftedImg.decoding = 'sync';
                  liftedImg.onload = function () {
                    imgCache[name] = liftedImg;
                    refreshShownSlot(name);
                    resolve();
                  };
                  liftedImg.onerror = function () {
                    imgCache[name] = raw;
                    resolve();
                  };
                  liftedImg.src = prep.src;
                  if (liftedImg.complete && liftedImg.naturalWidth > 0) {
                    imgCache[name] = liftedImg;
                    refreshShownSlot(name);
                    resolve();
                  }
                } else {
                  imgCache[name] = raw;
                  refreshShownSlot(name);
                  resolve();
                }
              }
              raw.onload = finishRaw;
              raw.onerror = function () { resolve(); };
              raw.src = ASSETS.faces[name];
              if (raw.complete && raw.naturalWidth > 0) finishRaw();
            });
            imgCache[name] = raw;
            preparePromises.push(p);
          }
          if (!matteCache[name] && ASSETS.mattes[name]) {
            var mt = new Image();
            mt.decoding = 'sync';
            mt.src = ASSETS.mattes[name];
            if (mt.decode) mt.decode().catch(function () {});
            matteCache[name] = mt;
          }
        })(list[j].face);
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
      var count = vw <= 640 ? 14 : 28;
      var blocks = []
        .concat(obs ? obs.texts : [])
        .concat(obs ? obs.orbs : [])
        .concat(obs ? obs.medals : []);
      var placed = 0;
      for (var tries = 0; tries < count * 8 && placed < count; tries += 1) {
        var lx = 2 + dice() * 96;
        var ty = 4 + dice() * 92;
        var px = (lx / 100) * vw;
        var py = (ty / 100) * vh;
        var blocked = false;
        for (var ti = 0; ti < blocks.length; ti += 1) {
          var tr = blocks[ti];
          if (px >= tr.left - 36 && px <= tr.right + 36 && py >= tr.top - 36 && py <= tr.bottom + 36) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        var dot = document.createElement('span');
        var sz = 2.0 + Math.pow(dice(), 2) * 2.5;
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

    function measureObstacles() {
      var orbRects = [];
      var orbs = document.querySelectorAll('.orb, .singer-ball, .unscored-orb');
      for (var i = 0; i < orbs.length; i += 1) {
        var r = orbs[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          var pad = r.width >= 80 ? 3 : 4;
          orbRects.push(expandRect(r, pad));
        }
      }
      var medalRects = [];
      var medals = document.querySelectorAll('.medal-svg');
      for (var mi = 0; mi < medals.length; mi += 1) {
        var mr = medals[mi].getBoundingClientRect();
        if (mr.width > 0 && mr.height > 0) {
          medalRects.push(expandRect(mr, 4));
        }
      }
      var textRects = [];
      var texts = document.querySelectorAll(
        '.singer-name, .hero-name, .champ-meta, .champ-song, .runner-meta, .lb-sub, .lb-score, .lb-bar, .lb-rank, .trio-song, .trio-meta, .trio-bar, .champ-bar, .sb-head, .trial-strip'
      );
      for (var j = 0; j < texts.length; j += 1) {
        var tr = texts[j].getBoundingClientRect();
        if (tr.width > 0 && tr.height > 0) {
          textRects.push(expandRect(tr, 4));
        }
      }
      var scoreRects = [];
      var scores = document.querySelectorAll('.lb-score, .lb-row');
      for (var sc = 0; sc < scores.length; sc += 1) {
        var sr = scores[sc].getBoundingClientRect();
        if (sr.width > 0 && sr.height > 0) scoreRects.push(expandRect(sr, 4));
      }
      return {
        orbs: orbRects,
        medals: medalRects,
        texts: textRects,
        scores: scoreRects
      };
    }

    function solveSlot(cand, placedSoftBoxes, obs, vw, vh) {
      var maxScale = 1.022;
      var driftPadX = Math.abs(cand.dx) * 0.55;
      var driftPadY = Math.abs(cand.dy) * 0.55;
      var isPhone = vw <= 640;
      var mode = cand.mode || 'flank';

      function padDrift(r) {
        return {
          left: r.left - driftPadX,
          right: r.right + driftPadX,
          top: r.top - driftPadY,
          bottom: r.bottom + driftPadY
        };
      }

      function fitsAt(cx, cy, h) {
        var hMax = h * maxScale;
        // 'flank': face (eyebrows to chin, cheekbone to cheekbone) stays 100%
        // whole & free of UI and screen edges; hair & shoulders may go behind
        // a bubble's halo or fade cleanly at the screen edge.
        // 'backdrop': behind-list / behind-right portrait; eyes, nose & mouth
        // stay 100% free of text, numbers, bars, orbs, medals and screen edges.
        // 'phone': unchanged full faceRect & clear of list rows.
        var checkRect =
          mode === 'backdrop'
            ? eyesRectOf(cx, cy, hMax)
            : mode === 'flank'
              ? coreFaceRectOf(cx, cy, hMax)
              : faceRectOf(cx, cy, hMax);
        var fDrift = padDrift(expandRect(checkRect, 2));
        var marginX = mode === 'phone' ? 2 : 6;
        var marginY = mode === 'phone' ? 4 : 6;
        if (
          fDrift.left < marginX ||
          fDrift.right > vw - marginX ||
          fDrift.top < marginY ||
          fDrift.bottom > vh - marginY
        ) {
          return false;
        }
        for (var i = 0; i < obs.orbs.length; i += 1) {
          if (rectOverlapArea(fDrift, obs.orbs[i]) > 0) return false;
        }
        for (var mi = 0; mi < obs.medals.length; mi += 1) {
          if (rectOverlapArea(fDrift, obs.medals[mi]) > 0) return false;
        }
        for (var j = 0; j < obs.texts.length; j += 1) {
          if (rectOverlapArea(fDrift, obs.texts[j]) > 0) return false;
        }
        // On phone, full portrait image stays completely clear of all list rows & scores
        if (isPhone && cand.clearRows) {
          var imgDrift = padDrift(fullImgRectOf(cx, cy, hMax));
          for (var sc = 0; sc < obs.scores.length; sc += 1) {
            if (rectOverlapArea(imgDrift, obs.scores[sc]) > 0) return false;
          }
        }
        // Soft edge never overlaps any already-placed portrait slot
        var sDrift = padDrift(softRectOf(cx, cy, hMax));
        for (var p = 0; p < placedSoftBoxes.length; p += 1) {
          if (rectOverlapArea(sDrift, placedSoftBoxes[p]) > 0) return false;
        }
        return true;
      }

      var offsets = [
        [0, 0],
        [-10, 0], [10, 0], [0, -10], [0, 10],
        [-22, 0], [22, 0], [0, -22], [0, 22],
        [-14, -14], [14, -14], [-14, 14], [14, 14],
        [-36, 0], [36, 0], [0, -36], [0, 36],
        [-50, 0], [50, 0], [0, -50], [0, 50],
        [-68, 0], [68, 0], [0, -68], [0, 68]
      ];

      for (var h = Math.round(cand.maxH); h >= Math.round(cand.minH); h -= 8) {
        for (var oi = 0; oi < offsets.length; oi += 1) {
          var cx = cand.cx + offsets[oi][0];
          var cy = cand.cy + offsets[oi][1];
          if (fitsAt(cx, cy, h)) {
            var hMax = h * maxScale;
            return {
              cx: cx,
              cy: cy,
              h: h,
              w: h * FACE_SHAPE,
              softDriftBox: padDrift(softRectOf(cx, cy, hMax))
            };
          }
        }
      }
      return null;
    }

    function clearDom() {
      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var els = [sl.glow, sl.img, sl.fx];
        for (var e = 0; e < els.length; e += 1) {
          var el = els[e];
          if (!el) continue;
          if (el.tagName === 'CANVAS') el.width = el.height = 0;
          if (el.parentNode) el.parentNode.removeChild(el);
        }
        if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
      }
      slots = [];
      schedule = [];
      scheduledUpToSwap = 0;
    }

    // Fixed iconic places:
    //   - 1920x1080 & 1280x720 list mode: 2 large portraits flanking the winner
    //     left & right + 1 large (55-65% vh) backdrop portrait behind the list.
    //   - 1920x1080 & 1280x720 trio mode: 2 large portraits flanking the winner's
    //     group left & right + 1 large portrait in the open upper-right sky behind
    //     the right side.
    //   - 1180x820: 2 portraits flanking the winner left & right.
    //   - 390x844 phone: unchanged 1 portrait beside #1 orb.
    function candidateDefs(vw, vh) {
      var headEl = document.querySelector('.sb-head');
      var stripEl = document.querySelector('.trial-strip');
      var headerBottom = headEl ? Math.max(46, Math.round(headEl.getBoundingClientRect().bottom)) : 68;
      var stripTop = stripEl ? Math.min(vh - 34, Math.round(stripEl.getBoundingClientRect().top)) : vh - 56;
      var midSpan = stripTop - headerBottom;

      // Phone (<= 640px): unchanged size & position beside Marta's orb
      if (vw <= 640) {
        var champOrb = document.querySelector('#champ-orb .orb');
        var topY = champOrb
          ? Math.round(champOrb.getBoundingClientRect().top + champOrb.getBoundingClientRect().height * 0.54)
          : Math.round(vh * 0.16);
        return [
          {
            id: 'phone-hero', mode: 'phone', clearRows: true,
            cx: Math.round(vw * 0.19), cy: topY,
            maxH: 218, minH: 150, hold: 0.72, dx: 6, dy: -6
          }
        ];
      }

      var champOrbEl = document.querySelector('#champ-orb .orb');
      var listEl = document.querySelector('#board-col, .trio-right');
      var cr = champOrbEl ? champOrbEl.getBoundingClientRect() : { left: vw * 0.16, right: vw * 0.25, top: vh * 0.22, bottom: vh * 0.39 };
      var lr = listEl ? listEl.getBoundingClientRect() : { left: vw * 0.41, right: vw * 0.96, bottom: vh * 0.92 };

      var driftX = Math.round(vw * 0.006);
      var driftY = Math.round(vh * 0.009);

      // Measure corridor between list row names/sublines (rows 2..5) and scores
      var nameEls = document.querySelectorAll('.lb-main .txt-soft');
      var lowerNameMax = 0;
      for (var ni = 0; ni < nameEls.length; ni += 1) {
        var nr = nameEls[ni].getBoundingClientRect();
        if (ni >= 2 && nr.right > lowerNameMax) lowerNameMax = nr.right;
      }
      if (lowerNameMax === 0) lowerNameMax = lr.left + (lr.right - lr.left) * 0.56;

      var barOrScoreEls = document.querySelectorAll('.lb-bar, .lb-score');
      var minBarLeft = vw;
      for (var si = 0; si < barOrScoreEls.length; si += 1) {
        var scr = barOrScoreEls[si].getBoundingClientRect();
        if (scr.left > 0 && scr.left < minBarLeft) minBarLeft = scr.left;
      }
      if (minBarLeft >= vw) minBarLeft = lr.right - 170;
      var corridorCx = Math.round((lowerNameMax + minBarLeft) * 0.50);

      var heroLeftCx = Math.round(cr.left * 0.50);
      var heroRightCx = Math.round((cr.right + lr.left) * 0.50);

      // Measure first trio orb on right side for 3-singer valley midpoint
      var trioOrbs = document.querySelectorAll('.trio-card .orb');
      var trioRightOrbLeft = trioOrbs.length > 0 ? trioOrbs[0].getBoundingClientRect().left : lr.left + 120;
      var trioMidCx = Math.round((cr.right + trioRightOrbLeft) * 0.50);

      // Tablet landscape 1180x820 (vw <= 1220): TWO large portraits flanking the winner!
      if (vw <= 1220) {
        if (isTrioMode) {
          return [
            {
              id: 'trio-hero-left', mode: 'flank',
              cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.46),
              maxH: Math.round(vh * 0.58), minH: Math.round(vh * 0.30),
              hold: 0.72, dx: driftX, dy: -driftY
            },
            {
              id: 'trio-hero-mid', mode: 'flank',
              cx: trioMidCx, cy: Math.round(cr.top + cr.height * 0.72),
              maxH: Math.round(vh * 0.50), minH: Math.round(vh * 0.28),
              hold: 0.70, dx: -driftX, dy: -driftY
            }
          ];
        }
        return [
          {
            id: 'hero-left', mode: 'flank',
            cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.44),
            maxH: Math.round(vh * 0.58), minH: Math.round(vh * 0.28),
            hold: 0.72, dx: driftX, dy: -driftY
          },
          {
            id: 'valley-upper', mode: 'flank',
            cx: heroRightCx, cy: Math.round(cr.top + cr.height * 0.66),
            maxH: Math.round(vh * 0.49), minH: Math.round(vh * 0.26),
            hold: 0.70, dx: -driftX, dy: -driftY
          }
        ];
      }

      // 3-singer mode on 1920x1080 & 1280x720:
      // Two large portraits flanking Marta's winner group + third large portrait
      // in the open upper-right sky behind Nora & above Đurđica's text.
      if (isTrioMode) {
        return [
          {
            id: 'trio-hero-left', mode: 'flank',
            cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.42),
            maxH: Math.round(vh * 0.66), minH: Math.round(vh * 0.36),
            hold: 0.72, dx: driftX, dy: -driftY
          },
          {
            id: 'trio-hero-mid', mode: 'flank',
            cx: trioMidCx, cy: Math.round(cr.top + cr.height * 0.68),
            maxH: Math.round(vh * 0.58), minH: Math.round(vh * 0.34),
            hold: 0.70, dx: -driftX, dy: -driftY
          },
          {
            id: 'trio-behind-right', mode: 'flank',
            cx: Math.round(vw * 0.90), cy: Math.round(headerBottom + midSpan * 0.33),
            maxH: Math.round(vh * 0.55), minH: Math.round(vh * 0.42),
            hold: 0.68, dx: -driftX * 0.7, dy: -driftY * 0.8
          }
        ];
      }

      // List mode (8, 15, 20 singers) on 1920x1080 & 1280x720:
      // 2 large portraits flanking the winner left & right + 3rd large (55-65% vh)
      // backdrop portrait behind the list (eyes, nose & mouth free of text & scores).
      return [
        {
          id: 'hero-left', mode: 'flank',
          cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.46),
          maxH: Math.round(vh * 0.66), minH: Math.round(vh * 0.34),
          hold: 0.72, dx: driftX, dy: -driftY
        },
        {
          id: 'valley-upper', mode: 'flank',
          cx: heroRightCx, cy: Math.round(cr.top + cr.height * 0.68),
          maxH: Math.round(vh * 0.56), minH: Math.round(vh * 0.32),
          hold: 0.70, dx: -driftX * 0.7, dy: -driftY * 0.9
        },
        {
          id: 'behind-list', mode: 'backdrop',
          cx: corridorCx, cy: Math.round(headerBottom + midSpan * 0.64),
          maxH: Math.round(vh * 0.62), minH: Math.round(vh * 0.54),
          hold: 0.66, dx: -driftX * 0.7, dy: -driftY * 0.8
        }
      ];
    }

    function buildSlotsFromDom() {
      clearDom();
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      var obs = measureObstacles();
      cachedObs = obs;
      buildStars(obs);
      var cands = candidateDefs(vw, vh);
      var placedSoft = [];
      var built = [];

      for (var i = 0; i < cands.length; i += 1) {
        var cand = cands[i];
        var solved = solveSlot(cand, placedSoft, obs, vw, vh);
        if (!solved) continue;
        placedSoft.push(solved.softDriftBox);
        built.push({ def: cand, solved: solved });
      }

      // Sort by descending portrait height so slots[0] is ALWAYS the largest
      // place and receives #1 winner's twin first!
      built.sort(function (a, b) { return b.solved.h - a.solved.h; });

      var holds = [0.72, 0.70, 0.68];
      for (var s = 0; s < built.length; s += 1) {
        var item = built[s];
        item.def.hold = item.def.mode === 'backdrop' ? 0.66 : holds[Math.min(s, holds.length - 1)];
        var zBase = 4 + s * 4;

        var glow = document.createElement('canvas');
        glow.className = 'p-glow';
        glow.style.zIndex = String(zBase);
        host.appendChild(glow);

        var img = document.createElement('img');
        img.className = 'sky-face p-face';
        img.alt = '';
        img.decoding = 'sync';
        img.style.zIndex = String(zBase + 1);
        host.appendChild(img);

        var fx = document.createElement('canvas');
        fx.className = 'p-fx';
        fx.style.zIndex = String(zBase + 2);
        host.appendChild(fx);

        slots.push({
          idx: s,
          def: item.def,
          solved: item.solved,
          glow: glow,
          img: img,
          fx: fx,
          arcBuf: null,
          arcBlockedFrac: 1,
          hasArc: false,
          lastReveal: -1,
          entry: null,
          eventId: -1,
          box: null,
          _op: 0,
          _glowOp: 0,
          _arcOp: 0,
          _arcReveal: 0,
          _dx: 0,
          _dy: 0,
          _scale: 1,
          _phase: 'dark'
        });
      }

      var n = slots.length;
      cadenceSec = n >= 3 ? 5.0 : n === 2 ? 7.5 : 15.0;
      initSchedule();
    }

    // Deterministic sequential swap schedule:
    //   - Initial best N twins stand in slots 0..N-1 (largest place = #1 twin).
    //   - Every cadenceSec, ONE slot swaps in non-circular ORDER_3 (3 slots) or
    //     alternating (2 slots), sinking completely to 0 before the new face rises.
    //   - Strict full-evening cycle bag: nobody comes back before ALL other
    //     portraits of this evening have been shown; if fewer portraits than
    //     places exist, a place stays dark longer rather than showing a duplicate.
    var bag = [];
    var currentEntries = [];
    var nextEventId = 1;
    var firstSwapSec = 4.0;

    function initSchedule() {
      var n = slots.length;
      firstSwapSec = n >= 3 ? 4.0 : n === 2 ? 6.5 : 14.0;
      schedule = [];
      currentEntries = [];
      scheduledUpToSwap = 0;
      nextEventId = 1;

      var initCount = Math.min(n, roster.length);
      for (var s = 0; s < n; s += 1) {
        var ent = s < initCount ? roster[s] : null;
        currentEntries.push(ent);
        schedule.push([
          {
            id: nextEventId++,
            entry: ent,
            startT: 0,
            sinkT: Infinity,
            endT: Infinity,
            isInitial: true
          }
        ]);
      }
      bag = roster.slice(initCount);
      extendScheduleTo(30);
    }

    function swapSlotFor(k, n) {
      if (n >= 3) return ORDER_3[(k - 1) % ORDER_3.length];
      if (n === 2) return (k - 1) % 2 === 0 ? 1 : 0;
      return 0;
    }

    function extendScheduleTo(targetSwap) {
      var n = slots.length;
      if (n === 0) return;
      while (scheduledUpToSwap < targetSwap) {
        scheduledUpToSwap += 1;
        var k = scheduledUpToSwap;
        var swapT = firstSwapSec + (k - 1) * cadenceSec;
        var slotIdx = swapSlotFor(k, n);
        var arr = schedule[slotIdx];
        var prevEv = arr[arr.length - 1];
        if (prevEv.entry !== null) {
          prevEv.sinkT = swapT;
          prevEv.endT = swapT + SINK_DUR;
        } else {
          prevEv.sinkT = swapT;
          prevEv.endT = swapT;
        }

        var nextStartT = prevEv.entry !== null ? swapT + SINK_DUR + DARK_BEAT : swapT;

        // Collect faces currently standing in OTHER slots so we never duplicate
        var otherFaces = {};
        for (var o = 0; o < n; o += 1) {
          if (o !== slotIdx && currentEntries[o]) {
            otherFaces[currentEntries[o].face] = true;
          }
        }
        var oldFace = currentEntries[slotIdx] ? currentEntries[slotIdx].face : null;

        var picked = null;
        if (roster.length <= n) {
          // Fewer or equal portraits than places: check if any unseen face is
          // free right now; otherwise leave this place dark rather than showing
          // somebody twice!
          for (var r = 0; r < roster.length; r += 1) {
            var rf = roster[r];
            if (!otherFaces[rf.face] && rf.face !== oldFace) {
              picked = rf;
              break;
            }
          }
        } else {
          if (bag.length === 0) bag = roster.slice();
          var pickIdx = -1;
          for (var bi = 0; bi < bag.length; bi += 1) {
            var cand = bag[bi];
            if (!otherFaces[cand.face] && cand.face !== oldFace) {
              pickIdx = bi;
              break;
            }
          }
          if (pickIdx === -1) {
            // Remaining items in bag are all currently visible in other slots;
            // refill full bag only if none fit, or leave dark briefly so no
            // portrait ever repeats before the rest of the evening has appeared.
            picked = null;
          } else {
            picked = bag.splice(pickIdx, 1)[0];
          }
        }

        currentEntries[slotIdx] = picked;
        arr.push({
          id: nextEventId++,
          entry: picked,
          startT: nextStartT,
          sinkT: Infinity,
          endT: Infinity,
          isInitial: false
        });
      }
    }

    function applySlotEvent(sl, ev) {
      sl.eventId = ev.id;
      sl.entry = ev.entry;
      sl.lastReveal = -1;
      if (!ev.entry) {
        sl.box = null;
        return;
      }
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var useBox = sl.solved;
      var hPx = useBox.h;
      var wPx = hPx * FACE_SHAPE;
      sl.box = { cx: useBox.cx, cy: useBox.cy, w: wPx, h: hPx };

      sl.img.style.width = wPx.toFixed(1) + 'px';
      sl.img.style.height = hPx.toFixed(1) + 'px';
      sl.img.style.left = (useBox.cx - wPx / 2).toFixed(1) + 'px';
      sl.img.style.top = (useBox.cy - hPx / 2).toFixed(1) + 'px';
      var prepSrc = preparedMeta[ev.entry.face] ? preparedMeta[ev.entry.face].src : ASSETS.faces[ev.entry.face];
      if (prepSrc) sl.img.src = prepSrc;

      var headCy = useBox.cy + (ARC_MIDDLE - 0.5) * hPx;
      var below = (0.5 - ARC_MIDDLE) * hPx;

      // Soft singer-coloured glow behind the head
      var glowSide = Math.round(hPx * 1.85);
      sl.glow.style.width = glowSide + 'px';
      sl.glow.style.height = glowSide + 'px';
      sl.glow.style.left = (useBox.cx - glowSide / 2).toFixed(1) + 'px';
      sl.glow.style.top = (headCy - glowSide / 2).toFixed(1) + 'px';
      sl.glow.style.transformOrigin = '50% ' + (glowSide / 2 + below).toFixed(1) + 'px';
      paintSoftGlowCanvas(sl.glow, ev.entry.rgb);

      // Strict complete-or-none arc of stars: if >10% would be blocked by text,
      // a bubble, a medal, or the edge (or cut mid-arc), this portrait gets NO
      // arc, only its soft light.
      var fxDomSide = Math.round(hPx * 2 * ARC_REACH);
      var fxLeft = useBox.cx - fxDomSide / 2;
      var fxTop = headCy - fxDomSide / 2;
      var matte = matteCache[ev.entry.face];
      if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
      var arcRes = bakeArcIfComplete(
        ev.entry, hPx, ev.entry.singer.seed + ev.id * 0.11, matte,
        useBox.cx, useBox.cy, vw, vh, cachedObs
      );
      sl.arcBuf = arcRes.buf;
      sl.arcBlockedFrac = arcRes.blockedFrac;
      sl.hasArc = arcRes.shown;
      if (!sl.hasArc) {
        sl.fx.width = 0;
        sl.fx.height = 0;
        sl.fx.style.visibility = 'hidden';
      } else {
        sl.fx.style.width = fxDomSide + 'px';
        sl.fx.style.height = fxDomSide + 'px';
        sl.fx.style.left = fxLeft.toFixed(1) + 'px';
        sl.fx.style.top = fxTop.toFixed(1) + 'px';
        sl.fx.style.transformOrigin = '50% ' + (fxDomSide / 2 + below).toFixed(1) + 'px';
      }
    }

    function hideSlot(sl) {
      sl._op = 0;
      sl._glowOp = 0;
      sl._arcOp = 0;
      sl._arcReveal = 0;
      sl._phase = 'dark';
      sl.img.style.visibility = 'hidden';
      sl.glow.style.visibility = 'hidden';
      sl.fx.style.visibility = 'hidden';
    }

    function renderAt(t) {
      if (slots.length === 0) return;
      var needSwap = Math.floor(Math.max(0, t) / cadenceSec) + 3;
      if (needSwap > scheduledUpToSwap) extendScheduleTo(needSwap);
      var vw = window.innerWidth;

      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var arr = schedule[i];
        // Find active event at time t (or null during dark beat)
        var ev = null;
        for (var j = 0; j < arr.length; j += 1) {
          var cand = arr[j];
          if (t >= cand.startT && t < cand.endT) {
            ev = cand;
            break;
          }
        }

        if (!ev || !ev.entry) {
          hideSlot(sl);
          continue;
        }

        if (sl.eventId !== ev.id) {
          applySlotEvent(sl, ev);
        }

        if (!isLoaded(ev.entry.face)) {
          hideSlot(sl);
          continue;
        }

        var hold = sl.def.hold;
        var op = 0;
        var glowOp = 0;
        var arcOp = 0;
        var arcReveal = 1;
        var phase = 'standing';
        var dx = 0;
        var dy = 0;
        var scale = 1;

        if (reduced) {
          op = hold;
          glowOp = 0.44;
          arcOp = 0.90;
          arcReveal = 1;
          phase = 'standing';
        } else {
          var inAge = t - ev.startT;
          var totalSpan = isFinite(ev.endT) ? Math.max(1, ev.endT - ev.startT) : 15;
          var u = Math.max(0, Math.min(1, inAge / totalSpan));
          var driftU = u - 0.5;
          dx = sl.def.dx * driftU;
          dy = sl.def.dy * driftU;
          scale = 0.985 + 0.032 * P.ease(0, 1, u);

          if (inAge < RISE_DUR) {
            var rise = P.ease(0, RISE_DUR, inAge);
            op = hold * rise;
            glowOp = 0.48 * P.ease(0, 1.05, inAge);
            arcReveal = rise;
            arcOp = 0.90 * P.ease(0, 0.45, inAge);
            phase = ev.isInitial ? 'opening' : 'changing-in';
          } else if (t >= ev.sinkT) {
            var outAge = t - ev.sinkT;
            var fall = 1 - P.ease(0, SINK_DUR, outAge);
            op = hold * fall;
            glowOp = 0.44 * fall;
            arcReveal = 1;
            arcOp = 0.90 * fall;
            phase = 'changing-out';
          } else {
            op = hold;
            glowOp = 0.44;
            arcReveal = 1;
            arcOp = 0.90;
            phase = 'standing';
          }
        }

        sl._op = op;
        sl._glowOp = glowOp;
        sl._arcOp = arcOp;
        sl._arcReveal = arcReveal;
        sl._dx = dx;
        sl._dy = dy;
        sl._scale = scale;
        sl._phase = phase;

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

        var showFx = sl.hasArc && sl.arcBuf && arcOp >= 0.005;
        sl.fx.style.visibility = showFx ? 'visible' : 'hidden';
        if (showFx) {
          if (Math.abs(arcReveal - sl.lastReveal) > 0.004) {
            drawArcReveal(sl.fx, sl.arcBuf, arcReveal, sl.solved.cx < vw / 2);
            sl.lastReveal = arcReveal;
          }
          sl.fx.style.opacity = arcOp.toFixed(3);
          sl.fx.style.transform = tf;
        } else {
          sl._arcOp = 0;
          sl._arcReveal = 0;
        }
      }
    }

    function stepFrame(ts) {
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
      rafId = window.requestAnimationFrame(stepFrame);
    }

    function start(eveningRoster, trioMode) {
      stop();
      reduced = P.movesLess();
      roster = eveningRoster;
      isTrioMode = !!trioMode;
      preloadRoster(roster);
      buildSlotsFromDom();
      simTime = reduced ? 2.0 : 0.0;
      renderAt(simTime);
      var recheck = function () {
        for (var si = 0; si < slots.length; si += 1) slots[si].eventId = -1;
        renderAt(simTime);
      };
      var mkeys = Object.keys(matteCache);
      for (var m = 0; m < mkeys.length; m += 1) {
        if (!matteCache[mkeys[m]].complete) matteCache[mkeys[m]].onload = recheck;
      }
      if (!reduced) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(stepFrame);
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
        if (!sl.box || !sl.entry || sl._op < 0.005) continue;
        var h = sl.box.h * sl._scale;
        var w = sl.box.w * sl._scale;
        var cx = sl.box.cx + sl._dx;
        var cy = sl.box.cy + sl._dy;
        items.push({
          slotIdx: i,
          id: sl.def.id,
          mode: sl.def.mode || 'flank',
          face: sl.entry.face,
          isOwn: sl.entry.isOwn,
          hold: sl.def.hold,
          phase: sl._phase,
          opacity: Number(sl._op.toFixed(3)),
          glowOpacity: Number(sl._glowOp.toFixed(3)),
          hasArc: !!sl.hasArc,
          arcBlockedFrac: sl.arcBlockedFrac,
          arcOpacity: Number(sl._arcOp.toFixed(3)),
          arcReveal: Number(sl._arcReveal.toFixed(3)),
          cx: Number(cx.toFixed(1)),
          cy: Number(cy.toFixed(1)),
          w: Number(w.toFixed(1)),
          h: Number(h.toFixed(1)),
          imgBox: fullImgRectOf(cx, cy, h),
          coreFaceBox: coreFaceRectOf(cx, cy, h),
          faceBox: faceRectOf(cx, cy, h),
          eyesBox: eyesRectOf(cx, cy, h),
          softBox: softRectOf(cx, cy, h),
          vw: vw,
          vh: vh
        });
      }
      return items;
    }

    function getSlotSummary() {
      return slots.map(function (sl) {
        return {
          id: sl.def.id,
          h: sl.solved.h,
          cx: sl.solved.cx,
          cy: sl.solved.cy,
          hold: sl.def.hold,
          cadenceSec: cadenceSec,
          swapDurationSec: Number(SWAP_TOTAL.toFixed(2))
        };
      });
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
      for (var s = 0; s < slots.length; s += 1) {
        if (slots[s].arcBuf) {
          canvasBytes += slots[s].arcBuf.width * slots[s].arcBuf.height * 4;
        }
      }
      var totalBytes = portraitBytes + matteBytes + canvasBytes;
      return {
        portraitSlots: slots.length,
        totalSkyLayers: host.querySelectorAll('.p-glow, .p-face, .p-fx').length,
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
        renderAt(sec);
      },
      evalAt: function (sec) {
        simTime = sec;
        renderAt(sec);
      },
      getState: getState,
      getSlotSummary: getSlotSummary,
      getMemoryStats: getMemoryStats,
      whenPrepared: function () {
        return Promise.all(preparePromises.slice());
      },
      getLuminanceReport: function () {
        var out = {};
        var keys = Object.keys(preparedMeta);
        for (var i = 0; i < keys.length; i += 1) {
          var m = preparedMeta[keys[i]];
          out[keys[i]] = {
            beforeMean: m.beforeMean,
            afterMean: m.afterMean,
            gamma: m.gamma,
            lifted: m.lifted,
            peakChannel: m.peakChannel
          };
        }
        return out;
      },
      resetLog: function () { frameLog = []; },
      getLog: function () { return frameLog.slice(); }
    };
  }

  // ── Larger, high-contrast Medal SVGs (silver 2 crisp from a sofa) ──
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
    var isPhone = window.innerWidth <= 640;
    var boxSide = Math.round(orbPx * (isPhone ? 1.48 : 1.56));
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

  // ── Proposal B Page Controller (exact b-v3 sizing & structure) ──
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
    var m = /[?&]n=(3|8|15|20)\\b/.exec(window.location.search);
    return m ? parseInt(m[1], 10) : 8;
  }

  function maxPerPageForViewport(total) {
    if (window.innerWidth <= 1200) return Math.max(20, total);
    return 6;
  }

  function sizesFor(total, rowCount) {
    var w = window.innerWidth;
    if (w <= 640) return { c1: 92, r2: 64, row: 30, trio: 96 };
    if (w <= 1360) return { c1: 142, r2: 88, row: 40, trio: 120 };
    if (total <= 3) return { c1: 256, r2: 148, row: 60, trio: 192 };
    return { c1: 186, r2: 114, row: rowCount <= 5 ? 58 : 48, trio: 192 };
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
            '<div class="lb-sub">' + rowSubLine(s, window.innerWidth > 1200) + '</div>' +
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
          '<div class="trio-orb-stage" style="width:' + cSide + 'px;height:' + Math.round(sz.trio * (isPhone ? 1.44 : 1.56)) + 'px">' +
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
              '<div class="champ-stage" style="width:' + champCoronaSide + 'px;height:' + Math.round(sz.c1 * (isPhone ? 1.30 : 1.60)) + 'px">' +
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
        var rStageH = Math.round(sz.r2 * (isPhone ? 1.24 : 1.48));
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

      var cStageH = Math.round(sz.c1 * (isPhone ? 1.22 : 1.44));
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
    getSlots: function () { return portraitSky.getSlotSummary(); },
    getRoster: function () {
      return currentEveningRoster.map(function (r) {
        return { face: r.face, isOwn: r.isOwn, singer: r.singer.name };
      });
    },
    getMemory: function () { return portraitSky.getMemoryStats(); },
    whenPrepared: function () { return portraitSky.whenPrepared(); },
    getLuminanceReport: function () { return portraitSky.getLuminanceReport(); },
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
