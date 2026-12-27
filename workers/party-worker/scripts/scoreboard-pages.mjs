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
      CORONA_REACH,
      coronaStars,
      HIT,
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

    window.PartyEngine = {
      createScoreOrb,
      waveHigh,
      createScoreSky,
      CORONA_REACH,
      coronaStars,
      HIT,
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

/** Shared runtime embedded in a.html and b.html:
 *  - Casts for 3, 8, 15 and 20 singers (ties, long names, unscored)
 *  - Full-density real vocal contours (~220 pts)
 *  - Exact unmodified voice-corona.ts baking (resting + lit)
 *  - Adaptive resolution governor starting at window width (max 1920):
 *    steps down [1920, 1440, 960, 640] when 40-frame median > 26 ms and stays
 *  - Pure drawImage ring sky with stronger drift and slowly turning far rings
 *  - Singer-coloured liquid balls in list rows (no number inside)
 */
function sharedRuntimeJs() {
  return `
(function () {
  var P = window.PartyEngine;

  // ── Made-up singers for 3, 8, 15 and 20 ────────────────────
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

  // ── Full-Density Real-Shape Vocal Contours (~220 pts) ──────
  var STYLE_INTERVALS = {
    ballad: [0, 2, 4, 5, 7, 7, 9, 7, 5, 4, 2, 0],
    anthem: [0, 0, 4, 5, 7, 9, 12, 12, 9, 7, 5, 4],
    soul:   [0, 3, 5, 6, 7, 10, 7, 5, 3, 2, 0, 3],
    pop:    [0, 2, 4, 4, 7, 9, 7, 5, 4, 2, 4, 2]
  };

  function makeVoicePoints(seed, style, score) {
    var dice = P.createDice(seed);
    var scale = STYLE_INTERVALS[style] || STYLE_INTERVALS.ballad;
    var baseMidi = 55 + Math.floor(dice() * 9);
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
          raw.push([at, Math.max(48, Math.min(82, midi)), hit]);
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

  // ── Formatting & colour helpers ────────────────────────────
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

  // ── Exact voice-corona.ts baking (resting + lit) ───────────
  function makeStarLooks(rgb) {
    var main = mixRgb(rgb, [255, 238, 204], 0.16);
    var mainCore = mixRgb(rgb, [255, 253, 246], 0.76);
    var cool = mixRgb(rgb, [118, 162, 255], 0.42);
    var coolCore = mixRgb(cool, [238, 244, 255], 0.68);

    var warm = mixRgb(rgb, [255, 226, 158], 0.34);
    var warmCore = mixRgb(warm, [255, 254, 248], 0.86);
    var warmCool = mixRgb(rgb, [202, 224, 255], 0.32);

    return {
      restHit: {
        color: main,
        later: main,
        bright: 1,
        line: main.join(','),
        glow: rgb,
        core: rgbHex(mainCore),
        ray: 0.4,
        shine: 1.05
      },
      restMiss: {
        color: cool,
        later: cool,
        bright: 0.82,
        line: cool.join(','),
        glow: cool,
        core: rgbHex(coolCore),
        ray: 0.28,
        shine: 0.76
      },
      litHit: {
        color: warm,
        later: warm,
        bright: 1.2,
        line: warm.join(','),
        glow: warm,
        core: rgbHex(warmCore),
        ray: 0.62,
        shine: 1.45
      },
      litMiss: {
        color: warmCool,
        later: warmCool,
        bright: 1.0,
        line: warmCool.join(','),
        glow: warmCool,
        core: '#f4f8ff',
        ray: 0.44,
        shine: 1.05
      }
    };
  }

  function tintStars(stars, hitLook, missLook) {
    return stars.map(function (st) {
      var isHit = st.light === P.HIT;
      return {
        at: st.at,
        x: st.x,
        y: st.y,
        light: isHit ? hitLook : missLook,
        weight: st.weight,
        joined: st.joined,
        phrase: st.phrase
      };
    });
  }

  function bakeVoiceRing(points, rgb, isGold, renderSidePx, softBlurPx) {
    var baseStars = P.coronaStars(points, isGold);
    var looks = makeStarLooks(rgb);
    var restStars = tintStars(baseStars, looks.restHit, looks.restMiss);
    var litStars = tintStars(baseStars, looks.litHit, looks.litMiss);

    var side = Math.max(128, Math.round(renderSidePx));
    var scale = side / (2 * P.CORONA_REACH);

    function paintOne(stars, isLit) {
      var cv = document.createElement('canvas');
      cv.width = side;
      cv.height = side;
      var ctx = cv.getContext('2d');
      if (!ctx) return cv;
      ctx.save();
      ctx.translate(side / 2, side / 2);
      ctx.globalCompositeOperation = 'lighter';
      var sky = { ctx: ctx, scale: scale, detail: 1, grain: 1, brush: P.BRUSH };

      if (isLit) {
        var warmRgb = mixRgb(rgb, [255, 214, 134], 0.34);
        P.paintLight(sky, { x: 0, y: 0, radius: 0.9 }, warmRgb, 0.2);
      } else {
        P.paintLight(sky, { x: 0, y: 0, radius: 0.84 }, rgb, 0.1);
      }

      P.paintWholeRing(sky, stars, 0, stars.length);
      if (isLit) P.paintRing(sky, stars, 0, stars.length);
      ctx.restore();

      if (softBlurPx > 0) {
        var blurred = document.createElement('canvas');
        blurred.width = side;
        blurred.height = side;
        var bctx = blurred.getContext('2d');
        if (bctx) {
          try { bctx.filter = 'blur(' + softBlurPx + 'px)'; } catch (e) {}
          bctx.drawImage(cv, 0, 0);
          cv.width = cv.height = 0;
          return blurred;
        }
      }
      return cv;
    }

    return {
      resting: paintOne(restStars, false),
      lit: paintOne(litStars, true),
      side: side
    };
  }

  var cometCache = {};
  function getCometSprite(rgb) {
    var key = rgb.join(',');
    if (cometCache[key]) return cometCache[key];
    var side = 256;
    var cv = document.createElement('canvas');
    cv.width = side;
    cv.height = side;
    var ctx = cv.getContext('2d');
    if (ctx) {
      var warm = mixRgb(rgb, [255, 240, 200], 0.52);
      var core = mixRgb(rgb, [255, 253, 246], 0.85);
      var half = side / 2;
      var scale = side / (2 * P.CORONA_REACH);
      ctx.translate(half, half);
      ctx.globalCompositeOperation = 'lighter';
      var sky = { ctx: ctx, scale: scale, detail: 1, grain: 1, brush: P.BRUSH };
      var steps = 26;
      var arcRad = Math.PI * 0.62;
      for (var i = 0; i <= steps; i += 1) {
        var u = i / steps;
        var env = Math.pow(Math.sin(u * Math.PI), 1.6) * (0.25 + 0.75 * u);
        var ang = -arcRad * (1 - u);
        var rad = 0.69;
        var x = Math.cos(ang) * rad;
        var y = Math.sin(ang) * rad;
        P.paintLight(sky, { x: x, y: y, radius: 0.16 + 0.1 * u }, warm, 0.16 * env);
        if (u > 0.55) {
          P.paintLight(sky, { x: x, y: y, radius: 0.08 + 0.05 * u }, core, 0.22 * env);
        }
      }
    }
    cometCache[key] = cv;
    return cv;
  }

  // ── Shared Full-Quality Ring Sky with Adaptive Governor ────
  // Starts at window width (up to 1920) and bakes razor-sharp rings for that.
  // If median of 40 real frames exceeds 26 ms, steps down [1920, 1440, 960, 640]
  // and stays there so slow devices hold 30 fps while normal PCs stay sharp.
  var RUNGS = [1920, 1440, 960, 640];
  var GOV_WINDOW = 40;
  var GOV_LIMIT_MS = 26;

  // Stronger sofa-visible drift across all layers + slow turn on far rings too!
  // 12 full-quality rings (3 large far, 4 mid, 5 sharp near) distributed across
  // all corners, center and bottom third so 1920x1080 stays <= 26 ms at 1x CPU
  // while keeping every ring crisp and unmodified from voice-corona.ts.
  var RING_SLOTS = [
    // Far layer (3 large rings: 580-630 px on 1920p, drifting & slowly turning)
    { layer: 0, nx: 0.16, ny: 0.24, screenDiam: 610, vx: 8.6,   vy: -5.4,  vdeg: 1.5,  restA: 0.44, phase: 0.4 },
    { layer: 0, nx: 0.84, ny: 0.24, screenDiam: 630, vx: -8.2,  vy: 5.0,   vdeg: -1.4, restA: 0.44, phase: 1.9 },
    { layer: 0, nx: 0.50, ny: 0.84, screenDiam: 590, vx: 8.8,   vy: -5.2,  vdeg: 1.6,  restA: 0.46, phase: 3.3 },

    // Mid layer (4 sharp 1:1 rings: 420-460 px on 1920p, clear continuous travel & turn)
    { layer: 1, nx: 0.48, ny: 0.18, screenDiam: 440, vx: 16.5,  vy: 8.4,   vdeg: 2.6,  restA: 0.56, phase: 0.9 },
    { layer: 1, nx: 0.08, ny: 0.62, screenDiam: 430, vx: 18.0,  vy: -9.6,  vdeg: -2.8, restA: 0.56, phase: 2.2 },
    { layer: 1, nx: 0.92, ny: 0.56, screenDiam: 450, vx: -17.4, vy: 10.2,  vdeg: 2.7,  restA: 0.56, phase: 3.6 },
    { layer: 1, nx: 0.74, ny: 0.86, screenDiam: 420, vx: -16.2, vy: 10.4,  vdeg: -2.7, restA: 0.56, phase: 4.2 },

    // Near layer (5 sharp 1:1 rings: 310-355 px on 1920p; travels ~160-195 px & turns ~20 deg in 5 s!)
    { layer: 2, nx: 0.28, ny: 0.34, screenDiam: 350, vx: 31.0,  vy: -17.5, vdeg: 4.0,  restA: 0.74, phase: 0.2 },
    { layer: 2, nx: 0.70, ny: 0.42, screenDiam: 335, vx: -29.5, vy: 18.0,  vdeg: -4.2, restA: 0.74, phase: 1.7 },
    { layer: 2, nx: 0.16, ny: 0.86, screenDiam: 325, vx: 32.5,  vy: -15.5, vdeg: 4.4,  restA: 0.78, phase: 2.9 },
    { layer: 2, nx: 0.88, ny: 0.82, screenDiam: 330, vx: -30.5, vy: -17.0, vdeg: -3.9, restA: 0.76, phase: 4.1 },
    { layer: 2, nx: 0.44, ny: 0.66, screenDiam: 315, vx: 29.0,  vy: -18.0, vdeg: 4.3,  restA: 0.76, phase: 5.3 }
  ];

  var SWELL_ORDER = [9, 11, 8, 5, 7, 10, 3, 6, 4, 2, 0, 1];

  function createEveningSky(canvas) {
    var ctx = canvas.getContext('2d', { alpha: false });
    var bgGrad = null;
    var rings = [];
    var ringSources = [];
    var sweeps = [];
    var rafId = 0;
    var simTime = 2.0;
    var lastTs = 0;
    var nextTriggerAt = 4.2;
    var triggerCursor = 0;
    var rungIdx = 0;
    var rungHistory = [];
    var W = 1920;
    var H = 1080;
    var screenScale = 1;
    var reduced = P.movesLess();
    var starDust = [];
    var frameLog = [];
    var govWarmup = 16;
    var govSamples = [];
    var govEvalCount = 0;
    var govLastMedMs = 0;
    var govEvalHistory = [];
    var govStartTs = 0;

    function maxWForRung() {
      return RUNGS[Math.min(rungIdx, RUNGS.length - 1)];
    }

    function applyCanvasSize() {
      var vw = Math.max(320, window.innerWidth);
      var vh = Math.max(320, window.innerHeight);
      var capW = Math.min(vw, maxWForRung());
      screenScale = capW / vw;
      W = Math.max(320, Math.round(vw * screenScale));
      H = Math.max(240, Math.round(vh * screenScale));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      if (ctx) {
        try { ctx.imageSmoothingQuality = 'low'; } catch (e) {}
        bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#1c0b34');
        bgGrad.addColorStop(0.45, '#120624');
        bgGrad.addColorStop(1, '#080312');
      }
      var d = P.createDice(0.27);
      starDust = [];
      for (var i = 0; i < 72; i += 1) {
        starDust.push({
          x: Math.round(d() * W),
          y: Math.round(d() * H),
          r: Math.max(1, Math.round((0.7 + Math.pow(d(), 3) * 1.4) * screenScale * 1.4)),
          a: 0.14 + d() * 0.24,
          warm: d() > 0.66
        });
      }
    }

    function disposeRings() {
      for (var i = 0; i < rings.length; i += 1) {
        rings[i].baked.resting.width = rings[i].baked.resting.height = 0;
        rings[i].baked.lit.width = rings[i].baked.lit.height = 0;
      }
      rings = [];
    }

    function buildRingSources(ranked) {
      ringSources = [];
      var styles = ['ballad', 'anthem', 'soul', 'pop'];
      var dice = P.createDice(0.51);
      for (var i = 0; i < RING_SLOTS.length; i += 1) {
        var slot = RING_SLOTS[i];
        var entry = ranked[i % ranked.length];
        var s = entry.singer;
        var songIdx = Math.floor(i / ranked.length);
        var seed = ((s.seed * 6.71 + songIdx * 0.213 + i * 0.037) % 0.94) + 0.03;
        var st = songIdx === 0 ? s.style : styles[(i + songIdx) % styles.length];
        var subScore = s.score === null ? null : Math.max(54, Math.min(100, s.score - songIdx * 4));
        ringSources.push({
          slot: slot,
          points: makeVoicePoints(seed, st, subScore),
          rgb: P.lightOf(s.guestId),
          isGold: subScore !== null && subScore >= 90,
          rot0: dice() * Math.PI * 2
        });
      }
    }

    function bakeRingsForCurrentSize() {
      disposeRings();
      var vpRef = Math.max(0.42, Math.min(1.15, window.innerWidth / 1920));
      var diagRef = Math.max(0.52, Math.min(1.15, Math.hypot(window.innerWidth, window.innerHeight) / 2202));

      for (var i = 0; i < ringSources.length; i += 1) {
        var src = ringSources[i];
        var slot = src.slot;
        var drawDiam = slot.screenDiam * diagRef * screenScale;
        // Near and mid rings bake at crisp 1.0x native canvas pixels; giant far
        // rings bake slightly softer (0.48x + soft optical blur) for depth.
        var bakePx = slot.layer === 0
          ? Math.max(180, Math.round(drawDiam * 0.48))
          : Math.max(150, Math.round(drawDiam));
        var blurPx = slot.layer === 0 ? Math.max(1.2, 2.0 * screenScale) : 0;
        var baked = bakeVoiceRing(src.points, src.rgb, src.isGold, bakePx, blurPx);

        rings.push({
          idx: i,
          layer: slot.layer,
          rgb: src.rgb,
          comet: getCometSprite(src.rgb),
          baked: baked,
          x0: slot.nx * W,
          y0: slot.ny * H,
          vx: slot.vx * vpRef * screenScale,
          vy: slot.vy * vpRef * screenScale,
          rot0: src.rot0,
          vrot: (slot.vdeg * Math.PI) / 180,
          drawDiam: Math.round(drawDiam),
          restA: slot.restA,
          phase: slot.phase,
          breathAmp: slot.layer === 2 ? 0.042 : slot.layer === 1 ? 0.032 : 0.02,
          breathFreq: 0.42 + (i % 5) * 0.09,
          _x: slot.nx * W,
          _y: slot.ny * H,
          _rot: src.rot0,
          _scale: 1
        });
      }
      // Keep active sweeps pointing at the rebuilt ring objects.
      for (var s = 0; s < sweeps.length; s += 1) {
        var idx = sweeps[s].ringIdx;
        if (rings[idx]) sweeps[s].ring = rings[idx];
      }
    }

    function stepDownRung() {
      var prevW = W;
      while (rungIdx < RUNGS.length - 1) {
        rungIdx += 1;
        if (RUNGS[rungIdx] < prevW) break;
      }
      applyCanvasSize();
      if (W < prevW) {
        rungHistory.push(RUNGS[rungIdx]);
        bakeRingsForCurrentSize();
      }
      govWarmup = 6;
      govSamples = [];
      lastTs = 0;
    }

    function wrap(val, min, max) {
      var span = max - min;
      if (span <= 0) return val;
      return ((((val - min) % span) + span) % span) + min;
    }

    function triggerSweep(t) {
      if (rings.length === 0) return;
      var slotIdx = SWELL_ORDER[triggerCursor % SWELL_ORDER.length];
      triggerCursor += 1;
      var ring = rings[slotIdx];
      if (!ring) return;
      for (var i = 0; i < sweeps.length; i += 1) {
        if (sweeps[i].ringIdx === slotIdx) return;
      }
      sweeps.push({
        ringIdx: slotIdx,
        ring: ring,
        startAt: t,
        swellDur: 1.2,
        holdEnd: 2.4,
        totalDur: 4.4
      });
    }

    function seedDeterministicSweeps(t) {
      sweeps = [];
      var step = 2.1;
      var latestIdx = Math.floor(t / step);
      for (var k = Math.max(0, latestIdx - 2); k <= latestIdx; k += 1) {
        var st = k * step;
        if (t - st >= 0 && t - st < 4.4) {
          var slotIdx = SWELL_ORDER[k % SWELL_ORDER.length];
          var ring = rings[slotIdx];
          if (ring) {
            sweeps.push({
              ringIdx: slotIdx,
              ring: ring,
              startAt: st,
              swellDur: 1.2,
              holdEnd: 2.4,
              totalDur: 4.4
            });
          }
        }
      }
      triggerCursor = latestIdx + 1;
      nextTriggerAt = (latestIdx + 1) * step;
    }

    function renderAt(t) {
      if (!ctx) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#110622';
      ctx.fillRect(0, 0, W, H);

      for (var s = 0; s < starDust.length; s += 1) {
        var sd = starDust[s];
        var tw = reduced ? 1 : 0.75 + 0.25 * Math.sin(t * 0.9 + s * 1.9);
        ctx.fillStyle = sd.warm
          ? 'rgba(255,227,160,' + (sd.a * tw).toFixed(3) + ')'
          : 'rgba(218,205,255,' + (sd.a * tw).toFixed(3) + ')';
        ctx.fillRect(sd.x, sd.y, sd.r, sd.r);
      }

      for (var i = 0; i < rings.length; i += 1) {
        var r = rings[i];
        var margin = r.drawDiam * 0.42;
        r._x = wrap(r.x0 + r.vx * t, -margin, W + margin);
        r._y = wrap(r.y0 + r.vy * t, -margin, H + margin);
        r._rot = r.rot0 + r.vrot * t;
        r._scale = reduced ? 1 : 1 + Math.sin(t * r.breathFreq + r.phase) * r.breathAmp;
        r._lit = 0;
        r._wave = -1;
        r._bleedRgb = null;
        r._bleedAmt = 0;
      }

      if (reduced) {
        seedDeterministicSweeps(3.4);
      } else {
        while (t >= nextTriggerAt) {
          triggerSweep(nextTriggerAt);
          nextTriggerAt += 2.1;
        }
      }

      var alive = [];
      for (var swi = 0; swi < sweeps.length; swi += 1) {
        var sw = sweeps[swi];
        var age = t - sw.startAt;
        if (age >= sw.totalDur) continue;
        if (age >= 0 && sw.ring) {
          var rise = P.ease(0, sw.swellDur, age);
          var fall = 1 - P.ease(sw.holdEnd, sw.totalDur, age);
          var amt = rise * fall;
          sw.ring._lit = Math.max(sw.ring._lit, amt);
          var wp = (age - 0.15) / 2.8;
          if (wp >= 0 && wp <= 1) sw.ring._wave = wp;
          if (!reduced) sw.ring._scale *= 1 + 0.05 * amt;

          if (amt > 0.12) {
            var reach = W * 0.36;
            for (var nb = 0; nb < rings.length; nb += 1) {
              var other = rings[nb];
              if (other === sw.ring) continue;
              var dist = Math.hypot(other._x - sw.ring._x, other._y - sw.ring._y);
              if (dist < reach) {
                var share = (1 - dist / reach) * amt;
                if (share > other._bleedAmt) {
                  other._bleedAmt = share;
                  other._bleedRgb = sw.ring.rgb;
                }
              }
            }
          }
        }
        alive.push(sw);
      }
      if (!reduced) sweeps = alive;

      // Pure drawImage additive pass: far -> mid -> near (all layers turn!).
      ctx.globalCompositeOperation = 'lighter';
      // On the lowest fallback rung (640), skip giant far-ring rotation to
      // protect 30 fps on slow CPUs while mid & near keep full rotation.
      var rotateFar = rungIdx < RUNGS.length - 1;
      for (var k = 0; k < rings.length; k += 1) {
        var rg = rings[k];
        var drawSide = rg.drawDiam * rg._scale;
        var half = drawSide / 2;
        var litAlpha = Math.min(0.88, rg._lit * 0.86);
        var restAlpha = rg.restA * (1 - litAlpha * 0.88) * (reduced ? 1 : 0.92 + 0.08 * Math.sin(t * 0.65 + rg.phase));

        if (rg.layer === 0 && !rotateFar && rg._wave < 0) {
          var bx = Math.round(rg._x - rg.drawDiam / 2);
          var by = Math.round(rg._y - rg.drawDiam / 2);
          if (restAlpha > 0.02) {
            ctx.globalAlpha = Math.min(1, restAlpha);
            ctx.drawImage(rg.baked.resting, bx, by, rg.drawDiam, rg.drawDiam);
          }
          if (litAlpha > 0.02) {
            ctx.globalAlpha = litAlpha;
            ctx.drawImage(rg.baked.lit, bx, by, rg.drawDiam, rg.drawDiam);
          }
        } else {
          ctx.save();
          ctx.translate(rg._x, rg._y);
          ctx.rotate(rg._rot);
          if (restAlpha > 0.02) {
            ctx.globalAlpha = Math.min(1, restAlpha);
            ctx.drawImage(rg.baked.resting, -half, -half, drawSide, drawSide);
          }
          if (litAlpha > 0.02) {
            ctx.globalAlpha = litAlpha;
            ctx.drawImage(rg.baked.lit, -half, -half, drawSide, drawSide);
          }
          if (rg._wave >= 0 && rg._wave <= 1) {
            var waveEnv = Math.sin(rg._wave * Math.PI);
            var waveAngle = Math.PI * (-0.47 + rg._wave * 1.94);
            ctx.rotate(waveAngle);
            ctx.globalAlpha = Math.min(1, 0.64 * waveEnv);
            ctx.drawImage(rg.comet, -half, -half, drawSide, drawSide);
          }
          ctx.restore();
        }

        if (rg._bleedRgb && rg._bleedAmt > 0.16) {
          var washSide = Math.round(Math.min(drawSide * 0.92, W * 0.34));
          ctx.globalAlpha = Math.min(0.24, rg._bleedAmt * 0.24);
          ctx.drawImage(
            P.softLight(rg._bleedRgb),
            Math.round(rg._x - washSide / 2),
            Math.round(rg._y - washSide / 2),
            washSide,
            washSide
          );
        }
      }
      ctx.globalAlpha = 1;
    }

    function heroSparksActive() {
      var hs = document.getElementById('hero-sky');
      return !!(hs && hs.querySelectorAll('canvas').length > 1);
    }

    function step(ts) {
      var drawStart = performance.now();
      var rawDtMs = lastTs === 0 ? 0 : Math.max(0, ts - lastTs);
      lastTs = ts;
      if (govStartTs === 0) govStartTs = ts;
      var dtSec = Math.min(0.1, rawDtMs / 1000);
      simTime += dtSec;
      renderAt(simTime);
      var drawMs = performance.now() - drawStart;

      if (rawDtMs > 0) {
        if (frameLog.length < 240) frameLog.push({ ts: ts, dtMs: rawDtMs, drawMs: drawMs, width: W });
        // Skip one-time opening orb/firework intro (capped at 6.5s) so the
        // governor judges steady-state playback, not page-load sparks.
        var inIntro = rungIdx === 0 && (ts - govStartTs < 6500) && heroSparksActive();
        if (inIntro) {
          govWarmup = 12;
          govSamples = [];
        } else if (govWarmup > 0) {
          govWarmup -= 1;
        } else if (rungIdx < RUNGS.length - 1) {
          govSamples.push(rawDtMs);
          if (govSamples.length >= GOV_WINDOW) {
            var sorted = govSamples.slice().sort(function (a, b) { return a - b; });
            var med = sorted[Math.floor(sorted.length / 2)];
            govSamples = [];
            govEvalCount += 1;
            govLastMedMs = Number(med.toFixed(1));
            govEvalHistory.push({ rung: RUNGS[rungIdx], medianMs: govLastMedMs });
            if (med > GOV_LIMIT_MS) {
              stepDownRung();
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    }

    function start(ranked, preserveRung) {
      stop();
      reduced = P.movesLess();
      if (!preserveRung) {
        rungIdx = 0;
        rungHistory = [Math.min(window.innerWidth, RUNGS[0])];
        govEvalCount = 0;
        govLastMedMs = 0;
        govEvalHistory = [];
      }
      govStartTs = 0;
      govWarmup = 16;
      govSamples = [];
      applyCanvasSize();
      buildRingSources(ranked);
      bakeRingsForCurrentSize();
      simTime = 2.0;
      seedDeterministicSweeps(simTime);
      renderAt(simTime);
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

    return {
      start: function (ranked) { start(ranked, false); },
      stop: stop,
      resize: function (ranked) { start(ranked, true); },
      jumpTo: function (seconds) {
        simTime = seconds;
        seedDeterministicSweeps(seconds);
        renderAt(seconds);
      },
      getGovernor: function () {
        return {
          rung: RUNGS[rungIdx],
          canvasW: W,
          canvasH: H,
          history: rungHistory.slice(),
          evalCount: govEvalCount,
          lastMedianMs: govLastMedMs,
          evalHistory: govEvalHistory.slice(),
          samples: govSamples.length
        };
      },
      getRingMetrics: function () {
        var inv = 1 / Math.max(0.01, screenScale);
        return rings.map(function (r) {
          return {
            layer: r.layer,
            x: r._x * inv,
            y: r._y * inv,
            rotDeg: (r._rot * 180) / Math.PI,
            diamPx: Math.round(r.drawDiam * inv),
            lit: Number(r._lit.toFixed(3))
          };
        });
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

  // ── Singer-coloured liquid balls for list rows (no number inside) ──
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
    var boxSide = Math.round(orbPx * 1.56);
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
        var looks = makeStarLooks(singerRgbOrNull);
        var tinted = tintStars(raw, looks.restHit, looks.restMiss);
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

  window.__SB_SHARED = {
    P: P,
    castFor: castFor,
    rankCast: rankCast,
    splitBalanced: splitBalanced,
    makeVoicePoints: makeVoicePoints,
    escapeHtml: escapeHtml,
    countWord: countWord,
    medalSvg: medalSvg,
    miniBubbleHtml: miniBubbleHtml,
    paintMiniCoronas: paintMiniCoronas,
    drawStaticCorona: drawStaticCorona,
    rowSubLine: rowSubLine,
    createEveningSky: createEveningSky
  };
})();
`
}

function sharedBaseCss(glassDataUrl) {
  return `
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body {
  margin: 0;
  width: 100%;
  min-height: 100%;
  background: #0d051a;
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
  display: none;
}
#voice-sky {
  position: fixed;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
  transform: translateZ(0);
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
}
@media (min-width: 1361px) {
  .shell {
    height: 100vh;
    overflow: hidden;
  }
}

/* Header & main stage fill */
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
  background: rgba(11, 4, 22, 0.78);
  box-shadow: 0 0 22px 10px rgba(11, 4, 22, 0.56);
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
  background: rgba(11, 4, 22, 0.78);
  box-shadow: 0 0 22px 10px rgba(11, 4, 22, 0.56);
  font-size: 26px;
  font-weight: 600;
  color: #e6dbfa;
  font-variant-numeric: tabular-nums;
}

/* Tight Gaussian-mist dimming strictly behind text blocks — fades out cleanly
   on all sides with ZERO visible box edge so rings shine right through & between rows! */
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
  background: rgba(9, 3, 18, 0.88);
  filter: blur(16px);
}
.txt-soft.is-tight::before {
  top: -11px;
  right: -18px;
  bottom: -11px;
  left: -18px;
  border-radius: 999px;
  background: rgba(9, 3, 18, 0.94);
  filter: blur(13px);
}

/* Clean dark-plum halo around all floating text for sofa readability */
.singer-name,
.hero-name,
.pod-meta,
.pod-song,
.champ-meta,
.champ-song,
.runner-meta,
.r-sub,
.r-score,
.r-place,
.lb-sub,
.lb-score,
.lb-rank,
.trio-song,
.trio-meta {
  text-shadow:
    0 2px 8px rgba(7, 2, 16, 0.98),
    0 0 20px rgba(7, 2, 16, 0.90),
    0 0 36px rgba(7, 2, 16, 0.72);
}

/* Hide sub-26px "of the notes" label inside hero orbs so every glyph on 1080p >= 26px */
.orb .orb-unit { display: none; }
.orb .orb-text { transform: translateY(-50%); }

/* Let secondary #2/#3 podium orbs settle after landing */
.pod-slot:not(.is-first) .orb.is-landed .orb-liquid,
.pod-slot:not(.is-first) .orb.is-landed .orb-wave,
.runner-card .orb.is-landed .orb-liquid,
.runner-card .orb.is-landed .orb-wave,
.trio-card .orb.is-landed .orb-liquid,
.trio-card .orb.is-landed .orb-wave {
  animation: none;
}

/* Mini singer-coloured liquid ball & unscored glass sphere (NO number inside!) */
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
.singer-ball-fill {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}
.singer-ball-liquid {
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
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: url('${glassDataUrl}') center / 100% 100% no-repeat;
  opacity: 0.72;
  pointer-events: none;
}
.singer-ball-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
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

/* Dedicated bottom trial strip (NEVER overlaps rows at any size!) */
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
  background: rgba(11, 4, 22, 0.84);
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

@media (max-width: 1360px) {
  .sb-brand { font-size: 20px; padding: 5px 14px 5px 10px; }
  .sb-brand .mark { width: 26px; height: 26px; margin-right: 9px; }
  .sb-totals { font-size: 17px; padding: 6px 14px; }
  .corner-btn { font-size: 16px; padding: 5px 11px; }
  .trial-strip { margin-top: 4px; padding-top: 4px; }
}
@media (max-width: 640px) {
  .sb-head { flex-direction: column; align-items: flex-start; }
  .sb-totals { margin-top: 6px; font-size: 15px; }
  .trial-strip { margin-top: 10px; }
  .corner-btn { font-size: 15px; padding: 6px 11px; }
}

@media (prefers-reduced-motion: reduce) {
  .orb-liquid, .orb-wave, .orb-glint, .orb-glow.is-gold, .orb-value,
  .sky-corona, .sky-face {
    animation: none !important;
  }
}
`
}

function proposalAStyle(glassDataUrl) {
  return (
    sharedBaseCss(glassDataUrl) +
    `
.shell {
  padding: 18px 54px 14px;
}

/* Proposal A: Top-3 Podium with three medals + big orbs, ZERO dark box behind names */
.podium {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  flex: none;
  margin: 0 auto 8px;
  width: 100%;
  max-width: 1760px;
}
.podium.is-solo3 {
  flex: 1;
  align-items: flex-start;
  padding-top: 94px;
  margin-bottom: 0;
}
.pod-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 32%;
  max-width: 560px;
  padding: 0 12px;
  margin-top: 32px;
}
.pod-slot.is-first {
  width: 36%;
  max-width: 620px;
  margin-top: 0;
}
.podium.is-solo3 .pod-slot {
  margin-top: 72px;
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
.pod-plate {
  position: relative;
  z-index: 2;
  width: 100%;
  margin-top: 4px;
  text-align: center;
}
.pod-plate .txt-soft {
  padding: 6px 14px 8px;
}
.pod-head-row {
  display: flex;
  align-items: center;
  justify-content: center;
}
.pod-head-row .medal-svg {
  width: 42px;
  height: 46px;
  margin-right: 10px;
  flex: none;
}
.podium.is-solo3 .pod-head-row .medal-svg {
  width: 48px;
  height: 52px;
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
  font-size: 38px;
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.018em;
  color: #f7f1ff;
  word-break: keep-all;
  overflow-wrap: break-word;
}
.pod-slot.is-first .singer-name {
  font-size: 42px;
}
.podium.is-solo3 .singer-name {
  font-size: 44px;
}
.podium.is-solo3 .pod-slot.is-first .singer-name {
  font-size: 50px;
}
.pod-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 600;
  color: #e6dbfa;
  font-variant-numeric: tabular-nums;
}
.pod-song {
  margin-top: 2px;
  font-size: 26px;
  font-weight: 500;
  color: #ffe2a8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Proposal A: Open-sky rows below the podium (NO giant backdrop panel!) */
.roster-zone {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 1520px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: stretch;
  padding: 6px 24px;
  transform: translateZ(0);
}
.roster-row {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  padding: 4px 14px 4px 8px;
}
.r-bar {
  width: 5px;
  height: 52%;
  min-height: 34px;
  max-height: 56px;
  border-radius: 999px;
  margin-right: 16px;
  flex: none;
  background: var(--singer-ink);
  box-shadow: 0 0 12px var(--singer-ink);
}
.r-place {
  width: 56px;
  flex: none;
  text-align: center;
  font-size: 32px;
  font-weight: 800;
  color: #ece2fc;
  font-variant-numeric: tabular-nums;
}
.roster-row .mini-orb-wrap {
  margin-right: 18px;
}
.r-main {
  flex: 1;
  min-width: 0;
  padding-right: 18px;
}
.r-main .txt-soft {
  padding: 4px 12px 5px;
}
.r-main .singer-name {
  font-size: 38px;
}
.roster-zone.is-roomy .r-main .singer-name {
  font-size: 40px;
}
.r-sub {
  margin-top: 2px;
  font-size: 26px;
  font-weight: 500;
  color: #e4d8fa;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.r-score-col {
  flex: none;
  text-align: right;
  min-width: 150px;
}
.r-score-col .txt-soft {
  padding: 4px 10px;
}
.r-score {
  font-size: 42px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.025em;
  color: #f7f1ff;
}
.r-score.is-gold {
  color: #ffe29e;
}
.r-score.is-unscored {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0;
  color: #e6dbfa;
}

/* ── Responsive: Tablet Landscape (<= 1360px) — fits 1180x820 with 0 scroll! ── */
@media (max-width: 1360px) {
  .shell { padding: 10px 20px 10px; }
  .podium { margin-bottom: 4px; }
  .podium.is-solo3 { padding-top: 24px; }
  .pod-slot { margin-top: 14px; padding: 0 8px; }
  .podium.is-solo3 .pod-slot { margin-top: 32px; }
  .pod-plate { margin-top: 0; }
  .pod-plate .txt-soft { padding: 3px 10px 4px; }
  .pod-head-row .medal-svg { width: 28px; height: 31px; margin-right: 7px; }
  .singer-name,
  .r-main .singer-name,
  .roster-zone.is-roomy .r-main .singer-name { font-size: 23px; }
  .pod-slot.is-first .singer-name { font-size: 26px; }
  .podium.is-solo3 .singer-name { font-size: 28px; }
  .podium.is-solo3 .pod-slot.is-first .singer-name { font-size: 32px; }
  .pod-meta { font-size: 15px; margin-top: 2px; }
  .pod-song { font-size: 15px; }
  .roster-zone { padding: 2px 10px; }
  .roster-row { padding: 4px 8px 4px 6px; }
  .r-bar { min-height: 28px; margin-right: 12px; }
  .r-place { width: 34px; font-size: 21px; }
  .roster-row .mini-orb-wrap { margin-right: 12px; }
  .r-main .txt-soft { padding: 2px 8px 3px; }
  .r-sub { font-size: 15px; }
  .r-score-col { min-width: 96px; }
  .r-score { font-size: 27px; }
  .r-score.is-unscored { font-size: 17px; }
}

/* ── Responsive: Phone (<= 640px) — 2-line max names, >= 15px 2nd/3rd subline ── */
@media (max-width: 640px) {
  .shell { padding: 10px 10px 12px; }
  .podium { flex-wrap: wrap; }
  .podium.is-solo3 { padding-top: 10px; }
  .pod-slot.is-first {
    order: -1;
    width: 100%;
    max-width: none;
    margin-top: 0;
    margin-bottom: 6px;
  }
  .pod-slot,
  .podium.is-solo3 .pod-slot {
    width: 50%;
    padding: 0 3px;
    margin-top: 0;
  }
  .pod-plate .txt-soft { padding: 4px 6px 5px; }
  .pod-head-row .medal-svg { width: 24px; height: 26px; margin-right: 5px; }
  .pod-dot { display: none; }
  .singer-name,
  .r-main .singer-name,
  .roster-zone.is-roomy .r-main .singer-name,
  .pod-slot.is-first .singer-name,
  .podium.is-solo3 .singer-name,
  .podium.is-solo3 .pod-slot.is-first .singer-name {
    font-size: 18px;
    line-height: 1.15;
  }
  .pod-meta { font-size: 15px; }
  .pod-song { display: none; }
  .roster-zone { padding: 4px 0; }
  .roster-row { padding: 7px 4px 7px 2px; }
  .r-bar { margin-right: 6px; }
  .r-place { width: 24px; font-size: 17px; }
  .roster-row .mini-orb-wrap { margin-right: 8px; }
  .r-main { padding-right: 6px; }
  .r-main .txt-soft { padding: 2px 6px; }
  .r-sub { font-size: 14px; white-space: normal; }
  .r-score-col { min-width: 62px; }
  .r-score-col .txt-soft { padding: 2px 6px; }
  .r-score { font-size: 20px; }
  .r-score.is-unscored { font-size: 14px; }
}
`
  )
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
  var currentRanked = [];
  var currentPages = [];
  var currentSingerMap = {};
  var currentSingerPoints = {};
  var reduced = P.movesLess();

  function parseInitialCount() {
    var m = /[?&]n=(3|8|15|20)\b/.exec(window.location.search);
    return m ? parseInt(m[1], 10) : 8;
  }

  function maxPerPageForViewport(total) {
    if (window.innerWidth <= 1200) return Math.max(20, total);
    return 6;
  }

  function orbSizes(total, rowCount) {
    var w = window.innerWidth;
    if (w <= 640) return { p1: 108, p2: 76, row: 36 };
    if (w <= 1360) return total <= 3 ? { p1: 156, p2: 120, row: 38 } : { p1: 106, p2: 84, row: 38 };
    if (total <= 3) return { p1: 248, p2: 196, row: 52 };
    return { p1: 146, p2: 118, row: rowCount <= 5 ? 52 : 44 };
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
    var zone = document.getElementById('roster-zone');
    if (!zone) return;
    var totalPages = Math.max(1, currentPages.length);
    if (page >= totalPages) page = 0;
    var shown = currentPages[page] || [];
    var sizes = orbSizes(currentRanked.length, shown.length);
    var roomy = shown.length <= 5;

    zone.className = 'roster-zone' + (roomy ? ' is-roomy' : '');
    zone.innerHTML = shown.map(function (entry) {
      var s = entry.singer;
      var ink = P.inkOf(s.guestId);
      var isUnscored = s.score === null;
      var placeHtml = entry.place !== null
        ? '<span class="txt-soft is-tight">' + entry.place + '</span>'
        : '';
      var rightText = isUnscored ? 'Not scored' : (s.score + '%');
      var scoreCls = isUnscored ? ' is-unscored' : (s.score >= 90 ? ' is-gold' : '');

      return '<div class="roster-row" style="--singer-ink:' + ink + '">' +
        '<div class="r-bar" aria-hidden="true"></div>' +
        '<div class="r-place">' + placeHtml + '</div>' +
        S.miniBubbleHtml(entry, sizes.row) +
        '<div class="r-main">' +
          '<div class="txt-soft">' +
            '<div class="singer-name">' + S.escapeHtml(s.name) + '</div>' +
            '<div class="r-sub">' + S.rowSubLine(s, roomy && window.innerWidth > 960) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="r-score-col">' +
          '<div class="txt-soft is-tight"><span class="r-score' + scoreCls + '">' + rightText + '</span></div>' +
        '</div>' +
      '</div>';
    }).join('');

    S.paintMiniCoronas(zone, currentSingerPoints, currentSingerMap);
    renderStrip(totalPages);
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
      voiceSky.start(currentRanked);
    }

    var totalSongs = 0;
    var totalCheers = 0;
    for (var t = 0; t < currentRanked.length; t += 1) {
      totalSongs += currentRanked[t].singer.songs;
      totalCheers += currentRanked[t].singer.cheers;
    }

    var top3 = currentRanked.slice(0, 3);
    var rest = currentRanked.slice(3);
    currentPages = S.splitBalanced(rest, maxPerPageForViewport(rest.length));
    if (page >= currentPages.length) page = 0;

    var sizes = orbSizes(currentRanked.length, currentPages[0] ? currentPages[0].length : 0);
    var podOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;

    var podHtml = podOrder.map(function (entry) {
      var s = entry.singer;
      var isFirst = entry === top3[0];
      var orbPx = isFirst ? sizes.p1 : sizes.p2;
      var coronaSide = Math.round(orbPx * 2 * P.CORONA_REACH);
      var stageH = Math.round(orbPx * (rest.length === 0 ? 1.56 : 1.32));
      var ink = P.inkOf(s.guestId);
      var meta = S.rowSubLine(s, false);
      var coronaTag = isFirst
        ? ''
        : '<canvas class="pod-corona" data-singer="' + s.id + '" data-gold="' + (s.score >= 90 ? '1' : '0') + '" width="' + coronaSide + '" height="' + coronaSide + '" style="width:' + coronaSide + 'px;height:' + coronaSide + 'px"></canvas>';

      return '<div class="pod-slot' + (isFirst ? ' is-first' : '') + '">' +
        '<div class="pod-orb-stage" style="width:' + coronaSide + 'px;height:' + stageH + 'px">' +
          coronaTag +
          '<div class="pod-orb-host" data-podium-id="' + s.id + '" data-score="' + s.score + '" data-first="' + (isFirst ? '1' : '0') + '" style="font-size:' + orbPx + 'px"></div>' +
        '</div>' +
        '<div class="pod-plate">' +
          '<div class="txt-soft">' +
            '<div class="pod-head-row">' +
              S.medalSvg(entry.place || 1) +
              '<span class="pod-dot" style="background:' + ink + ';color:' + ink + '"></span>' +
              '<span class="singer-name">' + S.escapeHtml(s.name) + '</span>' +
            '</div>' +
            '<div class="pod-meta">' + meta + '</div>' +
            (rest.length === 0 ? '<div class="pod-song">' + S.escapeHtml(s.bestSong) + '</div>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    var main = document.getElementById('stage-main');
    document.getElementById('sb-totals').textContent =
      S.countWord(currentRanked.length, 'singer') + ' · ' +
      S.countWord(totalSongs, 'song') + ' · ' +
      P.cheersLine(totalCheers);

    main.innerHTML =
      '<section class="podium' + (rest.length === 0 ? ' is-solo3' : '') + '">' + podHtml + '</section>' +
      (rest.length > 0 ? '<section id="roster-zone" class="roster-zone"></section>' : '');

    var podHosts = main.querySelectorAll('.pod-orb-host');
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
    var podCoronas = main.querySelectorAll('canvas.pod-corona');
    for (var c = 0; c < podCoronas.length; c += 1) {
      var pc = podCoronas[c];
      var psid = pc.getAttribute('data-singer');
      S.drawStaticCorona(pc, currentSingerPoints[psid] || [], pc.getAttribute('data-gold') === '1', null);
    }

    if (rest.length > 0) {
      renderRosterOnly();
    } else {
      renderStrip(1);
    }

    if (firstOrbEl && firstEntry && firstEntry.singer.score !== null) {
      var sky = P.createScoreSky(document.getElementById('hero-sky'));
      heroSkies.push(sky);
      var quiet = Array.prototype.slice.call(document.querySelectorAll('.txt-soft, .sb-head'));
      sky.play('hero-a-' + count, {
        scene: 'best',
        orb: firstOrbEl,
        score: firstEntry.singer.score,
        print: { points: currentSingerPoints[firstEntry.singer.id], faces: [] },
        quiet: quiet
      });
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
      voiceSky.resize(currentRanked);
      renderAll(false);
    }, 120);
  });

  window.__sb = {
    setCount: function (n) { count = n; page = 0; renderAll(true); },
    setPage: function (p) { page = p; renderRosterOnly(); },
    pageCount: function () { return Math.max(1, currentPages.length); },
    jumpTo: function (sec) { voiceSky.jumpTo(sec); },
    getGovernor: function () { return voiceSky.getGovernor(); },
    getRingMetrics: function () { return voiceSky.getRingMetrics(); },
    resetPerf: function () { voiceSky.resetLog(); },
    getPerf: function () { return voiceSky.getLog(); }
  };

  count = parseInitialCount();
  renderAll(true);
})();
`
}

function proposalBStyle(glassDataUrl) {
  return (
    sharedBaseCss(glassDataUrl) +
    `
.shell {
  padding: 18px 50px 14px;
}

.split {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  width: 100%;
  max-width: 1820px;
  margin: 10px auto 0;
}

/* Proposal B: Left Column = Persistent Top-3 Podium, ZERO dark boxes */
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
.champ-plate {
  position: relative;
  z-index: 2;
  width: 100%;
  margin-top: 4px;
  text-align: center;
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
  width: 44px;
  height: 48px;
  margin-right: 11px;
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
  margin-top: 3px;
  font-size: 26px;
  font-weight: 600;
  color: #ffe2a8;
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
.runner-corona {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.runner-plate {
  position: relative;
  z-index: 2;
  width: 100%;
  margin-top: 4px;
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
  width: 34px;
  height: 38px;
  margin-right: 8px;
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

/* Right Column: Open-sky ranked list starting at Place 4 (NO giant dark panel!) */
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

/* 3-singer asymmetric mode in B: open sky, tight dimming behind text only */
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
  margin-right: 28px;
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
  width: 46px;
  height: 50px;
  margin-right: 12px;
  flex: none;
}
.trio-info .singer-name {
  font-size: 44px;
  font-weight: 800;
  line-height: 1.12;
  color: #f7f1ff;
}
.trio-song {
  margin-top: 6px;
  font-size: 26px;
  font-weight: 600;
  color: #ffe2a8;
}
.trio-meta {
  margin-top: 4px;
  font-size: 26px;
  font-weight: 500;
  color: #e6dbfa;
}

/* ── Responsive: Tablet Landscape (<= 1360px) ──────────────── */
@media (max-width: 1360px) {
  .shell { padding: 10px 20px 10px; }
  .split { margin-top: 6px; }
  .podium-rail { width: 41%; padding-right: 18px; }
  .hero-name { font-size: 28px; }
  .champ-meta, .champ-song { font-size: 16px; }
  .champ-title-row .medal-svg { width: 30px; height: 33px; margin-right: 8px; }
  .runner-head .medal-svg { width: 26px; height: 29px; margin-right: 6px; }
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
  .trio-info .singer-name { font-size: 30px; }
  .trio-song, .trio-meta { font-size: 17px; }
}

/* ── Responsive: Tablet Portrait (<= 960px) & Phone ────────── */
@media (max-width: 960px) {
  .split { flex-direction: column; }
  .podium-rail,
  .split.is-trio-only .podium-rail { width: 100%; padding-right: 0; margin-bottom: 12px; }
  .runners-pair { max-width: 680px; margin: 10px auto 0; width: 100%; }
}
@media (max-width: 640px) {
  .shell { padding: 10px 10px 12px; }
  .hero-name { font-size: 23px; }
  .champ-meta, .champ-song { font-size: 15px; }
  .runner-card { width: 49%; }
  .runner-plate .txt-soft { padding: 4px 5px 5px; }
  .runner-head .medal-svg { width: 22px; height: 25px; margin-right: 5px; }
  .runner-card .singer-name { font-size: 18px; line-height: 1.15; }
  .runner-meta { font-size: 15px; }
  .board-col { padding: 4px 0; }
  .lb-row { padding: 7px 2px 7px 0; }
  .lb-rank { width: 22px; font-size: 17px; }
  .lb-row .mini-orb-wrap { margin: 0 7px 0 2px; }
  .lb-dot { display: none; }
  .lb-main { padding-right: 6px; }
  .lb-main .txt-soft { padding: 2px 6px; }
  .lb-row .singer-name,
  .board-col.is-roomy .lb-row .singer-name {
    font-size: 18px;
    line-height: 1.15;
  }
  .lb-sub { font-size: 14px; padding-left: 0; white-space: normal; overflow: visible; text-overflow: clip; }
  .lb-right { min-width: 56px; }
  .lb-right .txt-soft { padding: 2px 5px; }
  .lb-score { font-size: 20px; }
  .lb-score.is-unscored { font-size: 14px; }
  .lb-bar { display: none; }
  .trio-card { padding: 10px 4px; }
  .trio-orb-stage { margin-right: 14px; }
  .trio-info .singer-name { font-size: 20px; }
  .trio-song, .trio-meta { font-size: 15px; }
}
`
  )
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
  var currentRanked = [];
  var currentPages = [];
  var currentSingerMap = {};
  var currentSingerPoints = {};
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
    if (w <= 640) return { c1: 112, r2: 74, row: 34, trio: 92 };
    if (w <= 1360) return { c1: 142, r2: 88, row: 40, trio: 120 };
    if (total <= 3) return { c1: 256, r2: 148, row: 60, trio: 162 };
    return { c1: 186, r2: 114, row: rowCount <= 5 ? 58 : 48, trio: 162 };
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
        S.miniBubbleHtml(entry, sz.row) +
        '<div class="lb-main">' +
          '<div class="txt-soft">' +
            '<div class="lb-name-line">' +
              '<span class="lb-dot" style="background:' + ink + ';color:' + ink + '"></span>' +
              '<span class="singer-name">' + S.escapeHtml(s.name) + '</span>' +
            '</div>' +
            '<div class="lb-sub">' + S.rowSubLine(s, roomy && window.innerWidth > 1200) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="lb-right">' + rightHtml + '</div>' +
      '</div>';
    }).join('');

    S.paintMiniCoronas(col, currentSingerPoints, currentSingerMap);
    renderStrip(totalPages);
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
      voiceSky.start(currentRanked);
    }

    var totalSongs = 0;
    var totalCheers = 0;
    for (var t = 0; t < currentRanked.length; t += 1) {
      totalSongs += currentRanked[t].singer.songs;
      totalCheers += currentRanked[t].singer.cheers;
    }

    var top3 = currentRanked.slice(0, 3);
    var rest = currentRanked.slice(3);
    currentPages = S.splitBalanced(rest, maxPerPageForViewport(rest.length));
    if (page >= currentPages.length) page = 0;

    var sz = sizesFor(currentRanked.length, currentPages[0] ? currentPages[0].length : 0);
    var champ = top3[0];
    var cs = champ.singer;
    var champStageSide = Math.round(sz.c1 * 2 * P.CORONA_REACH);

    document.getElementById('sb-totals').textContent =
      S.countWord(currentRanked.length, 'singer') + ' · ' +
      S.countWord(totalSongs, 'song') + ' · ' +
      P.cheersLine(totalCheers);

    var main = document.getElementById('stage-main');

    if (rest.length === 0) {
      var rightTrio = top3.slice(1).map(function (entry) {
        var s = entry.singer;
        var cSide = Math.round(sz.trio * 2 * P.CORONA_REACH);
        return '<div class="trio-card">' +
          '<div class="trio-orb-stage" style="width:' + cSide + 'px;height:' + Math.round(sz.trio * 1.64) + 'px">' +
            '<canvas class="runner-corona" data-singer="' + s.id + '" data-gold="' + (s.score >= 90 ? '1' : '0') + '" width="' + cSide + '" height="' + cSide + '" style="width:' + cSide + 'px;height:' + cSide + 'px"></canvas>' +
            '<div class="podium-orb-host" data-pid="' + s.id + '" data-score="' + s.score + '" style="font-size:' + sz.trio + 'px"></div>' +
          '</div>' +
          '<div class="trio-info">' +
            '<div class="txt-soft">' +
              '<div class="trio-head">' + S.medalSvg(entry.place || 2) + '<span class="singer-name">' + S.escapeHtml(s.name) + '</span></div>' +
              '<div class="trio-song">' + S.escapeHtml(s.bestSong) + '</div>' +
              '<div class="trio-meta">' + S.rowSubLine(s, false) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      main.innerHTML =
        '<main class="split is-trio-only">' +
          '<aside class="podium-rail">' +
            '<div class="champ-block">' +
              '<div class="champ-stage" style="width:' + champStageSide + 'px;height:' + Math.round(sz.c1 * 1.60) + 'px">' +
                '<div class="hero-orb-host" id="champ-orb" style="font-size:' + sz.c1 + 'px"></div>' +
              '</div>' +
              '<div class="champ-plate">' +
                '<div class="txt-soft">' +
                  '<div class="champ-title-row">' + S.medalSvg(champ.place || 1) + '<span class="hero-name">' + S.escapeHtml(cs.name) + '</span></div>' +
                  '<div class="champ-song">' + S.escapeHtml(cs.bestSong) + '</div>' +
                  '<div class="champ-meta">' + S.rowSubLine(cs, false) + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</aside>' +
          '<section class="trio-right">' + rightTrio + '</section>' +
        '</main>';
    } else {
      var runnersHtml = top3.slice(1).map(function (entry) {
        var s = entry.singer;
        var rSide = Math.round(sz.r2 * 2 * P.CORONA_REACH);
        return '<div class="runner-card">' +
          '<div class="runner-stage" style="width:' + rSide + 'px;height:' + Math.round(sz.r2 * 1.48) + 'px">' +
            '<canvas class="runner-corona" data-singer="' + s.id + '" data-gold="' + (s.score >= 90 ? '1' : '0') + '" width="' + rSide + '" height="' + rSide + '" style="width:' + rSide + 'px;height:' + rSide + 'px"></canvas>' +
            '<div class="podium-orb-host" data-pid="' + s.id + '" data-score="' + s.score + '" style="font-size:' + sz.r2 + 'px"></div>' +
          '</div>' +
          '<div class="runner-plate">' +
            '<div class="txt-soft">' +
              '<div class="runner-head">' + S.medalSvg(entry.place || 2) + '<span class="singer-name">' + S.escapeHtml(s.name) + '</span></div>' +
              '<div class="runner-meta">' + S.rowSubLine(s, false) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      main.innerHTML =
        '<main class="split">' +
          '<aside class="podium-rail">' +
            '<div class="champ-block">' +
              '<div class="champ-stage" style="width:' + champStageSide + 'px;height:' + Math.round(sz.c1 * 1.44) + 'px">' +
                '<div class="hero-orb-host" id="champ-orb" style="font-size:' + sz.c1 + 'px"></div>' +
              '</div>' +
              '<div class="champ-plate">' +
                '<div class="txt-soft">' +
                  '<div class="champ-title-row">' + S.medalSvg(champ.place || 1) + '<span class="hero-name">' + S.escapeHtml(cs.name) + '</span></div>' +
                  '<div class="champ-meta">' + S.rowSubLine(cs, false) + '</div>' +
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
      heroSky = P.createScoreSky(document.getElementById('hero-sky'));
      var quiet = Array.prototype.slice.call(document.querySelectorAll('.txt-soft, .sb-head'));
      heroSky.play('hero-b-' + count, {
        scene: 'best',
        orb: champHost.firstElementChild,
        score: cs.score,
        print: { points: currentSingerPoints[cs.id], faces: [] },
        quiet: quiet
      });
    }

    var otherOrbs = main.querySelectorAll('.podium-orb-host');
    for (var k = 0; k < otherOrbs.length; k += 1) {
      var h = otherOrbs[k];
      var pid = h.getAttribute('data-pid');
      var sc = parseInt(h.getAttribute('data-score') || '0', 10);
      var orb = P.createScoreOrb(h);
      orb.show('pod-b-' + count + '-' + pid, sc);
    }
    var rCoronas = main.querySelectorAll('canvas.runner-corona');
    for (var c = 0; c < rCoronas.length; c += 1) {
      var rc = rCoronas[c];
      var sid = rc.getAttribute('data-singer');
      S.drawStaticCorona(rc, currentSingerPoints[sid] || [], rc.getAttribute('data-gold') === '1', null);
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
      voiceSky.resize(currentRanked);
      renderAll(false);
    }, 120);
  });

  window.__sb = {
    setCount: function (n) { count = n; page = 0; renderAll(true); },
    setPage: function (p) { page = p; renderRowsOnly(); },
    pageCount: function () { return Math.max(1, currentPages.length); },
    jumpTo: function (sec) { voiceSky.jumpTo(sec); },
    getGovernor: function () { return voiceSky.getGovernor(); },
    getRingMetrics: function () { return voiceSky.getRingMetrics(); },
    resetPerf: function () { voiceSky.resetLog(); },
    getPerf: function () { return voiceSky.getLog(); }
  };

  count = parseInitialCount();
  renderAll(true);
})();
`
}

function buildPageHtml({ title, brandCss, pageCss, partyBundle, pageScript }) {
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
  <script>${partyBundle}</script>
  <script>${sharedRuntimeJs()}</script>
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
  pageScript: proposalAScript(),
})

const htmlB = buildPageHtml({
  title: 'MercuryPitch Scoreboard (B)',
  brandCss,
  pageCss: proposalBStyle(glassDataUrl),
  partyBundle,
  pageScript: proposalBScript(),
})

const pathA = join(OUT, 'a.html')
const pathB = join(OUT, 'b.html')
writeFileSync(pathA, htmlA, 'utf8')
writeFileSync(pathB, htmlB, 'utf8')
console.log(
  `built ${pathA} (${Math.round(Buffer.byteLength(htmlA) / 1024)} KB) and ${pathB} (${Math.round(Buffer.byteLength(htmlB) / 1024)} KB)`,
)
