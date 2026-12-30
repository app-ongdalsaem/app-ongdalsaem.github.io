import{Ha as m,Ka as v,Sa as D}from"./c-KTVCGD33.js";import{d as z,l as q,n as c,p as F}from"./c-E6ARVO35.js";import{$ as b,G as _,O as w,R as C,S as g,e as h,g as u,i as L}from"./c-72WN2XO4.js";u();var H=h(L());b();u();b();var O={code:"(function useHeldClockTs1(){const[clock]=this.__closure;return clock.value;})",location:"/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/weather/useHeldClock.ts",sourceMap:'{"version":3,"names":["useHeldClockTs1","clock","__closure","value"],"sources":["/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/weather/useHeldClock.ts"],"mappings":"AAQsB,SAAAA,gBAAA,QAAAC,KAAA,OAAAC,SAAA,QAAAD,KAAA,CAAAE,KAAA,C","ignoreList":[]}'},R={code:"(function useHeldClockTs2(t){const[held,every]=this.__closure;if(t-held.value>=every)held.value=t;})",location:"/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/weather/useHeldClock.ts",sourceMap:'{"version":3,"names":["useHeldClockTs2","t","held","every","__closure","value"],"sources":["/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/weather/useHeldClock.ts"],"mappings":"AAQ0C,QAAC,CAAAA,eAAKA,CAAAC,CAAA,QAAAC,IAAA,CAAAC,KAAA,OAAAC,SAAA,IAAAH,CAAA,CAAAC,IAAA,CAAAG,KAAA,EAAAF,KAAA,CAAAD,IAAA,CAAAG,KAAA,CAAAJ,CAAA,C","ignoreList":[]}'};function S(o,l){let e=w(o.value);return C((function([a,s]){let i=[new globalThis.Error,-2,-27],t=function(){"use no memo";return s.value};return t.__closure=[s],t.__workletHash=0xaffb28a3e73,t.__pluginVersion="0.13.0",t.__initData=a,t.__stackDetails=i,t})([O,o]),(function([a,s,i]){let t=[new globalThis.Error,-3,-27],n=function(d){"use no memo";d-s.value>=i&&(s.value=d)};return n.__closure=[s,i],n.__workletHash=9902724848447,n.__pluginVersion="0.13.0",n.__initData=a,n.__stackDetails=t,n})([R,e,l]),[l]),e}D();var A=h(_()),x=`
uniform float2 size; uniform float t; uniform float fade; uniform float amount; uniform float alpha; uniform float4 color;
float h1(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
float h2(float2 p) { float3 h = fract(p.xyx * 0.1031); h += dot(h, h.yzx + 33.33); return fract((h.x + h.y) * h.z); }
`,I=c.RuntimeEffect.Make(`${x}
uniform float big; uniform float speed; uniform float glint; uniform float4 shade;
half4 main(float2 xy) {
  float v = xy.y / size.y;
  float melt = smoothstep(0.0, 0.04, v) * (1.0 - smoothstep(fade, 1.0, v));
  float a = 0.0;
  for (int i = 0; i < 6; i++) {
    float z = float(i) / 5.0;
    float cell = mix(30.0, 118.0, z * z * 0.6 + z * 0.4);
    float fall = mix(17.0, 50.0, z) * speed;
    // Slow gusts carry everything together, the near flakes further.
    float wind = -0.15 * fall * t - (5.0 + 12.0 * z) * sin(t * 0.21 + z * 2.0);
    float2 q = float2(xy.x - wind + 37.0 * float(i), xy.y);
    float col = floor(q.x / cell);
    float s = h1(col + float(i) * 57.0 + 200.0);
    q.y = q.y - fall * (0.85 + 0.3 * s) * t + s * cell * 7.0;
    float2 id = float2(col, mod(floor(q.y / cell), 512.0)) + float(i) * 19.0 + 100.0;
    float2 f = float2(fract(q.x / cell), fract(q.y / cell));
    float r0 = h2(id); float r1 = h2(id + 7.7); float r2 = h2(id + 15.1);
    if (r2 > amount) continue;
    float rad = mix(1.2, 7.0, z * z) * (0.7 + 0.6 * r1) * big;
    float soft = mix(0.9, 8.5, z * z) * mix(1.0, big, 0.6);
    float room = clamp((rad + soft) / cell, 0.0, 0.3);
    // Side to side, dipping a little at each end like a leaf.
    float w = t * (0.55 + 0.5 * r1) + r0 * 6.283;
    float sway = 0.5 - room;
    float2 c = float2(0.5 + sway * (0.62 * sin(w) + 0.38 * sin(w * 0.43 + r2 * 9.0)), 0.5 + (0.5 - room) * (0.7 * (r0 * 2.0 - 1.0) + 0.3 * cos(w * 2.0)));
    float d = length((f - c) * cell);
    float k = 1.0 - smoothstep(max(0.0, rad - soft), rad + soft, d);
    float shine = mix(1.0, 0.12 + 1.5 * pow(0.5 + 0.5 * sin(t * (1.1 + 1.6 * r1) + r0 * 40.0), 6.0), glint);
    a += (1.0 - a) * k * min(1.0, mix(0.85, 0.66, z) * (0.75 + 0.25 * r1) * shine);
  }
  // A cool, thin edge keeps white flakes visible on a pale sky; gone where the wash turns white.
  float3 c = mix(shade.rgb, color.rgb, max(smoothstep(0.0, 0.42, a), smoothstep(0.12, 0.42, v)));
  a *= melt * alpha;
  return half4(half3(c * a), half(a));
}`),M=c.RuntimeEffect.Make(`${x}
uniform float4 drop; uniform float slant; uniform float burst; uniform float mist;
half4 main(float2 xy) {
  float v = xy.y / size.y;
  float melt = smoothstep(0.0, 0.04, v) * (1.0 - smoothstep(fade, 1.0, v));
  float now = amount * (1.0 - burst * (0.5 + 0.5 * sin(t * 0.55 + xy.x / size.x * 1.5)));
  float a = 0.0;
  for (int i = 0; i < 4; i++) {
    float z = float(i) / 3.0;
    float near = mix(0.45, 1.0, z);
    float len = drop.x * near;
    float wide = mix(9.0, 24.0, z);
    float tall = len * 2.6 + 34.0;
    float x = xy.x - slant * xy.y;
    float col = floor(x / wide);
    float s = h1(col + float(i) * 61.0 + 400.0);
    float y = xy.y - drop.z * mix(0.6, 1.0, z) * (0.88 + 0.24 * s) * t + s * tall * 9.0;
    float2 id = float2(col + 90.0, mod(floor(y / tall), 512.0) + float(i) * 23.0);
    float r0 = h2(id); float r1 = h2(id + 5.3); float r2 = h2(id + 11.7);
    float on = 1.0 - smoothstep(now - 0.06, now + 0.06, r2);
    if (on <= 0.0) continue;
    float l = len * (0.65 + 0.35 * r1);
    float thin = max(0.35, drop.y * near * 0.5);
    float cx = (0.2 + 0.6 * r0) * wide;
    float top = r1 * (tall - l);
    float q = (fract(y / tall) * tall - top) / l;
    if (q < 0.0 || q > 1.0) continue;
    // Across the drop, measured square to its lean; the far ones are a little out of focus.
    float d = abs(fract(x / wide) * wide - cx) / sqrt(1.0 + slant * slant);
    float w = thin * mix(0.55, 1.0, q);
    float k = 1.0 - smoothstep(w * 0.4, w + mix(0.8, 0.5, z), d);
    k *= pow(q, 1.3) * (1.0 - smoothstep(0.96, 1.0, q)) + 0.12 * smoothstep(0.0, 0.4, q) * (1.0 - smoothstep(0.9, 1.0, q));
    a += (1.0 - a) * k * drop.w * mix(0.5, 1.0, z) * on;
  }
  a += (1.0 - a) * mist * smoothstep(0.1, 0.6, v) * (0.8 + 0.2 * sin(xy.x / size.x * 5.0 + t * 0.5));
  a *= melt * alpha;
  return half4(half3(color.rgb * a), half(a));
}`),V=c.RuntimeEffect.Make(`${x}
uniform float4 shade; uniform float slant;
half4 main(float2 xy) {
  float v = xy.y / size.y;
  if (v > 0.9) return half4(0.0);
  float4 o = float4(0.0);
  for (int i = 0; i < 4; i++) {
    float z = float(i) / 3.0;
    float wide = mix(26.0, 60.0, z);
    // Leans like the rain, so a column is a slanted strip.
    float x = xy.x - slant * 0.5 * xy.y;
    float col = floor(x / wide);
    float s = h1(col + float(i) * 41.0 + 300.0);
    float cycle = mix(2.7, 2.0, z) * (0.85 + 0.5 * s);
    float turn = t / cycle + s * 13.0;
    float n = mod(floor(turn), 1024.0);
    float p = fract(turn) / 0.62;
    float2 id = float2(col + 60.0, n + float(i) * 7.0);
    float r0 = h2(id); float r1 = h2(id + 3.3); float r2 = h2(id + 9.1);
    if (p > 1.0 || r2 > amount) continue;
    float rad = mix(2.4, 6.4, z) * (0.8 + 0.4 * r1);
    float ground = 0.42 + 0.34 * r0;
    // Falls for the first 3/4, then two short hops, each lower.
    float y; float squash = 0.0;
    if (p < 0.72) { float q = p / 0.72; y = q * (0.35 + 0.65 * q); }
    else if (p < 0.88) { float q = (p - 0.72) / 0.16; y = 1.0 - 0.05 * 4.0 * q * (1.0 - q); squash = 0.22 * (1.0 - smoothstep(0.0, 0.25, q)); }
    else { float q = (p - 0.88) / 0.12; y = 1.0 - 0.014 * 4.0 * q * (1.0 - q); }
    float cx = (col + 0.5 + (0.5 - (rad + 2.0) / wide) * (r1 * 2.0 - 1.0)) * wide;
    float2 d = float2(x - cx, xy.y - (y * ground * size.y * 1.06 - 0.06 * size.y)) / rad;
    d = float2(d.x / (1.0 + squash), d.y * (1.0 + squash) - squash * 0.8);
    if (dot(d, d) > 9.0) continue;
    float spin = r0 * 6.28 + p * (r1 - 0.5) * 5.0;
    float cs = cos(spin); float sn = sin(spin);
    float2 e = float2(d.x * cs + d.y * sn, d.y * cs - d.x * sn);
    // An uneven lump of ice, not a ball.
    float ang = atan(e.y, e.x);
    float edge = 1.0 + 0.10 * sin(ang * 3.0 + r0 * 9.0) + 0.06 * sin(ang * 5.0 + r1 * 7.0);
    float m = length(e) / edge;
    float blur = mix(0.42, 0.16, z);
    float body = 1.0 - smoothstep(1.0 - blur, 1.0 + blur, m);
    // Lit from the upper left; a milky heart and a bright rim.
    float light = clamp(0.62 - 0.42 * (d.x * 0.6 + d.y * 0.8), 0.0, 1.0);
    float3 ice = mix(shade.rgb, color.rgb, light);
    ice = mix(ice, color.rgb, 0.55 * (1.0 - smoothstep(0.0, 0.55, m)) + 0.25 * smoothstep(0.72, 0.95, m));
    float spark = 1.0 - smoothstep(0.0, 0.34, length(d - float2(-0.36, -0.42)));
    ice = mix(ice, color.rgb, spark);
    // Short streak above it while it is fast.
    float fast = smoothstep(0.25, 0.7, p) * (1.0 - step(0.72, p));
    float tail = fast * 0.22 * (1.0 - smoothstep(0.35, 0.95, abs(d.x))) * smoothstep(-3.0, -0.4, d.y) * (1.0 - step(0.0, d.y));
    float k = max(body * mix(0.6, 0.92, z), tail) * alpha * (1.0 - smoothstep(0.84, 1.0, p));
    k *= smoothstep(0.0, 0.05, v) * (1.0 - 0.45 * smoothstep(0.3, 0.8, v));
    o = float4(ice * k, k) + o * (1.0 - k);
  }
  return half4(half3(o.rgb), half(o.a));
}`),p=o=>Array.from(c.Color(o)),Q={rain:M,snow:I,hail:V};function G(o,l,e,r){let a={size:[e,r],fade:v,amount:o.look.amount,alpha:l,color:p(m.white)};return o.kind==="rain"?{...a,drop:[o.look.len,o.look.thick,o.look.speed,o.look.alpha],slant:o.look.slant,burst:o.look.burst??0,mist:o.look.mist??0}:o.kind==="snow"?{...a,alpha:l*(o.look.alpha??1),big:o.look.big,speed:o.look.speed,glint:o.look.glint??0,shade:p(m.snowShade)}:{...a,shade:p(m.iceShade),slant:o.look.slant}}var N=400,$={code:"(function SkyFallTsx1(){const[fixed,held]=this.__closure;return{...fixed,t:held.value/1000};})",location:"/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/weather/SkyFall.tsx",sourceMap:'{"version":3,"names":["SkyFallTsx1","fixed","held","__closure","t","value"],"sources":["/tmp/claude-0/s/009260003452/scratchpad/appmain/src/components/weather/SkyFall.tsx"],"mappings":"AA+KmC,SAAAA,YAAA,QAAAC,KAAA,CAAAC,IAAA,OAAAC,SAAA,Q,SAAAC,CAAA,CAAAF,IAAO,CAAAG,KAAA,K","ignoreList":[]}'};function Z({fall:o,dim:l,w:e,h:r,clock:a,live:s}){let i=(0,H.useMemo)(()=>G(o,l,e,r),[o,l,e,r]),t=S(a,s?0:N),n=g((function([E,k,y]){let T=[new globalThis.Error,-3,-27],f=function(){"use no memo";return{...k,t:y.value/1e3}};return f.__closure=[k,y],f.__workletHash=8576620991691,f.__pluginVersion="0.13.0",f.__initData=E,f.__stackDetails=T,f})([$,i,t]),[i]);return(0,A.jsx)(F,{style:{position:"absolute",left:0,top:0,width:e,height:r},pointerEvents:"none",children:(0,A.jsx)(z,{children:(0,A.jsx)(q,{source:Q[o.kind],uniforms:n})})})}export{Q as EFFECT,V as HAIL_EFFECT,M as RAIN_EFFECT,I as SNOW_EFFECT,Z as SkyFall,G as fallUniforms};
