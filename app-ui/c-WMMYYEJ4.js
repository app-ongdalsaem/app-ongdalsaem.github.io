import{e as G}from"./c-LMGZQ6TA.js";import{A as k,Ra as q,Sa as B}from"./c-KTVCGD33.js";import{d as z,l as S,n as A,p as _}from"./c-E6ARVO35.js";import{$ as N,G as C,S as v,e as m,g as i,ga as R,i as L,k as b,o as y}from"./c-72WN2XO4.js";i();var O=m(L());R();N();B();i();var E=`
uniform float2 mid;
uniform float unit;
uniform float time;
uniform float turn;
uniform float tip;
uniform float3 poke[4];
uniform float4 cWhite;
uniform float4 cShade;
uniform float4 cSky;
uniform float4 cGlow;

float busy() { return 0.12 + 0.7 * exp(-poke[0].z * 1.6); }

float edge(float a) {
  float b = a - turn;
  return 0.97 * (1.0 + 0.028 * sin(b * 2.0 + 0.6) + 0.018 * sin(b * 3.0 + 2.0) + 0.004 * sin(b * 2.0 - time * 0.7));
}

float rise(float2 q) {
  float r = length(q);
  float well = mod(time, 5.2);
  float f = r - well * 0.42;
  float h = 0.026 * sin(f * 30.0) * exp(-f * f * 22.0) * exp(-well * 0.55) * smoothstep(0.05, 0.35, well);
  h += (0.0035 + 0.007 * busy()) * (sin(q.x * 9.0 + time * 1.7 + 2.0 * q.y) + sin(q.y * 11.0 - time * 1.4) + sin((q.x - q.y) * 7.0 + time * 1.1));
  for (int i = 0; i < 4; i++) {
    float t = poke[i].z;
    float g = length(q - poke[i].xy * 1.36) - t * 0.55;
    h += 0.042 * sin(g * 34.0) * exp(-g * g * 40.0) * exp(-t * 1.3) * smoothstep(0.0, 0.1, t);
  }
  return h;
}

// Its slope along the radius, from above: hollow in the middle like the symbol, up to the lip, then a plump round shoulder
// down to the edge.
float bowl(float u) {
  float k = smoothstep(0.80, 1.0, u);
  return 0.34 * u * smoothstep(0.86, 0.60, u) - 1.5 * k * k;
}

// Light gathered by the waves: a slow net of thin bright lines, as on the bottom of clear shallow water. Two families of
// wandering lines cross; where they meet it is brightest.
float net(float2 q) {
  float t = time * 0.55;
  float2 w = q * 3.4;
  w += 0.75 * sin(w.yx * 1.15 + float2(t, 1.7 - t * 0.8));
  w += 0.38 * sin(w.yx * 2.3 + float2(2.1 - t * 1.2, t * 0.9));
  float a = 1.0 - abs(sin(w.x * 1.25 + w.y * 0.45));
  float b = 1.0 - abs(sin(w.y * 1.30 - w.x * 0.60 + 1.1));
  return pow(a, 9.0) * 0.6 + pow(b, 9.0) * 0.6 + pow(a * b, 2.5) * 0.8;
}

// The sky's colour as light on the water: a dark sky still gleams pale, never darker than the water.
float3 shine(float3 sky, float k) {
  float lum = dot(sky, float3(0.30, 0.59, 0.11));
  return mix(cWhite.rgb, sky, k * mix(0.30, 1.0, smoothstep(0.35, 0.75, lum)));
}

// 1 under a dark sky: there the water keeps a little of the spring's own blue-green instead of going grey.
float night() { return 1.0 - smoothstep(0.35, 0.75, dot(cSky.rgb, float3(0.30, 0.59, 0.11))); }

// The outline at height t of the body (0 = the surface, 1 = its foot): < 0 inside. The foot draws in a little, like a drop.
float body(float2 v, float t, float tall, float c) {
  float2 g = float2(v.x, (v.y - t * tall) / c);
  return length(g) - edge(atan(g.y, g.x)) * (1.0 - 0.09 * sin(tip) * t * t);
}

// \u2500\u2500 Tipped, it is the symbol itself: the website's orb (orb.js) with its own shape, eye, water and light, in white water.
// Its lengths are the orb's: half a table = U. x right, y up, z towards the reader. U, EYE and the hollow's ball (1.53 \xB7 1.63)
// are shared with clubWeek.ts, where the plates lie on it.
const float U = 1.42;
const float EYE = 7.63;

float melt(float a, float b, float k) { float m = max(k - abs(a - b), 0.0) / k; return min(a, b) - m * m * k * 0.25; }
// how far the pool stands above the hollow: the spring welling up, its rings, small waves and touches
float well(float2 q) {
  float t = mod(time, 3.2);
  float r = length(q);
  float up = exp(-t * 1.5) * sin(min(t * 5.5, 3.1416));
  float h = (0.05 + 0.20 * up) * exp(-r * r * 26.0);
  float f = r - t * 0.62;
  h += 0.030 * sin(f * 30.0) * exp(-f * f * 22.0) * exp(-t * 0.55) * smoothstep(0.05, 0.35, t);
  h += (0.0035 + 0.010 * busy()) * (sin(q.x * 9.0 + time * 1.7 + 2.0 * q.y) + sin(q.y * 11.0 - time * 1.4) + sin((q.x - q.y) * 7.0 + time * 1.1));
  float k = U * (1.0 - 0.3 * sin(tip));
  for (int i = 0; i < 4; i++) {
    float a = poke[i].z;
    if (a < 3.0) {
      float g = length(q - poke[i].xy * k) - a * 0.55;
      h += 0.022 * sin(g * 34.0) * exp(-g * g * 40.0) * exp(-a * 1.3) * smoothstep(0.0, 0.1, a);
    }
  }
  return h;
}
// A round of water with a hollow pressed into it, and in the hollow the spring with its drop.
float solid(float3 p) {
  float b = atan(p.z, p.x) - turn;
  float s = 1.0 + 0.050 * sin(b * 2.0 + 0.6) + 0.034 * sin(b * 3.0 + 2.0) + (0.008 + 0.03 * busy()) * 0.6 * sin(b * 5.0 - time * 1.6);
  float3 q = float3(p.x / s, p.y, p.z / s);
  float3 k = float3(1.36, p.y > 0.0 ? 0.60 : 0.42, 1.36);
  float k0 = length(q / k);
  float peb = k0 * (k0 - 1.0) / max(length(q / (k * k)), 0.001);
  float hol = 1.53 - (p.y > -0.05 ? well(q.xz) : 0.0) - length(q - float3(0.0, 1.63, 0.0));
  float d = -melt(-peb, -hol, 0.11);
  float t = mod(time, 3.2) - 0.16;
  float y = 0.16 + 2.9 * t - 3.6 * t * t;
  if (t > 0.0 && y > 0.0) d = melt(d, length(p - float3(0.0, y, 0.0)) - 0.085 * smoothstep(0.0, 0.14, t), 0.10);
  return d * 0.78;
}
float3 lean(float3 p) {
  float2 e = float2(0.004, -0.004);
  return normalize(e.xyy * solid(p + e.xyy) + e.yyx * solid(p + e.yyx) + e.yxy * solid(p + e.yxy) + e.xxx * solid(p + e.xxx));
}
// the wood overhead, seen in the water: long soft bands of light and the sun through a gap
float sheen(float2 q) {
  q += 0.35 * sin(q.yx * 0.9 + float2(time * 0.10, 1.0 - time * 0.08));
  float a = 0.5 + 0.5 * sin(q.x * 1.5 + q.y * 0.7 + 0.6);
  float b = 0.5 + 0.5 * sin(q.y * 1.1 - q.x * 0.5 + 2.0);
  return a * a * a * (0.35 + 0.65 * b);
}
const float3 SUN = float3(1.0, 0.90, 0.58);
float3 wood(float3 d) {
  float up = smoothstep(-0.2, 0.95, d.y);
  float2 q = d.xz / (max(d.y, 0.0) + 0.42) * 1.5;
  float gap = pow(max(dot(d, normalize(float3(-0.30, 0.82, -0.48))), 0.0), 9.0);
  float l = sheen(q + 1.5) * smoothstep(0.0, 0.7, d.y);
  return mix(float3(0.42, 0.56, 0.44), float3(0.80, 0.90, 0.76), up) + SUN * (l * 0.14 + gap * 0.35);
}
float drift(float3 p) {
  float s = sin(-turn);
  float c = cos(turn);
  float t = time * 0.20;
  float3 q = float3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) * 0.95;
  q += 0.75 * sin(q.yzx * 1.3 + float3(t, 1.7 - t, t * 0.8));
  q += 0.38 * sin(q.zxy * 2.1 + float3(2.0 - t * 1.3, t, t * 1.1));
  float k = clamp(0.5 + 0.27 * (sin(q.x * 1.15 + 0.5) + sin(q.z * 1.2 - 1.1)), 0.0, 1.0);
  return mix(k, k * k * (3.0 - 2.0 * k), 0.35);
}
float3 moss(float k) { return mix(float3(0.034, 0.128, 0.052), float3(0.020, 0.096, 0.082), k); }

// The orb's water, light for light. Only its lightness is kept: main paints it from the sky's blue to white.
float water(float3 p, float3 d) {
  float2 k = p.xz;
  float ra = length(k) + 0.001;
  float w1 = cos(ra * 21.0 - time * 2.0 + 1.6 * sin(atan(k.y, k.x) * 2.0 + time * 0.2));
  float w2 = cos(dot(k, float2(0.8, 0.6)) * 17.0 + time * 1.5 + 1.8 * sin(k.y * 3.0));
  float w3 = cos(dot(k, float2(-0.45, 0.9)) * 26.0 - time * 1.9 + 1.5 * sin(k.x * 4.0));
  float3 n = lean(p);
  n = normalize(n + (float3(k.x / ra, 0.0, k.y / ra) * w1 * 0.040 + float3(0.8, 0.0, 0.6) * w2 * 0.026 + float3(-0.45, 0.0, 0.9) * w3 * 0.018)
    * (0.6 + 1.6 * busy()) * smoothstep(-0.35, 0.3, p.y));
  float c = max(dot(n, -d), 0.0);
  float F = 0.022 + 0.978 * pow(1.0 - c, 5.0);
  float3 r = refract(d, n, 1.0 / 1.333);
  float z = 0.03;
  for (int i = 0; i < 18; i++) {
    float h = -solid(p + r * z);
    if (h < 0.002) break;
    z += h * 1.2 + 0.003;
  }
  float3 q = p + r * z;
  float3 m = lean(q);
  float low = smoothstep(0.1, -0.7, m.y);
  float bed = (0.10 + 1.5 * sheen(q.xz * 1.5 + n.xz * 1.6 + 3.0)) * low;
  float mid_ = drift(p + r * z * 0.5);
  float3 own = moss(mid_);
  float rim = pow(1.0 - c, 2.4);
  float thick = 1.0 - exp(-z * 0.8);
  float3 e = normalize(d - n * 0.28 + float3(m.x, 0.0, m.z) * 0.10);
  e.y = min(e.y, -0.12);
  float3 g = p + e * ((-0.46 - p.y) / e.y);
  float gr = length((g.xz - float2(0.05, 0.30)) * float2(1.0, 0.8));
  float3 behind = float3(1.0) - float3(0.05, 0.02, 0.04) * (1.0 - exp(-gr * gr * 1.5));
  float3 soak = mix(float3(1.20, 0.16, 0.72), float3(1.45, 0.24, 0.30), mid_);
  float3 col = behind * exp(-soak * z * 0.84) + own * (thick * 0.45 + rim * 0.30) + SUN * own * bed * 0.5;
  col += SUN * mix(float3(1.0), own * 7.0, 0.85) * pow(max(dot(reflect(r, -m), normalize(float3(0.30, 0.55, -0.60))), 0.0), 14.0) * 0.10;
  col = mix(col, wood(reflect(d, n)), min(F * 1.5 + 0.02, 0.30));
  col += SUN * pow(max(dot(reflect(d, n), normalize(float3(-0.35, 0.80, -0.35))), 0.0), 90.0) * 1.6;
  col = mix(col, col * float3(0.62, 0.80, 0.72), rim * 0.8);
  col = mix(col, col * min(col, float3(1.0)), 0.5);
  col = pow(clamp(col, 0.0, 1.0), float3(1.0 / 2.2));
  return dot(col, float3(0.30, 0.59, 0.11));
}

// The table tipped, seen by the orb's own eye; the closer to straight above, the further off the eye, so it meets above().
half4 tippedOver(float2 v) {
  float c1 = cos(tip);
  float s1 = sin(tip);
  float3 o = float3(v.x, -v.y * s1, v.y * c1) * U;
  float3 eye = float3(0.0, c1, s1) * EYE / max(s1, 0.02);
  float3 d = normalize(o - eye);
  float px = U / unit;
  float b = dot(o, d);
  float cov = 0.0;
  float at = 0.0;
  if (dot(o, o) - b * b < 2.6) {
    float t = -b - 1.6;
    float near = 9.0;
    for (int i = 0; i < 64; i++) {
      float h = solid(o + d * t);
      if (h < near) { near = h; at = t; }
      if (h < px * 0.2 || t > -b + 1.7) break;
      t += max(h, 0.003);
    }
    cov = 1.0 - smoothstep(0.0, px * 1.1, near - px * 0.2);
  }
  // its soft shade on the page under it
  float3 g = o + d * ((-0.46 - o.y) / d.y);
  float gr = length(g.xz - float2(0.12, 0.10));
  float shade = 0.26 * exp(-gr * gr * 0.95) * smoothstep(1.62, 1.25, gr) * (1.0 - cov);
  if (cov + shade < 0.002) return half4(0.0);
  float l = cov > 0.0 ? water(o + d * at, d) : 1.0;
  float w = 0.70 * smoothstep(0.65, 0.89, l) + 0.30 * smoothstep(0.88, 0.99, l); // the body \xB7 what shines
  float3 deep = mix(cShade.rgb, shine(cSky.rgb, 1.0), 0.75 - 0.45 * night());
  float3 c = mix(deep, cWhite.rgb, w);
  float a = mix(0.80, 0.92, w) * cov;
  float out_ = a + shade * (1.0 - a);
  return half4(half3(c * a + cShade.rgb * 0.45 * shade * (1.0 - a)), half(out_));
}

// From above, or only just tipped.
half4 above(float2 v) {
  float c1 = cos(tip);
  float s1 = sin(tip);
  float tall = mix(0.052, 0.27, s1);                       // how much of its side shows
  float2 p = float2(v.x, v.y / c1);                        // the point on the surface
  float r = length(p) + 0.0001;
  float s = edge(atan(p.y, p.x));
  float px = 1.0 / unit;
  float soft = 0.75 * px * mix(1.0, 1.0 / c1, abs(p.y) / r);
  float cov = smoothstep(soft, -soft, r - s);

  // its side: the first height, going down, whose outline holds this point
  float deep = 1.0;
  float near = 9.0;
  float was = r - s;
  float open = 1.0;
  for (int i = 1; i <= 8; i++) {
    float t = float(i) / 8.0;
    float d = body(v, t, tall, c1);
    if (open > 0.5 && d < 0.0) {
      deep = t - 0.125 * d / min(d - was, -0.0001);
      open = 0.0;
    }
    near = min(near, d);
    was = d;
  }
  deep = clamp(deep, 0.0, 1.0);
  float wall = smoothstep(soft, -soft, near) * (1.0 - cov);

  // its soft shade on the page, only outside it
  float2 b = float2(v.x, (v.y - tall - 0.043) / c1);
  float sd = length(b) - edge(atan(b.y, b.x));
  float shade = 0.15 * (1.0 - smoothstep(-0.05, 0.10, sd)) * (1.0 - cov) * (1.0 - wall);
  if (cov + wall + shade < 0.001) return half4(0.0);

  float2 q = p * 1.36;
  float e = 0.012;
  float h0 = rise(q);
  float2 slope = float2(rise(q + float2(e, 0.0)) - h0, rise(q + float2(0.0, e)) - h0) / e;
  slope += p / r * bowl(r / s);
  float3 n = normalize(float3(-slope, 1.0));
  float3 l = normalize(float3(-0.50, -0.62, 0.72));
  float lit = dot(n, l) - l.z;                              // 0 on level water
  float dark = clamp(-lit * 1.25, 0.0, 1.0);
  float gleam = pow(clamp(dot(n, normalize(l + float3(0.0, 0.0, 1.0))), 0.0, 1.0), 60.0);
  float level = pow(normalize(l + float3(0.0, 0.0, 1.0)).z, 60.0);
  float bright = clamp((gleam - level * 1.6) * 1.15, 0.0, 1.0);
  // the light under the water, bent by the waves over it; it fades towards the edge and is quieter under the words
  float light = clamp(net(q + slope * 0.10), 0.0, 1.0) * smoothstep(0.98, 0.70, r / s) * mix(0.45, 1.0, smoothstep(0.25, 0.50, r));
  float lip = smoothstep(1.0 - 5.0 * px, 1.0 - 1.5 * px, r / s);

  float a = clamp(0.44 + 0.24 * smoothstep(0.56, 0.22, r) + 0.08 * dark + 0.15 * light + 0.30 * bright + 0.12 * lip, 0.0, 0.92) * cov;
  float3 c = mix(cWhite.rgb, cShade.rgb, clamp(0.16 + 0.16 * night() + dark * 0.75, 0.0, 1.0) * (1.0 - bright) * (1.0 - light) * (1.0 - lip));
  // what shines is the sky of the hour: its colour on the lip and in the lines of light, whiter on the side of the light
  float side = 0.5 - 0.5 * dot(p / r, normalize(l.xy));
  c = mix(c, shine(cSky.rgb, 0.25 + 0.45 * side), lip * 0.8);
  c = mix(c, shine(cGlow.rgb, 0.55), light * 0.7);
  c = mix(c, shine(cGlow.rgb, 0.30), bright);
  // tipped, the surface mirrors more of the sky
  c = mix(c, shine(cSky.rgb, 0.7), 0.22 * s1 * (1.0 - bright) * (1.0 - light));
  a = min(a + 0.12 * s1 * cov, 0.92);

  // the side of the water: a deeper tint of the sky, light gathered along its foot; tipped, clear in the middle and deeper
  // towards the ends, with a gleam where it turns to the light and the waves' light falling through it
  float foot = smoothstep(0.45, 0.95, deep);
  float ends = smoothstep(0.35, 0.95, abs(v.x));
  float3 cw = mix(mix(cShade.rgb, shine(cSky.rgb, 0.8), 0.5), cWhite.rgb, 0.20 + 0.60 * foot - 0.12 * s1 * ends);
  float g1 = (v.x + 0.56 + 0.05 * deep) * 9.0;
  float g2 = (v.x - 0.66) * 16.0;
  float ray = net(float2(v.x * 1.5, deep * 0.35 + 2.0)) * (1.0 - deep) * 0.35;
  float streak = s1 * (0.75 * exp(-g1 * g1) * smoothstep(0.02, 0.2, deep) * smoothstep(0.95, 0.6, deep) + 0.35 * exp(-g2 * g2) + ray);
  float brim = s1 * exp(-deep * 14.0);
  cw = mix(cw, cWhite.rgb, clamp(streak + brim * 0.8, 0.0, 1.0));
  float aw = clamp(0.62 + 0.20 * foot - 0.10 * s1 * (1.0 - ends) + 0.25 * streak, 0.0, 0.92) * wall;
  c = (c * a + cw * aw) / max(a + aw, 0.0001);
  a += aw;
  float out_ = a + shade * (1.0 - a);
  return half4(half3(c * a + cShade.rgb * 0.45 * shade * (1.0 - a)), half(out_));
}

half4 main(float2 xy) {
  float2 v = (xy - mid) / unit;                            // as it shows
  float w = smoothstep(0.03, 0.30, tip);
  if (w <= 0.0) return above(v);
  half4 t = tippedOver(v);
  if (w >= 1.0) return t;
  return mix(above(v), t, half(w));
}
`;var e=m(C()),I=A.RuntimeEffect.Make(E),d=.12,s=t=>Array.from(A.Color(t)).slice(0,4),j={code:"(function ClubPoolTsx1(){const[box,tipDrop,size,tip,clock,turn,pokes,palette]=this.__closure;return{mid:[box/2,box/2+tipDrop(size,tip.value)],unit:size/2,time:clock.value,turn:turn.value,tip:tip.value,poke:[0,1,2,3].map(function(i){const p=pokes.value[i];return p?[p[0],p[1],clock.value-p[2]]:[0,0,99];}),...palette};})",location:"/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/community/ClubPool.tsx",sourceMap:'{"version":3,"names":["ClubPoolTsx1","box","tipDrop","size","tip","clock","turn","pokes","palette","__closure","unit","mid","value","time","map","i","p"],"sources":["/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/community/ClubPool.tsx"],"mappings":"AAyBmC,SAAAA,aAAA,QAAAC,GAAA,CAAAC,OAAA,CAAAC,IAAA,CAAAC,GAAA,CAAAC,KAAA,CAAAC,IAAA,CAAAC,KAAA,CAAAC,OAAA,OAAAC,SAAA,Q,0CAAAC,IAAA,CAAOP,IAAA,GACtCQ,IAAG,CAAGV,KAAG,CAAGW,KAAG,CACfF,IAAI,CAAEP,IAAI,CAAAS,KAAI,CACdC,GAAA,CAAIT,GAAE,CAAAQ,KAAM,CACZN,IAAI,CAAE,GAAI,CAAC,GAAK,GAAAQ,GAAA,UAAAC,CAAA,EAChB,KAAQ,CAAAC,CAAC,CAAAT,KAAK,CAAAK,KAAA,CAAAG,CAAA,EACd,MAAQ,CAAAC,CAAE,CAAG,CAACA,CAAA,CAAE,CAAC,CAAC,CAACA,CAAA,CAAG,CAAE,EAAAX,KAAA,CAAAO,KAAM,CAAAI,CAAA,c,EAC5B,C,GACAR,O","ignoreList":[]}'};function lt({size:t,sky:a,clock:T,turn:U,tip:P,pokes:V}){let{color:c}=q(),F=(0,O.useMemo)(()=>({cWhite:s(c("static/white")),cShade:s(k["Gradient/Spring water"][2].color),cSky:s(a.top),cGlow:s(a.mid)}),[c,a.top,a.mid]),f=t*(1+d*2),W=v((function([M,r,u,n,h,p,g,w,x]){let Q=[new globalThis.Error,-9,-27],o=function(){"use no memo";return{mid:[r/2,r/2+u(n,h.value)],unit:n/2,time:p.value,turn:g.value,tip:h.value,poke:[0,1,2,3].map(D=>{let l=w.value[D];return l?[l[0],l[1],p.value-l[2]]:[0,0,99]}),...x}};return o.__closure=[r,u,n,h,p,g,w,x],o.__workletHash=0x944a5809d53,o.__pluginVersion="0.13.0",o.__initData=M,o.__stackDetails=Q,o})([j,f,G,t,P,T,U,V,F]));return I?(0,e.jsx)(y,{pointerEvents:"none",style:[K.pool,{left:-t*d,top:-t*d,width:f,height:f}],children:(0,e.jsx)(_,{style:K.canvas,children:(0,e.jsx)(z,{children:(0,e.jsx)(S,{source:I,uniforms:W})})})}):null}var K=b.create({pool:{position:"absolute"},canvas:{flex:1}});export{lt as ClubPool};
