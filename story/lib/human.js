// 人物（中学生・先生）を Three.js の基本形状で組み立てる。関節ごとに回せる。
// 向き: ローカルの +z が正面。右手は -x 側。
// 回転の向き: 腕・脚（下向き）は x を負にすると前へ上がる。ひじ・ひざは x 負で前に曲がる / ひざは x 正で後ろに曲がる。
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6, metalness: 0 }, o));

function m(g, mat, parent, p, r, s) {
  const o = new THREE.Mesh(g, mat); o.castShadow = true; o.receiveShadow = true;
  if (p) o.position.copy(p); if (r) o.rotation.set(r[0], r[1], r[2]); if (s) o.scale.set(s[0], s[1], s[2]);
  parent.add(o); return o;
}
// 上端を原点にして下へ伸びるカプセル（腕・脚用）
function seg(len, r0, r1, mat, parent) {
  const pts = []; const N = 10;
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + Math.PI * i / N; pts.push(new THREE.Vector2(Math.cos(a) * r1, -len + Math.sin(a) * r1)); }
  const top = []; for (let i = 0; i <= N; i++) { const a = Math.PI * i / N / 2; top.push(new THREE.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); }
  const prof = [...pts.slice(0, N / 2 + 1), ...top.reverse()];
  return m(new THREE.LatheGeometry(prof, 20), mat, parent);
}

export const POSE = {
  stand: { root: [0, 0, 0], spine: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], rSh: [0.05, 0, -0.08], rEl: [-0.15, 0, 0], lSh: [0.05, 0, 0.08], lEl: [-0.15, 0, 0], rHip: [0, 0, 0], rKn: [0, 0, 0], lHip: [0, 0, 0], lKn: [0, 0, 0] },
  sit: { root: [0, 0, 0], spine: [0.08, 0, 0], neck: [0.05, 0, 0], head: [0, 0, 0], rSh: [-0.35, 0, -0.1], rEl: [-1.1, 0, 0], lSh: [-0.35, 0, 0.1], lEl: [-1.1, 0, 0], rHip: [-1.55, 0, -0.05], rKn: [1.55, 0, 0], lHip: [-1.55, 0, 0.05], lKn: [1.55, 0, 0] },
};
export function mixPose(a, b, k) {
  const o = {}; for (const key in a) { const x = a[key], y = b[key] || x; o[key] = [0, 1, 2].map(i => x[i] + (y[i] - x[i]) * k); }
  for (const key in b) if (!(key in o)) o[key] = b[key].slice(); return o;
}
export function poseWith(base, over) { const o = {}; for (const k in base) o[k] = base[k].slice(); for (const k in over) o[k] = over[k].slice(); return o; }

// o: {kind:'boy'|'girl'|'teacher', hair, skin, h(身長倍率), style}
export function human(o = {}) {
  const kind = o.kind || 'boy';
  const S = o.h || 0.93;
  const root = new THREE.Group(); root.scale.setScalar(S);
  const P = { root, kind, S };
  const skinC = o.skin ?? 0xf1c7a5;
  const skin = new THREE.MeshPhysicalMaterial({ color: skinC, roughness: .55, sheen: .4, sheenColor: new THREE.Color(0xffd0c0), sheenRoughness: .6 });
  P.skin = skin;
  const dark = kind === 'teacher' ? std(0x5a5e66, { roughness: .8 }) : kind === 'girl' ? std(0x1c2340, { roughness: .85 }) : std(0x15161b, { roughness: .75 });
  const pants = kind === 'teacher' ? std(0x4a4d55, { roughness: .8 }) : std(0x16171c, { roughness: .8 });
  const shoe = std(kind === 'teacher' ? 0x2a1f1a : 0xe8e8e8, { roughness: .6 });
  const hairM = std(o.hair ?? 0x14110f, { roughness: .45, metalness: .05 });
  P.hairM = hairM;

  // 骨組み
  const hips = new THREE.Group(); hips.position.y = 0.86; root.add(hips); P.hips = hips;
  const spine = new THREE.Group(); spine.position.y = 0.08; hips.add(spine); P.spine = spine;
  const neck = new THREE.Group(); neck.position.y = 0.435; spine.add(neck); P.neck = neck;
  const head = new THREE.Group(); head.position.y = 0.09; neck.add(head); P.head = head;

  // 体
  if (kind === 'girl') {
    m(torsoGeo(0.93), std(0x1c2340, { roughness: .85 }), spine, null, null, [1.1, 1, 0.72]);
    // セーラー襟（背中の四角）と白線、スカーフ
    const col = m(new THREE.BoxGeometry(0.3, 0.2, 0.01), std(0x1c2340), spine, V(0, 0.37, -0.1), [0.25, 0, 0]);
    m(new THREE.BoxGeometry(0.31, 0.012, 0.012), std(0xf2f2f2), spine, V(0, 0.29, -0.118), [0.25, 0, 0]);
    m(new THREE.BoxGeometry(0.31, 0.012, 0.012), std(0xf2f2f2), spine, V(0, 0.31, -0.112), [0.25, 0, 0]);
    m(new THREE.ConeGeometry(0.045, 0.14, 4), std(0xb5122b, { roughness: .7 }), spine, V(0, 0.33, 0.1), [Math.PI, 0, 0], [1, 1, 0.4]);
    m(new THREE.SphereGeometry(0.03, 12, 8), std(0xb5122b), spine, V(0, 0.4, 0.095));
    // スカート（ひだ）
    const sk = new THREE.CylinderGeometry(0.15, 0.27, 0.36, 36, 1, true);
    const pa = sk.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), a = Math.atan2(z, x), f = 1 + 0.06 * Math.abs(Math.sin(a * 9)); if (pa.getY(i) < 0) { pa.setX(i, x * f); pa.setZ(i, z * f); } }
    sk.computeVertexNormals();
    P.skirt = m(sk, std(0x1c2340, { roughness: .9, side: THREE.DoubleSide }), hips, V(0, -0.13, 0));
  } else {
    m(torsoGeo(1), dark, spine, null, null, [1.12, 1, 0.7]);
    m(new THREE.CylinderGeometry(0.145, 0.15, 0.16, 22), dark, hips, V(0, 0.02, 0), null, [1.1, 1, 0.78]);
    if (kind === 'boy') {
      // 学ラン: 詰襟と金ボタン
      m(new THREE.CylinderGeometry(0.06, 0.07, 0.085, 20, 1, true), std(0x101115, { side: THREE.DoubleSide }), spine, V(0, 0.5, 0.0));
      const gold = std(0xd4a84a, { metalness: .9, roughness: .3 });
      for (let i = 0; i < 5; i++) m(new THREE.SphereGeometry(0.011, 10, 8), gold, spine, V(0, 0.44 - i * 0.1, 0.112 - (i > 2 ? 0.006 : 0)));
    } else {
      // 先生: シャツの襟元とネクタイ
      m(new THREE.BoxGeometry(0.1, 0.16, 0.02), std(0xf0f0f0), spine, V(0, 0.38, 0.1));
      m(new THREE.BoxGeometry(0.035, 0.2, 0.012), std(0x7a2232), spine, V(0, 0.34, 0.112));
    }
  }
  // 首・頭
  m(new THREE.CylinderGeometry(0.036, 0.042, 0.17, 14), skin, neck, V(0, 0.06, -0.012));
  const face = new THREE.Group(); face.position.y = 0.11; head.add(face); P.face = face;
  const fs = kind === 'girl' ? 0.96 : 1;
  m(headGeo(fs), skin, face);
  m(new THREE.SphereGeometry(0.011, 14, 10), skin, face, V(0, -0.01, 0.092), null, [0.8, 1.5, 0.9]); // 鼻
  m(new THREE.SphereGeometry(0.008, 12, 8), skin, face, V(0, -0.022, 0.097), null, [1.2, 0.8, 0.9]);
  for (const sx of [-1, 1]) m(new THREE.SphereGeometry(0.022, 12, 10), skin, face, V(0.083 * sx, -0.005, -0.005), null, [0.45, 1.1, 0.8]); // 耳
  // 目（白目・黒目・まぶた）
  const white = std(0xf4f1ec, { roughness: .25 }), iris = std(kind === 'girl' ? 0x3a2418 : 0x1c1410, { roughness: .2 }), hl = new THREE.MeshBasicMaterial({ color: 0xffffff });
  P.lids = []; P.irises = [];
  for (const sx of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.set(0.034 * sx, 0.016, 0.074); face.add(eg);
    m(new THREE.SphereGeometry(0.017, 16, 12), white, eg, null, null, [1.25, 0.85, 0.6]);
    const ir = m(new THREE.SphereGeometry(0.0095, 14, 10), iris, eg, V(0, -0.001, 0.008), null, [1, 1.15, 0.5]);
    m(new THREE.SphereGeometry(0.0025, 8, 6), hl, ir, V(0.003, 0.004, 0.006));
    P.irises.push(ir);
    m(new THREE.BoxGeometry(0.038, 0.004, 0.006), hairM, eg, V(0, 0.013, 0.006), [0, 0, 0.1 * sx]);
    const lid = new THREE.Group(); eg.add(lid);
    m(new THREE.SphereGeometry(0.0195, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), skin, lid, null, null, [1.28, 1, 0.7]);
    P.lids.push(lid);
    // まゆ
    const br = m(new THREE.BoxGeometry(0.032, 0.006, 0.008), hairM, face, V(0.035 * sx, 0.04, 0.083), [0, 0, -0.12 * sx]);
    (P.brows ||= []).push(br);
  }
  // 口
  const mouthM = std(0x3a1414, { roughness: .9 });
  P.mouth = m(new THREE.SphereGeometry(0.016, 14, 8), mouthM, face, V(0, -0.048, 0.078), null, [1, 0.12, 0.4]);
  // 髪
  hairOn(P, face, hairM, o.style || (kind === 'girl' ? 'long' : kind === 'teacher' ? 'short' : 'boy'), o.seed || 1);
  if (o.glasses) {
    const gm = std(0x222222, { metalness: .6, roughness: .3 });
    for (const sx of [-1, 1]) m(new THREE.TorusGeometry(0.022, 0.0025, 8, 24), gm, face, V(0.037 * sx, 0.018, 0.098));
    m(new THREE.BoxGeometry(0.02, 0.003, 0.003), gm, face, V(0, 0.022, 0.1));
  }

  // 腕
  const sleeve = kind === 'girl' ? std(0x1c2340, { roughness: .85 }) : dark;
  P.arms = {};
  for (const [side, sx] of [['r', -1], ['l', 1]]) {
    const sh = new THREE.Group(); sh.position.set(0.185 * sx, 0.41, 0); spine.add(sh);
    seg(0.27, 0.052, 0.045, sleeve, sh);
    const el = new THREE.Group(); el.position.y = -0.27; sh.add(el);
    const fore = seg(0.24, 0.042, 0.033, skin, el);           // 腕そのもの（肌）
    const sl = seg(0.235, 0.046, 0.041, sleeve, el);           // 袖（まくれる）
    const cuff = m(new THREE.TorusGeometry(0.044, 0.01, 8, 20), sleeve, el, V(0, -0.235, 0), [Math.PI / 2, 0, 0]);
    const hand = new THREE.Group(); hand.position.y = -0.245; el.add(hand);
    m(new THREE.BoxGeometry(0.075, 0.09, 0.03), skin, hand, V(0, -0.045, 0), null);
    m(new THREE.CapsuleGeometry(0.013, 0.05, 4, 8), skin, hand, V(-0.04 * sx, -0.04, 0.01), [0, 0, -0.5 * sx]); // 親指
    const fing = new THREE.Group(); fing.position.y = -0.09; hand.add(fing);
    for (let i = 0; i < 4; i++) m(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8), skin, fing, V((i - 1.5) * 0.018, -0.03, 0));
    P.arms[side] = { sh, el, hand, fing, sl, cuff, fore };
  }
  P.roll = k => { const a = P.arms.r; const s = 1 - 0.72 * k; a.sl.scale.set(1 + 0.08 * k, s, 1 + 0.08 * k); a.cuff.position.y = -0.235 * s; a.cuff.scale.setScalar(1 + 0.25 * k); };
  // 脚
  P.legs = {};
  for (const [side, sx] of [['r', -1], ['l', 1]]) {
    const hp = new THREE.Group(); hp.position.set(0.09 * sx, -0.02, 0); hips.add(hp);
    if (kind === 'girl') { seg(0.42, 0.065, 0.05, skin, hp); }
    else seg(0.42, 0.075, 0.058, pants, hp);
    const kn = new THREE.Group(); kn.position.y = -0.42; hp.add(kn);
    seg(0.4, kind === 'girl' ? 0.05 : 0.056, kind === 'girl' ? 0.036 : 0.05, kind === 'girl' ? std(0xf2f2f2, { roughness: .8 }) : pants, kn);
    if (kind === 'girl') m(new THREE.CylinderGeometry(0.052, 0.048, 0.08, 14), std(0xf2f2f2), kn, V(0, -0.04, 0));
    const ft = m(new THREE.BoxGeometry(0.09, 0.07, 0.24), shoe, kn, V(0, -0.42, 0.05));
    P.legs[side] = { hp, kn, ft };
  }
  // 表情
  P.exp = { blink: 0, open: 1, mouth: 0, brow: 0, look: [0, 0] };
  P.applyFace = () => {
    const e = P.exp; const lid = Math.min(1, Math.max(0, 1 - e.open + e.blink));
    for (const l of P.lids) { l.rotation.x = -1.0 + lid * 2.4; }
    P.mouth.scale.set(1 - 0.25 * e.mouth, 0.07 + 0.8 * e.mouth, 0.35 + 0.1 * e.mouth);
    P.mouth.position.y = -0.048 - 0.006 * e.mouth;
    P.brows.forEach((b, i) => { const sx = i ? 1 : -1; b.rotation.z = (-0.12 + 0.35 * e.brow) * sx; b.position.y = 0.04 + 0.006 * Math.max(0, -e.brow) - 0.004 * Math.max(0, e.brow); });
    for (const ir of P.irises) { ir.position.x = 0.004 * e.look[0]; ir.position.y = -0.001 + 0.003 * e.look[1]; }
  };
  P.set = (pose) => {
    const R = (g, a) => g.rotation.set(a[0], a[1], a[2]);
    R(P.hips, pose.root); R(P.spine, pose.spine); R(P.neck, pose.neck); R(P.head, pose.head);
    R(P.arms.r.sh, pose.rSh); R(P.arms.r.el, pose.rEl); R(P.arms.l.sh, pose.lSh); R(P.arms.l.el, pose.lEl);
    R(P.legs.r.hp, pose.rHip); R(P.legs.r.kn, pose.rKn); R(P.legs.l.hp, pose.lHip); R(P.legs.l.kn, pose.lKn);
    if (pose.rHand) R(P.arms.r.hand, pose.rHand); else P.arms.r.hand.rotation.set(0, 0, 0);
    if (pose.lHand) R(P.arms.l.hand, pose.lHand); else P.arms.l.hand.rotation.set(0, 0, 0);
    P.arms.r.fing.rotation.x = pose.rFist ? -pose.rFist[0] : 0; P.arms.l.fing.rotation.x = pose.lFist ? -pose.lFist[0] : 0;
    P.hips.position.y = 0.86 + (pose.y ? pose.y[0] : 0);
    if (P.skirt) { const a = Math.min(pose.rHip[0], pose.lHip[0]); P.skirt.rotation.x = a < -0.6 ? -0.9 : a * 0.6; P.skirt.scale.y = a < -0.6 ? 0.8 : 1; }
    P.applyFace();
  };
  P.set(POSE.stand);
  return P;
}

function torsoGeo(s) {
  // 腰(y=-0.08)から首元(y=0.5)まで。胸と肩のふくらみ
  const pr = [[0.001, -0.08], [0.13, -0.08], [0.128, 0.05], [0.135, 0.18], [0.15, 0.3], [0.155, 0.38], [0.145, 0.44], [0.11, 0.49], [0.06, 0.515], [0.001, 0.52]];
  return new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r * s, y)), 28);
}
function headGeo(fs) {
  const g = new THREE.SphereGeometry(1, 40, 30); const pa = g.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    let x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
    const lo = Math.max(0, -y);
    x *= 1 - 0.26 * lo * lo - 0.05 * lo;            // あごに向かって細く
    if (z > 0) z *= 1 - 0.12 * Math.max(0, y);         // 額は少し平ら
    else z *= 1.08;                                    // 後頭部は大きく
    if (y < 0) y *= 1.12;                              // あごを下へ
    if (z > 0 && Math.abs(x) > 0.5) z *= 0.92;         // 顔の横を平らに
    pa.setXYZ(i, x * 0.082 * fs, y * 0.1 * fs + 0.005, z * 0.093 * fs);
  }
  g.computeVertexNormals(); return g;
}
function hairOn(P, face, hm, style, seed) {
  let s = seed * 9301 + 49297; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cap = (sc, y = 0.012, z = -0.006) => m(new THREE.SphereGeometry(0.106, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), hm, face, V(0, y, z), [-0.6, 0, 0], sc);
  if (style === 'boy' || style === 'hero') {
    cap([0.93, 1.06, 1.04]);
    m(new THREE.SphereGeometry(0.1, 24, 14, Math.PI * 1.1, Math.PI * 0.8, Math.PI * 0.3, Math.PI * 0.42), hm, face, V(0, 0.0, -0.008), null, [0.9, 1.0, 1.06]);
    // とがった毛束
    const N = style === 'hero' ? 34 : 18;
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2, el = 0.15 + rnd() * 0.9;
      const dir = V(Math.cos(a) * Math.cos(el), Math.sin(el) + 0.1, Math.sin(a) * Math.cos(el)).normalize();
      if (dir.z > 0.55 && dir.y < 0.6) continue; // 顔の前はあける
      const len = (style === 'hero' ? 0.06 : 0.04) + rnd() * 0.03;
      const c = m(new THREE.ConeGeometry(0.022, len, 6), hm, face);
      c.position.copy(dir.clone().multiplyScalar(0.1).add(V(0, 0.035, -0.01)));
      c.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().add(V(0, -0.5, -0.4)).normalize());
    }
    // 前髪
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.03; const c = m(new THREE.ConeGeometry(0.022, 0.075, 5), hm, face, V(x * 0.9, 0.07, 0.07), [Math.PI - 0.55, 0, (i - 2) * 0.15]); }
  } else if (style === 'buzz') {
    cap([0.92, 1.02, 1.0], 0.008);
  } else if (style === 'short') {
    cap([0.93, 1.03, 1.02], 0.01);
    m(new THREE.BoxGeometry(0.17, 0.03, 0.04), hm, face, V(0, 0.085, 0.06), [0.5, 0, 0]);
  } else { // long
    cap([0.95, 1.08, 1.05]);
    const back = m(new THREE.CylinderGeometry(0.11, 0.13, 0.32, 24, 1, true, Math.PI * 0.5, Math.PI), hm, face, V(0, -0.11, -0.012), null, [1, 1, 0.9]);
    back.material = hm.clone(); back.material.side = THREE.DoubleSide;
    for (const sx of [-1, 1]) m(new THREE.BoxGeometry(0.02, 0.2, 0.05), hm, face, V(0.09 * sx, -0.06, 0.0), [0, 0, 0.08 * sx]);
    for (let i = 0; i < 7; i++) m(new THREE.ConeGeometry(0.018, 0.07, 5), hm, face, V((i - 3) * 0.02, 0.064, 0.074), [Math.PI - 0.3, 0, (i - 3) * 0.07], [1, 1, 0.35]);
  }
}
