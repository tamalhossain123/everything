/**
 * GLSL bodies for the VFX pack (model/vfx.js). All original: each body is
 * generated from a family template with the variant's baked values (colors,
 * seed, density, speed, size, center, mode) as constants, so every variant
 * is a real, distinct procedural overlay, not a renamed copy. Bodies run
 * after FX_HEAD + FX_LIB like every effect (u_tex, u_time, u_speed,
 * u_strength, src(), fbm(), hash11/12/22, hue2rgb(), rot(), over() ...) and
 * declare their own u_color and u_size uniforms (model/vfx.js params).
 * Every body keeps the picture visible at time 0: overlays fade or cycle
 * in, nothing starts or ends on a black frame.
 */
import { VFX } from '../model/vfx.js';

const f = (x) => {
  const s = Number(x).toFixed(4);
  return s.includes('.') ? s : `${s}.0`;
};
const v3 = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  return `vec3(${f(((n >> 16) & 255) / 255)}, ${f(((n >> 8) & 255) / 255)}, ${f((n & 255) / 255)})`;
};

/** Baked variant values plus the shared uniforms, prepended to each body. */
const head = (s) => `uniform vec3 u_color;
uniform float u_size;
uniform float u_posx;
uniform float u_posy;
const vec3 CA = ${v3(s.col)};
const vec3 CB = ${v3(s.col2 || s.col)};
const float SEED = ${f(s.seed ?? 1)};
const float DEN = ${f(s.den ?? 0.6)};
const float SPD = ${f(s.spd ?? 1)};
const float GAIN = ${f(s.gain ?? 1)};
const float SCL = ${f(s.scl ?? 1)};
const int MODE = ${s.mode || 0};
const float CX = ${f(s.cx ?? 0.5)};
const float CY = ${f(s.cy ?? 0.5)};
const float DIR = ${f(((s.dir || 0) * Math.PI) / 180)};
const float MULTI = ${s.multi ? '1.0' : '0.0'};
vec3 pc() { return mix(CA, u_color, 0.65); }
// The user's Position X/Y (0..1) and its offset from the baked center:
// centered families place themselves at pos(), field families shift by
// poff(). These MUST be functions, not globals: GLSL ES only allows
// constant expressions as global initializers, so a global initialized
// from a uniform fails to compile and the whole effect silently renders
// nothing (the original VFX bug).
vec2 pos() { return vec2(u_posx, u_posy); }
vec2 poff() { return vec2(u_posx - CX, u_posy - CY); }
`;

const FAMILIES = {
  // Flames. Modes: 0 rise, 1 tornado, 2 jet right, 3 candle, 4 ring,
  // 5 fire rain, 7 jet left. Four-stop ramp (deep color, main color,
  // yellow, white core) and three noise octaves keep tongues detailed
  // with soft alpha edges instead of a blobby silhouette.
  flame: () => `vec3 framp(float x) {
  vec3 col = mix(CB, pc(), smoothstep(0.04, 0.48, x));
  col = mix(col, mix(pc(), vec3(1.0, 0.82, 0.45), 0.65), smoothstep(0.48, 0.8, x));
  col = mix(col, vec3(1.0), smoothstep(0.8, 0.98, x));
  return col;
}
void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.35 + u_speed * 1.7) * SPD;
  if (MODE == 5) {
    // Fire rain: hot streaks falling through the frame around pos().
    vec2 rp = (v_uv - (pos() - vec2(CX, 0.0))) * asp;
    vec3 add = vec3(0.0);
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      vec2 pp = rp * vec2(30.0 + fl * 14.0, 5.0 + fl * 2.0) / (0.6 + u_size * 0.7);
      pp.y += t * (2.4 + fl * 0.8);
      vec2 id = floor(pp);
      vec2 fr = fract(pp);
      float h = hash12(id + fl * 13.0 + SEED * 5.0);
      if (h > 0.1 + DEN * 0.55) continue;
      float head = hash12(id + 3.0 + SEED);
      float trail = (1.0 - smoothstep(0.0, 0.5 + 0.3 * h, fract(head - fr.y))) * (1.0 - smoothstep(0.02, 0.13, abs(fr.x - 0.5)));
      add += mix(pc(), vec3(1.0), 0.4) * trail * (1.0 - fl * 0.22);
    }
    outColor = vec4(c.rgb + add * u_strength * GAIN * 1.3, c.a);
    return;
  }
  if (MODE == 4) {
    // Ring of fire: tongues rising from a circle around pos().
    vec2 p = (v_uv - pos()) * asp;
    float r = length(p);
    float ang = atan(p.y, p.x);
    float R = 0.3 * SCL * (0.5 + u_size);
    float lat = abs(r - R);
    float n = fbm(vec2(ang * 3.2 + SEED, -t * 2.2));
    float n2 = fbm(vec2(ang * 6.5 - SEED, -t * 3.6));
    float fl = (1.0 - smoothstep(0.015, 0.15 * SCL + 0.02, lat)) * smoothstep(0.32, 0.72, n * 0.7 + n2 * 0.45);
    fl = clamp(fl * 1.6, 0.0, 1.0);
    outColor = vec4(c.rgb + framp(fl) * fl * 1.5 * GAIN * u_strength, c.a);
    return;
  }
  vec2 rel = v_uv - pos();
  vec2 pa = rel * asp;
  float h = rel.y;
  float xo = pa.x;
  if (MODE == 2) { h = rel.x; xo = pa.y; }
  else if (MODE == 7) { h = -rel.x; xo = pa.y; }
  float w = 0.34 * SCL * (0.45 + u_size);
  if (MODE == 3) w *= 0.3;
  if (MODE == 1) { xo += sin(h * 10.0 - t * 4.0) * 0.14 * h; w *= 1.0 - clamp(h, 0.0, 1.0) * 0.3; }
  float body = (1.0 - smoothstep(w * 0.45, w, abs(xo) + h * 0.12)) * smoothstep(-0.03, 0.04, h);
  float namp = MODE == 3 ? 0.55 : 1.0;
  float n = fbm(vec2(xo * (7.0 / SCL), h * 4.5 - t * 2.6) + SEED);
  float n2 = fbm(vec2(xo * (13.0 / SCL) + 31.0, h * 8.0 - t * 4.2) + SEED * 1.7);
  float n3 = fbm(vec2(xo * (26.0 / SCL) + 57.0, h * 15.0 - t * 6.5) + SEED * 2.3);
  float hgt = (0.5 + 0.55 * u_size) * GAIN;
  if (MODE == 3) hgt *= 0.45;
  float fl = body * smoothstep(0.0, hgt, ((n * 0.68 + n2 * 0.3 + n3 * 0.2) * namp + (1.0 - namp) * 0.42) * (hgt + 0.3) - h + 0.14);
  fl = clamp(fl * 1.7, 0.0, 1.0);
  fl *= 0.85 + 0.15 * n3;
  vec3 col = framp(fl);
  float baseGlow = exp(-abs(xo) * 7.0) * exp(-max(h, 0.0) * 3.5) * 0.35;
  outColor = vec4(c.rgb + (col * fl * 1.5 + CB * baseGlow) * GAIN * u_strength, c.a);
}`,

  // Looping burst: fireball, shockwave ring, ignition flash, debris.
  blast: () => `vec3 burstAt(vec2 p, float sc, float so) {
  float cyc = mix(3.4, 1.2, u_speed) / SPD;
  float ph = fract(u_time / cyc + so);
  float r = length(p);
  float fade = 1.0 - smoothstep(0.5, 1.0, ph);
  float R = sc * SCL * (0.45 + u_size * 0.55) * (0.1 + 0.42 * sin(min(ph * 3.4, 1.5707)));
  float dis = fbm(p * (6.0 / SCL) + SEED + ph * 3.0) - 0.5;
  float ball = 1.0 - smoothstep(R * 0.5, R, r + dis * R * 0.6);
  float heat = ball * fade * (MODE == 2 ? 0.55 : MODE == 1 ? 0.7 : MODE == 5 ? 0.35 : MODE == 7 ? 0.5 : MODE == 8 ? 0.3 : 1.0);
  if (MODE == 6) heat = ceil(heat * 4.0) / 4.0;
  vec3 col = mix(CB, pc(), clamp(heat * 1.25, 0.0, 1.0));
  col = mix(col, vec3(1.0), clamp(heat - 0.5, 0.0, 1.0) * 1.5);
  if (MODE == 7) col = mix(col, vec3(dot(col, vec3(0.333))) * vec3(1.15, 0.95, 0.7), 0.6);
  vec3 add = col * heat * 1.8 * GAIN;
  if (MODE == 0 || MODE == 2 || MODE == 7) add += vec3(0.34, 0.29, 0.24) * ball * smoothstep(0.35, 0.9, ph) * fade * 0.4 * GAIN;
  float rr = ph * sc * SCL * 1.6;
  add += mix(pc(), vec3(1.0), 0.4) * exp(-abs(r - rr) * 24.0) * (1.0 - ph) * (MODE == 1 ? 1.7 : MODE == 5 ? 2.2 : 0.8) * GAIN;
  add += vec3(1.0, 0.95, 0.85) * exp(-ph * 13.0) * 0.5 * GAIN;
  for (int i = 0; i < 26; i++) {
    float fi = float(i) + SEED * 3.0 + so * 91.0;
    float h1 = hash11(fi * 1.37);
    if (h1 > 0.2 + DEN * 0.8) continue;
    float ang = hash11(fi * 2.1) * TAU + h1 * 9.0;
    float sp = (0.3 + 0.8 * hash11(fi * 3.7)) * sc * SCL;
    vec2 dp = vec2(cos(ang), sin(ang)) * sp * ph;
    dp.y -= ph * ph * 0.38;
    float b = exp(-length(p - dp) * 85.0) * (1.0 - ph * (0.45 + 0.55 * h1));
    add += mix(pc(), vec3(1.0), 0.5) * b * (MODE == 2 ? 2.0 : MODE == 8 ? 2.6 : 1.3);
  }
  if (MODE == 3) {
    float cap = exp(-length(p - vec2(0.0, ph * 0.34)) * (3.5 / SCL)) * fade;
    float stem = exp(-abs(p.x) * (9.0 / SCL)) * smoothstep(0.4, 0.0, abs(p.y - ph * 0.17)) * fade;
    add += mix(CB, pc(), 0.5) * (cap * 0.9 + stem * 0.5) * GAIN;
  }
  return add;
}
void main() {
  vec4 c = src(v_uv);
  vec2 p = (v_uv - pos()) * vec2(aspect(), 1.0);
  vec3 add = burstAt(p, 1.0, 0.0);
  if (MODE == 4) add += burstAt(p - vec2(0.52, 0.05), 0.62, 0.37);
  outColor = vec4(c.rgb + add * u_strength, c.a);
}`,

  // Layered fbm smoke. Modes: 0 screen, 1 ground, 2 column, 3 clouds,
  // 10 vivid color, 14 rainbow, 15 duo tone, 16 swirl, 17 galaxy.
  smoke: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.03 + u_speed * 0.22) * SPD;
  vec2 q = (v_uv - poff()) * asp * (2.2 * SCL);
  if (MODE == 16) q = rot(t * 0.8) * (q - vec2(CX, CY) * asp * 2.2 * SCL) + vec2(CX, CY) * asp * 2.2 * SCL;
  if (MODE == 4) q = rot(0.12 * sin(t * 0.6)) * q;
  vec2 drift = MODE == 4 ? vec2(t * 1.7, t * 0.12) : vec2(t * cos(DIR) * 2.0, t * 0.35);
  float n = fbm(q + drift + SEED);
  n = fbm(q + n * 1.6 + vec2(-t * 0.7, -t * 0.22) + SEED * 1.3);
  n = n * 0.82 + 0.18 * fbm(q * 2.7 - vec2(t * 0.4, t * 0.15) + SEED * 2.9);
  float wgt = 1.0;
  if (MODE == 1) wgt = mix(1.0, 0.22, smoothstep(0.05, 0.75, v_uv.y));
  else if (MODE == 3) wgt = mix(0.3, 1.0, smoothstep(0.25, 0.95, v_uv.y));
  else if (MODE == 2) wgt = exp(-abs(v_uv.x - u_posx) * (5.0 / SCL)) * mix(1.0, 0.4, v_uv.y);
  float m = clamp(smoothstep(0.72 - DEN * 0.36, 1.08, n + u_size * 0.22) * wgt, 0.0, 1.0) * u_strength * 0.85 * GAIN;
  if (MODE == 6) {
    float rr = length((v_uv - pos()) * asp);
    float ph = fract(u_time * 0.22 * SPD * (0.5 + u_speed));
    m *= exp(-abs(rr - ph * SCL * (0.85 + u_size * 0.55)) * 16.0) * (1.0 - ph) * 1.7;
  }
  vec3 scol = mix(CB, pc(), n);
  if (MODE == 14 || MODE == 17) scol = hue2rgb(fract(n * 1.4 + SEED * 0.13 + v_uv.x * 0.35));
  else if (MODE == 15) scol = mix(CB, pc(), smoothstep(0.3, 0.7, v_uv.x + (n - 0.5) * 0.5));
  else if (MODE < 10) scol = mix(vec3(dot(scol, vec3(0.333))), scol, 0.3);
  vec4 outc = over(c, scol, m * (MODE >= 10 ? 0.72 : 0.9));
  if (MODE >= 10) outc.rgb += scol * m * 0.22;
  if (MODE == 17) {
    vec2 g = v_uv * asp * 60.0;
    vec2 id = floor(g);
    float s = step(0.995, hash12(id + SEED)) * (0.5 + 0.5 * sin(u_time * 2.0 + hash12(id) * 40.0));
    outc.rgb += vec3(1.0) * s * u_strength * m * 2.0;
  }
  outColor = outc;
}`,

  // Metaball liquid. Modes: 0 blobs, 1 fill, 2 drips, 3 splash, 4 oil.
  liquid: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  vec2 p = (v_uv - poff()) * asp;
  float t = u_time * (0.25 + u_speed * 1.2) * SPD;
  vec3 lcol = vec3(0.0);
  float m = 0.0;
  if (MODE == 5) {
    float crest = 0.16 + 0.3 * u_size + (u_posy - CY) * 0.55 + sin(v_uv.x * 4.0 + t * 1.5 + (u_posx - CX) * 3.0) * 0.025 + (fbm(vec2(v_uv.x * 5.0 + SEED, t * 0.8)) - 0.5) * 0.05;
    m = smoothstep(crest + 0.012, crest - 0.012, v_uv.y);
    float depth = clamp((crest - v_uv.y) * 1.8, 0.0, 1.0);
    float ca = fbm(p * 7.0 + vec2(t * 0.9, -t * 0.6) + SEED);
    lcol = mix(pc(), CB, depth) * (0.85 + ca * 0.45);
    lcol += mix(pc(), vec3(1.0), 0.65) * exp(-abs(v_uv.y - crest) * 70.0) * 0.9;
  } else if (MODE == 6) {
    float wob = (fbm(vec2(v_uv.y * 6.0 - t * 1.6, SEED)) - 0.5) * 0.03;
    float stream = exp(-abs(v_uv.x - u_posx + wob) * (80.0 / SCL)) * smoothstep(u_posy - 0.03, u_posy + 0.04, v_uv.y);
    float splash = exp(-length((v_uv - pos()) * asp) * 8.0) * (0.45 + 0.55 * fbm(p * 9.0 + t * 1.4 + SEED));
    m = clamp(stream + splash * 0.85, 0.0, 1.0);
    lcol = mix(CB, pc(), clamp(stream + splash, 0.0, 1.0)) * 1.05 + mix(pc(), vec3(1.0), 0.6) * splash * 0.5;
  } else if (MODE == 7) {
    vec2 pp = (v_uv - pos()) * asp;
    float d = length(pp);
    float n = fbm(pp * (4.0 / SCL) + vec2(t * 0.35, -t * 0.22) + SEED);
    n = fbm(pp * (4.0 / SCL) + n * 1.7 + vec2(-t * 0.2, t * 0.3) + SEED * 1.4);
    m = smoothstep(0.42, 0.72, n) * exp(-d * (1.5 / SCL)) * 1.15;
    lcol = mix(CB, pc(), clamp(n * 1.3, 0.0, 1.0));
  } else if (MODE == 1) {
    float lvl = (0.2 + 0.5 * u_size) * SCL + (u_posy - CY) * 0.55 + sin(t * 0.6) * 0.02;
    float surf = lvl + (fbm(vec2(v_uv.x * 6.0 + (u_posx - CX) * 3.0 + SEED, t * 0.7)) - 0.5) * 0.06;
    m = smoothstep(surf + 0.008, surf - 0.008, v_uv.y);
    float depth = clamp((surf - v_uv.y) * 1.6, 0.0, 1.0);
    float ca = fbm(p * 7.0 + vec2(t * 0.8, -t * 0.5) + SEED);
    lcol = mix(pc(), CB, depth) * (0.85 + ca * 0.4);
    lcol += mix(pc(), vec3(1.0), 0.6) * exp(-abs(v_uv.y - surf) * 90.0) * 0.8;
  } else {
    float F = 0.0;
    float F2 = 0.0;
    for (int i = 0; i < 12; i++) {
      float fi = float(i) + SEED * 7.0;
      float h1 = hash11(fi * 1.13);
      float h2 = hash11(fi * 2.29);
      float h3 = hash11(fi * 3.71);
      if (h1 > 0.2 + DEN * 0.8) continue;
      vec2 bp;
      float br = (0.05 + 0.1 * h3) * SCL * (0.45 + u_size);
      if (MODE == 3) {
        float ph = fract(t * (0.24 + 0.2 * h2) + h1 * 7.0);
        vec2 vel = vec2((h2 - 0.5) * 1.5, 0.9 + 0.9 * h3);
        bp = vec2(u_posx * asp.x, u_posy) - poff() * asp + vel * ph * asp.y;
        bp.y -= ph * ph * 1.15;
        br *= 1.0 - ph * 0.45;
      } else if (MODE == 2) {
        bp = vec2((0.06 + 0.88 * h1) * asp.x, 1.05 - fract(h2 + t * (0.05 + 0.1 * h3)) * 1.25);
      } else {
        bp = vec2((0.06 + 0.88 * h1) * asp.x, fract(h2 + t * (0.04 + 0.09 * h3)));
      }
      vec2 d = p - bp;
      if (MODE == 2) d.y *= 0.42;
      float dd = max(dot(d, d), 1e-4);
      F += br * br / dd;
      F2 += (br * br) / (dd * 1.8);
    }
    m = smoothstep(0.85, 1.1, F);
    float edge = smoothstep(0.55, 0.9, F) - m;
    vec3 base = MODE == 4 ? hue2rgb(fract(F * 0.3 + t * 0.05 + SEED * 0.11)) : mix(CB, pc(), clamp(F * 0.45, 0.0, 1.0));
    lcol = base * (0.8 + 0.35 * fbm(p * 9.0 + t * 0.6 + SEED)) + mix(pc(), vec3(1.0), 0.55) * edge * 1.0 + mix(pc(), vec3(1.0), 0.7) * edge * edge * 0.6;
  }
  vec4 outc = over(c, lcol * GAIN, clamp(m, 0.0, 1.0) * u_strength * 0.94);
  outColor = outc;
}`,

  // Lightning: a jagged noise path with a hot core and wide glow.
  // Modes: 0 single, 1 forked, 2 web, 3 arc, 4 horizontal, 5 twin, 6 ground.
  bolt: () => `float pathX(float y, float seed, float tf) {
  float a = vnoise(vec2(y * 6.0, seed + tf * 0.37)) - 0.5;
  float b = vnoise(vec2(y * 23.0, seed * 2.0 + tf * 0.53)) - 0.5;
  return a * 0.3 + b * 0.08;
}
float boltGlow(vec2 q, float cx, float seed, float tf, float bright) {
  float x = cx + pathX(q.y, seed, tf);
  if (MODE == 3) x = cx + sin(q.y * PI) * 0.3 * sign(seed) + pathX(q.y, seed, tf) * 0.4;
  float d = abs(q.x - x);
  float core = exp(-d * (150.0 / SCL) * (1.2 - u_size * 0.5));
  float glow = exp(-d * 22.0 / SCL);
  float fl = 0.45 + 0.55 * hash11(tf * 1.71 + seed);
  if (hash11(tf * 2.93 + seed) < 0.22) fl *= 0.25;
  return (core * 1.9 + glow * 0.55) * fl * bright;
}
void main() {
  vec4 c = src(v_uv);
  float tf = floor(u_time * (9.0 + u_speed * 18.0) * SPD);
  vec2 qq = MODE == 4 ? vec2(v_uv.y, v_uv.x) : v_uv;
  float g = 0.0;
  if (MODE == 7) {
    vec2 pp = (v_uv - pos()) * vec2(aspect(), 1.0);
    float r = length(pp);
    float R = 0.26 * SCL * (0.6 + u_size * 0.7);
    float disc = smoothstep(R, R * 0.8, r);
    float arc = pow(clamp(1.0 - abs(fbm(pp * (9.0 / SCL) + vec2(tf * 0.7, -tf * 0.4) + SEED) - 0.5) * 2.0, 0.0, 1.0), 6.0);
    g = disc * (0.35 + arc * 1.5) + exp(-r * 5.0) * 0.4;
  } else if (MODE == 8) {
    g += boltGlow(qq, u_posx - 0.3, SEED, tf, 0.7 + 0.5 * hash11(tf * 0.71 + SEED));
    g += boltGlow(qq, u_posx, SEED + 7.0, tf + 3.0, 1.0);
    g += boltGlow(qq, u_posx + 0.3, SEED + 13.0, tf + 6.0, 0.7 + 0.5 * hash11(tf * 0.93 + SEED));
  } else if (MODE == 2) {
    g += boltGlow(qq, u_posx - 0.26, SEED, tf, 0.8);
    g += boltGlow(qq, u_posx, SEED + 7.0, tf, 1.0);
    g += boltGlow(qq, u_posx + 0.26, SEED + 13.0, tf, 0.8);
  } else if (MODE == 5) {
    g += boltGlow(qq, u_posx - 0.17, SEED, tf, 0.95);
    g += boltGlow(qq, u_posx + 0.17, SEED + 5.0, tf, 0.95);
  } else {
    g += boltGlow(qq, u_posx, SEED, tf, 1.0);
    if (MODE == 1) {
      float bx = u_posx + pathX(qq.y, SEED, tf) + (0.55 - qq.y) * 0.5;
      float bd = abs(qq.x - bx) * step(0.3, qq.y) * step(qq.y, 0.72);
      g += exp(-bd * 190.0) * 0.9 + exp(-bd * 30.0) * 0.3;
    }
    if (MODE == 6) g += exp(-length((v_uv - pos()) * vec2(aspect(), 1.0)) * 4.0) * (0.5 + 0.5 * hash11(tf * 1.71 + SEED));
  }
  float flash = MODE == 2 ? g * 0.14 : g * 0.05;
  vec3 col = mix(pc(), vec3(1.0), 0.35);
  outColor = vec4(c.rgb + (col * g * 1.5 + CB * flash) * u_strength * GAIN, c.a);
}`,
};

Object.assign(FAMILIES, {
  // Radial energy around CTR. Modes: 0 rays, 1 portal, 2 plasma orb,
  // 3 rings, 4 beam, 5 plasma field.
  energy: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  vec2 p = (v_uv - pos()) * asp;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float t = u_time * (0.4 + u_speed * 1.6) * SPD;
  vec3 add = vec3(0.0);
  if (MODE == 0) {
    float rays = pow(0.5 + 0.5 * sin(ang * (8.0 + SCL * 6.0) + t * 1.4 + SEED), 3.0);
    add += pc() * rays * exp(-r * (3.2 - u_size)) * 1.3;
    add += mix(pc(), vec3(1.0), 0.5) * exp(-r * 9.0) * (1.1 + 0.3 * sin(t * 3.0));
  } else if (MODE == 1) {
    float R = 0.34 * SCL * (0.6 + u_size * 0.7);
    float wob = (fbm(vec2(cos(ang), sin(ang)) * 2.5 + SEED + t * 0.4) - 0.5) * 0.09;
    float ring = exp(-abs(r - R + wob) * 34.0);
    float swirl = fbm(rot(t * 0.5) * p * (7.0 / SCL) + SEED);
    float inner = smoothstep(R, R * 0.4, r) * (0.35 + swirl * 0.8);
    add += pc() * ring * 1.7 + mix(CB, pc(), swirl) * inner * 0.9 + pc() * exp(-r * 4.0) * 0.25;
  } else if (MODE == 2) {
    float R = 0.3 * SCL * (0.6 + u_size * 0.7);
    float n = fbm(p * (8.0 / SCL) + vec2(t * 0.7, -t * 0.5) + SEED);
    float disc = smoothstep(R, R * 0.82, r + (n - 0.5) * 0.06);
    vec3 col = mix(CB, pc(), clamp(n * 1.5, 0.0, 1.0));
    col = mix(col, vec3(1.0), clamp(n - 0.55, 0.0, 1.0) * 1.2);
    add += col * disc * 1.25 + pc() * exp(-max(r - R, 0.0) * 7.0) * 0.5;
  } else if (MODE == 3) {
    float rings = 0.0;
    for (int i = 0; i < 3; i++) {
      float ph = fract(t * 0.45 + float(i) / 3.0);
      rings += exp(-abs(r - ph * SCL * (0.7 + u_size * 0.5)) * 30.0) * (1.0 - ph);
    }
    add += pc() * rings * 1.4 + mix(pc(), vec3(1.0), 0.4) * exp(-r * 10.0) * 0.8;
  } else if (MODE == 4) {
    float beam = exp(-abs(p.x) * (16.0 - u_size * 7.0) / SCL);
    float flick = 0.75 + 0.25 * vnoise(vec2(v_uv.y * 9.0 - t * 3.0, SEED));
    float fade = mix(1.0, 0.35, v_uv.y);
    add += pc() * beam * flick * fade * 1.5 + pc() * exp(-length(p * vec2(1.0, 2.6)) * 5.0) * 0.5;
  } else if (MODE == 6) {
    float R = 0.32 * SCL * (0.6 + u_size * 0.7);
    float dash1 = step(0.35, fract(ang / TAU * 24.0 + t * 0.25));
    float dash2 = step(0.45, fract(ang / TAU * 12.0 - t * 0.18));
    add += pc() * exp(-abs(r - R) * 30.0) * dash1 * 1.6;
    add += CB * exp(-abs(r - R * 0.74) * 34.0) * dash2 * 1.3;
    add += pc() * exp(-r * 6.0) * 0.35 + mix(pc(), vec3(1.0), 0.5) * exp(-abs(r - R * 0.45) * 40.0) * 0.5;
  } else if (MODE == 7) {
    float y0 = (v_uv.y - u_posy) + sin(v_uv.x * 7.0 - t * 3.0 + (u_posx - CX) * 4.0) * 0.03;
    float band = exp(-abs(y0) * (20.0 / SCL));
    float n = fbm(vec2(v_uv.x * 6.0 - t * 1.2, v_uv.y * 3.0) + SEED);
    add += mix(CB, pc(), n) * band * (0.8 + n * 0.8) * 1.2 + pc() * exp(-abs(y0) * 5.0) * 0.25;
  } else {
    float n = fbm(p * (3.5 / SCL) + vec2(t * 0.5, -t * 0.35) + SEED);
    float n2 = fbm(p * (7.0 / SCL) - vec2(t * 0.4, t * 0.3) + SEED * 1.9);
    vec3 col = mix(CB, pc(), clamp(n * 1.4, 0.0, 1.0));
    col = mix(col, vec3(1.0), clamp(n2 - 0.62, 0.0, 1.0) * 1.1);
    add += col * (0.3 + n * 0.55) * 0.85;
  }
  outColor = vec4(c.rgb + add * u_strength * GAIN, c.a);
}`,

  // Particle fields. Modes: 0 rise, 1 fall, 2 swirl stars, 3 orbs,
  // 4 twinkle stars, 5 rising orbs.
  particles: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.25 + u_speed * 1.3) * SPD;
  vec3 light = vec3(0.0);
  if (MODE == 3 || MODE == 5) {
    for (int l = 0; l < 2; l++) {
      float fl = float(l);
      vec2 p = (v_uv - poff()) * asp * (3.5 + fl * 2.5) / (SCL * (0.6 + u_size * 0.6));
      vec2 id = floor(p);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 cid = id + vec2(float(x), float(y));
        float h = hash12(cid + fl * 11.0 + SEED);
        if (h > 0.15 + DEN * 0.6) continue;
        vec2 pos = cid + 0.5 + vec2(sin(t * (0.4 + h) + h * 30.0), cos(t * (0.3 + h * 0.6) + h * 50.0)) * 0.4;
        if (MODE == 5) pos.y += fract(t * 0.14 * (0.5 + h) + h * 9.0) * 1.6 - 0.8;
        float d = length(p - pos);
        float blink = 0.55 + 0.45 * sin(t * (1.5 + h * 3.0) + h * 70.0);
        vec3 col = mix(pc(), CB, h);
        light += col * (exp(-d * 7.0) * 0.5 + (1.0 - smoothstep(0.0, 0.16 + 0.1 * h, d)) * 0.85) * blink * (1.0 - fl * 0.3);
      }
    }
  } else {
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      float sc = (7.0 + fl * 4.0) * SCL / (0.5 + u_size);
      vec2 p = (v_uv - poff()) * asp * sc;
      if (MODE == 0) p.y -= t * (0.55 + fl * 0.3);
      else if (MODE == 1) p.y += t * (0.55 + fl * 0.3);
      else if (MODE == 2) { p = rot(t * 0.14 * (fl + 1.0)) * p; p.x += t * 0.2; }
      p.x += sin(p.y * 0.6 + t * (1.0 + fl * 0.4) + SEED) * 0.3;
      vec2 id = floor(p);
      vec2 fr = fract(p) - 0.5;
      float h = hash12(id + fl * 17.0 + SEED * 3.0);
      if (h > 0.12 + DEN * 0.55) continue;
      vec2 o = (hash22(id + fl * 3.0 + SEED) - 0.5) * 0.55;
      vec2 d2 = fr - o;
      float d = length(d2);
      float tw = MODE == 4 ? pow(0.5 + 0.5 * sin(t * (2.0 + h * 4.0) + h * 60.0), 2.0) : 0.65 + 0.35 * sin(t * 3.0 + h * 40.0);
      float star = (1.0 - smoothstep(0.0, 0.05, abs(d2.x))) * (1.0 - smoothstep(0.0, 0.3, abs(d2.y))) + (1.0 - smoothstep(0.0, 0.05, abs(d2.y))) * (1.0 - smoothstep(0.0, 0.3, abs(d2.x)));
      float dot = 1.0 - smoothstep(0.02, 0.09 + 0.05 * h, d);
      float shape = MODE == 0 || MODE == 1 ? max(dot, star * 0.5) : max(star, dot * 0.4);
      vec3 col = mix(pc(), vec3(1.0), h * 0.35);
      if (MULTI > 0.5) col = hue2rgb(fract(h * 3.1 + SEED * 0.07));
      light += col * shape * tw * (1.0 - fl * 0.22);
    }
  }
  outColor = vec4(c.rgb + light * u_strength * GAIN * 1.15, c.a);
}`,

  // Modes: 0 embers, 1 spark streaks, 2 fireworks, 3 ash fall.
  embers: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.25 + u_speed * 1.5) * SPD;
  vec3 light = vec3(0.0);
  if (MODE == 4) {
    vec2 p = (v_uv - pos()) * asp;
    float r = length(p);
    light += mix(pc(), vec3(1.0), 0.55) * exp(-r * 26.0) * (1.1 + 0.3 * sin(t * 22.0));
    for (int i = 0; i < 26; i++) {
      float fi = float(i) + SEED * 3.0;
      float h1 = hash11(fi * 1.37);
      float h2 = hash11(fi * 2.71);
      float ph = fract(t * (0.7 + h2 * 0.9) + h1 * 9.0);
      vec2 dirv = vec2(cos(h1 * TAU), sin(h1 * TAU));
      vec2 pos = dirv * ph * (0.1 + 0.3 * h2) * SCL * (0.6 + u_size * 0.6);
      pos.y -= ph * ph * 0.05;
      float d = length(p - pos);
      vec3 col = MULTI > 0.5 ? hue2rgb(fract(h2 * 3.7)) : mix(pc(), vec3(1.0), h2 * 0.45);
      light += col * exp(-d * 130.0) * (1.0 - ph) * 1.7;
    }
    outColor = vec4(c.rgb + light * u_strength * GAIN, c.a);
    return;
  }
  if (MODE == 2) {
    float cyc = mix(2.6, 1.2, u_speed) / SPD;
    float b = floor(u_time / cyc);
    float age = fract(u_time / cyc);
    vec2 ctr = vec2((0.2 + 0.6 * hash11(b * 1.71 + SEED)) * asp.x, 0.55 + 0.35 * hash11(b * 2.33 + SEED)) + poff() * asp;
    vec2 p = v_uv * asp;
    for (int i = 0; i < 42; i++) {
      float fi = float(i);
      float h1 = hash11(fi * 1.31 + b * 7.7 + SEED);
      float h2 = hash11(fi * 2.97 + b * 3.1 + SEED);
      float ang = h1 * TAU;
      float sp = (0.25 + 0.5 * h2) * SCL * (0.6 + u_size * 0.6);
      vec2 pos = ctr + vec2(cos(ang), sin(ang)) * sp * age;
      pos.y -= age * age * 0.4;
      float d = length(p - pos);
      vec3 col = MULTI > 0.5 ? hue2rgb(fract(h2 * 3.7 + b * 0.13)) : mix(pc(), vec3(1.0), h2 * 0.4);
      float br = pow(1.0 - age, 1.6) * (0.6 + 0.4 * sin(u_time * 24.0 + h1 * 50.0));
      light += col * exp(-d * 110.0) * br * 1.6;
      light += col * exp(-d * 26.0) * br * 0.3;
    }
    light += pc() * exp(-age * 9.0) * exp(-length(p - ctr) * 5.0) * 0.7;
  } else if (MODE == 1) {
    vec2 rp = rot(DIR) * ((v_uv - poff()) * asp);
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      vec2 p = rp * vec2(34.0 + fl * 16.0, 5.0 + fl * 3.0) / (0.6 + u_size * 0.7);
      p.y += t * (2.2 + fl * 0.7);
      vec2 id = floor(p);
      vec2 fr = fract(p);
      float h = hash12(id + fl * 13.0 + SEED * 5.0);
      if (h > 0.1 + DEN * 0.5) continue;
      float head = hash12(id + 3.0 + SEED);
      float trail = (1.0 - smoothstep(0.0, 0.55 + 0.3 * h, fract(fr.y - head))) * (1.0 - smoothstep(0.02, 0.14, abs(fr.x - 0.5)));
      light += mix(pc(), vec3(1.0), 0.45) * trail * (0.9 - fl * 0.22);
    }
  } else if (MODE == 3) {
    float acc = 0.0;
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      float sc = (9.0 + fl * 5.0) * SCL / (0.5 + u_size);
      vec2 p = (v_uv - poff()) * asp * sc;
      p.y += t * (0.35 + fl * 0.2);
      p.x += sin(t * 1.2 + p.y * 0.8 + fl + SEED) * 0.35;
      vec2 id = floor(p);
      vec2 fr = fract(p) - 0.5;
      float h = hash12(id + fl * 19.0 + SEED * 2.0);
      if (h > 0.15 + DEN * 0.6) continue;
      vec2 o = (hash22(id + fl + SEED) - 0.5) * 0.6;
      acc += (1.0 - smoothstep(0.03, 0.13 + 0.06 * h, length(fr - o))) * (1.0 - fl * 0.2);
    }
    vec4 outc = over(c, mix(CB, pc(), 0.5), clamp(acc, 0.0, 1.0) * u_strength * 0.85);
    outColor = vec4(outc.rgb * (1.0 - 0.08 * u_strength), outc.a);
    return;
  } else {
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      vec2 p = (v_uv - poff()) * asp * (6.0 + fl * 5.0) / (0.55 + u_size * 0.6);
      p.y -= t * (1.0 + fl * 0.4) * 1.15;
      p.x += sin(p.y * 0.8 + t + fl + SEED) * 0.25;
      vec2 id = floor(p);
      vec2 fr = fract(p) - 0.5;
      float h = hash12(id + fl * 5.0 + SEED * 3.0);
      if (h > 0.1 + DEN * 0.55) continue;
      vec2 q = fr - (hash22(id + fl + SEED) - 0.5) * 0.6;
      q.y *= 0.45;
      float d = length(q);
      vec3 col = mix(CB, pc(), hash12(id * 1.3 + SEED));
      light += col * ((1.0 - smoothstep(0.0, 0.05, d)) + exp(-d * 16.0) * 0.45) * (0.6 + 0.4 * sin(t * 9.0 + h * 40.0)) * (1.0 - fl * 0.25);
    }
    light += CB * (1.0 - smoothstep(0.0, 0.45, v_uv.y)) * 0.16;
  }
  outColor = vec4(c.rgb + light * u_strength * GAIN, c.a);
}`,

  // Modes: 0 rain, 1 snow, 2 storm (rain + darkening + lightning flash),
  // 3 hail and sleet.
  weather: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * SPD;
  vec3 add = vec3(0.0);
  float cover = 0.0;
  if (MODE == 1) {
    vec2 rp = (v_uv - poff()) * asp;
    rp.x += v_uv.y * tan(DIR) * 0.6;
    for (int l = 0; l < 4; l++) {
      float fl = float(l);
      float sc = (4.5 + fl * 2.7) * SCL / (0.5 + u_size);
      vec2 p = rp * sc;
      p.y += t * (0.12 + u_speed * 0.8) * (1.2 - fl * 0.18) * sc * 0.3;
      p.x += sin(t * 1.3 + p.y * 0.7 + fl + SEED) * 0.3;
      vec2 id = floor(p);
      vec2 fr = fract(p) - 0.5;
      float h = hash12(id + fl * 17.0 + SEED * 2.0);
      if (h > 0.1 + DEN * 0.7) continue;
      vec2 o = (hash22(id + fl + SEED) - 0.5) * 0.6;
      float r = (0.06 + 0.07 * hash12(id * 3.1 + SEED)) * (1.4 - fl * 0.25);
      cover += (1.0 - smoothstep(r * 0.2, r, length(fr - o))) * (1.0 - fl * 0.15);
    }
    vec4 outc = over(c, mix(pc(), vec3(1.0), 0.5), clamp(cover, 0.0, 1.0) * u_strength * 0.92);
    outColor = vec4(mix(outc.rgb, outc.rgb * vec3(0.94, 0.97, 1.05), u_strength * 0.4), outc.a);
    return;
  }
  if (MODE == 3) {
    vec2 rp = rot(DIR) * ((v_uv - poff()) * asp);
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      vec2 p = rp * vec2(26.0 + fl * 12.0, 7.0 + fl * 3.0) * SCL / (0.6 + u_size * 0.6);
      p.y += t * (2.6 + u_speed * 4.0) * (1.0 - fl * 0.2);
      vec2 id = floor(p);
      vec2 fr = fract(p) - 0.5;
      float h = hash12(id + fl * 9.0 + SEED * 4.0);
      if (h > 0.1 + DEN * 0.55) continue;
      vec2 o = (hash22(id + SEED) - 0.5) * 0.5;
      float d = length((fr - o) * vec2(1.0, 1.8));
      add += mix(pc(), vec3(1.0), 0.55) * (1.0 - smoothstep(0.03, 0.12, d)) * (1.0 - fl * 0.25);
    }
    outColor = vec4(c.rgb * (1.0 - 0.1 * u_strength) + add * u_strength * GAIN, c.a);
    return;
  }
  vec2 rp = rot(DIR) * ((v_uv - poff()) * asp);
  float acc = 0.0;
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    vec2 sc = vec2(60.0 + fl * 40.0, 3.0 + fl * 2.0) * vec2(SCL, 1.0) / (0.6 + u_size * 0.6);
    vec2 p = rp * sc;
    p.y += t * (1.6 + u_speed * 4.6) * (1.0 - fl * 0.2) * sc.y;
    vec2 id = floor(p);
    vec2 fr = fract(p);
    float h = hash12(id + fl * 7.0 + SEED * 3.0);
    if (h > 0.08 + DEN * 0.6) continue;
    float len = 0.25 + 0.3 * hash12(id + 5.0 + SEED);
    acc += (1.0 - smoothstep(0.0, len, fract(fr.y - hash12(id + 3.0)))) * (1.0 - smoothstep(0.04, 0.18, abs(fr.x - 0.5))) * (0.55 - fl * 0.13);
  }
  float dark = MODE == 2 ? 0.78 : 0.9;
  vec3 rgb = c.rgb * mix(1.0, dark, u_strength);
  rgb = mix(rgb, rgb * vec3(0.92, 0.97, 1.05), u_strength * 0.7);
  vec4 outc = vec4(rgb + mix(pc(), vec3(1.0), 0.3) * clamp(acc * 1.5, 0.0, 1.0) * u_strength * 0.7 * GAIN, c.a);
  if (MODE == 2) {
    float ft = floor(t * 6.0);
    float flash = step(0.9, hash11(ft * 1.37 + SEED)) * exp(-fract(t * 6.0) * 7.0);
    outc.rgb += vec3(0.75, 0.85, 1.0) * flash * u_strength * 0.65;
  }
  outColor = outc;
}`,
});

Object.assign(FAMILIES, {
  // Modes: 0 fall, 1 cannon burst, 2 balloons, 3 streamers.
  confetti: () => `vec3 pieceCol(float h) {
  if (MULTI > 0.5) return hue2rgb(fract(h * 7.13 + SEED * 0.05)) * 0.85 + 0.12;
  return mix(pc(), CB, fract(h * 3.7)) * (0.8 + 0.3 * h);
}
void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.3 + u_speed * 1.8) * SPD;
  vec4 outc = c;
  if (MODE == 1) {
    vec2 origin = vec2(u_posx * asp.x, u_posy);
    vec2 p = v_uv * asp;
    for (int i = 0; i < 40; i++) {
      float fi = float(i);
      float h = hash11(fi * 1.71 + SEED * 3.0);
      if (h > 0.15 + DEN * 0.85) continue;
      float ph = fract(t * (0.3 + 0.25 * h) + h * 11.0);
      vec2 vel = vec2((h - 0.5) * 1.7, 1.15 + 0.75 * hash11(fi * 2.3 + SEED));
      vec2 pos = origin + vel * ph * (0.7 + u_size * 0.5);
      pos.y -= ph * ph * 1.05;
      vec2 q = rot(h * 6.28 + ph * (4.0 + h * 6.0)) * (p - pos);
      float r = (0.02 + 0.014 * hash11(fi * 3.9)) * SCL * 8.0;
      float m = (1.0 - smoothstep(r * 0.4, r * 0.5, abs(q.x))) * (1.0 - smoothstep(r * 0.16, r * 0.22, abs(q.y)));
      outc = over(outc, pieceCol(h), m * (1.0 - ph * 0.6) * u_strength);
    }
    outColor = outc;
    return;
  }
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float sc = (11.0 - fl * 3.0) * SCL / (0.5 + u_size);
    vec2 p = (v_uv - poff()) * asp * sc;
    if (MODE == 2) p.y -= t * (0.35 + fl * 0.15);
    else p.y += t * (0.7 + fl * 0.25);
    p.x += sin(t * 1.6 + p.y * 0.6 + fl * 7.0 + SEED) * 0.35;
    vec2 id = floor(p);
    vec2 fr = fract(p) - 0.5;
    float h = hash12(id + fl * 31.0 + SEED * 3.0);
    if (h > 0.1 + DEN * 0.6) continue;
    vec2 o = (hash22(id + fl * 3.1 + SEED) - 0.5) * 0.45;
    vec2 q = fr - o;
    float m = 0.0;
    vec3 col = pieceCol(h);
    if (MODE == 2) {
      vec2 bq = q * vec2(1.25, 0.95);
      float d = length(bq);
      m = 1.0 - smoothstep(0.2, 0.24, d);
      col *= 0.85 + 0.5 * (1.0 - smoothstep(0.0, 0.2, length(bq - vec2(-0.07, 0.08))));
      outc = over(outc, col, m * u_strength * 0.95);
    } else if (MODE == 3) {
      vec2 rq = rot(h * 6.28 + t * (h - 0.5) * 3.0) * q;
      rq.x += sin(rq.y * 9.0 + t * 4.0 + h * 20.0) * 0.05;
      m = (1.0 - smoothstep(0.03, 0.05, abs(rq.x))) * (1.0 - smoothstep(0.2, 0.26, abs(rq.y)));
      outc = over(outc, col * (0.75 + 0.25 * abs(cos(t * 3.0 + h * 9.0))), m * u_strength * 0.92);
    } else {
      vec2 rq = rot(h * 6.28 + t * (h - 0.5) * 4.0) * q;
      float spin = t * (2.0 + 5.0 * h) + h * 10.0;
      rq.x /= max(0.2, abs(cos(spin)));
      float r = 0.09 + 0.05 * hash12(id * 2.3 + SEED);
      m = (1.0 - smoothstep(r - 0.02, r, abs(rq.x))) * (1.0 - smoothstep(r * 0.5 - 0.02, r * 0.5, abs(rq.y)));
      outc = over(outc, col * (0.7 + 0.3 * abs(cos(spin))), m * u_strength * 0.95);
    }
  }
  outColor = outc;
}`,

  // Modes: 0 leak, 1 flare, 2 sweep, 3 rays, 4 glow pulse.
  light: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  vec2 p = (v_uv - pos()) * asp;
  float t = u_time * (0.25 + u_speed * 1.1) * SPD;
  vec3 add = vec3(0.0);
  if (MODE == 5) {
    float r = length(p);
    float ang = atan(p.y, p.x);
    float ph = fract(u_time * (0.45 + u_speed * 1.3) * SPD + SEED * 0.13);
    float env = exp(-ph * 5.0);
    float star = pow(abs(cos(ang * 2.0)), 14.0) * exp(-r * (6.0 / SCL)) + pow(abs(sin(ang * 2.0)), 14.0) * exp(-r * (6.0 / SCL)) * 0.7;
    add += mix(pc(), vec3(1.0), 0.45) * (star * 1.7 + exp(-r * 9.0) * 1.2) * env;
    add += CB * exp(-r * 3.0) * env * 0.3;
    outColor = vec4(c.rgb + add * u_strength * GAIN, c.a);
    return;
  }
  if (MODE == 0) {
    vec2 p1 = vec2(0.12 + 0.3 * sin(t * 0.9 + SEED), 0.25 + 0.2 * cos(t * 1.2)) + poff();
    vec2 p2 = vec2(0.88 - 0.22 * cos(t * 0.7 + SEED), 0.8 + 0.14 * sin(t * 1.6)) + poff();
    vec3 l1 = MULTI > 0.5 ? hue2rgb(fract(0.02 + t * 0.03)) : pc();
    add += l1 * smoothstep(0.75, 0.0, distance(v_uv, p1)) * 0.85;
    add += CB * smoothstep(0.65, 0.0, distance(v_uv, p2)) * 0.7;
    vec3 scr = 1.0 - (1.0 - clamp(c.rgb, 0.0, 1.0)) * (1.0 - add * u_strength * 0.85 * GAIN);
    outColor = vec4(mix(c.rgb, scr, 0.9), c.a);
    return;
  }
  if (MODE == 1) {
    float streak = exp(-abs(p.y) * (110.0 - u_size * 50.0)) * exp(-abs(p.x) * 1.4);
    add += pc() * streak * 1.2;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float ox = (hash11(fi * 3.3 + SEED) - 0.5) * 1.5;
      float rr = (0.03 + 0.05 * hash11(fi * 7.1 + SEED)) * SCL * (0.6 + u_size);
      add += CB * exp(-length(p - vec2(ox, 0.0)) / rr * 1.4) * 0.4;
    }
    add += mix(pc(), vec3(1.0), 0.5) * exp(-length(p) * 6.0) * (0.9 + 0.2 * sin(t * 2.0));
  } else if (MODE == 2) {
    vec2 dv = vec2(cos(0.6), sin(0.6));
    float d = dot(v_uv - pos(), dv);
    float off = fract(t * 0.45) * 2.4 - 1.2;
    float band = exp(-pow((d - off) * (7.0 - u_size * 3.0), 2.0));
    float band2 = exp(-pow((d - off + 0.16) * 14.0, 2.0)) * 0.5;
    add += pc() * (band + band2) * 0.85;
  } else if (MODE == 3) {
    float ang = atan(p.y, p.x);
    float rays = pow(0.5 + 0.5 * sin(ang * (9.0 + SCL * 5.0) + t * 0.25 + SEED), 3.0);
    float flick = 0.7 + 0.3 * fbm(vec2(ang * 2.2, t * 0.4) + SEED);
    add += pc() * rays * flick * exp(-length(p) * (2.1 - u_size * 0.7)) * 1.15;
  } else {
    float pulse = 0.55 + 0.45 * sin(t * (2.2 + u_speed * 2.0));
    add += pc() * exp(-length(p) * (3.4 - u_size * 1.2)) * pulse * 1.1;
    add += CB * exp(-length(p) * 1.1) * pulse * 0.3;
  }
  outColor = vec4(c.rgb + add * u_strength * GAIN, c.a);
}`,

  // Modes: 0 tear, 1 pixel rain, 2 hologram, 3 smear, 4 vortex, 5 static.
  glitchfx: () => `void main() {
  vec4 c = src(v_uv);
  float t = u_time * SPD;
  float ts = floor(t * (7.0 + u_speed * 16.0));
  vec2 off = poff() * 0.5;
  if (MODE == 0) {
    vec2 uv = v_uv - off;
    float block = floor(uv.y * (9.0 + hash11(ts + SEED) * 22.0 * SCL));
    float on = step(1.0 - 0.25 - DEN * 0.4, hash11(block + ts * 1.7 + SEED));
    uv.x += on * (hash11(block * 3.3 + ts + SEED) - 0.5) * 0.16 * (0.4 + u_strength);
    float o = on * 0.02 * (0.4 + u_strength);
    vec4 g = vec4(src(uv + vec2(o, 0.0)).r, src(uv).g, src(uv - vec2(o, 0.0)).b, src(uv).a);
    float band = on * step(0.6, hash11(block * 7.7 + ts));
    g.rgb = mix(g.rgb, mix(pc(), CB, hash11(block + SEED)) * (0.4 + luma(g.rgb)), band * 0.45 * u_strength);
    outColor = g;
    return;
  }
  if (MODE == 1) {
    vec2 asp = vec2(aspect(), 1.0);
    vec2 p = (v_uv - poff()) * asp * vec2(46.0 * SCL / (0.6 + u_size * 0.6), 26.0);
    float acc = 0.0;
    float head = 0.0;
    for (int l = 0; l < 2; l++) {
      float fl = float(l);
      vec2 pp = p * (1.0 + fl * 0.7);
      pp.x += fl * 13.7;
      float colId = floor(pp.x);
      float h = hash12(vec2(colId, fl * 7.0) + SEED);
      if (h > 0.15 + DEN * 0.6) continue;
      float fall = fract(pp.y * 0.08 + t * (0.5 + u_speed * 1.6) * (0.5 + h) + h * 9.0);
      float yy = fract(pp.y);
      float trail = smoothstep(0.5, 0.0, abs(yy - fall) < 0.5 ? abs(yy - fall) : 1.0 - abs(yy - fall)) ;
      acc += trail * step(yy, fall) * (1.0 - fl * 0.3);
      head += (1.0 - smoothstep(0.0, 0.06, abs(yy - fall))) * (1.0 - fl * 0.3);
    }
    vec3 col = pc() * acc * 0.8 + mix(pc(), vec3(1.0), 0.6) * head;
    outColor = vec4(c.rgb * (1.0 - 0.25 * u_strength) + col * u_strength * GAIN, c.a);
    return;
  }
  if (MODE == 2) {
    vec2 uv = v_uv - off;
    uv.x += sin(uv.y * 42.0 + t * 3.0) * 0.0022 * (0.5 + u_strength);
    uv.y += (hash11(ts * 3.1 + SEED) - 0.5) * 0.006 * step(0.8, hash11(ts + SEED));
    vec4 s = src(uv);
    float lines = 0.85 + 0.15 * sin(uv.y * u_res.y * 1.6 + t * 8.0);
    float flick = 0.82 + 0.18 * hash11(ts * 1.3 + SEED);
    vec3 tint = mix(unpre(s), pc() * (0.35 + luma(unpre(s)) * 1.3), 0.55);
    vec3 rgb = mix(unpre(c), tint * lines * flick, u_strength * 0.85);
    rgb += pc() * (1.0 - smoothstep(0.0, 0.012, abs(fract(uv.y + t * 0.13) - 0.5) - 0.47)) * 0.12 * u_strength;
    outColor = repre(rgb, c.a);
    return;
  }
  if (MODE == 3) {
    float pulse = 0.5 + 0.5 * sin(t * (1.5 + u_speed * 2.0));
    float off2 = (fbm(vec2(v_uv.y * 8.0, t * 0.7 + SEED)) - 0.5) * 0.13 * (0.3 + u_strength) * (0.4 + pulse * 0.6);
    vec4 a = src(v_uv - off - vec2(off2, 0.0));
    vec4 b = src(v_uv - off - vec2(off2 * 0.45, 0.0));
    vec3 rgb = mix(a.rgb, b.rgb, 0.45);
    rgb = mix(rgb, pc() * luma(unpre(a)) * 1.2, 0.12 * u_strength);
    outColor = vec4(rgb, a.a);
    return;
  }
  if (MODE == 4) {
    vec2 p = v_uv - pos();
    p.x *= aspect();
    float r = length(p);
    float a = (1.0 - smoothstep(0.0, 0.75, r)) * sin(t * (1.2 + u_speed * 2.0)) * 0.55 * (0.3 + u_strength);
    vec2 uv = rot(a) * p;
    uv.x /= aspect();
    uv += 0.5;
    float o = a * 0.012;
    vec4 g = vec4(src(uv + vec2(o, 0.0)).r, src(uv).g, src(uv - vec2(o, 0.0)).b, src(uv).a);
    outColor = g;
    return;
  }
  float n = hash12(floor((v_uv - off) * u_res * (0.35 + SCL * 0.3)) + floor(t * 24.0) * 13.7 + SEED);
  float band = 0.75 + 0.25 * sin(v_uv.y * 26.0 - t * 7.0);
  vec3 noise = mix(CB, pc(), n) * n * band;
  vec3 rgb = mix(unpre(c), noise, (0.25 + DEN * 0.5) * u_strength * GAIN);
  outColor = repre(rgb, c.a);
}`,

  // Modes: 0 leaves, 1 petals, 2 pollen and motes, 3 feathers and seeds.
  nature: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.25 + u_speed * 1.1) * SPD;
  vec4 outc = c;
  if (MODE == 4) {
    vec4 outb = c;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float h1 = hash11(fi * 1.93 + SEED);
      float h2 = hash11(fi * 3.41 + SEED);
      if (h1 > 0.2 + DEN * 0.8) continue;
      float bx = fract(t * 0.05 * (0.7 + h2) + h1 * 7.0) * 1.25 - 0.12 + poff().x;
      float by = 0.55 + 0.3 * h2 + sin(t * 0.9 + fi * 1.7) * 0.02 + poff().y;
      vec2 q = (v_uv - vec2(bx, by)) * asp * (13.0 / SCL) * (0.7 + u_size * 0.5);
      float flap = sin(t * 6.0 + h1 * 20.0) * 0.4;
      float wing = abs(q.y + flap * abs(q.x) - abs(q.x) * 0.55);
      float m = (1.0 - smoothstep(0.03, 0.1, wing)) * (1.0 - smoothstep(0.45, 0.65, abs(q.x))) * (1.0 - smoothstep(0.3, 0.5, abs(q.y)));
      outb = over(outb, mix(pc(), CB, h1), m * 0.9 * u_strength);
    }
    outColor = outb;
    return;
  }
  if (MODE == 2) {
    vec3 light = vec3(0.0);
    for (int l = 0; l < 3; l++) {
      float fl = float(l);
      vec2 p = (v_uv - poff()) * asp * (14.0 + fl * 9.0) * SCL / (0.5 + u_size);
      p.y += t * (0.22 + fl * 0.1);
      p.x -= t * (0.3 + fl * 0.12) + sin(p.y * 0.8 + t + fl + SEED) * 0.2;
      vec2 id = floor(p);
      vec2 fr = fract(p) - 0.5;
      float h = hash12(id + fl * 23.0 + SEED * 3.0);
      if (h > 0.1 + DEN * 0.6) continue;
      vec2 o = (hash22(id + SEED) - 0.5) * 0.6;
      float d = length(fr - o);
      light += pc() * (1.0 - smoothstep(0.0, 0.05 + 0.03 * h, d)) * (0.5 + 0.5 * sin(t * 2.0 + h * 40.0)) * (1.0 - fl * 0.25);
    }
    outColor = vec4(c.rgb + light * u_strength * GAIN, c.a);
    return;
  }
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float sc = (8.5 - fl * 2.2) * SCL / (0.5 + u_size);
    vec2 p = (v_uv - poff()) * asp * sc;
    p.y += t * (0.5 + fl * 0.22);
    p.x += sin(t * (1.1 + fl * 0.3) + p.y * 0.55 + SEED) * (MODE == 3 ? 0.55 : 0.3);
    vec2 id = floor(p);
    vec2 fr = fract(p) - 0.5;
    float h = hash12(id + fl * 29.0 + SEED * 3.0);
    if (h > 0.1 + DEN * 0.6) continue;
    vec2 o = (hash22(id + fl * 5.0 + SEED) - 0.5) * 0.4;
    vec2 q = rot(h * 6.28 + t * (h - 0.5) * (MODE == 3 ? 1.2 : 2.6)) * (fr - o);
    vec3 col = MULTI > 0.5 ? hue2rgb(fract(0.03 + h * 0.14 + SEED * 0.02)) : mix(pc(), CB, fract(h * 4.3));
    float m = 0.0;
    float alpha = 0.95;
    if (MODE == 0) {
      float d = length(q / vec2(0.075, 0.15)) + abs(q.x) * 1.4;
      m = 1.0 - smoothstep(0.75, 0.95, d);
      col *= 0.8 + 0.45 * (1.0 - abs(q.x) * 6.0);
    } else if (MODE == 1) {
      float d = length(q / vec2(0.085, 0.13));
      m = 1.0 - smoothstep(0.7, 1.0, d);
      col *= 0.9 + 0.25 * (1.0 - d * 0.5);
      alpha = 0.92;
    } else {
      float d = length(q / vec2(0.05, 0.15));
      m = 1.0 - smoothstep(0.4, 1.0, d);
      alpha = 0.55;
    }
    outc = over(outc, col, m * alpha * u_strength);
  }
  outColor = outc;
}`,

  // Modes: 0 rise, 1 caustics, 2 foam and fizz, 3 soap, 4 lava lamp.
  bubbles: () => `void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  float t = u_time * (0.25 + u_speed * 1.2) * SPD;
  if (MODE == 1) {
    vec2 p = (v_uv - poff()) * asp * (3.0 * SCL);
    float n = fbm(p + vec2(t * 0.35, -t * 0.22) + SEED);
    float n2 = fbm(p * 1.7 - vec2(t * 0.28, t * 0.18) + SEED * 2.1);
    float ca = pow(clamp(1.0 - abs(n + n2 - 1.0), 0.0, 1.0), 5.0);
    vec3 rgb = c.rgb + pc() * ca * (0.35 + 0.4 * v_uv.y) * u_strength * GAIN;
    rgb = mix(rgb, rgb * mix(vec3(1.0), CB, 0.4), u_strength * 0.35);
    outColor = vec4(rgb, c.a);
    return;
  }
  vec4 outc = c;
  vec3 add = vec3(0.0);
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float sc = (MODE == 2 ? 16.0 - fl * 4.0 : 8.0 - fl * 2.0) * SCL / (0.5 + u_size);
    vec2 p = (v_uv - poff()) * asp * sc;
    p.y -= t * (MODE == 2 ? 1.1 + fl * 0.4 : 0.5 + fl * 0.22) * (MODE == 4 ? 0.35 : 1.0);
    p.x += sin(p.y * 0.9 + t * 1.4 + fl * 5.0 + SEED) * 0.16;
    vec2 id = floor(p);
    vec2 fr = fract(p) - 0.5;
    float h = hash12(id + fl * 37.0 + SEED * 3.0);
    if (h > 0.12 + DEN * 0.6) continue;
    vec2 o = (hash22(id + fl * 7.0 + SEED) - 0.5) * 0.4;
    vec2 q = fr - o;
    float d = length(q);
    float r = (MODE == 4 ? 0.3 : 0.16) + 0.13 * hash12(id * 1.7 + SEED);
    if (MODE == 4) {
      float m = 1.0 - smoothstep(r * 0.4, r, d);
      outc = over(outc, mix(CB, pc(), h), m * u_strength * 0.8);
    } else {
      float rim = (1.0 - smoothstep(0.02, 0.045, abs(d - r))) * 0.9;
      float fill = (1.0 - smoothstep(r * 0.3, r, d)) * 0.13;
      float spec = 1.0 - smoothstep(0.0, 0.05, length(q - vec2(-r * 0.35, r * 0.4)));
      vec3 col = MODE == 3 ? mix(pc(), hue2rgb(fract(d * 2.2 + h * 2.0 + t * 0.08)), 0.55) : mix(pc(), vec3(1.0), 0.45);
      add += col * (rim + fill + spec * 0.9) * (1.0 - fl * 0.2);
    }
  }
  outColor = vec4(outc.rgb + add * u_strength * GAIN, outc.a);
}`,

  // Modes: 0 pulse rings, 1 impact (refraction + dust ring), 2 sonar,
  // 3 heartbeat rings, 4 twin pulses.
  shock: () => `float ringSet(vec2 p, float off) {
  float acc = 0.0;
  float pd = MODE == 6 ? max(abs(p.x), abs(p.y)) : length(p);
  for (int i = 0; i < 3; i++) {
    float ph = fract(u_time * (0.3 + u_speed * 0.9) * SPD + float(i) / 3.0 + off);
    if (MODE == 3) ph = fract(ph + 0.1 * sin(ph * TAU * 2.0));
    float rr = ph * SCL * (0.85 + u_size * 0.6);
    acc += exp(-abs(pd - rr) * (30.0 / SCL)) * (1.0 - ph);
  }
  return acc;
}
void main() {
  vec4 c = src(v_uv);
  vec2 asp = vec2(aspect(), 1.0);
  vec2 p = (v_uv - pos()) * asp;
  float r = length(p);
  if (MODE == 5) {
    float cyc = mix(2.8, 1.3, u_speed) / SPD;
    float ph = fract(u_time / cyc);
    float rr = ph * SCL * (1.0 + u_size * 0.6);
    float band = exp(-abs(r - rr) * 20.0) * (1.0 - ph);
    vec2 dirv = r > 1e-4 ? p / r : vec2(0.0);
    vec2 duv = dirv * band * 0.03 * (0.4 + u_strength) * GAIN;
    vec3 rgb = vec3(src(v_uv - duv * 1.15).r, src(v_uv - duv).g, src(v_uv - duv * 0.85).b);
    outColor = vec4(rgb + mix(pc(), vec3(1.0), 0.5) * band * 0.25 * u_strength, c.a);
    return;
  }
  if (MODE == 1) {
    float cyc = mix(2.8, 1.3, u_speed) / SPD;
    float ph = fract(u_time / cyc);
    float rr = ph * SCL * (1.0 + u_size * 0.6);
    float band = exp(-abs(r - rr) * 22.0) * (1.0 - ph);
    vec2 dirv = r > 1e-4 ? p / r : vec2(0.0);
    vec4 s = src(v_uv - dirv * band * 0.014 * (0.4 + u_strength));
    float dust = band * fbm(p * 9.0 + SEED + ph * 4.0) * 0.8;
    outColor = vec4(s.rgb + (mix(pc(), vec3(1.0), 0.45) * band * 1.1 + CB * dust) * u_strength * GAIN, s.a);
    return;
  }
  float acc = ringSet(p, 0.0);
  if (MODE == 4) acc += ringSet(p - vec2(0.5, 0.0), 0.5) * 0.85 + ringSet(p + vec2(0.5, 0.0), 0.5) * 0.85;
  vec3 add = pc() * acc * 1.25;
  if (MODE == 2) add += pc() * smoothstep(0.5, 0.0, r) * 0.1 + pc() * exp(-r * 8.0) * 0.5;
  else add += mix(pc(), vec3(1.0), 0.4) * exp(-r * 9.0) * 0.45;
  outColor = vec4(c.rgb + add * u_strength * GAIN, c.a);
}`,
});

/** Generated shader bodies for every VFX catalog item, keyed by id. */
export const VFX_SHADERS = Object.fromEntries(VFX.map((v) => [v.id, head(v) + FAMILIES[v.fam](v)]));
