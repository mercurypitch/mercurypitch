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

export const CARD_VERT = `#version 300 es
in vec3 p;
in vec3 n;
in float k;
uniform mat4 uP;
uniform mat3 uR;
uniform vec3 uT;
uniform vec3 uMir;
out vec3 vN;
out vec3 vV;
out vec2 vU;
out vec2 vL;
out float vK;
out float vD;
void main() {
  vec3 q = uR * p + uT;
  vD = 0.;
  if (uMir.x > 0.) {
    vD = q.y - uMir.y;
    q.y = 2. * uMir.y - q.y;
  }
  vN = uR * n;
  vV = -q;
  vL = p.xy;
  vU = vec2(k * p.x / .64 + .5, .5 - p.y);
  vK = k;
  gl_Position = uP * vec4(q, 1.);
}`

export const CARD_FRAG = `#version 300 es
precision highp float;
in vec3 vN;
in vec3 vV;
in vec2 vU;
in vec2 vL;
in float vK;
in float vD;
uniform vec3 uMir;
uniform sampler2D tA, mA, tB, mB, tP;
uniform mat3 uR;
uniform vec2 uLt;
uniform float uL, uVeil, uCap, uBand, uLight;
out vec4 o;

vec4 done(vec3 c) {
  if (uMir.x > 0.) {
    float a = uMir.z * exp(-vD * 4.6) * .42;
    return vec4(c * a, a);
  }
  return vec4(c, 1.);
}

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

// The room the card reflects: a warm stage light, a wide violet one, a dim
// ceiling.
vec3 room(vec3 d) {
  float a = atan(d.x, d.z);
  float warm = exp(-pow((a - .62) / .17, 2.)) * smoothstep(-.75, .15, d.y);
  float violet = exp(-pow((a + .95) / .34, 2.));
  float slit = exp(-pow((a + .12) / .05, 2.)) * .35;
  float up = smoothstep(.35, .95, d.y);
  float back = exp(-pow((abs(a) - 2.5) / .4, 2.));
  return vec3(1., .84, .58) * warm * 1.7 + vec3(.46, .42, 1.) * violet * .8
    + vec3(1., .95, .86) * slit + vec3(.62, .6, 1.) * up * .45
    + vec3(.9, .72, .5) * back * .8 + vec3(.03, .03, .075);
}

void main() {
  vec3 V = normalize(vV);
  vec3 N = normalize(vN);

  // The gilded edge and the bevel.
  if (vK > -.5 && vK < .5) {
    vec3 R = reflect(-V, N);
    vec3 g = vec3(1., .74, .36);
    float w = .5 + .5 * max(dot(N, normalize(vec3(.5, .55, .7))), 0.);
    float spark = pow(max(dot(R, normalize(vec3(.55, .5, .7))), 0.), 26.);
    o = done(g * (room(R) * 1.5 + .26 * w) + vec3(1., .9, .7) * spark * .7);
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
  vec3 foil = gold * (.93 + E * .85 + band * .45) + vec3(1., .95, .82) * tip * 1.5;
  col = mix(col, foil, m.r * lit);
  col = mix(col, gold * (.42 + E * 1.2 + band * .9), fl * .85);
  col += vec3(1., .76, .36) * tip * halo * 1.1;
  o = done(col * uLight);
}`
