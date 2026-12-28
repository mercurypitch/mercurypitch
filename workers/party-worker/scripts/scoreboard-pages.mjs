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

/* Subtle sky-toned dimming strictly behind text -- matches the plum backdrop
   so NO visible dark boxes appear on open sky, while keeping >= 4.5:1 contrast
   over the dimmed 0.37 backdrop portrait. */
.txt-soft {
  position: relative;
  display: inline-block;
  max-width: 100%;
  z-index: 1;
}
.txt-soft::before {
  content: '';
  position: absolute;
  top: -3px;
  right: -8px;
  bottom: -3px;
  left: -8px;
  z-index: -1;
  border-radius: 22px;
  pointer-events: none;
  background: rgba(14, 5, 27, 0.34);
  -webkit-filter: blur(12px);
  filter: blur(12px);
}
.txt-soft.is-tight::before {
  top: -3px;
  right: -7px;
  bottom: -3px;
  left: -7px;
  border-radius: 999px;
  background: rgba(14, 5, 27, 0.42);
  -webkit-filter: blur(10px);
  filter: blur(10px);
}
/* Tight corona-shield only behind podium plates where bright golden orb spikes
   touch the top of "Marta" / "Tomáš" / "Nora"; matches #0e051b so invisible on sky. */
.champ-plate .txt-soft::before,
.runner-plate .txt-soft::before {
  background: rgba(14, 5, 27, 0.84);
  -webkit-filter: blur(10px);
  filter: blur(10px);
}
.lb-main .txt-soft::before {
  background: rgba(14, 5, 27, 0.44);
  -webkit-filter: blur(13px);
  filter: blur(13px);
}
.lb-right .txt-soft.is-tight::before {
  background: rgba(14, 5, 27, 0.50);
  -webkit-filter: blur(11px);
  filter: blur(11px);
}
.trio-info .txt-soft::before {
  background: rgba(14, 5, 27, 0.24);
  -webkit-filter: blur(14px);
  filter: blur(14px);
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
      left: cx - 0.175 * w,
      right: cx + 0.175 * w,
      top: top + 0.34 * h,
      bottom: top + 0.62 * h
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

  // ── One-time portrait analysis, constant-chroma lift & backdrop bake ──
  // Runs ONCE when each portrait loads (zero per-frame filters):
  //   1. Detects face skin pixels ALONE (excluding dark hair, background, mic
  //      and clothing) to measure exact face bounds, eyeY, faceH and skin light.
  //   2. Lifts dim faces via a constant-chroma luminance curve (so orange tones
  //      like David Bowie & Nina Simone get brighter without adding colour, and
  //      dark-haired faces are judged on face skin alone).
  //   3. Measures a 24-row bright-pixel (> 0.10) silhouette strip profile so
  //      flanking slots keep hair, hands and microphones off orb glass/medals/text.
  //   4. Bakes a softened half-res wide-melted backdrop copy (arms & hands melted
  //      away beside list names) for the dim backdrop slot.
  var TARGET_SKIN_MEAN = 0.54;
  var STRIP_BANDS = 24;

  function softHighlightCap(v) {
    if (v <= 230) return v;
    return 230 + 24 * (1 - Math.exp(-(v - 230) / 24));
  }

  function smoothToe(a, b, x) {
    if (x <= a) return 0;
    if (x >= b) return 1;
    var u = (x - a) / (b - a);
    return u * u * (3 - 2 * u);
  }

  // Detects face skin pixels ALONE (covers pale, warm, deep brown, AND cool
  // greenish-olive faces like Amy Winehouse and dark-haired portraits, while
  // excluding jet-black hair, dark background, blue/violet shadows, and
  // neutral silver microphones in the lower jaw zone).
  function isFaceSkinPixel(r, g, b, a, yNorm) {
    if (a < 180) return false;
    var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (lum < 0.09 || lum > 0.92) return false;
    if (r < 26 || g < 20) return false;
    // Reject cool blue/violet hair/background shadows while keeping olive/greenish skin
    if (b > r * 1.04 && b > g * 1.04) return false;
    // Reject near-black hair where all channels stay very dark
    if (r < 42 && g < 36 && b < 36) return false;
    // Reject metallic silver/grey microphones near mouth/chin
    if (yNorm > 0.50 && Math.abs(r - g) < 7 && Math.abs(g - b) < 7) return false;
    return true;
  }

  function measureFaceSkin(d, w, h) {
    var x0 = Math.round(w * 0.30);
    var x1 = Math.round(w * 0.70);
    var y0 = Math.round(h * 0.20);
    var y1 = Math.round(h * 0.66);

    var rowCounts = new Uint16Array(h);
    for (var y = y0; y < y1; y += 1) {
      var yNorm = y / h;
      var rowOff = y * w * 4;
      var cnt = 0;
      for (var x = x0; x < x1; x += 1) {
        var idx = rowOff + x * 4;
        if (isFaceSkinPixel(d[idx], d[idx + 1], d[idx + 2], d[idx + 3], yNorm)) cnt += 1;
      }
      rowCounts[y] = cnt;
    }

    // Smooth vertical skin profile to locate forehead..chin cleanly
    var peakVal = 0;
    var peakY = Math.round(h * 0.42);
    var smooth = new Float32Array(h);
    var searchY0 = Math.round(h * 0.26);
    var searchY1 = Math.round(h * 0.56);
    for (var sy = y0; sy < y1; sy += 1) {
      var sSum = 0;
      var sN = 0;
      for (var k = -4; k <= 4; k += 1) {
        var yy = sy + k;
        if (yy >= y0 && yy < y1) {
          sSum += rowCounts[yy];
          sN += 1;
        }
      }
      smooth[sy] = sSum / Math.max(1, sN);
      if (sy >= searchY0 && sy <= searchY1 && smooth[sy] > peakVal) {
        peakVal = smooth[sy];
        peakY = sy;
      }
    }

    var faceTop = Math.round(h * 0.26);
    var faceBottom = Math.round(h * 0.62);
    if (peakVal >= 12) {
      var thr = peakVal * 0.28;
      var tY = peakY;
      while (tY > y0 && smooth[tY] >= thr) tY -= 1;
      var bY = peakY;
      while (bY < y1 - 1 && smooth[bY] >= thr) bY += 1;
      var rawH = bY - tY;
      var minH = Math.round(h * 0.28);
      var maxH = Math.round(h * 0.42);
      if (rawH < minH) {
        var pad = Math.round((minH - rawH) * 0.5);
        tY = Math.max(y0, tY - pad);
        bY = Math.min(y1 - 1, bY + pad);
      } else if (rawH > maxH) {
        bY = tY + maxH;
      }
      faceTop = tY;
      faceBottom = bY;
    }

    // Measure exact skin centroid, luminance histogram, RGB & chroma strictly on
    // face-skin pixels within [faceTop, faceBottom]
    var hist = new Uint32Array(256);
    var sumX = 0;
    var sumLum = 0;
    var sumR = 0;
    var sumG = 0;
    var sumB = 0;
    var sumChroma = 0;
    var skinCount = 0;
    var peakChan = 0;
    var minSkinX = x1;
    var maxSkinX = x0;

    for (var fy = faceTop; fy <= faceBottom; fy += 1) {
      var fyNorm = fy / h;
      var fOff = fy * w * 4;
      for (var fx = x0; fx < x1; fx += 1) {
        var fi = fOff + fx * 4;
        var fr = d[fi];
        var fg = d[fi + 1];
        var fb = d[fi + 2];
        var fa = d[fi + 3];
        if (!isFaceSkinPixel(fr, fg, fb, fa, fyNorm)) continue;
        var fl = (0.2126 * fr + 0.7152 * fg + 0.0722 * fb) / 255;
        sumX += fx;
        sumLum += fl;
        sumR += fr;
        sumG += fg;
        sumB += fb;
        sumChroma += Math.max(fr, fg, fb) - Math.min(fr, fg, fb);
        skinCount += 1;
        if (fx < minSkinX) minSkinX = fx;
        if (fx > maxSkinX) maxSkinX = fx;
        var bin = Math.min(255, Math.max(0, Math.round(fl * 255)));
        hist[bin] += 1;
        if (fr > peakChan) peakChan = fr;
        if (fg > peakChan) peakChan = fg;
        if (fb > peakChan) peakChan = fb;
      }
    }

    var faceCxNorm = skinCount > 20 ? sumX / (skinCount * w) : 0.5;
    faceCxNorm = Math.max(0.38, Math.min(0.62, faceCxNorm));
    var faceTopNorm = faceTop / h;
    var faceBottomNorm = faceBottom / h;
    var faceHNorm = Math.max(0.28, Math.min(0.42, faceBottomNorm - faceTopNorm));
    var eyeYNorm = Math.max(0.32, Math.min(0.49, faceTopNorm + 0.36 * faceHNorm));
    var faceW = skinCount > 20 ? (maxSkinX - minSkinX) / w : 0.36;

    return {
      faceTop: faceTop,
      faceBottom: faceBottom,
      faceCxNorm: Number(faceCxNorm.toFixed(4)),
      faceTopNorm: Number(faceTopNorm.toFixed(4)),
      faceBottomNorm: Number(faceBottomNorm.toFixed(4)),
      faceHNorm: Number(faceHNorm.toFixed(4)),
      faceWNorm: Number(Math.max(0.24, Math.min(0.48, faceW)).toFixed(4)),
      eyeYNorm: Number(eyeYNorm.toFixed(4)),
      skinMean: skinCount > 20 ? sumLum / skinCount : TARGET_SKIN_MEAN,
      meanR: skinCount > 20 ? sumR / skinCount : 120,
      meanG: skinCount > 20 ? sumG / skinCount : 100,
      meanB: skinCount > 20 ? sumB / skinCount : 85,
      meanChroma: skinCount > 20 ? sumChroma / skinCount : 35,
      skinCount: skinCount,
      hist: hist,
      peakChan: peakChan
    };
  }

  // Measures 24 horizontal bands of every pixel brighter than a tenth
  // ((alpha / 255) * lum > 0.10): includes hair, hands, microphones, shoulders.
  function measureBrightStrips(d, w, h) {
    var bands = [];
    for (var b = 0; b < STRIP_BANDS; b += 1) {
      var y0 = Math.floor((b / STRIP_BANDS) * h);
      var y1 = Math.floor(((b + 1) / STRIP_BANDS) * h);
      var minX = w;
      var maxX = -1;
      for (var y = y0; y < y1; y += 1) {
        var rowOff = y * w * 4;
        for (var x = 0; x < w; x += 1) {
          var idx = rowOff + x * 4;
          var a = d[idx + 3];
          if (a < 28) continue;
          var lum = (0.2126 * d[idx] + 0.7152 * d[idx + 1] + 0.0722 * d[idx + 2]) / 255;
          if ((a / 255) * lum > 0.10) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }
      if (maxX >= minX) {
        bands.push([minX / w, (maxX + 1) / w]);
      } else {
        bands.push(null);
      }
    }
    return bands;
  }

  // Bakes a softened, wide-edge-melted backdrop copy ONCE (half-res 290x360 so
  // decoded memory stays low and edges look softly out-of-focus with zero
  // per-frame filter). Asymmetric melt dissolves hands/arms on the left side
  // facing list names and at the lower chest.
  function bakeBackdropOnce(srcCanvas, fm) {
    var bw = Math.max(180, Math.round(srcCanvas.width * 0.5));
    var bh = Math.max(220, Math.round(srcCanvas.height * 0.5));
    // Two-pass downscale/upscale guarantees optical softness even on engines
    // without CanvasRenderingContext2D.filter (Chromium 53).
    var tiny = document.createElement('canvas');
    tiny.width = Math.round(bw * 0.52);
    tiny.height = Math.round(bh * 0.52);
    var tctx = tiny.getContext('2d');
    if (tctx) {
      tctx.imageSmoothingEnabled = true;
      tctx.drawImage(srcCanvas, 0, 0, tiny.width, tiny.height);
    }

    var bd = document.createElement('canvas');
    bd.width = bw;
    bd.height = bh;
    var bctx = bd.getContext('2d');
    if (!bctx) {
      tiny.width = tiny.height = 0;
      bd.width = bd.height = 0;
      return srcCanvas.toDataURL('image/webp', 0.88);
    }
    bctx.imageSmoothingEnabled = true;
    try { bctx.filter = 'blur(1.8px)'; } catch (e) {}
    bctx.drawImage(tiny, 0, 0, bw, bh);
    try { bctx.filter = 'none'; } catch (e) {}
    tiny.width = tiny.height = 0;

    var bData = bctx.getImageData(0, 0, bw, bh);
    var p = bData.data;
    var cxN = fm.faceCxNorm;
    var midYN = fm.faceTopNorm + fm.faceHNorm * 0.52;

    for (var y = 0; y < bh; y += 1) {
      var ny = y / bh - midYN;
      var ryOuter = ny < 0 ? 0.44 : 0.34;
      var rOff = y * bw * 4;
      for (var x = 0; x < bw; x += 1) {
        var aIdx = rOff + x * 4 + 3;
        var al = p[aIdx];
        if (al === 0) continue;
        var nx = x / bw - cxN;
        // Tighter melt on the left side facing list names so raised fists,
        // waving hands & microphones vanish completely into dark plum sky.
        var rxOuter = nx < 0 ? 0.32 : 0.41;
        var rad = Math.hypot(nx / rxOuter, ny / ryOuter);
        var radialMask = 1 - smoothToe(0.36, 0.96, rad);
        // Extra horizontal melt strictly on the far-left & lower-left arm zone
        var leftArmFade = nx < -0.15 ? 1 - smoothToe(0.15, 0.31, -nx) : 1;
        var lowChestFade = ny > 0.14 ? 1 - smoothToe(0.14, 0.33, ny) : 1;
        var mask = radialMask * leftArmFade * lowChestFade;
        p[aIdx] = Math.round(al * mask);
      }
    }
    bctx.putImageData(bData, 0, 0);
    var out = bd.toDataURL('image/webp', 0.88);
    if (!out || out.indexOf('data:image/webp') !== 0) {
      out = bd.toDataURL('image/png');
    }
    bd.width = bd.height = 0;
    return out;
  }

  function preparePortraitOnce(rawImg) {
    var w = rawImg.naturalWidth;
    var h = rawImg.naturalHeight;
    if (!w || !h) {
      return {
        src: rawImg.src,
        backdropSrc: rawImg.src,
        beforeMean: 0,
        afterMean: 0,
        beforeChroma: 0,
        afterChroma: 0,
        gamma: 1,
        lifted: false,
        peakChannel: 0,
        faceCxNorm: 0.5,
        faceTopNorm: 0.26,
        faceBottomNorm: 0.62,
        faceHNorm: 0.36,
        faceWNorm: 0.38,
        eyeYNorm: 0.40,
        rowSpan: []
      };
    }
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    var ctx = cv.getContext('2d');
    if (!ctx) {
      cv.width = cv.height = 0;
      return {
        src: rawImg.src,
        backdropSrc: rawImg.src,
        beforeMean: 0,
        afterMean: 0,
        beforeChroma: 0,
        afterChroma: 0,
        gamma: 1,
        lifted: false,
        peakChannel: 0,
        faceCxNorm: 0.5,
        faceTopNorm: 0.26,
        faceBottomNorm: 0.62,
        faceHNorm: 0.36,
        faceWNorm: 0.38,
        eyeYNorm: 0.40,
        rowSpan: []
      };
    }
    ctx.drawImage(rawImg, 0, 0, w, h);
    var imgData = ctx.getImageData(0, 0, w, h);
    var d = imgData.data;

    var fm = measureFaceSkin(d, w, h);
    var beforeMean = fm.skinMean;
    var beforeChroma = fm.meanChroma;
    var lifted = false;
    var gamma = 1;
    var afterMean = beforeMean;
    var afterChroma = beforeChroma;
    var peakAfter = fm.peakChan;
    var outSrc = rawImg.src;

    // Detect olive/greenish-grey skin murkiness (G close to R, low B, never orange)
    var gRatio = fm.meanG / Math.max(1, fm.meanR);
    var isOliveMurky = gRatio >= 0.82 && fm.meanB < fm.meanG * 0.88 && fm.meanR - fm.meanG < 28;
    var needsLift = beforeMean < TARGET_SKIN_MEAN - 0.015;

    // Lift dim faces (or gently de-murk olive-greenish faces) ONCE on load
    if ((needsLift || isOliveMurky) && fm.skinCount > 20) {
      if (needsLift) {
        var loG = 0.44;
        var hiG = 0.98;
        for (var it = 0; it < 10; it += 1) {
          var midG = (loG + hiG) * 0.5;
          var estSum = 0;
          for (var bIdx = 1; bIdx < 256; bIdx += 1) {
            var cBin = fm.hist[bIdx];
            if (!cBin) continue;
            var lv = bIdx / 255;
            var toe = smoothToe(0.018, 0.095, lv);
            estSum += cBin * (lv + toe * (Math.pow(lv, midG) - lv));
          }
          var estMean = estSum / Math.max(1, fm.skinCount);
          if (estMean < TARGET_SKIN_MEAN) {
            hiG = midG;
          } else {
            loG = midG;
          }
        }
        gamma = (loG + hiG) * 0.5;
      } else {
        // Gentle brightness lift for olive-tinted faces whose highlights raised raw mean
        gamma = 0.86;
      }

      // Subtle olive-greenish cast correction ONLY on olive/greenish faces
      // (NEVER on warm/orange portraits like Bowie & Nina Simone where gRatio < 0.78).
      var oliveFix = isOliveMurky ? Math.min(0.055, (gRatio - 0.80) * 0.45) : 0;

      for (var p = 0; p < d.length; p += 4) {
        var alpha = d[p + 3];
        if (alpha === 0) continue;
        var pr = d[p];
        var pg = d[p + 1];
        var pb = d[p + 2];
        var pl = (0.2126 * pr + 0.7152 * pg + 0.0722 * pb) / 255;
        if (pl <= 0.01) continue;
        var pToe = smoothToe(0.018, 0.095, pl);
        if (pToe <= 0) continue;
        var liftedL = pl + pToe * (Math.pow(pl, gamma) - pl);
        var Yold = pl * 255;
        var Ynew = liftedL * 255;
        var sat = (Math.max(pr, pg, pb) - Math.min(pr, pg, pb)) / 255;
        var orange = Math.max(0, (pr - pb) / 255 - 0.14);
        // Constant-chroma luminance lift on orange/warm/saturated pixels (adds
        // ZERO colour!); tiny chroma restoration ONLY on desaturated dark shadows.
        var chromaGain = orange > 0.05 || sat > 0.24
          ? 1.0
          : 1.0 + (1 - sat / 0.24) * 0.08 * (1 - gamma);
        var nr = Ynew + (pr - Yold) * chromaGain;
        var ng = Ynew + (pg - Yold) * chromaGain;
        var nb = Ynew + (pb - Yold) * chromaGain;
        if (oliveFix > 0) {
          var mw = 4 * pl * (1 - pl) * pToe;
          nr += mw * oliveFix * 255;
          ng -= mw * oliveFix * 0.45 * 255;
          nb += mw * oliveFix * 0.35 * 255;
        }
        // Soft highlight roll-off above 230 preserving natural skin tone
        var maxC = Math.max(nr, ng, nb);
        if (maxC > 230) {
          var capped = softHighlightCap(maxC);
          var sc = capped / maxC;
          nr *= sc;
          ng *= sc;
          nb *= sc;
        }
        d[p] = Math.min(254, Math.max(0, Math.round(nr)));
        d[p + 1] = Math.min(254, Math.max(0, Math.round(ng)));
        d[p + 2] = Math.min(254, Math.max(0, Math.round(nb)));
      }

      ctx.putImageData(imgData, 0, 0);
      var fmAfter = measureFaceSkin(d, w, h);
      afterMean = fmAfter.skinMean;
      afterChroma = fmAfter.meanChroma;
      peakAfter = fmAfter.peakChan;
      outSrc = cv.toDataURL('image/webp', 0.92);
      if (!outSrc || outSrc.indexOf('data:image/webp') !== 0) {
        outSrc = cv.toDataURL('image/png');
      }
      lifted = true;
    }

    var rowSpan = measureBrightStrips(d, w, h);
    var backdropSrc = bakeBackdropOnce(cv, fm);
    cv.width = cv.height = 0;

    return {
      src: outSrc,
      backdropSrc: backdropSrc,
      beforeMean: Number(beforeMean.toFixed(3)),
      afterMean: Number(afterMean.toFixed(3)),
      beforeChroma: Number(beforeChroma.toFixed(1)),
      afterChroma: Number(afterChroma.toFixed(1)),
      gamma: Number(gamma.toFixed(3)),
      lifted: lifted,
      peakChannel: peakAfter,
      faceCxNorm: fm.faceCxNorm,
      faceTopNorm: fm.faceTopNorm,
      faceBottomNorm: fm.faceBottomNorm,
      faceHNorm: fm.faceHNorm,
      faceWNorm: fm.faceWNorm,
      eyeYNorm: fm.eyeYNorm,
      rowSpan: rowSpan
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
  // Evaluates every star along the real voiceprint arc in screen coordinates
  // against actual circular orb glass (not inflated square corners), medals,
  // text blocks, and the viewport border. If >10% would be blocked OR cut
  // mid-arc into disconnected pieces, returns { buf: null, shown: false }.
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
    var orbCircles = obs && obs.orbCircles ? obs.orbCircles : [];
    var rectBlocks = [];
    if (obs) {
      for (var mi = 0; mi < obs.medals.length; mi += 1) {
        rectBlocks.push(expandRect(obs.medals[mi], 12));
      }
      for (var ti = 0; ti < obs.texts.length; ti += 1) {
        rectBlocks.push(expandRect(obs.texts[ti], 14));
      }
    }

    function isPointBlocked(sx, sy) {
      if (sx < edgeMargin || sx > vw - edgeMargin || sy < edgeMargin || sy > vh - edgeMargin) {
        return true;
      }
      for (var c = 0; c < orbCircles.length; c += 1) {
        var oc = orbCircles[c];
        var ddx = sx - oc.cx;
        var ddy = sy - oc.cy;
        var rr = oc.r + 8;
        if (ddx * ddx + ddy * ddy < rr * rr) return true;
      }
      for (var t = 0; t < rectBlocks.length; t += 1) {
        var tr = rectBlocks[t];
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
    var readyAllPromise = Promise.resolve();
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
          if (!preparedMeta[name] && ASSETS.faces[name]) {
            var raw = new Image();
            raw.decoding = 'sync';
            var p = new Promise(function (resolve) {
              function finishRaw() {
                if (!raw.naturalWidth) {
                  resolve();
                  return;
                }
                var prep = preparePortraitOnce(raw);
                preparedMeta[name] = prep;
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
      var orbCircles = [];
      var orbs = document.querySelectorAll('.orb, .singer-ball, .unscored-orb');
      for (var i = 0; i < orbs.length; i += 1) {
        var r = orbs[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          orbRects.push(expandRect(r, 2));
          // Exact circular glass radius (+2 px margin, excluding faint corona halo)
          orbCircles.push({
            cx: r.left + r.width * 0.5,
            cy: r.top + r.height * 0.5,
            r: r.width * 0.5 + 2
          });
        }
      }
      var medalRects = [];
      var medals = document.querySelectorAll('.medal-svg');
      for (var mi = 0; mi < medals.length; mi += 1) {
        var mr = medals[mi].getBoundingClientRect();
        if (mr.width > 0 && mr.height > 0) {
          medalRects.push(expandRect(mr, 3));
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
        orbCircles: orbCircles,
        medals: medalRects,
        texts: textRects,
        scores: scoreRects
      };
    }

    function rectTouchesCircle(rect, circ) {
      var nx = Math.max(rect.left, Math.min(circ.cx, rect.right));
      var ny = Math.max(rect.top, Math.min(circ.cy, rect.bottom));
      var dx = nx - circ.cx;
      var dy = ny - circ.cy;
      return dx * dx + dy * dy < circ.r * circ.r;
    }

    // Measures whether ANY bright strip (> 0.10 light: hair, hand, microphone,
    // shoulders, face) touches any bubble's circular glass, any medal, or any text.
    function brightStripsOverlapUi(rowSpan, imgLeft, imgTop, imgW, imgH, obs, padX, padY) {
      if (!rowSpan || rowSpan.length === 0) return 0;
      var n = rowSpan.length;
      var totalArea = 0;
      for (var b = 0; b < n; b += 1) {
        var sp = rowSpan[b];
        if (!sp) continue;
        var br = {
          left: imgLeft + sp[0] * imgW - padX,
          right: imgLeft + sp[1] * imgW + padX,
          top: imgTop + (b / n) * imgH - padY,
          bottom: imgTop + ((b + 1) / n) * imgH + padY
        };
        for (var c = 0; c < obs.orbCircles.length; c += 1) {
          if (rectTouchesCircle(br, obs.orbCircles[c])) {
            var oc = obs.orbCircles[c];
            var oBox = { left: oc.cx - oc.r, right: oc.cx + oc.r, top: oc.cy - oc.r, bottom: oc.cy + oc.r };
            totalArea += Math.max(1, rectOverlapArea(br, oBox));
          }
        }
        for (var m = 0; m < obs.medals.length; m += 1) {
          totalArea += rectOverlapArea(br, obs.medals[m]);
        }
        for (var t = 0; t < obs.texts.length; t += 1) {
          totalArea += rectOverlapArea(br, obs.texts[t]);
        }
      }
      return totalArea;
    }

    // Computes a typical bright silhouette profile (80th-percentile horizontal
    // envelope across prepared portraits in this evening's roster) so slot
    // sizing starts cleanly outside orb glass, medals & text.
    function buildTypicalRowSpan() {
      var metas = [];
      for (var i = 0; i < roster.length; i += 1) {
        var m = preparedMeta[roster[i].face];
        if (m && m.rowSpan && m.rowSpan.length === STRIP_BANDS) metas.push(m.rowSpan);
      }
      if (metas.length === 0) {
        var def = [];
        for (var b = 0; b < STRIP_BANDS; b += 1) {
          if (b < 2 || b > 22) def.push(null);
          else def.push([0.16, 0.84]);
        }
        return def;
      }
      var env = [];
      for (var bi = 0; bi < STRIP_BANDS; bi += 1) {
        var mins = [];
        var maxs = [];
        for (var k = 0; k < metas.length; k += 1) {
          var sp = metas[k][bi];
          if (sp) {
            mins.push(sp[0]);
            maxs.push(sp[1]);
          }
        }
        if (mins.length < Math.max(1, Math.floor(metas.length * 0.25))) {
          env.push(null);
        } else {
          mins.sort(function (a, b) { return a - b; });
          maxs.sort(function (a, b) { return a - b; });
          var loIdx = Math.floor(mins.length * 0.2);
          var hiIdx = Math.min(maxs.length - 1, Math.floor(maxs.length * 0.8));
          env.push([mins[loIdx], maxs[hiIdx]]);
        }
      }
      return env;
    }

    function solveSlot(cand, placedSoftBoxes, obs, vw, vh, typicalRowSpan) {
      var maxScale = 1.022;
      var driftPadX = Math.abs(cand.dx) * 0.55;
      var driftPadY = Math.abs(cand.dy) * 0.55;
      var isPhone = vw <= 640;
      var mode = cand.mode || 'flank';
      var outDir = cand.outDir || 0;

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
        var wMax = hMax * FACE_SHAPE;
        if (mode === 'backdrop') {
          var eDrift = padDrift(expandRect(eyesRectOf(cx, cy, hMax), 2));
          if (eDrift.left < 8 || eDrift.right > vw - 8 || eDrift.top < 8 || eDrift.bottom > vh - 8) {
            return false;
          }
          for (var ci = 0; ci < obs.orbCircles.length; ci += 1) {
            if (rectTouchesCircle(eDrift, obs.orbCircles[ci])) return false;
          }
          for (var mi = 0; mi < obs.medals.length; mi += 1) {
            if (rectOverlapArea(eDrift, obs.medals[mi]) > 0) return false;
          }
          for (var ti = 0; ti < obs.texts.length; ti += 1) {
            if (rectOverlapArea(eDrift, obs.texts[ti]) > 0) return false;
          }
        } else {
          // Flanking & phone: face stays 100% inside viewport AND zero bright
          // silhouette pixels (> 0.10: hair, hand, mic, shoulders) touch orb
          // glass circles, medals, or text!
          var faceR = padDrift(expandRect(coreFaceRectOf(cx, cy, hMax), 2));
          var mx = mode === 'phone' ? 2 : 6;
          if (faceR.left < mx || faceR.right > vw - mx || faceR.top < 6 || faceR.bottom > vh - 6) {
            return false;
          }
          var imgL = cx - wMax * 0.5;
          var imgT = cy - hMax * 0.5;
          if (brightStripsOverlapUi(typicalRowSpan, imgL, imgT, wMax, hMax, obs, driftPadX, driftPadY) > 0) {
            return false;
          }
          if (isPhone && cand.clearRows) {
            var imgDrift = padDrift(fullImgRectOf(cx, cy, hMax));
            for (var sc = 0; sc < obs.scores.length; sc += 1) {
              if (rectOverlapArea(imgDrift, obs.scores[sc]) > 0) return false;
            }
          }
        }

        // Soft edge never overlaps any already-placed portrait slot
        var sDrift = padDrift(softRectOf(cx, cy, hMax));
        for (var p = 0; p < placedSoftBoxes.length; p += 1) {
          if (rectOverlapArea(sDrift, placedSoftBoxes[p]) > 0) return false;
        }
        return true;
      }

      // Move outward first (toward the screen's edge / free pocket) and into
      // free upper/lower space before making the portrait smaller!
      var xs =
        outDir < 0
          ? [0, -14, -28, -42, -56, -70, 10, 22]
          : outDir > 0
            ? [0, 14, 28, 42, 56, 70, -10, -22]
            : [0, -14, 14, -28, 28, -44, 44, -60, 60];
      var ys = [0, -16, 16, -34, 34, -52, 52, -70, 70];
      var offsets = [];
      for (var yi = 0; yi < ys.length; yi += 1) {
        for (var xi = 0; xi < xs.length; xi += 1) {
          offsets.push([xs[xi], ys[yi]]);
        }
      }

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
              anchorFaceCx: cx,
              anchorEyeY: Math.round(cy - 0.08 * h),
              targetFaceH: Math.round(0.34 * h),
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
    //   - 1920x1080 & 1280x720 list mode: 2 flanking portraits moved outward
    //     first so ZERO bright hair/hand/mic pixels touch orb glass, medals or
    //     text + 1 large dim (0.37) softened backdrop portrait behind the list.
    //   - 1920x1080 & 1280x720 trio mode: 2 flanking portraits left & right of
    //     the winner's group + 1 large dim (0.37) backdrop on the right side.
    //   - 1180x820: 2 flanking portraits beside the winner with bright clearance.
    //   - 390x844 phone: 1 portrait beside #1 orb.
    function candidateDefs(vw, vh) {
      var headEl = document.querySelector('.sb-head');
      var stripEl = document.querySelector('.trial-strip');
      var headerBottom = headEl ? Math.max(46, Math.round(headEl.getBoundingClientRect().bottom)) : 68;
      var stripTop = stripEl ? Math.min(vh - 34, Math.round(stripEl.getBoundingClientRect().top)) : vh - 56;
      var midSpan = stripTop - headerBottom;

      // Phone (<= 640px): ONE place beside Marta's orb (bright-clear of glass & rows)
      if (vw <= 640) {
        var champOrb = document.querySelector('#champ-orb .orb');
        var topY = champOrb
          ? Math.round(champOrb.getBoundingClientRect().top + champOrb.getBoundingClientRect().height * 0.54)
          : Math.round(vh * 0.16);
        return [
          {
            id: 'phone-hero', mode: 'phone', clearRows: true, outDir: -1,
            cx: Math.round(vw * 0.19), cy: topY,
            maxH: 212, minH: 132, hold: 0.72, dx: 4, dy: -4
          }
        ];
      }

      var champOrbEl = document.querySelector('#champ-orb .orb');
      var listEl = document.querySelector('#board-col, .trio-right');
      var cr = champOrbEl ? champOrbEl.getBoundingClientRect() : { left: vw * 0.16, right: vw * 0.25, top: vh * 0.22, bottom: vh * 0.39 };
      var lr = listEl ? listEl.getBoundingClientRect() : { left: vw * 0.41, right: vw * 0.96, bottom: vh * 0.92 };

      var driftX = Math.round(vw * 0.005);
      var driftY = Math.round(vh * 0.008);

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

      // Outward-biased initial anchors for winner-flanking portraits
      var heroLeftCx = Math.round(cr.left * 0.44);
      var heroRightCx = Math.round(cr.right + (lr.left - cr.right) * 0.56);

      var trioOrbs = document.querySelectorAll('.trio-card .orb');
      var trioRightOrbLeft = trioOrbs.length > 0 ? trioOrbs[0].getBoundingClientRect().left : lr.left + 120;
      var trioMidCx = Math.round((cr.right + trioRightOrbLeft) * 0.50);

      // Tablet landscape 1180x820 (vw <= 1220): TWO flanking portraits with
      // bright-pixel glass/medal/text clearance!
      if (vw <= 1220) {
        if (isTrioMode) {
          return [
            {
              id: 'trio-hero-left', mode: 'flank', outDir: -1,
              cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.44),
              maxH: Math.round(vh * 0.52), minH: Math.round(vh * 0.26),
              hold: 0.72, dx: driftX, dy: -driftY
            },
            {
              id: 'trio-hero-mid', mode: 'flank', outDir: 0,
              cx: trioMidCx, cy: Math.round(cr.top + cr.height * 0.68),
              maxH: Math.round(vh * 0.46), minH: Math.round(vh * 0.24),
              hold: 0.70, dx: -driftX, dy: -driftY
            }
          ];
        }
        return [
          {
            id: 'hero-left', mode: 'flank', outDir: -1,
            cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.38),
            maxH: Math.round(vh * 0.50), minH: Math.round(vh * 0.24),
            hold: 0.72, dx: driftX, dy: -driftY
          },
          {
            id: 'valley-upper', mode: 'flank', outDir: 1,
            cx: heroRightCx, cy: Math.round(cr.top + cr.height * 0.56),
            maxH: Math.round(vh * 0.44), minH: Math.round(vh * 0.22),
            hold: 0.70, dx: -driftX, dy: -driftY
          }
        ];
      }

      // 3-singer mode on 1920x1080 & 1280x720:
      // Two large flanking portraits clear of Marta & right-side orbs + third
      // large dim softened backdrop portrait on the right side (no glow).
      if (isTrioMode) {
        return [
          {
            id: 'trio-hero-left', mode: 'flank', outDir: -1,
            cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.40),
            maxH: Math.round(vh * 0.59), minH: Math.round(vh * 0.34),
            hold: 0.72, dx: driftX, dy: -driftY
          },
          {
            id: 'trio-hero-mid', mode: 'flank', outDir: 0,
            cx: trioMidCx, cy: Math.round(cr.top + cr.height * 0.62),
            maxH: Math.round(vh * 0.53), minH: Math.round(vh * 0.32),
            hold: 0.70, dx: -driftX, dy: -driftY
          },
          {
            id: 'trio-behind-right', mode: 'backdrop', outDir: 1,
            cx: Math.round(vw * 0.89), cy: Math.round(headerBottom + midSpan * 0.36),
            maxH: Math.round(vh * 0.62), minH: Math.round(vh * 0.50),
            hold: 0.37, dx: -driftX * 0.6, dy: -driftY * 0.7
          }
        ];
      }

      // List mode (8, 15, 20 singers) on 1920x1080 & 1280x720:
      // 2 flanking portraits (size between b-v8 and b-v9, moved outward first,
      // zero bright pixels on glass/medals/text) + 3rd true backdrop behind list
      // (large 55-65% vh, dim 0.37, softened copy, wide melt, no colour glow).
      return [
        {
          id: 'hero-left', mode: 'flank', outDir: -1,
          cx: heroLeftCx, cy: Math.round(cr.top + cr.height * 0.40),
          maxH: Math.round(vh * 0.59), minH: Math.round(vh * 0.32),
          hold: 0.72, dx: driftX, dy: -driftY
        },
        {
          id: 'valley-upper', mode: 'flank', outDir: 1,
          cx: heroRightCx, cy: Math.round(cr.top + cr.height * 0.58),
          maxH: Math.round(vh * 0.53), minH: Math.round(vh * 0.28),
          hold: 0.70, dx: -driftX * 0.7, dy: -driftY * 0.8
        },
        {
          id: 'behind-list', mode: 'backdrop', outDir: 0,
          cx: corridorCx, cy: Math.round(headerBottom + midSpan * 0.64),
          maxH: Math.round(vh * 0.62), minH: Math.round(vh * 0.54),
          hold: 0.37, dx: -driftX * 0.6, dy: -driftY * 0.7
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
      var typicalRowSpan = buildTypicalRowSpan();
      var cands = candidateDefs(vw, vh);
      var placedSoft = [];
      var built = [];

      for (var i = 0; i < cands.length; i += 1) {
        var cand = cands[i];
        var solved = solveSlot(cand, placedSoft, obs, vw, vh, typicalRowSpan);
        if (!solved) continue;
        placedSoft.push(solved.softDriftBox);
        built.push({ def: cand, solved: solved });
      }

      // Foreground flanking slots come first sorted by descending height so
      // slots[0] is ALWAYS the largest foreground place (#1 winner's twin!),
      // and the dim backdrop slot is last.
      built.sort(function (a, b) {
        var ab = a.def.mode === 'backdrop' ? 1 : 0;
        var bb = b.def.mode === 'backdrop' ? 1 : 0;
        if (ab !== bb) return ab - bb;
        return b.solved.h - a.solved.h;
      });

      var fgHolds = [0.72, 0.70, 0.68];
      var fgIdx = 0;
      for (var s = 0; s < built.length; s += 1) {
        var item = built[s];
        if (item.def.mode === 'backdrop') {
          item.def.hold = 0.37;
        } else {
          item.def.hold = fgHolds[Math.min(fgIdx, fgHolds.length - 1)];
          fgIdx += 1;
        }
        var zBase = item.def.mode === 'backdrop' ? 2 : 6 + s * 4;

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
          placedEyeY: item.solved.anchorEyeY,
          placedFaceH: item.solved.targetFaceH,
          placedBrightOverlap: 0,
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
      var mode = sl.def.mode || 'flank';
      var meta = preparedMeta[ev.entry.face];
      var faceCxN = meta ? meta.faceCxNorm : 0.5;
      var eyeYN = meta ? meta.eyeYNorm : 0.40;
      var faceHN = meta ? meta.faceHNorm : 0.34;
      var faceTopN = meta ? meta.faceTopNorm : 0.26;
      var faceWN = meta ? meta.faceWNorm : 0.38;
      var rowSpan = meta ? meta.rowSpan : null;

      // Match face size & eye height to the slot's fixed anchors so nothing
      // jumps vertically or changes face scale across swaps!
      var rawH = useBox.targetFaceH / Math.max(0.22, faceHN);
      var maxSlotH = mode === 'backdrop' ? useBox.h : useBox.h * 1.16;
      var hPx = Math.max(useBox.h * 0.84, Math.min(maxSlotH, rawH));
      var wPx = hPx * FACE_SHAPE;
      var imgTop = useBox.anchorEyeY - eyeYN * hPx;
      var imgLeft = useBox.anchorFaceCx - faceCxN * wPx;
      var driftPadX = Math.abs(sl.def.dx) * 0.55;
      var driftPadY = Math.abs(sl.def.dy) * 0.55;
      var brightOverlap = 0;

      if (mode !== 'backdrop' && rowSpan && cachedObs) {
        var outDir = sl.def.outDir || 0;
        var marginX = mode === 'phone' ? 2 : 6;
        var isPhone = vw <= 640;

        function fitsPortrait(l, t, w, h) {
          var fL = l + (faceCxN - faceWN * 0.5) * w - driftPadX;
          var fR = l + (faceCxN + faceWN * 0.5) * w + driftPadX;
          var fT = t + faceTopN * h - driftPadY;
          var fB = t + (faceTopN + faceHN) * h + driftPadY;
          if (fL < marginX || fR > vw - marginX || fT < 6 || fB > vh - 6) return false;
          if (brightStripsOverlapUi(rowSpan, l, t, w, h, cachedObs, driftPadX, driftPadY) > 0) {
            return false;
          }
          if (isPhone && sl.def.clearRows) {
            var ir = { left: l - driftPadX, right: l + w + driftPadX, top: t - driftPadY, bottom: t + h + driftPadY };
            for (var sc = 0; sc < cachedObs.scores.length; sc += 1) {
              if (rectOverlapArea(ir, cachedObs.scores[sc]) > 0) return false;
            }
          }
          return true;
        }

        if (!fitsPortrait(imgLeft, imgTop, wPx, hPx)) {
          // 1. Move outward first (preserving exact anchorEyeY & face size!),
          //    then try gentle scale-down around anchorEyeY if still touching.
          var nudgeSeq =
            outDir < 0
              ? [0, -8, -16, -24, -32, -40, -48, -56, 8, 16]
              : outDir > 0
                ? [0, 8, 16, 24, 32, 40, 48, 56, -8, -16]
                : [0, -8, 8, -16, 16, -24, 24, -32, 32];
          var found = false;
          var minScaleStep = isPhone ? 0.58 : 0.70;
          for (var scStep = 1.0; scStep >= minScaleStep && !found; scStep -= 0.03) {
            var ch = hPx * scStep;
            var cw = ch * FACE_SHAPE;
            var ct = useBox.anchorEyeY - eyeYN * ch;
            var baseL = useBox.anchorFaceCx - faceCxN * cw;
            for (var ni = 0; ni < nudgeSeq.length; ni += 1) {
              var cl = baseL + nudgeSeq[ni];
              if (fitsPortrait(cl, ct, cw, ch)) {
                hPx = ch;
                wPx = cw;
                imgTop = ct;
                imgLeft = cl;
                found = true;
                break;
              }
            }
          }
        }
        brightOverlap = brightStripsOverlapUi(rowSpan, imgLeft, imgTop, wPx, hPx, cachedObs, driftPadX, driftPadY);
      }

      var placedCx = imgLeft + wPx * 0.5;
      var placedCy = imgTop + hPx * 0.5;
      var placedFaceCx = imgLeft + faceCxN * wPx;
      sl.box = { cx: placedCx, cy: placedCy, w: wPx, h: hPx };
      sl.placedEyeY = imgTop + eyeYN * hPx;
      sl.placedFaceH = faceHN * hPx;
      sl.placedBrightOverlap = brightOverlap;

      sl.img.style.width = wPx.toFixed(1) + 'px';
      sl.img.style.height = hPx.toFixed(1) + 'px';
      sl.img.style.left = imgLeft.toFixed(1) + 'px';
      sl.img.style.top = imgTop.toFixed(1) + 'px';
      var chosenSrc =
        mode === 'backdrop' && meta && meta.backdropSrc
          ? meta.backdropSrc
          : meta
            ? meta.src
            : ASSETS.faces[ev.entry.face];
      if (chosenSrc) sl.img.src = chosenSrc;

      if (mode === 'backdrop') {
        // True backdrop: NO coloured light behind it, NO arc of stars.
        sl.glow.width = 0;
        sl.glow.height = 0;
        sl.glow.style.visibility = 'hidden';
        if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
        sl.arcBuf = null;
        sl.arcBlockedFrac = 1;
        sl.hasArc = false;
        sl.fx.width = 0;
        sl.fx.height = 0;
        sl.fx.style.visibility = 'hidden';
        return;
      }

      var headCy = placedCy + (ARC_MIDDLE - 0.5) * hPx;
      var below = (0.5 - ARC_MIDDLE) * hPx;

      // Soft singer-coloured glow behind the head (foreground slots only)
      var glowSide = Math.round(hPx * 1.85);
      sl.glow.style.width = glowSide + 'px';
      sl.glow.style.height = glowSide + 'px';
      sl.glow.style.left = (placedFaceCx - glowSide / 2).toFixed(1) + 'px';
      sl.glow.style.top = (headCy - glowSide / 2).toFixed(1) + 'px';
      sl.glow.style.transformOrigin = '50% ' + (glowSide / 2 + below).toFixed(1) + 'px';
      paintSoftGlowCanvas(sl.glow, ev.entry.rgb);

      // Strict complete-or-none arc of stars: drawn ONLY when <= 10% would be
      // blocked by text, circular orb glass, medals or the edge, and unbroken.
      var fxDomSide = Math.round(hPx * 2 * ARC_REACH);
      var fxLeft = placedCx - fxDomSide / 2;
      var fxTop = headCy - fxDomSide / 2;
      var matte = matteCache[ev.entry.face];
      if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
      var arcRes = bakeArcIfComplete(
        ev.entry, hPx, ev.entry.singer.seed + ev.id * 0.11, matte,
        placedCx, placedCy, vw, vh, cachedObs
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

        var isBackdrop = sl.def.mode === 'backdrop';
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
          glowOp = isBackdrop ? 0 : 0.44;
          arcOp = isBackdrop ? 0 : 0.90;
          arcReveal = 1;
          phase = 'standing';
        } else {
          var inAge = t - ev.startT;
          var totalSpan = isFinite(ev.endT) ? Math.max(1, ev.endT - ev.startT) : 15;
          var u = Math.max(0, Math.min(1, inAge / totalSpan));
          var driftU = u - 0.5;
          dx = sl.def.dx * driftU;
          dy = sl.def.dy * driftU;
          scale = 0.988 + 0.024 * P.ease(0, 1, u);

          if (inAge < RISE_DUR) {
            var rise = P.ease(0, RISE_DUR, inAge);
            op = hold * rise;
            glowOp = isBackdrop ? 0 : 0.48 * P.ease(0, 1.05, inAge);
            arcReveal = rise;
            arcOp = isBackdrop ? 0 : 0.90 * P.ease(0, 0.45, inAge);
            phase = ev.isInitial ? 'opening' : 'changing-in';
          } else if (t >= ev.sinkT) {
            var outAge = t - ev.sinkT;
            var fall = 1 - P.ease(0, SINK_DUR, outAge);
            op = hold * fall;
            glowOp = isBackdrop ? 0 : 0.44 * fall;
            arcReveal = 1;
            arcOp = isBackdrop ? 0 : 0.90 * fall;
            phase = 'changing-out';
          } else {
            op = hold;
            glowOp = isBackdrop ? 0 : 0.44;
            arcReveal = 1;
            arcOp = isBackdrop ? 0 : 0.90;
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
      var myRoster = roster;
      readyAllPromise = Promise.all(preparePromises.slice()).then(function () {
        if (roster !== myRoster) return;
        buildSlotsFromDom();
        renderAt(simTime);
      });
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
          eyeY: Number((sl.placedEyeY + sl._dy).toFixed(1)),
          faceH: Number((sl.placedFaceH * sl._scale).toFixed(1)),
          brightUiOverlapPx2: Math.round(sl.placedBrightOverlap || 0),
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
        return readyAllPromise;
      },
      getLuminanceReport: function () {
        var out = {};
        var keys = Object.keys(preparedMeta);
        for (var i = 0; i < keys.length; i += 1) {
          var m = preparedMeta[keys[i]];
          out[keys[i]] = {
            beforeMean: m.beforeMean,
            afterMean: m.afterMean,
            beforeChroma: m.beforeChroma,
            afterChroma: m.afterChroma,
            gamma: m.gamma,
            lifted: m.lifted,
            peakChannel: m.peakChannel,
            eyeYNorm: m.eyeYNorm,
            faceHNorm: m.faceHNorm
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
