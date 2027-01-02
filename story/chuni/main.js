// 「授業中、俺だけが世界の異変に気づいた」 3Dシーンと演出
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { human, POSE, mixPose, poseWith } from '../lib/human.js';

const W = 1080, H = 1920;
const TM = await (await fetch('chuni/out/timed.json')).json();
const B = {}; TM.beats.forEach(b => B[b.id] = b);
const ST = id => B[id].start, EN = id => B[id].start + B[id].len;
const TOTAL = TM.total;
await document.fonts.load('900 40px JP'); await document.fonts.load('700 40px JP'); await document.fonts.load('600 40px JP');

// ---------- 道具 ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => 1 - Math.pow(1 - clamp(x), 3);
const ein = x => Math.pow(clamp(x), 3);
const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(12345);
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o));
function mesh(g, m, parent, p, r) { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; if (p) o.position.copy(p); if (r) o.rotation.set(r[0], r[1], r[2]); (parent || scene).add(o); return o; }
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vn3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t; const h = (a, b, c) => hash3(ix + a, iy + b, iz + c);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const fbm3 = (x, y, z, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * vn3(x * f, y * f, z * f); f *= 2.03; a *= .5; } return s; };
function canvasTex(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }

// ---------- 描画の土台 ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.fog = new THREE.FogExp2(0xbfd3e6, 0.0016);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.03, 6000);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.6, 0.85);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, con: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, shadowTint: { value: new THREE.Vector3(0, 0, 0) }, vig: { value: .3 }, grain: { value: .03 }, seed: { value: 0 }, flash: { value: 0 }, fade: { value: 0 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float sat,con,vig,grain,seed,flash,fade;uniform vec3 tint,shadowTint;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
  void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));
   c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;c*=tint;c+=shadowTint*(1.-smoothstep(0.,.5,l));
   vec2 q=vUv-.5;q.x*=.62;c*=1.-vig*smoothstep(.2,.75,length(q));
   c+=(h(vUv*vec2(1080.,1920.))-.5)*grain;c=mix(c,vec3(1.),flash);c*=1.-fade;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`
});
composer.addPass(grade);

// ---------- 光 ----------
const hemi = new THREE.HemisphereLight(0xdfeaff, 0x8a7a66, 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 3.0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.PointLight(0xffffff, 0, 12, 1.5); fill.position.set(0, 2.8, 0); scene.add(fill);
const blueL = new THREE.PointLight(0x58b6ff, 0, 4, 2); scene.add(blueL);           // 紋章・剣の光
const crackL = new THREE.PointLight(0xb070ff, 0, 900, 0); scene.add(crackL);        // 亀裂の中からの光
const rimL = new THREE.DirectionalLight(0x9fd0ff, 0); scene.add(rimL); scene.add(rimL.target);

// ---------- 空 ----------
const cloudTex = (() => {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = x / w * Math.PI * 2, el = (0.5 - y / h) * Math.PI; const px = Math.cos(a) * Math.cos(el) * 3, py = Math.sin(el) * 3 * 2.5, pz = Math.sin(a) * Math.cos(el) * 3;
    let v = fbm3(px + 10, py, pz, 5); v = clamp((v - 0.45) * 2.6); const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t;
})();
const skyU = { storm: { value: 0 }, clouds: { value: cloudTex }, crackDir: { value: V(420, 140, -150).normalize() }, crackGlow: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform float storm,crackGlow;uniform sampler2D clouds;uniform vec3 crackDir;varying vec3 vD;
  void main(){vec3 d=normalize(vD);float e=clamp(d.y,0.,1.);
   vec3 dz=mix(vec3(.18,.42,.85),vec3(.03,.035,.08),storm), dh=mix(vec3(.78,.87,.95),vec3(.22,.16,.28),storm);
   vec3 c=mix(dh,dz,pow(e,.55));
   vec2 uv=vec2(atan(d.z,d.x)/6.2832+.5,.5-asin(clamp(d.y,-1.,1.))/3.1416);
   float cl=texture2D(clouds,uv).r*smoothstep(-.02,.12,d.y);
   float k=max(0.,dot(d,crackDir));
   vec3 cc=mix(vec3(1.,1.,1.),mix(vec3(.12,.12,.18),vec3(.35,.45,.7),pow(k,6.)*crackGlow+.0),storm);
   c=mix(c,cc,cl*mix(.85,.95,storm));
   c+=vec3(.35,.55,1.)*pow(k,900.)*crackGlow*.6+vec3(.4,.2,.6)*pow(k,12.)*crackGlow*.12;
   if(d.y<0.)c=mix(c,dh*.8,clamp(-d.y*4.,0.,1.));
   gl_FragColor=vec4(c,1.);}`
}));
sky.renderOrder = -2; scene.add(sky);

// ---------- 教室 ----------
const room = new THREE.Group(); scene.add(room);
const woodTex = canvasTex(1024, 1024, (g, w, h) => {
  for (let i = 0; i < 16; i++) { const y = i * h / 16; const b = 150 + Math.floor(rng() * 30); g.fillStyle = `rgb(${b},${b * .72 | 0},${b * .48 | 0})`; g.fillRect(0, y, w, h / 16);
    for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(80,50,30,${.05 + rng() * .08})`; g.beginPath(); const yy = y + rng() * h / 16; g.moveTo(0, yy); g.bezierCurveTo(w / 3, yy + rng() * 6 - 3, 2 * w / 3, yy + rng() * 6 - 3, w, yy); g.stroke(); }
    g.fillStyle = 'rgba(40,25,15,.5)'; g.fillRect(0, y, w, 2); const off = rng() * w; g.fillRect(off, y, 2, h / 16); }
}, [3, 3]);
const floorM = std(0xffffff, { map: woodTex, roughness: .45, metalness: 0 });
mesh(new THREE.PlaneGeometry(9, 9), floorM, room, V(0, 0, 0), [-Math.PI / 2, 0, 0]).castShadow = false;
const wallM = std(0xe9e3d6, { roughness: .9 });
const ceilM = std(0xf3f1ea, { roughness: .95 });
mesh(new THREE.PlaneGeometry(9, 9), ceilM, room, V(0, 3, 0), [Math.PI / 2, 0, 0]);
mesh(new THREE.PlaneGeometry(9, 3), wallM, room, V(0, 1.5, -4.5));                          // 前
mesh(new THREE.PlaneGeometry(9, 3), wallM, room, V(0, 1.5, 4.5), [0, Math.PI, 0]);         // 後ろ
mesh(new THREE.PlaneGeometry(9, 3), wallM, room, V(-4.5, 1.5, 0), [0, Math.PI / 2, 0]);    // 廊下側
// 幅木
const baseM = std(0x6b5a48); for (const [p, r] of [[V(0, .05, -4.49), 0], [V(0, .05, 4.49), Math.PI], [V(-4.49, .05, 0), Math.PI / 2]]) mesh(new THREE.BoxGeometry(9, .1, .02), baseM, room, p, [0, r, 0]);
// 黒板
const boardTex = canvasTex(2048, 420, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1f4a36'); gr.addColorStop(1, '#183c2c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${rng() * .04})`; g.fillRect(rng() * w, rng() * h, 30 + rng() * 120, 4 + rng() * 10); }
  g.fillStyle = 'rgba(245,245,235,.92)'; g.font = '700 64px JP'; g.fillText('二次関数のグラフ', 70, 100);
  g.font = '600 72px JP'; g.fillText('y = x² − 4x + 3', 90, 210); g.fillText('頂点 (2, −1)', 90, 310);
  g.strokeStyle = 'rgba(245,245,235,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(760, 380); g.lineTo(1160, 380); g.moveTo(860, 400); g.lineTo(860, 40); g.stroke();
  g.beginPath(); for (let x = -1; x <= 5.01; x += .05) { const y = x * x - 4 * x + 3; const px = 860 + x * 55, py = 330 - y * 32; x < -0.99 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke();
  g.font = '700 60px JP'; g.fillText('問3', 1300, 100); g.font = '600 54px JP'; g.fillText('y = 2x² + 8x + 5 の', 1300, 190); g.fillText('頂点を求めよ。', 1300, 270);
  g.strokeStyle = 'rgba(255,230,120,.9)'; g.lineWidth = 6; g.strokeRect(1280, 30, 690, 290);
});
mesh(new THREE.BoxGeometry(6.2, 1.3, .05), std(0x3b2c22), room, V(0, 1.55, -4.49));
mesh(new THREE.PlaneGeometry(6, 1.2), std(0xffffff, { map: boardTex, roughness: .9 }), room, V(0, 1.55, -4.46));
mesh(new THREE.BoxGeometry(6, .05, .1), std(0x8a8f96, { metalness: .6, roughness: .4 }), room, V(0, .93, -4.42));
// 時計
const clock = new THREE.Group(); clock.position.set(0, 2.55, -4.45); room.add(clock);
mesh(new THREE.CylinderGeometry(.17, .17, .04, 40), std(0xf8f8f8), clock, null, [Math.PI / 2, 0, 0]);
mesh(new THREE.TorusGeometry(.17, .015, 10, 40), std(0x333333), clock);
mesh(new THREE.BoxGeometry(.012, .11, .01), std(0x111111), clock, V(0, .04, .025), [0, 0, -.6]);
mesh(new THREE.BoxGeometry(.01, .14, .01), std(0x111111), clock, V(-.05, .0, .03), [0, 0, 2.0]);
// 教卓
mesh(new RoundedBoxGeometry(1.1, .95, .55, 3, .02), std(0x8a6a4a, { roughness: .5 }), room, V(0, .475, -3.5));
// 後ろのロッカーと掲示板
for (let i = 0; i < 12; i++) mesh(new RoundedBoxGeometry(.7, 1.0, .45, 2, .01), std(i % 2 ? 0x9aa3a8 : 0x939ca2, { metalness: .3, roughness: .5 }), room, V(-3.85 + i * .7, .5, 4.25));
mesh(new THREE.BoxGeometry(3, 1, .02), std(0xa77d4e, { roughness: 1 }), room, V(-1.5, 1.9, 4.48));
for (let i = 0; i < 6; i++) mesh(new THREE.PlaneGeometry(.38, .5), std([0xffffff, 0xfff4d8, 0xe8f2ff][i % 3]), room, V(-2.7 + i * .48, 1.9 + (i % 2) * .08, 4.465), [0, Math.PI, (rng() - .5) * .1]);
// 蛍光灯
const lampM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.2 });
for (const x of [-2.2, 0, 2.2]) for (const z of [-2.5, 0, 2.5]) mesh(new THREE.BoxGeometry(.15, .05, 1.25), lampM, room, V(x, 2.97, z)).castShadow = false;
// 窓側の壁（x=4.5）: 腰壁・柱・欄間・窓ガラス
const sashM = std(0xc9cdd2, { metalness: .7, roughness: .35 });
mesh(new THREE.BoxGeometry(.25, .9, 9), wallM, room, V(4.6, .45, 0));
mesh(new THREE.BoxGeometry(.25, .3, 9), wallM, room, V(4.6, 2.85, 0));
const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, metalness: 0, transmission: 0, transparent: true, opacity: .1, envMapIntensity: .6, depthWrite: false });
const panes = [];
const winZ = [-3.4, -1.15, 1.15, 3.4];
for (const z of [-4.5, -2.275, 0, 2.275, 4.5]) mesh(new THREE.BoxGeometry(.25, 1.8, .2), wallM, room, V(4.6, 1.8, z));
for (const z of winZ) {
  for (const dz of [-.53, .53]) {
    const p = mesh(new THREE.PlaneGeometry(1.0, 1.7), glassM, room, V(4.55 + (dz > 0 ? .03 : 0), 1.8, z + dz), [0, -Math.PI / 2, 0]); p.castShadow = false; p.receiveShadow = false; p.renderOrder = 2; panes.push(p);
    mesh(new THREE.BoxGeometry(.04, 1.75, .04), sashM, room, V(4.55, 1.8, z + dz - .5));
    mesh(new THREE.BoxGeometry(.04, 1.75, .04), sashM, room, V(4.55, 1.8, z + dz + .5));
  }
  mesh(new THREE.BoxGeometry(.06, .05, 2.1), sashM, room, V(4.52, .93, z)); mesh(new THREE.BoxGeometry(.06, .05, 2.1), sashM, room, V(4.52, 2.68, z));
}
// カーテン（柱のところにまとめてある）
const curtM = std(0xe8dcc0, { roughness: 1, side: THREE.DoubleSide });
for (const z of [-4.3, -2.275, 0, 2.275, 4.3]) {
  const g = new THREE.CylinderGeometry(.13, .16, 2.4, 24, 8, true); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), zz = pa.getZ(i), a = Math.atan2(zz, x), f = 1 + .18 * Math.sin(a * 7); pa.setX(i, x * f); pa.setZ(i, zz * f * .6); }
  g.computeVertexNormals(); mesh(g, curtM, room, V(4.35, 1.6, z));
}
// 机と椅子
const deskTop = std(0xc9a77c, { roughness: .45 }), metal = std(0x7d8389, { metalness: .6, roughness: .45 }), chairW = std(0xb48a5c, { roughness: .5 });
const desks = {};
function desk(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); room.add(g);
  mesh(new RoundedBoxGeometry(.65, .03, .46, 2, .008), deskTop, g, V(0, .72, 0));
  mesh(new THREE.BoxGeometry(.6, .12, .4), metal, g, V(0, .63, -.02));
  for (const sx of [-.3, .3]) for (const sz of [-.19, .19]) mesh(new THREE.BoxGeometry(.03, .7, .03), metal, g, V(sx, .35, sz));
  const ch = new THREE.Group(); ch.position.set(0, 0, .45); g.add(ch);
  mesh(new RoundedBoxGeometry(.4, .025, .38, 2, .006), chairW, ch, V(0, .43, 0));
  mesh(new RoundedBoxGeometry(.38, .22, .02, 2, .006), chairW, ch, V(0, .74, .19), [-.08, 0, 0]);
  for (const sx of [-.18, .18]) { mesh(new THREE.BoxGeometry(.025, .43, .025), metal, ch, V(sx, .215, -.16)); mesh(new THREE.BoxGeometry(.025, .85, .025), metal, ch, V(sx, .42, .17)); }
  // 机の上の教科書とノート
  if (rng() > .25) { mesh(new THREE.BoxGeometry(.21, .012, .3), std([0xf4f4f0, 0xe9eef6][rng() * 2 | 0]), g, V(-.12, .742, .03), [0, (rng() - .5) * .3, 0]); mesh(new THREE.BoxGeometry(.2, .02, .27), std([0x2d6cb5, 0xc0392b, 0x27ae60][rng() * 3 | 0]), g, V(.15, .745, -.02), [0, (rng() - .5) * .4, 0]); }
  desks[x + ',' + z] = { g, ch }; return desks[x + ',' + z];
}
const COLS = [-3, -1.5, 0, 1.5, 3], ROWS = [-2.2, -1.1, 0, 1.1, 2.2];
for (const x of COLS) for (const z of ROWS) desk(x, z);

// ---------- 校舎の外・街 ----------
const outside = new THREE.Group(); scene.add(outside);
const GY = -7.4;
const concrete = std(0xd9d5cc, { roughness: .95 }), darkGlass = std(0x2a3540, { roughness: .15, metalness: .6, envMapIntensity: 1 });
// 校舎の正面（x=4.7）: 4階建て、教室（3階、z -4.5..4.5）以外は暗いガラス
for (let f = 0; f < 4; f++) {
  const y0 = GY + f * 3.7;
  mesh(new THREE.BoxGeometry(.3, .9, 70), concrete, outside, V(4.7, y0 + .45, 0));
  mesh(new THREE.BoxGeometry(.4, .8, 70), concrete, outside, V(4.75, y0 + 3.3, 0));
  for (let z = -35; z <= 35; z += 2.275) mesh(new THREE.BoxGeometry(.32, 2.0, .22), concrete, outside, V(4.72, y0 + 1.9, z));
  if (f === 2) { for (const zz of [-20, 20]) mesh(new THREE.BoxGeometry(.05, 1.8, 30.5), darkGlass, outside, V(4.62, y0 + 1.8, zz)); }
  else mesh(new THREE.BoxGeometry(.05, 1.8, 70), darkGlass, outside, V(4.62, y0 + 1.8, 0));
}
mesh(new THREE.BoxGeometry(13.5, .4, 70), concrete, outside, V(-2, GY + 14.8, 0));       // 屋上
for (let z = -35; z <= 35; z += 1.2) mesh(new THREE.BoxGeometry(.04, 1.1, .04), metal, outside, V(4.7, GY + 15.5, z));
mesh(new THREE.BoxGeometry(.06, .06, 70), metal, outside, V(4.7, GY + 16.05, 0));
mesh(new THREE.BoxGeometry(.3, 14.8, 70), concrete, outside, V(-8.6, GY + 7.4, 0));     // 裏側
// 4階の床（教室の天井の上）
mesh(new THREE.BoxGeometry(13, .6, 9.2), concrete, outside, V(-2, 3.3, 0));
// 校庭
const yardTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#b59a74'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${rng() > .5 ? '255,240,210' : '90,70,50'},${rng() * .12})`; g.fillRect(rng() * w, rng() * h, 3, 3); } g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2, h / 2, w * .38, h * .25, 0, 0, Math.PI * 2); g.stroke(); });
const yard = mesh(new THREE.PlaneGeometry(120, 120), std(0xffffff, { map: yardTex, roughness: 1 }), outside, V(66, GY, 0), [-Math.PI / 2, 0, 0]); yard.castShadow = false;
mesh(new THREE.PlaneGeometry(8000, 8000), std(0x58624a, { roughness: 1 }), outside, V(0, GY - .05, 0), [-Math.PI / 2, 0, 0]).castShadow = false;
// 木
const leaf = std(0x3f6b35, { roughness: .9 }), trunk = std(0x5a4130);
for (let i = 0; i < 40; i++) { const x = 8 + rng() * 116, z = (rng() > .5 ? 1 : -1) * (58 + rng() * 6); const s = 3 + rng() * 2; mesh(new THREE.CylinderGeometry(.2, .3, s, 8), trunk, outside, V(x, GY + s / 2, z)); mesh(new THREE.IcosahedronGeometry(s * .7, 1), leaf, outside, V(x, GY + s * 1.2, z)); }
for (let i = 0; i < 18; i++) { const z = -55 + i * 6.5, x = 126 + rng() * 3, s = 3 + rng() * 2; mesh(new THREE.CylinderGeometry(.2, .3, s, 8), trunk, outside, V(x, GY + s / 2, z)); mesh(new THREE.IcosahedronGeometry(s * .7, 1), leaf, outside, V(x, GY + s * 1.2, z)); }
// 街（インスタンス）
{
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, .5, 0);
  const N = 900; const im = new THREE.InstancedMesh(g, std(0xffffff, { roughness: .8, metalness: .1 }), N); const M = new THREE.Matrix4(); const col = new THREE.Color();
  let k = 0; while (k < N) { const a = (rng() - .5) * Math.PI * 1.3, r = 260 + rng() * 900; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (x < 130) continue;
    const h = 5 + Math.pow(rng(), 3) * 50 * (r < 450 ? .35 : 1), w = 8 + rng() * 18; M.compose(V(x, GY, z), new THREE.Quaternion(), V(w, h, w * (.6 + rng()))); im.setMatrixAt(k, M); col.setHSL(.08 + rng() * .5, .08, .55 + rng() * .3); im.setColorAt(k, col); k++; }
  im.castShadow = false; im.receiveShadow = false; outside.add(im);
}
// 山
for (let i = 0; i < 9; i++) { const a = -.9 + i * .22, r = 1900; mesh(new THREE.ConeGeometry(300 + rng() * 200, 200 + rng() * 180, 7), std(0x4d5d6b, { roughness: 1, flatShading: true }), outside, V(Math.cos(a) * r, GY + 80, Math.sin(a) * r)).castShadow = false; }

// ---------- 空の亀裂（マスク・裏の闇・光る縁） ----------
const CR = V(420, 140, -150), CRS = 170; // 中心と大きさ（1単位 = 170m）
const crackPts = [[-.05, 1.0], [.04, .82], [-.06, .66], [.05, .5], [-.02, .33], [.07, .17], [0, 0], [-.06, -.16], [.04, -.32], [-.05, -.48], [.06, -.62], [-.03, -.8], [.04, -1.0]];
const crackT = crackPts.map((p, i) => Math.abs(i - 6) / 6);
const crackGLSL = `
uniform vec2 P[13];uniform float PT[13];uniform float uReveal,uOpen,uTime,uGlow;varying vec2 vUv;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float crack(vec2 p,out float tt){float d=1e9;tt=1.;
 for(int i=0;i<12;i++){vec2 a=P[i],b=P[i+1];float ta=PT[i],tb=PT[i+1];
  float lo=0.,hi=1.;
  if(ta<tb){if(uReveal<ta)continue;hi=clamp((uReveal-ta)/(tb-ta),0.,1.);}else{if(uReveal<tb)continue;lo=clamp((ta-uReveal)/(ta-tb),0.,1.);}
  vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),lo,hi);float dd=length(pa-ba*h);
  if(dd<d){d=dd;tt=mix(ta,tb,h);}}
 return d;}
float hole(vec2 p,out float d,out float tt){d=crack(p,tt);d+=(vn(p*38.)-.5)*.018+(vn(p*9.)-.5)*.03;
 float w=uOpen*(1.-tt*tt)*(.75+.5*vn(p*5.+3.));return d-w;}
`;
const crackU = { P: { value: crackPts.map(p => new THREE.Vector2(p[0], p[1])) }, PT: { value: crackT }, uReveal: { value: 0 }, uOpen: { value: 0 }, uTime: { value: 0 }, uGlow: { value: 1 } };
const vsUv = 'varying vec2 vUv;void main(){vUv=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const crackG = new THREE.Group(); crackG.position.copy(CR); crackG.rotation.y = -Math.PI / 2; scene.add(crackG); // ローカル +z が校舎側（-x）
const maskM = new THREE.ShaderMaterial({ uniforms: crackU, vertexShader: vsUv, colorWrite: false, depthWrite: true, fog: false,
  fragmentShader: crackGLSL + 'void main(){float d,tt;if(hole(vUv,d,tt)<0.)discard;gl_FragColor=vec4(0);}' });
const maskMesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * CRS, 2 * CRS), maskM); maskMesh.renderOrder = -1; crackG.add(maskMesh);
const voidM = new THREE.ShaderMaterial({ uniforms: crackU, vertexShader: vsUv, fog: false,
  fragmentShader: crackGLSL + `void main(){vec2 p=vUv*1.6;float n=vn(p*4.+vec2(0.,uTime*.3))*.6+vn(p*9.-uTime*.2)*.3+vn(p*21.)*.1;
   vec3 c=mix(vec3(.01,.0,.02),vec3(.45,.04,.12),smoothstep(.45,.8,n))+vec3(.12,.02,.2)*(1.-length(vUv))*.5;gl_FragColor=vec4(c,1.);}` });
const voidMesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * CRS * 1.4, 2 * CRS * 1.4), voidM); voidMesh.position.z = -160; crackG.add(voidMesh);
const glowM = new THREE.ShaderMaterial({ uniforms: crackU, vertexShader: vsUv, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  fragmentShader: crackGLSL + `void main(){float d,tt;float e=hole(vUv,d,tt);if(e<0.)discard;
   float core=exp(-e/.0018)*2.2,halo=exp(-e/.008)*.35,far=exp(-e/.04)*.05;vec3 c=vec3(.75,.9,1.)*core+vec3(.35,.6,1.)*halo+vec3(.5,.3,.9)*far;
   float vis=step(d,uOpen+.5)*smoothstep(0.,.05,uReveal);gl_FragColor=vec4(c*vis*uGlow,1.);}` });
const glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * CRS, 2 * CRS), glowM); glowMesh.position.z = .5; glowMesh.renderOrder = 3; crackG.add(glowMesh);

// ---------- 謎の生物 ----------
const mon = new THREE.Group(); scene.add(mon);
const monM = std(0x1d1922, { roughness: .7, metalness: .25, vertexColors: true });
function blob(r, sc, amp, fr, seed) {
  const g = new THREE.IcosahedronGeometry(r, 6); const pa = g.attributes.position; const cols = [];
  for (let i = 0; i < pa.count; i++) { const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)); const n = fbm3(v.x * fr + seed, v.y * fr, v.z * fr, 4); const ridge = 1 - Math.abs(vn3(v.x * fr * 2.5, v.y * fr * 2.5 + seed, v.z * fr * 2.5) * 2 - 1);
    v.multiplyScalar(1 + amp * (n - .5) + amp * .4 * ridge * ridge); pa.setXYZ(i, v.x * sc[0], v.y * sc[1], v.z * sc[2]); const c = .55 + .6 * n; cols.push(c * .9, c * .85, c); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
}
const skullG = blob(1, [20, 16, 34], .35, 1.6, 1);
mesh(skullG, monM, mon, V(0, 0, 0));
mesh(blob(1, [13, 9, 20], .3, 2, 4), monM, mon, V(0, -3, 26));     // 鼻づら
for (const sx of [-1, 1]) mesh(blob(1, [6, 4, 14], .4, 2.5, 7 + sx), monM, mon, V(9 * sx, 7, 14), [0.2, .3 * sx, 0]); // 眉の張り出し
const jaw = new THREE.Group(); jaw.position.set(0, -9, 4); mon.add(jaw);
mesh(blob(1, [14, 5, 28], .35, 2, 9), monM, jaw, V(0, -3, 18));
const toothM = std(0xd8ccb0, { roughness: .4 });
for (let i = 0; i < 18; i++) { const a = i / 17, sx = i % 2 ? 1 : -1, z = 8 + a * 32; mesh(new THREE.ConeGeometry(1.1, 5 + 3 * Math.sin(a * 3), 6), toothM, mon, V(sx * (9.5 - a * 5.5), -11, z), [Math.PI, 0, 0]); mesh(new THREE.ConeGeometry(1, 4, 6), toothM, jaw, V(sx * (9 - a * 5), 0, z - 4)); }
const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 2.2, .6) }); const eyes = [];
for (const [x, y, z, r] of [[10, 3, 30, 2.4], [13, 6, 21, 1.9], [14, 1, 13, 1.5]]) for (const sx of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(r, 20, 14), eyeM, mon, V(x * sx * .82, y, z)); e.scale.set(1.3, .7, 1); eyes.push(e); }
const hornM = std(0x2a2420, { roughness: .5, metalness: .2 });
for (const [sx, y, z, len] of [[1, 12, -8, 1], [-1, 12, -8, 1], [1, 6, -16, .8], [-1, 6, -16, .8], [1, 15, 2, .6], [-1, 15, 2, .6]]) {
  const c = new THREE.CatmullRomCurve3([V(8 * sx, y, z), V(18 * sx * len + 8 * sx, y + 14 * len, z - 10 * len), V(22 * sx * len + 8 * sx, y + 30 * len, z - 28 * len), V(16 * sx * len + 8 * sx, y + 40 * len, z - 44 * len)]);
  const g = new THREE.TubeGeometry(c, 24, 1, 10); const pa = g.attributes.position; // 先を細く
  const cnt = pa.count; for (let i = 0; i < cnt; i++) { const t = Math.floor(i / 11) / 24; const p = c.getPoint(t); const v = V(pa.getX(i), pa.getY(i), pa.getZ(i)).sub(p).multiplyScalar(4.2 * (1 - t * .92)); pa.setXYZ(i, p.x + v.x, p.y + v.y, p.z + v.z); }
  g.computeVertexNormals(); mesh(g, hornM, mon);
}
for (let i = 0; i < 9; i++) mesh(new THREE.ConeGeometry(2.5 - i * .15, 10 - i * .6, 6), hornM, mon, V(0, 15 - i * 1.6, -6 - i * 6), [-.9, 0, 0]);
for (let i = 1; i < 6; i++) mesh(blob(1, [16 - i, 15 - i, 16], .3, 1.4, 20 + i), monM, mon, V(0, -6 - i * 4, -26 - i * 14));
// 亀裂のふちをつかむ手
const claws = [];
for (const [sx, y] of [[1, .45], [-1, -.35]]) {
  const hnd = new THREE.Group(); crackG.add(hnd); hnd.userData = { sx, y };
  mesh(blob(1, [9, 6, 10], .3, 2, 30 + sx), monM, hnd, V(0, 0, 0));
  for (let f = 0; f < 4; f++) { const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V((f - 1.5) * 4, 4, 9), V((f - 1.5) * 5, 2, 16), V((f - 1.5) * 5.5, -4, 18)]); mesh(new THREE.TubeGeometry(c, 12, 1.6, 8), monM, hnd); mesh(new THREE.ConeGeometry(1.4, 6, 6), toothM, hnd, V((f - 1.5) * 5.5, -6, 18), [Math.PI, 0, 0]); }
  claws.push(hnd);
}
mon.rotation.y = -Math.PI / 2; // ローカル +z（顔の前）を校舎の方へ
// 消滅用の粒子
const dustN = 5000; const dustBase = new Float32Array(dustN * 3), dustVel = new Float32Array(dustN * 3);
{ const pa = skullG.attributes.position; for (let i = 0; i < dustN; i++) { const j = Math.floor(rng() * pa.count); dustBase.set([pa.getX(j) * 1.1, pa.getY(j) * 1.1 + (rng() - .5) * 10, pa.getZ(j) * 1.3 + (rng() - .5) * 20], i * 3); dustVel.set([(rng() - .5) * 40, rng() * 30 + 5, (rng() - .5) * 40], i * 3); } }
const spriteTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dustN * 3), 3));
const dustM = new THREE.PointsMaterial({ map: spriteTex, color: new THREE.Color(.45, .75, 1.4), size: 1.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const dust = new THREE.Points(dustGeo, dustM); mon.add(dust);

// ---------- 人物 ----------
const SEAT = (x, z) => V(x, 0, z + .45);
const SIT = poseWith(POSE.sit, { y: [-.32, 0, 0] });
const hero = human({ kind: 'boy', style: 'hero', hair: 0x0d0e14, seed: 3, h: .95 });
const friend = human({ kind: 'boy', style: 'buzz', hair: 0x2a1d14, seed: 5, skin: 0xe8b894 });
const girl = human({ kind: 'girl', hair: 0x1a1210, seed: 7, h: .9, skin: 0xf6d2b8 });
const teacher = human({ kind: 'teacher', style: 'short', hair: 0x2e2c2a, glasses: true, h: 1.0, skin: 0xe2b090 });
[hero, friend, girl, teacher].forEach(p => scene.add(p.root));
const HERO_SEAT = SEAT(3, 1.1), FRIEND_SEAT = SEAT(3, 0), GIRL_SEAT = SEAT(1.5, 0);
const extras = [];
for (const x of COLS) for (const z of ROWS) {
  if ((x === 3 && (z === 1.1 || z === 0)) || (x === 1.5 && z === 0) || (x === -3 && z === 2.2) || (x === 0 && z === 2.2)) continue;
  const g = rng() > .5; const p = human({ kind: g ? 'girl' : 'boy', style: g ? 'long' : (rng() > .5 ? 'boy' : 'buzz'), hair: [0x15110e, 0x2a1d14, 0x3a2a1c][rng() * 3 | 0], seed: 10 + extras.length, h: g ? .88 + rng() * .04 : .9 + rng() * .06, skin: [0xf1c7a5, 0xe8b894, 0xf6d2b8][rng() * 3 | 0] });
  p.seat = SEAT(x, z); p.ph = rng() * 10; p.side = x; scene.add(p.root); extras.push(p);
}
// 手の甲の紋章
const sigilTex = canvasTex(1024, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 5; g.shadowColor = '#fff'; g.shadowBlur = 6;
  g.beginPath(); g.moveTo(0, 30); g.lineTo(w, 30); g.moveTo(0, 226); g.lineTo(w, 226); g.stroke();
  for (let i = 0; i < 8; i++) { const cx = 64 + i * 128; g.beginPath(); g.arc(cx, 128, 58, 0, Math.PI * 2); g.stroke(); g.beginPath();
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + i; g.moveTo(cx + Math.cos(a) * 58, 128 + Math.sin(a) * 58); g.lineTo(cx + Math.cos(a + 2.094) * 58, 128 + Math.sin(a + 2.094) * 58); } g.stroke();
    g.font = '700 34px JP'; g.fillText('ΑΘΛΞΣΦΨΩ'[i], cx - 10, 140); g.beginPath(); g.moveTo(cx + 64, 30); g.lineTo(cx + 64, 70); g.moveTo(cx + 64, 186); g.lineTo(cx + 64, 226); g.stroke(); }
});
sigilTex.wrapS = THREE.RepeatWrapping;
const sigilM = new THREE.MeshBasicMaterial({ map: sigilTex, color: new THREE.Color(.8, 1.8, 4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const sigil = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .2, 32, 1, true), sigilM); sigil.position.y = -.12; hero.arms.r.el.add(sigil);
// 魔法陣（腕の前に浮かぶ）
const circleTex = canvasTex(1024, 1024, (g, w) => {
  const c = w / 2; g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8;
  for (const [r, lw] of [[480, 8], [440, 4], [300, 6], [270, 3], [120, 5]]) { g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke(); }
  g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; const b = a + Math.PI * 2 / 3; g.moveTo(c + Math.cos(a) * 440, c + Math.sin(a) * 440); g.lineTo(c + Math.cos(b) * 440, c + Math.sin(b) * 440); } g.stroke();
  g.font = '700 44px JP'; const rs = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
  for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; g.save(); g.translate(c + Math.cos(a) * 372, c + Math.sin(a) * 372); g.rotate(a + Math.PI / 2); g.fillText(rs[k], -14, 14); g.restore(); }
});
const circleM = new THREE.MeshBasicMaterial({ map: circleTex, color: new THREE.Color(.6, 1.4, 3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const circle = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), circleM); scene.add(circle);
// 光の粒（腕・剣のまわり）
const sparkN = 400; const sparkSeed = Array.from({ length: sparkN }, () => [rng(), rng(), rng(), rng()]);
const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sparkN * 3), 3));
const sparkM = new THREE.PointsMaterial({ map: spriteTex, color: new THREE.Color(1.5, 3, 6), size: .03, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
const sparks = new THREE.Points(sparkGeo, sparkM); sparks.frustumCulled = false; scene.add(sparks);
// 光の剣
const sword = new THREE.Group(); scene.add(sword);
{
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.09, .3); sh.lineTo(.07, 5.2); sh.lineTo(0, 5.9); sh.lineTo(-.07, 5.2); sh.lineTo(-.09, .3); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .03, bevelSize: .02, bevelSegments: 2 }); g.translate(0, 0, -.015);
  sword.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 2.4, 4.2), transparent: true, opacity: 1, fog: false })));
  const halo = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(.2, .45, 1.2), transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.set(3.2, 1.04, 3); sword.add(halo);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(.6, .06, .08), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 4, 8), fog: false })); sword.add(guard);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .3, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 2.5, 5), fog: false })); grip.position.y = -.16; sword.add(grip);
}
// 斬撃の弧
const arcM = new THREE.ShaderMaterial({ uniforms: { p: { value: 0 }, a: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float p,a;varying vec2 vUv;void main(){float x=vUv.x;float head=smoothstep(p-.5,p,x)*step(x,p);float w=1.-abs(vUv.y-.5)*2.;vec3 c=vec3(.6,.85,1.)*6.*pow(w,3.)+vec3(.2,.4,1.)*2.*w;gl_FragColor=vec4(c*head*a,1.);}' });
const arcMesh = new THREE.Mesh(new THREE.RingGeometry(70, 95, 96, 1, 0, Math.PI * 1.1), arcM); scene.add(arcMesh);
// ガラスの破片
const shards = []; const shardM = new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: .05, metalness: .3, transparent: true, opacity: .55, side: THREE.DoubleSide, envMapIntensity: 2 });
for (let i = 0; i < 140; i++) { const g = new THREE.BufferGeometry(); const s = .04 + rng() * .14; g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, s, rng() * s, 0, rng() * s, s, 0], 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, shardM); m.userData = { p: V(4.55, .95 + rng() * 1.7, 1.15 + (rng() - .5) * 2), v: V(4 + rng() * 9, (rng() - .2) * 5, (rng() - .5) * 7), r: V(rng() * 9, rng() * 9, rng() * 9) }; scene.add(m); shards.push(m); }
// 部屋のほこり（光の筋に浮かぶ）
const moteN = 300; const moteGeo = new THREE.BufferGeometry(); const moteBase = Array.from({ length: moteN }, () => [rng() * 5 - .5, rng() * 2.6 + .2, rng() * 8 - 4, rng()]);
moteGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(moteN * 3), 3));
const moteM = new THREE.PointsMaterial({ map: spriteTex, color: 0xfff2d8, size: .018, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending }); const motes = new THREE.Points(moteGeo, moteM); motes.frustumCulled = false; scene.add(motes);
// 窓からの光の筋
const beamM = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,210,.0)'); gr.addColorStop(.3, 'rgba(255,240,210,.5)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); }), transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const beams = []; for (const z of winZ) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 5), beamM); b.position.set(3.2, 1.3, z - .3); b.rotation.set(0, 0, .95); scene.add(b); beams.push(b); }

// ---------- 画面の文字 ----------
const $ = id => document.getElementById(id);
$('title').innerHTML = `<small>SHORT FILM</small>${TM.title.replace('、', '、<br>')}`;
const [e1, e2] = TM.end.split('、'); $('e1').textContent = e1 + '、'; $('e2').textContent = e2;
const dlg = TM.beats.filter(b => b.say);

// ---------- ポーズ ----------
const P_CHIN = poseWith(SIT, { spine: [.18, -.15, 0], neck: [.1, -.25, 0], head: [-.05, -.75, -.1], lSh: [-1.05, 0, -.25], lEl: [-2.25, 0, 0], lHand: [.2, 0, .4], rSh: [-.4, 0, -.05], rEl: [-1.2, 0, 0] });
const P_SITUP = poseWith(SIT, { spine: [0, 0, 0], head: [0, -.9, 0], neck: [0, -.2, 0], rSh: [-.4, 0, -.05], rEl: [-1.1, 0, 0] });
const P_STAND = poseWith(POSE.stand, { head: [.05, -.2, 0], neck: [0, -.15, 0] });
const P_ROLL = poseWith(P_STAND, { rSh: [-.9, 0, .25], rEl: [-1.5, 0, 0], lSh: [-.85, 0, -.35], lEl: [-1.6, 0, 0], head: [.25, 0, 0], spine: [.1, 0, 0] });
const P_ARMUP = poseWith(P_STAND, { rSh: [-1.0, 0, .15], rEl: [-1.7, 0, 0], rHand: [0, 0, 0], rFist: [1.2], lSh: [.1, 0, .15], lEl: [-.2, 0, 0], head: [.15, .15, 0] });
const P_RISE = poseWith(P_STAND, { rSh: [-2.6, 0, -.2], rEl: [-.2, 0, 0], rFist: [1.2], head: [-.1, -.3, 0], spine: [-.05, 0, 0] });
const P_FLY = { root: [-.5, 0, 0], spine: [.2, 0, 0], neck: [-.2, 0, 0], head: [-.2, 0, 0], rSh: [-2.4, 0, .2], rEl: [-.3, 0, 0], rFist: [1.3], lSh: [.6, 0, .5], lEl: [-.6, 0, 0], rHip: [-.6, 0, 0], rKn: [1.3, 0, 0], lHip: [.3, 0, 0], lKn: [.9, 0, 0], y: [0, 0, 0] };
const P_SWING0 = { ...P_FLY, rSh: [-2.9, 0, -.4], rEl: [-.4, 0, 0], spine: [-.2, .3, 0] };
const P_SWING1 = { ...P_FLY, rSh: [-.2, 0, .3], rEl: [-.1, 0, 0], spine: [.5, -.4, 0], lSh: [-.2, 0, .9] };
const P_PANIC = poseWith(POSE.stand, { spine: [-.2, 0, 0], head: [-.25, 0, 0], rSh: [-1.6, 0, -.3], rEl: [-1.7, 0, 0], lSh: [-1.4, 0, .4], lEl: [-1.9, 0, 0] });
const P_SHOUT = poseWith(POSE.stand, { spine: [.12, 0, 0], head: [.05, 0, 0], rSh: [-1.3, 0, .1], rEl: [-.15, 0, 0], lSh: [.1, 0, .1], lEl: [-.3, 0, 0] });
const P_GASP = poseWith(POSE.stand, { spine: [-.06, 0, 0], head: [-.05, 0, 0], lSh: [-.6, 0, -.3], lEl: [-2.3, 0, 0], lHand: [.4, 0, .2], rSh: [-.3, 0, .2], rEl: [-1.6, 0, 0] });
const P_TEACH_W = poseWith(POSE.stand, { rSh: [-2.5, 0, .1], rEl: [-.4, 0, 0], head: [.1, 0, 0] });
const P_TEACH_P = poseWith(POSE.stand, { rSh: [-1.4, 0, -.3], rEl: [-.1, 0, 0], head: [0, 0, 0], spine: [-.03, 0, 0] });
const P_LAUGH = poseWith(SIT, { spine: [.35, 0, 0], head: [-.25, 0, 0], rSh: [-.3, 0, -.2], rEl: [-1.6, 0, 0], lSh: [-.4, 0, .2], lEl: [-1.8, 0, 0] });
const P_SLUMP = poseWith(SIT, { spine: [.3, 0, 0], neck: [.2, 0, 0], head: [.3, 0, 0], rSh: [-.45, 0, -.05], rEl: [-1.3, 0, 0], lSh: [-.45, 0, .05], lEl: [-1.3, 0, 0] });

const place = (P, pos, ry) => { P.root.position.copy(pos); P.root.rotation.set(0, ry, 0); };
const say = (who, t) => { // 口パク（セリフの音量）
  for (const b of dlg) if (b.who === who && t >= b.voAt && t < b.voAt + b.vo) { const e = b.env[Math.floor((t - b.voAt) * 30)] || 0; return Math.min(1, e * 1.1); }
  return 0;
};
const blink = (t, ph = 0) => { const x = (t + ph) % 3.7; return x < .12 ? Math.sin(x / .12 * Math.PI) : 0; };

// ---------- タイムライン ----------
let mode = 'day';
function world(t) {
  const fantasy = t >= ST('crack') && t < ST('l_teach');
  const R = t >= ST('l_teach');
  const crackK = clamp((t - ST('crack')) / 1.8);
  const outsideFight = t >= ST('leap') + .9 && t < ST('return');
  // 空と光
  const storm = R ? 0 : sm((t - ST('crack') - .3) / 2.5) * (t < ST('return') ? 1 : 1 - .5 * sm((t - ST('return')) / 3));
  skyU.storm.value = storm;
  const slashT = ST('slash') + .6;
  const closing = sm((t - slashT - .6) / 1.6);
  crackU.uReveal.value = fantasy ? eout(crackK / .7) * 1.0 : 0;
  crackU.uOpen.value = fantasy ? (sm((t - ST('crack') - 1.0) / 1.0) * .08 + sm((t - ST('monster')) / 2.0) * .1) * (1 - closing) : 0;
  crackU.uTime.value = t;
  crackU.uGlow.value = fantasy ? (1 - closing * .95) * (1 + .15 * Math.sin(t * 7)) : 0;
  crackG.visible = fantasy && t < slashT + 2.6;
  skyU.crackGlow.value = crackG.visible ? 1 - closing : 0;
  scene.fog.color.set(R ? 0xbfd3e6 : 0xbfd3e6).lerp(new THREE.Color(0x2a2236), storm);
  scene.fog.density = .0016 + storm * .0012;
  // 光の設定
  if (R || t < ST('crack')) {
    sun.color.set(0xfff1dc); sun.intensity = R ? 2.2 : 3.2; sun.position.set(3 + 14, 16, -6); sun.target.position.set(1, 0, 0);
    hemi.intensity = R ? 1.15 : .55; hemi.color.set(0xdfeaff); fill.intensity = R ? 6 : 2; lampM.emissiveIntensity = R ? 1.4 : .8;
    renderer.toneMappingExposure = R ? 1.05 : 1.0; scene.environmentIntensity = R ? .9 : .6;
  } else {
    const k = storm;
    sun.color.set(0xfff1dc).lerp(new THREE.Color(0x8fb8ff), k); sun.intensity = lerp(3.2, 2.0, k);
    sun.position.set(3 + 40, 14 + 8 * (1 - k), -15); sun.target.position.set(2, 0, 0);
    hemi.intensity = lerp(.55, .22, k); hemi.color.set(0xdfeaff).lerp(new THREE.Color(0x6a6090), k); fill.intensity = lerp(2, .2, k); lampM.emissiveIntensity = lerp(.8, .05, k);
    renderer.toneMappingExposure = 1.0; scene.environmentIntensity = lerp(.6, .25, k);
  }
  crackL.position.copy(CR).add(V(80, 0, 0)); crackL.intensity = crackG.visible ? 2.5 * (1 - closing) : 0;
  beams.forEach(b => b.visible = !fantasy && !R); beamM.opacity = .09;
  motes.visible = !outsideFight;
  // 怪物
  const mE = sm((t - ST('monster') - .2) / 2.4), mE2 = sm((t - ST('panic')) / 6);
  const dead = t >= slashT;
  mon.visible = fantasy && t >= ST('monster') - .1 && !dead;
  mon.position.copy(CR).add(V(lerp(120, -10, mE) - 40 * mE2, -8 + 6 * Math.sin(t * .7), 10));
  mon.rotation.set(0, -Math.PI / 2 + .12 * Math.sin(t * .4), .05 * Math.sin(t * .5));
  mon.scale.setScalar(1);
  jaw.rotation.x = .08 + say('monster', t) * .45 + (t > ST('monster') + .3 && t < ST('monster') + 2.5 ? .4 * Math.sin(clamp((t - ST('monster') - .3) / 2.2) * Math.PI) : 0);
  eyeM.color.setRGB(8, 2.2, .6).multiplyScalar(.6 + .4 * Math.sin(t * 3) ** 2 + (t > ST('l_legend') ? .6 : 0));
  claws.forEach((c, i) => { const k = sm((t - ST('monster') - .9 - i * .3) / 1.2); c.position.set(c.userData.sx * lerp(.0, .09, k) * CRS, c.userData.y * CRS, lerp(-40, 6, k)); c.rotation.set(-.3, c.userData.sx * .5, 0); c.visible = crackG.visible && t < slashT; c.scale.setScalar(1.4); });
  // 消える粒子
  dust.visible = fantasy && t >= slashT && t < slashT + 3.5;
  if (dust.visible) { const u = t - slashT; const pa = dustGeo.attributes.position; for (let i = 0; i < dustN; i++) { const f = 1 - Math.exp(-u * 1.2); pa.setXYZ(i, dustBase[i * 3] + dustVel[i * 3] * f, dustBase[i * 3 + 1] + dustVel[i * 3 + 1] * f + u * u * 3, dustBase[i * 3 + 2] + dustVel[i * 3 + 2] * f); } pa.needsUpdate = true; dustM.opacity = clamp(1 - u / 3.2); dustM.size = 1.2 + u * .6; mon.visible = true; mon.children.forEach(c => c.visible = c === dust); }
  else mon.children.forEach(c => c.visible = true);
  // 窓ガラス（主人公が割る）
  const broke = fantasy && t >= ST('leap') + .75;
  panes.forEach(p => p.visible = !(broke && Math.abs(p.position.z - 1.15) < .6));
  shards.forEach(s => { const u = t - ST('leap') - .75; s.visible = broke && u < 3; if (!s.visible) return; const sl = .35; const d = s.userData; s.position.copy(d.p).addScaledVector(d.v, u * sl).add(V(0, -4.9 * (u * sl) ** 2, 0)); s.rotation.set(d.r.x * u * sl, d.r.y * u * sl, d.r.z * u * sl); });
  return { fantasy, R, storm, slashT };
}

function people(t, W) {
  const { fantasy, R } = W;
  const tStand = ST('stand'), tRet = ST('return');
  // 先生
  teacher.root.visible = !fantasy || t < ST('crack') + 2;
  if (R) {
    place(teacher, V(-1.3, 0, -3.3), .72);
    const k = sm((t - ST('l_teach') - .3) / .5);
    teacher.set(mixPose(POSE.stand, P_TEACH_P, k));
    teacher.exp.mouth = say('teacher', t); teacher.exp.brow = -.4; teacher.exp.blink = blink(t, 1.3); teacher.applyFace();
  } else {
    place(teacher, V(-.8, 0, -3.9), .25 * Math.sin(t * .4));
    teacher.set(poseWith(P_TEACH_W, { rEl: [-.4 - .2 * Math.sin(t * 6), 0, 0], rSh: [-2.5 + .08 * Math.sin(t * 3), 0, .1 + .05 * Math.sin(t * 2.3)] }));
    teacher.root.rotation.y = Math.PI * 1.0 + .3; teacher.exp.mouth = Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.1)) * .5; teacher.applyFace();
  }
  // 主人公
  hero.root.visible = true; sigil.visible = false; circle.visible = false; sparks.visible = false; sword.visible = false; arcMesh.visible = false; blueL.intensity = 0;
  hero.roll(fantasy && t > tStand + .5 && t < ST('l_teach') ? sm((t - tStand - .6) / .7) : 0);
  hero.exp.blink = blink(t, .4); hero.exp.mouth = say('hero', t) * .7; hero.exp.open = 1; hero.exp.brow = 0; hero.exp.look = [0, 0];
  if (R || t < ST('crack') + .5) {
    place(hero, HERO_SEAT, Math.PI);
    let p = P_CHIN;
    if (R) {
      const k = sm((t - ST('l_teach') - 1.6) / .35);
      p = mixPose(P_CHIN, P_SITUP, k);
      if (t > ST('l_idk') - .2) p = mixPose(P_SITUP, poseWith(P_SLUMP, { head: [.2, 0, 0] }), sm((t - ST('l_idk') + .2) / .4));
      if (t > ST('laugh') + .2) p = mixPose(p, P_SLUMP, sm((t - ST('laugh') - .2) / .6));
      hero.exp.open = .9 + .3 * k; hero.exp.brow = t > ST('l_idk') - .2 ? .8 : -.2 * k; hero.exp.look = t > ST('l_teach') + 1.6 && t < ST('l_idk') ? [.6, 0] : [0, -.6];
    } else { hero.exp.open = .7; }
    hero.set(p);
  } else if (t < tStand) {
    place(hero, HERO_SEAT, Math.PI);
    hero.set(mixPose(P_CHIN, P_SITUP, sm((t - ST('crack') - .5) / .8))); hero.exp.open = .75; hero.exp.brow = .1; hero.applyFace();
  } else if (t < ST('leap')) {
    const ks = sm((t - tStand) / 1.0);
    place(hero, V(3, 0, lerp(1.55, 1.7, ks)), Math.PI - .15 - lerp(0, 1.0, sm((t - ST('l_grad') - .8) / 1.2)));
    let p = mixPose(SIT, P_STAND, ks);
    if (t > tStand + .5) p = mixPose(p, P_ROLL, sm((t - tStand - .5) / .4) * (1 - sm((t - tStand - 1.25) / .3)));
    if (t > ST('sigil') - .2) p = mixPose(p, P_ARMUP, sm((t - ST('sigil') + .2) / .6));
    if (t > ST('l_grad') + 1.6) p = mixPose(p, P_RISE, sm((t - ST('l_grad') - 1.6) / 1.2));
    hero.set(p); hero.exp.open = .72; hero.exp.brow = .15; hero.applyFace();
    // 紋章
    const sk = sm((t - ST('sigil') - .1) / 1.2);
    if (t > ST('sigil')) {
      sigil.visible = true; sigilM.opacity = sk * (.8 + .2 * Math.sin(t * 9)); sigilTex.offset.x = t * .05;
      blueL.position.copy(hero.arms.r.el.getWorldPosition(V(0, 0, 0))).add(V(0, .05, 0)); blueL.intensity = sk * 1.2 * (1 + .2 * Math.sin(t * 11)); blueL.distance = 3;
      sparks.visible = true; sparkSpin(t, hero.arms.r.el.getWorldPosition(V(0, 0, 0)), .25, sk, .5);
    }
    if (t > ST('l_grad') + 1.6) { circle.visible = true; const kc = sm((t - ST('l_grad') - 1.8) / 1.0); circleM.opacity = kc; const hp = hero.arms.r.hand.getWorldPosition(V(0, 0, 0)); circle.position.copy(hp).add(V(0, .25, 0)); circle.rotation.set(-Math.PI / 2, 0, t * .8); circle.scale.setScalar(.2 + 1.3 * eout(kc)); }
  } else if (t < ST('leap') + .9) {
    // 窓へ走って飛び込む
    const u = (t - ST('leap')) / .9;
    place(hero, V(lerp(3, 4.7, ein(u) * .6 + u * .4), lerp(0, .9, sm((u - .45) / .55)), lerp(1.7, 1.25, u)), -Math.PI / 2 + .3 * (1 - u) + Math.PI);
    hero.root.rotation.y = Math.PI / 2; // +x へ向く
    hero.set(mixPose(poseWith(P_STAND, { rSh: [.6, 0, 0], lSh: [-.7, 0, 0], rHip: [-.6, 0, 0], lHip: [.4, 0, 0], lKn: [.6, 0, 0], spine: [.3, 0, 0] }), P_FLY, sm((u - .4) / .6)));
    sigil.visible = true; sigilM.opacity = 1; blueL.intensity = 2; blueL.position.copy(hero.arms.r.el.getWorldPosition(V(0, 0, 0)));
  } else if (t < tRet) {
    // 空中
    sigil.visible = true; sigilM.opacity = 1;
    const u = t - ST('leap') - .9;
    let pos, p = P_FLY;
    if (t < ST('sword')) { pos = V(4.7 + u * 4.5, .9 + u * 2.4 - u * u * .4, 1.25 + u * .8); }
    else { pos = CR.clone().add(V(-210, -95, 40)).add(V(0, Math.sin(t * 1.3) * .5, 0)); }
    place(hero, pos, Math.PI / 2 - .15);
    if (t >= ST('sword')) {
      const ks = sm((t - ST('sword') - .2) / 1.0);
      p = mixPose(P_FLY, poseWith(P_FLY, { rSh: [-1.6, 0, .4], rEl: [-.2, 0, 0], root: [-.2, 0, 0] }), ks);
      if (t > ST('l_name') - .2) p = mixPose(p, poseWith(P_FLY, { rSh: [-.5, 0, .5], rEl: [-.3, 0, 0], root: [-.15, 0, 0], head: [-.05, 0, 0] }), sm((t - ST('l_name') + .2) / .6));
      if (t > ST('slash') - .2) p = mixPose(p, P_SWING0, sm((t - ST('slash') + .2) / .35));
      if (t > ST('slash') + .25) p = mixPose(P_SWING0, P_SWING1, eout((t - ST('slash') - .25) / .25));
      sword.visible = true; const sk = sm((t - ST('sword') - .5) / .9);
      sword.children.forEach(c => c.material.opacity = sk * (c.material.blending === THREE.AdditiveBlending ? .25 : 1)); sword.scale.set(1, .05 + .95 * eout(sk), 1);
      sparks.visible = true;
    }
    hero.set(p); hero.exp.open = .78; hero.exp.brow = .25; hero.applyFace();
    hero.root.updateMatrixWorld(true);
    if (sword.visible) {
      const hd = hero.arms.r.hand; hd.updateMatrixWorld(true); const hp = hd.getWorldPosition(V(0, 0, 0)); const q = hd.getWorldQuaternion(new THREE.Quaternion());
      sword.position.copy(hp); sword.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0))); sword.translateY(.08);
      sparkSpin(t, sword.localToWorld(V(0, 2.8, 0)), 1.2, sm((t - ST('sword')) / .6), 3);
      blueL.position.copy(hp); blueL.intensity = 6; blueL.distance = 8;
    }
    // 弧
    if (t > ST('slash') + .2 && t < W.slashT + 1.2) { arcMesh.visible = true; const u2 = (t - ST('slash') - .2) / .5; arcM.uniforms.p.value = eout(u2) * 1.4; arcM.uniforms.a.value = 1 - sm((t - W.slashT - .2) / .9); arcMesh.position.copy(CR).add(V(-80, -15, 0)); arcMesh.rotation.set(0, -Math.PI / 2, -2.3); }
  } else {
    // 教室に戻る（窓際に立つ）
    place(hero, V(3.95, 0, 1.25), Math.PI / 2 + .25 - lerp(0, .9, sm((t - ST('l_secret') - .1) / .8)) * 0);
    const k = sm((t - tRet) / .5);
    hero.set(mixPose(poseWith(P_STAND, { root: [.2, 0, 0], rKn: [.6, 0, 0], lKn: [.6, 0, 0], y: [-.1, 0, 0] }), poseWith(P_STAND, { head: [.12, -.5, 0], neck: [0, -.3, 0] }), k));
    if (t > ST('l_secret')) hero.set(poseWith(P_STAND, { head: [.08, -lerp(.5, 1.05, sm((t - ST('l_secret')) / .6)), 0], neck: [0, -lerp(.3, .45, sm((t - ST('l_secret')) / .6)), 0] }));
    hero.exp.open = .7; hero.exp.look = t > ST('l_secret') ? [-.8, 0] : [0, 0]; hero.applyFace();
    sigil.visible = true; sigilM.opacity = .6 * (1 - sm((t - tRet - .4) / 2));
  }
  hero.applyFace();
  // 友人
  if (fantasy && t > ST('panic') - .2) {
    const ks = sm((t - ST('panic') + .2) / .6); const turn = sm((t - ST('l_friend') + .5) / .5);
    place(friend, V(3, 0, lerp(.45, .65, ks)), Math.PI - turn * Math.PI * .92 + (t > tRet ? 0 : 0));
    let p = mixPose(SIT, P_PANIC, ks);
    p = mixPose(p, P_SHOUT, turn * (1 - sm((t - ST('l_sorry') - .5) / .6) * .7));
    if (t > tRet) p = poseWith(POSE.stand, { spine: [-.05, 0, 0], head: [-.02, 0, 0], rSh: [-.2, 0, -.1], lSh: [-.2, 0, .1] });
    friend.set(p);
    friend.exp.mouth = Math.max(say('friend', t), t < ST('l_friend') ? .6 * ks : 0); friend.exp.open = 1.25; friend.exp.brow = -.6;
  } else { place(friend, FRIEND_SEAT, Math.PI); friend.set(R && t > ST('laugh') - .1 ? laughPose(t, 1) : SIT); friend.exp.open = 1; friend.exp.brow = 0; friend.exp.mouth = R && t > ST('laugh') ? .7 + .3 * Math.sin(t * 20) : 0; }
  friend.exp.blink = blink(t, 2.1); friend.applyFace();
  // 好きな女子
  if (fantasy && t > ST('panic')) {
    const ks = sm((t - ST('panic')) / .7); const turn = sm((t - ST('l_arm') + .9) / .6);
    place(girl, V(1.5, 0, lerp(.45, .7, ks)), Math.PI - turn * 2.3);
    let p = mixPose(SIT, P_PANIC, ks * (1 - turn)); p = mixPose(p, P_GASP, turn);
    girl.set(p); girl.exp.mouth = Math.max(say('girl', t) * .8, .25 * turn); girl.exp.open = 1.2; girl.exp.brow = -.3; girl.exp.look = [0, .3];
  } else { place(girl, GIRL_SEAT, Math.PI); girl.set(R && t > ST('laugh') + .2 ? laughPose(t, 2) : SIT); girl.exp.open = 1; girl.exp.brow = 0; girl.exp.mouth = R && t > ST('laugh') + .2 ? .5 : 0; }
  girl.exp.blink = blink(t, 1.1); girl.applyFace();
  // ほかの生徒
  for (const p of extras) {
    if (fantasy && t > ST('panic') - .3 && t < ST('leap') + 1) {
      const ks = sm((t - ST('panic') - p.ph % 1 * .5) / .5);
      place(p, p.seat.clone().add(V(-.15 * ks * (p.ph % 2), 0, .2 * ks)), Math.PI - ks * (.6 + (p.ph % 1) * .4) * (p.side < 2 ? 1 : -.3));
      p.set(mixPose(SIT, poseWith(P_PANIC, { rSh: [-1.6 + .3 * Math.sin(t * 9 + p.ph), 0, -.3] }), ks)); p.exp.mouth = .5 * ks; p.exp.open = 1.2;
    } else if (fantasy && t >= ST('leap') + 1) {
      place(p, p.seat.clone().add(V(0, 0, .2)), Math.PI - .9 + (p.ph % 1) * .3); p.set(poseWith(POSE.stand, { head: [-.05, 0, 0], spine: [-.04, 0, 0] })); p.exp.mouth = .2; p.exp.open = 1.25;
    } else {
      place(p, p.seat, Math.PI);
      p.set(R && t > ST('laugh') - .1 + (p.ph % 1) * .3 ? laughPose(t, p.ph) : poseWith(SIT, { head: [.1 + .05 * Math.sin(t * .5 + p.ph), .1 * Math.sin(t * .3 + p.ph), 0] }));
      p.exp.mouth = R && t > ST('laugh') ? .8 + .2 * Math.sin(t * 18 + p.ph) : 0; p.exp.open = R && t > ST('laugh') ? .35 : 1;
      if (R && t > ST('l_teach') + 1.5 && t < ST('laugh')) p.set(poseWith(SIT, { head: [0, (p.side > 1 ? -.4 : -.7), 0], neck: [0, -.2, 0] })); // 主人公の方を見る
    }
    p.exp.blink = blink(t, p.ph); p.applyFace();
  }
}
function laughPose(t, ph) { const s = Math.sin(t * 16 + ph) * .5 + .5; return mixPose(poseWith(SIT, { head: [-.35, 0, 0], spine: [-.1, 0, 0] }), P_LAUGH, .3 + .7 * s); }
function sparkSpin(t, c, r, k, spread) {
  const pa = sparkGeo.attributes.position;
  for (let i = 0; i < sparkN; i++) { const s = sparkSeed[i]; const life = (t * .6 + s[0]) % 1; const a = s[1] * 6.28 + t * (1 + s[2]) * 2; const rr = r * (.4 + s[2]) * (1 + life * spread * .3);
    pa.setXYZ(i, c.x + Math.cos(a) * rr, c.y + (life - .3) * r * 2.2 * (spread > 1 ? 2 : 1), c.z + Math.sin(a) * rr); }
  pa.needsUpdate = true; sparkM.opacity = k * .9; sparkM.size = spread > 1 ? .06 : .012;
}

// ---------- カメラ ----------
const look = (p, q, fov, roll = 0) => { camera.position.copy(p); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(q); camera.fov = fov; };
function shake(t, a) { return V(Math.sin(t * 37.1) * Math.sin(t * 13.3), Math.sin(t * 29.7 + 1) * Math.sin(t * 7.1), Math.sin(t * 23.3 + 2)).multiplyScalar(a); }
const headW = P => P.face.getWorldPosition(V(0, 0, 0));
// 人物の顔の正面から yaw だけ回った位置に置くカメラ
function faceCam(P, dist, yaw, dy, fov, lookDy = 0, side = 0) {
  const h = headW(P); const f = V(0, 0, 1).applyQuaternion(P.face.getWorldQuaternion(new THREE.Quaternion())); f.y = 0; f.normalize();
  const d = f.clone().applyAxisAngle(V(0, 1, 0), yaw); const s = V(-f.z, 0, f.x);
  look(h.clone().addScaledVector(d, dist).add(V(0, dy, 0)).addScaledVector(s, side), h.clone().add(V(0, lookDy, 0)), fov);
}
function cameraAt(t, W) {
  const b = TM.beats.find((x, i) => t >= x.start && (i === TM.beats.length - 1 || t < TM.beats[i + 1].start));
  const id = b.id, u = t - b.start, k = u / b.len;
  scene.updateMatrixWorld(true);
  const hh = headW(hero);
  switch (id) {
    case 'open': { const q = eio(k); look(V(lerp(-3.6, .6, q), lerp(2.35, 1.6, q), lerp(4.2, 3.7, q)), V(lerp(.2, 3.2, q), lerp(1.0, 1.15, q), lerp(-1.8, .9, q)), lerp(44, 34, q)); break; }
    case 'crack': { const q = eio(k); look(V(lerp(2.35, 2.6, q), 1.42, lerp(2.75, 2.45, q)), V(3 + 42, 1.2 + 14 + 1, 1.5 - 15), lerp(40, 30, q)); break; }
    case 'l_arrive': { const q = eio(k); faceCam(hero, lerp(1.15, .85, q), .35, .02, 26, -.02); break; }
    case 'monster': { const q = eio(k); look(V(lerp(-7, -4, q), lerp(9.0, 9.4, q), lerp(9, 7, q)), CR.clone().add(V(0, lerp(-70, -50, q), 0)), lerp(52, 46, q)); camera.position.add(shake(t, .25 * sm(k * 3))); break; }
    case 'panic': { look(V(.6, 2.0, -4.0), V(2.0, .95, .9), 44); camera.position.add(shake(t, .05)); break; }
    case 'stand': { const q = eio(k); look(V(lerp(1.75, 1.95, q), .55, lerp(.5, .35, q)), hh.clone().add(V(0, -.25, 0)), 38); break; }
    case 'l_friend': { faceCam(friend, 1.2, .25, .05, 30, -.05); camera.position.add(shake(t, .006)); break; }
    case 'l_sorry': { const q = eio(k); faceCam(hero, lerp(1.2, 1.0, q), -.45, -.03, 28, -.04); break; }
    case 'sigil': { const ep = hero.arms.r.el.getWorldPosition(V(0, 0, 0)); const hp = hero.arms.r.hand.getWorldPosition(V(0, 0, 0)); const c = ep.clone().lerp(hp, .4); look(c.clone().add(V(-.45 + .1 * k, .08, -.25)), c, 30); break; }
    case 'l_arm': { const q = eio(k); faceCam(girl, lerp(1.1, .95, q), .3, .02, 28, -.04); break; }
    case 'l_grad': { const q = eio(k); const a = lerp(-2.5, -1.7, q); look(hh.clone().add(V(Math.cos(a) * 1.6, lerp(-.5, -.35, q), Math.sin(a) * 1.6)), hh.clone().add(V(0, lerp(0, .2, q), 0)), 36); break; }
    case 'leap': {
      if (u < .9) { look(V(1.9, 1.35, 2.5), V(4.5, 1.4, 1.2), 42); }
      else { const q = (u - .9) / (b.len - .9); look(V(lerp(12.5, 13.5, q), lerp(1.4, 2.4, q), lerp(6, 6.6, q)), hero.root.position.clone().add(V(0, .9, 0)).lerp(V(4.6, 1.6, 1.2), .3), 40); }
      break;
    }
    case 'sword': { const hp = hero.root.position; const q = eio(k); look(hp.clone().add(V(lerp(-3.4, -2.6, q), lerp(-.4, .2, q), lerp(2.4, 1.7, q))), hp.clone().add(V(4, 1.6, -1.2)), 40); break; }
    case 'l_legend': { const mp = mon.position.clone(); const q = eio(k); look(mp.clone().add(V(lerp(-120, -95, q), -4, lerp(40, 30, q))), mp.clone().add(V(-20, -4, 0)), 34); camera.position.add(shake(t, .4)); break; }
    case 'l_name': { const q = eio(k); faceCam(hero, lerp(2.6, 2.2, q), -1.1, -.15, 34, -.2); break; }
    case 'slash': { const hp = hero.root.position; const q = eio(k); look(hp.clone().add(V(lerp(-14, -18, q), lerp(-2, 1, q), lerp(9, 12, q))), hp.clone().add(V(60, 25, -15)), 44); camera.position.add(shake(t, sm((t - W.slashT) / .1) * (1 - sm((t - W.slashT) / 1.5)) * 1.2)); break; }
    case 'return': { const q = eio(k); look(V(lerp(4.25, 4.2, q), 1.65, lerp(-.9, -.6, q)), V(3.6, 1.2, 1.4), 40); break; }
    case 'l_who': { const q = eio(k); faceCam(girl, lerp(1.1, .95, q), -.3, .02, 28, -.04); break; }
    case 'l_secret': { const q = eio(k); faceCam(hero, lerp(1.2, 1.0, q), -.5, .0, 28, -.04); break; }
    case 'l_teach': { look(V(-2.1, 1.8, -4.4), V(2.0, 1.0, .8), 42); break; }
    case 'l_idk': { faceCam(hero, 1.15, -.35, .12, 30, -.08); break; }
    case 'laugh': { const q = eio(k); look(V(lerp(1.2, 1.5, q), 2.1, -3.9), V(2.6, .9, 1.4), lerp(46, 42, q)); break; }
    default: look(V(0, 1.6, 3), V(0, 1, 0), 40);
  }
  camera.aspect = W_ / H_; camera.updateProjectionMatrix();
  return { id, u, k, b };
}
const W_ = W, H_ = H;

// ---------- 1フレーム描く ----------
window.renderAt = function (t) {
  const Wd = world(t);
  people(t, Wd);
  // ほこり
  const pa = moteGeo.attributes.position; for (let i = 0; i < moteN; i++) { const m = moteBase[i]; pa.setXYZ(i, m[0] + Math.sin(t * .3 + m[3] * 9) * .2, m[1] + Math.sin(t * .2 + m[3] * 5) * .15, m[2] + t * .02); } pa.needsUpdate = true;
  const C = cameraAt(t, Wd);
  // 色と画面効果
  const R = Wd.R, F = Wd.fantasy;
  const fk = sm((t - ST('crack')) / 1.5);
  grade.uniforms.seed.value = (t * 30 | 0) % 97;
  if (R) {
    Object.assign(bloom, { strength: 0.0, threshold: 1, radius: .4 });
    grade.uniforms.sat.value = .88; grade.uniforms.con.value = .96; grade.uniforms.tint.value.set(1.0, 1.0, 1.0); grade.uniforms.shadowTint.value.set(.02, .02, .02); grade.uniforms.vig.value = .1; grade.uniforms.grain.value = .015;
  } else {
    bloom.strength = lerp(.3, .75, fk); bloom.threshold = lerp(.92, .8, fk); bloom.radius = .65;
    grade.uniforms.sat.value = lerp(1.02, .92, fk); grade.uniforms.con.value = lerp(1.04, 1.16, fk);
    grade.uniforms.tint.value.set(lerp(1.04, 1.0, fk), lerp(1.0, 1.0, fk), lerp(.95, 1.06, fk)); grade.uniforms.shadowTint.value.set(lerp(.0, -.01, fk), lerp(.0, .015, fk), lerp(.0, .035, fk));
    grade.uniforms.vig.value = lerp(.35, .55, fk); grade.uniforms.grain.value = .035;
  }
  // 白い閃光（斬撃）とフェード
  const fl = F ? Math.max(clamp(1 - (t - Wd.slashT) / .5) * (t >= Wd.slashT ? 1 : 0), clamp(1 - Math.abs(t - ST('crack') - 1.05) / .12) * .5, clamp(1 - Math.abs(t - ST('leap') - .75) / .1) * .3) : 0;
  grade.uniforms.flash.value = fl;
  const endK = t >= ST('end') ? 1 : 0;
  grade.uniforms.fade.value = Math.max(endK, t > ST('l_secret') + B.l_secret.len - .25 && t < ST('l_teach') ? 1 : 0);
  // シネマの黒帯（妄想の間だけ）
  const bar = F ? 150 * eout((t - ST('crack')) / 1.2) : 0;
  $('barT').style.height = bar + 'px'; $('barB').style.height = bar + 'px';
  // タイトル
  const ti = $('title'); ti.style.opacity = clamp(Math.min((t - .2) / .5, (ST('crack') + .4 - t) / .5));
  // 字幕
  const cur = dlg.find(b => t >= b.voAt - .05 && t < b.voAt + b.vo + Math.min(.35, b.post));
  const sub = $('sub');
  if (cur) { sub.style.opacity = 1; sub.querySelector('.who').textContent = cur.name; sub.querySelector('.who').style.color = cur.color; sub.querySelector('.ln').textContent = cur.cap || cur.say; }
  else sub.style.opacity = 0;
  // 最後の一言
  const et = $('endt'); et.style.opacity = endK; $('e1').style.opacity = clamp((t - ST('end') - .5) / .3); $('e2').style.opacity = clamp((t - ST('end') - 1.4) / .3);
  composer.render();
};
window.TOTAL = TOTAL;
window.renderAt(0); window.READY = true;
