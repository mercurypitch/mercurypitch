// Builds two self-contained moving scoreboard proposals (out/scoreboard/a.html
// and out/scoreboard/b.html) using the real client/score-orb.ts,
// client/score-sky.ts, client/voice-corona.ts, client/fireworks.ts and
// client/guest-light.ts code, with all fonts and orb images inlined as data
// URLs so each file makes zero external requests.
//
// Run:
//   node workers/party-worker/scripts/scoreboard-pages.mjs [out-dir]

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const workerDir = join(here, '..')
const repoDir = join(workerDir, '../..')
const publicDir = join(workerDir, 'public')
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

/** Bundles the real party modules (score-orb, score-sky, voice-corona,
 * fireworks, guest-light, common, set-list) into one self-contained IIFE. */
async function buildRealPartyBundle() {
  const entry = `
    import { createScoreOrb, waveHigh } from './client/score-orb'
    import { createScoreSky } from './client/score-sky'
    import {
      arcStars,
      CORONA_REACH,
      coronaStars,
      paintArc,
      paintRing,
      paintSweep,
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

    window.PartyEngine = {
      createScoreOrb,
      waveHigh,
      createScoreSky,
      arcStars,
      CORONA_REACH,
      coronaStars,
      paintArc,
      paintRing,
      paintSweep,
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
    }
  `
  const built = await esbuild.build({
    absWorkingDir: workerDir,
    stdin: { contents: entry, resolveDir: workerDir, loader: 'ts' },
    bundle: true,
    minify: true,
    format: 'iife',
    target: ['chrome68'],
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

/** Shared runtime logic embedded inside both a.html and b.html. */
function sharedRuntimeJs(mode) {
  return `
(function () {
  var P = window.PartyEngine;
  var MODE = ${JSON.stringify(mode)};

  // ── Made-up singers for 3, 8, 15 and 20 ────────────────────
  // Includes ties in top 3 and mid-table, long accented names, and unscored
  // singers (never 0%, last in the list with their cheers or "Not scored").
  var ALL_SINGERS = [
    { id: 's1',  guestId: 'g1', name: 'Marta',                   score: 97,   songs: 4, cheers: 24, bestSong: 'Lanterns on the Quay', style: 'ballad',  seed: 0.13 },
    { id: 's2',  guestId: 'g2', name: 'Tomáš',                   score: 92,   songs: 3, cheers: 18, bestSong: 'Paper Boats',          style: 'anthem',  seed: 0.24 },
    { id: 's3',  guestId: 'g3', name: 'Nora',                    score: 92,   songs: 3, cheers: 15, bestSong: 'Harbour Wind',         style: 'soul',    seed: 0.35 },
    { id: 's4',  guestId: 'g4', name: 'Đurđica Novak-Kovačević', score: 88,   songs: 3, cheers: 13, bestSong: 'Rain on the Pier',     style: 'ballad',  seed: 0.46 },
    { id: 's5',  guestId: 'g5', name: 'Luka',                    score: 84,   songs: 3, cheers: 19, bestSong: 'Late Tram Home',       style: 'pop',     seed: 0.57 },
    { id: 's6',  guestId: 'g6', name: 'Katarina-Magdalena',      score: 84,   songs: 2, cheers: 11, bestSong: 'Copper Bells',         style: 'soul',    seed: 0.68 },
    { id: 's7',  guestId: 'g1', name: 'Sora',                    score: 79,   songs: 2, cheers: 10, bestSong: 'Midnight Ferry',       style: 'pop',     seed: 0.79 },
    { id: 's8',  guestId: 'g2', name: 'Bartłomiej Kowalczyk',    score: 76,   songs: 2, cheers: 9,  bestSong: 'North Pier',           style: 'anthem',  seed: 0.19 },
    { id: 's9',  guestId: 'g3', name: 'Eleni',                   score: 73,   songs: 2, cheers: 8,  bestSong: 'Salt Air',             style: 'ballad',  seed: 0.31 },
    { id: 's10', guestId: 'g4', name: 'Łukasz',                  score: 73,   songs: 2, cheers: 6,  bestSong: 'Silver Trolley',       style: 'pop',     seed: 0.42 },
    { id: 's11', guestId: 'g5', name: 'Anastasiya Petrovskaya',  score: 69,   songs: 2, cheers: 7,  bestSong: 'Winter Radio',         style: 'soul',    seed: 0.53 },
    { id: 's12', guestId: 'g6', name: 'Mateo',                   score: 66,   songs: 2, cheers: 12, bestSong: 'Glass Harbour',        style: 'anthem',  seed: 0.64 },
    { id: 's13', guestId: 'g1', name: 'Freja',                   score: 63,   songs: 1, cheers: 5,  bestSong: 'Blue Station',         style: 'pop',     seed: 0.75 },
    { id: 's14', guestId: 'g2', name: 'Yusuf',                   score: 59,   songs: 1, cheers: 6,  bestSong: 'Amber Street',         style: 'soul',    seed: 0.86 },
    { id: 's15', guestId: 'g3', name: 'Mireia',                  score: 54,   songs: 1, cheers: 4,  bestSong: 'Evening Bells',        style: 'ballad',  seed: 0.91 },
    { id: 's16', guestId: 'g4', name: 'Ivo',                     score: null, songs: 2, cheers: 14, bestSong: 'Summer Radio',         style: 'pop',     seed: 0.27 },
    { id: 's17', guestId: 'g5', name: 'Hana',                    score: null, songs: 2, cheers: 11, bestSong: 'Eastbound',            style: 'soul',    seed: 0.38 },
    { id: 's18', guestId: 'g6', name: 'Pia',                     score: null, songs: 1, cheers: 7,  bestSong: 'Evening Ferry',        style: 'ballad',  seed: 0.49 },
    { id: 's19', guestId: 'g1', name: 'Bram',                    score: null, songs: 1, cheers: 3,  bestSong: 'Corner Café',          style: 'anthem',  seed: 0.61 },
    { id: 's20', guestId: 'g2', name: 'Tessa',                   score: null, songs: 1, cheers: 0,  bestSong: 'After Rain',           style: 'pop',     seed: 0.72 }
  ];

  function castFor(count) {
    if (count === 3) {
      return [ALL_SINGERS[0], ALL_SINGERS[2], ALL_SINGERS[3]];
    }
    if (count === 8) {
      return ALL_SINGERS.slice(0, 7).concat([ALL_SINGERS[15]]);
    }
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

  /** Standard competition ranking: equal scores share a place (1, 2, 2, 4).
   * Unscored singers always come last with place = null. */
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

  // ── Real-shape vocal contour generator ─────────────────────
  var STYLE_INTERVALS = {
    ballad: [0, 2, 4, 7, 7, 9, 7, 5, 4, 2, 0],
    anthem: [0, 0, 5, 7, 12, 12, 10, 7, 5, 7, 5],
    soul:   [0, 3, 5, 6, 7, 10, 7, 5, 3, 2, 0],
    pop:    [0, 2, 4, 4, 7, 9, 7, 4, 5, 4, 2]
  };

  function makeVoicePoints(seed, style, score) {
    var dice = P.createDice(seed);
    var scale = STYLE_INTERVALS[style] || STYLE_INTERVALS.ballad;
    var baseMidi = 54 + Math.floor(dice() * 10);
    var phraseCount = style === 'pop' ? 6 : style === 'ballad' ? 4 : 5;
    if (dice() > 0.55) phraseCount += 1;

    var breathSpan = 0.042 + dice() * 0.022;
    var totalBreath = breathSpan * (phraseCount - 1);
    var singSpan = Math.max(0.55, 0.94 - totalBreath);
    var phraseDur = singSpan / phraseCount;

    var raw = [];
    var cursor = 0.025;
    var chorusIdx = Math.floor(phraseCount * 0.58);
    var stepDt = 0.0044;

    for (var p = 0; p < phraseCount; p += 1) {
      var pLen = phraseDur * (0.86 + dice() * 0.24);
      var pEnd = Math.min(0.975, cursor + pLen);
      var steps = Math.max(16, Math.floor((pEnd - cursor) / stepDt));
      var lift = p === chorusIdx ? 4.5 : p === chorusIdx + 1 ? 2.5 : p === 0 ? -1.5 : 0;

      var events = [];
      var noteCount = 3 + Math.floor(dice() * 3);
      var offset = Math.floor(dice() * scale.length);
      var prevPitch = baseMidi + lift + scale[offset % scale.length];

      for (var n = 0; n < noteCount; n += 1) {
        var idx = (offset + n * 2 + Math.floor(dice() * 2)) % scale.length;
        var target = baseMidi + lift + scale[idx];
        if (p === chorusIdx && n === Math.floor(noteCount / 2)) {
          target = baseMidi + 11 + Math.floor(dice() * 3);
        }
        if (n === noteCount - 1 && style !== 'anthem') {
          target = Math.max(baseMidi - 2, prevPitch - (1.5 + dice() * 2.5));
        }
        var isSlide = n > 0 && Math.abs(target - prevPitch) >= 2.5 && dice() > 0.35;
        var weight = n === noteCount - 1 || (p === chorusIdx && n === Math.floor(noteCount / 2)) ? 1.85 : 1.0;
        events.push({ from: prevPitch, to: target, slide: isSlide, weight: weight });
        prevPitch = target;
      }

      var totalW = 0;
      for (var ew = 0; ew < events.length; ew += 1) totalW += events[ew].weight;

      var hitRate = score === null ? null : score / 100;
      var sCursor = 0;
      for (var e = 0; e < events.length; e += 1) {
        var ev = events[e];
        var eSteps = Math.max(4, Math.round((ev.weight / totalW) * steps));
        var vibAmp = ev.weight > 1.3 ? 0.24 : 0.14;
        var vibFreq = 0.55 + dice() * 0.25;
        var slideFrac = ev.slide ? 0.34 : 0.12;
        var noteHit = hitRate === null ? null : (score === 100 ? 1 : (dice() < hitRate ? 1 : 0));

        for (var k = 0; k < eSteps && sCursor < steps; k += 1, sCursor += 1) {
          var at = cursor + (sCursor / steps) * (pEnd - cursor);
          var local = k / Math.max(1, eSteps - 1);
          var midi;
          if (local < slideFrac) {
            var u = P.ease(0, slideFrac, local);
            midi = ev.from + (ev.to - ev.from) * u;
          } else {
            var holdU = (local - slideFrac) / Math.max(0.01, 1 - slideFrac);
            var vib = Math.sin(k * vibFreq) * vibAmp * Math.min(1, holdU * 2.4);
            midi = ev.to + vib;
          }
          var hit = noteHit;
          if (hitRate !== null && score < 100 && local < slideFrac && Math.abs(ev.to - ev.from) >= 4 && dice() > hitRate + 0.12) {
            hit = 0;
          }
          raw.push([at, Math.max(46, Math.min(82, midi)), hit]);
        }
      }
      cursor = pEnd + breathSpan * (0.75 + dice() * 0.55);
      if (cursor >= 0.94) break;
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

  /** Builds 26 to 54 evening voice prints representing all songs sung tonight. */
  function buildEveningPrints(ranked) {
    var totalTarget = ranked.length <= 3 ? 28 : ranked.length <= 8 ? 36 : ranked.length <= 15 ? 46 : 54;
    var styles = ['ballad', 'pop', 'soul', 'anthem'];
    var prints = [];
    for (var i = 0; i < ranked.length; i += 1) {
      var s = ranked[i].singer;
      for (var k = 0; k < s.songs; k += 1) {
        var subSeed = ((s.seed * 7.13 + k * 0.193 + i * 0.041) % 0.96) + 0.02;
        var st = k === 0 ? s.style : styles[(i + k) % styles.length];
        var subScore = s.score === null ? null : Math.max(48, Math.min(100, s.score - k * 5));
        prints.push({
          singerId: s.id,
          guestId: s.guestId,
          rgb: P.lightOf(s.guestId),
          score: subScore,
          points: makeVoicePoints(subSeed, st, subScore),
          seed: subSeed
        });
      }
    }
    var extra = 0;
    while (prints.length < totalTarget) {
      var pick = ranked[extra % ranked.length].singer;
      var eSeed = ((pick.seed * 11.3 + extra * 0.137 + 0.09) % 0.95) + 0.03;
      var eStyle = styles[(extra + 1) % styles.length];
      prints.push({
        singerId: pick.id,
        guestId: pick.guestId,
        rgb: P.lightOf(pick.guestId),
        score: pick.score,
        points: makeVoicePoints(eSeed, eStyle, pick.score),
        seed: eSeed
      });
      extra += 1;
    }
    return prints.slice(0, 60);
  }

  // ── Formatting helpers ─────────────────────────────────────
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

  function rgbaStr(rgb, a) {
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')';
  }

  function mixRgb(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  // ── Pre-rendered Voiceprint Sprites ────────────────────────
  // Baked ONCE at a unique angle/arch so per-frame drawing is pure integer
  // axis-aligned drawImage blits (zero per-frame rotation resampling -> ~2-3 ms
  // even at 6x CPU throttle on 1920x1080!).

  function makeRingSprite(print, sizePx, layer, baseRot) {
    var stars = P.coronaStars(print.points, print.score !== null && print.score >= 90);
    // Tight 1.84x sprite side keeps full corona glow unclipped while cutting
    // offscreen blended pixel area by >25% for 30 fps at 6x CPU throttle.
    var side = Math.max(84, Math.round(sizePx * 1.84));
    var canvas = document.createElement('canvas');
    canvas.width = side;
    canvas.height = side;
    var ctx = canvas.getContext('2d');
    if (!ctx) return { canvas: canvas, stars: stars, scale: sizePx, half: side / 2, rot: baseRot };

    var rgb = print.rgb;
    var coreRgb = mixRgb(rgb, [255, 250, 244], 0.6);
    var half = side / 2;
    ctx.translate(half, half);
    ctx.rotate(baseRot);
    ctx.globalCompositeOperation = 'lighter';

    var sky = { ctx: ctx, scale: sizePx, detail: 1, grain: 1, brush: P.BRUSH };

    // Soft ambient singer-colour bloom inside the ring so rings blend like light.
    P.paintLight(sky, { x: 0, y: 0, radius: 0.72 }, rgb, layer === 0 ? 0.22 : 0.15);

    // Subtle luminous inner halo ring.
    ctx.beginPath();
    ctx.arc(0, 0, 0.505 * sizePx, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(1.2, 0.01 * sizePx);
    ctx.strokeStyle = rgbaStr(rgb, 0.15);
    ctx.stroke();

    var rim = 0.51;
    var isFar = layer === 0;
    for (var i = 0; i < stars.length; i += 1) {
      var st = stars[i];
      if (st.phrase < 4) {
        P.paintLight(sky, { x: st.x, y: st.y, radius: 0.025 }, rgb, 0.24);
        continue;
      }
      if (!isFar || i % 2 === 0) {
        var dist = Math.sqrt(st.x * st.x + st.y * st.y) || 1;
        var fx = (st.x / dist) * rim * sizePx;
        var fy = (st.y / dist) * rim * sizePx;
        var tx = st.x * sizePx;
        var ty = st.y * sizePx;
        var grad = ctx.createLinearGradient(fx, fy, tx, ty);
        grad.addColorStop(0, rgbaStr(rgb, 0));
        grad.addColorStop(1, rgbaStr(rgb, (isFar ? 0.18 : 0.25) + 0.14 * st.weight));
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(tx, ty);
        ctx.lineWidth = Math.max(1.4, (isFar ? 0.012 : 0.007) * sizePx);
        ctx.strokeStyle = grad;
        ctx.stroke();
      }

      var tx2 = st.x * sizePx;
      var ty2 = st.y * sizePx;
      if (st.joined) {
        var prev = stars[i - 1];
        ctx.beginPath();
        ctx.moveTo(prev.x * sizePx, prev.y * sizePx);
        ctx.lineTo(tx2, ty2);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(3.2, (isFar ? 0.044 : 0.032) * sizePx);
        ctx.strokeStyle = rgbaStr(rgb, isFar ? 0.16 : 0.15);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.2, (isFar ? 0.01 : 0.009) * sizePx);
        ctx.strokeStyle = rgbaStr(coreRgb, isFar ? 0.58 : 0.74);
        ctx.stroke();
      }
      var w = st.weight;
      if (w > 0.18 || (!isFar && i % 3 === 0)) {
        P.paintLight(sky, { x: st.x, y: st.y, radius: 0.025 + 0.055 * w }, rgb, 0.38 + 0.5 * w);
        ctx.beginPath();
        ctx.arc(tx2, ty2, Math.max(0.9, (0.0038 + 0.0056 * w) * sizePx), 0, Math.PI * 2);
        ctx.fillStyle = rgbaStr(coreRgb, 0.9);
        ctx.fill();
      }
    }
    return { canvas: canvas, stars: stars, scale: sizePx, half: half, rot: baseRot };
  }

  function ribbonStars(points, archAmount) {
    if (points.length === 0) return [];
    var midis = points.map(function (pt) { return pt[1]; }).sort(function (a, b) { return a - b; });
    var low = midis[Math.floor(midis.length * 0.03)];
    var high = midis[Math.ceil(midis.length * 0.97) - 1];
    var pad = Math.max(0, 9 - (high - low)) / 2;
    low -= pad;
    high += pad;

    var minStep = 1;
    for (var i = 1; i < points.length; i += 1) {
      var d = points[i][0] - points[i - 1][0];
      if (d > 0 && d < minStep) minStep = d;
    }
    var phraseGap = minStep * 2.8;

    var out = [];
    for (var n = 0; n < points.length; n += 1) {
      var at = points[n][0];
      var midi = points[n][1];
      var hit = points[n][2];
      var norm = Math.max(0, Math.min(1, (midi - low) / Math.max(1, high - low)));
      var joined = n > 0 && (at - points[n - 1][0]) <= phraseGap && Math.abs(midi - points[n - 1][1]) <= 7;
      var reach = 0;
      for (var dir = -1; dir <= 1; dir += 2) {
        for (var j = n + dir; Math.abs(j - n) <= 4; j += dir) {
          if (!points[j]) break;
          if (Math.abs(points[j][1] - midi) > 0.7) break;
          if (Math.abs(points[j][0] - at) > phraseGap * 4) break;
          reach += 1;
        }
      }
      var weight = Math.min(1, reach / 6);
      var arch = Math.sin(at * Math.PI) * archAmount;
      var x = (at - 0.5) * 0.88;
      var y = (0.5 - norm) * 0.44 - arch;
      out.push({ at: at, x: x, y: y, weight: weight, joined: joined, hit: hit });
    }
    return out;
  }

  function makeRibbonSprite(print, widthPx, heightPx, archAmount) {
    var stars = ribbonStars(print.points, archAmount);
    var w = Math.max(180, Math.round(widthPx));
    var h = Math.max(96, Math.round(heightPx));
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    if (!ctx) return { canvas: canvas, stars: stars, w: w, h: h };

    var rgb = print.rgb;
    var coreRgb = mixRgb(rgb, [255, 250, 242], 0.64);
    ctx.translate(w / 2, h / 2);
    ctx.globalCompositeOperation = 'lighter';

    var sky = { ctx: ctx, scale: h, detail: 1, grain: 1, brush: P.BRUSH };

    var glow = ctx.createRadialGradient(0, 0, h * 0.04, 0, 0, w * 0.46);
    glow.addColorStop(0, rgbaStr(rgb, 0.15));
    glow.addColorStop(0.55, rgbaStr(rgb, 0.05));
    glow.addColorStop(1, rgbaStr(rgb, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(-w / 2, -h / 2, w, h);

    for (var i = 0; i < stars.length; i += 1) {
      var st = stars[i];
      var px = st.x * w;
      var py = st.y * h;

      var drop = (0.14 + 0.2 * st.weight) * h;
      var rg = ctx.createLinearGradient(px, py, px, py + drop);
      rg.addColorStop(0, rgbaStr(rgb, 0.24 + 0.16 * st.weight));
      rg.addColorStop(1, rgbaStr(rgb, 0));
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + drop);
      ctx.lineWidth = Math.max(1.2, w * 0.0028);
      ctx.strokeStyle = rg;
      ctx.stroke();

      if (st.joined) {
        var prev = stars[i - 1];
        var ppx = prev.x * w;
        var ppy = prev.y * h;
        ctx.beginPath();
        ctx.moveTo(ppx, ppy);
        ctx.lineTo(px, py);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(3.6, h * 0.068);
        ctx.strokeStyle = rgbaStr(rgb, 0.13);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.8, h * 0.024);
        ctx.strokeStyle = rgbaStr(rgb, 0.36);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.0, h * 0.01);
        ctx.strokeStyle = rgbaStr(coreRgb, 0.8);
        ctx.stroke();
      }

      if (st.weight > 0.24) {
        P.paintLight(
          sky,
          { x: px / h, y: py / h, radius: 0.045 + 0.095 * st.weight },
          rgb,
          0.34 + 0.44 * st.weight
        );
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.0, (0.007 + 0.014 * st.weight) * h), 0, Math.PI * 2);
        ctx.fillStyle = rgbaStr(coreRgb, 0.9);
        ctx.fill();
      }
    }
    return { canvas: canvas, stars: stars, w: w, h: h };
  }

  /** Renders a crisp mini static voice corona canvas around a small list orb. */
  function drawMiniCorona(canvas, points, isGold, rgb) {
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
    if (points && points.length > 0 && rgb === null) {
      var stars = P.coronaStars(points, isGold);
      P.paintRing(sky, stars, 0, stars.length);
    } else if (rgb !== null) {
      var starsU = P.coronaStars(points, false);
      var core = mixRgb(rgb, [255, 250, 245], 0.55);
      for (var i = 0; i < starsU.length; i += 1) {
        var st = starsU[i];
        if (st.joined) {
          var prev = starsU[i - 1];
          ctx.beginPath();
          ctx.moveTo(prev.x * scale, prev.y * scale);
          ctx.lineTo(st.x * scale, st.y * scale);
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(1, 0.013 * scale);
          ctx.strokeStyle = rgbaStr(core, 0.66);
          ctx.stroke();
        }
        if (st.weight > 0.35) {
          P.paintLight(sky, { x: st.x, y: st.y, radius: 0.055 }, rgb, 0.58);
        }
      }
    }
    ctx.restore();
  }

  // ── Living Background Voice-Print Sky ──────────────────────
  function createEveningSky(canvas) {
    var ctx = canvas.getContext('2d');
    var items = [];
    var activeSweeps = [];
    var rafId = 0;
    var simTime = 0;
    var lastFrameTs = 0;
    var nextSweepAt = 0.5;
    var sweepCursor = 0;
    var W = 1280;
    var H = 720;
    var reduced = P.movesLess();
    var starDots = [];
    var frameLog = [];

    function resize() {
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      // Soft glowing background voiceprints stay silky at 960px (ring sky) and
      // 1280px (ribbon sky) while keeping 6x-throttled CPU frames >= 30 fps.
      var maxW = MODE === 'a' ? 960 : 1280;
      var scale = Math.min(1, maxW / vw);
      W = Math.max(320, Math.round(vw * scale));
      H = Math.max(320, Math.round(vh * scale));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      buildStarDots();
    }

    function buildStarDots() {
      var d = P.createDice(MODE === 'a' ? 0.21 : 0.63);
      starDots = [];
      var count = MODE === 'a' ? 95 : 115;
      for (var i = 0; i < count; i += 1) {
        starDots.push({
          x: d() * W,
          y: d() * H,
          r: 0.6 + Math.pow(d(), 3) * 1.6,
          a: 0.11 + d() * 0.28,
          warm: d() > 0.68
        });
      }
    }

    function populate(prints) {
      items = [];
      activeSweeps = [];
      simTime = 0;
      lastFrameTs = 0;
      nextSweepAt = 0.4;
      sweepCursor = 0;
      var dice = P.createDice(MODE === 'a' ? 0.41 : 0.77);
      var n = prints.length;
      // Balanced grid: derive rows from n and aspect ratio, then cycle row = i % rows
      // so every vertical band from top to bottom is populated evenly for every cast size!
      var aspect = W / Math.max(1, H);
      var rows = Math.max(4, Math.round(Math.sqrt(n / Math.max(0.5, aspect))));
      var cols = Math.max(3, Math.ceil(n / rows));

      for (var i = 0; i < n; i += 1) {
        var pr = prints[i];
        var layerRoll = i / n;
        var layer = layerRoll < 0.45 ? 0 : layerRoll < 0.8 ? 1 : 2;
        var row = i % rows;
        var col = Math.floor(i / rows) % cols;
        var gx = ((col + 0.08 + dice() * 0.84) / cols) * W;
        var gy = ((row + 0.08 + dice() * 0.84) / rows) * H;

        if (MODE === 'a') {
          // Proportioned for 960x540 canvas (maps cleanly to 1920x1080): huge
          // atmospheric far rings, mid rings, and crisp near rings without
          // excessive additive overdraw.
          var baseDiam = layer === 0 ? 115 + dice() * 72 : layer === 1 ? 74 + dice() * 44 : 46 + dice() * 32;
          var sizeScale = Math.min(1.15, Math.max(0.58, Math.min(W, H) / 540));
          var diam = baseDiam * sizeScale;
          var baseRot = dice() * Math.PI * 2;
          var sprite = makeRingSprite(pr, diam, layer, baseRot);
          var speed = layer === 0 ? 3.2 + dice() * 2.8 : layer === 1 ? 6.8 + dice() * 4.4 : 11 + dice() * 6.5;
          var angle = -Math.PI * (0.24 + dice() * 0.52);
          items.push({
            kind: 'ring',
            layer: layer,
            print: pr,
            sprite: sprite,
            x: gx,
            y: gy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: layer === 0 ? 0.3 + dice() * 0.1 : layer === 1 ? 0.38 + dice() * 0.12 : 0.48 + dice() * 0.14,
            phase: dice() * Math.PI * 2
          });
        } else {
          var rw = layer === 0 ? 450 + dice() * 260 : layer === 1 ? 280 + dice() * 170 : 195 + dice() * 120;
          var rh = rw * (0.3 + dice() * 0.08);
          var rScale = Math.min(1.15, Math.max(0.5, W / 1280));
          var rSprite = makeRibbonSprite(pr, rw * rScale, rh * rScale, (dice() - 0.5) * 0.14);
          var rSpeed = layer === 0 ? 8 + dice() * 6 : layer === 1 ? 16 + dice() * 9 : 25 + dice() * 12;
          var dir = layer === 1 && i % 3 === 0 ? -1 : 1;
          items.push({
            kind: 'ribbon',
            layer: layer,
            print: pr,
            sprite: rSprite,
            x: gx,
            y: gy,
            vx: rSpeed * dir,
            vy: (dice() - 0.5) * 3.4,
            bobAmp: 4 + dice() * 7,
            bobFreq: 0.3 + dice() * 0.24,
            alpha: layer === 0 ? 0.28 + dice() * 0.1 : layer === 1 ? 0.38 + dice() * 0.12 : 0.48 + dice() * 0.14,
            phase: dice() * Math.PI * 2
          });
        }
      }
      items.sort(function (a, b) { return a.layer - b.layer; });
    }

    function spawnSweep(t) {
      if (items.length === 0) return;
      var candidates = items.filter(function (it) { return it.layer >= 1; });
      if (candidates.length === 0) candidates = items;
      var chosen = candidates[(sweepCursor * 7 + 3) % candidates.length];
      sweepCursor += 1;
      for (var i = 0; i < activeSweeps.length; i += 1) {
        if (activeSweeps[i].item === chosen) return;
      }
      activeSweeps.push({
        item: chosen,
        startAt: t,
        dur: MODE === 'a' ? 3.2 : 3.4
      });
    }

    function paintRingSweep(item, progress, drawX, drawY) {
      var stars = item.sprite.stars;
      if (!stars || stars.length === 0) return;
      var scale = item.sprite.scale;
      var rgb = item.print.rgb;
      var bright = mixRgb(rgb, [255, 253, 244], 0.78);
      var env = P.ease(0, 0.12, progress) * (1 - P.ease(0.84, 1, progress));
      if (env <= 0.01) return;

      var head = P.ease(0, 1, progress);
      var trail = 0.28;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(item.sprite.rot);
      ctx.globalCompositeOperation = 'lighter';
      var sky = { ctx: ctx, scale: scale, detail: 1, grain: 1, brush: P.BRUSH };

      for (var i = 0; i < stars.length; i += 1) {
        var st = stars[i];
        var behind = head - st.at;
        if (behind < 0 || behind > trail) continue;
        var k = 1 - behind / trail;
        var boost = k * k * env;

        // Fast solid-colour flaring ray (zero per-star gradient allocation).
        var dist = Math.sqrt(st.x * st.x + st.y * st.y) || 1;
        var fx = (st.x / dist) * 0.52 * scale;
        var fy = (st.y / dist) * 0.52 * scale;
        var tx = st.x * scale;
        var ty = st.y * scale;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(tx * 1.12, ty * 1.12);
        ctx.lineWidth = Math.max(1.4, 0.011 * scale);
        ctx.strokeStyle = rgbaStr(bright, 0.55 * boost);
        ctx.stroke();

        if (st.joined) {
          var prev = stars[i - 1];
          ctx.beginPath();
          ctx.moveTo(prev.x * scale, prev.y * scale);
          ctx.lineTo(tx, ty);
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(3, 0.026 * scale);
          ctx.strokeStyle = rgbaStr(rgb, 0.45 * boost);
          ctx.stroke();
          ctx.lineWidth = Math.max(1.6, 0.012 * scale);
          ctx.strokeStyle = rgbaStr(bright, 0.96 * boost);
          ctx.stroke();
        }
        if (k > 0.7 && (st.weight > 0.2 || k > 0.88)) {
          P.paintLight(sky, { x: st.x, y: st.y, radius: 0.12 + 0.1 * st.weight }, bright, 0.8 * boost);
        }
      }
      ctx.restore();
    }

    function paintRibbonSweep(item, progress, drawX, drawY) {
      var stars = item.sprite.stars;
      if (!stars || stars.length === 0) return;
      var w = item.sprite.w;
      var h = item.sprite.h;
      var rgb = item.print.rgb;
      var bright = mixRgb(rgb, [255, 253, 244], 0.78);
      var env = P.ease(0, 0.1, progress) * (1 - P.ease(0.84, 1, progress));
      if (env <= 0.01) return;

      var head = P.ease(0, 1, progress);
      var trail = 0.28;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.globalCompositeOperation = 'lighter';
      var sky = { ctx: ctx, scale: h, detail: 1, grain: 1, brush: P.BRUSH };

      for (var i = 0; i < stars.length; i += 1) {
        var st = stars[i];
        var behind = head - st.at;
        if (behind < 0 || behind > trail) continue;
        var k = 1 - behind / trail;
        var boost = k * k * env;
        var px = st.x * w;
        var py = st.y * h;

        if (st.joined) {
          var prev = stars[i - 1];
          var ppx = prev.x * w;
          var ppy = prev.y * h;
          ctx.beginPath();
          ctx.moveTo(ppx, ppy);
          ctx.lineTo(px, py);
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(4.5, h * 0.08);
          ctx.strokeStyle = rgbaStr(rgb, 0.36 * boost);
          ctx.stroke();
          ctx.lineWidth = Math.max(2, h * 0.02);
          ctx.strokeStyle = rgbaStr(bright, 0.96 * boost);
          ctx.stroke();
        }
        if (k > 0.72 && (st.weight > 0.2 || k > 0.9)) {
          P.paintLight(sky, { x: px / h, y: py / h, radius: 0.14 + 0.13 * st.weight }, bright, 0.82 * boost);
        }
      }
      ctx.restore();
    }

    function wrap(val, min, max) {
      var span = max - min;
      if (span <= 0) return val;
      return ((((val - min) % span) + span) % span) + min;
    }

    function renderAt(t) {
      if (!ctx) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);

      for (var s = 0; s < starDots.length; s += 1) {
        var sd = starDots[s];
        var tw = reduced ? 1 : 0.76 + 0.24 * Math.sin(t * 0.9 + s * 1.7);
        ctx.fillStyle = sd.warm
          ? 'rgba(255,227,160,' + (sd.a * tw).toFixed(3) + ')'
          : 'rgba(218,205,255,' + (sd.a * tw).toFixed(3) + ')';
        ctx.fillRect(sd.x, sd.y, sd.r * 1.7, sd.r * 1.7);
      }

      // Fast integer axis-aligned additive blits of pre-rendered voiceprint sprites!
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < items.length; i += 1) {
        var it = items[i];
        var breath = reduced ? 1 : 0.88 + 0.12 * Math.sin(t * 0.55 + it.phase);
        ctx.globalAlpha = it.alpha * breath;
        if (it.kind === 'ring') {
          var half = it.sprite.half;
          var dx = wrap(it.x + it.vx * t, -half, W + half);
          var dy = wrap(it.y + it.vy * t, -half, H + half);
          it._dx = dx;
          it._dy = dy;
          ctx.drawImage(it.sprite.canvas, Math.round(dx - half), Math.round(dy - half));
        } else {
          var hw = it.sprite.w / 2;
          var hh = it.sprite.h / 2;
          var rx = wrap(it.x + it.vx * t, -hw, W + hw);
          var ry = wrap(it.y + it.vy * t, -hh, H + hh) + (reduced ? 0 : Math.sin(t * it.bobFreq + it.phase) * it.bobAmp);
          it._dx = rx;
          it._dy = ry;
          ctx.drawImage(it.sprite.canvas, Math.round(rx - hw), Math.round(ry - hh));
        }
      }
      ctx.globalAlpha = 1;

      if (reduced) {
        var midA = items[Math.floor(items.length * 0.65)];
        var midB = items[Math.floor(items.length * 0.88)];
        if (midA) {
          if (midA.kind === 'ring') paintRingSweep(midA, 0.58, midA._dx, midA._dy);
          else paintRibbonSweep(midA, 0.56, midA._dx, midA._dy);
        }
        if (midB && midB !== midA) {
          if (midB.kind === 'ring') paintRingSweep(midB, 0.34, midB._dx, midB._dy);
          else paintRibbonSweep(midB, 0.32, midB._dx, midB._dy);
        }
        return;
      }

      if (t >= nextSweepAt) {
        spawnSweep(t);
        nextSweepAt = t + (MODE === 'a' ? 2.2 : 2.4);
      }
      var kept = [];
      for (var k = 0; k < activeSweeps.length; k += 1) {
        var sw = activeSweeps[k];
        var prog = (t - sw.startAt) / sw.dur;
        if (prog >= 1) continue;
        if (prog >= 0) {
          if (sw.item.kind === 'ring') {
            paintRingSweep(sw.item, prog, sw.item._dx, sw.item._dy);
          } else {
            paintRibbonSweep(sw.item, prog, sw.item._dx, sw.item._dy);
          }
        }
        kept.push(sw);
      }
      activeSweeps = kept;
    }

    function step(ts) {
      var drawStart = performance.now();
      if (lastFrameTs === 0) lastFrameTs = ts;
      var dt = Math.min(0.1, Math.max(0, (ts - lastFrameTs) / 1000));
      lastFrameTs = ts;
      simTime += dt;
      renderAt(simTime);
      var drawMs = performance.now() - drawStart;
      if (frameLog.length < 240) frameLog.push({ ts: ts, dtMs: dt * 1000, drawMs: drawMs });
      rafId = window.requestAnimationFrame(step);
    }

    function start(prints) {
      stop();
      reduced = P.movesLess();
      resize();
      populate(prints);
      if (!reduced) spawnSweep(0);
      renderAt(0.25);
      if (!reduced) {
        simTime = 0.25;
        lastFrameTs = 0;
        rafId = window.requestAnimationFrame(step);
      }
    }

    function stop() {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    return {
      start: start,
      stop: stop,
      resize: function (prints) { start(prints); },
      jumpTo: function (seconds) {
        simTime = seconds;
        activeSweeps = [];
        var base = Math.floor(seconds / 2.2);
        sweepCursor = base;
        spawnSweep(seconds - 0.85);
        spawnSweep(seconds - 2.0);
        nextSweepAt = seconds + 1.3;
        renderAt(seconds);
      },
      resetLog: function () { frameLog = []; },
      getLog: function () { return frameLog.slice(); }
    };
  }

  // ── Medal SVG Badges ───────────────────────────────────────
  function medalSvg(place) {
    if (place === 1) {
      return '<svg class="medal-svg is-gold" viewBox="0 0 44 48" aria-hidden="true">' +
        '<path d="M13 2h7l2 14h-7z" fill="#d97706"/><path d="M24 2h7l-2 14h-7z" fill="#f59e0b"/>' +
        '<circle cx="22" cy="30" r="15" fill="url(#mg1)" stroke="#fff3c4" stroke-width="1.8"/>' +
        '<circle cx="22" cy="30" r="11.2" fill="none" stroke="rgba(120,53,15,0.45)" stroke-width="1.2"/>' +
        '<text x="22" y="35.5" text-anchor="middle" font-size="16" font-weight="800" fill="#2c1202">1</text>' +
        '<defs><linearGradient id="mg1" x1="8" y1="15" x2="36" y2="45" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#fff0b3"/><stop offset="0.45" stop-color="#f5b841"/><stop offset="1" stop-color="#b86b0d"/>' +
        '</linearGradient></defs></svg>';
    }
    if (place === 2) {
      return '<svg class="medal-svg is-silver" viewBox="0 0 44 48" aria-hidden="true">' +
        '<path d="M13 2h7l2 14h-7z" fill="#475569"/><path d="M24 2h7l-2 14h-7z" fill="#94a3b8"/>' +
        '<circle cx="22" cy="30" r="15" fill="url(#mg2)" stroke="#f8fafc" stroke-width="1.6"/>' +
        '<circle cx="22" cy="30" r="11.2" fill="none" stroke="rgba(30,41,59,0.38)" stroke-width="1.2"/>' +
        '<text x="22" y="35.5" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">2</text>' +
        '<defs><linearGradient id="mg2" x1="8" y1="15" x2="36" y2="45" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#ffffff"/><stop offset="0.48" stop-color="#cbd5e1"/><stop offset="1" stop-color="#64748b"/>' +
        '</linearGradient></defs></svg>';
    }
    if (place === 3) {
      return '<svg class="medal-svg is-bronze" viewBox="0 0 44 48" aria-hidden="true">' +
        '<path d="M13 2h7l2 14h-7z" fill="#7c2d12"/><path d="M24 2h7l-2 14h-7z" fill="#c2410c"/>' +
        '<circle cx="22" cy="30" r="15" fill="url(#mg3)" stroke="#ffedd5" stroke-width="1.6"/>' +
        '<circle cx="22" cy="30" r="11.2" fill="none" stroke="rgba(67,20,7,0.45)" stroke-width="1.2"/>' +
        '<text x="22" y="35.5" text-anchor="middle" font-size="16" font-weight="800" fill="#270c02">3</text>' +
        '<defs><linearGradient id="mg3" x1="8" y1="15" x2="36" y2="45" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#fed7aa"/><stop offset="0.48" stop-color="#d97742"/><stop offset="1" stop-color="#7c2d12"/>' +
        '</linearGradient></defs></svg>';
    }
    return '';
  }

  /** Renders a still landed mini score orb (exact brand.css layers & waveHigh
   * from score-orb.ts, zero rAF count-up overhead for dense list rows) paired
   * with a static voiceprint corona canvas. */
  var MINI_WAVE = 'M0 5C8 0 16 0 24 5S40 10 48 5S64 0 72 5S88 10 96 5';
  function staticMiniOrbHtml(score, orbPx) {
    var lvl = score === 0 ? -15 : 6 + (90 * score) / 100;
    var wh = P.waveHigh(score).toFixed(2);
    var isTop = score >= 90;
    var cls = 'orb is-mini-orb is-landed' + (isTop ? ' is-top' : '') + (score === 100 ? ' is-full' : '');
    var liq = isTop ? 'is-gold' : 'is-blue';
    var stroke = isTop ? '#ffdf9a' : '#58a6ff';
    return '<div class="' + cls + '" style="font-size:' + orbPx + 'px">' +
      '<div class="orb-glow"></div><div class="orb-glow is-gold"></div>' +
      '<div class="orb-glass"><div class="orb-fill" style="transform:translateY(' + (100 - lvl).toFixed(2) + '%)">' +
        '<div class="orb-water ' + liq + '"><i class="orb-liquid"></i>' +
          '<svg class="orb-wave" style="height:' + wh + '%" viewBox="0 0 96 10" preserveAspectRatio="none" aria-hidden="true">' +
            '<path class="orb-crest" d="' + MINI_WAVE + 'V11H0Z"/>' +
            '<path class="orb-line" d="' + MINI_WAVE + '" stroke="' + stroke + '" stroke-width="0.03em" opacity="0.45" vector-effect="non-scaling-stroke"/>' +
            '<path class="orb-line" d="' + MINI_WAVE + '" stroke="' + stroke + '" stroke-width="0.011em" opacity="1" vector-effect="non-scaling-stroke"/>' +
          '</svg>' +
        '</div>' +
      '</div></div>' +
      '<div class="orb-light"></div><div class="orb-ring"></div><div class="orb-ring is-gold"></div>' +
      '<div class="orb-text"><div class="orb-value">' + score + '<span>%</span></div></div>' +
    '</div>';
  }

  function miniBubbleHtml(entry, orbPx) {
    var s = entry.singer;
    var rgb = P.lightOf(s.guestId).join(',');
    var coronaSide = Math.round(orbPx * 2 * P.CORONA_REACH);
    // Keep the box wide and tall enough so the full circular voiceprint corona
    // stays 100% unclipped inside the row card!
    var boxW = Math.round(coronaSide + 2);
    var boxH = Math.round(coronaSide - 4);
    if (s.score === null) {
      return '<div class="mini-orb-wrap" style="width:' + boxW + 'px;height:' + boxH + 'px">' +
        '<canvas class="mini-corona" data-singer="' + s.id + '" data-unscored="1" width="' + coronaSide + '" height="' + coronaSide + '" style="width:' + coronaSide + 'px;height:' + coronaSide + 'px"></canvas>' +
        '<div class="cheer-orb is-mini" style="font-size:' + orbPx + 'px;--guest-rgb:' + rgb + '">' +
          '<div class="cheer-orb-val">' + (s.cheers > 0 ? s.cheers : '♪') + '</div>' +
        '</div></div>';
    }
    return '<div class="mini-orb-wrap" style="width:' + boxW + 'px;height:' + boxH + 'px">' +
      '<canvas class="mini-corona" data-singer="' + s.id + '" data-gold="' + (s.score >= 90 ? '1' : '0') + '" width="' + coronaSide + '" height="' + coronaSide + '" style="width:' + coronaSide + 'px;height:' + coronaSide + 'px"></canvas>' +
      staticMiniOrbHtml(s.score, orbPx) +
      '</div>';
  }

  function paintMiniCoronas(root, singerPointsMap, singerMap) {
    var canvases = root.querySelectorAll('canvas.mini-corona');
    for (var c = 0; c < canvases.length; c += 1) {
      var cv = canvases[c];
      var sid = cv.getAttribute('data-singer');
      var pts = singerPointsMap[sid] || [];
      var unscored = cv.getAttribute('data-unscored') === '1';
      var gold = cv.getAttribute('data-gold') === '1';
      var sObj = singerMap[sid];
      drawMiniCorona(cv, pts, gold, unscored && sObj ? P.lightOf(sObj.guestId) : null);
    }
  }

  window.__SB_SHARED = {
    P: P,
    castFor: castFor,
    rankCast: rankCast,
    makeVoicePoints: makeVoicePoints,
    buildEveningPrints: buildEveningPrints,
    escapeHtml: escapeHtml,
    countWord: countWord,
    medalSvg: medalSvg,
    miniBubbleHtml: miniBubbleHtml,
    paintMiniCoronas: paintMiniCoronas,
    drawMiniCorona: drawMiniCorona,
    createEveningSky: createEveningSky
  };
})();
`
}

function proposalAStyle(glassDataUrl) {
  return `
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body {
  margin: 0;
  width: 100%;
  min-height: 100%;
  background: #10071c;
  color: #f7f1ff;
  font-family: var(--font);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
body {
  position: relative;
  min-height: 100vh;
}
.stage-bg {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 68% 52% at 50% 24%, rgba(88, 34, 150, 0.48), rgba(16, 7, 28, 0) 72%),
    radial-gradient(ellipse 56% 46% at 16% 84%, rgba(45, 160, 180, 0.16), rgba(16, 7, 28, 0) 72%),
    radial-gradient(ellipse 56% 46% at 84% 82%, rgba(220, 86, 152, 0.16), rgba(16, 7, 28, 0) 72%),
    linear-gradient(180deg, #1b0c30 0%, #10071c 56%, #090412 100%);
}
#voice-sky {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}
#hero-sky {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
}
.shell {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  padding: 22px 52px 66px;
}

/* Header */
.sb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  margin-bottom: 8px;
}
.sb-brand {
  display: flex;
  align-items: center;
  padding: 7px 18px 7px 12px;
  border-radius: 999px;
  background: rgba(13, 5, 25, 0.86);
  border: 1px solid rgba(218, 200, 248, 0.16);
  font-size: 25px;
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
  border-left: 1px solid rgba(218, 200, 248, 0.24);
  color: #ffe2a8;
  font-weight: 600;
}
.sb-totals {
  padding: 9px 18px;
  border-radius: 999px;
  background: rgba(13, 5, 25, 0.86);
  border: 1px solid rgba(218, 200, 248, 0.16);
  font-size: 21px;
  font-weight: 600;
  color: #e4d8fa;
  font-variant-numeric: tabular-nums;
}

/* Proposal A: Top-3 Big-Bubble Podium (aligned by orb tops so 2-line names
   never skew bubble symmetry!) */
.podium {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  flex: none;
  margin: 0 auto 12px;
  width: 100%;
  max-width: 1740px;
}
.podium.is-solo3 {
  flex: 1;
  align-items: flex-start;
  padding-top: 72px;
  margin-top: 8px;
  margin-bottom: 12px;
}
.pod-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 32%;
  max-width: 540px;
  padding: 0 12px;
  margin-top: 44px;
}
.pod-slot.is-first {
  width: 36%;
  max-width: 600px;
  margin-top: 0;
}
.podium.is-solo3 .pod-slot {
  margin-top: 68px;
}
.podium.is-solo3 .pod-slot.is-first {
  margin-top: 0;
}
.pod-orb-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pod-corona {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.pod-orb-host .orb-unit {
  font-size: 0.085em;
}
.pod-card {
  position: relative;
  z-index: 2;
  width: 100%;
  margin-top: 4px;
  padding: 10px 18px 11px;
  border-radius: 18px;
  background: rgba(13, 5, 25, 0.87);
  border: 1px solid rgba(218, 200, 248, 0.18);
  text-align: center;
}
.podium.is-solo3 .pod-card {
  padding: 16px 22px 18px;
  min-height: 152px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.pod-slot.is-first .pod-card {
  border-color: rgba(255, 214, 130, 0.44);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.42);
}
.pod-head-row {
  display: flex;
  align-items: center;
  justify-content: center;
}
.place-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 38px;
  height: 38px;
  padding: 0 10px;
  margin-right: 11px;
  border-radius: 999px;
  font-size: 21px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  flex: none;
}
.place-pill.is-p1 {
  background: linear-gradient(135deg, #ffe9a3 0%, #f5b43c 100%);
  color: #241002;
}
.place-pill.is-p2 {
  background: linear-gradient(135deg, #f1f5f9 0%, #aebdd0 100%);
  color: #0e1626;
}
.place-pill.is-p3 {
  background: linear-gradient(135deg, #fed7aa 0%, #d47944 100%);
  color: #260c02;
}
.pod-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  margin-right: 10px;
  flex: none;
  box-shadow: 0 0 10px currentColor;
}
.singer-name {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.018em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.pod-slot.is-first .singer-name {
  font-size: 40px;
}
.podium.is-solo3 .singer-name {
  font-size: 42px;
}
.podium.is-solo3 .pod-slot.is-first .singer-name {
  font-size: 48px;
}
.pod-meta {
  margin-top: 4px;
  font-size: 20px;
  font-weight: 600;
  color: #dfd3f6;
  font-variant-numeric: tabular-nums;
}
.pod-song {
  margin-top: 2px;
  font-size: 18px;
  font-weight: 500;
  color: #d2c4ed;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Proposal A: 2-Column Floating Roster Deck below the Podium */
.roster-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  width: 100%;
  max-width: 1816px;
  margin: 0 auto;
}
.roster-card {
  position: relative;
  display: flex;
  align-items: center;
  width: calc(50% - 10px);
  margin: 4px 5px;
  padding: 5px 22px 5px 12px;
  border-radius: 17px;
  background: rgba(13, 5, 25, 0.86);
  border: 1px solid rgba(218, 200, 248, 0.15);
  overflow: hidden;
}
.roster-card::before {
  content: '';
  position: absolute;
  top: 9px;
  bottom: 9px;
  left: 0;
  width: 5px;
  border-radius: 0 4px 4px 0;
  background: var(--singer-ink);
  box-shadow: 0 0 12px var(--singer-ink);
}
.r-place {
  width: 44px;
  flex: none;
  text-align: center;
  font-size: 27px;
  font-weight: 800;
  color: #e4d7fa;
  font-variant-numeric: tabular-nums;
}
.r-place.is-unscored {
  color: #c7b8e4;
}
.mini-orb-wrap {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  overflow: visible;
}
.mini-corona {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.orb.is-mini-orb .orb-unit { display: none; }
.orb.is-mini-orb .orb-liquid,
.orb.is-mini-orb .orb-wave,
.orb.is-mini-orb .orb-glint,
.orb.is-mini-orb .orb-glow.is-gold,
.orb.is-mini-orb .orb-value {
  animation: none;
}
.orb.is-mini-orb .orb-text { transform: translateY(-50%); }
.orb.is-mini-orb .orb-value { font-size: 0.37em; }

/* Unscored medallion: luminous cheer light, never 0% */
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
    radial-gradient(circle at 35% 28%, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0) 44%),
    radial-gradient(circle at 50% 56%, rgba(var(--guest-rgb), 0.32), rgba(16, 8, 30, 0.92) 76%);
  border: 2px solid rgba(var(--guest-rgb), 0.68);
  box-shadow: 0 0 0.28em rgba(var(--guest-rgb), 0.42);
}
.cheer-orb::after {
  content: '';
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%;
  background: url('${glassDataUrl}') center / 100% 100% no-repeat;
  opacity: 0.45;
  pointer-events: none;
}
.cheer-orb-val {
  position: relative;
  z-index: 1;
  font-size: 0.38em;
  font-weight: 800;
  line-height: 1;
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

.r-main {
  flex: 1;
  min-width: 0;
  padding-right: 12px;
}
.r-main .singer-name {
  font-size: 36px;
}
.r-sub {
  margin-top: 2px;
  font-size: 19px;
  font-weight: 500;
  color: #d9ccf2;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.r-score {
  flex: none;
  text-align: right;
  font-size: 36px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.025em;
  color: #f7f1ff;
}
.r-score.is-gold {
  color: #ffe29e;
}
.r-score.is-unscored {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0;
  color: #e0d4f7;
}

/* Corner controls */
.corner-bar {
  position: fixed;
  right: 22px;
  bottom: 14px;
  z-index: 10;
  display: flex;
  align-items: center;
}
.pager-pill,
.count-switch {
  display: inline-flex;
  align-items: center;
  padding: 4px;
  border-radius: 999px;
  background: rgba(13, 5, 25, 0.90);
  border: 1px solid rgba(218, 200, 248, 0.22);
}
.pager-pill { margin-right: 10px; }
.corner-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: #d9ccf2;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 6px 11px;
  border-radius: 999px;
  cursor: pointer;
}
.corner-btn.is-on {
  background: #58a6ff;
  color: #0b111a;
}

/* ── Responsive: Tablet Landscape (<= 1360px) ──────────────── */
@media (max-width: 1360px) {
  .shell { padding: 16px 22px 66px; }
  .sb-brand { font-size: 20px; padding: 6px 14px 6px 10px; }
  .sb-brand .mark { width: 28px; height: 28px; margin-right: 9px; }
  .sb-totals { font-size: 16px; padding: 8px 14px; }
  .pod-slot { margin-top: 16px; }
  .pod-slot.is-first { margin-top: 0; }
  .pod-card { padding: 9px 14px; }
  .singer-name,
  .r-main .singer-name { font-size: 24px; }
  .pod-slot.is-first .singer-name { font-size: 27px; }
  .podium.is-solo3 .singer-name { font-size: 28px; }
  .podium.is-solo3 .pod-slot.is-first .singer-name { font-size: 32px; }
  .pod-meta { font-size: 16px; }
  .pod-song { font-size: 15px; }
  .r-place { width: 34px; font-size: 20px; }
  .r-sub { font-size: 15px; }
  .r-score { font-size: 26px; }
  .r-score.is-unscored { font-size: 16px; }
  .place-pill { min-width: 30px; height: 30px; font-size: 16px; margin-right: 8px; }
}

/* ── Responsive: Tablet Portrait (<= 960px) ────────────────── */
@media (max-width: 960px) {
  .roster-card { width: 100%; margin: 5px 0; }
  .pod-slot { width: 33.3%; padding: 0 6px; }
  .pod-slot.is-first { width: 34%; }
}

/* ── Responsive: Phone (<= 640px) ──────────────────────────── */
@media (max-width: 640px) {
  .shell { padding: 14px 12px 72px; }
  .sb-head { flex-direction: column; align-items: flex-start; }
  .sb-totals { margin-top: 8px; font-size: 14px; }
  .podium { flex-wrap: wrap; align-items: stretch; margin-bottom: 10px; }
  .pod-slot.is-first {
    order: -1;
    width: 100%;
    max-width: none;
    margin-top: 0;
    margin-bottom: 10px;
  }
  .pod-slot {
    width: 50%;
    padding: 0 5px;
    margin-top: 0;
  }
  .singer-name,
  .r-main .singer-name,
  .pod-slot.is-first .singer-name,
  .podium.is-solo3 .singer-name,
  .podium.is-solo3 .pod-slot.is-first .singer-name { font-size: 19px; }
  .pod-meta { font-size: 14px; }
  .pod-song { display: none; }
  .roster-card { padding: 6px 12px 6px 10px; }
  .r-place { width: 28px; font-size: 18px; }
  .r-sub { font-size: 14px; white-space: normal; }
  .r-score { font-size: 22px; }
  .r-score.is-unscored { font-size: 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .orb-liquid, .orb-wave, .orb-glint, .orb-glow.is-gold, .orb-value,
  .sky-corona, .sky-face {
    animation: none !important;
  }
}
`
}

function proposalAScript() {
  return `
(function () {
  var S = window.__SB_SHARED;
  var P = S.P;

  var count = 8;
  var page = 0;
  var pageTimer = 0;
  var heroSkies = [];
  var voiceSky = S.createEveningSky(document.getElementById('voice-sky'));
  var currentPrints = [];
  var currentRanked = [];
  var currentSingerMap = {};
  var currentSingerPoints = {};
  var reduced = P.movesLess();

  function parseInitialCount() {
    var m = /[?&]n=(3|8|15|20)\b/.exec(window.location.search);
    return m ? parseInt(m[1], 10) : 8;
  }

  function pageSizeForViewport(total) {
    if (window.innerWidth <= 1200) return Math.max(20, total);
    return 10; // 5 compact rows x 2 columns fits comfortably inside 1080px
  }

  function orbSizes(total) {
    var w = window.innerWidth;
    if (w <= 640) return { p1: 112, p2: 80, row: 40 };
    if (w <= 1360) return total <= 3 ? { p1: 164, p2: 128, row: 44 } : { p1: 118, p2: 94, row: 42 };
    return total <= 3 ? { p1: 236, p2: 188, row: 48 } : { p1: 148, p2: 118, row: 44 };
  }

  function stopHeroSkies() {
    for (var i = 0; i < heroSkies.length; i += 1) heroSkies[i].clear();
    heroSkies = [];
  }

  function stopAutoPage() {
    window.clearInterval(pageTimer);
    pageTimer = 0;
  }

  function renderRosterOnly() {
    var rest = currentRanked.slice(3);
    var grid = document.getElementById('roster-grid');
    if (!grid) return;
    var perPage = pageSizeForViewport(rest.length);
    var totalPages = rest.length === 0 ? 1 : Math.ceil(rest.length / perPage);
    if (page >= totalPages) page = 0;
    var shownRest = rest.slice(page * perPage, (page + 1) * perPage);
    var sizes = orbSizes(currentRanked.length);

    grid.innerHTML = shownRest.map(function (entry) {
      var s = entry.singer;
      var ink = P.inkOf(s.guestId);
      var isUnscored = s.score === null;
      var placeText = entry.place !== null ? String(entry.place) : '·';
      var subParts = [S.countWord(s.songs, 'song')];
      if (!isUnscored && s.cheers > 0) subParts.push(P.cheersLine(s.cheers));
      var rightText = !isUnscored
        ? s.score + '%'
        : (s.cheers > 0 ? P.cheersLine(s.cheers) : 'Not scored');
      var scoreCls = isUnscored ? ' is-unscored' : (s.score >= 90 ? ' is-gold' : '');

      return '<div class="roster-card" style="--singer-ink:' + ink + '">' +
        '<div class="r-place' + (isUnscored ? ' is-unscored' : '') + '">' + placeText + '</div>' +
        S.miniBubbleHtml(entry, sizes.row) +
        '<div class="r-main">' +
          '<div class="singer-name">' + S.escapeHtml(s.name) + '</div>' +
          '<div class="r-sub">' + subParts.join(' · ') + '</div>' +
        '</div>' +
        '<div class="r-score' + scoreCls + '">' + rightText + '</div>' +
      '</div>';
    }).join('');

    S.paintMiniCoronas(grid, currentSingerPoints, currentSingerMap);
    renderCorner(totalPages);
  }

  function renderAll(rebuildSky) {
    stopHeroSkies();
    var cast = S.castFor(count);
    currentRanked = S.rankCast(cast);
    currentSingerMap = {};
    currentSingerPoints = {};
    for (var i = 0; i < currentRanked.length; i += 1) {
      var s = currentRanked[i].singer;
      currentSingerMap[s.id] = s;
      currentSingerPoints[s.id] = S.makeVoicePoints(s.seed, s.style, s.score);
    }

    if (rebuildSky) {
      currentPrints = S.buildEveningPrints(currentRanked);
      voiceSky.start(currentPrints);
    }

    var totalSongs = 0;
    var totalCheers = 0;
    for (var t = 0; t < currentRanked.length; t += 1) {
      totalSongs += currentRanked[t].singer.songs;
      totalCheers += currentRanked[t].singer.cheers;
    }

    var top3 = currentRanked.slice(0, 3);
    var rest = currentRanked.slice(3);
    var sizes = orbSizes(currentRanked.length);
    var podOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;

    var podHtml = podOrder.map(function (entry) {
      var s = entry.singer;
      var isFirst = entry === top3[0];
      var orbPx = isFirst ? sizes.p1 : sizes.p2;
      var coronaSide = Math.round(orbPx * 2 * P.CORONA_REACH);
      var stageH = Math.round(orbPx * (rest.length === 0 ? 1.56 : 1.44));
      var ink = P.inkOf(s.guestId);
      var pClass = entry.place === 1 ? 'is-p1' : entry.place === 2 ? 'is-p2' : 'is-p3';
      var meta = S.countWord(s.songs, 'song') + (s.cheers > 0 ? ' · ' + P.cheersLine(s.cheers) : '');
      var coronaTag = isFirst
        ? ''
        : '<canvas class="pod-corona" data-singer="' + s.id + '" data-gold="' + (s.score >= 90 ? '1' : '0') + '" width="' + coronaSide + '" height="' + coronaSide + '" style="width:' + coronaSide + 'px;height:' + coronaSide + 'px"></canvas>';

      return '<div class="pod-slot' + (isFirst ? ' is-first' : '') + '">' +
        '<div class="pod-orb-stage" style="width:' + coronaSide + 'px;height:' + stageH + 'px">' +
          coronaTag +
          '<div class="pod-orb-host" data-podium-id="' + s.id + '" data-score="' + s.score + '" data-first="' + (isFirst ? '1' : '0') + '" style="font-size:' + orbPx + 'px"></div>' +
        '</div>' +
        '<div class="pod-card">' +
          '<div class="pod-head-row">' +
            '<span class="place-pill ' + pClass + '">' + entry.place + '</span>' +
            '<span class="pod-dot" style="background:' + ink + ';color:' + ink + '"></span>' +
            '<span class="singer-name">' + S.escapeHtml(s.name) + '</span>' +
          '</div>' +
          '<div class="pod-meta">' + meta + '</div>' +
          '<div class="pod-song">' + S.escapeHtml(s.bestSong) + '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    var root = document.getElementById('app');
    root.innerHTML =
      '<header class="sb-head">' +
        '<div class="sb-brand">${MARK_SVG}<span>MercuryPitch</span><span class="sb-tag">Scoreboard</span></div>' +
        '<div class="sb-totals">' +
          S.countWord(currentRanked.length, 'singer') + ' · ' +
          S.countWord(totalSongs, 'song') + ' · ' +
          P.cheersLine(totalCheers) +
        '</div>' +
      '</header>' +
      '<section class="podium' + (rest.length === 0 ? ' is-solo3' : '') + '">' + podHtml + '</section>' +
      (rest.length > 0 ? '<section id="roster-grid" class="roster-grid"></section>' : '');

    // Hydrate Top-3 real createScoreOrb bubbles + live createScoreSky on #1.
    var podHosts = root.querySelectorAll('.pod-orb-host');
    var firstOrbEl = null;
    var firstEntry = top3[0];
    for (var k = 0; k < podHosts.length; k += 1) {
      var host = podHosts[k];
      var sid = host.getAttribute('data-podium-id');
      var score = parseInt(host.getAttribute('data-score') || '0', 10);
      var orb = P.createScoreOrb(host);
      orb.show('pod-' + count + '-' + sid, score);
      if (host.getAttribute('data-first') === '1') {
        firstOrbEl = host.firstElementChild;
      }
    }
    var podCoronas = root.querySelectorAll('canvas.pod-corona');
    for (var c = 0; c < podCoronas.length; c += 1) {
      var pc = podCoronas[c];
      var psid = pc.getAttribute('data-singer');
      S.drawMiniCorona(pc, currentSingerPoints[psid] || [], pc.getAttribute('data-gold') === '1', null);
    }

    if (rest.length > 0) {
      renderRosterOnly();
    } else {
      renderCorner(1);
    }

    if (firstOrbEl && firstEntry && firstEntry.singer.score !== null) {
      var heroSkyHost = document.getElementById('hero-sky');
      var sky = P.createScoreSky(heroSkyHost);
      heroSkies.push(sky);
      var quiet = Array.prototype.slice.call(root.querySelectorAll('.pod-card, .roster-card, .sb-head'));
      sky.play('hero-a-' + count, {
        scene: 'best',
        orb: firstOrbEl,
        score: firstEntry.singer.score,
        print: { points: currentSingerPoints[firstEntry.singer.id], faces: [] },
        quiet: quiet
      });
    }
  }

  function renderCorner(totalPages) {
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
        renderRosterOnly();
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
    renderRosterOnly();
  });

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      voiceSky.resize(currentPrints);
      renderAll(false);
    }, 120);
  });

  window.__sb = {
    setCount: function (n) { count = n; page = 0; renderAll(true); },
    setPage: function (p) { page = p; renderRosterOnly(); },
    jumpTo: function (sec) { voiceSky.jumpTo(sec); },
    resetPerf: function () { voiceSky.resetLog(); },
    getPerf: function () { return voiceSky.getLog(); }
  };

  count = parseInitialCount();
  renderAll(true);
})();
`
}

function proposalBStyle(glassDataUrl) {
  return `
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body {
  margin: 0;
  width: 100%;
  min-height: 100%;
  background: #0d0618;
  color: #f7f1ff;
  font-family: var(--font);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
body {
  position: relative;
  min-height: 100vh;
}
.stage-bg {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 46% 56% at 20% 48%, rgba(255, 190, 88, 0.13), rgba(13, 6, 24, 0) 70%),
    radial-gradient(ellipse 68% 58% at 72% 40%, rgba(78, 34, 146, 0.44), rgba(13, 6, 24, 0) 72%),
    radial-gradient(ellipse 60% 46% at 50% 90%, rgba(45, 212, 191, 0.14), rgba(13, 6, 24, 0) 72%),
    linear-gradient(150deg, #160a29 0%, #0d0618 55%, #070310 100%);
}
#voice-sky {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}
#hero-sky {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
}
.shell {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  padding: 22px 48px 66px;
}

/* Header */
.sb-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  margin-bottom: 14px;
}
.sb-brand {
  display: flex;
  align-items: center;
  padding: 7px 18px 7px 12px;
  border-radius: 999px;
  background: rgba(12, 5, 23, 0.86);
  border: 1px solid rgba(218, 200, 248, 0.16);
  font-size: 25px;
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
  border-left: 1px solid rgba(218, 200, 248, 0.24);
  color: #ffe2a8;
  font-weight: 600;
}
.sb-totals {
  padding: 9px 18px;
  border-radius: 999px;
  background: rgba(12, 5, 23, 0.86);
  border: 1px solid rgba(218, 200, 248, 0.16);
  font-size: 21px;
  font-weight: 600;
  color: #e4d8fa;
  font-variant-numeric: tabular-nums;
}

/* Proposal B: Asymmetric Split — Open Left Champion Stage + Right Medal Board */
.split {
  display: flex;
  align-items: center;
  flex: 1;
  width: 100%;
  max-width: 1824px;
  margin: 0 auto;
}
.hero-col {
  width: 35%;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-right: 32px;
}
.hero-orb-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}
.hero-orb-host .orb-unit {
  font-size: 0.082em;
}
.hero-plaque {
  width: 100%;
  max-width: 500px;
  padding: 18px 24px 20px;
  border-radius: 22px;
  background: rgba(12, 5, 23, 0.87);
  border: 1px solid rgba(255, 214, 130, 0.38);
  text-align: center;
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
}
.hero-medal-row {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}
.hero-medal-row .medal-svg {
  width: 44px;
  height: 48px;
  margin-right: 12px;
  flex: none;
}
.hero-name {
  font-size: 46px;
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.02em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.hero-song {
  margin-top: 8px;
  font-size: 22px;
  font-weight: 600;
  color: #ffe2a8;
}
.hero-meta {
  margin-top: 5px;
  font-size: 21px;
  font-weight: 500;
  color: #dcd0f5;
  font-variant-numeric: tabular-nums;
}

/* Right Full Ranked Medal Leaderboard */
.board-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.board-panel {
  width: 100%;
  padding: 12px 16px;
  border-radius: 26px;
  background: rgba(12, 5, 23, 0.85);
  border: 1px solid rgba(218, 200, 248, 0.16);
  box-shadow: 0 20px 54px rgba(0, 0, 0, 0.45);
}
.lb-row {
  position: relative;
  display: flex;
  align-items: center;
  padding: 7px 18px 7px 12px;
  margin: 6px 0;
  border-radius: 16px;
  background: rgba(24, 12, 44, 0.74);
  border: 1px solid rgba(218, 200, 248, 0.10);
}
.lb-row.is-p1 {
  background: linear-gradient(90deg, rgba(64, 38, 12, 0.88) 0%, rgba(28, 15, 48, 0.82) 55%);
  border-color: rgba(255, 214, 130, 0.44);
}
.lb-row.is-p2 {
  background: linear-gradient(90deg, rgba(36, 44, 66, 0.86) 0%, rgba(25, 13, 46, 0.80) 55%);
  border-color: rgba(203, 213, 225, 0.36);
}
.lb-row.is-p3 {
  background: linear-gradient(90deg, rgba(58, 26, 16, 0.86) 0%, rgba(25, 13, 46, 0.80) 55%);
  border-color: rgba(234, 146, 94, 0.36);
}
.board-panel.is-trio .lb-row {
  padding: 20px 24px 20px 18px;
  margin: 12px 0;
  border-radius: 22px;
}

.lb-rank {
  width: 54px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 800;
  color: #dfd3f6;
  font-variant-numeric: tabular-nums;
}
.lb-rank .medal-svg {
  width: 40px;
  height: 44px;
}
.board-panel.is-trio .lb-rank .medal-svg {
  width: 48px;
  height: 52px;
}

.mini-orb-wrap {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 14px 0 4px;
  overflow: visible;
}
.mini-corona {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.orb.is-mini-orb .orb-unit { display: none; }
.orb.is-mini-orb .orb-liquid,
.orb.is-mini-orb .orb-wave,
.orb.is-mini-orb .orb-glint,
.orb.is-mini-orb .orb-glow.is-gold,
.orb.is-mini-orb .orb-value {
  animation: none;
}
.orb.is-mini-orb .orb-text { transform: translateY(-50%); }
.orb.is-mini-orb .orb-value { font-size: 0.37em; }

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
    radial-gradient(circle at 35% 28%, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0) 44%),
    radial-gradient(circle at 50% 56%, rgba(var(--guest-rgb), 0.32), rgba(16, 8, 30, 0.92) 76%);
  border: 2px solid rgba(var(--guest-rgb), 0.68);
  box-shadow: 0 0 0.28em rgba(var(--guest-rgb), 0.42);
}
.cheer-orb::after {
  content: '';
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: 50%;
  background: url('${glassDataUrl}') center / 100% 100% no-repeat;
  opacity: 0.45;
  pointer-events: none;
}
.cheer-orb-val {
  position: relative;
  z-index: 1;
  font-size: 0.38em;
  font-weight: 800;
  line-height: 1;
  color: #ffffff;
  font-variant-numeric: tabular-nums;
}

.lb-main {
  flex: 1;
  min-width: 0;
  padding-right: 16px;
}
.lb-name-line {
  display: flex;
  align-items: center;
}
.lb-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  margin-right: 11px;
  flex: none;
  box-shadow: 0 0 10px currentColor;
}
.singer-name {
  font-size: 36px;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.018em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.board-panel.is-trio .singer-name {
  font-size: 42px;
}
.lb-sub {
  margin-top: 2px;
  padding-left: 22px;
  font-size: 19px;
  font-weight: 500;
  color: #dad0f4;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.board-panel.is-trio .lb-sub {
  font-size: 22px;
  margin-top: 5px;
}

.lb-right {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 164px;
}
.lb-score {
  font-size: 38px;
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
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0;
  color: #e0d4f7;
}
.lb-bar {
  width: 146px;
  height: 7px;
  margin-top: 6px;
  border-radius: 999px;
  background: rgba(218, 200, 248, 0.14);
  overflow: hidden;
}
.lb-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #58a6ff 0%, #63f2dc 100%);
}
.lb-bar-fill.is-gold {
  background: linear-gradient(90deg, #f59e0b 0%, #ffe69a 100%);
}

/* Corner controls */
.corner-bar {
  position: fixed;
  right: 22px;
  bottom: 14px;
  z-index: 10;
  display: flex;
  align-items: center;
}
.pager-pill,
.count-switch {
  display: inline-flex;
  align-items: center;
  padding: 4px;
  border-radius: 999px;
  background: rgba(12, 5, 23, 0.90);
  border: 1px solid rgba(218, 200, 248, 0.22);
}
.pager-pill { margin-right: 10px; }
.corner-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: #dad0f4;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  padding: 6px 11px;
  border-radius: 999px;
  cursor: pointer;
}
.corner-btn.is-on {
  background: #58a6ff;
  color: #0b111a;
}

/* ── Responsive: Tablet Landscape (<= 1360px) ──────────────── */
@media (max-width: 1360px) {
  .shell { padding: 14px 22px 66px; }
  .sb-head { margin-bottom: 10px; }
  .sb-brand { font-size: 20px; padding: 6px 14px 6px 10px; }
  .sb-brand .mark { width: 28px; height: 28px; margin-right: 9px; }
  .sb-totals { font-size: 16px; padding: 8px 14px; }
  .hero-col { width: 34%; padding-right: 20px; }
  .hero-plaque { padding: 14px 16px; }
  .hero-name { font-size: 30px; }
  .hero-song { font-size: 16px; }
  .hero-meta { font-size: 15px; }
  .board-panel { padding: 8px 12px; }
  .lb-row { padding: 4px 12px 4px 8px; margin: 4px 0; }
  .lb-rank { width: 42px; font-size: 20px; }
  .lb-rank .medal-svg { width: 32px; height: 35px; }
  .singer-name,
  .board-panel.is-trio .singer-name { font-size: 24px; }
  .lb-sub,
  .board-panel.is-trio .lb-sub { font-size: 15px; }
  .lb-right { min-width: 120px; }
  .lb-score { font-size: 26px; }
  .lb-score.is-unscored { font-size: 16px; }
  .lb-bar { width: 104px; height: 6px; }
}

/* ── Responsive: Tablet Portrait (<= 960px) & Phone ────────── */
@media (max-width: 960px) {
  .split { flex-direction: column; }
  .hero-col { width: 100%; padding-right: 0; margin-bottom: 18px; }
  .hero-plaque { max-width: 680px; }
}
@media (max-width: 640px) {
  .shell { padding: 14px 12px 72px; }
  .sb-head { flex-direction: column; align-items: flex-start; }
  .sb-totals { margin-top: 8px; font-size: 14px; }
  .hero-name { font-size: 26px; }
  .board-panel { padding: 8px; border-radius: 18px; }
  .board-panel.is-trio .lb-row { padding: 10px 12px 10px 8px; margin: 6px 0; }
  .lb-row { padding: 7px 10px 7px 6px; }
  .lb-rank { width: 30px; font-size: 18px; }
  .lb-rank .medal-svg { width: 26px; height: 28px; }
  .mini-orb-wrap { margin: 0 8px 0 2px; }
  .singer-name,
  .board-panel.is-trio .singer-name { font-size: 19px; }
  .lb-sub,
  .board-panel.is-trio .lb-sub {
    font-size: 13px;
    padding-left: 0;
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
  }
  .lb-dot { width: 8px; height: 8px; margin-right: 7px; }
  .lb-right { min-width: 68px; }
  .lb-score { font-size: 21px; }
  .lb-score.is-unscored { font-size: 13px; }
  .lb-bar { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .orb-liquid, .orb-wave, .orb-glint, .orb-glow.is-gold, .orb-value,
  .sky-corona, .sky-face {
    animation: none !important;
  }
}
`
}

function proposalBScript() {
  return `
(function () {
  var S = window.__SB_SHARED;
  var P = S.P;

  var count = 8;
  var page = 0;
  var pageTimer = 0;
  var heroSky = null;
  var voiceSky = S.createEveningSky(document.getElementById('voice-sky'));
  var currentPrints = [];
  var currentRanked = [];
  var currentSingerMap = {};
  var currentSingerPoints = {};
  var reduced = P.movesLess();

  function parseInitialCount() {
    var m = /[?&]n=(3|8|15|20)\b/.exec(window.location.search);
    return m ? parseInt(m[1], 10) : 8;
  }

  function pageSizeForViewport(total) {
    if (window.innerWidth <= 1200) return Math.max(20, total);
    return 8; // 8 spacious rows per page -> 8 fits on 1 page with zero overflow!
  }

  function sizesFor(total) {
    var w = window.innerWidth;
    if (w <= 640) return { hero: 126, row: 38 };
    if (w <= 1360) return { hero: 162, row: 42 };
    return total <= 3 ? { hero: 244, row: 68 } : { hero: 232, row: 46 };
  }

  function stopAutoPage() {
    window.clearInterval(pageTimer);
    pageTimer = 0;
  }

  function renderRowsOnly() {
    var panel = document.getElementById('board-panel');
    if (!panel) return;
    var perPage = pageSizeForViewport(currentRanked.length);
    var totalPages = Math.max(1, Math.ceil(currentRanked.length / perPage));
    if (page >= totalPages) page = 0;
    var shown = currentRanked.slice(page * perPage, (page + 1) * perPage);
    var sz = sizesFor(currentRanked.length);

    panel.className = 'board-panel' + (currentRanked.length <= 3 ? ' is-trio' : '');
    panel.innerHTML = shown.map(function (entry) {
      var s = entry.singer;
      var ink = P.inkOf(s.guestId);
      var isUnscored = s.score === null;
      var pCls = entry.place === 1 ? ' is-p1' : entry.place === 2 ? ' is-p2' : entry.place === 3 ? ' is-p3' : '';
      var rankInner = entry.place !== null && entry.place <= 3
        ? S.medalSvg(entry.place)
        : (entry.place !== null ? String(entry.place) : '·');

      var subBits = [S.countWord(s.songs, 'song')];
      if (!isUnscored && s.cheers > 0) subBits.push(P.cheersLine(s.cheers));
      if (currentRanked.length <= 3 && s.bestSong) subBits.push(S.escapeHtml(s.bestSong));

      var rightHtml = !isUnscored
        ? '<div class="lb-score' + (s.score >= 90 ? ' is-gold' : '') + '">' + s.score + '%</div>' +
          '<div class="lb-bar"><div class="lb-bar-fill' + (s.score >= 90 ? ' is-gold' : '') + '" style="width:' + s.score + '%"></div></div>'
        : '<div class="lb-score is-unscored">' + (s.cheers > 0 ? P.cheersLine(s.cheers) : 'Not scored') + '</div>';

      return '<div class="lb-row' + pCls + '">' +
        '<div class="lb-rank">' + rankInner + '</div>' +
        S.miniBubbleHtml(entry, sz.row) +
        '<div class="lb-main">' +
          '<div class="lb-name-line">' +
            '<span class="lb-dot" style="background:' + ink + ';color:' + ink + '"></span>' +
            '<span class="singer-name">' + S.escapeHtml(s.name) + '</span>' +
          '</div>' +
          '<div class="lb-sub">' + subBits.join(' · ') + '</div>' +
        '</div>' +
        '<div class="lb-right">' + rightHtml + '</div>' +
      '</div>';
    }).join('');

    S.paintMiniCoronas(panel, currentSingerPoints, currentSingerMap);
    renderCorner(totalPages);
  }

  function renderAll(rebuildSky) {
    if (heroSky) {
      heroSky.clear();
      heroSky = null;
    }
    var cast = S.castFor(count);
    currentRanked = S.rankCast(cast);
    currentSingerMap = {};
    currentSingerPoints = {};
    for (var i = 0; i < currentRanked.length; i += 1) {
      var s = currentRanked[i].singer;
      currentSingerMap[s.id] = s;
      currentSingerPoints[s.id] = S.makeVoicePoints(s.seed, s.style, s.score);
    }

    if (rebuildSky) {
      currentPrints = S.buildEveningPrints(currentRanked);
      voiceSky.start(currentPrints);
    }

    var totalSongs = 0;
    var totalCheers = 0;
    for (var t = 0; t < currentRanked.length; t += 1) {
      totalSongs += currentRanked[t].singer.songs;
      totalCheers += currentRanked[t].singer.cheers;
    }

    var sz = sizesFor(currentRanked.length);
    var champ = currentRanked[0];
    var cs = champ.singer;
    var champMeta = S.countWord(cs.songs, 'song') + (cs.cheers > 0 ? ' · ' + P.cheersLine(cs.cheers) : '');

    var heroStageSide = Math.round(sz.hero * 2 * P.CORONA_REACH);
    var root = document.getElementById('app');
    root.innerHTML =
      '<header class="sb-head">' +
        '<div class="sb-brand">${MARK_SVG}<span>MercuryPitch</span><span class="sb-tag">Scoreboard</span></div>' +
        '<div class="sb-totals">' +
          S.countWord(currentRanked.length, 'singer') + ' · ' +
          S.countWord(totalSongs, 'song') + ' · ' +
          P.cheersLine(totalCheers) +
        '</div>' +
      '</header>' +
      '<main class="split">' +
        '<aside class="hero-col">' +
          '<div class="hero-orb-stage" style="width:' + heroStageSide + 'px;height:' + Math.round(sz.hero * 1.66) + 'px">' +
            '<div class="hero-orb-host" id="champ-orb" style="font-size:' + sz.hero + 'px"></div>' +
          '</div>' +
          '<div class="hero-plaque">' +
            '<div class="hero-medal-row">' + S.medalSvg(1) + '<span class="hero-name">' + S.escapeHtml(cs.name) + '</span></div>' +
            '<div class="hero-song">' + S.escapeHtml(cs.bestSong) + '</div>' +
            '<div class="hero-meta">' + champMeta + '</div>' +
          '</div>' +
        '</aside>' +
        '<section class="board-col">' +
          '<div id="board-panel" class="board-panel"></div>' +
        '</section>' +
      '</main>';

    renderRowsOnly();

    var champHost = document.getElementById('champ-orb');
    if (champHost && cs.score !== null) {
      var orb = P.createScoreOrb(champHost);
      orb.show('champ-b-' + count + '-' + cs.id, cs.score);
      heroSky = P.createScoreSky(document.getElementById('hero-sky'));
      var quiet = Array.prototype.slice.call(root.querySelectorAll('.hero-plaque, .board-panel, .sb-head'));
      heroSky.play('hero-b-' + count, {
        scene: 'best',
        orb: champHost.firstElementChild,
        score: cs.score,
        print: { points: currentSingerPoints[cs.id], faces: [] },
        quiet: quiet
      });
    }
  }

  function renderCorner(totalPages) {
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
      voiceSky.resize(currentPrints);
      renderAll(false);
    }, 120);
  });

  window.__sb = {
    setCount: function (n) { count = n; page = 0; renderAll(true); },
    setPage: function (p) { page = p; renderRowsOnly(); },
    jumpTo: function (sec) { voiceSky.jumpTo(sec); },
    resetPerf: function () { voiceSky.resetLog(); },
    getPerf: function () { return voiceSky.getLog(); }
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
  partyBundle,
  mode,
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
  <div class="stage-bg" aria-hidden="true"></div>
  <canvas id="voice-sky" aria-hidden="true"></canvas>
  <div id="hero-sky" class="sky" aria-hidden="true"></div>
  <div id="app" class="shell"></div>
  <div class="corner-bar">
    <div id="pager" class="pager-pill" hidden></div>
    <div id="switcher" class="count-switch" role="group" aria-label="Singers">
      <button type="button" class="corner-btn" data-n="3">3</button>
      <button type="button" class="corner-btn is-on" data-n="8">8</button>
      <button type="button" class="corner-btn" data-n="15">15</button>
      <button type="button" class="corner-btn" data-n="20">20</button>
    </div>
  </div>
  <script>${partyBundle}</script>
  <script>${sharedRuntimeJs(mode)}</script>
  <script>${pageScript}</script>
</body>
</html>`
}

const { css: brandCss, glassDataUrl } = inlineBrandCss()
const partyBundle = await buildRealPartyBundle()

const htmlA = buildPageHtml({
  title: 'MercuryPitch Scoreboard (A)',
  brandCss,
  pageCss: proposalAStyle(glassDataUrl),
  partyBundle,
  mode: 'a',
  pageScript: proposalAScript(),
})

const htmlB = buildPageHtml({
  title: 'MercuryPitch Scoreboard (B)',
  brandCss,
  pageCss: proposalBStyle(glassDataUrl),
  partyBundle,
  mode: 'b',
  pageScript: proposalBScript(),
})

const pathA = join(OUT, 'a.html')
const pathB = join(OUT, 'b.html')
writeFileSync(pathA, htmlA, 'utf8')
writeFileSync(pathB, htmlB, 'utf8')
console.log(
  `built ${pathA} (${Math.round(Buffer.byteLength(htmlA) / 1024)} KB) and ${pathB} (${Math.round(Buffer.byteLength(htmlB) / 1024)} KB)`,
)
