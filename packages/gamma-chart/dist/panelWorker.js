/*!
 * chart-engine / gamma-chart
 * Copyright (c) 2025-2026 FENG LIANG. All rights reserved.
 *
 * Proprietary and confidential. Licensed, not sold. Unauthorized
 * copying, redistribution, modification, reverse-engineering, or
 * removal of this notice is strictly prohibited. See the LICENSE
 * file shipped with this package for the full terms.
 *
 * Contact:  fliang0099@users.noreply.github.com
 * Web:      https://github.com/fliang0099/gamma-chart
 * NPM:      https://www.npmjs.com/package/gamma-chart
 */
var ce=-Math.PI/2,ft=new WeakMap;function Xt(t,a){let o=ft.get(t);o||(o=new Map,ft.set(t,o));let i=o.get(a);if(i)return i;o.size>=128&&o.clear();let u=a*.259,R=a*.432,E=t.createRadialGradient(u,R,0,u,R,a*1.45);E.addColorStop(0,"rgba(0,0,0,0)"),E.addColorStop(1,"rgba(0,0,0,0.59)");let y=a*.135,v=a*.225,n=t.createRadialGradient(y,v,0,y,v,a*.38);return n.addColorStop(0,"rgba(255,255,255,0.35)"),n.addColorStop(1,"rgba(255,255,255,0)"),i={dark:E,spec:n},o.set(a,i),i}function dt(t,a,o,i,u,R,E,y,v,n,r,e,A,D){if(!(i>0))return;let x=Math.min(1,Math.max(0,u)),X=x*Math.PI;if(t.save(),t.translate(a,o),x>=.999||x<=.001){let c=x>=.999?[R,E,y,v]:[n,r,e,A];t.beginPath(),t.arc(0,0,i,0,Math.PI*2),t.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${(c[3]/255).toFixed(3)})`,t.fill()}else t.beginPath(),t.moveTo(0,0),t.arc(0,0,i,ce-X,ce+X),t.closePath(),t.fillStyle=`rgba(${R},${E},${y},${(v/255).toFixed(3)})`,t.fill(),t.beginPath(),t.moveTo(0,0),t.arc(0,0,i,ce+X,ce-X+Math.PI*2),t.closePath(),t.fillStyle=`rgba(${n},${r},${e},${(A/255).toFixed(3)})`,t.fill(),i>=4&&(t.strokeStyle="rgba(20,20,20,0.45)",t.lineWidth=Math.max(1,i*.08),t.beginPath(),t.moveTo(0,0),t.lineTo(i*Math.cos(ce-X),i*Math.sin(ce-X)),t.moveTo(0,0),t.lineTo(i*Math.cos(ce+X),i*Math.sin(ce+X)),t.stroke());if(D&&i>=4){let c=Xt(t,Math.round(i));t.beginPath(),t.arc(0,0,i,0,Math.PI*2),t.fillStyle=c.dark,t.fill(),t.fillStyle=c.spec,t.fill()}t.restore()}var ne=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`,Qe=`
uniform float uP;
float _powP(float x) { return uP == 1.0 ? x : (uP == 2.0 ? x * x : pow(x, uP)); }
float _rootP(float x) { return uP == 1.0 ? x : (uP == 2.0 ? sqrt(x) : pow(x, 1.0 / uP)); }
`,ve=`
uniform ivec2 uSize;
uniform ivec2 uOff;
ivec2 _phys(int x, int y) { return ivec2((x + uOff.x) % uSize.x, (y + uOff.y) % uSize.y); }
bool isNoise(float v) { return v != 0.0 && (floatBitsToUint(v) & 1u) == 0u; }
float cellSize(float v) { return uintBitsToFloat(floatBitsToUint(v) & ~1u); }
float fieldCell(float v, bool noise) {
  if (v == 0.0) return v;
  uint b = floatBitsToUint(v);
  return uintBitsToFloat(noise ? (b & ~1u) : (b | 1u));
}
float scaleNoise(float v, float f) { return fieldCell(cellSize(v) * f, isNoise(v)); }
${Qe}
float _densSide(float sum, float solid) { return sum > 0.0 ? fieldCell(_rootP(sum), !(solid > 0.0)) : 0.0; }
float _raw(sampler2D t, ivec2 p, int rg) {
  vec4 v = texelFetch(t, p, 0);
  if (rg == 2) {
    float b = _densSide(v.r, v.b);
    float a = _densSide(v.g, v.a);
    return b >= a ? b : -a;
  }
  return rg != 0 ? (v.r >= v.g ? v.r : -v.g) : v.r;
}
`,$t=`${ne}
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Wt=`${ne}${ve}
uniform sampler2D uAcc;
uniform int uAccRG;
uniform int uRadius;
uniform float uInv2S2;
out vec4 frag;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  int ly = (p.y - uOff.y + uSize.y) % uSize.y;
  float c = _raw(uAcc, p, uAccRG);
  if (uP > 0.0) {
    float sp = c > 0.0 ? _powP(c) : 0.0;
    float sn = c < 0.0 ? _powP(-c) : 0.0;
    for (int i = 1; i <= 64; i++) {
      if (i > uRadius) break;
      float w = exp(-float(i * i) * uInv2S2 * uP);
      int yu = ly - i;
      if (yu >= 0) {
        float u = _raw(uAcc, _phys(p.x - uOff.x + uSize.x, yu), uAccRG);
        sp += (u > 0.0 ? _powP(u) : 0.0) * w;
        sn += (u < 0.0 ? _powP(-u) : 0.0) * w;
      }
      int yd = ly + i;
      if (yd < uSize.y) {
        float d = _raw(uAcc, _phys(p.x - uOff.x + uSize.x, yd), uAccRG);
        sp += (d > 0.0 ? _powP(d) : 0.0) * w;
        sn += (d < 0.0 ? _powP(-d) : 0.0) * w;
      }
    }
    frag = vec4(_rootP(sp) - _rootP(sn), 0.0, 0.0, 1.0);
    return;
  }
  float pos = max(c, 0.0);
  float neg = max(-c, 0.0);
  for (int i = 1; i <= 64; i++) {
    if (i > uRadius) break;
    float w = exp(-float(i * i) * uInv2S2);
    int yu = ly - i;
    if (yu >= 0) {
      float u = _raw(uAcc, _phys(p.x - uOff.x + uSize.x, yu), uAccRG) * w;
      pos = max(pos, u);
      neg = max(neg, -u);
    }
    int yd = ly + i;
    if (yd < uSize.y) {
      float d = _raw(uAcc, _phys(p.x - uOff.x + uSize.x, yd), uAccRG) * w;
      pos = max(pos, d);
      neg = max(neg, -d);
    }
  }
  frag = vec4(pos - neg, 0.0, 0.0, 1.0);
}`,Vt=`${ne}${ve}
uniform sampler2D uCol;
uniform int uAccRG;
uniform int uBase;
uniform int uOpenEnd;
uniform int uFadeFrom;
uniform float uFadeSpan;
out vec4 frag;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  int lx = (p.x - uOff.x + uSize.x) % uSize.x;
  float tb = 1.0 - float(uBase - uFadeFrom) / uFadeSpan;
  vec4 v = vec4(0.0, 0.0, 0.0, 1.0);
  if (tb > 0.0 && lx < uOpenEnd) {
    float tc = 1.0 - float(lx - uFadeFrom) / uFadeSpan;
    vec4 src = texelFetch(uCol, ivec2(0, p.y), 0);
    float f = tc / tb;
    if (uAccRG == 2) {
      float fp = _powP(f);
      v = vec4(src.r * fp, src.g * fp, src.b, src.a);
    } else {
      v = vec4(scaleNoise(src.r, f), scaleNoise(src.g, f), 0.0, 1.0);
    }
  }
  frag = v;
}`,zt=`${ne}${ve}
uniform sampler2D uField;
uniform int uFieldRG;
uniform int uVisTop;
uniform int uVisRows;
out vec4 frag;
void main() {
  int lx = int(gl_FragCoord.x);
  float m = 0.0;
  for (int i = 0; i < 8192; i++) {
    if (i >= uVisRows) break;
    m = max(m, abs(_raw(uField, _phys(lx, uVisTop + i), uFieldRG)));
  }
  frag = vec4(m, 0.0, 0.0, 1.0);
}`,Yt=`${ne}
uniform sampler2D uCol;
uniform int uCols;
out vec4 frag;
void main() {
  float m = 0.0;
  for (int i = 0; i < 8192; i++) {
    if (i >= uCols) break;
    m = max(m, texelFetch(uCol, ivec2(i, 0), 0).r);
  }
  frag = vec4(m, 0.0, 0.0, 1.0);
}`,Ne=256,Kt=`${ne}${ve}
uniform sampler2D uField;
uniform int uFieldRG;
uniform sampler2D uMax;
uniform int uCols;
uniform int uVisTop;
void main() {
  int lx = gl_VertexID % uCols;
  int ly = uVisTop + gl_VertexID / uCols;
  float m = abs(_raw(uField, _phys(lx, ly), uFieldRG));
  gl_PointSize = 1.0;
  if (!(m > 0.0)) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); return; }
  float mx = texelFetch(uMax, ivec2(0, 0), 0).r;
  float logMin = log(1e-10);
  float range = log(max(mx, 1e-10)) - logMin;
  if (!(range > 0.0)) range = 1.0;
  int slot = clamp(int((log(max(m, 1e-10)) - logMin) * (255.0 / range)), 0, 255);
  float lane = float(gl_VertexID % ${Ne});
  gl_Position = vec4((float(slot) + 0.5) / 128.0 - 1.0, (lane + 0.5) / ${Ne/2}.0 - 1.0, 0.0, 1.0);
}`,qt=`${ne}
out vec4 frag;
void main() { frag = vec4(1.0, 0.0, 0.0, 1.0); }`,jt=`${ne}
uniform sampler2D uHist;
out vec4 frag;
void main() {
  int x = int(gl_FragCoord.x);
  float n = 0.0;
  for (int i = 0; i < ${Ne}; i++) n += texelFetch(uHist, ivec2(x, i), 0).r;
  frag = vec4(n, 0.0, 0.0, 1.0);
}`,Jt=`${ne}${ve}
uniform sampler2D uField;
uniform int uFieldRG;
uniform sampler2D uAcc;
uniform int uAccRG;
uniform sampler2D uMax;
uniform float uSat;
uniform float uFloor;
uniform float uInvSpan;
uniform float uGain;
uniform float uBp;
uniform float uCurveB;
uniform float uPowFloor;
uniform float uPowInvSpan;
uniform float uFilter;
uniform float uDim;
uniform int uLog;
uniform int uPaintFloor;
out vec4 frag;
float crisp(float r) {
  r = clamp(r, 0.0, 1.0);
  return log(1.0 + 10.0 * r) / log(11.0);
}
void main() {
  ivec2 l = ivec2(gl_FragCoord.xy);
  ivec2 p = _phys(l.x, l.y);
  float a = _raw(uField, p, uFieldRG);
  float rawCell = _raw(uAcc, p, uAccRG);
  float mag = abs(a);
  bool noise = isNoise(rawCell);
  if (!(mag > 0.0)) { frag = vec4(0.0); return; }
  float raw;
  if (mag <= uFloor) {
    if (uPaintFloor == 0 || rawCell == 0.0) { frag = vec4(0.0); return; }
    raw = 0.0;
  } else if (mag >= uSat) {
    float mx = texelFetch(uMax, ivec2(0, 0), 0).r;
    float invTail = mx > uSat ? 1.0 / (mx - uSat) : 0.0;
    raw = invTail <= 0.0 ? 1.0 : uBp + clamp((mag - uSat) * invTail, 0.0, 1.0) * (1.0 - uBp);
  } else {
    float band = uLog != 0
      ? crisp((mag - uFloor) * uInvSpan * uGain)
      : clamp((pow(mag, uCurveB) - uPowFloor) * uPowInvSpan * uGain, 0.0, 1.0);
    raw = band * uBp;
  }
  if (noise) raw *= uDim;
  float lvl = (!noise && uFilter > 0.0 && mag >= uFilter) ? 127.0 : 1.0 + floor(raw * 125.0 + 0.5);
  float b = a >= 0.0 ? lvl : 128.0 + lvl;
  frag = vec4(b / 255.0, 0.0, 0.0, 1.0);
}`;var Se=`#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
precision highp isampler2D;
`,ht=`
bool isNoise(float v) { return v != 0.0 && (floatBitsToUint(v) & 1u) == 0u; }
float cellSize(float v) { return uintBitsToFloat(floatBitsToUint(v) & ~1u); }
float fieldCell(float v, bool noise) {
  if (v == 0.0) return v;
  uint b = floatBitsToUint(v);
  return uintBitsToFloat(noise ? (b & ~1u) : (b | 1u));
}
float scaleNoise(float v, float f) { return fieldCell(cellSize(v) * f, isNoise(v)); }
`,Qt=`${Se}${ht}
uniform usampler2D uStore;
uniform int uStoreW;
uniform uint uBase;
uniform uint uCap;
uniform int uNewest;
uniform isampler2D uColLut;
uniform int uNB;
uniform isampler2D uBandLut;
uniform int uNK;
uniform int uLutW;
uniform int uBucket;
uniform int uShiftE;
uniform int uShiftK;
uniform int uRowAgg;
uniform int uT0Ceil;
uniform int uTmaxFloor;
uniform int uOpenFloor;
uniform int uOpenOk;
uniform int uOpenC1;
uniform uint uTip;
uniform uint uLiveUntil;
uniform int uCols;
uniform ivec2 uSize;
uniform ivec2 uOff;
uniform ivec2 uCopy;
uniform int uDimLife;
uniform float uP;
flat out float vMag;
flat out int vBid;
const uint LIVE = 0xFFFFFFFFu;
int floorDiv(int a, int b) { return a >= 0 ? a / b : -((-a + b - 1) / b); }
int colAt(int i) {
  if (i < 0) return -1;
  if (i >= uNB) return uCols + 1;
  return texelFetch(uColLut, ivec2(i % uLutW, i / uLutW), 0).r;
}
void cull() { gl_Position = vec4(-2.0, -2.0, 0.0, 1.0); vMag = 0.0; vBid = 0; }
const uint LEAD_MASK = 0x1FFFu;
const uint WIRE_MASK = 0xFFFFu;
int leadMs(uint c) {
  if (c < 4096u) return int(c);
  if (c < 6144u) return 4096 + int(c - 4096u) * 64;
  return 135168 + int(c - 6144u) * 4096;
}
void main() {
  uint idx = uNewest != 0 ? uint(gl_InstanceID) : ((uBase + uint(gl_InstanceID)) % uCap);
  uvec4 r = texelFetch(uStore, ivec2(int(idx) % uStoreW, int(idx) / uStoreW), 0);
  float q = uintBitsToFloat(r.w & ~WIRE_MASK);
  uint leadCode = r.w & LEAD_MASK;
  uint baseCode = (r.w >> 13u) & 7u;
  if (q == 0.0) { cull(); return; }
  int start = int(r.y);
  int until = int(r.z == LIVE ? uLiveUntil : r.z);
  if (until < uT0Ceil) { cull(); return; }
  int key = int(r.x);
  bool held = key >= 0x20000000;
  if (held) key -= 0x40000000;
  bool open = uNewest != 0 && !held && uint(until) >= uTip;
  if (open) {
    if (uOpenOk == 0 || start > uOpenFloor) { cull(); return; }
  } else if (start > uTmaxFloor) { cull(); return; }
  int bLo = floorDiv(start + uShiftE, uBucket);
  int c0 = colAt(bLo);
  int c1;
  if (open) {
    c1 = max(uOpenC1, c0);
  } else {
    int bHi = floorDiv(until + uShiftE, uBucket) - 1;
    if (bHi < bLo) { cull(); return; }
    c1 = colAt(bHi);
    if (uP > 0.0 && colAt(bHi + 1) == c1) c1 -= 1;
    if (c1 < c0) { cull(); return; }
  }
  int band = floorDiv(key + uShiftK, uRowAgg);
  if (band < 0 || band >= uNK) { cull(); return; }
  ivec2 rows = texelFetch(uBandLut, ivec2(band % uLutW, band / uLutW), 0).rg;
  if (rows.y < rows.x) { cull(); return; }
  int v = gl_VertexID;
  float cx = (v == 1 || v == 2 || v == 4) ? 1.0 : 0.0;
  float cy = (v == 2 || v == 4 || v == 5) ? 1.0 : 0.0;
  float x = mix(float(c0), float(c1 + 1), cx) + float(uOff.x + uCopy.x);
  float y = mix(float(rows.x), float(rows.y + 1), cy) + float(uOff.y + uCopy.y);
  gl_Position = vec4(x / float(uSize.x) * 2.0 - 1.0, y / float(uSize.y) * 2.0 - 1.0, 0.0, 1.0);
  vBid = q > 0.0 ? 1 : 0;
  bool noise = false;
  if (uDimLife > 0 && leadCode < LEAD_MASK) {
    uint lifeUntil = min(uint(max(until, 0)), uTip);
    uint lead = uint(leadMs(leadCode));
    uint restStart = r.y >= lead ? r.y - lead : 0u;
    noise = lifeUntil >= restStart && lifeUntil - restStart < uint(uDimLife);
  }
  bool based = noise && baseCode > 0u;
  vMag = fieldCell(based ? abs(q) * (float(baseCode) * 0.125) : abs(q), noise && !based);
}`,Zt=`${Se}${ht}${Qe}
uniform ivec2 uSize;
uniform ivec2 uOff;
uniform int uFadeFrom;
uniform float uFadeSpan;
flat in float vMag;
flat in int vBid;
out vec4 frag;
void main() {
  int lx = (int(gl_FragCoord.x) - uOff.x + uSize.x) % uSize.x;
  float v = vMag;
  if (uP > 0.0) {
    float t = lx >= uFadeFrom ? max(1.0 - float(lx - uFadeFrom) / uFadeSpan, 0.0) : 1.0;
    float u = _powP(cellSize(v)) * _powP(t);
    float honest = isNoise(v) ? 0.0 : 1.0;
    frag = vBid != 0 ? vec4(u, 0.0, honest, 0.0) : vec4(0.0, u, 0.0, honest);
    return;
  }
  if (lx >= uFadeFrom) v = scaleNoise(v, 1.0 - float(lx - uFadeFrom) / uFadeSpan);
  frag = vBid != 0 ? vec4(v, 0.0, 0.0, 0.0) : vec4(0.0, v, 0.0, 0.0);
}`,eo=`${Se}
in uint aId;
in uvec4 aRun;
uniform int uStoreW;
uniform ivec2 uStoreSize;
flat out uvec4 vRun;
void main() {
  int id = int(aId);
  vec2 p = (vec2(float(id % uStoreW), float(id / uStoreW)) + 0.5) / vec2(uStoreSize);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = 1.0;
  vRun = aRun;
}`,to=`${Se}
flat in uvec4 vRun;
out uvec4 frag;
void main() { frag = vRun; }`,oo=`${Se}
uniform usampler2D uOld;
uniform uint uTail;
uniform uint uOldCap;
uniform uint uNewCap;
uniform int uStoreW;
uniform ivec2 uNewSize;
flat out uvec4 vRun;
void main() {
  uint a = uTail + uint(gl_VertexID);
  uint w = uint(uStoreW);
  uint s = a % uOldCap;
  uint d = a % uNewCap;
  vRun = texelFetch(uOld, ivec2(int(s % w), int(s / w)), 0);
  vec2 p = (vec2(float(d % w), float(d / w)) + 0.5) / vec2(uNewSize);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = 1.0;
}`;var mt=[null,null,null,null];function Oe(t,a,o,i){if(a%4===0)return new Uint32Array(t,a,o);let u=mt[i];return(!u||u.length<o)&&(u=mt[i]=new Uint32Array(Math.max(o,16384))),new Uint8Array(u.buffer,0,o*4).set(new Uint8Array(t,a,o*4)),u.subarray(0,o)}function _t(t,a,o){let i=a.byteLength;if(o+27>i)return{p:null,next:i};let u={layer:a[o],flags:a[o+1]},R=o+3,E=()=>{let r=t.getUint32(R,!0);return R+=4,r};u.head=E(),u.tail=E(),u.histN=E(),u.liveN=E(),u.idCap=E(),u.preN=E();let y=u.histN*4,v=u.liveN*5,n=u.preN*4;return R+(y+v+n)*4>i?{p:null,next:i}:(u.hist=y?Oe(a.buffer,a.byteOffset+R,y,0):null,R+=y*4,u.live=v?Oe(a.buffer,a.byteOffset+R,v,1):null,R+=v*4,u.pre=n?Oe(a.buffer,a.byteOffset+R,n,3):null,R+=n*4,{p:u,next:R})}function bt(t,a,o){let i=()=>{let E=t.getInt32(o,!0);return o+=4,E},u=()=>{let E=t.getUint32(o,!0);return o+=4,E},R={bucket:i(),shiftE:i(),nB:u(),shiftK:i(),rowAgg:i(),nK:u(),t0Ceil:i(),tmaxFloor:i(),openFloor:i(),openOk:u(),openC1:i(),tip:u(),liveUntil:u(),histFrom:u(),walkHi:u(),aTo:u(),bFrom:u(),bTo:u(),hFrom:u(),hTo:u(),dimLife:i(),dim:0};return R.dim=t.getFloat32(o,!0),o+=4,{k:R,o}}function Tt(t,a,o){let i=o.nB+2*o.nK;if(a+i*4>t.byteLength)return null;let u=Oe(t.buffer,t.byteOffset+a,i,2),R=new Int32Array(u.buffer,u.byteOffset,i);return o.colLut=R.subarray(0,o.nB),o.bandLut=R.subarray(o.nB),a+i*4}var ro=32,ao=4294967295;var xe=null;function io(t,a,o){return a%4===0?new Float32Array(t,a,o):((!xe||xe.length<o)&&(xe=new Float32Array(Math.max(o,65536))),new Uint8Array(xe.buffer,0,o*4).set(new Uint8Array(t,a,o*4)),xe.subarray(0,o))}function Et(t,a,o){let i=a.byteLength;if(o+108>i)return{p:null,data:null,next:i};let u=a[o],R=a[o+1],E=o+3,y=()=>{let x=t.getUint32(E,!0);return E+=4,x},v=()=>{let x=t.getInt32(E,!0);return E+=4,x},n=()=>{let x=t.getFloat32(E,!0);return E+=4,x},r={layer:u,flags:R,seq:y(),baseSeq:y(),cols:y(),rows:y(),shiftX:v(),shiftY:v(),dirtyLo:y(),openR0:y(),openR1:y(),dilateLo:y(),sigma:n(),radius:y(),visTop:y(),rowsVis:y(),hi:n(),lo:n(),gain:n(),curveB:n(),breakpoint:n(),filter:n(),projBase:y(),openEnd:y(),fadeFrom:y(),fadeSpan:n(),headHi:y(),foldP:n()};if(R&ro){if(E+81>i)return{p:null,data:null,next:i};let x=bt(t,a,E);r.raster=x.k,E=x.o}if(E+=1+a[E],r.raster){let x=Tt(a,E,r.raster);if(x===null)return{p:null,data:null,next:i};E=x}r.aLo=Math.min(r.dirtyLo,r.cols),r.head=Math.min(r.headHi,r.aLo),r.aHi=Math.max(r.aLo,r.projBase===ao?r.cols:Math.min(r.projBase+1,r.cols)),r.r1=Math.min(r.openR1,r.rows);let e=Math.max(0,r.r1-r.openR0),A=r.raster?0:r.rows*(r.aHi-r.aLo)+e*(r.aLo-r.head)+r.rows*r.head;if(E+A*4>i)return{p:null,data:null,next:i};let D=A>0?io(a.buffer,a.byteOffset+E,A):null;return{p:r,data:D,next:E+A*4}}var re=new Float32Array(16384);function yt(t,a,o){let i=a.byteLength;if(o+35>i)return{p:null,col:null,next:i};let u=o+3,R=()=>{let n=t.getFloat32(u,!0);return u+=4,n},E=()=>{let n=t.getUint32(u,!0);return u+=4,n},y={x:R(),y:R(),w:R(),h:R(),barFrac:R(),opacity:R(),normMax:R(),rows:E()},v=y.rows;if(u+v*8>i)return{p:null,col:null,next:i};re.length<v*8&&(re=new Float32Array(Math.max(v*8,re.length*2)));for(let n=0;n<v;n++,u+=4){let r=n*8;re[r]=t.getFloat32(u,!0),re[r+1]=re[r+2]=re[r+3]=0}for(let n=0;n<v;n++){let r=n*8+4;for(let e=0;e<4;e++,u++)re[r+e]=a[u]/255}return{p:y,col:re.subarray(0,v*8),next:u}}var P={FILL_RECT:1,FILL_ROUND_RECT:27,FILL_ELLIPSE:38,FILL_RECT_SMOOTH_X:30,STROKE_RECT:2,LINE:3,CANDLE:34,CANDLE_BORDERED:36,OHLC_BAR:37,DASHED_LINE:4,POLYLINE:5,TEXT:6,STYLED_TEXT:33,CIRCLE:7,TRIANGLE:8,SAVE:9,RESTORE:10,CLIP_RECT:11,ROTATED_TEXT:12,BUBBLE_3D:13,BUBBLE_PIE:39,FILL_POLYGON:14,DASHED_POLYLINE:15,GRADIENT_RECT:16,GRADIENT_RECT_H:28,GRADIENT_RECT_H_MULTI:29,LINEAR_POLYLINE:17,SMOOTH_POLYLINE:24,BEGIN_HEATMAP_LAYER:18,END_HEATMAP_LAYER:19,HEATMAP_BITMAP:20,LINE_WITH_EXTEND:21,LABEL_CALLOUT:22,HEATMAP_WORLD:23,HEATMAP_BG:31,HEATMAP_WORLD_INTENSITY:32,HEATMAP_FIELD:40,HEATMAP_BOOK_SYNC:41,HEATMAP_DEPTH:42,OVERLAY:43,OB_HEATMAP:35,DRAW_IMAGE:25,FILL_SMOOTH_BAND:26,END_FRAME:255},so=(()=>{try{return typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches}catch{return!1}})(),uo=so?1.5:1/0;function co(){return typeof window<"u"&&window.devicePixelRatio||1}function lo(t,a){return typeof OffscreenCanvas<"u"?new OffscreenCanvas(t,a):Object.assign(document.createElement("canvas"),{width:t,height:a})}var le=null,pt=null;function fo(t,a){return le?(le.width!==t||le.height!==a)&&(le.width=t,le.height=a):(le=lo(t,a),pt=le.getContext("2d")),pt}var Ze=new Float32Array(0);function ho(t){return Ze.length<t&&(Ze=new Float32Array(t)),Ze}var Le=new Float64Array(0),et=new Float64Array(0),tt=new Float64Array(0),Me=new Float64Array(0);function mo(t){return Le.length<t&&(Le=new Float64Array(t)),Le}function _o(t){return et.length<t&&(et=new Float64Array(t)),et}function bo(t){return tt.length<t&&(tt=new Float64Array(t)),tt}function To(t){return Me.length<t&&(Me=new Float64Array(t)),Me}function ot(t,a){if(a<2)return;let o=a-1,i=mo(o),u=_o(o),R=bo(o);for(let y=0;y<o;y++){let v=t[y*2],n=t[y*2+1],r=t[(y+1)*2],e=t[(y+1)*2+1];i[y]=r-v,u[y]=e-n,R[y]=i[y]>0?u[y]/i[y]:0}let E=To(a);E[0]=R[0],E[a-1]=R[o-1];for(let y=1;y<o;y++){let v=R[y-1],n=R[y];E[y]=v*n<=0?0:(v+n)*.5}for(let y=0;y<o;y++){let v=R[y];if(v===0){E[y]=0,E[y+1]=0;continue}let n=E[y]/v,r=E[y+1]/v,e=n*n+r*r;if(e>9){let A=3/Math.sqrt(e);E[y]=A*n*v,E[y+1]=A*r*v}}}function Rt(t,a,o){let i=o-1,u=Le,R=Me;for(let E=0;E<i;E++){let y=a[E*2],v=a[E*2+1],n=a[(E+1)*2],r=a[(E+1)*2+1],e=u[E];if(e<=0){t.lineTo(n,r);continue}let A=e/3;t.bezierCurveTo(y+A,v+R[E]*A,n-A,r-R[E+1]*A,n,r)}}function Eo(t,a,o){let i=o-1,u=Le,R=Me;for(let E=i-1;E>=0;E--){let y=a[E*2],v=a[E*2+1],n=a[(E+1)*2],r=a[(E+1)*2+1],e=u[E];if(e<=0){t.lineTo(y,v);continue}let A=e/3;t.bezierCurveTo(n-A,r-R[E+1]*A,y+A,v+R[E]*A,y,v)}}var Ft=["left","center","right"],ge=new Map,yo=4096;function po(t,a,o,i){return t<<24|a<<16|o<<8|i}function g(t,a,o,i){let u=po(t,a,o,i),R=ge.get(u);return R||(R=`rgba(${t},${a},${o},${(i/255).toFixed(3)})`,ge.size>=yo&&ge.clear(),ge.set(u,R),R)}var Ro=new TextDecoder,At=typeof SharedArrayBuffer>"u"?null:SharedArrayBuffer,it=t=>At&&t.buffer instanceof At?t.slice():t,ke=(t,a,o)=>Ro.decode(it(t.subarray(a,a+o))),Fo=.0137;function Te(t){return Math.round(t+Fo)}function Xe(t,a){return Te(t*a)/a}function nt(t,a){return $e?Pe(t,a):t}var Ge=new Map;function He(t,a){let o=Ge.get(a);if(o!==void 0)return o;let i=t.font,u=t.textBaseline;t.font=a,t.textBaseline="alphabetic";let R=t.measureText("0"),E=R.actualBoundingBoxAscent||0,y=R.actualBoundingBoxDescent||0;return o=(E-y)/2,(!Number.isFinite(o)||o===0)&&(o=(parseFloat(a)||11)*.35),Ge.size>=256&&Ge.clear(),Ge.set(a,o),t.font=i,t.textBaseline=u,o}var wt=new WeakMap;function Ao(t,a,o,i,u){let R=wt.get(t);R||(R=new Map,wt.set(t,R));let E=Math.round(a),y=`${E}|${o}|${i}|${u}`,v=R.get(y);if(v)return v;let n=-E*.25,r=-E*.25,e=t.createRadialGradient(n,r,E*.08,0,0,E);e.addColorStop(0,i),e.addColorStop(1,o);let A=null;u&&(A=t.createRadialGradient(0,0,E*.85,0,0,E*1.2),A.addColorStop(0,u),A.addColorStop(1,u.replace(/[\d.]+\)$/,"0)")));let D=E*.2,x=t.createRadialGradient(n,r,0,n,r,D);return x.addColorStop(0,"rgba(255,255,255,0.22)"),x.addColorStop(1,"rgba(255,255,255,0)"),v={body:e,glow:A,spec:x,hlX:n,hlY:r,specR:D},R.set(y,v),v}function me(t,a,o){let i=Math.max(1,Math.round(a*o)),u=Te(t*o)/o;return i&1?u+.5/o:u}var $e=!0;var vt=0,St=!1;function rt(t,a){return St?Pe(t,a):t}function at(t,a){return St?Xe(t,a):t}function Pe(t,a){return(Te(t*a+vt)-vt)/a}function _e(t,a,o){if(!$e)return t;let i=Pe(t,o);return Math.max(1,Math.round(a*o))&1?i+.5/o:i}function be(t,a,o,i,u){if(!$e)return xt(t,a,o,i,u);let R=Pe(t,u),E=Te(a*u),y=Pe(t+o,u),v=Te((a+i)*u);return{x:R,y:E/u,w:y-R,h:(v-E)/u}}function wo(t,a,o,i,u){return{x:Math.round(t*u)/u,y:Math.round(a*u)/u,w:Math.max(1,Math.round(o*u))/u,h:Math.max(1,Math.round(i*u))/u}}function xt(t,a,o,i,u){let R=Te(a*u),E=Te((a+i)*u);return{x:t,y:R/u,w:o,h:(E-R)/u}}function Lt(t,a,o,i,u=null,R=null,E=null,y=null){let v=a.buffer;if(o+i>v.byteLength)return;let n=new DataView(v,o,i),r=new Uint8Array(v,o,i),e=0,A="",D="",x=-1,X="",c=Math.max(1,Math.abs(t.getTransform?.().a||co())),de=null,C=[],L=y&&y.geom&&y.geom.available?y.geom:null,z=t,te=!1,oe="";for(;e<i;){let he=r[e];if(e+=1,he===P.END_FRAME)break;switch(he){case P.FILL_RECT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];if(e+=4,L){L.rect(s,d,m,l,f,h,b,p,0,0,0,0,0,0,0);break}let _=g(f,h,b,p);_!==A&&(t.fillStyle=_,A=_);let F=be(s,d,m,l,c);t.fillRect(F.x,F.y,F.w,F.h);break}case P.FILL_RECT_SMOOTH_X:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];if(e+=4,L){L.rect(s,d,m,l,f,h,b,p,0,0,0,0,0,0,1);break}let _=g(f,h,b,p);_!==A&&(t.fillStyle=_,A=_);let F=xt(s,d,m,l,c);t.fillRect(F.x,F.y,F.w,F.h);break}case P.FILL_ELLIPSE:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];if(e+=4,L){L.rect(s-m,d-l,m*2,l*2,f,h,b,p,-1,0,0,0,0,0,2);break}let _=g(f,h,b,p);_!==A&&(t.fillStyle=_,A=_),t.beginPath(),t.ellipse(s,d,Math.max(m,.1),Math.max(l,.1),0,0,Math.PI*2),t.fill();break}case P.FILL_ROUND_RECT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];e+=4;let _=n.getFloat32(e,!0);if(e+=4,L){L.rect(s,d,m,l,f,h,b,p,_,0,0,0,0,0,0);break}let F=g(f,h,b,p);F!==A&&(t.fillStyle=F,A=F);let T=be(s,d,m,l,c),w=Math.min(_,T.w*.5,T.h*.5);w<=.5?t.fillRect(T.x,T.y,T.w,T.h):(t.beginPath(),t.moveTo(T.x+w,T.y),t.lineTo(T.x+T.w-w,T.y),t.arcTo(T.x+T.w,T.y,T.x+T.w,T.y+w,w),t.lineTo(T.x+T.w,T.y+T.h-w),t.arcTo(T.x+T.w,T.y+T.h,T.x+T.w-w,T.y+T.h,w),t.lineTo(T.x+w,T.y+T.h),t.arcTo(T.x,T.y+T.h,T.x,T.y+T.h-w,w),t.lineTo(T.x,T.y+w),t.arcTo(T.x,T.y,T.x+w,T.y,w),t.closePath(),t.fill());break}case P.STROKE_RECT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];e+=4;let _=n.getFloat32(e,!0);if(e+=4,L){let k=_*.5;L.rect(s-k,d-k,m+_,l+_,0,0,0,0,0,_,f,h,b,p,0);break}let F=g(f,h,b,p);F!==D&&(t.strokeStyle=F,D=F),_!==x&&(t.lineWidth=_,x=_);let T=_e(s,_,c),w=me(d,_,c),I=$e?Math.round(m*c)/c:m,M=Math.round(l*c)/c;t.strokeRect(T,w,I,M);break}case P.LINE:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];e+=4;let _=n.getFloat32(e,!0);if(e+=4,L){L.seg(s,d,m,l,f,h,b,p,_,0,0);break}let F=g(f,h,b,p);t.beginPath(),F!==D&&(t.strokeStyle=F,D=F),_!==x&&(t.lineWidth=_,x=_),t.setLineDash([]),t.moveTo(_e(s,_,c),me(d,_,c)),t.lineTo(_e(m,_,c),me(l,_,c)),t.stroke();break}case P.CANDLE:case P.CANDLE_BORDERED:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getFloat32(e,!0);e+=4;let h=n.getFloat32(e,!0);e+=4;let b=n.getFloat32(e,!0);e+=4;let p=n.getFloat32(e,!0);e+=4;let _=r[e+3],F=g(r[e],r[e+1],r[e+2],_);e+=4;let T=r[e+3],w=g(r[e],r[e+1],r[e+2],T);e+=4;let I=null;he===P.CANDLE_BORDERED&&(I=g(r[e],r[e+1],r[e+2],r[e+3]),e+=4);let M=Math.max(1,Math.floor(b*c)),k=Math.max(1,Math.floor(p*c));M>k&&(M=k);let B=Math.min(Math.max(1,Math.floor(h*c)),k);B<M?B=M:(B^M)&1&&(B-=1);let N=s*c,$=M&1?Math.round(N-.5)+.5:Math.round(N),O=Math.max(1,Math.round(c)),U=Math.round(Math.min(l,f)*c),G=Math.max(U+O,Math.round(Math.max(l,f)*c)),W=Math.round(Math.min(d,m)*c),S=Math.max(W+1,Math.round(Math.max(d,m)*c)),V=Math.min(d,m),Be=Math.max(d,m),Ke=Math.min(l,f),qe=Math.max(l,f);if(V<Ke&&W>=U&&(W=U-1),Be>qe&&S<=G&&(S=G+1),T>0&&(W<U||S>G)){w!==A&&(t.fillStyle=w,A=w);let je=($-M/2)/c,Je=M/c;_===255?t.fillRect(je,W/c,Je,(S-W)/c):(W<U&&t.fillRect(je,W/c,Je,(U-W)/c),S>G&&t.fillRect(je,G/c,Je,(S-G)/c))}let K=$-B/2,J=G-U;if(I===null){_>0&&(F!==A&&(t.fillStyle=F,A=F),t.fillRect(K/c,U/c,B/c,J/c));break}let j=Math.max(1,Math.floor(c));if(I!==A&&(t.fillStyle=I,A=I),B<=2*j||J<=2*j){t.fillRect(K/c,U/c,B/c,J/c);break}_===255?t.fillRect(K/c,U/c,B/c,J/c):(t.fillRect(K/c,U/c,B/c,j/c),t.fillRect(K/c,(G-j)/c,B/c,j/c),t.fillRect(K/c,(U+j)/c,j/c,(J-2*j)/c),t.fillRect((K+B-j)/c,(U+j)/c,j/c,(J-2*j)/c)),_>0&&(F!==A&&(t.fillStyle=F,A=F),t.fillRect((K+j)/c,(U+j)/c,(B-2*j)/c,(J-2*j)/c));break}case P.OHLC_BAR:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getFloat32(e,!0);e+=4;let h=n.getFloat32(e,!0);e+=4;let b=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let p=r[e];e+=1;let _=Math.max(1,Math.floor(h*c)),F=Math.max(1,Math.floor(c)),T=p&1?F:Math.max(F,Math.floor(_/6));T>_&&(T=_);let w=s*c,M=(T&1?Math.round(w-.5)+.5:Math.round(w))-T/2,k=Math.round(Math.min(m,l)*c),B=Math.max(k+1,Math.round(Math.max(m,l)*c));b!==A&&(t.fillStyle=b,A=b),t.fillRect(M/c,k/c,T/c,(B-k)/c);let N=Math.floor((Math.floor(_*.8)-T)/2);if(N>=1){if(!(p&2)){let O=Math.round(d*c-T/2);t.fillRect((M-N)/c,O/c,N/c,T/c)}let $=Math.round(f*c-T/2);t.fillRect((M+T)/c,$/c,N/c,T/c)}break}case P.DASHED_LINE:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];e+=4;let _=n.getFloat32(e,!0);e+=4;let F=n.getFloat32(e,!0);e+=4;let T=n.getFloat32(e,!0);if(e+=4,L){L.seg(s,d,m,l,f,h,b,p,_,F,T);break}let w=g(f,h,b,p);t.beginPath(),w!==D&&(t.strokeStyle=w,D=w),_!==x&&(t.lineWidth=_,x=_),t.setLineDash([F,T]),t.moveTo(_e(s,_,c),me(d,_,c)),t.lineTo(_e(m,_,c),me(l,_,c)),t.stroke(),t.setLineDash([]);break}case P.LINEAR_POLYLINE:{let s=n.getUint16(e,!0);e+=2;let d=r[e],m=r[e+1],l=r[e+2],f=r[e+3];e+=4;let h=n.getFloat32(e,!0);if(e+=4,L){let p=0,_=0;for(let F=0;F<s;F++){let T=n.getFloat32(e,!0),w=n.getFloat32(e+4,!0);e+=8,F>0&&L.seg(p,_,T,w,d,m,l,f,h,0,0),p=T,_=w}break}let b=g(d,m,l,f);if(s>1){t.beginPath(),b!==D&&(t.strokeStyle=b,D=b),h!==x&&(t.lineWidth=h,x=h),t.setLineDash([]),t.lineJoin="miter",t.lineCap="butt",t.miterLimit=10;let p=n.getFloat32(e,!0);e+=4;let _=n.getFloat32(e,!0);e+=4,t.moveTo(p,_);for(let F=1;F<s;F++)t.lineTo(n.getFloat32(e,!0),n.getFloat32(e+4,!0)),e+=8;t.stroke()}else e+=s*8;break}case P.SMOOTH_POLYLINE:{let s=n.getUint16(e,!0);e+=2;let d=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let m=n.getFloat32(e,!0);if(e+=4,s>1){let l=new Float32Array(s*2);for(let f=0;f<s;f++)l[f*2]=n.getFloat32(e,!0),e+=4,l[f*2+1]=n.getFloat32(e,!0),e+=4;t.beginPath(),d!==D&&(t.strokeStyle=d,D=d),m!==x&&(t.lineWidth=m,x=m),t.setLineDash([]),t.lineJoin="round",t.lineCap="round",s===2?(t.moveTo(l[0],l[1]),t.lineTo(l[2],l[3])):(ot(l,s),t.moveTo(l[0],l[1]),Rt(t,l,s)),t.stroke()}else e+=s*8;break}case P.POLYLINE:{let s=n.getUint16(e,!0);e+=2;let d=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let m=n.getFloat32(e,!0);if(e+=4,s>0){let l=new Float32Array(s*2);for(let f=0;f<s;f++)l[f*2]=n.getFloat32(e,!0),e+=4,l[f*2+1]=n.getFloat32(e,!0),e+=4;if(t.beginPath(),d!==D&&(t.strokeStyle=d,D=d),m!==x&&(t.lineWidth=m,x=m),t.setLineDash([]),t.lineJoin="round",t.lineCap="round",s===2)t.moveTo(l[0],l[1]),t.lineTo(l[2],l[3]);else{t.moveTo(l[0],l[1]);for(let f=0;f<s-1;f++){let h=f>0?f-1:0,b=f,p=f+1,_=f<s-2?f+2:s-1,F=l[h*2],T=l[h*2+1],w=l[b*2],I=l[b*2+1],M=l[p*2],k=l[p*2+1],B=l[_*2],N=l[_*2+1],$=w+(M-F)/6,O=I+(k-T)/6,U=M-(B-w)/6,G=k-(N-I)/6;t.bezierCurveTo($,O,U,G,M,k)}}t.stroke()}break}case P.TEXT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e];e+=1;let h=n.getUint16(e,!0);e+=2;let b=ke(r,e,h);e+=h,m!==A&&(t.fillStyle=m,A=m);let p=`${Math.round(l)}px "IBM Plex Mono",monospace`;p!==X&&(t.font=p,X=p),t.textAlign=Ft[f]||"left",t.textBaseline="alphabetic";let _=d+He(t,p);t.fillText(b,nt(s,c),Xe(_,c));break}case P.STYLED_TEXT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e];e+=1;let h=r[e];e+=1;let b=n.getUint16(e,!0);e+=2;let p=ke(r,e,b);e+=b,m!==A&&(t.fillStyle=m,A=m);let _=h&2?"italic ":"",F=h&1?"700 ":"",T=h&4?'"IBM Plex Sans",sans-serif':'"IBM Plex Mono",monospace',w=`${_}${F}${Math.round(l)}px ${T}`;w!==X&&(t.font=w,X=w),t.textAlign=Ft[f]||"left",t.textBaseline="alphabetic";let I=d+He(t,w);t.fillText(p,nt(s,c),Xe(I,c));break}case P.CIRCLE:{let s=rt(n.getFloat32(e,!0),c);e+=4;let d=at(n.getFloat32(e,!0),c);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=r[e],f=r[e+1],h=r[e+2],b=r[e+3],p=L?"":g(l,f,h,b);e+=4;let _=r[e],F=r[e+1],T=r[e+2],w=r[e+3],I=L?"":g(_,F,T,w);e+=4;let M=n.getFloat32(e,!0);if(e+=4,L){L.disc(s,d,m,l,f,h,b,_,F,T,w,0,0,0,0,M,0);break}t.beginPath(),t.arc(s,d,m,0,Math.PI*2),p!==A&&(t.fillStyle=p,A=p),t.fill(),M>0&&(I!==D&&(t.strokeStyle=I,D=I),M!==x&&(t.lineWidth=M,x=M),t.stroke());break}case P.TRIANGLE:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getFloat32(e,!0);e+=4;let h=n.getFloat32(e,!0);e+=4;let b=r[e],p=r[e+1],_=r[e+2],F=r[e+3];if(e+=4,L){L.tri(s,d,m,l,f,h,b,p,_,F);break}let T=g(b,p,_,F);t.beginPath(),t.moveTo(s,d),t.lineTo(m,l),t.lineTo(f,h),t.closePath(),T!==A&&(t.fillStyle=T,A=T),t.fill();break}case P.SAVE:{t.save(),C.push(de);break}case P.RESTORE:{t.restore(),de=C.length?C.pop():null,L&&L.setClip(de),A="",D="",x=-1,X="";break}case P.CLIP_RECT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=be(s,d,m,l,c);t.beginPath(),t.rect(f.x,f.y,f.w,f.h),t.clip(),de=f,L&&L.setClip(f);break}case P.ROTATED_TEXT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getFloat32(e,!0);e+=4;let h=n.getUint16(e,!0);e+=2;let b=ke(r,e,h);e+=h;let p=`${l}px sans-serif`;p!==X&&(t.font=p,X=p),m!==A&&(t.fillStyle=m,A=m),t.textAlign="center",t.textBaseline="alphabetic";let _=He(t,p);t.save(),t.translate(s,d),t.rotate(f),t.fillText(b,0,_),t.restore();break}case P.BUBBLE_PIE:{let s=rt(n.getFloat32(e,!0),c);e+=4;let d=at(n.getFloat32(e,!0),c);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e],h=r[e+1],b=r[e+2],p=r[e+3];e+=4;let _=r[e],F=r[e+1],T=r[e+2],w=r[e+3];e+=4;let I=r[e]!==0;if(e+=1,L){L.pie(s,d,m,l,f,h,b,p,_,F,T,w,I);break}dt(t,s,d,m,l,f,h,b,p,_,F,T,w,I),A="";break}case P.BUBBLE_3D:{let s=rt(n.getFloat32(e,!0),c);e+=4;let d=at(n.getFloat32(e,!0),c);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=r[e],f=r[e+1],h=r[e+2],b=r[e+3];e+=4;let p=r[e],_=r[e+1],F=r[e+2],T=r[e+3];e+=4;let w=r[e],I=r[e+1],M=r[e+2],k=r[e+3];e+=4;let B=n.getFloat32(e,!0);e+=4;let N=m;if(L){L.disc(s,d,N,l,f,h,b,w,I,M,k,p,_,F,T,B,N<4?0:1);break}if(N<4){let $=`rgba(${l},${f},${h},${(b/255).toFixed(3)})`;t.beginPath(),t.arc(s,d,N,0,Math.PI*2),t.fillStyle=$,t.fill(),A=""}else{let $=Math.round(N),O=N>=6,U=N>=16,G=`rgba(${l},${f},${h},${(b/255).toFixed(3)})`,W=`rgba(${p},${_},${F},${(T/255).toFixed(3)})`,S=U?`rgba(${w},${I},${M},${(k/255*.5).toFixed(3)})`:null,V=Ao(t,$,G,W,S);t.save(),t.translate(s,d),U&&V.glow&&(t.beginPath(),t.arc(0,0,$*1.2,0,Math.PI*2),t.fillStyle=V.glow,t.fill()),t.beginPath(),t.arc(0,0,$,0,Math.PI*2),t.fillStyle=V.body,t.fill(),O&&(t.beginPath(),t.arc(V.hlX,V.hlY,V.specR,0,Math.PI*2),t.fillStyle=V.spec,t.fill()),t.restore(),A=""}break}case P.FILL_POLYGON:{let s=n.getUint16(e,!0);e+=2;let d=r[e],m=r[e+1],l=r[e+2],f=r[e+3];if(e+=4,L){let b=ho(s*2);for(let p=0;p<s;p++)b[p*2]=n.getFloat32(e,!0),b[p*2+1]=n.getFloat32(e+4,!0),e+=8;L.poly(b,s,d,m,l,f);break}let h=g(d,m,l,f);if(s>2){t.beginPath();let b=n.getFloat32(e,!0);e+=4;let p=n.getFloat32(e,!0);e+=4,t.moveTo(b,p);for(let _=1;_<s;_++)t.lineTo(n.getFloat32(e,!0),n.getFloat32(e+4,!0)),e+=8;t.closePath(),h!==A&&(t.fillStyle=h,A=h),t.fill()}else e+=s*8;break}case P.FILL_SMOOTH_BAND:{let s=n.getUint16(e,!0);e+=2;let d=n.getUint16(e,!0);e+=2;let m=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let l=new Float32Array(s*2);for(let h=0;h<s;h++)l[h*2]=n.getFloat32(e,!0),e+=4,l[h*2+1]=n.getFloat32(e,!0),e+=4;let f=new Float32Array(d*2);for(let h=0;h<d;h++)f[h*2]=n.getFloat32(e,!0),e+=4,f[h*2+1]=n.getFloat32(e,!0),e+=4;s>=2&&d>=2&&(t.beginPath(),m!==A&&(t.fillStyle=m,A=m),s===2?(t.moveTo(l[0],l[1]),t.lineTo(l[2],l[3])):(ot(l,s),t.moveTo(l[0],l[1]),Rt(t,l,s)),t.lineTo(f[(d-1)*2],f[(d-1)*2+1]),d===2?t.lineTo(f[0],f[1]):(ot(f,d),Eo(t,f,d)),t.closePath(),t.fill());break}case P.DASHED_POLYLINE:{let s=n.getUint16(e,!0);e+=2;let d=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getFloat32(e,!0);if(e+=4,s>1){t.beginPath(),d!==D&&(t.strokeStyle=d,D=d),m!==x&&(t.lineWidth=m,x=m),t.setLineDash([l,f]),t.lineJoin="round";let h=n.getFloat32(e,!0);e+=4;let b=n.getFloat32(e,!0);e+=4,t.moveTo(h,b);for(let p=1;p<s;p++)t.lineTo(n.getFloat32(e,!0),n.getFloat32(e+4,!0)),e+=8;t.stroke(),t.setLineDash([])}else e+=s*8;break}case P.GRADIENT_RECT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let h=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let b=be(s,d,m,l,c),p=t.createLinearGradient(b.x,b.y,b.x,b.y+b.h);p.addColorStop(0,f),p.addColorStop(1,h),t.fillStyle=p,A="",t.fillRect(b.x,b.y,b.w,b.h);break}case P.GRADIENT_RECT_H:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let h=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let b=be(s,d,m,l,c),p=t.createLinearGradient(b.x,b.y,b.x+b.w,b.y);p.addColorStop(0,f),p.addColorStop(1,h),t.fillStyle=p,A="",t.fillRect(b.x,b.y,b.w,b.h);break}case P.GRADIENT_RECT_H_MULTI:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=r[e];e+=1;let h=be(s,d,m,l,c),b=t.createLinearGradient(h.x,h.y,h.x+h.w,h.y);for(let p=0;p<f;p++){let _=n.getFloat32(e,!0);e+=4;let F=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4,b.addColorStop(_<0?0:_>1?1:_,F)}t.fillStyle=b,A="",t.fillRect(h.x,h.y,h.w,h.h);break}case P.BEGIN_HEATMAP_LAYER:{let s=e-1,d=n.getUint32(e,!0);e+=4;let m=n.getUint32(e,!0);e+=4;let l=n.getUint32(e,!0);if(e+=4,!u||l===0)break;let f=z.canvas.width,h=z.canvas.height,b=`${d}|${m}|${f}|${h}|${c}`;if(u.getKey()===b&&u.getCanvas()){let p=f/c,_=h/c;z.drawImage(u.getCanvas(),0,0,p,_),e=s+l}else{let p=Math.min(c,uo),_=Math.max(1,Math.round(f/c*p)),F=Math.max(1,Math.round(h/c*p)),T=u.ensureSize(_,F,p);if(!T)break;T.save(),T.setTransform(1,0,0,1,0,0),T.clearRect(0,0,_,F),T.restore(),t=T,A="",D="",x=-1,X="",te=!0,oe=b}break}case P.END_HEATMAP_LAYER:{if(!te)break;let s=z.canvas.width/c,d=z.canvas.height/c;z.drawImage(u.getCanvas(),0,0,s,d),u.setKey(oe),t=z,A="",D="",x=-1,X="",te=!1,oe="";break}case P.HEATMAP_BITMAP:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getUint32(e,!0);e+=4;let l=n.getUint32(e,!0);e+=4;let f=m*l*4;if(e+f>r.byteLength){e=r.byteLength;break}let h=new Uint8ClampedArray(r.buffer,r.byteOffset+e,f);e+=f;let b=new ImageData(it(h),m,l),p=fo(m,l);if(!p)break;p.putImageData(b,0,0),t.drawImage(le,s,d,m,l);break}case P.HEATMAP_WORLD:{let s=n.getUint32(e,!0);e+=4;let d=n.getUint32(e,!0);e+=4;let m=n.getUint32(e,!0);e+=4;let l=n.getUint32(e,!0);e+=4;let f=n.getUint32(e,!0);e+=4;let h=n.getUint32(e,!0);e+=4;let b=n.getFloat32(e,!0);e+=4;let p=n.getFloat32(e,!0);e+=4;let _=n.getFloat32(e,!0);e+=4;let F=n.getFloat32(e,!0);e+=4;let T=n.getFloat32(e,!0);e+=4;let w=n.getFloat32(e,!0);e+=4;let I=n.getFloat32(e,!0);e+=4;let M=n.getFloat32(e,!0);e+=4;let k=r[e];e+=1;let B=(k&1)!==0,N=f*h*4;if(e+N>r.byteLength){e=r.byteLength;break}if(!R||s===0||d===0){e+=N;break}let $=R.ensureSize(s,d);if(!$){e+=N;break}if(B&&$.clearRect(0,0,s,d),N>0){let O=new Uint8ClampedArray(r.buffer,r.byteOffset+e,N),U=new ImageData(it(O),f,h);$.putImageData(U,m,l)}if(e+=N,_>0&&F>0&&I>0&&M>0){let O=wo(T,w,I,M,c);if(O.w>0&&O.h>0){let U=t.imageSmoothingEnabled;t.imageSmoothingEnabled=!1,t.drawImage(R.getCanvas(),b,p,_,F,O.x,O.y,O.w,O.h),t.imageSmoothingEnabled=U}}break}case P.LINE_WITH_EXTEND:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let h=n.getFloat32(e,!0);e+=4;let b=n.getFloat32(e,!0);e+=4;let p=n.getFloat32(e,!0);e+=4;let _=r[e];e+=1,f!==D&&(t.strokeStyle=f,D=f),h!==x&&(t.lineWidth=h,x=h),t.setLineDash(b>0?[b,p]:[]);let F=1e5,T=s,w=d,I=m,M=l,k=m-s,B=l-d,N=Math.hypot(k,B);if(N>0&&_!==0){let $=k/N,O=B/N;_&1&&(T=s-$*F,w=d-O*F),_&2&&(I=m+$*F,M=l+O*F),_&4&&O<0&&(T=s-$*F,w=d-O*F),_&8&&O>0&&(I=m+$*F,M=l+O*F)}t.beginPath(),t.moveTo(_e(T,h,c),me(w,h,c)),t.lineTo(_e(I,h,c),me(M,h,c)),t.stroke(),b>0&&t.setLineDash([]);break}case P.LABEL_CALLOUT:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let l=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let f=g(r[e],r[e+1],r[e+2],r[e+3]);e+=4;let h=n.getFloat32(e,!0);e+=4;let b=n.getFloat32(e,!0);e+=4;let p=r[e];e+=1;let _=r[e];e+=1;let F=n.getUint16(e,!0);e+=2;let T=ke(r,e,F);e+=F;let w=`${Math.round(h)}px "IBM Plex Mono",monospace`;w!==X&&(t.font=w,X=w);let I=4,M=6,k=T.indexOf(`
`)>=0?T.split(`
`):[T],B=Math.round(h),N=3,$=0;for(let K=0;K<k.length;K++){let J=t.measureText(k[K]).width;J>$&&($=J)}let O=k.length*B+(k.length-1)*N+I*2,U=Math.ceil($)+I*2,G,W;switch(_){case 1:W=d-M-O,G=s-U/2;break;case 2:W=d+M,G=s-U/2;break;case 3:W=d-O/2,G=s+M;break;case 4:W=d-O/2,G=s-M-U;break;default:W=d-O/2,p===1?G=s-U/2:p===2?G=s-U:G=s;break}let S=be(G,W,U,O,c),V=Math.min(3,S.w*.5,S.h*.5),Be=()=>{t.beginPath(),V<=.5?t.rect(S.x,S.y,S.w,S.h):(t.moveTo(S.x+V,S.y),t.lineTo(S.x+S.w-V,S.y),t.arcTo(S.x+S.w,S.y,S.x+S.w,S.y+V,V),t.lineTo(S.x+S.w,S.y+S.h-V),t.arcTo(S.x+S.w,S.y+S.h,S.x+S.w-V,S.y+S.h,V),t.lineTo(S.x+V,S.y+S.h),t.arcTo(S.x,S.y+S.h,S.x,S.y+S.h-V,V),t.lineTo(S.x,S.y+V),t.arcTo(S.x,S.y,S.x+V,S.y,V)),t.closePath()};if(m!==A&&(t.fillStyle=m,A=m),Be(),t.fill(),b>0&&(l!==D&&(t.strokeStyle=l,D=l),b!==x&&(t.lineWidth=b,x=b),t.setLineDash([]),Be(),t.stroke()),_>=1&&_<=4){switch(m!==A&&(t.fillStyle=m,A=m),t.beginPath(),_){case 1:t.moveTo(s-M/2,W+O),t.lineTo(s+M/2,W+O),t.lineTo(s,d);break;case 2:t.moveTo(s-M/2,W),t.lineTo(s+M/2,W),t.lineTo(s,d);break;case 3:t.moveTo(G,d-M/2),t.lineTo(G,d+M/2),t.lineTo(s,d);break;case 4:t.moveTo(G+U,d-M/2),t.lineTo(G+U,d+M/2),t.lineTo(s,d);break}t.closePath(),t.fill()}f!==A&&(t.fillStyle=f,A=f),t.textAlign="center",t.textBaseline="alphabetic";let Ke=He(t,w),qe=G+U/2;for(let K=0;K<k.length;K++){let J=W+I+B/2+K*(B+N);t.fillText(k[K],nt(qe,c),Xe(J+Ke,c))}break}case P.DRAW_IMAGE:{let s=n.getFloat32(e,!0);e+=4;let d=n.getFloat32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getUint32(e,!0);if(e+=4,!E||f===0||m<=0||l<=0)break;let h=E.get(f);if(!h)break;try{t.drawImage(h,s,d,m,l)}catch(b){E.delete(f),console.warn("[canvasRenderer] drawImage failed for id="+f,b?.message||b)}break}case P.HEATMAP_BG:{let s=r[e],d=r[e+1],m=r[e+2],l=r[e+3],f=r[e+4],h=r[e+5],b=r[e+6],p=r[e+7],_=r[e+8]!==0;e+=9,y&&(t.save(),t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,t.canvas.width,t.canvas.height),t.restore(),y.bg(s,d,m,l,f,h,b,p,_));break}case P.HEATMAP_WORLD_INTENSITY:{let s=n.getUint32(e,!0);e+=4;let d=n.getUint32(e,!0);e+=4;let m=n.getUint32(e,!0);e+=4;let l=n.getUint32(e,!0);e+=4;let f=n.getUint32(e,!0);e+=4;let h=n.getUint32(e,!0);e+=4;let b=n.getFloat32(e,!0);e+=4;let p=n.getFloat32(e,!0);e+=4;let _=n.getFloat32(e,!0);e+=4;let F=n.getFloat32(e,!0);e+=4;let T=n.getFloat32(e,!0);e+=4;let w=n.getFloat32(e,!0);e+=4;let I=n.getFloat32(e,!0);e+=4;let M=n.getFloat32(e,!0);e+=4;let k=n.getUint32(e,!0);e+=4;let B=r[e];e+=1;let N=n.getFloat32(e,!0);e+=4;let $=(B&2)!==0,O=(B&4)!==0,U=B&8?1:0,G=f*h;if(e+G>r.byteLength){e=r.byteLength;break}if(y){let W=G>0?new Uint8Array(r.buffer,r.byteOffset+e,G):null;y.heatmap({worldCols:s,worldRows:d,patchX:m,patchY:l,patchW:f,patchH:h,srcX:b,srcY:p,srcW:_,srcH:F,destX:T,destY:w,destW:I,destH:M,lutSeq:k,hd:$,subpx:O,subTexelX:N,fullRebuild:(B&1)!==0,layer:U,clip:de},W)}e+=G;break}case P.HEATMAP_FIELD:{let s=Et(n,r,e);if(e=s.next,s.p&&y&&typeof y.heatField=="function"&&y.heatField(s.p,s.data),a.buffer!==v)return;break}case P.HEATMAP_BOOK_SYNC:{let s=_t(n,r,e);e=s.next,s.p&&y&&typeof y.heatBook=="function"&&y.heatBook(s.p);break}case P.HEATMAP_DEPTH:{let s=yt(n,r,e);e=s.next,s.p&&y&&typeof y.heatDepth=="function"&&y.heatDepth(s.p,s.col);break}case P.OVERLAY:{e+=3,L&&(L.setClip(null),L.flush(),L=null);break}case P.OB_HEATMAP:{let s=n.getUint32(e,!0);e+=4;let d=n.getUint32(e,!0);e+=4;let m=n.getFloat32(e,!0);e+=4;let l=n.getFloat32(e,!0);e+=4;let f=n.getFloat32(e,!0);e+=4;let h=n.getFloat32(e,!0);e+=4;let b=r[e],p=r[e+1],_=r[e+2],F=r[e+3];e+=4;let T=n.getFloat32(e,!0);e+=4;let w=n.getUint32(e,!0);e+=4,e+=1;let I=s*d*2;if(e+I>r.byteLength){e=r.byteLength;break}y&&typeof y.obHeatmap=="function"&&y.obHeatmap({cols:s,rows:d,destX:m,destY:l,destW:f,destH:h,bgR:b,bgG:p,bgB:_,bgA:F,alphaMul:T,lutSeq:w},I>0?new Uint8Array(r.buffer,r.byteOffset+e,I):null),e+=I;break}default:e=i;break}}if(te&&u){let he=z.canvas.width/c,s=z.canvas.height/c;z.drawImage(u.getCanvas(),0,0,he,s),u.invalidate()}L&&L.flush()}var vo=`#version 300 es
in vec2 aPos;
uniform vec4 uRect;
out vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(mix(uRect.xy, uRect.zw, aPos), 0.0, 1.0);
}`,So=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uCells;
uniform sampler2D uLut;
uniform vec2 uGrid;
uniform float uAlpha;
uniform float uPool;
out vec4 outColor;
const int MAX_POOL = 32;
void main() {
  float col = clamp(floor(vUv.x * uGrid.x), 0.0, uGrid.x - 1.0);
  float row0 = floor(vUv.y * uGrid.y);
  int pool = int(clamp(uPool, 1.0, float(MAX_POOL)));
  float halfPool = floor(float(pool) * 0.5);
  float best = 0.0;
  float side = 0.0;
  for (int k = 0; k < MAX_POOL; k++) {
    if (k >= pool) break;
    float r = row0 + float(k) - halfPool;
    if (r < 0.0 || r >= uGrid.y) continue;
    vec2 c = texture(uCells, (vec2(col, r) + 0.5) / uGrid).rg;
    if (c.r > best) { best = c.r; side = c.g; }
  }
  if (best <= 0.0) discard;
  vec4 lut = texture(uLut, vec2((best * 255.0 + 0.5) / 256.0, side > 0.5 ? 0.75 : 0.25));
  outColor = vec4(lut.rgb, lut.a * uAlpha);
}`;function Mt(t,a,o){let i=t.createShader(a);if(t.shaderSource(i,o),t.compileShader(i),!t.getShaderParameter(i,t.COMPILE_STATUS)){let u=t.getShaderInfoLog(i);throw t.deleteShader(i),new Error(`ob shader compile failed: ${u}`)}return i}function Pt(t,a={}){let o=null,i=null,u=null,R=null,E=null,y=null,v=null,n=null,r=null,e=null,A=-1,D=1,x=1,X=1,c=!1;try{o=t.getContext("webgl2",{alpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1,desynchronized:!1,premultipliedAlpha:!1})}catch{o=null}if(o)try{let C=Mt(o,o.VERTEX_SHADER,vo),L=Mt(o,o.FRAGMENT_SHADER,So);if(i=o.createProgram(),o.attachShader(i,C),o.attachShader(i,L),o.linkProgram(i),o.deleteShader(C),o.deleteShader(L),!o.getProgramParameter(i,o.LINK_STATUS))throw new Error(`ob program link failed: ${o.getProgramInfoLog(i)}`);u=o.createVertexArray(),o.bindVertexArray(u),R=o.createBuffer(),o.bindBuffer(o.ARRAY_BUFFER,R),o.bufferData(o.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),o.STATIC_DRAW);let z=o.getAttribLocation(i,"aPos");o.enableVertexAttribArray(z),o.vertexAttribPointer(z,2,o.FLOAT,!1,0,0),o.bindVertexArray(null),E=o.createTexture(),o.bindTexture(o.TEXTURE_2D,E);for(let[te,oe]of[[o.TEXTURE_MIN_FILTER,o.NEAREST],[o.TEXTURE_MAG_FILTER,o.NEAREST],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,te,oe);y=o.createTexture(),o.bindTexture(o.TEXTURE_2D,y);for(let[te,oe]of[[o.TEXTURE_MIN_FILTER,o.NEAREST],[o.TEXTURE_MAG_FILTER,o.NEAREST],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,te,oe);v=o.getUniformLocation(i,"uRect"),n=o.getUniformLocation(i,"uGrid"),r=o.getUniformLocation(i,"uAlpha"),e=o.getUniformLocation(i,"uPool"),o.useProgram(i),o.uniform1i(o.getUniformLocation(i,"uCells"),0),o.uniform1i(o.getUniformLocation(i,"uLut"),1),o.disable(o.DEPTH_TEST),o.enable(o.BLEND),o.blendFunc(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA),o.pixelStorei(o.UNPACK_ALIGNMENT,1),x=t.width,X=t.height,o.viewport(0,0,x,X),c=!0}catch(C){console.warn("[ObWebgl] init failed:",C?.message||C),c=!1}o&&typeof t.addEventListener=="function"&&t.addEventListener("webglcontextlost",C=>{C.preventDefault(),c=!1;try{a.onContextLost?.()}catch{}});function de(C){if(C===A)return;let L=a.fetchLut?.();!L||L.length<512*4||(o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,y),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,256,2,0,o.RGBA,o.UNSIGNED_BYTE,L),A=C)}return{get available(){return c},obHeatmap(C,L){if(!c||(o.viewport(0,0,x,X),o.clearColor(C.bgR/255,C.bgG/255,C.bgB/255,C.bgA/255),o.clear(o.COLOR_BUFFER_BIT),!C.cols||!C.rows||!L||C.destW<=0||C.destH<=0)||L.length<C.cols*C.rows*2)return;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,E),o.texImage2D(o.TEXTURE_2D,0,o.RG8,C.cols,C.rows,0,o.RG,o.UNSIGNED_BYTE,L),de(C.lutSeq);let z=C.destX*D/x*2-1,te=(C.destX+C.destW)*D/x*2-1,oe=1-C.destY*D/X*2,he=1-(C.destY+C.destH)*D/X*2;o.useProgram(i),o.bindVertexArray(u),o.uniform4f(v,z,he,te,oe),o.uniform2f(n,C.cols,C.rows),o.uniform1f(r,C.alphaMul),o.uniform1f(e,Math.min(32,Math.max(1,Math.ceil(C.rows/Math.max(C.destH*D,1))))),o.drawArrays(o.TRIANGLE_STRIP,0,4),o.bindVertexArray(null)},resize(C,L,z){x=Math.max(1,C),X=Math.max(1,L),D=z>0?z:1,c&&o.viewport(0,0,x,X)},destroy(){if(c=!1,!!o){try{o.deleteTexture(E),o.deleteTexture(y),o.deleteBuffer(R),o.deleteVertexArray(u),o.deleteProgram(i),o.getExtension("WEBGL_lose_context")?.loseContext()}catch{}o=null}}}}function Ct(t,a,o){let i=t&&t[a];typeof i=="function"&&i.apply(t,o||[])}var It=Object.freeze({COL:0,PRICE:1,BID:2,ASK:3,BUY:4,SELL:5,SESS_BUY:6,SESS_SELL:7,TIME_MS:8,CUM:9,PEAK_BID:10,PEAK_ASK:11,LTQ:12,LTQ_AGE:13,LTQ_BUY:14,IMB:15,IMB_BUY:16,PULL:17,PULL_AGE:18,PULL_BID:19,ABSORB:20,MARKER:21,WALL:22,LEN:23});function Dt(t){if(!t||!t.length)return"";let a="";for(let o=0;o<t.length;o++){let i=o===It.LTQ_AGE||o===It.PULL_AGE?Math.floor(t[o]/250):t[o];a+=`${i}|`}return a}var We=null,Ce=null,pe=null;async function xo(){let t=typeof globalThis>"u"?null:globalThis,a=t&&t.__mrdWasmResp;if(!a)return null;t.__mrdWasmResp=null;try{let o=await a;return o&&o.ok?o:null}catch{return null}}function Lo(){if(typeof WorkerGlobalScope>"u"||!self.location?.search)return null;let t=a=>new URL(a+self.location.search,self.location.href).href;return{glue:t("./chart_engine.js"),wasm:t("./chart_engine_bg.wasm")}}var Ut=null,Mo=!1;function Po(){return!!Ut&&typeof WorkerGlobalScope>"u"&&globalThis.crossOriginIsolated===!0&&typeof SharedArrayBuffer<"u"}async function Co(){let t=new URL(Ut,globalThis.location?.href),a=new URL(t.pathname.replace(/\.js$/,"_bg.wasm")+t.search,t),o=await import(t.href);return await o.default({module_or_path:a.href}),o}async function Bt(){return We?{module:We,memory:Ce}:pe||(pe=(async()=>{let t=globalThis.__mrdBoot;if(t?.("engine"),Po())try{let R=await Co();return Ce=R.wasm_memory(),We=R,Mo=!0,t?.("engineReady"),{module:R,memory:Ce}}catch(R){console.warn("[mrd-chart] shared-memory engine failed, using the standard build:",R?.message||R)}let a=Lo(),o=a?await import(a.glue):await import("./chart_engine.js"),i=a?null:await xo(),u=a?a.wasm:i;try{await(u?o.default({module_or_path:u}):o.default())}catch(R){console.warn("[mrd-chart] WebAssembly streaming init failed, retrying with arrayBuffer fallback:",R);let E=a?a.wasm:new URL("./chart_engine_bg.wasm",import.meta.url),y=await fetch(E);if(!y.ok)throw new Error(`gamma-chart: engine file request failed (${y.status} ${y.statusText}) at ${E}`);let v=await y.arrayBuffer(),n=new Uint8Array(v,0,Math.min(4,v.byteLength));if(n[0]!==0||n[1]!==97||n[2]!==115||n[3]!==109)throw new Error(`gamma-chart: ${E} did not return the engine file (got HTML or a 404 page). With Vite, add optimizeDeps: { exclude: ['gamma-chart'] } to vite.config. See https://github.com/fliang0099/gamma-chart#readme`);await o.default(v)}return Ce=o.wasm_memory(),We=o,t?.("engineReady"),{module:o,memory:Ce}})(),pe.catch(()=>{pe=null}),pe)}async function Nt(t){if(!Array.isArray(t)||!t.length||typeof FontFace!="function"||!self.fonts)return;let a=!1,o=new Promise(u=>setTimeout(()=>{a=!0,u()},1500)),i=t.map(async u=>{try{let R={weight:u.weight,style:u.style};u.unicodeRange&&(R.unicodeRange=u.unicodeRange);let E=new FontFace(u.family,`url(${u.src})`,R);await E.load(),a||self.fonts.add(E)}catch{}});await Promise.race([Promise.all(i),o])}function Ot(t){let a=t.get_hover_price();return a>0?{price:a,qty:t.get_hover_qty(),side:t.get_hover_side()===2?"ask":"bid"}:null}var Io={OrderbookEngine:{gl:!0,readState(t){let a=Ot(t),o=null;if(t.is_range_active()){let i=t.get_range_low_price(),u=t.get_range_high_price();u>i&&(o={low:i,high:u,delta:u-i,deltaPct:i>0?(u-i)/i*100:0,bidQty:t.get_range_bid_qty(),askQty:t.get_range_ask_qty(),ticks:t.get_range_tick_count(),mode:t.get_range_mode()===2?"hover":"measure"})}return{hover:a,range:o}},sig:t=>`${t.hover?`${t.hover.price}|${t.hover.qty}|${t.hover.side}`:""}#${t.range?`${t.range.low}|${t.range.high}|${t.range.bidQty}|${t.range.askQty}|${t.range.mode}`:""}`,clickHover:Ot},DomLadderEngine:{gl:!0,lut:"dom",readState(t){let a=t.get_hover_price();return{hover:a>0?{price:a,side:t.get_hover_side()===1?"ask":"bid"}:null,info:a>0&&typeof t.hover_row_info=="function"?t.hover_row_info():null,viewLocked:t.is_view_locked(),m1:t.momentum_1m(),buy1m:t.buy_volume_1m(),sell1m:t.sell_volume_1m(),map:typeof t.ladder_view_map=="function"?t.ladder_view_map():null,lanes:typeof t.ladder_lane_map=="function"?t.ladder_lane_map():null,colScroll:typeof t.column_scroll_state=="function"?t.column_scroll_state():null}},sig:t=>{let a=t.map,o=a&&a.length?`${a.length}|${a[0]}|${a[1]}|${a[2]}|${a[3]}|${a[a.length-1]}`:"",i=t.lanes,u=i&&i.length?i.join("|"):"",R=t.colScroll,E=R&&R.length>=2?`${R[0]}|${R[1]}`:"";return`${t.hover?`${t.hover.price}|${t.hover.side}`:""}#${t.viewLocked}#${t.m1}|${t.buy1m}|${t.sell1m}#${o}#${u}#${E}#${Dt(t.info)}`},clickHover(t){let a=t.get_hover_price();return a>0?{price:a,side:t.get_hover_side()===1?"ask":"bid"}:null}},MboScannerEngine:{gl:!1,selfPaced:!0,idleTickMs:250,readState(t){try{return JSON.parse(t.status_json())}catch{return{}}},sig:t=>`${t.rows}|${t.live}|${t.since}|${t.sort}|${t.desc}|${Math.floor((t.frames||0)/500)}|${(t.quietMs||0)>5e3}`,clickHover:()=>null,ports:{s:"mbo_summary",e:"mbo_events"}}},Ie=new Map,H=null,Z=null,ct=null,kt=null,Y=null,q=null,Q=null,se=null,ie=1,Fe=!1,Ye=!1,ee=!1,Ue=!1,we=!1,Ee=!0,fe=null,gt="",Gt=typeof self.requestAnimationFrame=="function",ze=!0,st=0,Do=1500;function ye(t,a,o){try{self.postMessage({t,...a},o||[])}catch{}}function Ae(t){ee||(ee=!0,Ve(),ye("dead",{err:String(t&&t.message?t.message:t)}))}function ae(){Ye||!Fe||ee||we||fe!==null||ze&&(fe=Gt?self.requestAnimationFrame(ut):setTimeout(ut,16))}function Ve(){ue!==null&&(clearTimeout(ue),ue=null),fe!==null&&(Gt?self.cancelAnimationFrame(fe):clearTimeout(fe),fe=null)}var ue=null;function Uo(){Ye||!Fe||ee||we||!ze||fe!==null||ue!==null||(ue=setTimeout(()=>{ue=null,ut()},Z.idleTickMs))}function De(){Ee=!0,ae()}function Ht(){try{q.save(),q.setTransform(1,0,0,1,0,0),q.clearRect(0,0,Y.width,Y.height),q.fillStyle="#787b86",q.font=`600 ${Math.round(12*ie)}px ui-monospace, 'SF Mono', Menlo, Consolas, monospace`,q.textAlign="center",q.textBaseline="middle",q.fillText("Enterprise license required",Y.width/2,Y.height/2),q.restore()}catch{}}function lt(){if(ee)return!1;if(we)return Ht(),!0;try{if(H.render()>0){let a=H.get_command_buffer_ptr(),o=H.get_command_buffer_len();q.save(),q.setTransform(1,0,0,1,0,0),q.clearRect(0,0,Y.width,Y.height),q.restore(),Lt(q,ct,a,o,null,null,null,se)}return!0}catch(t){return t instanceof WebAssembly.RuntimeError&&Ae(t),!1}}function ut(){if(fe=null,Ye||!Fe||ee||we)return;let t=!1;try{H.set_now_ms?.(Date.now()),t=Ee||H.is_dirty()}catch(i){Ae(i);return}ue!==null&&(clearTimeout(ue),ue=null);let a=Ue&&st>0&&Date.now()-st>Do;t&&Ue&&!a?Ee=!0:t&&(Ee=!lt(),No());let o=Ee;if(!o)try{o=Z.selfPaced?H.wants_frame():H.is_dirty()}catch{o=!1}o?ae():Z.idleTickMs&&Uo()}function Bo(){if(ee||!Y)return null;let t=Y.width,a=Y.height;if(!(t>0)||!(a>0)||!lt())return null;try{let o=new OffscreenCanvas(t,a),i=o.getContext("2d");return i?(se&&Q&&i.drawImage(Q,0,0),i.drawImage(Y,0,0),o.transferToImageBitmap()):null}catch{return null}}function No(){if(ee||!Z)return;let t=null;try{t=Z.readState(H)}catch{return}let a=Z.sig(t);a!==gt&&(gt=a,ye("state",t,t.map&&t.map.buffer?[t.map.buffer]:[]))}function Oo(){try{H?.set_render_backend(0)}catch{}try{se?.destroy()}catch{}se=null,De()}function go(){if(!(!Q||!Z.gl||typeof H.set_render_backend!="function"))try{let t=Z.lut==="dom"?()=>H.dom_lut_rgba():()=>H.ob_lut_rgba(),a=Pt(Q,{fetchLut:t,onContextLost:Oo});if(!a.available){a.destroy();return}a.resize(Q.width,Q.height,ie),se=a,H.set_render_backend(1)}catch(t){console.warn("[PanelEngine/worker] GL band unavailable, using Canvas2D:",t?.message||t),se=null}}function Re(t,a){if(!(ee||!H))try{Ct(H,t,a),Ee=!0}catch(o){o instanceof WebAssembly.RuntimeError&&Ae(o)}}async function ko(t){if(Z=Io[t.engine],!Z)throw new Error(`unknown panel engine: ${t.engine}`);Y=t.canvas,Q=t.gl||null,ie=t.dpr||1,we=!!t.blocked;let[{module:a,memory:o}]=await Promise.all([Bt(),Nt(t.opts.fonts)]);ct=o,kt=a,q=Y.getContext("2d"),q.setTransform(ie,0,0,ie,0,0);let i=a[t.engine];if(typeof i!="function")throw new Error(`engine missing in wasm: ${t.engine}`);H=new i(t.cssW,t.cssH);try{H.set_license_token?.(t.opts.licenseToken||"",Date.now(),t.opts.host||"")}catch(u){console.warn("[PanelEngine/worker] set_license_token failed:",u.message)}for(let[u,R]of t.opts.boot||[])Re(u,R);go(),we&&Ht(),ye("ready",{})}self.onmessage=t=>{let a=t.data;if(a)switch(a.t){case"init":ko(a).catch(o=>Ae(o));return;case"call":Re(a.m,a.a),ae();return;case"calls":for(let[o,i]of a.batch)Re(o,i);ae();return;case"query":{let o=null;try{let i=H&&H[a.m];typeof i=="function"&&(o=i.apply(H,a.a||[]))}catch{o=null}ye("reply",{id:a.id,v:o});return}case"capture":{let o=Bo();ye("reply",{id:a.id,v:o},o?[o]:[]);return}case"domVol":{let o=a.flat;if(!o)return;for(let i=0;i+2<o.length;i+=3)Re("push_dom_vol",[o[i],o[i+1],o[i+2]]);ae();return}case"ingest":{if(ee||!H||!a.buf)return;try{H.ingest(new Uint8Array(a.buf))}catch(o){o instanceof WebAssembly.RuntimeError&&Ae(o);return}ae();return}case"mbo":{let o=a.flat;if(!o)return;Re("set_mbo_blocks",[o]),ae();return}case"port":{let o=Ie.get(a.key);if(o){o.onmessage=null;try{o.close()}catch{}Ie.delete(a.key)}let i=Z?.ports;if(!a.port||!i)return;Ie.set(a.key,a.port),a.port.onmessage=u=>{let R=u.data,E=R&&i[R.t];!E||!R.f||(Re(E,[a.key,R.f]),ae())};return}case"click":{if(ee||!H)return;let o=null;try{H.set_hover(a.x,a.y),o=Z.clickHover(H)}catch{return}Ee=!0,ae(),o&&ye("click",{hover:o});return}case"resize":{if(ee||!H)return;ie=a.dpr||1;let o=Y.width!==a.bufW||Y.height!==a.bufH;Y.width!==a.bufW&&(Y.width=a.bufW),Y.height!==a.bufH&&(Y.height=a.bufH),q.setTransform(ie,0,0,ie,0,0),Q&&(Q.width!==a.bufW&&(Q.width=a.bufW),Q.height!==a.bufH&&(Q.height=a.bufH),se?.resize(a.bufW,a.bufH,ie));try{H.resize(a.cssW,a.cssH)}catch(i){Ae(i);return}o&&lt(),De();return}case"life":if(a.v==="start")Fe=!0,De();else if(a.v==="stop")Fe=!1,Ve();else if(a.v==="destroy"){Ye=!0,Fe=!1,Ve();for(let o of Ie.values()){o.onmessage=null;try{o.close()}catch{}}Ie.clear();try{se?.destroy()}catch{}se=null;try{H?.free()}catch{}H=null}return;case"vis":ze=!!a.v,ze?De():Ve();return;case"busy":Ue=!!a.v,st=Ue?Date.now():0,Ue||De();return;case"heap":{let o=0;try{o=kt?.wasm_heap_used?.()||0}catch{}ye("heap",{bytes:ct?.buffer?.byteLength||0,used:o});return}default:}};