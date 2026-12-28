// A small hollow spring, shaped out of nothing but water: one WebGL2 shader, no libraries. "Ongdal" means small and hollow.
// Water wells up in the middle, rings run to the edge, a leaf drifts round, and the wood overhead is seen in it. Drag to swing it; move over it
// to ripple. createOrb(canvas) → { set(weather), theme(light), seek(seconds) } or null.
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 uRes, uTilt; uniform float uT, uLight, uBusy, uYaw, uPong; uniform vec4 uW; uniform vec3 uPoke[4], uLeaf;
// uPong = seconds since new water last welled up. uPoke = where the pool was touched (x, z) and how long ago. uLeaf = the leaf's place and turn.
// uW = how much clear, rain, snow, night. Linear light until the last lines.
float seep = 0.;                                                            // how much of the page shows through the water at this point
const vec3 CAM = vec3(0., 4.3, 6.3); const float WET = 1.333, ZOOM = 1.62;
float hash(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float fres(float c, float f0){ return f0 + (1. - f0) * pow(clamp(1. - c, 0., 1.), 5.); }
float melt(float a, float b, float k){ float m = max(k - abs(a - b), 0.) / k; return min(a, b) - m * m * k * .25; }
// ── The shape: "ongdal" means small and hollow. A round of water with a hollow pressed into it, and in the hollow the spring. ──
float rise(vec2 q){                                                           // how far the pool stands above the hollow
  float r = length(q), up = exp(-uPong * 1.5) * sin(min(uPong * 5.5, 3.1416)), h = (.05 + .20 * up) * exp(-r * r * 26.);
  float f = r - uPong * .62; h += .030 * sin(f * 30.) * exp(-f * f * 22.) * exp(-uPong * .55) * smoothstep(.05, .35, uPong);
  h += (.0035 + .010 * uBusy) * (sin(q.x * 9. + uT * 1.7 + 2. * q.y) + sin(q.y * 11. - uT * 1.4) + sin((q.x - q.y) * 7. + uT * 1.1));
  for (int i = 0; i < 4; i++){ float t = uPoke[i].z; if (t > 3.) continue; float g = length(q - uPoke[i].xy) - t * .55; h += .022 * sin(g * 34.) * exp(-g * g * 40.) * exp(-t * 1.3) * smoothstep(0., .1, t); }
  return h + dot(q, uTilt) * .55;
}
float map(vec3 p){
  p.xz -= uTilt * (p.y + .6) * .35; float an = atan(p.z, p.x) + uYaw, s = 1. + .050 * sin(an * 2. + .6) + .034 * sin(an * 3. + 2.) + (.008 + .03 * uBusy) * sin(an * 5. - uT * 1.6);
  vec3 q = vec3(p.x / s, p.y, p.z / s), R = vec3(1.36, p.y > 0. ? .60 : .42, 1.36); float k0 = length(q / R), k1 = length(q / (R * R)), body = k0 * (k0 - 1.) / max(k1, .001);
  float hollow = 1.53 - rise(q.xz) - length(q - vec3(0., 1.63, 0.)), d = -melt(-body, -hollow, .11);
  float y = .16 + 2.9 * (uPong - .16) - 3.6 * (uPong - .16) * (uPong - .16); if (uPong > .16 && y > .0) d = melt(d, length(p - vec3(0., y, 0.)) - .085 * smoothstep(.16, .3, uPong), .10);
  return d * .78;
}
vec3 nrm(vec3 p){ vec2 e = vec2(.004, -.004); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }

// ── The wood around it: dark green, and overhead the sun coming through leaves. ──
vec3 sun(){ return uW.x * vec3(1.,.90,.58) + uW.y * vec3(.62,.78,.74) + uW.z * vec3(.92,.98,1.) + uW.w * vec3(.34,.50,.66); }
float sheen(vec2 q){                                                          // long soft bands of light; the waves bend and draw them out
  q += .35 * sin(q.yx * .9 + vec2(uT * .10, 1. - uT * .08)); float a = .5 + .5 * sin(q.x * 1.5 + q.y * .7 + .6), b = .5 + .5 * sin(q.y * 1.1 - q.x * .5 + 2.); return a * a * a * (.35 + .65 * b);
}
vec3 wood(vec3 d){
  float up = smoothstep(-.2, .95, d.y); vec2 q = d.xz / (max(d.y, 0.) + .42) * 1.5; float gap = pow(max(dot(d, normalize(vec3(-.30,.82,-.48))), 0.), 9.), l = sheen(q + 1.5) * smoothstep(.0, .7, d.y);
  vec3 dark = mix(vec3(.006,.016,.012), vec3(.045,.115,.070), up) + sun() * (l * .34 + gap * .95);
  vec3 pale = mix(vec3(.42,.56,.44), vec3(.80,.90,.76), up) + sun() * (l * .14 + gap * .35);
  return mix(dark * mix(1., .55, uW.w), pale, uLight);
}
// ── The water: two greens, leaf and deep teal, that keep drifting into each other. ──
float drift(vec3 p){                                                          // wide slow swirls, never an edge
  float s = sin(uYaw), c = cos(uYaw), t = uT * .20; vec3 q = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) * .95;
  q += .75 * sin(q.yzx * 1.3 + vec3(t, 1.7 - t, t * .8)); q += .38 * sin(q.zxy * 2.1 + vec3(2. - t * 1.3, t, t * 1.1));
  float k = .5 + .27 * (sin(q.x * 1.15 + .5) + sin(q.z * 1.2 - 1.1)) + .10 * uW.y + .06 * uW.z + .18 * uW.w; k = clamp(k, 0., 1.); return mix(k, k * k * (3. - 2. * k), .35);
}
vec3 soak(float k){ return mix(vec3(1.20,.16,.72), vec3(1.45,.24,.30), k) * mix(1., .6, uW.z) + vec3(.1,.3,.1) * uW.w; }
vec3 moss(vec3 p){ vec3 a = mix(vec3(.034,.128,.052), vec3(.020,.096,.082), drift(p)); return mix(a, vec3(.006,.044,.062), uW.w * .75) + uW.z * vec3(.05,.08,.08); }
vec3 bubbles(vec3 o, vec3 d, float z){
  vec3 c = vec3(0.);
  for (int i = 0; i < 7; i++){
    float s = float(i), v = fract(uT * (.12 + .12 * hash(s)) + hash(s + 1.)), a = hash(s + 2.) * 6.283 + v * 3., w = (.03 + .16 * hash(s + 3.)) * (.4 + v), k = mix(.008, .020, hash(s + 5.)); vec3 q = vec3(cos(a) * w, mix(-.34, .08, v), sin(a) * w);
    float t = dot(q - o, d); if (t < 0. || t > z) continue; vec3 e = o + d * t - q; float l = length(e) / k; if (l > 1.15) continue;
    c += vec3(.80,1.,.86) * (smoothstep(.45, .95, l) * smoothstep(1.12, .98, l) * .6 + smoothstep(.45, .1, length(e / k - vec3(-.3, .4, .2)))) * smoothstep(1., .9, v);
  }
  return c;
}
float leaf(vec2 p, out vec2 l){                                               // the leaf seen from above, with its stalk; l = along, across
  p -= uLeaf.xy; float s = sin(uLeaf.z), c = cos(uLeaf.z); l = vec2(c * p.x + s * p.y, c * p.y - s * p.x) * .95; l.y += l.x * l.x * .55 - .012; float u = clamp((l.x + .26) / .52, 0., 1.);
  float w = .325 * pow(u, .60) * pow(1. - u, .95) * (1. + .018 * sin(l.x * 95.)), e = max((abs(l.y) - w) * .88, abs(l.x) - .26); return min(e, max(abs(l.y - (l.x + .26) * .35) - .0065, abs(l.x + .30) - .075));
}
float ribs(vec2 l){ return (l.x - abs(l.y) * .85 - l.y * l.y * 1.6) * 21.; }                                   // which side vein, counted from the stalk
float blade(vec2 l){                                                          // how high the leaf stands: halves folded up from the middle, edges and tip curling, skin swelling between the veins
  float y = abs(l.y), v = abs(fract(ribs(l)) - .5); return .012 + l.x * l.x * .62 + y * .20 + y * y * 1.5 + .16 * pow(max(l.x, 0.), 2.) - .0011 * (.5 + .5 * cos((v - .5) * 6.283)) * smoothstep(.0, .03, y) - .0030 * smoothstep(.022, .0, y) + .0016 * sin(l.x * 26. + l.y * 9.);
}
vec3 water(vec3 p, vec3 d){
  // small long waves the shape itself is too coarse for, running outward
  vec2 k = p.xz; float ra = length(k) + .001, w1 = cos(ra * 21. - uT * 2.0 + 1.6 * sin(atan(k.y, k.x) * 2. + uT * .2)), w2 = cos(dot(k, vec2(.8,.6)) * 17. + uT * 1.5 + 1.8 * sin(k.y * 3.)), w3 = cos(dot(k, vec2(-.45,.9)) * 26. - uT * 1.9 + 1.5 * sin(k.x * 4.));
  vec3 n = nrm(p); n = normalize(n + (vec3(k.x / ra, 0., k.y / ra) * w1 * .040 + vec3(.8,0.,.6) * w2 * .026 + vec3(-.45,0.,.9) * w3 * .018) * (.6 + 1.6 * uBusy) * smoothstep(-.35, .3, p.y)); float c = max(dot(n, -d), 0.), F = fres(c, .022); vec3 r = refract(d, n, 1. / WET);
  float z = .03; for (int i = 0; i < 30; i++){ float h = -map(p + r * z); if (h < .001) break; z += h * 1.15 + .002; }
  vec3 q = p + r * z, m = nrm(q);
  // depth: clear where it is shallow, deep where it is thick; a soft light gathers on the bottom under the crests, and the leaf keeps some away
  vec2 l; float shade = mix(.45, 1., smoothstep(-.06, .10, leaf(q.xz - vec2(.10, .06), l))), low = smoothstep(.1, -.7, m.y), bed = (.10 + 1.5 * sheen(q.xz * 1.5 + n.xz * 1.6 + 3.)) * low * shade;
  vec3 own = (moss(p) + moss(p + r * z * .35) + moss(p + r * z * .7) + moss(q)) * .25;
  // what is seen through it: the page behind, the light it gathers on the ground, and the glint of its own far side
  seep = .72 * exp(-z * z * 1.1) * (1. - min(F * 1.5, .5));
  float rim = pow(1. - c, 2.4), thick = 1. - exp(-z * .8); vec3 e = normalize(d - n * .28 + vec3(m.x, 0., m.z) * .10); e.y = min(e.y, -.12);
  vec3 g = p + e * ((-.46 - p.y) / e.y); float gr = length((g.xz - vec2(.05, .30)) * vec2(1., .8)), pool = exp(-gr * gr * 1.5);
  vec3 behind = mix(vec3(.004,.007,.009) + own * (.10 + 2.6 * pool * (.55 + .9 * sheen(g.xz * 1.5 + 2.))) * mix(.45, 1., shade), vec3(1.) - vec3(.05,.02,.04) * (1. - pool) - (1. - shade) * vec3(.16,.09,.14), uLight);
  vec3 col = behind * exp(-soak(drift(p + r * z * .5)) * z * mix(.50, .84, uLight)) + own * mix(thick * .22 + rim * 1.7 + .05, thick * .45 + rim * .30, uLight) + sun() * own * bed * mix(1.1, .5, uLight) + bubbles(p, r, z) * .7;
  col += sun() * mix(vec3(1.), own * 7., .85) * pow(max(dot(reflect(r, -m), normalize(vec3(.30,.55,-.60))), 0.), 14.) * mix(.22, .10, uLight);
  col = mix(col, wood(reflect(d, n)), min(F * 1.5 + .02, mix(.42, .30, uLight)));
  col += sun() * pow(max(dot(reflect(d, n), normalize(vec3(-.35,.80,-.35))), 0.), 90.) * 1.6;                    // the sun itself, on the waves
  col = mix(col, col * vec3(.62,.80,.72), uLight * rim * .8);                                                 // on paper the edge is drawn a little darker
  col = mix(col, col * min(col, 1.), uLight * .5);
  if (p.y > .28 && length(p.xz) < .14) col += wood(reflect(d, n)) * .25 + (moss(p) * 2. + sun() * .06) * (.4 + .6 * pow(1. - c, 2.));      // the drop in the air
  if (n.y > .4 && p.y < .62 && length(p.xz) < 1.) { float e = leaf(p.xz - vec2(.030, .034), l); col *= 1. - smoothstep(-.29, -.23, l.x) * .50 * smoothstep(.055, -.03, e); e = leaf(p.xz, l); col += smoothstep(-.27, -.20, l.x) * (sun() * .04 + moss(p) * .16) * smoothstep(.035, .012, e) * smoothstep(-.02, .012, e); }
  return col;
}
// The leaf itself: a thin curled sheet lying on the water, met by the ray, not painted on.
vec4 petal(vec3 d, float far, float px){
  vec2 c = uLeaf.xy, g = c / 1.45 + uTilt * .55; float o = 0., y0 = 1.605 - sqrt(max(pow(1.53 - rise(c), 2.) - dot(c, c), .1)), t = (y0 - CAM.y) / d.y, e = 1.; vec2 l; vec3 p;
  for (int i = 0; i < 10; i++){ p = CAM + d * t; e = leaf(p.xz, l); o = t; t = mix(t, (y0 + dot(p.xz - c, g) + blade(l) - CAM.y) / d.y, .7); }
  p = CAM + d * t; e = leaf(p.xz, l); float k = smoothstep(px, -px, e); if (k <= 0. || t > far + .10 || abs(t - o) > .02) return vec4(0.);
  const float h = .007; float b = blade(l); vec2 s2 = vec2(blade(l + vec2(h, 0.)) - b, blade(l + vec2(0., h)) - b) / h; float s = sin(uLeaf.z), co = cos(uLeaf.z); vec2 gr = g + vec2(co * s2.x - s * s2.y, s * s2.x + co * s2.y);
  vec3 n = normalize(vec3(-gr.x, 1., -gr.y)), L = normalize(vec3(-.42, .74, -.40)), H = normalize(L - d), S = sun() + vec3(.05,.08,.07);
  float y = abs(l.y), v = abs(fract(ribs(l)) - .5), side = smoothstep(.30, .5, v) * smoothstep(.10, .03, y) * smoothstep(-.26, -.18, l.x), mid = smoothstep(.0085, .002, y - .002 * smoothstep(.1, -.26, l.x)), net = smoothstep(.75, 1., sin(l.x * 210. + 5. * sin(l.y * 90.)) * sin(l.y * 230. + 4. * sin(l.x * 70.)));
  float age = .5 + .5 * sin(l.x * 7. + l.y * 11. + 1.8 * sin(l.y * 17. + 2. * l.x)), mot = .5 + .5 * sin(l.x * 61. + 2.3 * sin(l.y * 47.)) * sin(l.y * 71. + 1.7 * sin(l.x * 39.)), stalk = step(l.x, -.255);
  vec3 skin = mix(vec3(.016,.068,.020), vec3(.046,.128,.030), .15 + .55 * age + .25 * mot); skin = mix(skin, vec3(.085,.165,.055), side * .42 + net * .05); skin = mix(skin, vec3(.165,.235,.095), mid * .8);
  skin = mix(skin, vec3(.135,.095,.040), smoothstep(-.020, -.001, e) * (.15 + .35 * mot) + smoothstep(.20, .26, l.x) * .3); skin = mix(skin, vec3(.120,.080,.040), smoothstep(.90, 1., mot) * .35 * age); skin = mix(skin, vec3(.13,.11,.05), stalk);   // rust along the rim, at the tip and in a few specks
  float dif = max(dot(n, L), 0.), back = pow(max(dot(-d, -L) * .5 + .5, 0.), 1.5), fr = fres(max(dot(n, -d), 0.), .04);
  vec3 col = skin * (S * (dif * 1.15 + .10) + vec3(.13,.16,.16) * (.5 + .5 * n.y)) + skin * vec3(.85,1.1,.45) * S * (.05 + .16 * back) * (1. - .55 * mid);    // light on it, and a little through it
  col += S * (pow(max(dot(n, H), 0.), 46.) * .20 + pow(max(dot(n, H), 0.), 9.) * .015) * (1. - .5 * net) + wood(reflect(d, n)) * fr * .22;                                                  // its waxy shine
  col *= mix(1., .82, smoothstep(.02, .0, abs(y - .012)) * .5);
  for (int i = 0; i < 2; i++){                                                // two beads of water resting on it
    vec2 q = l - (i == 0 ? vec2(.045, -.040) : vec2(-.085, .030)); float r = i == 0 ? .026 : .014, m = length(q) / r; float sh = length(q - vec2(.007, .008)) / r; col *= 1. - .38 * smoothstep(1.25, .7, sh) * smoothstep(.95, 1.05, m);
    if (m < 1.06) { float z = sqrt(max(1. - m * m, 0.)); vec2 w = vec2(co * q.x - s * q.y, s * q.x + co * q.y) / r; vec3 bn = normalize(vec3(w.x, z + .15, w.y)); vec3 in_ = skin * S * (.55 + 1.5 * smoothstep(-.6, .9, dot(w, vec2(.64, .60)))) + skin * .15;
      in_ = mix(in_, in_ * .45, smoothstep(.72, 1., m)) + wood(reflect(d, bn)) * (fres(max(dot(bn, -d), 0.), .03) + .03) + S * pow(max(dot(bn, H), 0.), 240.) * 5.; col = mix(col, in_, smoothstep(1.06, .94, m)); } }
  col = mix(col, col * vec3(.80,.95,1.05), uW.z * .5) * mix(1., .72, uW.w); return vec4(mix(col, min(col, 1.) * .92, uLight * .4), k);
}
void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y; vec3 f = normalize(vec3(0., .16, 0.) - CAM), s = normalize(cross(f, vec3(0,1,0))), up = cross(s, f), d = normalize(f * length(CAM) / ZOOM + s * uv.x + up * uv.y);
  float px = 2. / uRes.y * ZOOM; vec3 col = vec3(uLight); float al = 0., body = 0., fade = smoothstep(1., .45, length(uv * vec2(1., 1.02)));
  { vec3 p = CAM + d * ((-.46 - CAM.y) / d.y); float r = length(p.xz - vec2(.12, .10)), k = exp(-r * r * .95) * fade, g = exp(-pow((r - 1.25) * 1.9, 2.)) * fade * (.55 + .45 * sin(atan(p.z, p.x) * 2. + uT * .3));   // its shade, and round it the light it lets through
    vec3 lit = moss(vec3(p.x, 0., p.z)) * g * .55; col = mix(lit, mix(vec3(1.), vec3(.60,.74,.62), k * .55) - (1. - moss(vec3(p.x, 0., p.z)) * 5.) * g * .05, uLight); al = clamp(k * .5 + g * .25, 0., 1.); }
  float b = dot(CAM, d), near = 1e5, at = 0.;
  if (dot(CAM, CAM) - b * b < 2.6) { float t = -b - 1.6; for (int i = 0; i < 110; i++){ float h = map(CAM + d * t); if (h < near) { near = h; at = t; } if (h < px * .2 || t > -b + 1.7) break; t += max(h, .0025); } if (t < -b + 1.7) near = 0.;
    float cov = 1. - smoothstep(0., px * 1.1, near - px * .2); if (cov > 0.) { col = mix(col, water(CAM + d * at, d), cov); al = mix(al, 1., cov); body = cov; vec4 le = petal(d, at, px * 7. * .55); col = mix(col, le.rgb, le.a * cov); body *= 1. - seep * (1. - le.a); al = mix(al, min(al, max(body, max(col.r, max(col.g, col.b)))), cov); } }
  // in the air over the spring at night: fireflies (rain and snow are the app's own sky, behind)
  if (uW.w > .02) for (int i = 0; i < 15; i++){
    float h = float(i), v = fract(uT * mix(mix(.10, 1.3, uW.y), .03, uW.w) * (.7 + .6 * hash(h)) + hash(h + 1.)), a = hash(h + 2.) * 6.283 + uT * .15 * (uW.z + uW.w), w = sqrt(hash(h + 3.)) * 1.25; vec3 q = vec3(cos(a) * w, mix(1.5, .30, v), sin(a) * w);
    if (uW.w > .5) q.y = .55 + .75 * hash(h + 4.) + .12 * sin(uT * .7 + h); vec3 o = CAM - q; float t = -dot(o, d); vec3 e = o + d * t; float on = smoothstep(0., .15, v) * smoothstep(1., .85, v), l = length(e);
    float fly = (exp(-l * l * 5200.) * 1.6 + exp(-l * 26.) * .16) * uW.w * pow(.5 + .5 * sin(uT * (1. + hash(h)) + h * 3.), 3.);
    vec3 g = vec3(1.,.82,.30) * fly; float k = clamp(g.r, 0., 1.); col = mix(col + g * (1. - uLight), mix(col, vec3(.55,.72,.70), k * .7), uLight); al = max(al, k); }
  col = max(col, 0.); col = mix(col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14), min(col, 1.), uLight * (1. - al * .55)); col = pow(clamp(col, 0., 1.), vec3(1. / 2.2)); col += (hash(dot(gl_FragCoord.xy, vec2(.0671, .1137))) - .5) / 255.;
  al = max(al, max(col.r, max(col.g, col.b)) * step(.001, body)); float ink = 1. - min(col.r, min(col.g, col.b)), lit = mix(al, mix(ink, body, step(.001, body)), uLight); O = mix(vec4(min(col, vec3(al)), al), vec4(max(col - (1. - lit), 0.), lit), uLight);
}`;

const clamp = (v, a) => Math.max(-a, Math.min(a, v));

export function createOrb(canvas, { weather = 'clear', light = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(), vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['uRes', 'uT', 'uLight', 'uBusy', 'uW', 'uYaw', 'uPong', 'uTilt', 'uPoke', 'uLeaf'].map((k) => [k, gl.getUniformLocation(pr, k)]));

  // ── Motion ──
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const KEYS = ['clear', 'rain', 'snow', 'night'];
  let W = KEYS.map((k) => +(k === weather)), want = [...W], paper = +light, wantPaper = paper;
  let yaw = 0, w = [0, 0], t = 0, hold = null, seen = true, raf = 0, prev = 0, pong = 1.2, tilt = [0, 0], tv = [0, 0], busy = .1, pokes = [], leaf = [.42, .30, .5], lv = [0, 0], lastPoke = -9, still = 0, quality = 1, slow = 0;
  const poke = (x, z) => { pokes = [[x, z, 0], ...pokes].slice(0, 4); };
  const size = () => { const r = canvas.getBoundingClientRect(), a = Math.max(2, Math.round(Math.min(r.width * Math.max(1.5, Math.min(devicePixelRatio || 1, 2)), 1400) * quality)); if (canvas.width !== a) canvas.width = canvas.height = a; };
  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uT, t); gl.uniform1f(u.uLight, paper); gl.uniform4fv(u.uW, W); gl.uniform1f(u.uBusy, busy); gl.uniform1f(u.uYaw, yaw);
    gl.uniform1f(u.uPong, pong); gl.uniform2fv(u.uTilt, tilt); gl.uniform3fv(u.uPoke, [0, 1, 2, 3].flatMap((i) => pokes[i] || [0, 0, 9])); gl.uniform3fv(u.uLeaf, leaf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const advance = (dt) => {
    t += calm.matches ? 0 : dt; const live = calm.matches ? 0 : 1;
    // w = how it is being swung: sideways and towards you. The body leans after it, overshoots and settles.
    w = w.map((v) => v * Math.exp(-dt * (hold ? 7 : 1.6))); yaw += (w[0] * .5 + .16 * live) * dt;
    const pull = [clamp(w[0] * .10, .5) + Math.sin(t * .9) * .035 * live, clamp(w[1] * .10, .5) + Math.sin(t * .7 + 1) * .03 * live];
    tilt = tilt.map((v, i) => { tv[i] += ((pull[i] - v) * 34 - tv[i] * 1.8) * dt; return clamp(v + tv[i] * dt, .42); });
    busy += (Math.min(1, Math.hypot(...tv) * .7 + .12 * live) - busy) * (1 - Math.exp(-dt * 2.5));
    pokes = pokes.map(([x, z, a]) => [x, z, a + dt]).filter((p) => p[2] < 3);
    // The leaf drifts down the slope of the water, round the spring, and is kept off its middle and its edge.
    const lr = Math.hypot(leaf[0], leaf[1]) || 1, out = (lr < .38 ? .5 : 0) - (lr > .52 ? .9 : 0);
    lv = [0, 1].map((i) => (lv[i] + (-tilt[i] * .9 + leaf[i] / lr * out + (i ? leaf[0] : -leaf[1]) / lr * .035 * live) * dt) * Math.exp(-dt * .9));
    leaf = [leaf[0] + lv[0] * dt, leaf[1] + lv[1] * dt, leaf[2] + (.05 * live + w[0] * .12) * dt]; const ln = Math.hypot(leaf[0], leaf[1]); if (ln > .60) { leaf[0] *= .60 / ln; leaf[1] *= .60 / ln; }
    const mix = 1 - Math.exp(-dt * 3.2); W = W.map((v, i) => v + (want[i] - v) * mix); paper += (wantPaper - paper) * (1 - Math.exp(-dt * 9));
    if (!live) { pong = 4; return; }
    pong += dt; if (pong > 3.2) pong = 0;                                       // new water wells up: pong, pong
    if (W[1] > .5 && t - lastPoke > .16) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .75; poke(Math.cos(a) * r, Math.sin(a) * r); lastPoke = t; }
  };
  const frame = (now) => {
    raf = 0; const dt = Math.max(0, Math.min((now - prev) / 1000, .034)); prev = now;
    // Too slow for this device: draw fewer pixels.
    slow += (dt - slow) * .05; if (slow > .027 && quality > .45) { quality *= .82; slow = .016; size(); }
    advance(dt); draw();
    still = calm.matches && !hold && Math.hypot(...w) < .002 && Math.hypot(...tv, ...lv) < .002 && !pokes.length && W.every((v, i) => Math.abs(v - want[i]) < .003) && Math.abs(paper - wantPaper) < .003 ? still + 1 : 0;
    if (seen && !document.hidden && still < 60) raf = requestAnimationFrame(frame);
  };
  const wake = () => { still = 0; if (!raf && seen && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame); } };

  // Pointer place on the pool, as if it lay flat.
  const at = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 2 - 1) * 1.62, ((e.clientY - r.top) / r.height * 2 - .86) * 2.7]; };
  const over = (e) => { const [x, z] = at(e); return Math.hypot(x, z * .8) < 1.45; };
  canvas.addEventListener('pointerdown', (e) => { if (!over(e)) return; const p = at(e); if (Math.hypot(...p) < .85 && !calm.matches) poke(...p); hold = [e.clientX, e.clientY, e.timeStamp]; canvas.setPointerCapture(e.pointerId); canvas.dataset.held = ''; wake(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!hold) { const p = at(e); if (Math.hypot(...p) < .85 && t - lastPoke > .28 && !calm.matches) { poke(...p); lastPoke = t; } return; }
    const dt = Math.max((e.timeStamp - hold[2]) / 1000, .008), k = 2.6 / canvas.clientWidth / dt;
    w = [w[0] * .5 + clamp((e.clientX - hold[0]) * k, 9) * .5, w[1] * .5 + clamp((e.clientY - hold[1]) * k, 9) * .5]; hold = [e.clientX, e.clientY, e.timeStamp]; wake();
  });
  const release = () => { hold = null; delete canvas.dataset.held; wake(); };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); seen = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(() => { size(); still = 0; draw(); wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
  size(); draw(); wake();
  return {
    set(name) { want = KEYS.map((k) => +(k === name)); if (!calm.matches) tv[0] += .5; wake(); },
    theme(isLight) { wantPaper = +isLight; wake(); },
    /** For screenshots and tests: run `seconds` ahead and draw. */
    seek(seconds, spinBy) { if (spinBy) w = spinBy; for (let i = 0; i < seconds * 60; i++) advance(1 / 60); draw(); },
  };
}
