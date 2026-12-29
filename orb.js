// A small hollow spring, shaped out of nothing but water: one WebGL2 shader, no libraries. "Ongdal" means small and hollow.
// Water wells up in the middle, a drop hangs over it and rings run to the edge. Drag to swing it; move over it to ripple.
// createOrb(canvas) → { set(weather), theme(light), seek(seconds) } or null.
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 uRes, uTilt; uniform float uT, uLight, uBusy, uYaw, uPong; uniform vec4 uW; uniform vec3 uPoke[4];
// uPong = seconds since new water last welled up. uPoke = where the pool was touched (x, z) and how long ago.
// uW = how much clear, rain, snow, night.
float seep = 0.;                                                            // how much of the page shows through the water at this point
const vec3 CAM = vec3(0., 4.3, 6.3); const float WET = 1.333, ZOOM = 1.62;
float hash(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float fres(float c, float f0){ return f0 + (1. - f0) * pow(clamp(1. - c, 0., 1.), 5.); }
float melt(float a, float b, float k){ float m = max(k - abs(a - b), 0.) / k; return min(a, b) - m * m * k * .25; }
// ── The shape: "ongdal" means small and hollow. A round of water with a hollow pressed into it, and in the hollow the spring. ──
float rise(vec2 q){                                                           // how far the pool stands above the hollow
  float r = length(q), up = exp(-uPong * 1.5) * sin(min(uPong * 5.5, 3.1416)), h = (.05 + .20 * up) * exp(-r * r * 26.);
  float f = r - uPong * .62; h += .062 * sin(f * 21.) * exp(-f * f * 7.) * exp(-uPong * .35) * smoothstep(.05, .35, uPong);
  h += (.0035 + .010 * uBusy) * (sin(q.x * 9. + uT * 1.7 + 2. * q.y) + sin(q.y * 11. - uT * 1.4) + sin((q.x - q.y) * 7. + uT * 1.1));
  for (int i = 0; i < 4; i++){ float t = uPoke[i].z; if (t > 3.) continue; float g = length(q - uPoke[i].xy) - t * .55; h += .022 * sin(g * 34.) * exp(-g * g * 40.) * exp(-t * 1.3) * smoothstep(0., .1, t); }
  return h + dot(q, uTilt) * .55;
}
float map(vec3 p){
  p.xz -= uTilt * (p.y + .6) * .35; float an = atan(p.z, p.x) + uYaw, s = 1. + .050 * sin(an * 2. + .6) + .034 * sin(an * 3. + 2.) + (.008 + .03 * uBusy) * sin(an * 5. - uT * 1.6);
  vec3 q = vec3(p.x / s, p.y, p.z / s), R = vec3(1.36, p.y > 0. ? .60 : .42, 1.36); float k0 = length(q / R), k1 = length(q / (R * R)), body = k0 * (k0 - 1.) / max(k1, .001);
  float hollow = 1.53 - rise(q.xz) - length(q - vec3(0., 1.63, 0.)), d = -melt(-body, -hollow, .11);
  return d * .78;
}
vec3 nrm(vec3 p){ vec2 e = vec2(.004, -.004); return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }

// ── The light on it: a sun coming through leaves. Only how light or dark the water gets is kept; its colours come from dye(). ──
const vec3 SUN = vec3(1.,.90,.58);
float sheen(vec2 q){                                                          // long soft bands of light; the waves bend and draw them out
  q += .35 * sin(q.yx * .9 + vec2(uT * .10, 1. - uT * .08)); float a = .5 + .5 * sin(q.x * 1.5 + q.y * .7 + .6), b = .5 + .5 * sin(q.y * 1.1 - q.x * .5 + 2.); return a * a * a * (.35 + .65 * b);
}
vec3 wood(vec3 d){
  float up = smoothstep(-.2, .95, d.y); vec2 q = d.xz / (max(d.y, 0.) + .42) * 1.5; float gap = pow(max(dot(d, normalize(vec3(-.30,.82,-.48))), 0.), 9.), l = sheen(q + 1.5) * smoothstep(.0, .7, d.y);
  return mix(vec3(.42,.56,.44), vec3(.80,.90,.76), up) + SUN * (l * .14 + gap * .35);
}
float drift(vec3 p){                                                          // wide slow swirls, never an edge
  float s = sin(uYaw), c = cos(uYaw), t = uT * .20; vec3 q = vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x) * .95;
  q += .75 * sin(q.yzx * 1.3 + vec3(t, 1.7 - t, t * .8)); q += .38 * sin(q.zxy * 2.1 + vec3(2. - t * 1.3, t, t * 1.1));
  float k = .5 + .27 * (sin(q.x * 1.15 + .5) + sin(q.z * 1.2 - 1.1)); k = clamp(k, 0., 1.); return mix(k, k * k * (3. - 2. * k), .35);
}
vec3 soak(float k){ return mix(vec3(1.20,.16,.72), vec3(1.45,.24,.30), k); }
vec3 moss(vec3 p){ return mix(vec3(.034,.128,.052), vec3(.020,.096,.082), drift(p)); }
vec3 bubbles(vec3 o, vec3 d, float z){
  vec3 c = vec3(0.);
  for (int i = 0; i < 7; i++){
    float s = float(i), v = fract(uT * (.12 + .12 * hash(s)) + hash(s + 1.)), a = hash(s + 2.) * 6.283 + v * 3., w = (.03 + .16 * hash(s + 3.)) * (.4 + v), k = mix(.008, .020, hash(s + 5.)); vec3 q = vec3(cos(a) * w, mix(-.34, .08, v), sin(a) * w);
    float t = dot(q - o, d); if (t < 0. || t > z) continue; vec3 e = o + d * t - q; float l = length(e) / k; if (l > 1.15) continue;
    c += vec3(.80,1.,.86) * (smoothstep(.45, .95, l) * smoothstep(1.12, .98, l) * .6 + smoothstep(.45, .1, length(e / k - vec3(-.3, .4, .2)))) * smoothstep(1., .9, v);
  }
  return c;
}
vec3 water(vec3 p, vec3 d){
  // small long waves the shape itself is too coarse for, running outward
  vec2 k = p.xz; float ra = length(k) + .001, w1 = cos(ra * 21. - uT * 2.0 + 1.6 * sin(atan(k.y, k.x) * 2. + uT * .2)), w2 = cos(dot(k, vec2(.8,.6)) * 17. + uT * 1.5 + 1.8 * sin(k.y * 3.)), w3 = cos(dot(k, vec2(-.45,.9)) * 26. - uT * 1.9 + 1.5 * sin(k.x * 4.));
  vec3 n = nrm(p); n = normalize(n + (vec3(k.x / ra, 0., k.y / ra) * w1 * .040 + vec3(.8,0.,.6) * w2 * .026 + vec3(-.45,0.,.9) * w3 * .018) * (.6 + 1.6 * uBusy) * smoothstep(-.35, .3, p.y)); float c = max(dot(n, -d), 0.), F = fres(c, .022); vec3 r = refract(d, n, 1. / WET);
  float z = .03; for (int i = 0; i < 30; i++){ float h = -map(p + r * z); if (h < .001) break; z += h * 1.15 + .002; }
  vec3 q = p + r * z, m = nrm(q);
  // depth: clear where it is shallow, deep where it is thick; a soft light gathers on the bottom under the crests
  float low = smoothstep(.1, -.7, m.y), bed = (.10 + 1.5 * sheen(q.xz * 1.5 + n.xz * 1.6 + 3.)) * low;
  vec3 own = (moss(p) + moss(p + r * z * .35) + moss(p + r * z * .7) + moss(q)) * .25;
  // what is seen through it: the page behind, the light it gathers on the ground, and the glint of its own far side
  seep = .72 * exp(-z * z * 1.1) * (1. - min(F * 1.5, .5));
  float rim = pow(1. - c, 2.4), thick = 1. - exp(-z * .8); vec3 e = normalize(d - n * .28 + vec3(m.x, 0., m.z) * .10); e.y = min(e.y, -.12);
  vec3 g = p + e * ((-.46 - p.y) / e.y); float gr = length((g.xz - vec2(.05, .30)) * vec2(1., .8)), pool = exp(-gr * gr * 1.5);
  vec3 behind = vec3(1.) - vec3(.05,.02,.04) * (1. - pool);
  vec3 col = behind * exp(-soak(drift(p + r * z * .5)) * z * .84) + own * (thick * .45 + rim * .30) + SUN * own * bed * .5 + bubbles(p, r, z) * .7;
  col += SUN * mix(vec3(1.), own * 7., .85) * pow(max(dot(reflect(r, -m), normalize(vec3(.30,.55,-.60))), 0.), 14.) * .10;
  col = mix(col, wood(reflect(d, n)), min(F * 1.5 + .02, .30));
  col += SUN * pow(max(dot(reflect(d, n), normalize(vec3(-.35,.80,-.35))), 0.), 90.) * 1.6;                    // the sun itself, on the waves
  col = mix(col, col * vec3(.62,.80,.72), rim * .8);                                                 // on paper the edge is drawn a little darker
  col = mix(col, col * min(col, 1.), .5);
  return col;
}
const vec4 BOX = vec4(0.890, 0.411, 1.770, 1.081); const float LIFT = 0.610, DROP = 0.0947, SPOT = -0.056;   // where the dish stands in the picture; the drop's height and size, and where its shade falls
// ── The colours: white water, teal where it is deep. The same as the app icon. ──
vec3 dye(vec3 col, vec3 p, vec2 at){                                          // at = where on the dish as seen, 0–1 across and down
  float a = min(max(1. - seep, max(col.r, max(col.g, col.b))), 1.); col = max(col, 0.); col = mix(col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14), min(col, 1.), 1. - a * .55);
  float L = dot(pow(clamp(col, 0., 1.), vec3(1. / 2.2)), vec3(.30,.59,.11));
  vec3 body = vec3(.965,.996,1.), ink = vec3(.345,.737,.745), deep = vec3(.180,.620,.651);
  body = mix(body, vec3(.90,.95,.975), uW.y * .8); ink = mix(ink, vec3(.33,.64,.74), uW.y * .7); body = mix(body, vec3(.98,.99,1.), uW.z); ink = mix(ink, vec3(.52,.76,.86), uW.z * .8); deep = mix(deep, vec3(.36,.66,.78), uW.z * .7);
  body = mix(body, vec3(.70,.87,.90), uW.w); ink = mix(ink, vec3(.13,.47,.53), uW.w); deep = mix(deep, vec3(.07,.36,.43), uW.w);
  // depth: shade on the wall of the hollow, the outside turning away towards the foot, a gloss along the lip
  vec2 h = (at - vec2(.487, .315)) / vec2(.385, .285); float r = length(h), sn = h.y / max(r, .001), cs = h.x / max(r, .001), in_ = 1. - smoothstep(.90, 1.02, r);
  float g = in_ * smoothstep(.42, .97, r) * (.55 * clamp(.45 + .55 * sn, 0., 1.) + .40 * max(-cs, 0.) + .12) + (1. - in_) * (.62 * smoothstep(.62, 1.02, at.y + .28 * (at.x - .5)) + .30 * smoothstep(.80, 1., at.x));
  float e = (r - 1.07) / .045, lip = exp(-e * e) * (smoothstep(.55, 1., -.549 * cs + .836 * sn) + .7 * smoothstep(.72, 1., .732 * cs - .682 * sn));
  body = mix(mix(body, ink, min(g * .62, .9)), vec3(1.), min(lip * .93, 1.) * (1. - .55 * uW.w));
  return mix(mix(deep, body, smoothstep(.62, .83, L)), mix(vec3(1.,1.,.99), vec3(.90,.98,1.), uW.w), smoothstep(.88, .99, L));
}
vec4 bead(vec2 q){                                                            // the drop: a bead of clear water; q = place on it, -1 to 1, y down
  float e = length(q), z = sqrt(max(1. - e * e, 0.)), rim = pow(1. - z, 1.5); vec3 c = mix(vec3(1.), mix(vec3(.149,.651,.667), vec3(.06,.42,.50), uW.w), clamp(.10 + .62 * rim + .30 * clamp((-q.y - .1) * .9, 0., 1.) * (1. - rim) + .10 * uW.w, 0., .85));
  vec2 a = (q - vec2(.18, .52)) / vec2(.55, .30), b = (q + vec2(.36, .42)) / vec2(.20, .15); float w = dot(b, b); c = mix(c, vec3(1.), exp(-dot(a, a)) * .75); c *= mix(vec3(1.), vec3(.80,.95,.98), uW.w); return vec4(mix(c, vec3(1.), exp(-w * w)), e);
}
void over(inout vec4 o, vec3 c, float a){ o = o * (1. - a) + vec4(c, 1.) * a; }
void main(){
  vec2 uv = (gl_FragCoord.xy * 2. - uRes) / uRes.y; vec3 f = normalize(vec3(0., .16, 0.) - CAM), s = normalize(cross(f, vec3(0,1,0))), up = cross(s, f), d = normalize(f * length(CAM) / ZOOM + s * uv.x + up * uv.y);
  float px = 2. / uRes.y * ZOOM, fade = smoothstep(1., .45, length(uv * vec2(1., 1.02))); vec4 o = vec4(0.);
  { vec3 p = CAM + d * ((-.46 - CAM.y) / d.y); float r = length((p.xz - vec2(.05, .22)) * vec2(1., .9)), k = exp(-r * r * 1.05) * fade; over(o, mix(vec3(.10,.40,.42), vec3(.384,.698,.659), uLight), k * mix(.34, .50, uLight)); }   // its shade
  float b = dot(CAM, d), near = 1e5, at = 0.;
  if (dot(CAM, CAM) - b * b < 2.6) { float t = -b - 1.6; for (int i = 0; i < 110; i++){ float h = map(CAM + d * t); if (h < near) { near = h; at = t; } if (h < px * .2 || t > -b + 1.7) break; t += max(h, .0025); } if (t < -b + 1.7) near = 0.;
    float cov = 1. - smoothstep(0., px * 1.1, near - px * .2); if (cov > 0.) { vec3 p = CAM + d * at, w = water(p, d); over(o, dye(w, p, vec2(uv.x + BOX.x, BOX.y - uv.y) / BOX.zw), cov); } }
  // the drop: up out of the spring, hanging, and down again
  { float x = (uPong - 1.06) / .94, y = .10 + LIFT * (1. - x * x * x * x), R = DROP * smoothstep(0., .22, uPong - .12) * smoothstep(2.0, 1.94, uPong);
    if (R > .001) { vec3 v = vec3(0., y, 0.) - CAM; vec2 c = vec2(uTilt.x * .06, dot(v, up) / dot(v, f) * length(CAM) / ZOOM), g = (uv - vec2(c.x, SPOT)) / (R * vec2(1.05, .42)); o.rgb = mix(o.rgb, vec3(.118,.549,.573) * o.a * mix(1., .5, uW.w), .36 * exp(-dot(g, g)));
      vec4 k = bead(vec2(uv.x - c.x, c.y - uv.y) / R); over(o, k.rgb, 1. - smoothstep(-px * .7, px * .7, (k.a - 1.) * R)); } }
  // in the air over the spring at night: fireflies (rain and snow are the app's own sky, behind)
  if (uW.w > .02) for (int i = 0; i < 15; i++){
    float h = float(i), v = fract(uT * .03 * (.7 + .6 * hash(h)) + hash(h + 1.)), a = hash(h + 2.) * 6.283 + uT * .15, w = sqrt(hash(h + 3.)) * 1.25; vec3 q = vec3(cos(a) * w, .55 + .75 * hash(h + 4.) + .12 * sin(uT * .7 + h), sin(a) * w), g = CAM - q; float t = -dot(g, d), l = length(g + d * t);
    float fly = (exp(-l * l * 5200.) * 1.6 + exp(-l * 26.) * .16) * uW.w * pow(.5 + .5 * sin(uT * (1. + hash(h)) + h * 3.), 3.) * smoothstep(0., .15, v) * smoothstep(1., .85, v); vec3 c = vec3(1.,.90,.55) * min(fly, 1.); o = vec4(o.rgb + c * (1. - o.rgb), max(o.a, c.r)); }
  o.rgb += (hash(dot(gl_FragCoord.xy, vec2(.0671, .1137))) - .5) / 255. * o.a; O = vec4(min(o.rgb, vec3(o.a)), o.a);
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
  const u = Object.fromEntries(['uRes', 'uT', 'uLight', 'uBusy', 'uW', 'uYaw', 'uPong', 'uTilt', 'uPoke'].map((k) => [k, gl.getUniformLocation(pr, k)]));

  // ── Motion ──
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const KEYS = ['clear', 'rain', 'snow', 'night'];
  let W = KEYS.map((k) => +(k === weather)), want = [...W], paper = +light, wantPaper = paper;
  let yaw = 0, w = [0, 0], t = 0, hold = null, seen = true, raf = 0, prev = 0, pong = 1.2, tilt = [0, 0], tv = [0, 0], busy = .1, pokes = [], lastPoke = -9, still = 0, quality = 1, slow = 0;
  const poke = (x, z) => { pokes = [[x, z, 0], ...pokes].slice(0, 4); };
  const size = () => { const r = canvas.getBoundingClientRect(), a = Math.max(2, Math.round(Math.min(r.width * Math.max(1.5, Math.min(devicePixelRatio || 1, 2)), 1400) * quality)); if (canvas.width !== a) canvas.width = canvas.height = a; };
  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uT, t); gl.uniform1f(u.uLight, paper); gl.uniform4fv(u.uW, W); gl.uniform1f(u.uBusy, busy); gl.uniform1f(u.uYaw, yaw);
    gl.uniform1f(u.uPong, pong); gl.uniform2fv(u.uTilt, tilt); gl.uniform3fv(u.uPoke, [0, 1, 2, 3].flatMap((i) => pokes[i] || [0, 0, 9]));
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
    const mix = 1 - Math.exp(-dt * 3.2); W = W.map((v, i) => v + (want[i] - v) * mix); paper += (wantPaper - paper) * (1 - Math.exp(-dt * 9));
    if (!live) { pong = .4; return; }
    if (pong < 2 && pong + dt >= 2) poke(0, 0);                                 // the drop falls back in
    pong += dt; if (pong > 3.2) pong = 0;                                       // new water wells up: pong, pong
    if (W[1] > .5 && t - lastPoke > .16) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .75; poke(Math.cos(a) * r, Math.sin(a) * r); lastPoke = t; }
  };
  const frame = (now) => {
    raf = 0; const dt = Math.max(0, Math.min((now - prev) / 1000, .034)); prev = now;
    // Too slow for this device: draw fewer pixels.
    slow += (dt - slow) * .05; if (slow > .027 && quality > .45) { quality *= .82; slow = .016; size(); }
    advance(dt); draw();
    still = calm.matches && !hold && Math.hypot(...w) < .002 && Math.hypot(...tv) < .002 && !pokes.length && W.every((v, i) => Math.abs(v - want[i]) < .003) && Math.abs(paper - wantPaper) < .003 ? still + 1 : 0;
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
