// ============================================================
// Card shaders — the foil, the lacquer and the painting under it
// ============================================================
//
// One program draws the whole card. Each side is printed as two pictures: the
// colours, and a mask that says where gold lies (red), when it lights up
// (green) and what is engraved (blue). So the golden line grows in here, and
// nothing is uploaded while the card moves.
//
// The light follows one rule: every layer reads the same view and light, as
// the card itself sees them (`view`, `seen`), so the foil, the sunburst and
// the flakes answer the same movement. The numbers are mockup B's: compare
// pictures with it before changing one.
//
// uMir draws the same card once more as its reflection on the floor: x is 1
// then, y the floor's height, z how much of the reflection is seen.
//
// The side toward the eye (uNear above 0, see card-renderer.ts) carries the
// two voices' lights. uSide says which long side that is, and how squarely it
// faces the eye; uMeet how far each light still is from where they meet, where
// that is, and how brightly they flash there; uShine how much of all that light
// there is (card-edge.ts). The sizes in the vertex shader are card-mesh.ts's.

export const CARD_VERT = `#version 300 es
in vec3 p;
in vec3 n;
in float k;
uniform mat4 uP;
uniform mat3 uR;
uniform vec3 uT;
uniform vec3 uMir;
uniform vec2 uSide;
uniform vec3 uMeet;
out vec3 vN;
out vec3 vV;
out vec3 vS;
out vec2 vU;
out vec3 vL;
out float vK;
out float vD;
void main() {
  vec3 q = uR * p + uT;
  vL = p;
  // The way the side looks here, without its bevel's slant.
  vS = uR * vec3(n.xy / max(length(n.xy), .001), 0.);
  if (k > 1.5) {
    // The glow lies round the long side toward the eye, and looks at it.
    vec3 a = uR * vec3(uSide.x * .32, -.5, 0.) + uT;
    vec3 b = uR * vec3(uSide.x * .32, .5, 0.) + uT;
    vec3 along = normalize(b - a);
    vec3 across = normalize(cross(along, normalize(-a - b)));
    float r = .40 * smoothstep(.05, .75, uSide.y);
    // Past the card's ends no further than glow() has light: an empty sheet is
    // not free.
    float end = min(r, .07 + .35 * uMeet.x);
    q = (p.y > 0. ? b : a) + along * p.y * end + across * p.x * r;
    vL = vec3(p.x * r, p.y * (.5 + end), r);
    // It begins where the metal ends, which is not as far to one hand as to
    // the other: here the flat of the side stands out, there its bevel.
    float level = .010 * abs(dot(uR[2], across));
    float bevel = .018 * abs(dot(uR[2], across));
    float lean = -.008 * uSide.x * dot(uR[0], across);
    vS = vec3(max(level, bevel + lean), max(level, bevel - lean), 0.);
  }
  vD = 0.;
  if (uMir.x > 0.) {
    vD = q.y - uMir.y;
    q.y = 2. * uMir.y - q.y;
  }
  vN = uR * n;
  vV = -q;
  vU = vec2(k * p.x / .64 + .5, .5 - p.y);
  vK = k;
  gl_Position = uP * vec4(q, 1.);
}`

export const CARD_FRAG = `#version 300 es
precision highp float;
in vec3 vN;
in vec3 vV;
in vec3 vS;
in vec2 vU;
in vec3 vL;
in float vK;
in float vD;
uniform vec3 uMir;
uniform sampler2D tA, mA, tB, mB, tP;
uniform mat3 uR;
uniform vec2 uLt, uSide;
uniform vec3 uMeet;
uniform float uL, uVeil, uCap, uBand, uLight, uNear, uShine;
out vec4 o;

// All of it, or what is left of it on the floor.
float shown() { return uMir.x > 0. ? uMir.z * exp(-vD * 4.6) * .42 : 1.; }

vec4 done(vec3 c) { return vec4(c, 1.) * shown(); }

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 iris(float t) {
  return mix(.5 + .5 * cos(6.2832 * (t + vec3(0., .33, .67))), vec3(1.), .3);
}

// Flakes in the lacquer: each one is tilted its own way and flashes when the
// light meets it.
float flakes(vec2 u, vec2 h, float n) {
  vec2 g = u * vec2(n, n * 1.5625);
  vec2 c = floor(g);
  vec2 r = vec2(hash(c), hash(c + 17.3));
  vec2 d = h - (r - .5) * 1.5;
  vec2 q = fract(g) - .5 - (r.yx - .5) * .5;
  return exp(-dot(d, d) * 150.) * smoothstep(.26, .05, length(q)) * step(.45, hash(c + 4.1));
}

// pow() has no answer for a number below 0.
float sq(float x) { return x * x; }

// The room the card reflects: a warm stage light, a wide violet one, a dim
// ceiling.
vec3 room(vec3 d) {
  float a = atan(d.x, d.z);
  float warm = exp(-sq((a - .62) / .17)) * smoothstep(-.75, .15, d.y);
  float violet = exp(-sq((a + .95) / .34));
  float slit = exp(-sq((a + .12) / .05)) * .35;
  float up = smoothstep(.35, .95, d.y);
  float back = exp(-sq((abs(a) - 2.5) / .4));
  return vec3(1., .84, .58) * warm * 1.7 + vec3(.46, .42, 1.) * violet * .8
    + vec3(1., .95, .86) * slit + vec3(.62, .6, 1.) * up * .45
    + vec3(.9, .72, .5) * back * .8 + vec3(.03, .03, .075);
}

// ── The light in the side ──────────────────────────────────
// The singer's rises gold from its foot, the twin's comes down violet from its
// top, and where they meet it burns white.
const vec3 SINGER = vec3(1., .69, .25);
const vec3 TWIN = vec3(.56, .34, 1.);
const vec3 BOTH = vec3(1., .94, .86);

float bump(float x, float s) { return exp(-x * x / (2. * s * s)); }

// A light that ends in a tip: from there inwards it swells, burns brightest a
// little behind it, and settles. The softer it is seen, the rounder its end, or
// the glow would begin along a sharp line.
float flame(float inwards, float soft) {
  float s = .001 + .35 * soft;
  float z = (inwards + soft) / s;
  float x = s * (max(z, 0.) + log(1. + exp(-abs(z))));
  return (1. - exp(-x / (.022 + soft))) * (.50 + .95 * exp(-x / .13));
}

// How much of each light there is at height y.
vec2 lights(float y, float soft) {
  return vec2(flame(uMeet.y - uMeet.x - y, soft), flame(y - uMeet.y - uMeet.x, soft));
}

// How far from the card's middle the lights reach: round its corners while they
// are apart, and not quite to the corners when they meet. There the card's own
// metal closes the edge; lit to its very ends it looked like a sawn-off rod.
float reach() { return .485 + .35 * uMeet.x; }

// All of the side's light comes out of the next three.
vec3 colour(vec2 l) { return (SINGER * (l.x + .05) + TWIN * l.y) * uShine; }

vec3 both(float much) { return BOTH * (much * uShine); }

// The metal between the two lights shines with both: it would be black there.
vec3 between(float y) {
  return (SINGER * (.15 + .34 * exp(-max(y - uMeet.y + uMeet.x, 0.) * 9.))
    + TWIN * .40 * exp(-max(uMeet.y + uMeet.x - y, 0.) * 9.)) * uShine;
}

// A strong light makes gold bright, not lemon: the hue stays.
vec3 mild(vec3 c) {
  float m = max(max(c.r, max(c.g, c.b)), .001);
  float k = 1. - exp(-m * 1.35);
  return mix(c * (k / m), vec3(k), smoothstep(1.2, 4., m) * .5);
}

// The glow round the side toward the eye. It begins at the side's own rims, so
// that the side itself stays sharp.
vec4 glow() {
  float r = vL.z;
  float x = abs(vL.x);
  float h = abs(vL.y);
  float rim = vL.x > 0. ? vS.x : vS.y;
  float d = length(max(vec2(x, h) - vec2(rim, min(reach() - .065, .46)), 0.));
  vec3 l = colour(lights(clamp(vL.y, -.5, .5), .02 + d * 1.1));
  // Close by in the light's own colour; further out the night takes it.
  vec3 far = l * vec3(.80, .50, 1.05);
  l = l * (.50 * exp(-d * 75.) + .20 * exp(-d * 26.)) + far * .17 * exp(-d * 8.5);
  float over = smoothstep(rim, rim * .6, x) * smoothstep(.50, .47, h);
  // The sheet ends where this does.
  l *= (1. - .75 * over) * (1. - .45 * smoothstep(.12, .5, h)) * smoothstep(reach() + .085, reach() - .145, h);
  float y = vL.y - uMeet.y;
  float e = length(vec2(vL.x, y));
  l += both(uMeet.z) * (.42 * exp(-e * 34.) + .13 * exp(-e * 10.) + .14 * exp(-abs(y) * 170.) * exp(-x * 8.));
  l *= smoothstep(.06, 1., uSide.y) * smoothstep(r, r * .45, max(x, h - .5));
  // Half a step of noise: a glow this wide would show its steps.
  l = max(l + (hash(gl_FragCoord.xy * .37) - .5) / 255., 0.);
  return vec4(l, min(max(l.r, max(l.g, l.b)) * 1.25, 1.)) * shown();
}

// The side toward the eye, of metal c: a groove of light between gilded rims.
vec4 nearSide(vec3 c, vec3 V) {
  float at = dot(normalize(vS), V);
  float on = smoothstep(.06, .95, at);
  // It comes in slowly over the line of gold that the resting card has there.
  // Into the gaps goes all of it: whatever is left out there is a hairline of
  // night.
  float seen = uMir.x > 0. ? smoothstep(0., .03, at) : smoothstep(.02, .16, at);
  if (uNear > 1.5) seen = 1.;
  float h = abs(vL.y);
  float dim = 1. - .4 * smoothstep(.12, .5, h);
  float ends = dim * smoothstep(reach(), reach() - .115, h);
  float t = vL.z / .010;
  float px = fwidth(t);
  float groove = smoothstep(1. + px, .84 - px, abs(t)) * smoothstep(reach() - .01, reach() - .085, h);
  vec2 l = lights(vL.y, 0.);
  vec3 wide = colour(lights(vL.y, .035)) * ends * on;
  // A thread of light, thin where the light is weak, so that it ends in points.
  float thread = bump(t, .09 + .18 * min(max(l.x, l.y) * ends, 1.));
  // Where they meet, a small bright spark grows into the flash.
  float y = vL.y - uMeet.y;
  float spark = sqrt(uMeet.z);
  vec3 lit = wide * .5 + colour(l) * ends * on * 2.4 * thread
    + both(spark) * on * bump(y, .0007 + .0123 * spark) * (1. + 3. * bump(t, .05 + .45 * spark));
  c = mild(c) + between(vL.y) * on * dim * (.55 + .45 * abs(t));
  vec3 metal = c * mix(1., .55, on);
  vec3 rims = c * (1. - .2 * on) + (1. - c) * (1. - exp(-wide * .9 - both(uMeet.z) * on * bump(y, .002 + .024 * spark) * 2.5));
  return done(mix(rims, metal + (1. - metal * .5) * (1. - exp(-lit * 1.2)), groove)) * seen;
}

void main() {
  if (vK > 1.5) {
    o = glow();
    return;
  }
  vec3 V = normalize(vV);
  vec3 N = normalize(vN);

  // The gilded side and its bevels.
  if (vK > -.5 && vK < .5) {
    vec3 R = reflect(-V, N);
    vec3 g = vec3(1., .74, .36);
    float w = .5 + .5 * max(dot(N, normalize(vec3(.5, .55, .7))), 0.);
    float spark = pow(max(dot(R, normalize(vec3(.55, .5, .7))), 0.), 26.);
    vec3 E = room(R);
    // Straight up and straight down all the room's lights meet in one point,
    // which would draw a bright line across the corners of an edge that is
    // looked at. Near there it is their mean that is seen.
    if (uNear > .5) {
      vec3 mean = vec3(.23, .19, .24) + vec3(.28, .27, .45) * max(R.y, 0.);
      E = mix(mean, E, smoothstep(0., .45, length(R.xz)));
    }
    vec3 metal = g * (E * 1.5 + .26 * w) + vec3(1., .9, .7) * spark * .7;
    o = uNear > .5 ? nearSide(metal, V) : done(metal);
    return;
  }

  // A real card is never quite flat, so light travels across it.
  vec3 bend = uR * vec3(vL.x * .62, vL.y * .30, 0.);
  vec3 Nb = normalize(N + bend);
  vec3 R = reflect(-V, Nb);
  vec3 E = room(R);
  float nv = max(dot(Nb, V), 0.);
  float fresnel = .045 + .955 * pow(1. - nv, 5.);
  float diffuse = .80 + .34 * max(dot(N, normalize(vec3(.35, .45, .85))), 0.);

  vec2 view = vec2(dot(V, uR * vec3(vK, 0., 0.)), dot(V, uR * vec3(0., 1., 0.)));
  vec2 seen = view + uLt;
  float b0 = dot(vU - .5, vec2(.8, -.6)) - view.x * 1.3 + view.y * .85 + uLt.x * .4 + uBand;
  float band = exp(-b0 * b0 * 34.) + .35 * exp(-b0 * b0 * 6.);

  vec3 gold = vec3(1., .80, .42);
  vec3 c;
  vec3 m;
  vec3 holo;
  float lit;
  float tip = 0.;
  float halo = 0.;

  if (vK < 0.) {
    // The range side: dark lacquer, and the line that grows with uL.
    c = texture(tB, vU).rgb;
    m = texture(mB, vU).rgb;
    float t = m.g;
    float grown = uL * 1.03;
    lit = smoothstep(t - .004, t + .012, grown) * step(.004, m.g);
    tip = exp(-abs(grown - t) * 52.) * lit * smoothstep(1.03, 1., grown) * step(fwidth(m.g), .014);
    halo = textureLod(mB, vU, 4.5).r;
    // The voice type comes as the line passes its highest note.
    c = mix(texture(tB, vec2(vU.x, .853)).rgb, c, vU.y < .853 ? 1. : smoothstep(.36, .52, uL));
    float grow = .35 + .65 * uL;
    holo = m.b * (vec3(1., .82, .5) * .05 + iris(b0 * 1.1 + vU.y * .5) * band * .75 * grow)
      + vec3(1., .86, .6) * flakes(vU, seen, 64.) * .8 * (1. - m.r);
  } else {
    // The twin's side. The painting lies deeper than the print, so the two
    // move against each other.
    vec2 pu = (vU - .5) * .93 + .5 + vec2(-view.x / .64, view.y) * .052;
    c = texture(tP, pu).rgb;
    vec4 pr = texture(tA, vU);
    m = texture(mA, vU).rgb;
    float l = dot(c, vec3(.3, .59, .11));
    vec3 night = vec3(.055, .045, .15);
    vec3 rim = night + vec3(.62, .5, 1.) * pow(l, 2.6) * .9;
    float outline = smoothstep(1., .84, uVeil);
    float person = smoothstep(.62, .0, uVeil);
    vec2 e2 = min(vU, 1. - vU) * vec2(.64, 1.);
    c *= mix(.45, 1., smoothstep(.006, .05, min(e2.x, e2.y)));
    c = mix(mix(night, rim, outline), c, person);
    // A sunburst from the lamp in the painting.
    vec2 g = vU - vec2(.95, .03);
    float rad = length(g * vec2(.64, 1.));
    float an = atan(g.y, g.x * .64);
    float mirror = exp(-dot(seen, seen) * 5.);
    float ray = pow(.5 + .5 * cos(an * 84.), 3.);
    holo = (iris(dot(seen, normalize(g)) * 2.3 + rad * 1.7) * (mirror * .16 + band * .30) * (.3 + .7 * ray)
        + vec3(1., .95, .86) * band * .05) * mix(.25, 1., person) * (.55 + .75 * l)
      + vec3(1., .93, .82) * flakes(vU, seen, 58.) * .55 * person;
    float a = pr.a * uCap;
    c = pr.rgb * uCap + c * (1. - a);
    holo *= 1. - a * .8;
    lit = smoothstep(m.g - .01, m.g + .05, uCap * .45) * step(.004, m.g) * person;
  }

  vec3 col = c * diffuse + E * (.07 + fresnel * .9) + holo;
  // The fine gold line round the card.
  float fx = min(min(vU.x, 1. - vU.x) * .64, min(vU.y, 1. - vU.y));
  float fl = smoothstep(.0105, .0125, fx) * smoothstep(.0165, .0145, fx);
  // Seen from the side it is thinner than a pixel, and would break into dashes.
  float px = fwidth(fx);
  float part = clamp(fx + px * .5, .0115, .0155) - clamp(fx - px * .5, .0115, .0155);
  fl = mix(fl, part / max(px, .0001), smoothstep(.003, .005, px));
  vec3 foil = gold * (.93 + E * .85 + band * .45) + vec3(1., .95, .82) * tip * 1.5;
  col = mix(col, foil, m.r * lit);
  col = mix(col, gold * (.42 + E * 1.2 + band * .9), fl * .85);
  col += vec3(1., .76, .36) * tip * halo * 1.1;
  o = done(col * uLight);
}`
