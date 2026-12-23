import{createStage as ae,T as r,GLSL as n,MODE as oe,texFrom as T,col as re}from"./stage.js";import{WORLD as O,createWorlds as ie}from"./worlds.js";const L={open:["#101a4a","#ff7a3d","#0a0618","#ffd9bd","#1f6f8f","#f0b56a","#ff8a3c"],approach:["#0a4152","#6fe3ff","#03141d","#d8f7ff","#e8743a","#bfe3ee","#ffb84a"],overview:["#4a350f","#ffce5c","#0d0903","#fff0cf","#c2412b","#e9c38a","#5fe3c8"],firmware:["#053b3a","#1fd1a5","#020f10","#b9fff0","#0b6e58","#ffcf7d","#ffa52e"],field:["#7a2c12","#ffb03a","#1c0807","#d6f3ff","#e23d1f","#d9c3a5","#35d3ff"],cities:["#0f1a66","#ff6f91","#070724","#6fd0ff","#1fb5a7","#ffd08a","#ffc46b"],vision:["#35106b","#ff4fa0","#0e0420","#e6d2ff","#f1e6d0","#c9b8e8","#ff3b30"],sport:["#064a3c","#8fd43a","#02140f","#e9ffd2","#d2783a","#eadfb8","#d8ff3e"],language:["#6b1022","#ff6a4d","#1a040c","#ffd2c7","#2a4bd1","#ffc9a0","#ffb52e"],play:["#4a1268","#ff77b7","#14041f","#ffe0f0","#ff7b1c","#ffc2dc","#ffe14a"],write:["#0b4a94","#9bdcff","#041430","#dff4ff","#ff7d4a","#cfe6ff","#ffd36b"]},k=`
uniform vec3 uCA[7]; uniform vec3 uCB[7]; uniform float uMix;
vec3 enc(vec3 c){ c = max(c, vec3(0.0)); return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 dec(vec3 c){ return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.03); }
float broad(float ro, vec3 n){ vec3 a = dFdx(n), b = dFdy(n); return sqrt(ro * ro + min(0.6 * (dot(a, a) + dot(b, b)), 0.16)); }
vec3 pal(int i, float m){ vec3 a = i == 0 ? uCA[0] : i == 1 ? uCA[1] : i == 2 ? uCA[2] : i == 3 ? uCA[3] : i == 4 ? uCA[4] : i == 5 ? uCA[5] : uCA[6];
vec3 b = i == 0 ? uCB[0] : i == 1 ? uCB[1] : i == 2 ? uCB[2] : i == 3 ? uCB[3] : i == 4 ? uCB[4] : i == 5 ? uCB[5] : uCB[6]; return mix(a, b, m); }
float sbox(vec3 d, vec3 n, vec3 u, vec2 h, float e){ float t = dot(d, n); if (t < 0.02) return 0.0; vec2 q = abs(vec2(dot(d, u), dot(d, cross(n, u))) / t); vec2 k = 1.0 - smoothstep(h - e, h + e, q); return k.x * k.y * smoothstep(0.02, 0.35, t); }
vec3 studio(vec3 d, float ro){
float e = 0.035 + ro * 0.75, k = 1.0 / (1.0 + ro * 2.2);
vec3 top = pal(0, uMix), glow = pal(1, uMix), flo = pal(2, uMix);
vec3 c = mix(flo * 0.5, top * 1.05, smoothstep(-0.75, 0.75, d.y)) + glow * 0.34 * exp(-pow((d.y + 0.08) / (0.3 + ro * 0.4), 2.0));
c += vec3(1.0, 0.96, 0.9) * 6.5 * k * sbox(d, normalize(vec3(-0.6, 0.72, 0.52)), normalize(vec3(0.76, 0.6, 0.04)), vec2(0.5, 0.26), e);
c += vec3(0.92, 0.97, 1.0) * 5.0 * k * sbox(d, normalize(vec3(0.95, 0.12, 0.3)), normalize(vec3(-0.3, 0.0, 0.95)), vec2(0.09, 0.8), e * 0.6);
c += glow * 6.0 * k * sbox(d, normalize(vec3(-0.94, 0.05, -0.32)), normalize(vec3(0.32, 0.0, -0.94)), vec2(0.13, 0.95), e * 0.7);
c += vec3(1.0) * 1.7 * k * sbox(d, normalize(vec3(0.1, 1.0, -0.15)), vec3(1.0, 0.0, 0.0), vec2(0.95, 0.3), e);
return c;
}`,ue=n.lib+n.motion+`
uniform mat4 uG[4]; uniform mat4 uSun; uniform float uSunPass; attribute vec3 aPart;
varying vec3 vO, vN, vW; varying vec3 vP; varying vec4 vS; varying float vZ;
void main(){ float g = aPart.y; mat4 m = g < 0.5 ? uG[0] : g < 1.5 ? uG[1] : g < 2.5 ? uG[2] : uG[3];
vec4 w = m * vec4(position, 1.0); vO = position; vW = w.xyz; vN = normalize(mat3(m) * normal); vP = aPart; vS = uSun * (w + vec4(vN * (uSunPass > 0.5 ? 0.0 : 0.016), 0.0));
vec4 v = uVw * w; vZ = -v.z; gl_Position = uSunPass > 0.5 ? vS : uPj * v; }`,B=`
uniform float uSide, uIn;
float front(vec3 o){ return uIn < 0.5 ? 1.0 : uSide < 0.5 ? tLeave(o) - uT : uT - tLand(o); }`,q="varying vec3 vO, vN, vW; varying vec3 vP; varying vec4 vS; varying float vZ;",ce=n.lib+n.motion+k+q+B+`
uniform sampler2D tSun; uniform float uHl;
float sun(){ vec3 s = vS.xyz / vS.w * 0.5 + 0.5; if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0) return 1.0; float a = 0.0; for (int i = 0; i < 9; i++){ vec2 o = vec2(float(i - 3 * (i / 3)) - 1.0, float(i / 3) - 1.0) * 1.6 / 1024.0; float z = texture2D(tSun, s.xy + o).r; a += s.z - 0.006 > z ? 0.0 : 1.0; } return a / 9.0; }
void main(){
float f = front(vO); if (f < 0.0) discard;
int m = int(vP.x + 0.5); float side = uSide; vec3 N = normalize(vN), Vd = normalize(uEy - vW); if (dot(N, Vd) < 0.0) N = -N;
vec3 light = pal(6, side), alb = vec3(0.02, 0.021, 0.024), emi = vec3(0.0); float me = 0.0, ro = 0.34;
if (m == 2) { alb = pal(5, side); me = 1.0; ro = 0.16; }
if (m == 4) { alb = vec3(0.86, 0.84, 0.8); ro = 0.5; }
if (m == 5) { alb = pal(4, side); ro = 0.14; }
if (m == 6) {
alb = mix(pal(0, side), vec3(0.02), 0.7); ro = 0.1; vec3 a = abs(vN);
float u = length(vO.xz) < 9.0 ? (a.x > a.z ? vO.z : vO.x) : 0.0; vec2 c = vec2(u, vO.y) * vec2(24.0, 27.0), i = floor(c), q = abs(fract(c) - 0.5);
float lit = step(0.5, h21(i + floor(vO.xz * 2.4) * 13.0)) * (0.55 + 0.45 * sin(uTime * 0.6 + h21(i) * 40.0)); emi = light * lit * fall(0.36, 0.28, q.x) * fall(0.34, 0.24, q.y) * step(a.y, 0.4) * 1.7;
}
if (m == 3) { float w = fract(vP.z * 0.62 - uTime * 0.42); alb = light * 0.3; emi = light * (0.95 + 2.6 * pow(w, 9.0) + 1.4 * fall(0.12, 0.0, w)); ro = 0.3; }
ro = broad(ro, vN); float nv = sat(dot(N, Vd)), fr = pow(1.0 - nv, 5.0), sh = sun(); vec3 F0 = mix(vec3(0.045), alb, me), F = F0 + (1.0 - F0) * fr * (1.0 - ro * 0.6);
vec3 L = normalize(vec3(-0.6, 0.72, 0.52)); float ao = 0.62 + 0.38 * sh;
vec3 dif = alb * (1.0 - me) * (studio(N, 1.6) * 0.62 * ao + vec3(1.0, 0.95, 0.88) * 1.5 * sat(dot(N, L)) * sh);
vec3 c = dif + studio(reflect(-Vd, N), ro) * F * mix(0.55, 1.0, sh) + emi;
if (uIn > 0.5) c += pal(6, side) * 5.0 * fall(0.022, 0.0, f) * smoothstep(0.0, 0.004, f);
gl_FragColor = vec4(enc(c), 1.0);
}`,ne=n.lib+n.motion+q+B+"void main(){ if (front(vO) < 0.0) discard; gl_FragColor = vec4(normalize(vN), vZ); }",le=n.lib+n.motion+q+B+"void main(){ if (front(vO) < 0.0) discard; gl_FragColor = vec4(gl_FragCoord.z, 0.0, 0.0, 1.0); }",ve=n.lib+n.motion+k+q+B+`
uniform sampler2D tScene, tBack; uniform vec2 uRes;
void main(){
float f = front(vO); if (f < 0.0) discard;
vec2 uv = gl_FragCoord.xy / uRes; vec3 N = normalize(vN), Vd = normalize(uEy - vW); if (dot(N, Vd) < 0.0) N = -N;
float nv = sat(dot(N, Vd)), fr = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
vec3 t1 = refract(-Vd, N, 1.0 / 1.47); vec4 b = texture2D(tBack, uv + t1.xy * vec2(uRes.y / uRes.x, 1.0) * 0.02);
float th = clamp(b.w - vZ, 0.02, 1.6); vec3 Nb = length(b.xyz) > 0.1 ? normalize(b.xyz) : -N; if (dot(Nb, t1) > 0.0) Nb = -Nb;
vec3 sc = vec3(0.0), ev = vec3(0.0); vec2 asp = vec2(uRes.y / uRes.x, 1.0);
for (int i = 0; i < 3; i++){ float n = 1.43 + 0.035 * float(i); vec3 t = refract(t1, Nb, n); if (dot(t, t) < 0.01) t = reflect(t1, Nb);
vec3 mk = i == 0 ? vec3(1, 0, 0) : i == 1 ? vec3(0, 1, 0) : vec3(0, 0, 1); sc += mk * dec(texture2D(tScene, uv + (t.xy + Vd.xy) * asp * (0.035 + 0.075 * th)).rgb); ev += mk * studio(t, 0.12); }
vec3 tint = pal(3, uSide), bend = vec3(smoothstep(0.35, 1.0, 1.0 - nv));
vec3 c = mix(sc, ev * 0.62, 0.2 + 0.45 * bend) * exp(-(1.0 - tint) * (0.25 + th * 1.5)) ;
c = c * (1.0 - fr) + studio(reflect(-Vd, N), 0.0) * (fr * 1.15 + 0.03);
c += (pal(1, uMix) * 0.10 + tint * 0.16) * pow(1.0 - nv, 2.0) + tint * 0.018;
if (uIn > 0.5) c += pal(6, uSide) * 5.0 * fall(0.022, 0.0, f) * smoothstep(0.0, 0.004, f);
gl_FragColor = vec4(enc(c), 1.0);
}`,se=n.lib+n.motion+n.marks+`
varying vec3 vW; varying float vFly, vM; varying vec2 vMat; varying float vR;
void main(){
vec4 r = rnd(iId); float t0 = tLeave(iA), t1 = tLand(iB), s, s2;
mat4 ma = pick(uA, iAp.y), mb = pick(uB, iBp.y); vec3 a = (ma * vec4(iA, 1.0)).xyz, b = (mb * vec4(iB, 1.0)).xyz, an = normalize(mat3(ma) * iAn), bn = normalize(mat3(mb) * iBn);
vec3 c = fly(uT, t0, t1, r, a, an, b, bn, s), v = c - fly(uT - 0.008, t0, t1, r, a, an, b, bn, s2); float on = there(uT, t0, t1, s), big = pow(r.w, 5.0);
if (uSide > 0.5) on *= 1.0 - fall(0.96, 0.7, s) * step(0.5, h11(iId * 0.77 + 1.9)); float sz = (0.020 + 0.018 * r.y + 0.085 * big) * (uSide > 0.5 ? mix(1.5, 1.0, smoothstep(0.6, 0.95, s)) : 0.8) * uHeroS * on;
vec3 n = uSide < 0.5 ? an : bn, u = normalize(cross(n, vec3(0.31, 0.87, 0.38))), w = cross(n, u); mat3 B = mat3(u, w, n);
float tw = sin(s * PI) * (2.2 + 5.0 * r.z) * (r.x > 0.5 ? 1.0 : -1.0); vec3 l = position * vec3(1.0, 0.7 + 1.1 * r.x, 1.0);
l.xy = rot(r.z * TAU + tw) * l.xy; l.yz = rot(tw * 0.8) * l.yz; vec3 p = B * l * sz; float sp = length(v);
p -= v / max(sp, 1e-5) * min(sp * 1.5, 0.11 * uHeroS) * sat(-dot(normalize(p + 1e-6), v / max(sp, 1e-5)));
vW = c + p; vFly = s; vM = uSide; vMat = vec2(iAp.x, iBp.x); vR = r.y; gl_Position = uPj * uVw * vec4(vW, 1.0);
}`,fe=n.lib+k+`
uniform sampler2D tScene; uniform vec2 uRes; uniform vec4 uClip; varying vec3 vW; varying float vFly, vM; varying vec2 vMat; varying float vR;
vec3 kind(float m, float s){ return m < 0.5 ? pal(3, s) : m < 1.5 ? vec3(0.05, 0.055, 0.07) : m < 2.5 ? pal(5, s) : m < 3.5 ? pal(6, s) : m < 4.5 ? vec3(0.9) : m < 5.5 ? pal(4, s) : pal(0, s); }
void main(){
if (dot(vec4(vW, 1.0), uClip) < 0.0) discard; vec3 N = normalize(cross(dFdx(vW), dFdy(vW))), Vd = normalize(uEy - vW); if (dot(N, Vd) < 0.0) N = -N;
float m = vM < 0.5 ? vMat.x : vMat.y, s = vM; vec3 k = mix(kind(vMat.x, 0.0), kind(vMat.y, 1.0), vM); float solid = (m > 0.5 && m < 2.9) ? 1.0 : 0.0, fr = 0.05 + 0.95 * pow(1.0 - sat(dot(N, Vd)), 4.0);
vec3 rf = studio(reflect(-Vd, N), 0.05), th = dec(texture2D(tScene, gl_FragCoord.xy / uRes + N.xy * vec2(uRes.y / uRes.x, 1.0) * 0.05).rgb);
vec3 c = mix(th * mix(vec3(1.0), k, 0.75) + studio(refract(-Vd, N, 0.68), 0.2) * k * 0.3 + rf * fr, rf * k, solid * 0.75) + k * 0.05;
if (abs(m - 3.0) < 0.4) c += k * (0.35 + 1.5 * step(0.72, vR)); gl_FragColor = vec4(enc(c), 1.0);
}`,j=`
uniform vec2 uAt; uniform vec4 uLook;
vec3 sky(vec2 vUv){
float asp = uCss.x / uCss.y; vec2 p = (vUv - 0.5) * vec2(asp, 1.0) * uLook.z, q = p - uAt * vec2(asp, 1.0) * 0.5 * uLook.z; vUv.y = 0.5 + (p.y + uLook.y / 0.454) * mix(1.0, 0.42, uLook.w); p.x -= uLook.x / 0.454;
vec3 top = pal(0, uMix), glow = pal(1, uMix), flo = pal(2, uMix);
float y = vUv.y + 0.03 * sin(p.x * 1.6 + uTime * 0.12); vec3 c = mix(flo, top * 0.55, smoothstep(0.02, 1.05, y));
float g = exp(-dot(q * vec2(0.92, 1.25), q * vec2(0.92, 1.25)) * 4.2), h = exp(-pow((q.y + 0.27 + 0.05 * q.x * q.x) / 0.13, 2.0)) * exp(-q.x * q.x * 1.1);
c += glow * (g * g * 0.27 + h * 0.10) + top * g * 0.62; c += glow * 0.05 * vn(p * 2.2 + uTime * 0.05) * g; c *= 1.0 - 0.45 * fall(0.15, -0.55, p.x / asp * 2.0 + p.y * 0.9);
return c;
}`,Z=k+"uniform vec2 uCss; uniform float uTime;"+j+"void main(){ gl_FragColor = vec4(enc(sky(vUv)), 1.0); }",me=n.lib+"uniform float uT, uTime, uSide, uIn, uCalm; uniform vec2 uNearR, uFarR; uniform vec4 uClip;"+k+j.replace("uniform vec2 uAt;","uniform vec2 uAt, uCss, uRes;")+O.ground+O.hush+`
varying vec3 vO, vN, vW, vP; varying vec4 vS; varying float vZ; varying vec4 vE; uniform sampler2D tSun;
float sun(){ vec3 s = vS.xyz / vS.w * 0.5 + 0.5; if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0) return 1.0; float a = 0.0; for (int i = 0; i < 9; i++){ vec2 o = vec2(float(i - 3 * (i / 3)) - 1.0, float(i / 3) - 1.0) * 5.0 / 1024.0; a += s.z - 0.008 > texture2D(tSun, s.xy + o).r ? 0.0 : 1.0; } return a / 9.0; }
void main(){
if (dot(vec4(vW, 1.0), uClip) < 0.0) discard; vec2 uv = gl_FragCoord.xy / uRes, px = vec2(uv.x, 1.0 - uv.y) * uCss; vec3 bg = sky(uv), light = pal(6, uSide), glow = pal(1, uSide); int m = int(vP.x + 0.5);
float far = smoothstep(uFarR.x, uFarR.y, vZ), near = smoothstep(uNearR.x, uNearR.y, vZ); if (near < 0.06) discard; float q = mix(0.05, 1.0, hush(px)), sh = sun(); if (uQuiet[6].z > 1.0) q *= mix(0.12, 1.0, smoothstep(-26.0, 10.0, boxed(px, uQuiet[6]))); q = mix(1.35, q, uCalm);
if (m == 7) {
float ab = above(vW.y); if (ab <= 0.0) discard; vec3 g = groundInk(vG, uTime); float k = groundWhole(vG) * ab, e = uIn > 0.5 ? k * (1.0 - k) * 4.0 : 0.0; k *= (1.0 - far) * q * near; vec3 N = normalize(vN), Vd = normalize(uEy - vW); float fr = pow(1.0 - sat(abs(dot(N, Vd))), 4.0);
q = min(q, 1.0) * mix(1.7, 1.0, uCalm); vec3 c = bg * mix(1.0, 0.45, (1.0 - sh) * min(k, 1.0)) + (glow * 0.16 + light * 0.05) * g.z * k * 0.30 + mix(glow, light, 0.35) * g.x * k * 0.20 + light * g.y * k * 0.85 + studio(reflect(-Vd, N), 0.5) * fr * 0.10 * k + light * e * (0.05 + g.x * 0.8) * q * (1.0 - far);
gl_FragColor = vec4(enc(c), 1.0); return; }
vec3 N = normalize(vN), Vd = normalize(uEy - vW); if (dot(N, Vd) < 0.0) N = -N; vec3 alb = vec3(0.03, 0.031, 0.036), emi = vec3(0.0); float me = 0.0, ro = 0.4;
if (m == 2) { alb = pal(5, uSide); me = 1.0; ro = 0.28; } if (m == 4) { alb = vec3(0.80, 0.78, 0.75); ro = 0.6; } if (m == 5) { alb = pal(4, uSide); ro = 0.24; } if (m == 8) { alb = mix(pal(0, uSide), glow, 0.22) * 0.55; ro = 0.36; }
if (m == 3) { emi = light * (1.0 + 5.0 * vE.y); alb = light * 0.3; }
if (m == 6) { alb = mix(pal(0, uSide), vec3(0.02), 0.6); ro = 0.16; vec3 a = abs(vN); vec2 c = vec2(a.x > a.z ? vO.z : vO.x, vO.y) * vec2(13.0, 11.0), i = floor(c), h = abs(fract(c) - 0.5); float f = max(fwidth(c.x), fwidth(c.y)), lit = step(0.56, h21(i + floor(vO.xz * 0.3) * 13.0)) * (0.6 + 0.4 * sin(uTime * 0.5 + h21(i) * 40.0));
emi = light * mix(lit * fall(0.38, 0.28, h.x) * fall(0.36, 0.24, h.y) * 1.5, 0.22, smoothstep(0.14, 0.42, f)) * step(a.y, 0.5); }
ro = broad(ro, vN); float fr = pow(1.0 - sat(dot(N, Vd)), 5.0); vec3 F0 = mix(vec3(0.045), alb, me), F = F0 + (1.0 - F0) * fr * (1.0 - ro * 0.6), L = normalize(vec3(-0.6, 0.72, 0.52));
vec3 c = alb * (1.0 - me) * (studio(N, 1.6) * 0.5 + vec3(1.0, 0.95, 0.88) * 0.85 * sat(dot(N, L)) * sh) + studio(reflect(-Vd, N), ro) * F * 0.7 + emi * 0.8;
if (m == 8) c += light * pow(vE.y, 2.0) * 0.10; c += light * 3.0 * vE.x * (1.0 - vE.x) * step(0.5, uIn);
gl_FragColor = vec4(enc(mix(bg, min(c * mix(0.95, 0.62, uCalm), vec3(2.4)), min(1.0, (1.0 - far) * q * near * 0.92))), 1.0);
}`,de=k+`
uniform sampler2D tMain, tBlur, tBloom, tA, tB; uniform vec2 uCss, uTo, uRes; uniform float uSa, uSb, uPa, uPb, uTime, uPx, uSpeed, uShade, uHead; uniform vec4 uLens[5]; uniform vec3 uLensR[5]; uniform float uKeep, uDock; uniform vec4 uDrop, uDropE;`+n.words+`
float pane(vec2 p, out float e, out vec2 n){ const float S = 214.0; vec2 q = vec2(p.x + p.y * 0.57735 + 31.0, p.y * 1.1547) / S, i = floor(q), f = fract(q); float up = step(1.0, f.x + f.y); vec3 b = up > 0.5 ? vec3(1.0 - f, f.x + f.y - 1.0) : vec3(f, 1.0 - f.x - f.y); e = min(b.x, min(b.y, b.z)) * S * 0.866; float h = h21(i * 2.0 + up * 7.0 + 0.5), a = h11(h * 91.0) * TAU; n = vec2(cos(a), sin(a)); return h; }
vec4 tx(sampler2D t, vec2 px){ vec2 u = px / uCss; return u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0 ? vec4(0.0) : texture2D(t, vec2(u.x, 1.0 - u.y)); }
vec4 hung(sampler2D t, int side, float seen, float act, inout vec2 tilt, inout float line, inout float glint){
vec4 o = vec4(0.0); for (int j = 3; j >= 0; j--){ float lam, e; vec2 n, u = hang(side, vUv, deep(j, side), lam); if (lam < 0.12) continue; vec2 px = u * uCss; vec2 far = abs(u - 0.5); if (max(far.x, far.y) > 0.75) continue; float h = pane(px, e, n); if (int(floor(h * 4.0)) != j) continue;
float near = smoothstep(0.15, 1.1, lam), m = deep(j, side) / lam, k = act * near * fall(0.75, 0.5, max(far.x, far.y)); tilt = mix(tilt, n, k); line = line * (1.0 - k * 0.5) + k * fall(1.7, 0.3, e * m) * (0.35 + 0.65 * h11(h * 37.0)); glint += k * pow(sat(0.5 + 0.5 * dot(n, vec2(-0.6, 0.8))), 9.0);
vec4 c = tx(t, px) * near * seen; o = c + o * (1.0 - c.a); }
return o; }
float sdr(vec2 p, vec2 h, float r){ vec2 q = abs(p) - h + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
float wet(vec2 p){ float u = (p.x - uDropE.x) * uDropE.y, a = u + 7.0, b = length(vec2((u - uDrop.x) / (1.0 + uDropE.z), (p.y - uDrop.y) * (1.0 + uDropE.z))) - uDrop.z, h = max(uDrop.w - abs(a - b), 0.0) / max(uDrop.w, 0.001); return min(a, b) - h * h * uDrop.w * 0.25; }
vec3 film(vec3 x){ x *= 0.92; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 look(vec2 px){ vec2 u = vec2(px.x / uCss.x, 1.0 - px.y / uCss.y); return dec(texture2D(tMain, u).rgb) + texture2D(tBloom, u).rgb * 0.55; }
vec3 crisp(vec2 px){ vec2 u = vec2(px.x / uCss.x, 1.0 - px.y / uCss.y), e = 1.0 / uRes; vec3 m = texture2D(tMain, u).rgb, a = texture2D(tMain, u + vec2(e.x, 0.0)).rgb, b = texture2D(tMain, u - vec2(e.x, 0.0)).rgb, c = texture2D(tMain, u + vec2(0.0, e.y)).rgb, d = texture2D(tMain, u - vec2(0.0, e.y)).rgb;
vec3 lo = min(m, min(min(a, b), min(c, d))), hi = max(m, max(max(a, b), max(c, d))); return dec(clamp(m + (m * 4.0 - a - b - c - d) * 0.22, lo, hi)) + texture2D(tBloom, u).rgb * 0.55; }
vec3 rush(vec2 px){ if (uSpeed < 0.5) return crisp(px); if (uSpeed < 6.0) return look(px); vec2 to = vec2(uTo.x * 0.5 + 0.5, 0.5 - uTo.y * 0.5) * uCss; float k = min(0.06, max(0.0, uSpeed - 6.0) * 0.0007), j = h21(gl_FragCoord.xy + fract(uTime)) ; vec3 c = vec3(0.0); for (int i = 0; i < 7; i++) c += look(px + (to - px) * k * (float(i) + j) / 7.0); return c / 7.0; }
void main(){
vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uCss, sp = px; vec4 text = vec4(0.0); float line = 0.0, gl = 0.0; vec2 tilt = vec2(0.0);
if (uPa > 0.0) text = hung(tA, 0, uSa, uPa, tilt, line, gl); if (uPb > 0.0) { vec4 tb = hung(tB, 1, uSb, uPb, tilt, line, gl); text = tb + text * (1.0 - tb.a); }
vec3 c; vec2 q0 = vec2(0.0); float inside = 0.0, clear = 0.0, rimL = 0.0, shade = 0.0; vec2 nrm = vec2(0.0); float sd = 1e5;
for (int i = 0; i < 5; i++){ if (uLens[i].z < 1.0) continue; vec2 q = px - uLens[i].xy; float s = sdr(q, uLens[i].zw, uLensR[i].x); shade = max(shade, uLensR[i].y * exp(-max(sdr(q - vec2(0.0, 12.0), uLens[i].zw, uLensR[i].x), 0.0) / 22.0) * step(0.0, s)); if (s < sd){ sd = s; vec2 h = vec2(1.0, 0.0); nrm = normalize(vec2(sdr(q + h.xy, uLens[i].zw, uLensR[i].x) - sdr(q - h.xy, uLens[i].zw, uLensR[i].x), sdr(q + h.yx, uLens[i].zw, uLensR[i].x) - sdr(q - h.yx, uLens[i].zw, uLensR[i].x)) + 1e-5); inside = uLensR[i].y; clear = uLensR[i].z; q0 = q / uLens[i].zw; } }
if (uDropE.w > 0.0) { float s = wet(px); shade = max(shade, uDropE.w * 0.9 * exp(-max(wet(px - vec2(0.0, 10.0)), 0.0) / 20.0) * step(0.0, s)); if (s < 0.0) { sd = s; vec2 h = vec2(1.0, 0.0); nrm = normalize(vec2(wet(px + h.xy) - wet(px - h.xy), wet(px + h.yx) - wet(px - h.yx)) + 1e-5); inside = uDropE.w; clear = 1.0; q0 = (px - vec2(uDropE.x + uDropE.y * uDrop.x, uDrop.y)) / uDrop.z; } }
sp += tilt * 9.0;
if (sd < 0.0 && inside > 0.0) {
float e = -sd, b = pow(1.0 - sat(e / 30.0), 2.2); vec2 o = px + tilt * 9.0 - nrm * b * 46.0;
vec2 u = vec2(o.x / uCss.x, 1.0 - o.y / uCss.y); vec3 fr = texture2D(tBlur, u).rgb; vec3 shp = vec3(look(o + nrm * b * 5.0).r, look(o).g, look(o - nrm * b * 5.0).b);
c = mix(shp, fr * 1.02, mix(mix(0.86, 0.5, clear), 0.12, b)); c = mix(c, c * 0.22 + pal(2, uMix) * 0.14, mix(0.86, 0.34, clear) * inside * (1.0 - b * 0.7)); c += pal(1, uMix) * mix(0.035, 0.055 + 0.05 * sat(e / 60.0) * sat(0.5 - q0.y), clear);
float li = dot(nrm, normalize(vec2(-0.45, -0.9))); rimL = fall(1.5, 0.0, abs(sd + 0.9)) * (0.07 + 0.62 * pow(abs(li), 4.0)) + fall(18.0, 0.0, e) * 0.09 * sat(li);
rimL *= 1.0 + clear * 0.55; c = mix(look(sp), c, inside) + rimL * inside * vec3(1.0, 0.98, 0.95);
} else c = rush(sp);
c *= 1.0 - shade * 0.38;
c += (pal(1, uMix) * 0.6 + 0.4) * line * 0.24 + (pal(1, uMix) + 0.5) * gl * 0.05;
vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.55;
c = pow(film(c), vec3(1.0 / 2.2)); c += (h21(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.018;
{ float top, low; vec2 f = vec2(px.x, uCss.y - px.y) / uCss; if (uCss.x < 900.0 || uCss.y < 500.0) { top = px.y < 80.0 ? mix(0.72, 0.5, px.y / 80.0) : 0.5 * sat((150.0 - px.y) / 70.0); low = f.y < uDock ? mix(0.0, 0.66, smoothstep(0.35, 1.0, f.y / uDock)) : f.y < uHead ? mix(0.74, 0.6, (f.y - uDock) / (uHead - uDock)) : 0.6 * sat(1.0 - (f.y - uHead) / 0.2); } else { top = 0.46 * sat(1.0 - px.y / 120.0); low = 0.62 * sat(1.0 - length(f / vec2(0.74, 0.78)) / 0.72); }
c = mix(c, vec3(0.024, 0.016, 0.055), 1.0 - (1.0 - top) * (1.0 - low * uShade)); }
c = text.rgb * uKeep + c * (1.0 - text.a * uKeep);
gl_FragColor = vec4(c, 1.0);
}`,pe="uniform sampler2D tMap; uniform vec2 uStep; uniform float uKnee, uShut; vec3 at(vec2 u){ vec3 c = texture2D(tMap, u).rgb; return uShut > 0.5 ? c / max(1.0 - max(c.r, max(c.g, c.b)), 0.03) : c; } void main(){ vec3 c = at(vUv) * 4.0; c += at(vUv + uStep) + at(vUv - uStep) + at(vUv + vec2(uStep.x, -uStep.y)) + at(vUv - vec2(uStep.x, -uStep.y)); c /= 8.0; if (uKnee > 0.0) { c = min(c, vec3(14.0)); float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee * 2.4, l); } gl_FragColor = vec4(c, 1.0); }",xe="uniform sampler2D tMap, tAdd; uniform vec2 uStep; uniform float uAmt; void main(){ vec3 c = vec3(0.0); for (int i = 0; i < 9; i++){ vec2 o = vec2(float(i - 3 * (i / 3)) - 1.0, float(i / 3) - 1.0); float w = (2.0 - abs(o.x)) * (2.0 - abs(o.y)) / 16.0; c += w * texture2D(tMap, vUv + o * uStep).rgb; } gl_FragColor = vec4(c * uAmt + texture2D(tAdd, vUv).rgb, 1.0); }",Se=["500 90px Jura","400 16px 'Instrument Sans'","700 16px 'Instrument Sans'"];function he(Q){const J=[[1,.1,0],[-.55,.8,.05],[-.42,-.9,-.04],[.05,.02,.42],[-.02,-.05,-.36]],Y=[[0,1,3],[1,2,3],[2,0,3],[1,0,4],[2,1,4],[0,2,4]],V=new r.BufferGeometry;V.setAttribute("position",new r.Float32BufferAttribute(Y.flatMap(e=>e.flatMap(t=>J[t])),3));const o=ae(Q,{marks:9e3,base:V}),{r:ge,U:x}=o,_=()=>({value:Array.from({length:7},()=>new r.Color)}),h={uCA:_(),uCB:_(),uMix:{value:0}},z=o.target(1,{depthBuffer:!0,samples:o.aa}),D=o.target(.6,{depthBuffer:!0}),W=o.target(.6,{depthBuffer:!0}),R=new r.WebGLRenderTarget(1024,1024,{type:r.HalfFloatType,minFilter:r.NearestFilter,magFilter:r.NearestFilter}),M=[.5,.25,.125,.0625,.031].map(e=>o.target(e)),P=[.5,.25,.125,.0625].map(e=>o.target(e)),g=[o.target(.25),o.target(.125),o.target(.125)],s=new r.OrthographicCamera(-2.4,2.4,2.4,-2.4,.5,11);s.position.set(-3,3.6,2.6).multiplyScalar(1.05),s.lookAt(0,0,0),s.updateMatrixWorld();const X=o.back(Z,h,0),E=o.back(Z,h,1),d={sun:new r.Scene,back:new r.Scene,main:new r.Scene},$=o.hole(d.main,X,{rim:{f:k+"uniform float uSpeed; void main(){ gl_FragColor = vec4(enc(pal(6, 1.0) * 2.6 + pal(1, 1.0)), 1.0); }",u:h,fat:1.06}});E.renderOrder=-20,d.main.add(E);const C=[0,1].map(e=>{const t={value:Array.from({length:4},()=>new r.Matrix4)},i={...x,...h,...o.side[e],uG:t},l=e?-18:0,v=(p,f={},A={})=>new r.ShaderMaterial({vertexShader:ue,fragmentShader:p,uniforms:{...i,uSunPass:{value:0},...f},transparent:!0,blending:r.NoBlending,...A}),S=new r.BufferGeometry,u={};u.solid=new r.Mesh(S,v(ce,{tSun:{value:R.texture}},{side:r.DoubleSide,forceSinglePass:!0})),u.back=new r.Mesh(S,v(ne,{},{side:r.BackSide})),u.clear=new r.Mesh(S,v(ve,{tScene:{value:D.texture},tBack:{value:W.texture}})),u.sunA=new r.Mesh(S,v(le,{uSunPass:{value:1}},{side:r.DoubleSide,forceSinglePass:!0}));for(const p in u)u[p].frustumCulled=!1,u[p].matrixAutoUpdate=!1;return d.main.add(u.solid,u.clear),u.solid.renderOrder=l,u.clear.layers.set(1),u.clear.renderOrder=l+1,d.back.add(u.back),d.sun.add(u.sunA),{uG:t,M:u,set(p){const f=o.models[p];u.solid.geometry=u.sunA.geometry=f.solid,u.back.geometry=u.clear.geometry=f.glass},show(p){for(const f in u)u[f].visible=p}}}),U=ie(o,oe,e=>[{scene:d.main,order:e.uSide.value?-18.2:-.2,m:new r.ShaderMaterial({transparent:!0,blending:r.NoBlending,vertexShader:n.lib+"uniform float uT, uTime;"+O.vert,fragmentShader:me,uniforms:{...x,...h,...e,uHush:{value:new r.Vector2(2,170)},tSun:{value:R.texture}},side:r.DoubleSide,forceSinglePass:!0})}]),H=[0,1].map(e=>{const t=new r.Mesh(o.mg,new r.ShaderMaterial({vertexShader:se,fragmentShader:fe,uniforms:{...x,...h,...o.side[e],tScene:{value:D.texture}},side:r.DoubleSide,forceSinglePass:!0,transparent:!0,blending:r.NoBlending}));return t.frustumCulled=!1,t.layers.set(1),t.renderOrder=e?-16:2,d.main.add(t),t}),be=o.pass("uniform sampler2D tMap; void main(){ gl_FragColor = texture2D(tMap, vUv); }",{tMap:{value:null}}),w=o.pass(pe,{tMap:{value:null},uStep:{value:new r.Vector2},uKnee:{value:0},uShut:{value:0}}),ee=o.pass(xe,{tMap:{value:null},tAdd:{value:null},uStep:{value:new r.Vector2},uAmt:{value:.8}}),N=document.createElement("canvas");N.width=N.height=2;const c={tMain:{value:z.texture},tBlur:{value:g[2].texture},tBloom:{value:P[0].texture},tA:{value:T(N)},tB:{value:T(N)},uSa:{value:1},uSb:{value:0},uPa:{value:0},uPb:{value:0},uKeep:{value:1},uShade:{value:1},uHead:{value:.5},uDock:{value:0},uLens:{value:Array.from({length:5},()=>new r.Vector4)},uLensR:{value:Array.from({length:5},()=>new r.Vector3)},uDrop:{value:new r.Vector4},uDropE:{value:new r.Vector4}},te=o.pass(de,{...h,...c}),y=(e,t,i,l={})=>{e.u.tMap.value=t.texture,e.u.uStep.value.set(1/t.width,1/t.height).multiplyScalar(l.k??1),l.add&&(e.u.tAdd.value=l.add.texture),e.u.uKnee&&(e.u.uKnee.value=l.knee||0,e.u.uShut.value=t===z?1:0),o.draw(e,o.quadC,i)};x.uHang.value=.05,x.uWin.value.set(.02,.34,.56,.86),x.uReach.value=1.02,o.resize();const I=Object.fromEntries(Object.entries(L).map(([e,t])=>[e,t.map(re)])),F={id:"",at:0};return{S:o,worlds:U,dur:2200,palette:e=>({ink:"#fff8ee",accent:L[e][6],ground:L[e][2],glow:L[e][1]}),place(e){if(o.phone())return o.above(e,this.pose[e],.62);const t=innerWidth;return e==="branch"?o.fitIn(e,this.pose[e],{x:-.3,y:.15,s:.54},t*.03,t*.38):o.fitIn(e,this.pose[e],{x:-.015,y:e==="orrery"?.105:e==="stack"?.13:.055,s:Math.min(.66,t/innerHeight*.4)*(e==="orrery"?.86:e==="stack"?.84:1)},12,t*.968-Math.min(410,Math.max(330,t*.27))-16)},pose:{stack:[.36,-.66,0,1.02],branch:[.1,-.42,0,1],orrery:[.2,-.35,0,.94],chip:[.86,-.66,0,1.12],valve:[.24,-.42,0,1.16],city:[.3,-.62,0,1.1],camera:[.13,-1,0,1.06],shuttle:[.42,.4,-.62,1],bubble:[.06,.36,0,1.06],keys:[.92,-.6,0,1.04],plane:[.72,-.62,.22,1.16]},clear(){this.texts(...[0,1].map(()=>Object.assign(document.createElement("canvas"),{width:2,height:2})))},bits:(e,t)=>[["tA",e],["tB",t]].map(([i,l])=>()=>{c[i].value.dispose(),c[i].value=T(l),o.r.initTexture(c[i].value)}),texts(...e){this.bits(...e).forEach(t=>t())},head(e){const t=e.querySelector(".kick");return t?(innerHeight-t.getBoundingClientRect().top)/innerHeight:.5},foot(e){const t=e.querySelector(".head");return t&&innerHeight>=500?Math.max(0,1-t.offsetHeight/innerHeight):0},render(e){c.uDock.value=o.phone()?e.T===null?this.foot(e.copy):this.foot(e.ghosts[e.T<.5?0:1]):0,o.phone()&&(c.uHead.value=e.T===null?this.head(e.copy):this.head(e.ghosts[0])+(this.head(e.ghosts[1])-this.head(e.ghosts[0]))*b(.35,.65,e.T));const t=e.T,i=t!==null,l=e.F,v=l.inside;I[e.a].forEach((a,m)=>h.uCA.value[m].copy(a)),I[e.b].forEach((a,m)=>h.uCB.value[m].copy(a)),h.uMix.value=i?b(l.tc-.06,l.tc+.04,t):0,c.uSa.value=i?1-b(.1,.32,t):1,c.uPa.value=i&&!v?b(0,.06,t)*(1-b(.24,.4,t))+1e-4:0,c.uShade.value=i?Math.max(1-b(.12,.34,t),b(.6,.82,t)):1,c.uSb.value=i?b(.62,.8,t):0,c.uPb.value=v?b(l.tc,l.tc+.14,t)*(1-b(.82,.99,t))+1e-4:0,e.lenses.forEach((a,m)=>{c.uLens.value[m].set(a[0],a[1],a[2],a[3]),c.uLensR.value[m].set(a[4],a[5],a[6])});for(let a=e.lenses.length;a<5;a++)c.uLens.value[a].set(0,0,0,0);{const a=e.drop;c.uDropE.value.set(a?a.E:0,a?a.s:1,a?a.st:0,a?a.amt:0),a&&c.uDrop.value.set(a.u,a.y,a.r,a.k)}C[0].set(e.sa),C[0].show(!v),e.A.parts.forEach((a,m)=>{C[0].uG.value[m].copy(a),x.uA.value[m].copy(a)}),C[1].show(v&&t>x.uWin.value.z-.02),i&&(C[1].set(e.sb),e.B.parts.forEach((a,m)=>{C[1].uG.value[m].copy(a),x.uB.value[m].copy(a)})),H[0].visible=i&&!v,H[1].visible=i&&t>.1&&t<x.uWin.value.w+.05,E.visible=i&&t>.03,$(l),U.draw(e.worlds);const S=v?e.B:e.A,u=S.c;s.position.set(-3,3.6,2.6).multiplyScalar(1.05).add(u),s.lookAt(u),s.updateMatrixWorld();const p=S.s*1.75;s.left=s.bottom=-p,s.right=s.top=p,s.updateProjectionMatrix(),o.side[v?1:0].uSun.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),v||o.side[1].uSun.value.makeTranslation(9,9,9);const f=o.camera;o.draw(d.sun,f,R,new r.Color(1,1,1));const A=performance.now(),G=e.sa+e.sb+v+i+D.width;(G!==F.id||A-F.at>26)&&(F.id=G,F.at=A,o.draw(d.main,f,D,!0),o.draw(d.back,f,W,!0)),f.layers.enable(1),o.draw(d.main,f,z,!0),f.layers.disable(1),y(w,z,M[0],{knee:1});for(let a=1;a<5;a++)y(w,M[a-1],M[a]);let K=M[4];for(let a=3;a>=0;a--)y(ee,K,P[a],{add:M[a]}),K=P[a];y(w,z,g[0],{k:1.5}),y(w,g[0],g[1],{k:1.6}),y(w,g[1],g[2],{k:2.2}),y(w,g[2],g[1],{k:3}),y(w,g[1],g[2],{k:2}),c.uKeep.value=i?1:0,o.draw(te,o.quadC,null)}};function b(e,t,i){return i=Math.min(1,Math.max(0,(i-e)/(t-e))),i*i*(3-2*i)}}export{he as default,Se as fonts};
