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

/** Reads HEADS (melt-faces.mjs) and LIPS (scripts/faces/lips.json) and maps
 * eye line, chin and mouth into each melted 580x720 portrait's normalized box
 * so runtime landmark measurement starts from exact calibrated anchors. */
function loadFaceHints(faceNames) {
  const meltSrc = readFileSync(join(here, 'melt-faces.mjs'), 'utf8')
  const lipsJson = JSON.parse(
    readFileSync(join(here, 'faces/lips.json'), 'utf8'),
  )
  const headsMatch = /const HEADS = (\{[\s\S]*?\n\})/.exec(meltSrc)
  const HEADS = headsMatch ? new Function(`return ${headsMatch[1]}`)() : {}
  const hints = {}
  for (const name of faceNames) {
    const head = HEADS[name]
    if (!head) continue
    const size = head[4] || 1
    const closer =
      (size * 0.445) / (0.75 * (head[3] - head[1]) + 0.54 * (head[3] - head[2]))
    const wide = Math.round(580 * closer)
    const tall = Math.round(720 * closer)
    const left = Math.round(head[0] * wide - 290)
    const top = Math.round(head[1] * tall - 0.24 * 720)
    const lips = (lipsJson[name] && lipsJson[name][0]) || [
      head[0],
      head[2] + 0.64 * (head[3] - head[2]),
    ]
    hints[name] = {
      eyeY: Number(((head[2] * tall - top) / 720).toFixed(4)),
      chinY: Number(((head[3] * tall - top) / 720).toFixed(4)),
      mouthX: Number(((lips[0] * wide - left) / 580).toFixed(4)),
      mouthY: Number(((lips[1] * tall - top) / 720).toFixed(4)),
    }
  }
  return hints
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
.p-morph,
.p-fx {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  will-change: opacity, transform;
}
.p-face,
.p-morph {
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
  background: rgba(14, 5, 27, 0.58);
  -webkit-filter: blur(13px);
  filter: blur(13px);
}
.lb-right .txt-soft.is-tight::before {
  background: rgba(14, 5, 27, 0.64);
  -webkit-filter: blur(11px);
  filter: blur(11px);
}
.trio-info .txt-soft::before {
  background: rgba(14, 5, 27, 0.42);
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
  var HINTS = window.__SB_FACE_HINTS || {};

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

  // Bakes a SHARP, wide-edge-melted backdrop copy ONCE at full resolution
  // (zero blur, zero downscale). Only the alpha edge melts widely into the dark
  // plum sky; tighter fade on the left side facing list names dissolves arms
  // and hands while keeping the face completely sharp and recognisable.
  function bakeBackdropOnce(srcCanvas, fm) {
    var bw = srcCanvas.width;
    var bh = srcCanvas.height;
    var bd = document.createElement('canvas');
    bd.width = bw;
    bd.height = bh;
    var bctx = bd.getContext('2d');
    if (!bctx) {
      bd.width = bd.height = 0;
      return srcCanvas.toDataURL('image/webp', 0.92);
    }
    bctx.drawImage(srcCanvas, 0, 0, bw, bh);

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
        var rxOuter = nx < 0 ? 0.32 : 0.41;
        var rad = Math.hypot(nx / rxOuter, ny / ryOuter);
        var radialMask = 1 - smoothToe(0.36, 0.96, rad);
        var leftArmFade = nx < -0.15 ? 1 - smoothToe(0.15, 0.31, -nx) : 1;
        var lowChestFade = ny > 0.14 ? 1 - smoothToe(0.14, 0.33, ny) : 1;
        var mask = radialMask * leftArmFade * lowChestFade;
        p[aIdx] = Math.round(al * mask);
      }
    }
    bctx.putImageData(bData, 0, 0);
    var out = bd.toDataURL('image/webp', 0.92);
    if (!out || out.indexOf('data:image/webp') !== 0) {
      out = bd.toDataURL('image/png');
    }
    bd.width = bd.height = 0;
    return out;
  }

  // Measures exact eye pair (left/right eye), nose, mouth, chin, cheek/jaw
  // face contour, and outer head/hair/hat silhouette ONCE per portrait for
  // aligned mesh morphing. Uses contiguous central skin tracking (excluding
  // ears, sideburns, raised arms) and sclera + iris + under-eye-skin scoring.
  function measureFaceLandmarks(d, w, h, fm, hint) {
    var eyeY = hint ? hint.eyeY : fm.eyeYNorm;
    var chinY = hint ? hint.chinY : fm.faceBottomNorm;
    var mouthX = hint ? hint.mouthX : fm.faceCxNorm;
    var mouthY = hint ? hint.mouthY : (eyeY + 0.58 * (chinY - eyeY));
    var faceH = Math.max(0.16, chinY - eyeY);

    function pixelAt(x, y) {
      var xi = Math.max(0, Math.min(w - 1, x));
      var yi = Math.max(0, Math.min(h - 1, y));
      var i = (yi * w + xi) * 4;
      return [d[i], d[i + 1], d[i + 2], d[i + 3]];
    }
    function isSkinAt(x, y) {
      var p = pixelAt(x, y);
      return isFaceSkinPixel(p[0], p[1], p[2], p[3], y / h);
    }

    function contiguousFaceSpan(yNorm, seedXNorm) {
      var y = Math.max(0, Math.min(h - 1, Math.round(yNorm * h)));
      var seedX = Math.round(seedXNorm * w);
      var startX = seedX;
      var found = false;
      for (var r = 0; r < Math.round(w * 0.14); r += 1) {
        if (isSkinAt(seedX + r, y)) { startX = seedX + r; found = true; break; }
        if (isSkinAt(seedX - r, y)) { startX = seedX - r; found = true; break; }
      }
      if (!found) return [Math.max(0.28, seedXNorm - 0.15), Math.min(0.72, seedXNorm + 0.15)];
      var maxGap = Math.round(w * 0.032);
      var leftX = startX;
      var gap = 0;
      for (var lx = startX; lx >= Math.round(w * 0.24); lx -= 1) {
        var p = pixelAt(lx, y);
        var lum = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
        var ok = p[3] >= 180 && (isFaceSkinPixel(p[0], p[1], p[2], p[3], yNorm) || (lum > 0.32 && p[0] > 70));
        if (ok) { leftX = lx; gap = 0; }
        else { gap += 1; if (gap > maxGap) break; }
      }
      var rightX = startX;
      gap = 0;
      for (var rx = startX; rx <= Math.round(w * 0.76); rx += 1) {
        var p2 = pixelAt(rx, y);
        var lum2 = (0.2126 * p2[0] + 0.7152 * p2[1] + 0.0722 * p2[2]) / 255;
        var ok2 = p2[3] >= 180 && (isFaceSkinPixel(p2[0], p2[1], p2[2], p2[3], yNorm) || (lum2 > 0.32 && p2[0] > 70));
        if (ok2) { rightX = rx; gap = 0; }
        else { gap += 1; if (gap > maxGap) break; }
      }
      return [leftX / w, rightX / w];
    }

    function robustFaceSpan(yNorm, seedX) {
      var ls = [];
      var rs = [];
      for (var dy = -6; dy <= 6; dy += 2) {
        var sp = contiguousFaceSpan(yNorm + dy / h, seedX);
        if (sp[1] - sp[0] > 0.12) { ls.push(sp[0]); rs.push(sp[1]); }
      }
      if (ls.length === 0) return [seedX - 0.15, seedX + 0.15];
      ls.sort(function (a, b) { return a - b; });
      rs.sort(function (a, b) { return a - b; });
      return [ls[Math.floor(ls.length * 0.5)], rs[Math.floor(rs.length * 0.5)]];
    }

    var cheekBelowSpan = robustFaceSpan(eyeY + 0.25 * faceH, mouthX);
    var eyeSpanRaw = robustFaceSpan(eyeY, mouthX);
    var eyeSpan = [
      Math.max(eyeSpanRaw[0], cheekBelowSpan[0] - 0.025),
      Math.min(eyeSpanRaw[1], cheekBelowSpan[1] + 0.025)
    ];
    if (eyeSpan[1] - eyeSpan[0] < 0.16) eyeSpan = eyeSpanRaw;

    var jawSpan = robustFaceSpan(mouthY, mouthX);
    var foreY = Math.max(0.24, eyeY - 0.42 * faceH);
    var foreSpan = robustFaceSpan(foreY, (eyeSpan[0] + eyeSpan[1]) * 0.5);

    var faceMidX = (eyeSpan[0] + eyeSpan[1]) * 0.5;
    var rawFaceW = Math.max(0.18, eyeSpan[1] - eyeSpan[0]);
    var maxAnatW = Math.min(0.36, faceH * 1.18);
    if (rawFaceW > maxAnatW) {
      var anchorX = mouthX * 0.55 + faceMidX * 0.45;
      eyeSpan = [
        Math.max(eyeSpan[0], anchorX - maxAnatW * 0.5),
        Math.min(eyeSpan[1], anchorX + maxAnatW * 0.5)
      ];
      faceMidX = (eyeSpan[0] + eyeSpan[1]) * 0.5;
    }
    var faceW = Math.max(0.18, Math.min(maxAnatW, eyeSpan[1] - eyeSpan[0]));
    var yaw = Math.max(-0.35, Math.min(0.35, (mouthX - faceMidX) / faceW));
    var eyeMidX = mouthX * 0.65 + faceMidX * 0.35;

    var ySearchMin = Math.max(0, Math.round((eyeY - 0.14 * faceH) * h));
    var ySearchMax = Math.min(h - 1, Math.round((eyeY + 0.14 * faceH) * h));
    var xSearchMin = Math.round((eyeSpan[0] + 0.06 * faceW) * w);
    var xSearchMax = Math.round((eyeSpan[1] - 0.06 * faceW) * w);

    function eyeScoreAt(cx, cy) {
      var cheekY1 = Math.min(h - 1, cy + Math.round(0.24 * (mouthY - eyeY) * h));
      var cheekY2 = Math.min(h - 1, cy + Math.round(0.38 * (mouthY - eyeY) * h));
      var skinBelow = 0;
      for (var sdx = -4; sdx <= 4; sdx += 2) {
        if (isSkinAt(cx + sdx, cheekY1)) skinBelow += 1;
        if (isSkinAt(cx + sdx, cheekY2)) skinBelow += 1;
      }
      if (skinBelow < 5) return 0;
      var darkCore = 0;
      for (var dy = -3; dy <= 3; dy += 1) {
        for (var dx = -4; dx <= 4; dx += 1) {
          var p = pixelAt(cx + dx, cy + dy);
          var lum = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
          if (lum < 0.28) darkCore += (0.28 - lum);
        }
      }
      var sclera = 0;
      for (var sdy = -3; sdy <= 3; sdy += 1) {
        for (var sdx2 = -10; sdx2 <= 10; sdx2 += 1) {
          var p2 = pixelAt(cx + sdx2, cy + sdy);
          var lum2 = (0.2126 * p2[0] + 0.7152 * p2[1] + 0.0722 * p2[2]) / 255;
          var sat2 = (Math.max(p2[0], p2[1], p2[2]) - Math.min(p2[0], p2[1], p2[2])) / 255;
          if (lum2 > 0.55 && sat2 < 0.22) sclera += (lum2 - 0.50);
        }
      }
      return darkCore * (0.4 + Math.min(2.5, sclera * 0.35));
    }

    var halfIod = faceW * (0.23 - 0.08 * Math.abs(yaw));
    var expLeX = eyeMidX - halfIod * (yaw > 0 ? 1.08 : 0.88);
    var expReX = eyeMidX + halfIod * (yaw < 0 ? 1.08 : 0.88);

    function findBestEye(expX, expY, minX, maxX) {
      var x0 = Math.max(xSearchMin, Math.round(minX * w));
      var x1 = Math.min(xSearchMax, Math.round(maxX * w));
      var bestX = Math.round(expX * w);
      var bestY = Math.round(expY * h);
      var bestS = -1;
      var sigmaX = Math.max(0.032, faceW * 0.13);
      var sigmaY = Math.max(0.02, faceH * 0.13);
      for (var cy = ySearchMin; cy <= ySearchMax; cy += 2) {
        for (var cx = x0; cx <= x1; cx += 2) {
          var rawS = eyeScoreAt(cx, cy);
          if (rawS <= 0) continue;
          var dxN = (cx / w - expX) / sigmaX;
          var dyN = (cy / h - expY) / sigmaY;
          var s = rawS * Math.exp(-0.5 * (dxN * dxN + dyN * dyN));
          if (s > bestS) { bestS = s; bestX = cx; bestY = cy; }
        }
      }
      return [bestX / w, bestY / h];
    }

    var le = findBestEye(expLeX, eyeY, eyeSpan[0] + 0.04 * faceW, eyeMidX - 0.06 * faceW);
    var re = findBestEye(expReX, eyeY, eyeMidX + 0.06 * faceW, eyeSpan[1] - 0.04 * faceW);
    var leX = le[0], leY = le[1], reX = re[0], reY = re[1];
    if (reX - leX < faceW * 0.28) { leX = expLeX; reX = expReX; }
    var iod = Math.max(0.07, reX - leX);

    var maxLeftCheek = leX - iod * (yaw > 0 ? 0.68 : 0.42);
    var maxRightCheek = reX + iod * (yaw < 0 ? 0.68 : 0.42);
    var cheekLX = Math.max(maxLeftCheek, Math.min(eyeSpan[0], leX - iod * 0.32));
    var cheekRX = Math.min(maxRightCheek, Math.max(eyeSpan[1], reX + iod * 0.32));
    var foreLX = Math.max(cheekLX, Math.min(foreSpan[0], leX - iod * 0.24));
    var foreRX = Math.min(cheekRX, Math.max(foreSpan[1], reX + iod * 0.24));
    var jawLX = Math.max(cheekLX + 0.005, Math.min(jawSpan[0], mouthX - iod * 0.62));
    var jawRX = Math.min(cheekRX - 0.005, Math.max(jawSpan[1], mouthX + iod * 0.62));

    var eyeLineY = 0.5 * (leY + reY);
    var noseX = mouthX * 0.82 + (0.5 * (leX + reX)) * 0.18;
    var noseY = eyeLineY + 0.50 * (mouthY - eyeLineY);
    var chinX = mouthX * 0.68 + ((jawLX + jawRX) * 0.5) * 0.32;
    var mouthHalfW = iod * 0.44;
    var eyeSlope = Math.max(-0.22, Math.min(0.22, (reY - leY) / Math.max(0.06, reX - leX)));

    function outerHeadSpanAt(yNorm) {
      var cy = Math.max(0, Math.min(h - 1, Math.round(yNorm * h)));
      var seedX = Math.round(faceMidX * w);
      var maxGap = Math.round(w * 0.055);
      var minX = seedX, maxX = seedX, gap = 0;
      for (var lx = seedX; lx >= 0; lx -= 1) {
        var p = pixelAt(lx, cy);
        if ((p[3] / 255) * ((0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255) > 0.055) { minX = lx; gap = 0; }
        else { gap += 1; if (gap > maxGap && lx < cheekLX * w) break; }
      }
      gap = 0;
      for (var rx = seedX; rx < w; rx += 1) {
        var p2 = pixelAt(rx, cy);
        if ((p2[3] / 255) * ((0.2126 * p2[0] + 0.7152 * p2[1] + 0.0722 * p2[2]) / 255) > 0.055) { maxX = rx; gap = 0; }
        else { gap += 1; if (gap > maxGap && rx > cheekRX * w) break; }
      }
      return [
        Math.max(0.08, Math.min(cheekLX - 0.04, minX / w)),
        Math.min(0.92, Math.max(cheekRX + 0.04, maxX / w))
      ];
    }

    var headTopY = 0.22;
    for (var ty = Math.round(h * 0.08); ty < Math.round(h * 0.40); ty += 1) {
      var cnt = 0;
      for (var tx = Math.round(cheekLX * w); tx <= Math.round(cheekRX * w); tx += 2) {
        var pt = pixelAt(tx, ty);
        if (pt[3] > 140 && (0.2126 * pt[0] + 0.7152 * pt[1] + 0.0722 * pt[2]) / 255 > 0.10) cnt += 1;
      }
      if (cnt > 10) { headTopY = ty / h; break; }
    }
    headTopY = Math.min(headTopY, foreY - 0.06);

    var hairMidY = (headTopY + eyeLineY) * 0.5;
    var hairSpan = outerHeadSpanAt(hairMidY);
    var outerEyeSpan = outerHeadSpanAt(eyeLineY);
    var outerJawSpan = outerHeadSpanAt(mouthY);
    var neckY = Math.min(0.86, chinY + 0.12);
    var neckSpan = outerHeadSpanAt(neckY);

    return {
      eyeY: Number(eyeLineY.toFixed(4)),
      eyeMidX: Number((0.5 * (leX + reX)).toFixed(4)),
      chinY: Number(chinY.toFixed(4)),
      faceH: Number((chinY - eyeLineY).toFixed(4)),
      faceCx: Number(faceMidX.toFixed(4)),
      faceW: Number(faceW.toFixed(4)),
      yaw: Number(yaw.toFixed(3)),
      leX: Number(leX.toFixed(4)), leY: Number(leY.toFixed(4)),
      reX: Number(reX.toFixed(4)), reY: Number(reY.toFixed(4)),
      mouthX: Number(mouthX.toFixed(4)), mouthY: Number(mouthY.toFixed(4)),
      pts: [
        [leX, leY],
        [reX, reY],
        [(leX + reX) * 0.5, eyeLineY],
        [noseX, noseY],
        [mouthX - mouthHalfW, mouthY - eyeSlope * mouthHalfW],
        [mouthX, mouthY],
        [mouthX + mouthHalfW, mouthY + eyeSlope * mouthHalfW],
        [chinX, chinY],
        [foreLX, foreY],
        [(foreLX + foreRX) * 0.5, foreY],
        [foreRX, foreY],
        [cheekLX, leY],
        [cheekRX, reY],
        [jawLX, mouthY],
        [jawRX, mouthY],
        [(hairSpan[0] + hairSpan[1]) * 0.5, headTopY],
        [hairSpan[0], hairMidY],
        [hairSpan[1], hairMidY],
        [outerEyeSpan[0], eyeLineY],
        [outerEyeSpan[1], eyeLineY],
        [outerJawSpan[0], mouthY],
        [outerJawSpan[1], mouthY],
        [neckSpan[0], neckY],
        [neckSpan[1], neckY],
        [0, 0], [0.5, 0], [1, 0],
        [0, 0.5], [1, 0.5],
        [0, 1], [0.5, 1], [1, 1]
      ]
    };
  }

  function preparePortraitOnce(rawImg, faceName) {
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
        bdCenterX: 0.5,
        bdCenterY: 0.45,
        landmarks: null,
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
        bdCenterX: 0.5,
        bdCenterY: 0.45,
        landmarks: null,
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

    var gRatio = fm.meanG / Math.max(1, fm.meanR);
    var isOliveMurky = gRatio >= 0.82 && fm.meanB < fm.meanG * 0.88 && fm.meanR - fm.meanG < 28;
    var needsLift = beforeMean < TARGET_SKIN_MEAN - 0.015;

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
          if (estMean < TARGET_SKIN_MEAN) hiG = midG;
          else loG = midG;
        }
        gamma = (loG + hiG) * 0.5;
      } else {
        gamma = 0.86;
      }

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
    var landmarks = measureFaceLandmarks(d, w, h, fm, faceName ? HINTS[faceName] : null);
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
      bdCenterX: fm.faceCxNorm,
      bdCenterY: fm.faceTopNorm + fm.faceHNorm * 0.52,
      landmarks: landmarks,
      rowSpan: rowSpan
    };
  }

  // ── Round 12 Portrait Transition Engine (WebGL: Wet Paint + Travelling Patches,
  //    plus aligned slow blend for reduced-motion & Canvas 2D wipe fallback) ──
  // Live mode uses Wet Paint ('wet'): exact divergence-free streamfunction curl
  // with RK2 advection, 12-tap Vogel golden-angle trilinear-mipmapped oil filter,
  // and a balanced spot-by-spot organic noise switch front strictly inside the
  // dissolved middle zone. Never shows two faces at once; brightness stays within
  // ~1% of the smooth curve between the two portraits.
  // Travelling Patches ('patches', 8,000 soft brush patches, 16-bucket sliced
  // prep <= 8 ms/slice) lives in the same WebGL context (lazy-allocated only
  // when requested) so both ways share one frame.
  var MORPH_W = 290;
  var MORPH_H = 360;
  var POT_SIZE = 512;

  function smootherstep(a, b, x) {
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  function smoothstep(a, b, x) {
    var t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function curlFlowCpu(px, py, seed) {
    var bx = px * (1 - px);
    var by = py * (1 - py);
    var win = 16 * bx * by;
    var wx = 16 * (1 - 2 * px) * by;
    var wy = 16 * bx * (1 - 2 * py);
    var a1 = px * 5.2 + py * 2.4 + seed * 1.7;
    var a2 = px * 3.9 - py * 6.5 + seed * 2.9;
    var a3 = px * 8.1 + py * 7.3 - seed * 2.1;
    var s1 = Math.sin(a1), c1 = Math.cos(a1);
    var s2 = Math.sin(a2), c2 = Math.cos(a2);
    var s3 = Math.sin(a3), c3 = Math.cos(a3);
    var F = 0.52 * s1 + 0.32 * c2 + 0.16 * s3;
    var Fx = 2.704 * c1 - 1.248 * s2 + 1.296 * c3;
    var Fy = 1.248 * c1 + 2.080 * s2 + 1.168 * c3;
    return [(wy * F + win * Fy) * 0.19, -(wx * F + win * Fx) * 0.19];
  }

  function advectCpu(u, v, amt, seed) {
    var px = u, py = v;
    var dt = amt * 0.5;
    for (var s = 0; s < 2; s += 1) {
      var v1 = curlFlowCpu(px, py, seed);
      var v2 = curlFlowCpu(px + v1[0] * 0.5 * dt, py + v1[1] * 0.5 * dt, seed);
      px += v2[0] * dt;
      py += v2[1] * dt;
    }
    return [Math.max(0, Math.min(0.999, px)), Math.max(0, Math.min(0.999, py))];
  }

  function organicFrontWave(u, v, seed) {
    var w1 = Math.sin(u * 6.8 + v * 2.9 + seed * 1.7);
    var w2 = Math.cos(u * 3.7 - v * 7.4 + seed * 2.9);
    var w3 = Math.sin(u * 10.6 + v * 8.8 - seed * 2.1);
    return 0.44 * w1 + 0.34 * w2 + 0.22 * w3;
  }

  // Pure-JS 24x24 advected center-of-light solver for Wet Paint's organic noise
  // front (~0.12 ms CPU, zero GPU readbacks/stalls): keeps u=0.50 within ~1-2%.
  var biasTinyA = document.createElement('canvas');
  var biasTinyB = document.createElement('canvas');
  biasTinyA.width = biasTinyA.height = 24;
  biasTinyB.width = biasTinyB.height = 24;
  var biasCtxA = biasTinyA.getContext('2d');
  var biasCtxB = biasTinyB.getContext('2d');

  function computeFrontBiasCpu(potCanvasA, potCanvasB, seed) {
    if (!biasCtxA || !biasCtxB) return 0.0;
    var N = 24;
    biasCtxA.fillStyle = '#0e051b';
    biasCtxA.fillRect(0, 0, N, N);
    biasCtxA.drawImage(potCanvasA, 0, 0, N, N);
    biasCtxB.fillStyle = '#0e051b';
    biasCtxB.fillRect(0, 0, N, N);
    biasCtxB.drawImage(potCanvasB, 0, 0, N, N);
    var dA = biasCtxA.getImageData(0, 0, N, N).data;
    var dB = biasCtxB.getImageData(0, 0, N, N).data;
    var count = N * N;
    var rawA = new Float32Array(count);
    var rawB = new Float32Array(count);
    var lumA = new Float32Array(count);
    var lumB = new Float32Array(count);
    var basePos = new Float32Array(count);
    var sumA = 0, sumB = 0;
    for (var i0 = 0; i0 < count; i0 += 1) {
      var o0 = i0 * 4;
      rawA[i0] = 0.2126 * dA[o0] + 0.7152 * dA[o0 + 1] + 0.0722 * dA[o0 + 2];
      rawB[i0] = 0.2126 * dB[o0] + 0.7152 * dB[o0 + 1] + 0.0722 * dB[o0 + 2];
      sumA += rawA[i0];
      sumB += rawB[i0];
    }
    var meanA = sumA / count;
    var meanB = sumB / count;
    if (Math.abs(meanB - meanA) < 2.0) return 0.0;
    for (var y = 0; y < N; y += 1) {
      var v = (y + 0.5) / N;
      for (var x = 0; x < N; x += 1) {
        var u = (x + 0.5) / N;
        var idx = y * N + x;
        var pA = advectCpu(u, v, 0.13, seed);
        var pB = advectCpu(u, v, -0.13, seed);
        var ia = Math.floor(pA[1] * N) * N + Math.floor(pA[0] * N);
        var ib = Math.floor(pB[1] * N) * N + Math.floor(pB[0] * N);
        lumA[idx] = rawA[ia];
        lumB[idx] = rawB[ib];
        var diag = (u - 0.5) * 0.65 + (v - 0.5) * 0.35;
        var org = organicFrontWave(u, v, seed);
        basePos[idx] = 0.50 + 0.34 * org + 0.46 * diag;
      }
    }
    var target = 0.5 * (meanA + meanB);
    var lo = -0.32, hi = 0.32;
    for (var it = 0; it < 7; it += 1) {
      var mid = 0.5 * (lo + hi);
      var s = 0;
      for (var k = 0; k < count; k += 1) {
        var fp = Math.max(0, Math.min(1, basePos[k] + mid));
        var tSw = 0.32 + 0.36 * fp;
        var sw = smoothstep(tSw - 0.055, tSw + 0.055, 0.5);
        s += lumA[k] + (lumB[k] - lumA[k]) * sw;
      }
      var avg = s / count;
      if ((meanA > meanB) ? (avg < target) : (avg > target)) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  // Sliced preparation for Travelling Patches (8,000 soft paint patches, 16-bucket
  // luminance + chroma + spatial matching, every slice <= 8 ms).
  function samplePaintPatchesSliced(srcCanvas, targetCount, sliceTimes) {
    var w = srcCanvas.width, h = srcCanvas.height;
    var d = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    var raw = [];
    var seed = 1337;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    for (var band = 0; band < 2; band += 1) {
      var t0 = performance.now();
      var y0 = band === 0 ? 1 : Math.floor(h * 0.5);
      var y1 = band === 0 ? Math.floor(h * 0.5) : h - 1;
      for (var y = y0; y < y1; y += 2) {
        for (var x = 1; x < w - 1; x += 2) {
          var jx = Math.max(0, Math.min(w - 1, Math.round(x + (rnd() - 0.5) * 1.4)));
          var jy = Math.max(0, Math.min(h - 1, Math.round(y + (rnd() - 0.5) * 1.4)));
          var i = (jy * w + jx) * 4;
          var a = d[i + 3] / 255;
          if (a < 0.05) continue;
          var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
          var lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (a * lum < 0.008) continue;
          raw.push({
            x: (jx + (rnd() - 0.5) * 0.7) / w,
            y: (jy + (rnd() - 0.5) * 0.7) / h,
            r: r, g: g, b: b, a: a, lum: lum, cr: r - g, cb: b - g
          });
        }
      }
      sliceTimes.push(performance.now() - t0);
    }
    var tPick = performance.now();
    var out = new Array(targetCount);
    if (raw.length === 0) {
      for (var k0 = 0; k0 < targetCount; k0 += 1) {
        out[k0] = { x: 0.5, y: 0.5, r: 0, g: 0, b: 0, a: 0, lum: 0, cr: 0, cb: 0 };
      }
    } else {
      var step = raw.length / targetCount;
      for (var k = 0; k < targetCount; k += 1) {
        out[k] = raw[Math.min(raw.length - 1, Math.floor((k + rnd() * 0.85) * step))];
      }
    }
    sliceTimes.push(performance.now() - tPick);
    return out;
  }

  function bucketSortPatchesSliced(arr, sliceTimes) {
    var tBin = performance.now();
    var bins = [];
    for (var b = 0; b < 16; b += 1) bins.push([]);
    for (var i = 0; i < arr.length; i += 1) {
      bins[Math.max(0, Math.min(15, Math.floor(arr[i].lum * 16)))].push(arr[i]);
    }
    sliceTimes.push(performance.now() - tBin);
    var out = [];
    for (var grp = 0; grp < 8; grp += 1) {
      var ts = performance.now();
      for (var b2 = grp * 2; b2 < (grp + 1) * 2; b2 += 1) {
        var list = bins[b2];
        list.sort(function (u, v) { return (u.cr * 1.4 - u.cb) - (v.cr * 1.4 - v.cb); });
        var cSize = Math.max(1, Math.floor(list.length / 4));
        for (var c = 0; c < 4; c += 1) {
          var cs = c * cSize;
          var ce = c === 3 ? list.length : Math.min(list.length, (c + 1) * cSize);
          var chunk = list.slice(cs, ce);
          chunk.sort(function (u, v) { return (u.y * 1.2 + u.x * 0.8) - (v.y * 1.2 + v.x * 0.8); });
          for (var j = 0; j < chunk.length; j += 1) out.push(chunk[j]);
        }
      }
      sliceTimes.push(performance.now() - ts);
    }
    return out;
  }

  function preparePatchesSliced(cvA, cvB, targetCount) {
    var sliceTimes = [];
    var pA = bucketSortPatchesSliced(samplePaintPatchesSliced(cvA, targetCount, sliceTimes), sliceTimes);
    var pB = bucketSortPatchesSliced(samplePaintPatchesSliced(cvB, targetCount, sliceTimes), sliceTimes);
    var tPack = performance.now();
    var n = Math.min(pA.length, pB.length);
    var posAB = new Float32Array(n * 4);
    var colA = new Float32Array(n * 4);
    var colB = new Float32Array(n * 4);
    var meta = new Float32Array(n * 2);
    for (var i = 0; i < n; i += 1) {
      var a = pA[i], b = pB[i];
      posAB[i * 4] = a.x; posAB[i * 4 + 1] = a.y;
      posAB[i * 4 + 2] = b.x; posAB[i * 4 + 3] = b.y;
      colA[i * 4] = a.r; colA[i * 4 + 1] = a.g; colA[i * 4 + 2] = a.b; colA[i * 4 + 3] = a.a;
      colB[i * 4] = b.r; colB[i * 4 + 1] = b.g; colB[i * 4 + 2] = b.b; colB[i * 4 + 3] = b.a;
      meta[i * 2] = Math.sin(a.x * 6.5 + a.y * 5.2) * 0.5 + 0.5;
      meta[i * 2 + 1] = Math.cos(a.x * 5.1 - a.y * 7.3);
    }
    sliceTimes.push(performance.now() - tPack);
    return {
      count: n, posAB: posAB, colA: colA, colB: colB, meta: meta,
      maxSliceMs: Number(Math.max.apply(null, sliceTimes).toFixed(2)),
      totalPrepMs: Number(sliceTimes.reduce(function (s, v) { return s + v; }, 0).toFixed(2))
    };
  }

  // Shared temporary POT upload canvases (reused across slots, sized to 0 after upload)
  var sharedPotA = document.createElement('canvas');
  var sharedPotB = document.createElement('canvas');

  function createWebGLTransitioner(w, h) {
    var cv = document.createElement('canvas');
    cv.className = 'p-morph';
    cv.width = w;
    cv.height = h;
    var gl = null;
    try {
      gl = cv.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        preserveDrawingBuffer: true
      }) || cv.getContext('experimental-webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        preserveDrawingBuffer: true
      });
    } catch (e) {
      gl = null;
    }
    if (!gl) return null;

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }
    function linkProg(vsSrc, fsSrc) {
      var vs = compile(gl.VERTEX_SHADER, vsSrc);
      var fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      var p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      return p;
    }

    var quadVs = [
      'attribute vec2 aQuad;',
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = aQuad;',
      '  gl_Position = vec4(aQuad.x * 2.0 - 1.0, 1.0 - aQuad.y * 2.0, 0.0, 1.0);',
      '}'
    ].join('\\n');

    var wetFs = [
      'precision mediump float;',
      'uniform sampler2D uTexA;',
      'uniform sampler2D uTexB;',
      'uniform float uTime;',
      'uniform float uSeed;',
      'uniform float uFrontBias;',
      'uniform float uMode;',
      'uniform float uIsBackdrop;',
      'uniform vec4 uRectA;',
      'uniform vec4 uRectB;',
      'uniform vec2 uBdCenterA;',
      'uniform vec2 uBdCenterB;',
      'varying vec2 vUv;',
      '',
      'float bdMaskRect(vec2 uv, vec4 rect, vec2 center) {',
      '  vec2 p = (uv - rect.xy) / max(rect.zw, vec2(0.001));',
      '  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0) return 0.0;',
      '  vec2 d = p - center;',
      '  float rx = d.x < 0.0 ? 0.32 : 0.41;',
      '  float ry = d.y < 0.0 ? 0.44 : 0.34;',
      '  float rad = length(vec2(d.x / rx, d.y / ry));',
      '  float radial = 1.0 - smoothstep(0.36, 0.96, rad);',
      '  float leftFade = d.x < -0.15 ? 1.0 - smoothstep(0.15, 0.31, -d.x) : 1.0;',
      '  float lowFade = d.y > 0.14 ? 1.0 - smoothstep(0.14, 0.33, d.y) : 1.0;',
      '  return radial * leftFade * lowFade;',
      '}',
      '// Closed-form divergence-free streamfunction curl: 30x faster than',
      '// finite-difference fbm, mediump-safe on 2022 TVs, exact zero at edges!',
      'vec2 curlFlow(vec2 p) {',
      '  float bx = p.x * (1.0 - p.x);',
      '  float by = p.y * (1.0 - p.y);',
      '  float win = 16.0 * bx * by;',
      '  float wx = 16.0 * (1.0 - 2.0 * p.x) * by;',
      '  float wy = 16.0 * bx * (1.0 - 2.0 * p.y);',
      '  float a1 = p.x * 5.2 + p.y * 2.4 + uSeed * 1.7;',
      '  float a2 = p.x * 3.9 - p.y * 6.5 + uSeed * 2.9;',
      '  float a3 = p.x * 8.1 + p.y * 7.3 - uSeed * 2.1;',
      '  float s1 = sin(a1), c1 = cos(a1);',
      '  float s2 = sin(a2), c2 = cos(a2);',
      '  float s3 = sin(a3), c3 = cos(a3);',
      '  float F = 0.52 * s1 + 0.32 * c2 + 0.16 * s3;',
      '  float Fx = 2.704 * c1 - 1.248 * s2 + 1.296 * c3;',
      '  float Fy = 1.248 * c1 + 2.080 * s2 + 1.168 * c3;',
      '  float psiX = wx * F + win * Fx;',
      '  float psiY = wy * F + win * Fy;',
      '  return vec2(psiY, -psiX) * 0.19;',
      '}',
      'vec2 advect(vec2 uv, float amt) {',
      '  vec2 p = uv;',
      '  float dt = amt * 0.5;',
      '  vec2 v1 = curlFlow(p);',
      '  p += curlFlow(p + v1 * (0.5 * dt)) * dt;',
      '  v1 = curlFlow(p);',
      '  p += curlFlow(p + v1 * (0.5 * dt)) * dt;',
      '  return p;',
      '}',
      'vec4 sampleWet(sampler2D tex, vec2 uv, float flowAmt, float soften, float dirSign) {',
      '  vec2 p = advect(uv, flowAmt * dirSign);',
      '  if (soften < 0.002) {',
      '    return texture2D(tex, clamp(p, 0.0, 1.0));',
      '  }',
      '  vec2 fv = curlFlow(p);',
      '  vec2 stretch = fv / sqrt(dot(fv, fv) + 0.45);',
      '  float rIso = soften * 0.056;',
      '  float rAniso = soften * 0.022;',
      '  float lod = soften * 3.1;',
      '  vec4 sum = vec4(0.0);',
      '  float wSum = 0.0;',
      '  for (int i = 0; i < 8; i++) {',
      '    float fi = float(i) + 0.5;',
      '    float rad = sqrt(fi / 8.0);',
      '    float ang = fi * 2.3999632;',
      '    vec2 dir = vec2(cos(ang), sin(ang));',
      '    vec2 off = dir * (rad * rIso) + stretch * (dot(dir, stretch) * rad * rAniso);',
      '    vec2 sp = p + off;',
      '    float w = exp(-1.75 * rad * rad);',
      '    float inB = step(0.0, sp.x) * step(sp.x, 1.0) * step(0.0, sp.y) * step(sp.y, 1.0);',
      '    wSum += w;',
      '    sum += texture2D(tex, clamp(sp, 0.002, 0.998), lod) * (w * inB);',
      '  }',
      '  return sum / max(wSum, 1e-4);',
      '}',
      'void main() {',
      '  float t = clamp(uTime, 0.0, 1.0);',
      '  if (uMode > 0.5) {',
      '    vec4 bA = texture2D(uTexA, vUv);',
      '    vec4 bB = texture2D(uTexB, vUv);',
      '    if (uIsBackdrop > 0.5) {',
      '      bA *= bdMaskRect(vUv, uRectA, uBdCenterA);',
      '      bB *= bdMaskRect(vUv, uRectB, uBdCenterB);',
      '    }',
      '    gl_FragColor = mix(bA, bB, smoothstep(0.0, 1.0, t));',
      '    return;',
      '  }',
      '  float e = t * t * (3.0 - 2.0 * t);',
      '  float softA = smoothstep(0.03, 0.37, e);',
      '  float softB = 1.0 - smoothstep(0.63, 0.97, e);',
      '  float flowA = pow(smoothstep(0.14, 0.48, e), 1.45) * 0.13;',
      '  float flowB = pow(1.0 - smoothstep(0.52, 0.86, e), 1.45) * 0.13;',
      '  float mA = uIsBackdrop > 0.5 ? bdMaskRect(vUv, uRectA, uBdCenterA) : 1.0;',
      '  float mB = uIsBackdrop > 0.5 ? bdMaskRect(vUv, uRectB, uBdCenterB) : 1.0;',
      '  if (e <= 0.25) {',
      '    gl_FragColor = sampleWet(uTexA, vUv, flowA, softA, 1.0) * mA;',
      '    return;',
      '  }',
      '  if (e >= 0.75) {',
      '    gl_FragColor = sampleWet(uTexB, vUv, flowB, softB, -1.0) * mB;',
      '    return;',
      '  }',
      '  float diag = (vUv.x - 0.5) * 0.65 + (vUv.y - 0.5) * 0.35;',
      '  float org = 0.44 * sin(vUv.x * 6.8 + vUv.y * 2.9 + uSeed * 1.7)',
      '            + 0.34 * cos(vUv.x * 3.7 - vUv.y * 7.4 + uSeed * 2.9)',
      '            + 0.22 * sin(vUv.x * 10.6 + vUv.y * 8.8 - uSeed * 2.1);',
      '  float frontPos = clamp(0.50 + uFrontBias + 0.34 * org + 0.46 * diag, 0.0, 1.0);',
      '  float tSwitch = 0.32 + 0.36 * frontPos;',
      '  float sw = smoothstep(tSwitch - 0.055, tSwitch + 0.055, e);',
      '  vec4 pa = sampleWet(uTexA, vUv, flowA, softA, 1.0) * mA;',
      '  vec4 pb = sampleWet(uTexB, vUv, flowB, softB, -1.0) * mB;',
      '  gl_FragColor = mix(pa, pb, sw);',
      '}'
    ].join('\\n');

    var wetProg = linkProg(quadVs, wetFs);
    if (!wetProg) return null;

    var bQuad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bQuad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);

    var wLocs = {
      quad: gl.getAttribLocation(wetProg, 'aQuad'),
      texA: gl.getUniformLocation(wetProg, 'uTexA'),
      texB: gl.getUniformLocation(wetProg, 'uTexB'),
      time: gl.getUniformLocation(wetProg, 'uTime'),
      seed: gl.getUniformLocation(wetProg, 'uSeed'),
      bias: gl.getUniformLocation(wetProg, 'uFrontBias'),
      mode: gl.getUniformLocation(wetProg, 'uMode'),
      isBd: gl.getUniformLocation(wetProg, 'uIsBackdrop'),
      rectA: gl.getUniformLocation(wetProg, 'uRectA'),
      rectB: gl.getUniformLocation(wetProg, 'uRectB'),
      bdA: gl.getUniformLocation(wetProg, 'uBdCenterA'),
      bdB: gl.getUniformLocation(wetProg, 'uBdCenterB')
    };

    var texA = gl.createTexture();
    var texB = gl.createTexture();
    var curMode = 'wet';
    var curSeed = 1.7;
    var curBias = 0.0;
    var curIsBackdrop = false;
    var curRectA = [0, 0, 1, 1];
    var curRectB = [0, 0, 1, 1];
    var curBdA = [0.5, 0.45];
    var curBdB = [0.5, 0.45];

    // Lazy Travelling Patches resources inside the same WebGL frame (0 MB during live wet playback)
    var patchState = null;

    function ensurePatchesResources() {
      if (patchState) return patchState;
      var p1Vs = [
        'attribute vec4 aPosAB;',
        'attribute vec4 aColA;',
        'attribute vec4 aColB;',
        'attribute vec2 aMeta;',
        'uniform float uTime;',
        'varying vec4 vCol;',
        'float sm(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t*t*(3.0 - 2.0*t); }',
        'void main() {',
        '  vec2 pA = aPosAB.xy, pB = aPosAB.zw;',
        '  float delay = (aMeta.x - 0.5) * 0.08;',
        '  float t = sm(0.08 + delay, 0.92 + delay, uTime);',
        '  float mid = sin(3.14159265 * t);',
        '  vec2 diff = pB - pA;',
        '  vec2 perp = vec2(-diff.y, diff.x);',
        '  vec2 base = mix(pA, pB, t);',
        '  float swirlAng = 6.28318 * (base.y * 1.15 + base.x * 0.85) + aMeta.y * 0.5;',
        '  vec2 curl = vec2(cos(swirlAng), sin(swirlAng)) * 0.044 * mid;',
        '  vec2 bow = perp * (0.14 * aMeta.y) * mid;',
        '  vec2 pos = base + bow + curl;',
        '  float cmix = sm(0.24, 0.76, t);',
        '  vCol = mix(aColA, aColB, cmix);',
        '  gl_Position = vec4(pos.x * 2.0 - 1.0, 1.0 - pos.y * 2.0, 0.0, 1.0);',
        '  gl_PointSize = mix(13.5, 21.5, mid);',
        '}'
      ].join('\\n');
      var p1Fs = [
        'precision mediump float;',
        'varying vec4 vCol;',
        'void main() {',
        '  vec2 d = gl_PointCoord * 2.0 - 1.0;',
        '  float r2 = dot(d, d);',
        '  if (r2 > 1.0) discard;',
        '  float soft = (1.0 - r2) * (1.0 - r2);',
        '  float w = soft * vCol.a * 0.032;',
        '  gl_FragColor = vec4(vCol.rgb * w, w);',
        '}'
      ].join('\\n');
      var p2Fs = [
        'precision mediump float;',
        'uniform sampler2D uCloud;',
        'uniform sampler2D uTexA;',
        'uniform sampler2D uTexB;',
        'uniform float uTime;',
        'uniform float uGain;',
        'varying vec2 vUv;',
        'float sm(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t*t*(3.0 - 2.0*t); }',
        'void main() {',
        '  vec4 acc = texture2D(uCloud, vec2(vUv.x, 1.0 - vUv.y));',
        '  vec3 cloudRgb = acc.a > 0.0015 ? (acc.rgb / acc.a) : vec3(0.0);',
        '  float cloudA = clamp(1.0 - exp(-acc.a * 13.5), 0.0, 1.0);',
        '  cloudRgb = clamp(cloudRgb * uGain, 0.0, 1.0);',
        '  vec4 cloud = vec4(cloudRgb * cloudA, cloudA);',
        '  if (uTime < 0.24) {',
        '    vec4 pa = texture2D(uTexA, vUv);',
        '    gl_FragColor = mix(pa, cloud, sm(0.05, 0.24, uTime));',
        '    return;',
        '  }',
        '  if (uTime > 0.76) {',
        '    vec4 pb = texture2D(uTexB, vUv);',
        '    gl_FragColor = mix(cloud, pb, sm(0.76, 0.95, uTime));',
        '    return;',
        '  }',
        '  gl_FragColor = cloud;',
        '}'
      ].join('\\n');
      var prog1 = linkProg(p1Vs, p1Fs);
      var prog2 = linkProg(quadVs, p2Fs);
      var fboTex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, fboTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      patchState = {
        prog1: prog1, prog2: prog2, fbo: fbo, fboTex: fboTex,
        bPosAB: gl.createBuffer(), bColA: gl.createBuffer(), bColB: gl.createBuffer(), bMeta: gl.createBuffer(),
        count: 0, gainLut: [1, 1, 1, 1, 1, 1, 1, 1, 1]
      };
      return patchState;
    }

    function uploadPotTex(tex, unit, potCanvas) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, potCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    function drawPatchesInternal(u, gain) {
      var ps = patchState;
      gl.bindFramebuffer(gl.FRAMEBUFFER, ps.fbo);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(ps.prog1);
      gl.uniform1f(gl.getUniformLocation(ps.prog1, 'uTime'), u);
      function bindA(buf, name, sz) {
        var loc = gl.getAttribLocation(ps.prog1, name);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, 0, 0);
      }
      bindA(ps.bPosAB, 'aPosAB', 4);
      bindA(ps.bColA, 'aColA', 4);
      bindA(ps.bColB, 'aColB', 4);
      bindA(ps.bMeta, 'aMeta', 2);
      gl.drawArrays(gl.POINTS, 0, ps.count);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(ps.prog2);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texA);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texB);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, ps.fboTex);
      gl.uniform1i(gl.getUniformLocation(ps.prog2, 'uCloud'), 2);
      gl.uniform1i(gl.getUniformLocation(ps.prog2, 'uTexA'), 0);
      gl.uniform1i(gl.getUniformLocation(ps.prog2, 'uTexB'), 1);
      gl.uniform1f(gl.getUniformLocation(ps.prog2, 'uTime'), u);
      gl.uniform1f(gl.getUniformLocation(ps.prog2, 'uGain'), gain);
      var qLoc = gl.getAttribLocation(ps.prog2, 'aQuad');
      gl.bindBuffer(gl.ARRAY_BUFFER, bQuad);
      gl.enableVertexAttribArray(qLoc);
      gl.vertexAttribPointer(qLoc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function drawWetInternal(u) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(wetProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texA);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texB);
      gl.uniform1i(wLocs.texA, 0);
      gl.uniform1i(wLocs.texB, 1);
      gl.uniform1f(wLocs.time, u);
      gl.uniform1f(wLocs.seed, curSeed);
      gl.uniform1f(wLocs.bias, curBias);
      gl.uniform1f(wLocs.mode, curMode === 'blend' ? 1.0 : 0.0);
      gl.uniform1f(wLocs.isBd, curIsBackdrop ? 1.0 : 0.0);
      gl.uniform4f(wLocs.rectA, curRectA[0], curRectA[1], curRectA[2], curRectA[3]);
      gl.uniform4f(wLocs.rectB, curRectB[0], curRectB[1], curRectB[2], curRectB[3]);
      gl.uniform2f(wLocs.bdA, curBdA[0], curBdA[1]);
      gl.uniform2f(wLocs.bdB, curBdB[0], curBdB[1]);
      gl.bindBuffer(gl.ARRAY_BUFFER, bQuad);
      gl.enableVertexAttribArray(wLocs.quad);
      gl.vertexAttribPointer(wLocs.quad, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    return {
      kind: 'webgl',
      canvas: cv,
      bindPair: function (imgA, imgB, boxA, boxB, unionBox, modeName, isBackdrop, metaA, metaB, seed, patchOpt) {
        curMode = modeName || 'wet';
        curSeed = seed || 1.7;
        curIsBackdrop = !!isBackdrop;
        curBdA = metaA ? [metaA.bdCenterX, metaA.bdCenterY] : [0.5, 0.45];
        curBdB = metaB ? [metaB.bdCenterX, metaB.bdCenterY] : [0.5, 0.45];
        var uw = Math.max(1, unionBox.w);
        var uh = Math.max(1, unionBox.h);
        curRectA = [(boxA.left - unionBox.left) / uw, (boxA.top - unionBox.top) / uh, boxA.w / uw, boxA.h / uh];
        curRectB = [(boxB.left - unionBox.left) / uw, (boxB.top - unionBox.top) / uh, boxB.w / uw, boxB.h / uh];

        sharedPotA.width = sharedPotA.height = POT_SIZE;
        sharedPotB.width = sharedPotB.height = POT_SIZE;
        var ctxA = sharedPotA.getContext('2d');
        var ctxB = sharedPotB.getContext('2d');
        ctxA.clearRect(0, 0, POT_SIZE, POT_SIZE);
        ctxA.drawImage(imgA, curRectA[0] * POT_SIZE, curRectA[1] * POT_SIZE, curRectA[2] * POT_SIZE, curRectA[3] * POT_SIZE);
        ctxB.clearRect(0, 0, POT_SIZE, POT_SIZE);
        ctxB.drawImage(imgB, curRectB[0] * POT_SIZE, curRectB[1] * POT_SIZE, curRectB[2] * POT_SIZE, curRectB[3] * POT_SIZE);

        uploadPotTex(texA, 0, sharedPotA);
        uploadPotTex(texB, 1, sharedPotB);

        if (curMode === 'wet') {
          curBias = computeFrontBiasCpu(sharedPotA, sharedPotB, curSeed);
        } else if (curMode === 'patches' && patchOpt) {
          var ps = ensurePatchesResources();
          ps.count = patchOpt.data.count;
          gl.bindBuffer(gl.ARRAY_BUFFER, ps.bPosAB); gl.bufferData(gl.ARRAY_BUFFER, patchOpt.data.posAB, gl.STATIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, ps.bColA); gl.bufferData(gl.ARRAY_BUFFER, patchOpt.data.colA, gl.STATIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, ps.bColB); gl.bufferData(gl.ARRAY_BUFFER, patchOpt.data.colB, gl.STATIC_DRAW);
          gl.bindBuffer(gl.ARRAY_BUFFER, ps.bMeta); gl.bufferData(gl.ARRAY_BUFFER, patchOpt.data.meta, gl.STATIC_DRAW);
          ps.gainLut = patchOpt.gainLut || [1, 1, 1, 1, 1, 1, 1, 1, 1];
          if (patchOpt.calibrateFn) {
            ps.gainLut = patchOpt.calibrateFn(drawPatchesInternal, cv);
          }
        }
        // Release shared temporary upload buffers immediately to keep decoded memory low
        sharedPotA.width = sharedPotA.height = 0;
        sharedPotB.width = sharedPotB.height = 0;
      },
      draw: function (u) {
        if (curMode === 'patches' && patchState) {
          var lut = patchState.gainLut;
          var pos = Math.max(0, Math.min(8, u * 8));
          var i0 = Math.floor(pos), i1 = Math.min(8, i0 + 1);
          var g = lut[i0] + (lut[i1] - lut[i0]) * (pos - i0);
          drawPatchesInternal(u, g);
          return;
        }
        drawWetInternal(u);
      }
    };
  }

  // Fallback when WebGL is unavailable: Canvas 2D aligned soft-edge wipe
  // (never shows two faces at once), or plain slow blend under reduced motion.
  function createCanvas2DFallback(w, h) {
    var out = document.createElement('canvas');
    out.className = 'p-morph';
    out.width = w;
    out.height = h;
    var ctx = out.getContext('2d');
    var bufB = document.createElement('canvas');
    bufB.width = w;
    bufB.height = h;
    var ctxB = bufB.getContext('2d');
    var bound = null;

    return {
      kind: 'canvas2d',
      canvas: out,
      bindPair: function (imgA, imgB, boxA, boxB, unionBox, modeName) {
        var uw = Math.max(1, unionBox.w);
        var uh = Math.max(1, unionBox.h);
        bound = {
          imgA: imgA,
          imgB: imgB,
          rA: [(boxA.left - unionBox.left) / uw * w, (boxA.top - unionBox.top) / uh * h, (boxA.w / uw) * w, (boxA.h / uh) * h],
          rB: [(boxB.left - unionBox.left) / uw * w, (boxB.top - unionBox.top) / uh * h, (boxB.w / uw) * w, (boxB.h / uh) * h],
          modeName: modeName || 'wipe'
        };
      },
      draw: function (u) {
        if (!bound || !ctx || !ctxB) return;
        var t = smoothstep(0, 1, u);
        ctx.clearRect(0, 0, w, h);
        var rA = bound.rA, rB = bound.rB;
        if (bound.modeName === 'blend') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1 - t;
          ctx.drawImage(bound.imgA, rA[0], rA[1], rA[2], rA[3]);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = t;
          ctx.drawImage(bound.imgB, rB[0], rB[1], rB[2], rB[3]);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          return;
        }
        var edge = -0.18 + t * 1.36;
        var feather = 0.14;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.drawImage(bound.imgA, rA[0], rA[1], rA[2], rA[3]);
        var gA = ctx.createLinearGradient(0, 0, w, h * 0.35);
        gA.addColorStop(Math.max(0, Math.min(1, edge - feather)), 'rgba(0,0,0,0)');
        gA.addColorStop(Math.max(0, Math.min(1, edge + feather)), 'rgba(0,0,0,1)');
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = gA;
        ctx.fillRect(0, 0, w, h);

        ctxB.clearRect(0, 0, w, h);
        ctxB.globalCompositeOperation = 'source-over';
        ctxB.drawImage(bound.imgB, rB[0], rB[1], rB[2], rB[3]);
        var gB = ctxB.createLinearGradient(0, 0, w, h * 0.35);
        gB.addColorStop(Math.max(0, Math.min(1, edge - feather)), 'rgba(0,0,0,1)');
        gB.addColorStop(Math.max(0, Math.min(1, edge + feather)), 'rgba(0,0,0,0)');
        ctxB.globalCompositeOperation = 'destination-in';
        ctxB.fillStyle = gB;
        ctxB.fillRect(0, 0, w, h);

        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(bufB, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
      }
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

  // ── Fixed-Round Wet-Paint Portrait Sky Engine ──────────────
  // At most 3 fixed iconic places on 1920x1080 & 1280x720, 2 on 1180x820,
  // 1 on phone/narrow views (390x844, 360x800, 844x390).
  // Every change takes MORPH_DUR (2.8 s) via Wet Paint (never two faces at once;
  // Canvas 2D soft wipe fallback if WebGL is absent; plain slow aligned blend
  // with zero drift under prefers-reduced-motion).
  // Fixed round on 3 places: third (2), second (1), first (0), third (2)...
  // beginning about every 3.1 s so every portrait stands between 5.0 and 7.5 s
  // after completion (never > 8.0 s) and all three change within 6..10 s.
  // Phone: 1 portrait, ~8.0 s rhythm (2.8 s change + ~5.25 s standing).
  var MORPH_DUR = 2.8;
  var MIN_STAND = 5.05;
  var MAX_STAND = 7.5;
  var BACKDROP_HOLD = 0.57;

  function createPortraitSky(host) {
    var imgCache = {};
    var preparedMeta = {};
    var preparePromises = [];
    var readyAllPromise = Promise.resolve();
    var matteCache = {};
    var morphPool = [];
    var slots = [];
    var roster = [];
    var schedule = [];
    var swapEventsLog = [];
    var reduced = P.movesLess();
    var forceOverlapMode = false;
    var rafId = 0;
    var simTime = 0.0;
    var lastTs = 0;
    var hiddenAtMs = 0;
    var frameLog = [];
    var isTrioMode = false;
    var starFieldEl = null;
    var cachedObs = null;
    var bag = [];
    var currentEntries = [];
    var nextEventId = 1;
    var slotNextStart = [];
    var slotLastEnd = [];
    var lastAnyStart = 0;
    var clockDice = P.createDice(0.73);
    var scheduledHorizon = 0;

    function getMorpher(slotIndex) {
      if (!morphPool[slotIndex]) {
        morphPool[slotIndex] =
          createWebGLTransitioner(MORPH_W, MORPH_H) ||
          createCanvas2DFallback(MORPH_W, MORPH_H);
      }
      return morphPool[slotIndex];
    }

    function refreshShownSlot(name) {
      for (var si = 0; si < slots.length; si += 1) {
        var sl = slots[si];
        if (
          (sl.entry && sl.entry.face === name) ||
          (sl.toEntry && sl.toEntry.face === name)
        ) {
          sl.segId = -1;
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
              var done = false;
              function finishRaw() {
                if (done) return;
                if (!raw.naturalWidth) {
                  done = true;
                  resolve();
                  return;
                }
                done = true;
                var prep = preparePortraitOnce(raw, name);
                preparedMeta[name] = prep;
                if (prep.lifted) {
                  var liftedImg = new Image();
                  liftedImg.decoding = 'sync';
                  var ldone = false;
                  function finishLifted() {
                    if (ldone) return;
                    ldone = true;
                    imgCache[name] = liftedImg.naturalWidth > 0 ? liftedImg : raw;
                    refreshShownSlot(name);
                    resolve();
                  }
                  liftedImg.onload = finishLifted;
                  liftedImg.onerror = finishLifted;
                  liftedImg.src = prep.src;
                  if (liftedImg.complete && liftedImg.naturalWidth > 0) finishLifted();
                } else {
                  imgCache[name] = raw;
                  refreshShownSlot(name);
                  resolve();
                }
              }
              raw.onload = finishRaw;
              raw.onerror = function () { if (!done) { done = true; resolve(); } };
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

    function clearDom(preserveSchedule) {
      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var els = [sl.glow, sl.img, sl.fx];
        for (var e = 0; e < els.length; e += 1) {
          var el = els[e];
          if (!el) continue;
          if (el.tagName === 'CANVAS') el.width = el.height = 0;
          if (el.parentNode) el.parentNode.removeChild(el);
        }
        // Detach reusable WebGL morph canvas without destroying its GL context
        if (sl.morpher && sl.morpher.canvas && sl.morpher.canvas.parentNode) {
          sl.morpher.canvas.style.visibility = 'hidden';
          sl.morpher.canvas.parentNode.removeChild(sl.morpher.canvas);
        }
        if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
        if (sl.arcBufPrev) sl.arcBufPrev.width = sl.arcBufPrev.height = 0;
        if (sl.glowBufA) sl.glowBufA.width = sl.glowBufA.height = 0;
        if (sl.glowBufB) sl.glowBufB.width = sl.glowBufB.height = 0;
      }
      slots = [];
      if (!preserveSchedule) {
        schedule = [];
        swapEventsLog = [];
        scheduledHorizon = 0;
      }
    }

    // Fixed iconic places:
    //   - 1920x1080 & 1280x720 list mode: 2 flanking portraits + 1 sharp
    //     wide-melted backdrop portrait (light 0.57) behind the list.
    //   - 1920x1080 & 1280x720 trio mode: 2 flanking portraits + 1 sharp
    //     wide-melted backdrop (light 0.57) on the right side.
    //   - 1180x820: 2 flanking portraits beside the winner.
    //   - Phone / narrow (390x844, 360x800, 844x390): 1 portrait beside #1 orb.
    function candidateDefs(vw, vh) {
      var headEl = document.querySelector('.sb-head');
      var stripEl = document.querySelector('.trial-strip');
      var headerBottom = headEl ? Math.max(46, Math.round(headEl.getBoundingClientRect().bottom)) : 68;
      var stripTop = stripEl ? Math.min(vh - 34, Math.round(stripEl.getBoundingClientRect().top)) : vh - 56;
      var midSpan = Math.max(180, stripTop - headerBottom);

      var champOrbEl = document.querySelector('#champ-orb .orb');
      var cr = champOrbEl
        ? champOrbEl.getBoundingClientRect()
        : { left: vw * 0.16, right: vw * 0.25, top: vh * 0.22, bottom: vh * 0.39, height: vh * 0.17 };

      // Phone portrait (vw <= 640: 390x844, 360x800) OR phone landscape (vw <= 960 && vh <= 500: 844x390)
      var isPhoneLandscape = vw > 640 && vw <= 960 && vh <= 500;
      if (vw <= 640 || isPhoneLandscape) {
        if (isPhoneLandscape) {
          var lCy = champOrbEl
            ? Math.round(cr.top + cr.height * 0.52)
            : Math.round(vh * 0.36);
          return [
            {
              id: 'phone-hero', mode: 'phone', clearRows: false, outDir: -1,
              cx: Math.round(cr.left * 0.56), cy: lCy,
              maxH: Math.min(230, Math.round(vh * 0.58)), minH: 108,
              hold: 0.72, dx: 5, dy: -4
            }
          ];
        }
        var topY = champOrbEl
          ? Math.round(cr.top + cr.height * 0.54)
          : Math.round(vh * 0.16);
        return [
          {
            id: 'phone-hero', mode: 'phone', clearRows: true, outDir: -1,
            cx: Math.round(vw * 0.19), cy: topY,
            maxH: 212, minH: 110, hold: 0.72, dx: 4, dy: -4
          }
        ];
      }

      var listEl = document.querySelector('#board-col, .trio-right');
      var lr = listEl ? listEl.getBoundingClientRect() : { left: vw * 0.41, right: vw * 0.96, bottom: vh * 0.92 };

      var driftX = Math.round(vw * 0.005);
      var driftY = Math.round(vh * 0.008);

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

      // Stacked column layout (641..960px portrait tablet): flank centered winner orb
      var isStackedNarrow = vw <= 960;
      var heroLeftCx = Math.round(cr.left * (isStackedNarrow ? 0.48 : 0.44));
      var heroRightCx = isStackedNarrow
        ? Math.round(cr.right + (vw - cr.right) * 0.52)
        : Math.round(cr.right + (lr.left - cr.right) * 0.56);

      var trioOrbs = document.querySelectorAll('.trio-card .orb');
      var trioRightOrbLeft = trioOrbs.length > 0 ? trioOrbs[0].getBoundingClientRect().left : lr.left + 120;
      var trioMidCx = isStackedNarrow
        ? Math.round(cr.right + (vw - cr.right) * 0.52)
        : Math.round((cr.right + trioRightOrbLeft) * 0.50);

      // Tablet landscape 1180x820 (vw <= 1220): TWO flanking portraits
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
              id: 'trio-hero-mid', mode: 'flank', outDir: isStackedNarrow ? 1 : 0,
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

      // 3-singer mode on 1920x1080 & 1280x720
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
            hold: BACKDROP_HOLD, dx: -driftX * 0.6, dy: -driftY * 0.7
          }
        ];
      }

      // List mode (8, 15, 20 singers) on 1920x1080 & 1280x720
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
          hold: BACKDROP_HOLD, dx: -driftX * 0.6, dy: -driftY * 0.7
        }
      ];
    }

    function buildSlotsFromDom(preserveSchedule) {
      var prevSlotCount = slots.length;
      clearDom(preserveSchedule);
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
          item.def.hold = BACKDROP_HOLD;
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

        var morpher = getMorpher(s);
        morpher.canvas.style.zIndex = String(zBase + 1);
        morpher.canvas.style.visibility = 'hidden';
        host.appendChild(morpher.canvas);

        var fx = document.createElement('canvas');
        fx.className = 'p-fx';
        fx.style.zIndex = String(zBase + 2);
        host.appendChild(fx);

        slots.push({
          idx: s,
          def: item.def,
          solved: item.solved,
          glow: glow,
          glowBufA: null,
          glowBufB: null,
          img: img,
          morpher: morpher,
          fx: fx,
          arcBuf: null,
          arcBufPrev: null,
          arcBlockedFrac: 1,
          hasArc: false,
          lastReveal: -1,
          entry: null,
          toEntry: null,
          segId: -1,
          morphKind: null,
          morphProgress: null,
          morphUnion: null,
          box: null,
          boxTo: null,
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

      if (!preserveSchedule || slots.length !== prevSlotCount || schedule.length !== slots.length) {
        initSchedule(preserveSchedule ? simTime : 0);
      }
    }

    // Fixed-round clock scheduler:
    //   - Each slot alternates 'stand' and 'morph' (MORPH_DUR = 2.8 s).
    //   - 3 places: strict fixed round [2, 1, 0, 2, 1, 0, ...] (third, second,
    //     first, third...) with a new change starting every ~3.10 s (±0.12 s).
    //     All three complete by ~9.8 s; every standing span after completion is
    //     ~6.25..6.75 s (strictly inside 5.0..7.5 s, never > 8.0 s).
    //   - 2 places (1180x820): fixed alternating [1, 0, ...], ~4.65 s step,
    //     standing ~6.5 s (inside 5.0..7.5 s).
    //   - 1 place (phone): 2.8 s change + ~5.25 s stand (~8.05 s/face), best first.
    function pickNextFromBag(slotIdx, oldEntry) {
      var n = slots.length;
      var otherFaces = {};
      for (var o = 0; o < n; o += 1) {
        if (o !== slotIdx && currentEntries[o]) {
          otherFaces[currentEntries[o].face] = true;
        }
      }
      var oldFace = oldEntry ? oldEntry.face : null;

      if (roster.length <= n) {
        for (var r = 0; r < roster.length; r += 1) {
          var rf = roster[r];
          if (!otherFaces[rf.face] && rf.face !== oldFace) return rf;
        }
        return null;
      }

      if (bag.length === 0) bag = roster.slice();
      for (var bi = 0; bi < bag.length; bi += 1) {
        var cand = bag[bi];
        if (!otherFaces[cand.face] && cand.face !== oldFace) {
          return bag.splice(bi, 1)[0];
        }
      }
      var leftover = {};
      for (var li = 0; li < bag.length; li += 1) leftover[bag[li].face] = true;
      for (var ri = 0; ri < roster.length; ri += 1) {
        if (!leftover[roster[ri].face]) bag.push(roster[ri]);
      }
      for (var bi2 = 0; bi2 < bag.length; bi2 += 1) {
        var cand2 = bag[bi2];
        if (!otherFaces[cand2.face] && cand2.face !== oldFace) {
          return bag.splice(bi2, 1)[0];
        }
      }
      return null;
    }

    var FIXED_THREE_ORDER = [2, 1, 0];
    var threeStepCursor = 0;

    function initSchedule(baseT) {
      var n = slots.length;
      var t0 = baseT || 0;
      schedule = [];
      swapEventsLog = [];
      currentEntries = [];
      slotNextStart = [];
      slotLastEnd = [];
      nextEventId = 1;
      threeStepCursor = 0;
      clockDice = P.createDice(0.73);
      lastAnyStart = t0;
      scheduledHorizon = t0;

      var initCount = Math.min(n, roster.length);
      for (var s = 0; s < n; s += 1) {
        var ent = s < initCount ? roster[s] : null;
        currentEntries.push(ent);
        schedule.push([
          {
            id: nextEventId++,
            kind: 'stand',
            entry: ent,
            startT: t0,
            endT: Infinity,
            isInitial: true
          }
        ]);
        slotLastEnd.push(t0);
      }

      if (n >= 3) {
        // First change (slot 2) begins at t0 + 0.80 s; subsequent starts every ~3.10 s
        lastAnyStart = t0 - 2.30;
      } else if (n === 2) {
        slotNextStart = [t0 + 6.45, t0 + 1.80];
      } else if (n === 1) {
        // Phone: first portrait stands 5.25 s (>= 5.0 s), then 2.8 s change -> ~8.05 s
        slotNextStart = [t0 + 5.25];
      }
      bag = roster.slice(initCount);
      extendScheduleTo(t0 + 90);
    }

    function countActiveMorphsAt(t, excludeSlot) {
      var activeEnds = [];
      for (var s = 0; s < schedule.length; s += 1) {
        if (s === excludeSlot) continue;
        var arr = schedule[s];
        for (var j = arr.length - 1; j >= 0; j -= 1) {
          var seg = arr[j];
          if (seg.kind === 'morph' && t >= seg.startT - 0.01 && t < seg.endT + 0.01) {
            activeEnds.push(seg.endT);
          }
          if (seg.endT < t - 5) break;
        }
      }
      activeEnds.sort(function (a, b) { return a - b; });
      return activeEnds;
    }

    function scheduleSlotMorph(pickS, fireT) {
      var n = slots.length;
      var maxConcurrent = n >= 3 ? 2 : 1;
      var activeEnds = countActiveMorphsAt(fireT, pickS);
      while (activeEnds.length >= maxConcurrent) {
        fireT = activeEnds[0] + 0.05;
        activeEnds = countActiveMorphsAt(fireT, pickS);
      }
      if (schedule[pickS].length > 1) {
        var minAllowed = slotLastEnd[pickS] + MIN_STAND;
        var maxAllowed = slotLastEnd[pickS] + MAX_STAND;
        if (fireT < minAllowed) fireT = minAllowed;
        if (fireT > maxAllowed) fireT = maxAllowed;
      }
      fireT = Math.round(fireT * 100) / 100;

      var arr = schedule[pickS];
      var prevStand = arr[arr.length - 1];
      var fromEntry = currentEntries[pickS];
      var toEntry = pickNextFromBag(pickS, fromEntry);
      var morphEnd = Math.round((fireT + MORPH_DUR) * 100) / 100;

      if (toEntry && fromEntry) {
        prevStand.endT = fireT;
        arr.push({
          id: nextEventId++,
          kind: 'morph',
          fromEntry: fromEntry,
          toEntry: toEntry,
          startT: fireT,
          endT: morphEnd
        });
        arr.push({
          id: nextEventId++,
          kind: 'stand',
          entry: toEntry,
          startT: morphEnd,
          endT: Infinity,
          isInitial: false
        });
        currentEntries[pickS] = toEntry;
        swapEventsLog.push({
          slot: pickS,
          startT: fireT,
          endT: morphEnd,
          from: fromEntry.face,
          to: toEntry.face
        });
      } else if (toEntry) {
        prevStand.endT = fireT;
        arr.push({
          id: nextEventId++,
          kind: 'stand',
          entry: toEntry,
          startT: fireT,
          endT: Infinity,
          isInitial: false
        });
        currentEntries[pickS] = toEntry;
      }

      slotLastEnd[pickS] = morphEnd;
      lastAnyStart = fireT;
      scheduledHorizon = Math.max(scheduledHorizon, morphEnd);
      return { startT: fireT, endT: morphEnd };
    }

    function extendScheduleTo(targetTime) {
      var n = slots.length;
      if (n === 0 || roster.length <= 1) return;
      var guardSteps = 0;

      if (n >= 3) {
        while (scheduledHorizon < targetTime && guardSteps < 200) {
          guardSteps += 1;
          var slIdx = FIXED_THREE_ORDER[threeStepCursor % 3];
          threeStepCursor += 1;
          var stepGap = threeStepCursor === 1 ? 3.10 : (3.10 + (clockDice() - 0.5) * 0.24);
          var desiredT = lastAnyStart + stepGap;
          scheduleSlotMorph(slIdx, desiredT);
        }
        return;
      }

      while (scheduledHorizon < targetTime && guardSteps < 200) {
        guardSteps += 1;
        var pickS = 0;
        for (var s = 1; s < n; s += 1) {
          if (slotNextStart[s] < slotNextStart[pickS]) pickS = s;
        }
        var evRes = scheduleSlotMorph(pickS, slotNextStart[pickS]);
        var jitter2 = (clockDice() - 0.5) * 0.28;
        if (n === 2) {
          var stand2 = Math.max(MIN_STAND, Math.min(MAX_STAND, 6.50 + jitter2));
          slotNextStart[pickS] = Math.round((evRes.endT + stand2) * 100) / 100;
        } else {
          var stand1 = Math.max(MIN_STAND, Math.min(MAX_STAND, 5.25 + jitter2));
          slotNextStart[pickS] = Math.round((evRes.endT + stand1) * 100) / 100;
        }
      }
    }

    // Computes exact standing box { left, top, w, h, cx, cy, faceCx, eyeY, faceH, brightOverlap }
    // for any portrait in slot sl so standing <img> and morph <canvas> align to the sub-pixel.
    function computePlacement(sl, entry) {
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var useBox = sl.solved;
      var mode = sl.def.mode || 'flank';
      var meta = preparedMeta[entry.face];
      var lm = meta && meta.landmarks ? meta.landmarks : null;
      var faceCxN = meta ? meta.faceCxNorm : 0.5;
      var eyeYN = meta ? meta.eyeYNorm : 0.40;
      var faceHN = meta ? meta.faceHNorm : 0.34;
      var faceTopN = meta ? meta.faceTopNorm : 0.26;
      var faceWN = meta ? meta.faceWNorm : 0.38;
      var rowSpan = meta ? meta.rowSpan : null;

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
        var isPhone = mode === 'phone';

        function fitsPortrait(l, t, w, h) {
          var fL = Math.min(l + (faceCxN - faceWN * 0.5) * w, l + 0.29 * w) - driftPadX;
          var fR = Math.max(l + (faceCxN + faceWN * 0.5) * w, l + 0.71 * w) + driftPadX;
          var fT = Math.min(t + faceTopN * h, t + 0.27 * h) - driftPadY;
          var fB = Math.max(t + (faceTopN + faceHN) * h, t + 0.67 * h) + driftPadY;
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
          var nudgeSeq =
            outDir < 0
              ? [0, -8, -16, -24, -32, -40, -48, -56, 8, 16]
              : outDir > 0
                ? [0, 8, 16, 24, 32, 40, 48, 56, -8, -16]
                : [0, -8, 8, -16, 16, -24, 24, -32, 32];
          var found = false;
          var minScaleStep = isPhone ? 0.55 : 0.70;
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

      return {
        left: imgLeft,
        top: imgTop,
        w: wPx,
        h: hPx,
        cx: imgLeft + wPx * 0.5,
        cy: imgTop + hPx * 0.5,
        faceCx: imgLeft + faceCxN * wPx,
        eyeY: imgTop + (lm ? lm.eyeY : eyeYN) * hPx,
        faceH: faceHN * hPx,
        brightOverlap: brightOverlap
      };
    }

    function paintGlowBuffer(rgb) {
      var side = 96;
      var cv = document.createElement('canvas');
      cv.width = side;
      cv.height = side;
      var gctx = cv.getContext('2d');
      if (gctx) {
        gctx.drawImage(P.softLight(onGround(rgb)), 0, 0, side, side);
      }
      return cv;
    }

    function blendGlowCanvas(sl, wColor) {
      if (!sl.glowBufA || !sl.glowBufB) return;
      var side = 96;
      if (sl.glow.width !== side || sl.glow.height !== side) {
        sl.glow.width = side;
        sl.glow.height = side;
      }
      var gctx = sl.glow.getContext('2d');
      if (!gctx) return;
      gctx.clearRect(0, 0, side, side);
      if (wColor <= 0.002) {
        gctx.globalCompositeOperation = 'source-over';
        gctx.globalAlpha = 1;
        gctx.drawImage(sl.glowBufA, 0, 0);
        return;
      }
      if (wColor >= 0.998) {
        gctx.globalCompositeOperation = 'source-over';
        gctx.globalAlpha = 1;
        gctx.drawImage(sl.glowBufB, 0, 0);
        return;
      }
      gctx.globalCompositeOperation = 'source-over';
      gctx.globalAlpha = 1 - wColor;
      gctx.drawImage(sl.glowBufA, 0, 0);
      gctx.globalCompositeOperation = 'lighter';
      gctx.globalAlpha = wColor;
      gctx.drawImage(sl.glowBufB, 0, 0);
      gctx.globalCompositeOperation = 'source-over';
      gctx.globalAlpha = 1;
    }

    function setupSlotArc(sl, entry, box, seedId) {
      var mode = sl.def.mode || 'flank';
      if (mode === 'backdrop') {
        if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
        sl.arcBuf = null;
        sl.arcBlockedFrac = 1;
        sl.hasArc = false;
        sl.fx.width = 0;
        sl.fx.height = 0;
        sl.fx.style.visibility = 'hidden';
        return;
      }
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var headCy = box.cy + (ARC_MIDDLE - 0.5) * box.h;
      var below = (0.5 - ARC_MIDDLE) * box.h;
      var fxDomSide = Math.round(box.h * 2 * ARC_REACH);
      var fxLeft = box.cx - fxDomSide / 2;
      var fxTop = headCy - fxDomSide / 2;
      var matte = matteCache[entry.face];
      if (sl.arcBuf) sl.arcBuf.width = sl.arcBuf.height = 0;
      var arcRes = bakeArcIfComplete(
        entry, box.h, entry.singer.seed + seedId * 0.11, matte,
        box.cx, box.cy, vw, vh, cachedObs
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

    function applyStandingSegment(sl, seg) {
      sl.segId = seg.id;
      sl.entry = seg.entry;
      sl.toEntry = null;
      sl.morphKind = null;
      sl.morphProgress = null;
      sl.morphUnion = null;
      sl.lastReveal = -1;
      if (!seg.entry) {
        sl.box = null;
        return;
      }
      var mode = sl.def.mode || 'flank';
      var meta = preparedMeta[seg.entry.face];
      var box = computePlacement(sl, seg.entry);
      sl.box = box;
      sl.boxTo = null;
      sl.placedEyeY = box.eyeY;
      sl.placedFaceH = box.faceH;
      sl.placedBrightOverlap = box.brightOverlap;

      sl.img.style.width = box.w.toFixed(1) + 'px';
      sl.img.style.height = box.h.toFixed(1) + 'px';
      sl.img.style.left = box.left.toFixed(1) + 'px';
      sl.img.style.top = box.top.toFixed(1) + 'px';
      var chosenSrc =
        mode === 'backdrop' && meta && meta.backdropSrc
          ? meta.backdropSrc
          : meta
            ? meta.src
            : ASSETS.faces[seg.entry.face];
      if (chosenSrc && sl.img.src !== chosenSrc) sl.img.src = chosenSrc;

      sl.morpher.canvas.style.visibility = 'hidden';

      if (mode === 'backdrop') {
        sl.glow.width = 0;
        sl.glow.height = 0;
        sl.glow.style.visibility = 'hidden';
      } else {
        var headCy = box.cy + (ARC_MIDDLE - 0.5) * box.h;
        var below = (0.5 - ARC_MIDDLE) * box.h;
        var glowSide = Math.round(box.h * 1.85);
        sl.glow.style.width = glowSide + 'px';
        sl.glow.style.height = glowSide + 'px';
        sl.glow.style.left = (box.faceCx - glowSide / 2).toFixed(1) + 'px';
        sl.glow.style.top = (headCy - glowSide / 2).toFixed(1) + 'px';
        sl.glow.style.transformOrigin = '50% ' + (glowSide / 2 + below).toFixed(1) + 'px';
        paintSoftGlowCanvas(sl.glow, seg.entry.rgb);
      }

      setupSlotArc(sl, seg.entry, box, seg.id);
    }

    function applyMorphSegment(sl, seg) {
      sl.segId = seg.id;
      sl.entry = seg.fromEntry;
      sl.toEntry = seg.toEntry;
      sl.lastReveal = -1;
      var mode = sl.def.mode || 'flank';
      var isBackdrop = mode === 'backdrop';
      var metaA = preparedMeta[seg.fromEntry.face];
      var metaB = preparedMeta[seg.toEntry.face];
      var boxA = computePlacement(sl, seg.fromEntry);
      var boxB = computePlacement(sl, seg.toEntry);
      var uLeft = Math.min(boxA.left, boxB.left);
      var uTop = Math.min(boxA.top, boxB.top);
      var uRight = Math.max(boxA.left + boxA.w, boxB.left + boxB.w);
      var uBottom = Math.max(boxA.top + boxA.h, boxB.top + boxB.h);
      var unionBox = {
        left: uLeft,
        top: uTop,
        w: Math.max(1, uRight - uLeft),
        h: Math.max(1, uBottom - uTop)
      };

      sl.box = boxA;
      sl.boxTo = boxB;
      sl.morphUnion = unionBox;
      sl.placedEyeY = 0.5 * (boxA.eyeY + boxB.eyeY);
      sl.placedFaceH = 0.5 * (boxA.faceH + boxB.faceH);
      sl.placedBrightOverlap = Math.max(boxA.brightOverlap, boxB.brightOverlap);

      var mcv = sl.morpher.canvas;
      mcv.style.left = unionBox.left.toFixed(1) + 'px';
      mcv.style.top = unionBox.top.toFixed(1) + 'px';
      mcv.style.width = unionBox.w.toFixed(1) + 'px';
      mcv.style.height = unionBox.h.toFixed(1) + 'px';

      var imgA = imgCache[seg.fromEntry.face];
      var imgB = imgCache[seg.toEntry.face];

      if (imgA && imgB) {
        var kind = reduced ? 'blend' : sl.morpher.kind === 'webgl' ? 'wet' : 'wipe';
        sl.morphKind = kind;
        var pairSeed = 1.7 + ((seg.id * 2.31 + sl.idx * 1.17) % 19.0);
        sl.morpher.bindPair(imgA, imgB, boxA, boxB, unionBox, kind, isBackdrop, metaA, metaB, pairSeed);
      } else {
        sl.morphKind = 'blend';
      }

      // Pre-stage sl.img with incoming portrait so handoff at u=1 is instant
      var nextSrc =
        isBackdrop && metaB && metaB.backdropSrc
          ? metaB.backdropSrc
          : metaB
            ? metaB.src
            : ASSETS.faces[seg.toEntry.face];
      if (nextSrc && sl.img.src !== nextSrc) sl.img.src = nextSrc;

      if (isBackdrop) {
        sl.glow.width = 0;
        sl.glow.height = 0;
        sl.glow.style.visibility = 'hidden';
      } else {
        if (sl.glowBufA) sl.glowBufA.width = sl.glowBufA.height = 0;
        if (sl.glowBufB) sl.glowBufB.width = sl.glowBufB.height = 0;
        sl.glowBufA = paintGlowBuffer(seg.fromEntry.rgb);
        sl.glowBufB = paintGlowBuffer(seg.toEntry.rgb);
        var avgH = 0.5 * (boxA.h + boxB.h);
        var avgCx = 0.5 * (boxA.faceCx + boxB.faceCx);
        var avgCy = 0.5 * (boxA.cy + boxB.cy);
        var headCy = avgCy + (ARC_MIDDLE - 0.5) * avgH;
        var below = (0.5 - ARC_MIDDLE) * avgH;
        var glowSide = Math.round(avgH * 1.85);
        sl.glow.style.width = glowSide + 'px';
        sl.glow.style.height = glowSide + 'px';
        sl.glow.style.left = (avgCx - glowSide / 2).toFixed(1) + 'px';
        sl.glow.style.top = (headCy - glowSide / 2).toFixed(1) + 'px';
        sl.glow.style.transformOrigin = '50% ' + (glowSide / 2 + below).toFixed(1) + 'px';
      }

      // Prepare incoming star arc for smooth reveal during second half of morph
      setupSlotArc(sl, seg.toEntry, boxB, seg.id);
    }

    function hideSlot(sl) {
      sl._op = 0;
      sl._glowOp = 0;
      sl._arcOp = 0;
      sl._arcReveal = 0;
      sl._phase = 'dark';
      sl.morphProgress = null;
      sl.img.style.visibility = 'hidden';
      sl.morpher.canvas.style.visibility = 'hidden';
      sl.glow.style.visibility = 'hidden';
      sl.fx.style.visibility = 'hidden';
    }

    function renderAt(t) {
      if (slots.length === 0) return;
      if (t + 25 > scheduledHorizon) extendScheduleTo(t + 65);
      var vw = window.innerWidth;

      for (var i = 0; i < slots.length; i += 1) {
        var sl = slots[i];
        var arr = schedule[i];
        if (!arr || arr.length === 0) {
          hideSlot(sl);
          continue;
        }
        var seg = arr[arr.length - 1];
        for (var j = 0; j < arr.length; j += 1) {
          var cand = arr[j];
          if (t >= cand.startT && t < cand.endT) {
            seg = cand;
            break;
          }
        }
        if (t < arr[0].startT) seg = arr[0];

        var isBackdrop = sl.def.mode === 'backdrop';
        var hold = sl.def.hold;
        // Continuous gentle breathing drift per slot (ZERO jump between morph & stand,
        // and ZERO drift under prefers-reduced-motion!)
        var dx = reduced ? 0 : Math.sin(t * 0.42 + i * 2.05) * (sl.def.dx * 0.55);
        var dy = reduced ? 0 : Math.cos(t * 0.35 + i * 1.65) * (sl.def.dy * 0.55);
        var scale = reduced ? 1 : 1 + 0.011 * Math.sin(t * 0.38 + i * 1.25);
        var tf = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';

        if (forceOverlapMode && roster.length >= 5) {
          if (i < 2) {
            seg = {
              id: 900000 + i,
              kind: 'morph',
              fromEntry: roster[i],
              toEntry: roster[i + 3],
              startT: Math.floor(t / MORPH_DUR) * MORPH_DUR,
              endT: (Math.floor(t / MORPH_DUR) + 1) * MORPH_DUR
            };
          } else {
            seg = {
              id: 900002,
              kind: 'stand',
              entry: roster[2],
              startT: 0,
              endT: Infinity,
              isInitial: false
            };
          }
        }

        if (seg.kind === 'morph') {
          if (!isLoaded(seg.fromEntry.face) || !isLoaded(seg.toEntry.face)) {
            hideSlot(sl);
            continue;
          }
          if (sl.segId !== seg.id) {
            applyMorphSegment(sl, seg);
          }
          var u = Math.max(0, Math.min(1, (t - seg.startT) / Math.max(0.01, seg.endT - seg.startT)));
          var eU = u * u * (3 - 2 * u);
          var wColor = sl.morphKind === 'wet'
            ? smoothstep(0.32, 0.68, eU)
            : smoothstep(0, 1, u);

          sl.morpher.draw(u);
          sl.morphProgress = u;
          sl._op = hold;
          sl._glowOp = isBackdrop ? 0 : 0.44;
          sl._dx = dx;
          sl._dy = dy;
          sl._scale = scale;
          sl._phase = 'morphing';

          // Hide static <img> and show active morph <canvas> with even brightness
          sl.img.style.visibility = 'hidden';
          sl.morpher.canvas.style.visibility = 'visible';
          sl.morpher.canvas.style.opacity = hold.toFixed(3);
          sl.morpher.canvas.style.transform = tf;

          if (!isBackdrop) {
            blendGlowCanvas(sl, wColor);
            sl.glow.style.visibility = 'visible';
            sl.glow.style.opacity = sl._glowOp.toFixed(3);
            sl.glow.style.transform = tf;
          } else {
            sl.glow.style.visibility = 'hidden';
          }

          // Smoothly sweep in incoming star arc during second half of morph
          var arcRev = smoothstep(0.35, 1.0, u);
          var arcOp = isBackdrop ? 0 : 0.90 * smoothstep(0.35, 0.75, u);
          sl._arcOp = arcOp;
          sl._arcReveal = arcRev;
          var showFxM = sl.hasArc && sl.arcBuf && arcOp >= 0.005;
          sl.fx.style.visibility = showFxM ? 'visible' : 'hidden';
          if (showFxM) {
            if (Math.abs(arcRev - sl.lastReveal) > 0.004) {
              drawArcReveal(sl.fx, sl.arcBuf, arcRev, sl.solved.cx < vw / 2);
              sl.lastReveal = arcRev;
            }
            sl.fx.style.opacity = arcOp.toFixed(3);
            sl.fx.style.transform = tf;
          } else {
            sl._arcOp = 0;
            sl._arcReveal = 0;
          }
          continue;
        }

        // Standing segment: plain <img> stands there with zero WebGL draw work
        if (!seg.entry || !isLoaded(seg.entry.face)) {
          hideSlot(sl);
          continue;
        }
        if (sl.segId !== seg.id) {
          applyStandingSegment(sl, seg);
        }

        var op = hold;
        var glowOp = isBackdrop ? 0 : 0.44;
        var arcOpS = isBackdrop ? 0 : 0.90;
        var arcRevS = 1;
        var phase = 'standing';

        // Gentle initial opening fade-in over first 0.55 s on normal motion
        if (seg.isInitial && !reduced && t < 0.55) {
          var rise = P.ease(0, 0.55, t);
          op = hold * rise;
          glowOp = isBackdrop ? 0 : 0.44 * rise;
          arcRevS = rise;
          arcOpS = isBackdrop ? 0 : 0.90 * rise;
          phase = 'opening';
        }

        sl.morphProgress = null;
        sl._op = op;
        sl._glowOp = glowOp;
        sl._arcOp = arcOpS;
        sl._arcReveal = arcRevS;
        sl._dx = dx;
        sl._dy = dy;
        sl._scale = scale;
        sl._phase = phase;

        sl.morpher.canvas.style.visibility = 'hidden';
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

        var showFx = sl.hasArc && sl.arcBuf && arcOpS >= 0.005;
        sl.fx.style.visibility = showFx ? 'visible' : 'hidden';
        if (showFx) {
          if (Math.abs(arcRevS - sl.lastReveal) > 0.004) {
            drawArcReveal(sl.fx, sl.arcBuf, arcRevS, sl.solved.cx < vw / 2);
            sl.lastReveal = arcRevS;
          }
          sl.fx.style.opacity = arcOpS.toFixed(3);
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
      if (rawDtMs > 0 && frameLog.length < 360) {
        frameLog.push({ ts: ts, dtMs: rawDtMs, drawMs: drawMs });
      }
      rafId = window.requestAnimationFrame(stepFrame);
    }

    function ensureRunning() {
      if (rafId === 0) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(stepFrame);
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        hiddenAtMs = Date.now();
      } else {
        if (hiddenAtMs > 0) {
          var elapsed = (Date.now() - hiddenAtMs) / 1000;
          hiddenAtMs = 0;
          if (elapsed > 0.25) {
            simTime += elapsed;
          }
        }
        lastTs = 0;
        renderAt(simTime);
        ensureRunning();
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', function () {
      lastTs = 0;
      renderAt(simTime);
      ensureRunning();
    });

    function start(eveningRoster, trioMode) {
      stop();
      reduced = P.movesLess();
      roster = eveningRoster;
      isTrioMode = !!trioMode;
      preloadRoster(roster);
      simTime = 0.0;
      buildSlotsFromDom(false);
      renderAt(simTime);
      var myRoster = roster;
      readyAllPromise = Promise.all(preparePromises.slice()).then(function () {
        if (roster !== myRoster) return;
        // Re-solve with measured bright profiles and yaw landmarks; keep simTime
        // and only rebuild schedule cleanly if still near t=0.
        buildSlotsFromDom(simTime > 1.2);
        renderAt(simTime);
      });
      var recheck = function () {
        for (var si = 0; si < slots.length; si += 1) slots[si].segId = -1;
        renderAt(simTime);
      };
      var mkeys = Object.keys(matteCache);
      for (var m = 0; m < mkeys.length; m += 1) {
        if (!matteCache[mkeys[m]].complete) matteCache[mkeys[m]].onload = recheck;
      }
      // Run clock loop even under prefers-reduced-motion so portraits STILL change
      // via plain slow blend (with zero drift and zero mesh warp).
      ensureRunning();
    }

    function relayout() {
      reduced = P.movesLess();
      buildSlotsFromDom(true);
      for (var si = 0; si < slots.length; si += 1) slots[si].segId = -1;
      renderAt(simTime);
      ensureRunning();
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
        var boxUse = sl.box;
        if (sl._phase === 'morphing' && sl.boxTo && sl.morphProgress !== null) {
          var u = smootherstep(0, 1, sl.morphProgress);
          boxUse = {
            cx: sl.box.cx + (sl.boxTo.cx - sl.box.cx) * u,
            cy: sl.box.cy + (sl.boxTo.cy - sl.box.cy) * u,
            w: sl.box.w + (sl.boxTo.w - sl.box.w) * u,
            h: sl.box.h + (sl.boxTo.h - sl.box.h) * u
          };
        }
        var h = boxUse.h * sl._scale;
        var w = boxUse.w * sl._scale;
        var cx = boxUse.cx + sl._dx;
        var cy = boxUse.cy + sl._dy;
        items.push({
          slotIdx: i,
          id: sl.def.id,
          mode: sl.def.mode || 'flank',
          face: sl.entry.face,
          toFace: sl.toEntry ? sl.toEntry.face : null,
          isOwn: sl.entry.isOwn,
          hold: sl.def.hold,
          phase: sl._phase,
          morphKind: sl.morphKind,
          morphProgress: sl.morphProgress !== null ? Number(sl.morphProgress.toFixed(3)) : null,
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
          mode: sl.def.mode || 'flank',
          h: sl.solved.h,
          cx: sl.solved.cx,
          cy: sl.solved.cy,
          hold: sl.def.hold,
          morphDurationSec: MORPH_DUR,
          renderer: sl.morpher ? sl.morpher.kind : 'none'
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
        totalSkyLayers: host.querySelectorAll('.p-glow, .p-face, .p-morph, .p-fx').length,
        uniqueDecodedPortraits: uniquePortraits,
        uniqueDecodedMattes: uniqueMattes,
        liveCanvases: allCanvases.length,
        portraitMB: Number((portraitBytes / (1024 * 1024)).toFixed(2)),
        matteMB: Number((matteBytes / (1024 * 1024)).toFixed(2)),
        canvasMB: Number((canvasBytes / (1024 * 1024)).toFixed(2)),
        totalDecodedMB: Number((totalBytes / (1024 * 1024)).toFixed(2))
      };
    }

    // Helper for verification scripts: renders a single-row 9-frame strip
    // (u = 0..1) using b.html's own built-in WebGL 'wet' or 'patches' engine,
    // returning a PNG data URL + brightness evenness & timing metrics.
    function renderV12Strip(way, faceA, faceB, seed) {
      function ensureReady(name) {
        if (preparedMeta[name] && isLoaded(name)) return Promise.resolve();
        return new Promise(function (resolve) {
          var raw = new Image();
          raw.decoding = 'sync';
          raw.onload = function () {
            var prep = preparePortraitOnce(raw, name);
            preparedMeta[name] = prep;
            if (prep.lifted) {
              var li = new Image();
              li.onload = function () { imgCache[name] = li; resolve(); };
              li.onerror = function () { imgCache[name] = raw; resolve(); };
              li.src = prep.src;
            } else {
              imgCache[name] = raw;
              resolve();
            }
          };
          raw.onerror = function () { resolve(); };
          raw.src = ASSETS.faces[name];
        });
      }
      return Promise.all([ensureReady(faceA), ensureReady(faceB)]).then(function () {
        var imgA = imgCache[faceA];
        var imgB = imgCache[faceB];
        var mA = preparedMeta[faceA];
        var mB = preparedMeta[faceB];
        var lmA = mA.landmarks;
        var lmB = mB.landmarks;
        function boxFor(lm, meta) {
          var fh = lm ? lm.faceH : (meta ? meta.faceHNorm * 0.62 : 0.22);
          var ey = lm ? lm.eyeY : (meta ? meta.eyeYNorm : 0.40);
          var cx = lm ? lm.eyeMidX : (meta ? meta.faceCxNorm : 0.50);
          var hPx = Math.max(MORPH_H * 0.84, Math.min(MORPH_H * 1.18, (0.22 * MORPH_H) / Math.max(0.14, fh)));
          var wPx = hPx * FACE_SHAPE;
          return { left: MORPH_W * 0.50 - cx * wPx, top: MORPH_H * 0.45 - ey * hPx, w: wPx, h: hPx };
        }
        var bA = boxFor(lmA, mA);
        var bB = boxFor(lmB, mB);
        var uBox = { left: 0, top: 0, w: MORPH_W, h: MORPH_H };
        var trans = createWebGLTransitioner(MORPH_W, MORPH_H) || createCanvas2DFallback(MORPH_W, MORPH_H);

        var mCv = document.createElement('canvas');
        mCv.width = MORPH_W; mCv.height = MORPH_H;
        var mCtx = mCv.getContext('2d');
        function measureLum(src) {
          mCtx.fillStyle = '#0e051b';
          mCtx.fillRect(0, 0, MORPH_W, MORPH_H);
          mCtx.drawImage(src, 0, 0, MORPH_W, MORPH_H);
          var d = mCtx.getImageData(0, 0, MORPH_W, MORPH_H).data;
          var s = 0, cnt = 0;
          for (var i = 0; i < d.length; i += 16) {
            s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
            cnt += 1;
          }
          return s / cnt;
        }

        var prepInfo = { maxSliceMs: 0, totalPrepMs: 0 };
        var patchOpt = null;
        if (way === 'patches' && trans.kind === 'webgl') {
          var aCv = document.createElement('canvas'); aCv.width = MORPH_W; aCv.height = MORPH_H;
          aCv.getContext('2d').drawImage(imgA, bA.left, bA.top, bA.w, bA.h);
          var bCv = document.createElement('canvas'); bCv.width = MORPH_W; bCv.height = MORPH_H;
          bCv.getContext('2d').drawImage(imgB, bB.left, bB.top, bB.w, bB.h);
          var pData = preparePatchesSliced(aCv, bCv, 8000);
          prepInfo = { maxSliceMs: pData.maxSliceMs, totalPrepMs: pData.totalPrepMs };
          var l0p = measureLum(aCv), l1p = measureLum(bCv), bg = 11.7;
          patchOpt = {
            data: pData,
            calibrateFn: function (drawFn, glCanvas) {
              var lut = [1, 1, 1, 1, 1, 1, 1, 1, 1];
              for (var k = 1; k <= 7; k += 1) {
                var uk = k / 8;
                drawFn(uk, 1.0);
                var lk = measureLum(glCanvas);
                var frac = smoothstep(0.24, 0.76, smoothstep(0.08, 0.92, uk));
                var wantEx = Math.max(1, (l0p + (l1p - l0p) * frac) - bg);
                var gotEx = Math.max(1, lk - bg);
                lut[k] = Math.max(0.84, Math.min(1.42, wantEx / gotEx));
              }
              return lut;
            }
          };
          aCv.width = aCv.height = 0;
          bCv.width = bCv.height = 0;
        }

        trans.bindPair(imgA, imgB, bA, bB, uBox, way, false, mA, mB, seed || 1.7, patchOpt);

        var strip = document.createElement('canvas');
        strip.width = MORPH_W * 9;
        strip.height = MORPH_H + 32;
        var sctx = strip.getContext('2d');
        sctx.fillStyle = '#0e051b';
        sctx.fillRect(0, 0, strip.width, strip.height);

        var lums = [];
        for (var f = 0; f < 9; f += 1) {
          var u = f / 8;
          trans.draw(u);
          sctx.drawImage(trans.canvas, f * MORPH_W, 0, MORPH_W, MORPH_H);
          lums.push(Number(measureLum(trans.canvas).toFixed(2)));
          sctx.fillStyle = '#ffe2a8';
          sctx.font = 'bold 14px sans-serif';
          sctx.fillText('u=' + u.toFixed(3), f * MORPH_W + 10, MORPH_H + 21);
        }

        var t0 = performance.now();
        for (var bi = 0; bi < 24; bi += 1) trans.draw(0.2 + (bi / 24) * 0.6);
        var drawMs = Number(((performance.now() - t0) / 24).toFixed(3));

        var l0 = lums[0], l1 = lums[8];
        var lo = Math.min(l0, l1), hi = Math.max(l0, l1);
        var maxDev = 0, dip = 0, spike = 0;
        for (var li = 0; li < 9; li += 1) {
          var uu = li / 8;
          var eU = uu * uu * (3 - 2 * uu);
          var frac = way === 'patches'
            ? smoothstep(0.24, 0.76, smoothstep(0.08, 0.92, uu))
            : smoothstep(0.32, 0.68, eU);
          var exp = l0 + (l1 - l0) * frac;
          maxDev = Math.max(maxDev, Math.abs(lums[li] - exp) / Math.max(1, exp) * 100);
          if (lums[li] < lo) dip = Math.max(dip, (lo - lums[li]) / Math.max(1, lo) * 100);
          if (lums[li] > hi) spike = Math.max(spike, (lums[li] - hi) / Math.max(1, hi) * 100);
        }
        var midExp = 0.5 * (l0 + l1);
        var midDev = Math.abs(lums[4] - midExp) / Math.max(1, midExp) * 100;

        var dataUrl = strip.toDataURL('image/png');
        strip.width = strip.height = 0;
        mCv.width = mCv.height = 0;
        return {
          way: way,
          renderer: trans.kind,
          prepInfo: prepInfo,
          drawMs: drawMs,
          lums: lums,
          metrics: {
            maxDevFromCurvePct: Number(maxDev.toFixed(2)),
            midDevPct: Number(midDev.toFixed(2)),
            dipBelowMinPct: Number(dip.toFixed(2)),
            spikeAboveMaxPct: Number(spike.toFixed(2))
          },
          dataUrl: dataUrl
        };
      });
    }

    return {
      start: start,
      relayout: relayout,
      stop: stop,
      jumpTo: function (sec) {
        simTime = sec;
        renderAt(sec);
      },
      evalAt: function (sec) {
        simTime = sec;
        renderAt(sec);
      },
      getSimTime: function () { return simTime; },
      simulateHidden: function (hiddenSec) {
        hiddenAtMs = Date.now() - Math.round(hiddenSec * 1000);
        if (hiddenAtMs > 0) {
          var elapsed = (Date.now() - hiddenAtMs) / 1000;
          hiddenAtMs = 0;
          simTime += elapsed;
          lastTs = 0;
          renderAt(simTime);
          ensureRunning();
        }
      },
      getScheduleEvents: function () {
        if (scheduledHorizon < 70) extendScheduleTo(70);
        return swapEventsLog.slice();
      },
      getState: getState,
      getSlotSummary: getSlotSummary,
      getMemoryStats: getMemoryStats,
      whenPrepared: function () {
        return readyAllPromise;
      },
      renderV12Strip: renderV12Strip,
      setForceOverlap: function (on) {
        forceOverlapMode = !!on;
        for (var si = 0; si < slots.length; si += 1) slots[si].segId = -1;
        renderAt(simTime);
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
            faceHNorm: m.faceHNorm,
            yaw: m.landmarks ? m.landmarks.yaw : 0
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
  var lastLayoutW = window.innerWidth;
  var lastLayoutH = window.innerHeight;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      var nw = window.innerWidth;
      var nh = window.innerHeight;
      // Ignore mobile browser URL-bar-only vertical resize jitter so touch
      // scrolling on a phone never resets or rebuilds the page!
      if (nw === lastLayoutW && Math.abs(nh - lastLayoutH) < 150) return;
      lastLayoutW = nw;
      lastLayoutH = nh;
      renderAll(false);
      portraitSky.relayout();
    }, 120);
  });

  window.__sb = {
    setCount: function (n) { count = n; page = 0; renderAll(true); },
    setPage: function (p) { page = p; renderRowsOnly(); },
    pageCount: function () { return Math.max(1, currentPages.length); },
    jumpTo: function (sec) { portraitSky.jumpTo(sec); },
    evalAt: function (sec) { portraitSky.evalAt(sec); },
    getSimTime: function () { return portraitSky.getSimTime(); },
    simulateHidden: function (sec) { portraitSky.simulateHidden(sec); },
    getScheduleEvents: function () { return portraitSky.getScheduleEvents(); },
    getPortraits: function () { return portraitSky.getState(); },
    getSlots: function () { return portraitSky.getSlotSummary(); },
    getRoster: function () {
      return currentEveningRoster.map(function (r) {
        return { face: r.face, isOwn: r.isOwn, singer: r.singer.name };
      });
    },
    getMemory: function () { return portraitSky.getMemoryStats(); },
    whenPrepared: function () { return portraitSky.whenPrepared(); },
    renderV12Strip: function (way, a, b, seed) { return portraitSky.renderV12Strip(way, a, b, seed); },
    setForceOverlap: function (on) { portraitSky.setForceOverlap(on); },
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
  faceHints,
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
  <script>window.__SB_FACES=${JSON.stringify(faceAssets)};window.__SB_FACE_HINTS=${JSON.stringify(faceHints)};</script>
  <script>${partyBundle}</script>
  <script>${pageScript}</script>
</body>
</html>`
}

const { css: brandCss, glassDataUrl } = inlineBrandCss()
const faceAssets = loadFaceAssets()
const faceHints = loadFaceHints(Object.keys(faceAssets.faces))
const partyBundle = await buildRealPartyBundle()

const htmlB = buildPageHtml({
  title: 'MercuryPitch Scoreboard (B)',
  brandCss,
  pageCss: proposalBStyle(glassDataUrl),
  faceAssets,
  faceHints,
  partyBundle,
  pageScript: proposalBRuntimeJs(),
})

const pathB = join(OUT, 'b.html')
writeFileSync(pathB, htmlB, 'utf8')
console.log(
  `built ${pathB} (${Math.round(Buffer.byteLength(htmlB) / 1024)} KB, ${Object.keys(faceAssets.faces).length} portraits embedded)`,
)
